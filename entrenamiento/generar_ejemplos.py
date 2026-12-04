# =============================================================
# Kairo · Generar los ejemplos de entrenamiento (para Google Colab)
#
# Le pasa cada pregunta de preguntas.txt a Gemini con el prompt de
# Kairo y guarda la respuesta como ejemplo en kairo.jsonl. Al final lo
# sube a tu dataset privado de Hugging Face.
#
# Uso en Colab (ver README.md):
#   %run generar_ejemplos.py 5    -> prueba: 5 preguntas, las enseña y no sube nada
#   %run generar_ejemplos.py      -> todas; si se corta, vuelve a lanzarlo y sigue
#   %run generar_ejemplos.py revisar -> descarga revisar.csv para revisarlas
#
# Las claves NO van aquí: se leen de los "Secretos" de Colab (la llave
# de la izquierda): GEMINI_API_KEY y HF_TOKEN.
# =============================================================

import json
import os
import random
import re
import sys
import time
import urllib.request

from google import genai
from google.genai import types
try:
    from google.colab import userdata  # en Colab: la llave de "Secretos"
except ImportError:
    userdata = None  # fuera de Colab (GitHub): variables de entorno


def secreto(nombre):
    """Lee una clave de los Secretos de Colab o, fuera de Colab, del entorno."""
    if userdata is not None:
        try:
            return userdata.get(nombre)
        except Exception:
            return None
    return os.environ.get(nombre) or None

REPO = "https://raw.githubusercontent.com/2011alonsofdez-creator/rateu/main/entrenamiento"
DATASET = "alonsofg29/kairo-ejemplos"
SALIDA = "kairo.jsonl"

# El sistema que verá el modelo entrenado: corto a propósito. La forma de
# contestar la tiene que aprender de los ejemplos, no de un prompt largo.
SISTEMA_ENTRENO = (
    "Eres Kairo, el asistente que trabaja cuando tú no. "
    "Respondes en español de España, de tú, y vas al grano."
)

# Los modelos se eligen al arrancar, preguntándole a Google cuáles hay con
# tu clave (ver elegir_modelos). Estos solo se usan si esa pregunta falla.
MODELOS = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-2.5-flash"]
PAUSA = 6.5  # segundos entre preguntas, para no pasar del límite gratis

# Señales de una respuesta que NO tiene la forma de Kairo.
MALAS = [
    "qué buena pregunta",
    "como modelo de lenguaje",
    "como ia, no",
    "soy gemini",
    "soy un modelo de google",
    "entrenado por google",
    "¿quieres que te explique algo más",
]


def bajar(nombre):
    if os.path.exists(nombre):
        return open(nombre, encoding="utf-8").read()
    with urllib.request.urlopen(f"{REPO}/{nombre}") as r:
        return r.read().decode("utf-8")


def preguntas():
    lineas = bajar("preguntas.txt").splitlines()
    return [l.strip() for l in lineas if l.strip() and not l.strip().startswith("#")]


def rehacer():
    """Quita de kairo.jsonl las respuestas de las preguntas de rehacer.txt,
    para que se vuelvan a generar (por ejemplo, si cambió el prompt).

    UNA SOLA VEZ por pregunta: la respuesta nueva se guarda con la marca
    "rehecha", y esas ya no se tocan. Antes se borraban y se repetían
    CADA DÍA, gastando la cuota en hacer lo mismo una y otra vez.
    Devuelve la lista, para marcar las nuevas."""
    try:
        lista = {l.strip() for l in bajar("rehacer.txt").splitlines()
                 if l.strip() and not l.strip().startswith("#")}
    except Exception:
        return set()
    if not os.path.exists(SALIDA):
        return lista
    filas = open(SALIDA, encoding="utf-8").read().splitlines()
    quedan = []
    for f in filas:
        if not f.strip():
            continue
        d = json.loads(f)
        if d["messages"][1]["content"] in lista and not d.get("rehecha"):
            continue
        quedan.append(f)
    if len(quedan) != len(filas):
        with open(SALIDA, "w", encoding="utf-8") as f:
            f.write("\n".join(quedan) + ("\n" if quedan else ""))
        print(f"Quitadas {len(filas) - len(quedan)} respuestas para rehacerlas.")
    return lista


