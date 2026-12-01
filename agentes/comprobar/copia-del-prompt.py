#!/usr/bin/env python3
"""¿Lo que entrena a Kairo dice lo mismo que lo que Kairo es?

POR QUÉ EXISTE ESTO (01-12).

El dueño afina un modelo propio en Hugging Face. `entrenamiento/
generar_ejemplos.py` arma el sistema con `prompt_kairo.txt` + reglas, le
pregunta a Gemini y guarda las respuestas como ejemplos de entrenamiento.
O sea: **ese archivo de texto decide cómo se comporta el modelo que viene
después**, y es una copia a mano del prompt de verdad.

El 28-11 el radar midió que la copia iba tres días por detrás y le faltaban
cuatro bloques. El dueño la puso al día ese mismo día, en el mismo commit que
el prompt. Que esta vez se acordara no es un mecanismo: esto lo es.

Es el mismo agujero que `cifras.py` tapa con las cifras, un piso más abajo:
allí el material decía una cifra vieja; aquí el material **entrena** una
conducta vieja. Y un modelo entrenado no se arregla con un merge.

QUÉ COMPARA, Y POR QUÉ ASÍ

Dos parejas, cada una consigo misma:

1. **PRODUCCIÓN** (`origin/main`): la copia de main contra el prompt de main.
   Es la que manda, porque es la que de verdad genera los ejemplos. **Esta
   decide el veredicto**: si falla, el script sale con 1.
2. **LA RAMA** (el árbol de trabajo): la copia contra el prompt de esta rama.
   Hoy difieren a propósito —la rama tiene cuatro bloques que main no tiene y
   los agentes han tocado texto que la copia no ha visto—, así que se
   **informa y no se suspende**. El día que se fusione, esta pareja pasa a
   contar: está escrito aquí para que el que lo lea entonces sepa que el
   cambio es de una línea (`RAMA_CUENTA = True`).

QUÉ ES UN FALLO Y QUÉ NO

- **Fallo**: una sección que está en la copia y **dice algo distinto** en el
  prompt. Eso es la copia envejecida, que es justo lo que hay que cazar.
- **Fallo**: una sección que está en la copia y **no existe** en el prompt.
  Es texto que se quedó ahí cuando el prompt lo quitó.
- **No es fallo**: una sección del prompt que la copia no tiene. La copia es
  el tronco común a propósito: deja fuera los bloques que solo entran según
  la pregunta (la fecha, el buscador, los papeles). Se listan para que se vea.
"""

import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
COPIA = "entrenamiento/prompt_kairo.txt"
PROMPT = "kairo/src/lib/ia/prompt.ts"

# El día que la rama se fusione, esto pasa a True y la segunda pareja cuenta.
RAMA_CUENTA = False

# LO QUE LA COPIA ESCRIBE A MANO, Y NO ES UN DESCUIDO (01-12).
#
# `prompt_kairo.txt` no es un calco de `prompt.ts`: es el prompt **ya armado**
# para una conversación cualquiera, y hay tres trozos que el código no tiene
# escritos tal cual porque los construye al vuelo. Están aquí con su nombre
# para que el verificador no los cante como sobras todos los días:
#
#   TONO                  el código hace `TU TONO\n- ${estilo}` con el tono
#                         elegido (`TONOS` en prompt.ts); la copia escribe el
#                         tono "cercano" ya resuelto.
#   EN ESTA CONVERSACIÓN  el estado de ESA petición —aquí, sin resultados de
#                         búsqueda delante—, que el código emite con otros
#                         nombres según lo que haya.
#
# Y una tercera que este verificador NO vigila, dicho para que nadie crea que
# sí: el apartado «SOBRE KAIRO (datos reales…)» junta a mano lo que en el
# código son `LO QUE SABES HACER` y `LO QUE CUESTA USARTE`, **con las cifras
# escritas a mano**. Eso no se compara aquí: desde el 01-12 lo vigila
# `cifras.py`, que es quien sabe de cifras, y allí está dicho por qué.
A_MANO = {
    "TONO": "el código lo arma con `TU TONO` + el tono elegido",
    "EN ESTA CONVERSACIÓN": "es el estado de la petición, no una sección fija",
}

# Un título de sección: línea entera en mayúsculas, pegada al margen.
# Pegada al margen importa: dentro de `prompt.ts` el texto del prompt empieza
# en la columna 0 y los comentarios de la casa —que también gritan en
# mayúsculas— van indentados o detrás de `/*` y ` *`.
TITULO = re.compile(r"^(?![/* ])([A-ZÁÉÍÓÚÜÑ][A-ZÁÉÍÓÚÜÑ0-9 ,.:;¿?¡!\"'()\-—]{2,})$")


