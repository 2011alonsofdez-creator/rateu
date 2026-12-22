"use client";

import { useEffect, useRef, useState } from "react";
import type { Pregunta } from "@/lib/ia/estudio";
import { Check, Clock, Close, Refresh } from "@/components/Icons";
import type { AlResponder } from "./Juego";

/* MODO EXAMEN (22-12): el mismo test, pero como un examen de verdad.
 *   - Cuenta atrás: un minuto por pregunta. Al llegar a cero, se entrega solo.
 *   - No se ve si aciertas hasta entregar, y puedes cambiar de respuesta.
 *   - Al entregar: nota sobre 10, las falladas con la buena y su explicación,
 *     y cada respuesta va al repaso inteligente (lo fallado vuelve mañana). */

const SEGUNDOS_POR_PREGUNTA = 60;

const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function Examen({
  preguntas,
  es,
  onAcabar,
  onResponder,
  onPracticar,
}: {
  preguntas: Pregunta[];
  es: boolean;
  onAcabar?: (bien: number, total: number) => void;
  onResponder?: AlResponder;
  /** Volver al modo práctica (para repasar con las respuestas a la vista). */
  onPracticar?: () => void;
}) {
  const total = preguntas.length * SEGUNDOS_POR_PREGUNTA;
  const [elegidas, setElegidas] = useState<(number | null)[]>(() => preguntas.map(() => null));
  const [quedan, setQuedan] = useState(total);
  const [entregado, setEntregado] = useState(false);
  const [aviso, setAviso] = useState(false);
  const empezo = useRef(Date.now());
  const tardo = useRef(0);

  const contestadas = elegidas.filter((e) => e !== null).length;
  const bien = elegidas.filter((e, i) => e === preguntas[i]?.correcta).length;

  const entregar = () => {
    if (entregado) return;
    tardo.current = Math.round((Date.now() - empezo.current) / 1000);
    setEntregado(true);
    setAviso(false);
    // Cada respuesta al repaso: bien 4, mal o en blanco 1.
    preguntas.forEach((p, i) => onResponder?.("test", p, elegidas[i] === p.correcta ? 4 : 1));
    onAcabar?.(bien, preguntas.length);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  // La función cambia en cada render; el reloj usa siempre la última.
  const entregarRef = useRef(entregar);
  entregarRef.current = entregar;

  useEffect(() => {
    if (entregado) return;
    const t = window.setInterval(() => {
      const s = Math.max(0, total - Math.floor((Date.now() - empezo.current) / 1000));
      setQuedan(s);
      if (s === 0) entregarRef.current();
    }, 500);
    return () => window.clearInterval(t);
  }, [entregado, total]);

  const nota = preguntas.length ? Math.round((bien / preguntas.length) * 100) / 10 : 0;
  const notaTexto = nota.toLocaleString(es ? "es-ES" : "en-GB", { maximumFractionDigits: 1 });
  const calificacion = (n: number) =>
    es
      ? n < 5 ? "Suspenso" : n < 6 ? "Aprobado" : n < 7 ? "Bien" : n < 9 ? "Notable" : "Sobresaliente"
      : n < 5 ? "Fail" : n < 6 ? "Pass" : n < 7 ? "Fair" : n < 9 ? "Good" : "Excellent";
  const color = nota < 5 ? "var(--red)" : nota < 7 ? "var(--gold, #d4a017)" : "var(--green)";
  const poco = !entregado && quedan <= 60;

  return (
    <div className="space-y-4">
      {/* Cabecera fija: reloj y entregar; o la nota cuando ya está entregado */}
      {!entregado ? (
        <div className="sticky top-0 z-10 -mx-1 bg-[var(--bg)]/90 px-1 py-2 backdrop-blur">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[14px] tabular-nums ${
                poco ? "animate-pulse border-red/50 text-red" : "border-line text-fg"
              }`}
              aria-live="off"
              title={es ? "Tiempo que queda" : "Time left"}
            >
              <Clock className="h-4 w-4" />
              {reloj(quedan)}
            </span>
            <span className="flex-1 text-[13px] text-muted">
              {es ? `${contestadas} de ${preguntas.length} contestadas` : `${contestadas} of ${preguntas.length} answered`}
            </span>
            <button
              onClick={() => (contestadas < preguntas.length && !aviso ? setAviso(true) : entregar())}
              className="rounded-lg bg-acento px-3.5 py-1.5 text-[13px] font-semibold text-on-accent transition hover:opacity-90"
            >
              {es ? "Entregar" : "Hand in"}
            </button>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${(quedan / total) * 100}%`, background: poco ? "var(--red)" : "var(--blue)" }}
            />
          </div>
          {aviso && (
            <p className="mt-2 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-[13px] text-gold">
              {es
                ? `Te faltan ${preguntas.length - contestadas} por contestar. Las que dejes en blanco cuentan como falladas. Pulsa "Entregar" otra vez para entregar igualmente.`
                : `${preguntas.length - contestadas} unanswered. Blank answers count as wrong. Press "Hand in" again to submit anyway.`}
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-line bg-panel p-5 text-center">
          <p className="text-[12px] font-semibold uppercase tracking-wider text-faint">{es ? "Tu nota" : "Your grade"}</p>
          <p className="mt-1 text-[44px] font-semibold leading-none" style={{ color }}>
            {notaTexto}
            <span className="text-[20px] text-faint">/10</span>
          </p>
          <p className="mt-2 text-[15px] font-medium">{calificacion(nota)}</p>
          <p className="mt-1 text-[13px] text-muted">
            {es
              ? `${bien} de ${preguntas.length} bien · en ${reloj(tardo.current)}${quedan === 0 ? " (se acabó el tiempo)" : ""}`
              : `${bien} of ${preguntas.length} right · in ${reloj(tardo.current)}${quedan === 0 ? " (time ran out)" : ""}`}
          </p>
          {bien < preguntas.length && (
            <p className="mt-1 text-[12.5px] text-faint">
              {es ? "Las falladas vuelven mañana en tu repaso." : "Missed ones come back tomorrow in your review."}
            </p>
          )}
          {onPracticar && (
            <button
              onClick={onPracticar}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line px-3.5 py-1.5 text-[13px] transition hover:bg-panel-hi"
            >
              <Refresh className="h-3.5 w-3.5" />
              {es ? "Repasarlo en modo práctica" : "Review it in practice mode"}
            </button>
          )}
        </div>
      )}

      {preguntas.map((p, i) => {
        const elegida = elegidas[i];
        const acerto = elegida === p.correcta;
        return (
          <div
            key={`${i}-${p.p}`}
            className={`rounded-2xl border bg-panel p-4 ${entregado ? (acerto ? "border-green/40" : "border-red/40") : "border-line"}`}
          >
            <p className="text-[15px] font-medium leading-relaxed">
              <span className="text-faint">{i + 1}.</span> {p.p}
            </p>
            <div className="mt-3 grid gap-2">
              {p.opciones.map((o, k) => {
                const esta = elegida === k;
                const buena = k === p.correcta;
                const estilo = !entregado
                  ? esta
                    ? "border-[var(--blue)] bg-[color-mix(in_oklab,var(--blue)_12%,transparent)]"
                    : "border-line hover:border-line-hi hover:bg-panel-hi"
                  : buena
                    ? "border-green bg-[color-mix(in_oklab,var(--green)_12%,transparent)]"
                    : esta
                      ? "border-red bg-[color-mix(in_oklab,var(--red)_12%,transparent)]"
                      : "border-line opacity-60";
                return (
                  <button
                    key={k}
                    disabled={entregado}
                    aria-pressed={esta}
                    // Antes de entregar se puede cambiar de opinión (o desmarcar).
                    onClick={() => setElegidas((e) => e.map((x, j) => (j === i ? (x === k ? null : k) : x)))}
                    className={`rounded-xl border px-3 py-2 text-left text-[14px] transition ${estilo}`}
                  >
                    <span className="mr-2 font-semibold text-faint">{"ABCDE"[k]}</span>
                    {o}
                    {entregado && buena && <Check className="ml-2 inline h-4 w-4 align-[-3px] text-green" />}
                    {entregado && esta && !buena && <Close className="ml-2 inline h-4 w-4 align-[-3px] text-red" />}
                  </button>
                );
              })}
            </div>
            {entregado && !acerto && (
              <p className="mt-3 text-[13.5px] leading-relaxed">
                {elegida === null ? (es ? "En blanco. " : "Left blank. ") : ""}
                {es ? "La buena era la " : "The right one was "}
                <b>{"ABCDE"[p.correcta]}</b>.{p.explica ? ` ${p.explica}` : ""}
              </p>
            )}
          </div>
        );
      })}

      {!entregado && (
        <button
          onClick={() => (contestadas < preguntas.length && !aviso ? setAviso(true) : entregar())}
          className="w-full rounded-xl bg-acento px-4 py-2.5 text-[14px] font-semibold text-on-accent transition hover:opacity-90"
        >
          {es ? "Entregar examen" : "Hand in exam"}
        </button>
      )}
    </div>
  );
}