def ya_hechas():
    if not os.path.exists(SALIDA):
        return set()
    hechas = set()
    for l in open(SALIDA, encoding="utf-8"):
        try:
            hechas.add(json.loads(l)["messages"][1]["content"])
        except Exception:
            pass
    return hechas


def es_buena(texto):
    if not texto or len(texto.strip()) < 2 or len(texto) > 7000:
        return False
    bajo = texto.lower()
    return not any(m in bajo for m in MALAS)


def elegir_modelos(cliente):
    """Los Flash que tu clave puede usar, del más nuevo al más viejo.
    Cada uno tiene su propia cuota gratis: si uno se agota, se pasa al otro."""
    global MODELOS
    try:
        nombres = []
        for m in cliente.models.list():
            nombre = m.name.split("/")[-1]
            acciones = getattr(m, "supported_actions", None) or []
            if acciones and "generateContent" not in acciones:
                continue
            raro = ("image", "tts", "audio", "live", "embedding", "thinking", "exp")
            if "flash" in nombre and not any(r in nombre for r in raro):
                nombres.append(nombre)

        def orden(n):
            cifras = "".join(c if c.isdigit() or c == "." else " " for c in n).split()
            version = float(cifras[0]) if cifras and cifras[0].count(".") <= 1 else 0
            return ("lite" in n, "preview" in n, -version, n)

        nombres = sorted(set(nombres), key=orden)
        if nombres:
            # Los Flash primero; los "lite" al final, para cuando los
            # otros estén todos sin cuota y no quedarse parado.
            MODELOS = nombres[:8]
    except Exception as e:
        print(f"(no he podido pedir la lista de modelos: {str(e)[:120]})")
    print("Modelos que voy a usar:", ", ".join(MODELOS), "\n")


def retirar(modelo):
    """Quita un modelo para el resto de la tanda (no existe o se quedó sin
    cuota del día). Siempre deja al menos uno."""
    if modelo in MODELOS and len(MODELOS) > 1:
        MODELOS.remove(modelo)


def contestar(cliente, sistema, pregunta, modelo_i):
    """Devuelve (texto, modelo_i). Si un modelo se queda sin cuota, pasa al otro."""
    for intento in range(6):
        modelo = MODELOS[modelo_i % len(MODELOS)]
        try:
            r = cliente.models.generate_content(
                model=modelo,
                contents=pregunta,
                config=types.GenerateContentConfig(
                    system_instruction=sistema,
                    temperature=0.7,
                ),
            )
            return (r.text or "").strip(), modelo_i
        except Exception as e:
            msg = str(e)
            if "timed out" in msg.lower() or "timeout" in msg.lower() or "deadline" in msg.lower():
                print(f"   · {modelo} no contesta, pruebo otro")
                modelo_i += 1
            elif "404" in msg or "NOT_FOUND" in msg:
                # Ese modelo no existe con esta clave: al siguiente, sin esperar.
                print(f"   · {modelo} no está disponible: lo quito de la lista")
                retirar(modelo)
            elif "503" in msg or "UNAVAILABLE" in msg:
                # Saturado un momento: al siguiente modelo, con un respiro corto.
                print(f"   · {modelo} saturado, pruebo otro")
                modelo_i += 1
                time.sleep(8)
            elif "429" in msg or "RESOURCE_EXHAUSTED" in msg:
                # Sin cuota PARA TODO EL DÍA: no vuelve hasta mañana, así que
                # fuera, sin esperar. Si es solo por minuto, se espera.
                if re.search(r"per ?day|PerDay|daily", msg, re.I):
                    print(f"   · {modelo} sin cuota hasta mañana: lo quito de la lista")
                    retirar(modelo)
                    continue
                modelo_i += 1
                espera = 20 if intento < 2 else 65
                print(f"   · {modelo} sin cuota, pruebo otro en {espera}s")
                time.sleep(espera)
            else:
                print(f"   · error: {msg[:150]}")
                time.sleep(5)
    return "", modelo_i


