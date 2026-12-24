#!/usr/bin/env python3
"""¿La web promete motores que Kairo no tiene?

POR QUÉ EXISTE ESTO (05-12).

Porque es el error que más veces ha vuelto, y siempre igual: un texto de
producto nombra a Claude y a GPT, y `/api/estado` contesta "Claude: clave
NO · GPT: clave NO". Arreglado el 06-11, el 10-11, el 11-11, el 12-11 y el
04-12; vuelto a escribir a mano el 03-12 y el 04-12, las dos veces al
rehacer la portada.

Y el 04-12 se vio por qué vuelve: **no está escrito en un sitio**. Ese día
la frase vivía en SIETE cadenas —`land.kicker`, `land.modesSub`,
`land.mMegaD`, `land.a2`, `hero.badge`, `hero.sub` y la `description` de
`layout.tsx`—, y la última, que es la que Google enseña debajo del título,
llevaba 49 días sin que la viera nadie en nueve informes. Lo que no tiene
una comprobación se arregla cuando alguien se acuerda, y nadie se acuerda
de siete sitios.

Es el mismo agujero que `cifras.py` con las cifras y `copia-del-prompt.py`
con el entrenamiento: el material dice una cosa y el servidor tiene otra.
La diferencia es de dónde sale el dato.

EL 08-12 CAMBIÓ LA PRUEBA, Y LA NUEVA ES MEJOR

Nació leyendo "¿qué motores tienen clave?" del log de `revisar.yml`. Tres
días después eso dejó de servir: el 05-12 el dueño hizo que `/api/estado`
devuelva lo mínimo **sin sesión** —cambio correcto, esa página era un mapa
para un atacante— y `revisar.yml` la lee desde un runner sin sesión. El
verificador se quedó sin fuente y caducó a ⚪, que es lo que tenía que
hacer, pero ⚪ todos los días no vigila nada.

Así que ahora la prueba es otra: **"¿se ha visto a este motor contestar?"**.
Lo publica el examen diario del dueño en cada línea de su log —`· fast ·
modelo ·`— y para leerlo no hace falta sesión. El registro está en
`motores-vistos.txt`.

La inferencia va en un solo sentido y el archivo lo dice: contestar prueba
que hay clave y que funciona; **no contestar no prueba nada** (puede ser la
cuota, el orden de la cadena, o que el examen no pruebe ese nivel). De ahí
la regla: **la web solo puede nombrar motores que se haya visto
contestar.** No afirma que a los demás les falte la clave; afirma que no
hay prueba de que funcionen, que es lo que hace falta para prometerlos.

LA FUENTE VIEJA, QUE SE QUEDA COMO SECUNDARIA

Las claves son variables de entorno de Vercel: desde la sede no se ven, y
el código solo dice qué nombres de variable busca, no cuáles están puestas.
Quien lo publica es Kairo, en `/api/estado`; quien lo lee cada mañana es
`revisar.yml`.

Así que el dato vive en `motores-con-clave.txt`, lo copia ahí el guardián
del log de su ejecución del día, y este script **se niega a juzgar si ese
dato tiene más de dos días**. Eso no es un detalle: el 16-10 se dio una
alarma falsa por leer el log de la tarde anterior, y la lección fue que un
verificador con datos viejos es peor que ninguno.

QUÉ COMPARA

Dos pasadas, como `copia-del-prompt.py`:

1. **PRODUCCIÓN** (`origin/main`): lo que hay publicado. **Decide el
   veredicto**, porque es lo que la gente lee.
2. **LA RAMA** (el árbol de trabajo): informativa. Hoy difieren a
   propósito, porque un arreglo de texto en la rama no se publica hasta la
   fusión.

CÓDIGOS DE SALIDA

    0  cuadra: la copia no promete ningún motor sin clave.
    1  la copia promete lo que no hay. Dice dónde, archivo y línea.
    2  no se puede juzgar: el dato de `motores-con-clave.txt` está
       caducado, o falta. No es verde y no es rojo: es ⚪.
"""

import re
import subprocess
import sys
from datetime import date, datetime

AQUI = "agentes/comprobar/"
ESTADO = AQUI + "motores-con-clave.txt"
VISTOS = AQUI + "motores-vistos.txt"

