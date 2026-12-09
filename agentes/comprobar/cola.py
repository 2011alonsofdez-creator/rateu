#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Mira la cola: qué sigue abierto y a quién espera cada cosa.

   python3 agentes/comprobar/cola.py            # el resumen
   python3 agentes/comprobar/cola.py --todo     # una línea por tarea abierta

POR QUÉ EXISTE (09-12)

El 04-11 el radar escribió esto en el backlog, y es el hallazgo entero:

  «La cola no distingue "bloqueado del todo" de "bloqueado en parte". El P1 de
  los textos legales llevaba tres días parado ENTERO porque le faltaban cuatro
  datos del dueño, y resulta que eso era verdad de tres de los cuatro
  documentos. El cuarto —la política de cookies— no necesitaba nada de nadie y
  se escribió en una mañana.»

Y propuso el arreglo: cada tarea que espere al dueño lleva una línea «el trozo
que no te espera» con lo que SÍ se puede hacer sin él, o dice que no hay
ninguno. Lo repasó a mano con los 17 abiertos de aquel día y acabó pidiendo lo
único que no hizo: «lo que falta es que sea el formato y no un repaso de un
día».

Treinta y cinco días después no lo lleva ni una tarea. Y no es por desidia: es
el fallo que el diario del entrenador tiene escrito desde el 03-11 —una regla
que pide un acto de voluntad al final del turno no se cumple—. La cola ha
pasado de 17 tareas abiertas a 77, así que hoy la primera media hora de cada
turno del constructor se va en leer 4.000 líneas para descubrir que los P1 de
arriba son todos del dueño. Eso ha pasado hoy, otra vez, antes de escribir
esto.

Así que la regla se vuelve programa, como `cifras.py` y `copia-del-prompt.py`.

QUÉ HACE

1. Cuenta lo abierto y lo cerrado de cada prioridad, para que nadie tenga que
   fiarse de su memoria de la cola.
2. Dice, de cada tarea abierta, si lleva la línea del trozo que no espera.
3. Saca por delante las tareas abiertas que NO esperan al dueño, que son las
   que un agente puede coger hoy sin pedir permiso a nadie.

QUÉ NO HACE, Y A PROPÓSITO

No adivina a quién espera una tarea. Lo lee de una etiqueta escrita a mano por
quien abrió el hallazgo, porque es quien sabe dónde está la costura. Un script
que lo dedujera del texto se equivocaría, y un verificador con falsos positivos
se apaga solo (eso lo aprendimos con `motores.py` el 08-12).

SALIDA

0 si toda tarea abierta nacida a partir del 09-12 lleva su etiqueta.
1 si alguna no la lleva.
2 si no puede leer el backlog.

