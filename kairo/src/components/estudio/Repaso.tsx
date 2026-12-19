"use client";

import { useEffect, useState } from "react";
import type { Pregunta, Resultado, Tarjeta } from "@/lib/ia/estudio";
import { Clock, Refresh } from "@/components/Icons";

/* REPASO DE HOY (19-12): lo que el algoritmo SM-2 dice que te toca
   repasar hoy para no olvidarlo, y tus fallos. Ver lib/repaso.ts. Si
   falta la tabla (migración 0034 sin pegar) o aún no has contestado
   nada, no se ve. */

type Resumen = { falta?: boolean; hoy?: { test: number; tarjetas: number }; fallos?: number; total?: number };

export function RepasoDeHoy({ es, refrescar = 0, onEmpezar }: { es: boolean; refrescar?: number; onEmpezar: (r: Resultado) => void }) {
  const [d, setD] = useState<Resumen | null>(null);
  const [cargando, setCargando] = useState<string | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch("/api/estudio/repaso")
      .then((r) => r.json())
      .then((j: Resumen) => vivo && setD(j))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [refrescar]);

  if (!d || d.falta || !d.total || !d.hoy) return null;

  const empezar = async (lista: "hoy" | "fallos", pedido?: "test" | "tarjetas") => {
    setCargando(lista);
    const j = (await fetch(`/api/estudio/repaso?lista=${lista}${pedido ? `&tipo=${pedido}` : ""}`)
      .then((r) => r.json())
      .catch(() => null)) as { items?: { tipo: string; contenido: unknown }[] } | null;
    setCargando(null);
    const todos = j?.items ?? [];
    // Los fallos pueden ser de las dos clases: primero las preguntas, si hay.
    const tipo: "test" | "tarjetas" = pedido ?? (todos.some((i) => i.tipo === "test") ? "test" : "tarjetas");
    const items = todos.filter((i) => i.tipo === tipo).map((i) => i.contenido);
    if (!items.length) return;
    const titulo = lista === "hoy" ? (es ? "Repaso de hoy" : "Today's review") : es ? "Tus fallos" : "Your mistakes";
    onEmpezar(
      tipo === "test"
        ? { tipo: "test", titulo, preguntas: items as Pregunta[] }
        : { tipo: "tarjetas", titulo, tarjetas: items as Tarjeta[] },
    );
  };

  const { test, tarjetas } = d.hoy;
  const nada = !test && !tarjetas;
  const boton =
    "inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[13px] font-medium transition hover:border-line-hi hover:bg-panel-hi disabled:opacity-50";

  return (
    <div className="mt-4 rounded-3xl border border-line bg-panel p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[color-mix(in_oklab,var(--blue)_14%,transparent)] text-[var(--blue)]" aria-hidden>
          <Clock className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[15.5px] font-semibold">{es ? "Repaso de hoy" : "Today's review"}</p>
          <p className="text-[13px] leading-snug text-muted">
            {nada
              ? es
                ? "Hoy no te toca repasar nada. Lo que sabes vuelve justo antes de que se te olvide."
                : "Nothing to review today. What you know comes back right before you'd forget it."
              : es
                ? "Lo que se te iba a olvidar, justo a tiempo. Lo que falles vuelve mañana; lo que sepas, cada vez más tarde."
                : "What you were about to forget, just in time. Misses come back tomorrow; what you know, later and later."}
          </p>
        </div>
      </div>
      {(test > 0 || tarjetas > 0 || (d.fallos ?? 0) > 0) && (
        <div className="mt-3 flex flex-wrap gap-2">
          {test > 0 && (
            <button onClick={() => empezar("hoy", "test")} disabled={cargando !== null} className={`${boton} border-[var(--blue)]/40`}>
              {es ? `Repasar ${Math.min(test, 20)} ${test === 1 ? "pregunta" : "preguntas"}` : `Review ${Math.min(test, 20)} questions`}
            </button>
          )}
          {tarjetas > 0 && (
            <button onClick={() => empezar("hoy", "tarjetas")} disabled={cargando !== null} className={boton}>
              {es ? `Repasar ${Math.min(tarjetas, 20)} ${tarjetas === 1 ? "tarjeta" : "tarjetas"}` : `Review ${Math.min(tarjetas, 20)} cards`}
            </button>
          )}
          {(d.fallos ?? 0) > 0 && (
            <button onClick={() => empezar("fallos")} disabled={cargando !== null} className={`${boton} text-muted`}>
              <Refresh className="h-3.5 w-3.5" />
              {es ? `Mis fallos (${d.fallos})` : `My mistakes (${d.fallos})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