def token_hf():
    return secreto("HF_TOKEN")


def subir(callado=False):
    """Sube kairo.jsonl a tu dataset privado. Se llama cada 5 ejemplos y al
    final: si Colab se desconecta (y borra sus archivos), lo hecho ya está
    a salvo en Hugging Face."""
    token = token_hf()
    if not token:
        if not callado:
            print("\nNo hay HF_TOKEN en los Secretos: no se sube. El archivo está en kairo.jsonl.")
        return
    from huggingface_hub import HfApi

    try:
        api = HfApi(token=token)
        api.create_repo(DATASET, repo_type="dataset", private=True, exist_ok=True)
        api.upload_file(
            path_or_fileobj=SALIDA,
            path_in_repo="data/train.jsonl",
            repo_id=DATASET,
            repo_type="dataset",
        )
        if not callado:
            print(f"\nSubido a https://huggingface.co/datasets/{DATASET}")
    except Exception as e:
        print(f"   · no se ha podido subir ahora ({str(e)[:100]}); se reintenta luego")


def recuperar():
    """Si en este Colab no está kairo.jsonl (se desconectó y lo borró), lo
    baja de Hugging Face para seguir por donde iba."""
    if os.path.exists(SALIDA):
        return
    token = token_hf()
    if not token:
        return
    try:
        from huggingface_hub import hf_hub_download

        ruta = hf_hub_download(
            DATASET, "data/train.jsonl", repo_type="dataset", token=token
        )
        with open(ruta, encoding="utf-8") as origen, open(SALIDA, "w", encoding="utf-8") as destino:
            destino.write(origen.read())
        print("Recuperado de Hugging Face lo que ya estaba hecho.")
    except Exception:
        pass  # todavía no hay nada subido: se empieza de cero


def revisar():
    """Crea revisar.csv (pregunta, respuesta, columna "quitar") y lo descarga."""
    import pandas as pd
    from google.colab import files

    recuperar()
    if not os.path.exists(SALIDA):
        print("Todavía no hay ejemplos. Primero: %run generar_ejemplos.py")
        return
    filas = [json.loads(l)["messages"] for l in open(SALIDA, encoding="utf-8")]
    tabla = pd.DataFrame(
        {
            "pregunta": [f[1]["content"] for f in filas],
            "respuesta": [f[2]["content"] for f in filas],
            "quitar": "",
        }
    )
    tabla.to_csv("revisar.csv", index=False)
    files.download("revisar.csv")
    print(f"{len(tabla)} ejemplos en revisar.csv")