# Cuántos días vale una observación. Siete, y no dos como el dato de las
# claves: que un motor contestara el lunes sigue siendo prueba de que
# funciona el jueves, mientras que "tenía clave el lunes" envejece rápido
# porque una clave se puede quitar. Prueba positiva, caducidad más larga.
DIAS_QUE_VALE_VISTO = 7

# De qué motor es un modelo, por cómo se escribe su identificador.
def motor_de(modelo: str) -> str | None:
    m = modelo.strip().lower()
    if m in ("calculadora", "ninguno", ""):
        return None
    if m.startswith("claude:"):
        return "claude"
    if m.startswith("gpt:"):
        return "gpt"
    if m.startswith("gemini") or ":gemini" in m:
        return "gemini"
    if m.startswith("extra:") or "/" in m:
        return "extra"
    return None

# Dos días. Uno sería demasiado estricto —el reloj de GitHub entrega tarde y
# hay días sin guardián—, y tres ya es una tarde entera de producción
# pudiendo haber cambiado sin que nos enteremos.
DIAS_QUE_VALE = 2

# Los archivos de copia de producto. Los mismos que vigila `cifras.py` más
# los dos que el 04-12 enseñaron que faltaban: `layout.tsx`, donde vive la
# `description` que sale en Google, y la portada, que es donde el reclamo se
# vuelve a escribir cada vez que se rehace.
COPIA = [
    "kairo/src/lib/i18n.tsx",
    "kairo/src/app/layout.tsx",
    "kairo/src/app/page.tsx",
    "kairo/src/app/precios/contenido.tsx",
    "kairo/src/components/PricingCards.tsx",
    "kairo/src/components/ElegirPlan.tsx",
    "kairo/src/app/multas/contenido.tsx",
    "kairo/src/app/cartas-de-hacienda/contenido.tsx",
    "kairo/src/app/contratos/contenido.tsx",
    "kairo/src/app/crear-una-app/contenido.tsx",
    "kairo/src/app/sin-suscripcion/contenido.tsx",
    "kairo/src/app/avisos-de-plazos/contenido.tsx",
    "kairo/src/app/estudio-con-ia/contenido.tsx",
    "kairo/src/app/legal/contenido.tsx",
]

# Cómo se nombra cada motor en un texto de venta. Importa el detalle:
#
#  - `GPT` solo cuenta como palabra suelta. "GPTs" en plural NO es una
#    promesa: es el nombre genérico con el que la gente llama a los agentes
#    personalizados, y la explicación de las Mentes lo usa así a propósito
#    ("es lo que otros llaman GPTs"). Y "ChatGPT" tampoco: nombrar a un
#    competidor no es prometer su motor.
#  - `Gemini` cuenta aunque hoy tenga clave, porque el día que no la tenga
#    esto tiene que cantar igual.
COMO_SE_NOMBRA = {
    "claude": re.compile(r"\bClaude\b", re.I),
    "gpt": re.compile(r"(?<!Chat)\bGPT\b(?!s)"),
    "gemini": re.compile(r"\bGemini\b", re.I),
}

# Lo que nombra un motor y NO es una promesa de la web. Cada excepción con
# su motivo escrito, como el `A_MANO` de `copia-del-prompt.py`: una
# excepción sin motivo es un agujero que nadie se atreve a quitar después.
PERDONADO = [
    (
        "necesita la clave de Gemini",
        "Mensaje de error del servidor, no venta: dice qué falta por poner.",
    ),
    (
        "conecta la clave de Gemini",
        "Lo mismo: le dice al dueño qué conectar.",
    ),
    (
        "los cerebros conectados",
        "Habla de lo que hay, sin nombrar ninguno.",
    ),
    # Las mismas de arriba en inglés. Faltaban, y el 08-12 el verificador las
    # cantó: un mensaje de error que dice qué clave poner no es una promesa,
    # y un verificador con falsos positivos se apaga solo.
    (
        "needs the Gemini key",
        "Mensaje de error en inglés: dice qué falta por configurar.",
    ),
    (
        "set up the Gemini key",
        "Lo mismo, en la otra variante.",
    ),
    (
        "servers are overloaded",
        "Error de saturación del proveedor. Nombra al motor para explicar "
        "qué ha pasado, no para prometerlo.",
    ),
    (
        "servidores de Gemini están saturados",
        "El mismo error, en castellano.",
    ),
]


