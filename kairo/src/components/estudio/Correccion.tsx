"use client";

import { useState } from "react";
import type { Correccion } from "@/lib/ia/corregir";
import { Check, Close, Pencil } from "@/components/Icons";

/* Lo que sale al corregir unos deberes (23-12): el veredicto, los pasos
   uno a uno (bien / error / falta), una pista y, solo si la pides, la
   solución entera. La idea es que lo arregles tú, no copiarlo. */

const VEREDICTO = {
  bien: { color: "var(--green)", es: "¡Está bien!", en: "It's right!" },
  casi: { color: "var(--gold)", es: "Casi: hay un fallo", en: "Almost: there's a mistake" },
  mal: { color: "var(--red)", es: "Hay que repasarlo", en: "Needs another go" },
  sin_hacer: { color: "var(--blue)", es: "Aún no está hecho", en: "Not done yet" },
} as const;

const ESTADO = {
  bien: { color: "var(--green)", Icono: Check, es: "Bien", en: "Right" },
  error: { color: "var(--red)", Icono: Close, es: "Aquí está el fallo", en: "Mistake here" },
  falta: { color: "var(--gold)", Icono: Pencil, es: "Falta", en: "Missing" },
} as const;

export function VerCorreccion({ c, es, onOtro }: { c: Correccion; es: boolean; onOtro: () => void }) {
  const [verSolucion, setVerSolucion] = useState(false);
  const v = VEREDICTO[c.veredicto];
  return (
    <div className="mt-6">
      <div className="rounded-3xl border bg-panel p-5 sm:p-6" style={{ borderColor: `color-mix(in oklab, ${v.color} 40%, transparent)` }}>
        <p className="text-[12.5px] font-medium text-faint">{c.titulo}</p>
        <p className="mt-1 text-[20px] font-semibold" style={{ color: v.color }}>
          {es ? v.es : v.en}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{c.resumen}</p>
      </div>

      {c.pasos.length > 0 && (
        <ol className="mt-4 space-y-2">
          {c.pasos.map((p, i) => {
            const e = ESTADO[p.estado];
            return (
              <li key={i} className="flex gap-3 rounded-2xl border border-line bg-panel p-3.5">
                <span
                  className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full"
                  style={{ background: `color-mix(in oklab, ${e.color} 14%, transparent)`, color: e.color }}
                  aria-hidden
                >
                  <e.Icono className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="sr-only">{es ? e.es : e.en}: </span>
                  {p.tuyo && <span className="block font-mono text-[14px] break-words">{p.tuyo}</span>}
                  {p.explica && (
                    <span className={`block text-[13.5px] leading-snug ${p.estado === "bien" ? "text-muted" : ""}`} style={p.estado === "bien" ? undefined : { color: e.color }}>
                      {p.explica}
                    </span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      )}

      {c.pista && (
        <div className="mt-4 rounded-2xl border border-acento/30 bg-[color-mix(in_oklab,var(--acento)_8%,transparent)] p-4">
          <p className="text-[12.5px] font-semibold text-acento">{es ? "Pista para arreglarlo" : "Hint to fix it"}</p>
          <p className="mt-1 text-[14.5px] leading-relaxed">{c.pista}</p>
        </div>
      )}

      {c.solucion && (
        <div className="mt-4">
          {verSolucion ? (
            <div className="rounded-2xl border border-line bg-panel p-4">
              <p className="text-[12.5px] font-semibold text-muted">{es ? "Solución completa" : "Full solution"}</p>
              <p className="mt-1 whitespace-pre-wrap text-[14.5px] leading-relaxed">{c.solucion}</p>
            </div>
          ) : (
            <button
              onClick={() => setVerSolucion(true)}
              className="w-full rounded-2xl border border-dashed border-line-hi px-4 py-3 text-[13.5px] text-muted transition hover:bg-panel-hi hover:text-fg"
            >
              {es ? "Ver la solución completa (inténtalo antes con la pista)" : "Show the full solution (try the hint first)"}
            </button>
          )}
        </div>
      )}

      <button
        onClick={onOtro}
        className="mt-6 rounded-xl border border-line bg-panel px-4 py-2.5 text-[14px] font-medium transition hover:border-line-hi hover:bg-panel-hi"
      >
        {es ? "Corregir otro ejercicio" : "Check another exercise"}
      </button>
    </div>
  );
}
