"use client";

import { useEffect, useState } from "react";
import { Examen } from "@/components/Icons";

/* TUS PRÓXIMOS EXÁMENES (22-12): los que tienes apuntados en Google
   Calendar en las próximas 3 semanas, con un botón para preparar el test
   de repaso. Sin Calendar conectado, o sin exámenes, no se ve. */

type ExamenProximo = { id: string; titulo: string; fecha: string; hora?: string; dias: number; nota?: string };

const zona = () => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Madrid";
  } catch {
    return "Europe/Madrid";
  }
};

export function ExamenesProximos({ es, onPreparar }: { es: boolean; onPreparar: (texto: string) => void }) {
  const [lista, setLista] = useState<ExamenProximo[]>([]);
  useEffect(() => {
    let vivo = true;
    fetch(`/api/estudio/examenes?zona=${encodeURIComponent(zona())}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { examenes?: ExamenProximo[] } | null) => vivo && Array.isArray(j?.examenes) && setLista(j.examenes))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, []);

  if (!lista.length) return null;

  const cuando = (e: ExamenProximo) => {
    const d = new Date(`${e.fecha}T12:00:00`);
    const dia = d.toLocaleDateString(es ? "es-ES" : "en-GB", { weekday: "long", day: "numeric", month: "short" });
    const falta =
      e.dias <= 0 ? (es ? "Hoy" : "Today") : e.dias === 1 ? (es ? "Mañana" : "Tomorrow") : es ? `En ${e.dias} días` : `In ${e.dias} days`;
    return { falta, dia: `${dia}${e.hora ? ` · ${e.hora}` : ""}` };
  };
  const consejo = (dias: number) =>
    dias <= 1
      ? es ? "Haz hoy un test en modo examen y repasa tus fallos." : "Take a timed exam today and review your misses."
      : dias <= 4
        ? es ? "Un test cada día hasta el examen." : "One quiz a day until the exam."
        : es ? "Empieza ya: tarjetas para memorizar y un test cada pocos días." : "Start now: flashcards and a quiz every few days.";

  return (
    <div className="mt-4 rounded-3xl border border-line bg-panel p-5">
      <p className="text-[15.5px] font-semibold">{es ? "Tus próximos exámenes" : "Your upcoming exams"}</p>
      <p className="text-[13px] text-muted">{es ? "De tu Google Calendar." : "From your Google Calendar."}</p>
      <div className="mt-3 grid gap-2">
        {lista.map((e) => {
          const c = cuando(e);
          const urgente = e.dias <= 2;
          return (
            <div key={e.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-bg-soft p-3">
              <span
                className={`hidden h-10 w-10 shrink-0 place-items-center rounded-xl sm:grid ${
                  urgente ? "bg-red/10 text-red" : "bg-[color-mix(in_oklab,var(--blue)_14%,transparent)] text-[var(--blue)]"
                }`}
                aria-hidden
              >
                <Examen className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14.5px] font-medium">{e.titulo}</span>
                <span className="block text-[12.5px] text-muted">
                  <b className={urgente ? "text-red" : "text-fg"}>{c.falta}</b> · {c.dia}
                </span>
                <span className="block text-[12px] text-faint">{consejo(e.dias)}</span>
              </span>
              <button
                onClick={() =>
                  onPreparar(
                    `${e.titulo}${e.nota ? `\n${e.nota}` : ""}\n\n${es ? "Temas que entran: " : "Topics: "}`,
                  )
                }
                className="min-h-[44px] w-full rounded-xl border border-line px-3.5 py-2 text-[13px] font-medium transition hover:border-line-hi hover:bg-panel-hi sm:w-auto"
              >
                {es ? "Prepararlo" : "Prepare"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