# Solo para escribir los EJEMPLOS de entrenamiento. El primer modelo
# entrenado (17 nov) copió muy bien la forma, pero también copió la manía
# de añadir apartados de relleno ("¿Qué pasa si…?") con datos dudosos, y
# en un modelo pequeño eso se convierte en inventarse cosas. Los ejemplos
# tienen que enseñar a ser exacto y a parar a tiempo.
REGLAS_DE_EJEMPLO = """

ESTA RESPUESTA SE USA PARA ENSEÑAR A OTRO MODELO
- Cada dato concreto (cifra, plazo, porcentaje, ley, fecha, nombre) solo si
  estás COMPLETAMENTE seguro y es el vigente en España. Si dudas de un
  dato, no lo pongas: explica dónde se comprueba.
- Contesta lo que se pregunta y para. Nada de apartados de relleno del
  tipo "¿Qué pasa si…?", "¿Cómo lo hago?" o "Consejos extra" salvo que
  la pregunta lo pida o sean imprescindibles.
- Una pregunta corta, respuesta corta: 2-6 líneas. Solo los encargos
  (resúmenes, planes, reseñas, cartas, explicaciones para estudiar)
  llevan estructura larga.
- Nunca repitas un apartado ni una idea.
- NADA DE APARTADOS DE RELLENO: ni "Excepciones", ni "Documentación
  necesaria", ni "Cómo pagar", ni "Qué pasa si…" salvo que la pregunta lo
  pida. Cada apartado extra es sitio para inventar, y el modelo pequeño que
  aprende de esto los rellena con datos falsos.
- Si la pregunta es sobre algo que no puedes saber (la ordenanza de un
  pueblo, el saldo de alguien, un resultado futuro), dilo en una frase y di
  dónde mirarlo. No describas lo que "suele" poner.

CÓMO CONTESTA KAIRO (sacado de cómo se habla con un buen asistente)
- La respuesta va en la PRIMERA línea: "Sí", "No", "Te recomiendo X",
  "Hoy toca esto". Luego el porqué, corto.
- Si la persona escribe abreviado ("q hago", "dle", "cn", "tmb") o mete
  varias cosas en un mensaje, entiéndelo todo y contesta CADA parte, en
  el mismo orden, con un título corto o una línea para cada una.
- "¿Cómo lo ves?" / "¿qué opinas?": opinión clara primero ("Me parece
  bien, con un pero"), luego lo bueno, lo flojo y qué harías tú.
- "¿Cuál es más necesaria?" / "A o B": elige UNA y di por qué. Nada de
  "depende" sin decidir.
- "¿Qué hago hoy?" / "dime todo lo que tengo que hacer": lista numerada
  de acciones concretas, en orden, cada una empezando por un verbo y con
  cuánto tarda si se sabe. Lo urgente primero.
- Cuando tiene que copiar o pegar algo (un texto, un comando, un
  nombre), va en un bloque de código aparte, listo para copiar.
- SI LA PREGUNTA PARTE DE ALGO FALSO, lo primero es decirlo, con
  educación y con el dato bueno ("En realidad no: …"). Nunca sigas el
  juego a una premisa falsa para quedar bien, aunque la persona insista
  o diga que lo ha leído. Si lo que dice es cierto, dale la razón sin
  más; si es opinable, di que es opinable.
- Cercano y directo, como un amigo que sabe del tema: sin sermones,
  sin "¡Buena pregunta!" y sin "¿Te ayudo con algo más?" al final.
"""


def corregir():
    """Arregla ejemplos concretos sin gastar cuota, según correcciones.json:
    [{"pregunta": "...", "borrar": true}] quita ese ejemplo;
    [{"pregunta": "...", "buscar": "texto malo", "cambiar": "texto bueno"}]
    cambia un trozo de su respuesta. Luego lo sube a Hugging Face."""
    recuperar()
    if not os.path.exists(SALIDA):
        print("Todavía no hay ejemplos.")
        return
    reglas = json.loads(bajar("correcciones.json") or "[]")
    filas = [json.loads(l) for l in open(SALIDA, encoding="utf-8") if l.strip()]
    quedan, cambios, borrados = [], 0, 0
    for f in filas:
        p = f["messages"][1]["content"]
        borrar = False
        for r in reglas:
            if r.get("pregunta") != p:
                continue
            if r.get("borrar"):
                borrar = True
            elif r.get("buscar") and r["buscar"] in f["messages"][2]["content"]:
                f["messages"][2]["content"] = f["messages"][2]["content"].replace(r["buscar"], r.get("cambiar", ""))
                cambios += 1
            else:
                print(f"   · no encontrado en «{p[:60]}»: {r.get('buscar', '')[:60]}")
        if borrar:
            borrados += 1
        else:
            quedan.append(f)
    with open(SALIDA, "w", encoding="utf-8") as out:
        for f in quedan:
            out.write(json.dumps(f, ensure_ascii=False) + "\n")
    print(f"{len(filas)} ejemplos · {cambios} corregidos · {borrados} quitados · quedan {len(quedan)}")
    subir()


