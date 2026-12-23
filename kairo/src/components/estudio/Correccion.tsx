"use client";

import { useState } from "react";
import type { Correccion, Ejercicio } from "@/lib/ia/corregir";
import { Check, Chevron, Close, Ojo, Pencil } from "@/components/Icons";

/* Lo que sale al corregir unos deberes (23-12): arriba cuántos están bien,
   y cada ejercicio en su tarjeta (los que tienen fallo, abiertos): los
   pasos uno a uno, una pista y, solo si la pides, la solución entera. La
   idea es que lo arregles tú, no copiarlo. */

const VEREDICTO = {
  bien: { color: "var(--green)", es: "Bien", en: "Right" },
  casi: { color: "var(--gold)", es: "Casi: hay un fallo", en: "Almost: one mistake" },
  mal: { color: "var(--red)", es: "Hay que repasarlo", en: "Needs another go" },
  sin_hacer: { color: "var(--blue)", es: "Sin hacer", en: "Not done yet" },
  no_se_lee: { color: "var(--muted)", es: "No se entiende", en: "Can't read it" },
} as const;

const ESTADO = {
  bien: { color: "var(--green)", Icono: Check, es: "Bien", en: "Right" },
  error: { color: "var(--red)", Icono: Close, es: "Aquí está el fallo", en: "Mistake here" },
  falta: { color: "var(--gold)", Icono: Pencil, es: "Falta", en: "Missing" },
} as const;

const numero = (e: Ejercicio, i: number) => /^\s*(\d{1,2})\s*[.)-]/.exec(e.titulo)?.[1] ?? String(i + 1);