def leer(ruta: str, ref: str | None) -> str | None:
    """El archivo, de la rama o de una referencia de git. None si no está."""
    if ref is None:
        try:
            with open(ruta, encoding="utf-8") as f:
                return f.read()
        except FileNotFoundError:
            return None
    r = subprocess.run(
        ["git", "show", f"{ref}:{ruta}"], capture_output=True, text=True
    )
    return r.stdout if r.returncode == 0 else None


def sin_comentarios(texto: str) -> str:
    """Fuera los comentarios, y aquí es más necesario que en ningún sitio.

    Este repositorio habla de Claude y de GPT en los comentarios todo el
    rato: la historia del reclamo está escrita dentro de los archivos que
    vigila este script, a propósito, para que no se pierda. Sin esto, el
    verificador acusaría a los comentarios que explican el problema.

    Los bloques se cambian por sus mismos saltos de línea para no mover los
    números de línea de abajo: un verificador que da bien el fallo y mal la
    línea manda a leer el archivo entero.
    """
    texto = re.sub(
        r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), texto, flags=re.S
    )
    return re.sub(r"(?<!:)//[^\n]*", "", texto)


def motores_vistos() -> tuple[dict[str, tuple[date, int, str]], int]:
    """Qué motores se ha visto contestar, cuándo por última vez y cuántas.

    Devuelve {motor: (última fecha, respuestas contadas, dónde se vio)} y el
    total de respuestas del registro. Las líneas son histórico: se añaden.
    """
    visto: dict[str, tuple[date, int, str]] = {}
    total = 0
    try:
        with open(VISTOS, encoding="utf-8") as f:
            crudo = f.read()
    except FileNotFoundError:
        return {}, 0

    for linea in crudo.split("\n"):
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        partes = linea.split()
        if len(partes) < 3:
            continue
        try:
            cuando = datetime.strptime(partes[0], "%Y-%m-%d").date()
            cuantas = int(partes[-1])
        except ValueError:
            continue
        motor = partes[-2].lower()
        if motor not in ("gemini", "claude", "gpt", "extra"):
            motor = motor_de(partes[-3]) or motor
        total += cuantas
        antes = visto.get(motor)
        donde = " ".join(partes[1:4])
        if antes is None:
            visto[motor] = (cuando, cuantas, donde)
        else:
            visto[motor] = (
                max(antes[0], cuando),
                antes[1] + cuantas,
                donde if cuando >= antes[0] else antes[2],
            )
    return visto, total


def claves_declaradas() -> tuple[dict[str, bool], date | None, list[str]]:
    """Lee `motores-con-clave.txt`: qué motor tiene clave, y de cuándo es."""
    try:
        with open(ESTADO, encoding="utf-8") as f:
            crudo = f.read()
    except FileNotFoundError:
        return {}, None, []

    tiene: dict[str, bool] = {}
    fechas: list[date] = []
    fuentes: list[str] = []
    for linea in crudo.split("\n"):
        linea = linea.strip()
        if not linea or linea.startswith("#"):
            continue
        partes = linea.split(None, 3)
        if len(partes) < 3:
            continue
        motor, si_no, cuando = partes[0].lower(), partes[1].lower(), partes[2]
        tiene[motor] = si_no in ("sí", "si", "yes")
        try:
            fechas.append(datetime.strptime(cuando, "%Y-%m-%d").date())
        except ValueError:
            continue
        if len(partes) == 4:
            fuentes.append(f"{motor}: {partes[3]}")
    return tiene, (max(fechas) if fechas else None), fuentes


def promesas(ref: str | None, sin_clave: list[str]) -> list[tuple[str, int, str, str]]:
    """Cada sitio donde la copia nombra un motor que no tiene clave."""
    hallazgos: list[tuple[str, int, str, str]] = []
    for ruta in COPIA:
        texto = leer(ruta, ref)
        if texto is None:
            continue
        for n, linea in enumerate(sin_comentarios(texto).split("\n"), 1):
            if any(p in linea for p, _ in PERDONADO):
                continue
            for motor in sin_clave:
                if COMO_SE_NOMBRA[motor].search(linea):
                    hallazgos.append((ruta, n, motor, linea.strip()[:120]))
    return hallazgos