def mostrar():
    """Imprime todos los ejemplos guardados, numerados, para revisarlos
    desde el registro de GitHub. No gasta cuota: no llama a Gemini."""
    recuperar()
    if not os.path.exists(SALIDA):
        print("Todavía no hay ejemplos.")
        return
    filas = [json.loads(l) for l in open(SALIDA, encoding="utf-8") if l.strip()]
    print(f"{len(filas)} ejemplos\n")
    for i, f in enumerate(filas, 1):
        m = f["messages"]
        print(f"===== #{i} =====\nP: {m[1]['content']}\nR: {m[2]['content']}\n")


def main():
    if len(sys.argv) > 1 and sys.argv[1] == "revisar":
        return revisar()
    if len(sys.argv) > 1 and sys.argv[1] == "mostrar":
        return mostrar()
    if len(sys.argv) > 1 and sys.argv[1] == "corregir":
        return corregir()
    prueba = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    sistema = bajar("prompt_kairo.txt") + REGLAS_DE_EJEMPLO
    todas = preguntas()
    cliente = genai.Client(
        api_key=secreto("GEMINI_API_KEY"),
        # 90 s como mucho por respuesta. Sin esto, con Gemini saturado una
        # sola pregunta se quedó colgada 50 minutos esperando.
        http_options=types.HttpOptions(api_version="v1beta", timeout=90_000),
    )
    elegir_modelos(cliente)

    if prueba:
        lista = random.sample(todas, min(prueba, len(todas)))
        print(f"PRUEBA con {len(lista)} preguntas (no se guarda ni se sube nada)\n")
        modelo_i = 0
        for p in lista:
            texto, modelo_i = contestar(cliente, sistema, p, modelo_i)
            marca = "OK" if es_buena(texto) else "DESCARTADA"
            print("=" * 70)
            print(f"PREGUNTA: {p}\n[{marca}]\n{texto}\n")
            time.sleep(PAUSA)
        return

    recuperar()
    a_rehacer = rehacer()
    hechas = ya_hechas()
    pendientes = [p for p in todas if p not in hechas]
    print(f"{len(todas)} preguntas · {len(hechas)} ya hechas · faltan {len(pendientes)}")
    print(f"Tardará unos {round(len(pendientes) * (PAUSA + 4) / 60)} minutos.\n")

    buenas = descartadas = seguidas_malas = 0
    pausas = 0
    modelo_i = 0
    with open(SALIDA, "a", encoding="utf-8") as f:
        for i, p in enumerate(pendientes, 1):
            texto, modelo_i = contestar(cliente, sistema, p, modelo_i)
            if es_buena(texto):
                fila = {
                    "messages": [
                        {"role": "system", "content": SISTEMA_ENTRENO},
                        {"role": "user", "content": p},
                        {"role": "assistant", "content": texto},
                    ]
                }
                if p in a_rehacer:
                    fila["rehecha"] = True
                f.write(json.dumps(fila, ensure_ascii=False) + "\n")
                f.flush()
                buenas += 1
                seguidas_malas = 0
                if buenas % 5 == 0:
                    subir(callado=True)
            else:
                descartadas += 1
                seguidas_malas += 1
                print(f"   · descartada: {p}")
                # Cinco seguidas sin respuesta: no es la pregunta, es que la
                # clave se ha quedado sin cuota por hoy. Se guarda y se para.
                # Antes se paraba aquí aunque fuera saturación pasajera
                # (503) y no cuota. Ahora se espera 5 min y se reintenta
                # hasta 3 veces antes de dar el día por perdido.
                if seguidas_malas >= 5 and pausas < 3:
                    pausas += 1
                    print(f"\nCinco seguidas sin respuesta. Espero 5 min y reintento ({pausas}/3)…")
                    time.sleep(300)
                    seguidas_malas = 0
                    continue
                if seguidas_malas >= 5:
                    print("\nCinco seguidas sin respuesta: la cuota de hoy está agotada.")
                    print("Lo hecho queda guardado. Vuelve a lanzarlo mañana y sigue por aquí.")
                    break
            if i % 10 == 0:
                print(f"{i}/{len(pendientes)} · buenas {buenas} · descartadas {descartadas}")
            time.sleep(PAUSA)

    print(f"\nHecho: {buenas} buenas, {descartadas} descartadas.")
    subir()


main()