function TarjetaEjercicio({ e, es, abierta, id }: { e: Ejercicio; es: boolean; abierta: boolean; id: string }) {
  const [abierto, setAbierto] = useState(abierta);
  const [verSolucion, setVerSolucion] = useState(false);
  const v = VEREDICTO[e.veredicto];
  const bien = e.veredicto === "bien";
  return (
    <li id={id} className="scroll-mt-20 rounded-2xl border bg-panel" style={{ borderColor: `color-mix(in oklab, ${v.color} 35%, transparent)` }}>
      <button onClick={() => setAbierto((x) => !x)} aria-expanded={abierto} className="flex w-full items-start gap-3 p-4 text-left">
        <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: v.color }} aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-[14.5px] font-medium break-words">{e.titulo}</span>
          <span className="block text-[13px] font-semibold" style={{ color: v.color }}>
            {es ? v.es : v.en}
          </span>
          {!abierto && <span className="mt-0.5 block text-[13px] leading-snug text-muted">{e.resumen}</span>}
        </span>
        <Chevron className={`mt-1 h-4 w-4 shrink-0 text-faint transition ${abierto ? "rotate-180" : ""}`} />
      </button>

      {abierto && (
        <div className="border-t border-line px-4 pb-4 pt-3">
          <p className="text-[14.5px] leading-relaxed">{e.resumen}</p>
          {e.pasos.length > 0 && (
            <ol className="mt-3 space-y-2">
              {e.pasos.map((p, i) => {
                const x = ESTADO[p.estado];
                return (
                  <li key={i} className="flex gap-3">
                    <span
                      className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full"
                      style={{ background: `color-mix(in oklab, ${x.color} 14%, transparent)`, color: x.color }}
                      aria-hidden
                    >
                      <x.Icono className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="sr-only">{es ? x.es : x.en}: </span>
                      {p.tuyo && <span className="block text-[14px] font-medium break-words">{p.tuyo}</span>}
                      {p.explica && (
                        <span className="block text-[13.5px] leading-snug" style={p.estado === "bien" ? { color: "var(--muted)" } : { color: x.color }}>
                          {p.explica}
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          {e.pista && (
            <div className="mt-3 rounded-xl border border-acento/30 bg-[color-mix(in_oklab,var(--acento)_8%,transparent)] p-3">
              <p className="text-[12.5px] font-semibold text-acento">
                {bien ? (es ? "Para comprobarlo" : "To double-check") : es ? "Pista para arreglarlo" : "Hint to fix it"}
              </p>
              <p className="mt-0.5 text-[14px] leading-relaxed">{e.pista}</p>
            </div>
          )}

          {e.solucion &&
            (verSolucion ? (
              <div className="mt-3 rounded-xl border border-line bg-[var(--bg)] p-3">
                <p className="text-[12.5px] font-semibold text-muted">{es ? "Solución completa" : "Full solution"}</p>
                <p className="mt-0.5 whitespace-pre-wrap text-[14px] leading-relaxed">{e.solucion}</p>
              </div>
            ) : (
              <button
                onClick={() => setVerSolucion(true)}
                className="mt-3 flex items-center gap-1.5 rounded-lg px-1 py-1.5 text-[13px] text-muted transition hover:text-fg"
              >
                <Ojo className="h-4 w-4" />
                {bien ? (es ? "Ver la solución" : "Show the solution") : es ? "Ver la solución (prueba antes con la pista)" : "Show the solution (try the hint first)"}
              </button>
            ))}
        </div>
      )}
    </li>
  );
}

export function VerCorreccion({ c, es, onOtro }: { c: Correccion; es: boolean; onOtro: () => void }) {
  const corregibles = c.ejercicios.filter((e) => e.veredicto !== "no_se_lee" && e.veredicto !== "sin_hacer");
  const bien = corregibles.filter((e) => e.veredicto === "bien").length;
  const todoBien = corregibles.length > 0 && bien === corregibles.length;
  const color = todoBien ? "var(--green)" : bien >= corregibles.length / 2 ? "var(--gold)" : "var(--red)";
  // Se abren los que tienen algo que mirar; si solo hay uno, abierto siempre.
  const abrir = (e: Ejercicio) => c.ejercicios.length === 1 || (e.veredicto !== "bien" && e.veredicto !== "no_se_lee");
  return (
    <div className="mt-6">
      <div className="rounded-3xl border bg-panel p-5 sm:p-6" style={{ borderColor: `color-mix(in oklab, ${color} 40%, transparent)` }}>
        <p className="text-[12.5px] font-medium text-faint">{c.titulo}</p>
        {c.ejercicios.length > 1 && corregibles.length > 0 ? (
          <p className="mt-1 text-[22px] font-semibold" style={{ color }}>
            {todoBien
              ? es ? "¡Todo bien!" : "All correct!"
              : es ? `${bien} de ${corregibles.length} bien` : `${bien} of ${corregibles.length} right`}
          </p>
        ) : (
          <p className="mt-1 text-[20px] font-semibold" style={{ color: VEREDICTO[c.ejercicios[0].veredicto].color }}>
            {c.ejercicios[0].veredicto === "bien" ? (es ? "¡Está bien!" : "It's right!") : es ? VEREDICTO[c.ejercicios[0].veredicto].es : VEREDICTO[c.ejercicios[0].veredicto].en}
          </p>
        )}
        {c.resumen && <p className="mt-2 text-[15px] leading-relaxed">{c.resumen}</p>}
        {c.ejercicios.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {c.ejercicios.map((e, i) => {
              const v = VEREDICTO[e.veredicto];
              return (
                <a
                  key={i}
                  href={`#ejercicio-${i}`}
                  title={es ? v.es : v.en}
                  className="grid h-8 min-w-8 place-items-center rounded-lg border px-2 text-[13px] font-semibold"
                  style={{ color: v.color, borderColor: `color-mix(in oklab, ${v.color} 40%, transparent)`, background: `color-mix(in oklab, ${v.color} 10%, transparent)` }}
                >
                  {numero(e, i)}
                </a>
              );
            })}
          </div>
        )}
      </div>

      <ol className="mt-4 space-y-2.5">
        {c.ejercicios.map((e, i) => (
          <TarjetaEjercicio key={i} id={`ejercicio-${i}`} e={e} es={es} abierta={abrir(e)} />
        ))}
      </ol>

      <button
        onClick={onOtro}
        className="mt-6 rounded-xl border border-line bg-panel px-4 py-2.5 text-[14px] font-medium transition hover:border-line-hi hover:bg-panel-hi"
      >
        {es ? "Corregir otros deberes" : "Check more homework"}
      </button>
    </div>
  );
}