def sin_acentos_ni_espacios(t: str) -> str:
    """Para comparar: un espacio es un espacio y un salto de línea también."""
    return re.sub(r"\s+", " ", t).strip()


def secciones(texto: str) -> dict[str, str]:
    """Parte un texto en {título: cuerpo} por sus líneas en mayúsculas."""
    fuera: dict[str, str] = {}
    titulo, cuerpo = None, []
    for linea in texto.split("\n"):
        m = TITULO.match(linea.rstrip())
        if m:
            if titulo:
                fuera[titulo] = "\n".join(cuerpo)
            titulo, cuerpo = m.group(1).strip(), []
        elif titulo is not None:
            cuerpo.append(linea)
    if titulo:
        fuera[titulo] = "\n".join(cuerpo)
    return fuera


def cuerpo_comparable(t: str) -> str:
    """El cuerpo listo para comparar, con las interpolaciones como comodín.

    En `prompt.ts` una cifra viaja como `${CREDITOS.fast}` y en la copia viaja
    ya resuelta ("2"). Comparar eso literalmente daría un fallo falso todos los
    días, así que cada `${...}` se convierte en un comodín y la comparación se
    hace con una expresión regular. Las cifras ya las vigila `cifras.py`.
    """
    t = sin_acentos_ni_espacios(t)
    # Se corta en el primer acento grave: ahí acaba el literal de TypeScript.
    t = t.split("`")[0].strip()
    return t


def coincide(copia: str, prompt: str) -> bool:
    a, b = cuerpo_comparable(copia), cuerpo_comparable(prompt)
    if a == b:
        return True
    if "${" not in b:
        return False
    patron = "".join(
        ".{0,80}" if trozo.startswith("${") else re.escape(trozo)
        for trozo in re.split(r"(\$\{[^}]*\})", b)
    )
    return re.fullmatch(patron, a) is not None


def de_git(ref: str, ruta: str) -> str | None:
    r = subprocess.run(
        ["git", "-C", str(RAIZ), "show", f"{ref}:{ruta}"],
        capture_output=True, text=True,
    )
    return r.stdout if r.returncode == 0 else None


def del_disco(ruta: str) -> str | None:
    f = RAIZ / ruta
    return f.read_text(encoding="utf-8") if f.exists() else None


def comparar(nombre: str, copia_txt: str, prompt_txt: str, cuenta: bool) -> int:
    sc, sp = secciones(copia_txt), secciones(prompt_txt)
    distintas = [t for t in sc if t in sp and not coincide(sc[t], sp[t])]
    sobran = [t for t in sc if t not in sp and t not in A_MANO]
    a_mano = [t for t in sc if t not in sp and t in A_MANO]
    faltan = [t for t in sp if t not in sc]

    print(f"\n{nombre}")
    print(f"  copia: {len(sc)} secciones · prompt: {len(sp)} secciones")
    for t in distintas:
        print(f"  ✗ DISTINTA: «{t}» dice una cosa en la copia y otra en el prompt")
    for t in sobran:
        print(f"  ✗ SOBRA: «{t}» está en la copia y ya no existe en el prompt")
    for t in a_mano:
        print(f"  · a mano (no es copia): «{t}» — {A_MANO[t]}")
    if faltan:
        print(f"  · solo en el prompt (normal, son los bloques que entran según la pregunta):")
        print("      " + ", ".join(f"«{t}»" for t in faltan))
    if not distintas and not sobran:
        print("  ✓ lo que la copia dice, el prompt lo dice igual")
        return 0
    if not cuenta:
        print("  (no cuenta para el veredicto todavía: ver RAMA_CUENTA en este archivo)")
        return 0
    return 1


def main() -> int:
    fallos = 0

    cm, pm = de_git("origin/main", COPIA), de_git("origin/main", PROMPT)
    if cm is None or pm is None:
        print("PRODUCCIÓN: no se ha podido leer `origin/main`. ¿Falta un `git fetch`?")
        print("No se da por bueno lo que no se ha podido mirar.")
        return 1
    fallos += comparar("PRODUCCIÓN (origin/main) — esta decide", cm, pm, cuenta=True)

    cr, pr = del_disco(COPIA), del_disco(PROMPT)
    if cr is None or pr is None:
        print("\nLA RAMA: no está `entrenamiento/` en este árbol; nada que comparar.")
    else:
        fallos += comparar("LA RAMA (árbol de trabajo)", cr, pr, cuenta=RAMA_CUENTA)

    print()
    if fallos:
        print("La copia con la que se entrena NO dice lo mismo que el prompt.")
        print("Se arregla copiando las secciones señaladas de `prompt.ts` al")
        print("archivo de texto. Y si el prompt es el que está mal, al revés.")
        return 1
    print("Lo que entrena a Kairo dice lo mismo que lo que Kairo es.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