def main() -> int:
    tiene, cuando, fuentes = claves_declaradas()
    visto, respuestas = motores_vistos()
    hoy = date.today()

    print(f"PRUEBA FUERTE — motores vistos contestar ({VISTOS}):")
    if visto:
        for motor in sorted(visto):
            f, c, donde = visto[motor]
            edad = (hoy - f).days
            fresco = "" if edad <= DIAS_QUE_VALE_VISTO else "  (CADUCADO)"
            print(f"  {motor:8} última vez {f} ({edad} d) · {c} respuestas · {donde}{fresco}")
    else:
        print("  (ninguno registrado)")
    print(f"  total de respuestas en el registro: {respuestas}")
    print()

    print(f"FUENTE SECUNDARIA — claves declaradas ({ESTADO}):")
    if tiene and cuando:
        edad_claves = (hoy - cuando).days
        print(f"  dato del {cuando} ({edad_claves} d){'' if edad_claves <= DIAS_QUE_VALE else '  (CADUCADO)'}")
        for motor in sorted(tiene):
            print(f"  {motor:8} {'con clave' if tiene[motor] else 'SIN CLAVE'}")
    else:
        edad_claves = 10**6
        print("  (no hay dato, o no se entiende)")
    print()

    # La marca que la web puede nombrar: gemini, claude, gpt. `extra` es el
    # proveedor de repuesto y no se nombra en ninguna página.
    MARCAS = ["gemini", "claude", "gpt"]

    def prueba(motor: str) -> tuple[str, str]:
        """(veredicto, por qué) para un motor nombrado en la web."""
        v = visto.get(motor)
        if v and (hoy - v[0]).days <= DIAS_QUE_VALE_VISTO:
            return "ok", f"visto contestar {v[1]} vez/veces, la última el {v[0]}"
        if edad_claves <= DIAS_QUE_VALE and tiene.get(motor) is True:
            return "ok", f"clave declarada el {cuando}"
        if edad_claves <= DIAS_QUE_VALE and tiene.get(motor) is False:
            return "falso", "sin clave, y nunca se le ha visto contestar"
        if tiene.get(motor) is False:
            return "falso", f"sin clave según el dato del {cuando} (caducado) y nunca visto contestar"
        return "sin prueba", "nunca se le ha visto contestar y no hay dato de clave fresco"

    sin_prueba = {m: prueba(m) for m in MARCAS}
    falsos = [m for m, (v, _) in sin_prueba.items() if v == "falso"]
    dudosos = [m for m, (v, _) in sin_prueba.items() if v == "sin prueba"]

    if not falsos and not dudosos:
        print("✅ Todas las marcas que la web puede nombrar están probadas.")
        return 0

    en_main = promesas("origin/main", falsos + dudosos)
    en_rama = promesas(None, falsos + dudosos)

    def pintar(titulo: str, hallazgos: list, nota: str = "") -> None:
        print(titulo)
        if hallazgos:
            for ruta, n, motor, linea in hallazgos:
                v, porque = sin_prueba[motor]
                marca = "✗" if v == "falso" else "·"
                print(f"  {marca} {ruta}:{n} nombra {motor.upper()} — {porque}")
                print(f"      {linea}")
        else:
            print("  ✅ no nombra ningún motor sin prueba")
        if nota:
            print(nota)
        print()

    pintar("PRODUCCIÓN (origin/main) — esta decide", en_main)
    pintar(
        "LA RAMA (árbol de trabajo) — informativa",
        en_rama,
        "  (un arreglo de texto en la rama no se publica hasta la fusión)",
    )

    rotos = [h for h in en_main if sin_prueba[h[2]][0] == "falso"]
    if rotos:
        print("La web promete motores que no hay prueba de que funcionen, y de")
        print("al menos uno consta que no tiene clave. Se arregla poniendo la")
        print("clave que falte, o diciendo lo que sí hay.")
        return 1

    if [h for h in en_main if sin_prueba[h[2]][0] == "sin prueba"]:
        print("⚪ La web nombra motores de los que NO hay prueba de que")
        print("   contesten. No digo que estén mal: digo que nadie lo ha visto.")
        print("   Lo prueba su examen diario en cuanto uno de ellos conteste.")
        return 2

    print("✅ Lo que promete la web es lo que se ha visto funcionar.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