Las nacidas ANTES del 09-12 se cuentan como heredadas y nunca ponen esto en
rojo: no se le exige a lo de atrás un formato que no existía. Esa cuenta solo
puede bajar.
"""

import io
import os
import re
import sys
import datetime

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
BACKLOG = os.environ.get("KAIRO_BACKLOG") or os.path.join(RAIZ, "agentes",
                                                           "backlog.md")

# El día en que existe este script. A lo anterior no se le exige la etiqueta.
DESDE = datetime.date(2026, 12, 9)

# La etiqueta, con las palabras que eligió el radar el 04-11. Se busca el texto,
# no el formato: vale en negrita, con dos puntos o dentro de una frase.
ETIQUETA = re.compile(r"trozo que no te espera", re.I)

# Quién tiene que mover la tarea. Se escribe en el mismo corchete del origen.
ESPERA = re.compile(r"\[espera:\s*([^\]]+)\]", re.I)

ORIGEN = re.compile(r"\[origen:([^\]]*)\]")
FECHA = re.compile(r"(20\d\d)-(\d\d)-(\d\d)")

PRIORIDADES = ("P1", "P2", "P3")


def hoy():
    """La fecha de hoy, o la que diga KAIRO_HOY (para poder probarlo)."""
    v = os.environ.get("KAIRO_HOY", "").strip()
    if v:
        m = FECHA.search(v)
        if m:
            return datetime.date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    return datetime.date.today()


def cerrada(titular):
    """Cerrada = tachada, o DESCARTADA en mayúsculas. Lo demás está abierto.

    Las dos son convenciones del propio archivo: lo hecho se tacha y se mueve a
    `## Hecho`; lo descartado se queda donde está con su motivo. No vale buscar
    "hecho" en minúsculas: la tarea de los cuatro textos legales lleva tres
    "hecho 2026-11-xx" dentro y sigue abierta por el cuarto.

    Devuelve también si el titular grita HECHO o ARREGLADO sin estar tachado,
    que es una tarea marcada a medias y hay que mirarla a mano.
    """
    tachada = titular.lstrip("- ").startswith("**~~")
    descartada = bool(re.search(r"DESCARTAD\w*", titular))
    grita = bool(re.search(r"\b(HECHO|HECHA|HECHAS|HECHOS|ARREGLAD\w*|"
                           r"RESUELT\w*|CONTESTAD\w*)", titular))
    return tachada or descartada, grita and not (tachada or descartada)


def tareas():
    """Devuelve las tareas de P1, P2 y P3 con su cuerpo entero."""
    if not os.path.exists(BACKLOG):
        return None
    lineas = io.open(BACKLOG, encoding="utf-8").read().split("\n")
    seccion = None
    fuera = []
    for i, l in enumerate(lineas):
        if l.startswith("## "):
            seccion = l[3:].strip()
        if l.startswith("- ") and seccion in PRIORIDADES:
            if re.match(r"- \(vac[ií]o\)", l):   # el hueco de una prioridad vacía
                continue
            fuera.append({"prioridad": seccion, "linea": i + 1,
                          "titular": l, "cuerpo": [l]})
        elif fuera and seccion in PRIORIDADES and not l.startswith("## "):
            fuera[-1]["cuerpo"].append(l)
    for t in fuera:
        t["texto"] = "\n".join(t["cuerpo"])
        t["cerrada"], t["a_mano"] = cerrada(t["titular"])
        m = ORIGEN.search(t["titular"])
        t["origen"] = m.group(1).strip() if m else ""
        f = FECHA.search(t["origen"])
        t["fecha"] = (datetime.date(int(f.group(1)), int(f.group(2)),
                                   int(f.group(3))) if f else None)
        a = re.match(r"\s*([a-záéíóúñ]+)", t["origen"], re.I)
        t["agente"] = a.group(1).lower() if a else "?"
        t["trozo"] = bool(ETIQUETA.search(t["texto"]))
        e = ESPERA.search(t["texto"])
        t["espera"] = e.group(1).strip().lower() if e else ""
    return fuera


def limpio(titular, ancho=96):
    """El titular sin el adorno, para que quepa en una línea."""
    t = titular.lstrip("- ")
    t = ORIGEN.sub("", t)
    t = ESPERA.sub("", t)
    t = t.replace("**", "").replace("~~", "").replace("`", "")
    t = re.sub(r"\s+", " ", t).strip(" ·—-")
    return t if len(t) <= ancho else t[:ancho - 1] + "…"


def main():
    todo = "--todo" in sys.argv
    ts = tareas()
    if ts is None:
        print("No encuentro %s. Esto no se puede comprobar." % BACKLOG)
        return 2
    h = hoy()

    print("LA COLA, %s" % h.isoformat())
    print()
    for p in PRIORIDADES:
        de = [t for t in ts if t["prioridad"] == p]
        if not de:
            continue
        ab = [t for t in de if not t["cerrada"]]
        print("  %-3s %3d tareas · %3d abiertas · %3d cerradas"
              % (p, len(de), len(ab), len(de) - len(ab)))

    raras = [t for t in ts if t["a_mano"]]
    if raras:
        print()
        print("  A mano (dice HECHO pero no está tachada, mírala):")
        for t in raras:
            print("    %s:%d  %s" % ("backlog.md", t["linea"], limpio(t["titular"], 70)))

    abiertas = [t for t in ts if not t["cerrada"]]
    con_dueno = [t for t in abiertas if "dueño" in t["espera"]]
    nuestras = [t for t in abiertas if "nosotros" in t["espera"]]
    notas = [t for t in abiertas if "nadie" in t["espera"]]
    sin_etiqueta = [t for t in abiertas if not t["espera"]]

    print()
    print("A QUIÉN ESPERAN LAS %d ABIERTAS" % len(abiertas))
    print("  %3d esperan al dueño" % len(con_dueno))
    print("  %3d son nuestras  <- de aquí sale el trabajo de hoy" % len(nuestras))
    print("  %3d no esperan a nadie: son notas, no hay nada que hacer" % len(notas))
    print("  %3d sin etiquetar" % len(sin_etiqueta))

    if nuestras:
        print()
        print("LO QUE SE PUEDE COGER HOY SIN PEDIR PERMISO")
        for t in sorted(nuestras, key=lambda t: (t["prioridad"],
                                                  t["fecha"] or datetime.date(2000, 1, 1))):
            dias = (h - t["fecha"]).days if t["fecha"] else "?"
            print("  %-2s · %s · %-12s · %3s d · %s"
                  % (t["prioridad"], t["fecha"] or "sin fecha", t["agente"],
                     dias, limpio(t["titular"], 80)))

    faltan = [t for t in con_dueno if not t["trozo"]]
    nuevas = [t for t in faltan if t["fecha"] and t["fecha"] >= DESDE]
    heredadas = [t for t in faltan if not (t["fecha"] and t["fecha"] >= DESDE)]

    print()
    print("EL TROZO QUE NO TE ESPERA (la línea que pidió el radar el 04-11)")
    print("  %3d de las %d que esperan al dueño la llevan"
          % (len(con_dueno) - len(faltan), len(con_dueno)))
    print("  %3d heredadas sin ella (anteriores al %s: no ponen esto en rojo)"
          % (len(heredadas), DESDE.isoformat()))
    print("  %3d nacidas desde el %s sin ella" % (len(nuevas), DESDE.isoformat()))

    if todo:
        print()
        print("TODAS LAS ABIERTAS")
        for t in sorted(abiertas, key=lambda t: (t["prioridad"],
                                                 -(t["fecha"] or datetime.date(2000, 1, 1)).toordinal())):
            quien = t["espera"] or "sin etiquetar"
            print("  %-2s · %s · %-12s · %-14s · %s · %s"
                  % (t["prioridad"], t["fecha"] or "sin fecha", t["agente"],
                     quien, "trozo ok" if t["trozo"] else "sin trozo",
                     limpio(t["titular"], 70)))

    if nuevas:
        print()
        print("FALTA LA LÍNEA EN %d TAREA(S) DE HOY O DE DESPUÉS:" % len(nuevas))
        for t in nuevas:
            print("  backlog.md:%d  %s" % (t["linea"], limpio(t["titular"], 70)))
        print()
        print("Se arregla escribiendo dentro de la tarea una línea que diga qué")
        print("se puede hacer sin el dueño —o que no hay nada— con las palabras")
        print("«el trozo que no te espera», y marcando en el titular")
        print("`[espera: dueño]` o `[espera: nosotros]`.")
        return 1

    print()
    print("Toda tarea abierta nacida desde el %s dice a quién espera y qué se"
          % DESDE.isoformat())
    print("puede hacer sin él.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except BrokenPipeError:     # alguien lo ha pasado por `| head`
        try:
            sys.stdout.close()
        finally:
            sys.exit(0)
