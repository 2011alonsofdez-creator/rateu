"use client";

import { useEffect, useRef, useState } from "react";
import type { Pregunta, Tarjeta } from "@/lib/ia/estudio";
import { Check, Close, Refresh, Trofeo } from "@/components/Icons";

/* El test y las tarjetas de Kairo Estudio, para jugar con ellos: en
   Estudio y en la página pública de un estudio compartido (17-12). */

/* ---------- Test ---------- */

/** Se llama una vez al acabar cada ronda (para las rachas de Estudio). */
type AlAcabar = (bien: number, total: number) => void;
/** Cada respuesta, con su nota de 0 a 5 (para el repaso inteligente, SM-2). */
export type AlResponder = (tipo: "test" | "tarjetas", contenido: Pregunta | Tarjeta, nota: number) => void;

/** Por dónde ibas (22-12): para "Seguir donde lo dejaste". */
export type ProgresoTest = { elegidas: (number | null)[] };
export type ProgresoTarjetas = { pendientes: number[]; sabidas: number; dudas: string[] };

export function Test({
  preguntas,
  es,
  onAcabar,
  onResponder,
  inicial,
  onProgreso,
}: {
  preguntas: Pregunta[];
  es: boolean;
  onAcabar?: AlAcabar;
  onResponder?: AlResponder;
  inicial?: ProgresoTest;
  onProgreso?: (p: ProgresoTest) => void;
}) {
  const [lista, setLista] = useState(preguntas);
  const [elegidas, setElegidas] = useState<(number | null)[]>(() =>
    inicial?.elegidas?.length === preguntas.length ? inicial.elegidas : preguntas.map(() => null),
  );
  // Se guarda por dónde vas en la ronda entera (no en la de repetir falladas).
  useEffect(() => {
    if (lista === preguntas) onProgreso?.({ elegidas });
  }, [elegidas, lista, preguntas, onProgreso]);
  const contestadas = elegidas.filter((e) => e !== null).length;
  const bien = elegidas.filter((e, i) => e === lista[i]?.correcta).length;
  const acabado = contestadas === lista.length;
  const falladas = lista.filter((p, i) => elegidas[i] !== p.correcta);
  const avisado = useRef(false);
  useEffect(() => {
    if (!acabado) avisado.current = false;
    else if (!avisado.current) {
      avisado.current = true;
      // Solo la ronda entera: repetir las falladas no infla los aciertos.
      if (lista === preguntas) onAcabar?.(bien, lista.length);
    }
  }, [acabado, bien, lista, preguntas, onAcabar]);

  const empezar = (nuevas: Pregunta[]) => {
    setLista(nuevas);
    setElegidas(nuevas.map(() => null));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 -mx-1 bg-[var(--bg)]/90 px-1 py-2 backdrop-blur">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted">{es ? `${contestadas} de ${lista.length} contestadas` : `${contestadas} of ${lista.length} answered`}</span>
          <span className="font-medium text-green">{es ? `${bien} bien` : `${bien} right`}</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-[var(--blue)] transition-all" style={{ width: `${(contestadas / lista.length) * 100}%` }} />
        </div>
      </div>
      {lista.map((p, i) => {
        const elegida = elegidas[i];
        return (
          <div key={`${i}-${p.p}`} className="rounded-2xl border border-line bg-panel p-4">
            <p className="text-[15px] font-medium leading-relaxed">
              <span className="text-faint">{i + 1}.</span> {p.p}
            </p>
            <div className="mt-3 grid gap-2">
              {p.opciones.map((o, k) => {
                const esta = elegida === k;
                const buena = k === p.correcta;
                const color =
                  elegida === null
                    ? "border-line hover:border-line-hi hover:bg-panel-hi"
                    : buena
                      ? "border-green bg-[color-mix(in_oklab,var(--green)_12%,transparent)]"
                      : esta
                        ? "border-red bg-[color-mix(in_oklab,var(--red)_12%,transparent)]"
                        : "border-line opacity-60";
                return (
                  <button
                    key={k}
                    disabled={elegida !== null}
                    onClick={() => {
                      setElegidas((e) => e.map((x, j) => (j === i ? k : x)));
                      onResponder?.("test", p, k === p.correcta ? 4 : 1);
                    }}
                    className={`rounded-xl border px-3 py-2 text-left text-[14px] transition ${color}`}
                  >
                    <span className="mr-2 font-semibold text-faint">{"ABCDE"[k]}</span>
                    {o}
                    {elegida !== null && buena && <Check className="ml-2 inline h-4 w-4 align-[-3px] text-green" />}
                    {esta && !buena && <Close className="ml-2 inline h-4 w-4 align-[-3px] text-red" />}
                  </button>
                );
              })}
            </div>
            {elegida !== null && p.explica && (
              <p className={`mt-3 text-[13.5px] leading-relaxed ${elegida === p.correcta ? "text-muted" : "text-fg"}`}>
                {elegida === p.correcta ? (es ? "¡Bien! " : "Right! ") : es ? "No era esa. " : "Not that one. "}
                {p.explica}
              </p>
            )}
          </div>
        );
      })}
      {acabado && (
        <div className="rounded-2xl border border-acento/40 bg-panel p-5 text-center">
          <p className="text-[28px] font-semibold">
            {bien}/{lista.length}
          </p>
          <p className="mt-1 text-[14px] text-muted">
            {bien === lista.length
              ? es ? "¡Perfecto! Te lo sabes." : "Perfect! You know it."
              : bien / lista.length >= 0.7
                ? es ? "Muy bien. Repasa las que has fallado." : "Well done. Review the ones you missed."
                : es ? "Todavía flojea. Repasa las falladas y vuelve a intentarlo." : "Still shaky. Review the misses and try again."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {falladas.length > 0 && (
              <button onClick={() => empezar(falladas)} className="rounded-lg bg-acento px-3.5 py-1.5 text-[13px] font-semibold text-on-accent hover:opacity-90">
                {es ? `Repetir las ${falladas.length} falladas` : `Retry the ${falladas.length} missed`}
              </button>
            )}
            <button onClick={() => empezar(preguntas)} className="rounded-lg border border-line px-3.5 py-1.5 text-[13px] hover:bg-panel-hi">
              {es ? "Empezar de nuevo" : "Start over"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Tarjetas ---------- */

export function Tarjetas({
  tarjetas,
  es,
  onAcabar,
  onResponder,
  inicial,
  onProgreso,
}: {
  tarjetas: Tarjeta[];
  es: boolean;
  onAcabar?: AlAcabar;
  onResponder?: AlResponder;
  inicial?: ProgresoTarjetas;
  onProgreso?: (p: ProgresoTarjetas) => void;
}) {
  // La cola: las que no te sabes vuelven al final.
  const [cola, setCola] = useState(() => {
    const vuelven = (inicial?.pendientes ?? []).map((i) => tarjetas[i]).filter(Boolean);
    return vuelven.length ? vuelven : tarjetas;
  });
  const [vuelta, setVuelta] = useState(false);
  const [sabidas, setSabidas] = useState(() => (inicial?.pendientes?.length ? inicial.sabidas ?? 0 : 0));
  const actual = cola[0];
  // Las que alguna vez dijiste "Repasar": esas no cuentan como sabidas a la primera.
  const [dudas, setDudas] = useState<Set<string>>(() => new Set(inicial?.pendientes?.length ? inicial.dudas ?? [] : []));
  useEffect(() => {
    onProgreso?.({ pendientes: cola.map((t) => tarjetas.indexOf(t)).filter((i) => i >= 0), sabidas, dudas: [...dudas] });
  }, [cola, sabidas, dudas, tarjetas, onProgreso]);
  const avisado = useRef(false);
  useEffect(() => {
    if (actual) avisado.current = false;
    else if (!avisado.current) {
      avisado.current = true;
      onAcabar?.(tarjetas.length - dudas.size, tarjetas.length);
    }
  }, [actual, dudas, tarjetas.length, onAcabar]);

  const siguiente = (laSe: boolean) => {
    setVuelta(false);
    if (actual) {
      const dudada = dudas.has(actual.frente);
      // "Me la sé" a la primera: 5; después de haber dudado: 3. "Repasar": 1, una vez.
      if (laSe) onResponder?.("tarjetas", actual, dudada ? 3 : 5);
      else if (!dudada) onResponder?.("tarjetas", actual, 1);
    }
    if (!laSe && actual) setDudas((d) => new Set(d).add(actual.frente));
    setCola((c) => (laSe ? c.slice(1) : [...c.slice(1), c[0]]));
    if (laSe) setSabidas((n) => n + 1);
  };
  const otraVez = () => {
    setCola([...tarjetas].sort(() => Math.random() - 0.5));
    setSabidas(0);
    setDudas(new Set());
    setVuelta(false);
  };

  if (!actual) {
    return (
      <div className="rounded-2xl border border-acento/40 bg-panel p-6 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
          <Trofeo className="h-7 w-7" />
        </span>
        <p className="mt-3 text-[15px] font-semibold">{es ? "¡Te las sabes todas!" : "You know them all!"}</p>
        <button onClick={otraVez} className="mt-4 rounded-lg border border-line px-3.5 py-1.5 text-[13px] hover:bg-panel-hi">
          {es ? "Repasarlas otra vez (mezcladas)" : "Review again (shuffled)"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-muted">{es ? `Quedan ${cola.length}` : `${cola.length} left`}</span>
        <span className="font-medium text-green">{es ? `${sabidas} de ${tarjetas.length} sabidas` : `${sabidas} of ${tarjetas.length} known`}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-[var(--green)] transition-all" style={{ width: `${(sabidas / tarjetas.length) * 100}%` }} />
      </div>
      <button
        onClick={() => setVuelta((v) => !v)}
        className="mt-3 grid min-h-[220px] w-full place-items-center rounded-2xl border border-line bg-panel p-6 text-center transition hover:border-line-hi"
        aria-label={es ? "Dar la vuelta" : "Flip"}
      >
        <span key={vuelta ? "d" : "f"} className="kairo-tarjeta block">
          <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-faint">
            {vuelta ? (es ? "Respuesta" : "Answer") : es ? "Pregunta" : "Question"}
          </span>
          <span className={`mt-3 block leading-relaxed ${vuelta ? "text-[16px]" : "text-[19px] font-semibold"}`}>{vuelta ? actual.dorso : actual.frente}</span>
          {!vuelta && <span className="mt-4 block text-[12.5px] text-faint">{es ? "Toca para ver la respuesta" : "Tap to see the answer"}</span>}
        </span>
      </button>
      {vuelta && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={() => siguiente(false)} className="rounded-xl border border-line px-3 py-2.5 text-[14px] transition hover:border-red hover:text-red">
            <Refresh className="mr-1.5 inline h-4 w-4 align-[-3px]" />
            {es ? "Repasar" : "Again"}
          </button>
          <button onClick={() => siguiente(true)} className="rounded-xl border border-line px-3 py-2.5 text-[14px] transition hover:border-green hover:text-green">
            <Check className="mr-1.5 inline h-4 w-4 align-[-3px]" />
            {es ? "Me la sé" : "Got it"}
          </button>
        </div>
      )}
    </div>
  );
}
