"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check } from "@/components/Icons";

/* REPASOS EN TU CALENDARIO (17-12).
 *
 * Dices cuándo es el examen y Kairo te apunta en Google Calendar sesiones
 * de repaso repartidas (una semana antes, tres días antes y la víspera):
 * repasar espaciado se queda mucho mejor que darse un atracón el día
 * antes. Se ve el plan ANTES de apuntar nada, y se apunta al pulsar. */

type Sesion = { fecha: string; etiqueta: string };

const DIAS_ANTES = [7, 3, 1];

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function restar(fecha: string, dias: number) {
  const d = new Date(`${fecha}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - dias);
  return d.toISOString().slice(0, 10);
}

export function RepasosCalendario({ titulo, es, id }: { titulo: string; es: boolean; id?: string | null }) {
  const [conectado, setConectado] = useState<boolean | null>(null);
  const [examen, setExamen] = useState("");
  const [hora, setHora] = useState("18:00");
  const [apuntarExamen, setApuntarExamen] = useState(true);
  const [estado, setEstado] = useState<"listo" | "enviando" | "hecho" | "error">("listo");
  const [hechos, setHechos] = useState(0);

  useEffect(() => {
    fetch("/api/conectores/google")
      .then((r) => r.json())
      .then((j) => setConectado(Boolean(j?.conectado)))
      .catch(() => setConectado(false));
  }, []);

  const hoy = hoyLocal();
  const ahora = new Date();
  const horaPasada = `${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}` >= hora;
  const sesiones: Sesion[] = examen
    ? DIAS_ANTES.map((d) => ({ fecha: restar(examen, d), etiqueta: d === 1 ? (es ? "la víspera" : "the day before") : es ? `${d} días antes` : `${d} days before` }))
        .filter((s) => s.fecha > hoy || (s.fecha === hoy && !horaPasada))
    : [];
  const fmtBase = new Intl.DateTimeFormat(es ? "es-ES" : "en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  // Solo la primera en mayúscula: "Dom, 20 dic", no "Dom, 20 Dic".
  const fmt = { format: (d: Date) => { const t = fmtBase.format(d); return t.charAt(0).toUpperCase() + t.slice(1); } };

  const apuntar = async () => {
    setEstado("enviando");
    let zona: string | undefined;
    try {
      zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      /* el servidor usa la de España */
    }
    // Con el estudio guardado, el evento lleva el enlace que lo abre directamente.
    const enlace = id ? `${window.location.origin}/estudio?id=${id}` : "";
    const nota = es
      ? `Repaso preparado por Kairo Estudio. ${enlace ? `Ábrelo aquí: ${enlace}` : "Abre Kairo → Estudio y haz el test o las tarjetas del tema."}`
      : `Review planned by Kairo Study. ${enlace ? `Open it here: ${enlace}` : "Open Kairo → Study and do the quiz or flashcards."}`;
    const eventos = [
      ...sesiones.map((s) => ({ titulo: `${es ? "Repaso" : "Review"}: ${titulo}`, fecha: s.fecha, hora, duracion: 45, nota })),
      ...(apuntarExamen ? [{ titulo: `${es ? "Examen" : "Exam"}: ${titulo}`, fecha: examen }] : []),
    ];
    let bien = 0;
    for (const evento of eventos) {
      const r = await fetch("/api/conectores/google/evento", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ evento, zona }),
      }).catch(() => null);
      if (r?.ok) bien++;
    }
    setHechos(bien);
    setEstado(bien === eventos.length ? "hecho" : "error");
  };

  return (
    <div className="mt-8 rounded-2xl border border-line bg-panel p-5">
      <p className="text-[15px] font-semibold">{es ? "Apúntame los repasos" : "Schedule my reviews"}</p>
      <p className="mt-1 text-[13px] leading-relaxed text-muted">
        {es
          ? "Dime cuándo es el examen y te pongo en Google Calendar 3 repasos repartidos: una semana antes, tres días antes y la víspera. Se queda mucho mejor que estudiarlo todo el último día."
          : "Tell me when the exam is and I'll add 3 spaced reviews to Google Calendar: a week before, three days before and the day before."}
      </p>

      {conectado === false ? (
        <p className="mt-3 text-[13px] text-gold">
          {es ? "Primero conecta tu Google Calendar en " : "First connect Google Calendar in "}
          <Link href="/ajustes" className="underline underline-offset-2">
            {es ? "Ajustes → Tu calendario" : "Settings → Your calendar"}
          </Link>
          .
        </p>
      ) : estado === "hecho" ? (
        <p className="mt-3 flex items-center gap-2 text-[13.5px] font-medium text-green">
          <Check className="h-4 w-4" />
          {es ? `Listo: ${hechos} ${hechos === 1 ? "evento apuntado" : "eventos apuntados"} en tu Google Calendar.` : `Done: ${hechos} events added to your Google Calendar.`}
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="text-[12.5px] text-muted">
              {es ? "Día del examen" : "Exam day"}
              <input
                type="date"
                value={examen}
                min={hoy}
                onChange={(e) => setExamen(e.target.value)}
                className="mt-1 block rounded-xl border border-line bg-[var(--bg)] px-3 py-2 text-[14px] text-fg outline-none focus:border-line-hi"
              />
            </label>
            <label className="text-[12.5px] text-muted">
              {es ? "Hora de los repasos" : "Review time"}
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value || "18:00")}
                className="mt-1 block rounded-xl border border-line bg-[var(--bg)] px-3 py-2 text-[14px] text-fg outline-none focus:border-line-hi"
              />
            </label>
          </div>
          <label className="mt-3 flex items-center gap-2 text-[13px] text-muted">
            <input type="checkbox" checked={apuntarExamen} onChange={(e) => setApuntarExamen(e.target.checked)} className="accent-[var(--acento)]" />
            {es ? "Apuntar también el examen" : "Also add the exam"}
          </label>

          {examen && (
            <ul className="mt-4 space-y-1.5 text-[13.5px]">
              {sesiones.map((s) => (
                <li key={s.fecha} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--blue)]" />
                  <span>{fmt.format(new Date(`${s.fecha}T12:00:00Z`))}</span>
                  <span className="text-faint">· {hora} · 45 min · {s.etiqueta}</span>
                </li>
              ))}
              {apuntarExamen && (
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-acento" />
                  <span>{fmt.format(new Date(`${examen}T12:00:00Z`))}</span>
                  <span className="text-faint">· {es ? "examen (todo el día)" : "exam (all day)"}</span>
                </li>
              )}
              {!sesiones.length && (
                <li className="text-gold">{es ? "El examen está demasiado cerca para repartir repasos: ¡repasa hoy!" : "The exam is too close to spread reviews: review today!"}</li>
              )}
            </ul>
          )}

          <button
            onClick={apuntar}
            disabled={!examen || estado === "enviando" || (!sesiones.length && !apuntarExamen) || conectado === null}
            className="mt-4 rounded-xl bg-acento px-4 py-2 text-[13.5px] font-semibold text-on-accent transition hover:opacity-90 disabled:opacity-50"
          >
            {estado === "enviando" ? (es ? "Apuntando…" : "Adding…") : es ? "Apuntar en mi calendario" : "Add to my calendar"}
          </button>
          {estado === "error" && (
            <p className="mt-2 text-[13px] text-gold">
              {es ? `Solo se han podido apuntar ${hechos}. Mira tu calendario y vuelve a probar.` : `Only ${hechos} could be added. Check your calendar and try again.`}
            </p>
          )}
        </>
      )}
    </div>
  );
}
