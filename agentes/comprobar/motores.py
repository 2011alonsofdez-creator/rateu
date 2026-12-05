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

DE DÓNDE SALE EL DATO, Y POR QUÉ NO DEL CÓDIGO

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

    if not tiene or cuando is None:
        print(f"⚪ No puedo juzgar: falta {ESTADO} o no se entiende.")
        print("   Lo rellena el guardián con el log de `revisar.yml` de hoy.")
        return 2

    edad = (date.today() - cuando).days
    print(f"Motores con clave, según {ESTADO} ({cuando}, {edad} día(s)):")
    for motor in sorted(tiene):
        print(f"  {motor:8} {'con clave' if tiene[motor] else 'SIN CLAVE'}")
    for f in fuentes:
        print(f"    · {f}")
    print()

    if edad > DIAS_QUE_VALE:
        print(f"⚪ Ese dato tiene {edad} días y solo valen {DIAS_QUE_VALE}.")
        print("   No digo verde ni rojo: digo que no lo sé. Que el guardián")
        print("   copie el log de `revisar.yml` de hoy y vuelve a correrme.")
        return 2

    sin_clave = [m for m, hay in tiene.items() if not hay and m in COMO_SE_NOMBRA]
    if not sin_clave:
        print("✅ Todos los motores que vigilo tienen clave: no hay nada que")
        print("   pueda prometerse de más.")
        return 0

    en_main = promesas("origin/main", sin_clave)
    en_rama = promesas(None, sin_clave)

    print(f"PRODUCCIÓN (origin/main) — esta decide")
    if en_main:
        for ruta, n, motor, linea in en_main:
            print(f"  ✗ {ruta}:{n} nombra {motor.upper()}, que no tiene clave")
            print(f"      {linea}")
    else:
        print("  ✅ ninguna cadena nombra un motor sin clave")
    print()

    print("LA RAMA (árbol de trabajo) — informativa")
    if en_rama:
        for ruta, n, motor, linea in en_rama:
            print(f"  ✗ {ruta}:{n} nombra {motor.upper()}")
    else:
        print("  ✅ ninguna cadena nombra un motor sin clave")
    print("  (un arreglo de texto en la rama no se publica hasta la fusión:")
    print("   si aquí está limpio y arriba no, lo que falta es fusionar)")
    print()

    if en_main:
        print("La web promete motores que Kairo no tiene.")
        print("Se arregla de dos maneras, y la primera es mejor porque")
        print("arregla el texto Y la función: poner la clave que falte, o")
        print("decir lo que sí hay («varios motores de IA»).")
        return 1

    print("✅ Lo que promete la web es lo que Kairo tiene.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
