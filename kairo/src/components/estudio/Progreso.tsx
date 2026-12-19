"use client";

import { useEffect, useState } from "react";
import { Llama } from "@/components/Icons";

/* Rachas y progreso de Kairo Estudio (19-12): días seguidos estudiando,
   la semana en puntitos y cómo van los aciertos. Lo cuenta el servidor
   (/api/estudio/progreso) para que sea el mismo en el móvil y en el
   ordenador. Si falta la tabla (migración 0033 sin pegar), no se ve. */

type Datos = {
  falta?: boolean;
  racha: number;
  mejor: number;
  hoyHecho: boolean;
  semana: { dia: string; hecho: boolean }[];
  tests: number;
  aciertos: number | null;
  aciertosSemana: number | null;
  aciertosAntes: number | null;
  tarjetas: number;
};

const LETRAS = { es: ["D", "L", "M", "X", "J", "V", "S"], en: ["S", "M", "T", "W", "T", "F", "S"] };

export function ProgresoEstudio({ es, refrescar = 0, compacto = false }: { es: boolean; refrescar?: number; compacto?: boolean }) {
  const [d, setD] = useState<Datos | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch("/api/estudio/progreso")
      .then((r) => r.json())
      .then((j: Datos) => vivo && setD(j))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [refrescar]);

  if (!d || d.falta || !Array.isArray(d.semana)) return null;

  const frase = d.hoyHecho
    ? d.racha > 1
      ? es ? "Hoy ya has estudiado. Mañana, a por otro día." : "You've studied today. Keep it going tomorrow."
      : es ? "Primer día de racha. Vuelve mañana para el segundo." : "Day one of your streak. Come back tomorrow."
    : d.racha > 0
      ? es ? "Haz un test hoy para no perder la racha." : "Do a quiz today to keep your streak."
      : es ? "Haz un test o unas tarjetas hoy y empieza una racha." : "Do a quiz or some cards today to start a streak.";

  const viva = d.racha > 0;
  const tendencia =
    d.aciertosSemana !== null && d.aciertosAntes !== null ? d.aciertosSemana - d.aciertosAntes : null;

  if (compacto) {
    if (!d.hoyHecho) return null;
    return (
      <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold/10 px-4 py-3 kairo-tarjeta">
        <Llama className="h-6 w-6 shrink-0 text-gold" />
        <p className="text-[14px]">
          <span className="font-semibold">
            {es ? `${d.racha} ${d.racha === 1 ? "día" : "días"} de racha` : `${d.racha}-day streak`}
          </span>
          <span className="text-muted">
            {" · "}
            {d.aciertos !== null ? (es ? `${d.aciertos}% de aciertos en total` : `${d.aciertos}% right overall`) : es ? "apuntado" : "saved"}
          </span>
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-3xl border border-line bg-panel p-5">
      <div className="flex flex-wrap items-center gap-4">
        <span
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border ${viva ? "border-gold/40 bg-gold/10 text-gold" : "border-line bg-bg-soft text-faint"}`}
          aria-hidden
        >
          <Llama className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[20px] font-semibold tracking-tight">
            {es ? `${d.racha} ${d.racha === 1 ? "día seguido" : "días seguidos"}` : `${d.racha}-day streak`}
          </p>
          <p className="text-[13px] text-muted">{frase}</p>
        </div>
        {/* La semana: un puntito por día, hoy a la derecha */}
        <div className="flex gap-1.5" aria-label={es ? "Últimos 7 días" : "Last 7 days"}>
          {d.semana.map((s, i) => {
            const letra = (es ? LETRAS.es : LETRAS.en)[new Date(`${s.dia}T12:00:00Z`).getUTCDay()];
            const hoy = i === d.semana.length - 1;
            return (
              <span key={s.dia} className="flex flex-col items-center gap-1">
                <span
                  className={`grid h-7 w-7 place-items-center rounded-full border text-[11px] font-semibold ${
                    s.hecho ? "border-gold bg-gold text-[var(--bg)]" : hoy ? "border-line-hi text-muted" : "border-line text-faint"
                  }`}
                  title={s.dia}
                >
                  {letra}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Dato n={String(d.tests)} t={es ? "tests hechos" : "quizzes done"} />
        <Dato
          n={d.aciertos !== null ? `${d.aciertos}%` : "—"}
          t={es ? "aciertos" : "right"}
          extra={
            tendencia !== null && tendencia !== 0 ? (
              <span className={tendencia > 0 ? "text-green" : "text-red"}>
                {tendencia > 0 ? "▲" : "▼"} {Math.abs(tendencia)}
              </span>
            ) : null
          }
          pista={tendencia !== null ? (es ? "esta semana frente a antes" : "this week vs before") : undefined}
        />
        <Dato n={String(d.tarjetas)} t={es ? "tarjetas sabidas" : "cards known"} />
        <Dato n={String(d.mejor)} t={es ? "mejor racha" : "best streak"} />
      </div>
    </div>
  );
}

function Dato({ n, t, extra, pista }: { n: string; t: string; extra?: React.ReactNode; pista?: string }) {
  return (
    <div className="rounded-xl border border-line bg-bg-soft px-3 py-2.5" title={pista}>
      <p className="flex items-baseline gap-1.5 text-[18px] font-semibold">
        {n}
        {extra && <span className="text-[11.5px] font-medium">{extra}</span>}
      </p>
      <p className="text-[12px] text-faint">{t}</p>
    </div>
  );
}
