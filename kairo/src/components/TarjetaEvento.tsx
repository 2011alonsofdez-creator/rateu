"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EventoPropuesto } from "@/lib/google/evento";

/* LA TARJETA DE "APÚNTAME…" (17-12).
 *
 * Kairo prepara el evento y lo enseña aquí; solo se escribe en tu Google
 * Calendar cuando pulsas el botón. Si ha entendido mal el día, lo ves
 * antes y basta con decírselo ("no, el viernes"). */

const MOTIVOS: Record<string, string> = {
  sin_conectar: "Google Calendar no está conectado. Conéctalo en Ajustes y vuelve a pedírmelo.",
  permiso: "El permiso de Google ya no vale. Vuelve a conectar Google Calendar en Ajustes.",
  sesion: "Se ha cerrado la sesión. Recarga la página y vuelve a probar.",
};

/* (22-12) Si lo que apuntas es un examen, también te ofrece prepararlo en
   Estudio: se abre con el examen escrito, para añadir los temas. */
const ES_EXAMEN = /\b(ex[aá]men(es)?|control|prueba (de|escrita|oral)|parcial|recuperaci[oó]n|selectividad|ebau|evau|oposici[oó]n)\b/i;

export function TarjetaEvento({ evento }: { evento: EventoPropuesto }) {
  const router = useRouter();
  const prepararlo = () => {
    try {
      sessionStorage.setItem("kairo.estudio.nuevo", `${evento.titulo}\n\nTemas que entran: `);
    } catch {
      /* sin almacenamiento: se abre Estudio vacío */
    }
    router.push("/estudio");
  };
  const [estado, setEstado] = useState<"listo" | "enviando" | "hecho" | "error">("listo");
  const [enlace, setEnlace] = useState<string>();
  const [fallo, setFallo] = useState<string>();

  const dia = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${evento.fecha}T12:00:00Z`),
  );
  const fin = (() => {
    if (!evento.hora) return "";
    const [h, m] = evento.hora.split(":").map(Number);
    const t = h * 60 + m + (evento.duracion ?? 60);
    return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  })();

  const anadir = async () => {
    setEstado("enviando");
    setFallo(undefined);
    let zona: string | undefined;
    try {
      zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    } catch {
      /* sin zona: el servidor usa la de España */
    }
    const r = await fetch("/api/conectores/google/evento", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ evento, zona }),
    }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { ok?: boolean; enlace?: string; error?: string } | null;
    if (r?.ok && j?.ok) {
      setEnlace(j.enlace);
      setEstado("hecho");
    } else {
      setFallo(MOTIVOS[j?.error ?? ""] ?? "No se ha podido añadir ahora mismo. Vuelve a intentarlo en un momento.");
      setEstado("error");
    }
  };

  return (
    <div className="mt-3 flex items-start gap-3 rounded-2xl border border-line bg-panel p-4">
      <span className="text-[22px] leading-none" aria-hidden>
        📅
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold">{evento.titulo}</p>
        <p className="mt-0.5 text-[13.5px] text-muted">
          <span>{dia.charAt(0).toUpperCase() + dia.slice(1)}</span>
          {evento.hora ? ` · ${evento.hora}–${fin}` : " · todo el día"}
          {evento.lugar ? ` · ${evento.lugar}` : ""}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          {estado === "hecho" ? (
            <>
              <span className="text-[13.5px] font-medium text-green">✓ Añadido a tu Google Calendar</span>
              {enlace && (
                <a href={enlace} target="_blank" rel="noopener noreferrer" className="text-[13px] text-muted underline underline-offset-2 hover:text-fg">
                  Verlo
                </a>
              )}
            </>
          ) : (
            <button
              onClick={anadir}
              disabled={estado === "enviando"}
              className="rounded-lg bg-acento px-3.5 py-1.5 text-[13px] font-semibold text-on-accent transition hover:opacity-90 disabled:opacity-60"
            >
              {estado === "enviando" ? "Añadiendo…" : "Añadir al calendario"}
            </button>
          )}
          {ES_EXAMEN.test(evento.titulo) && (
            <button
              onClick={prepararlo}
              className="rounded-lg border border-line px-3.5 py-1.5 text-[13px] font-medium transition hover:border-line-hi hover:bg-panel-hi"
            >
              Prepararme el examen
            </button>
          )}
        </div>
        {fallo && <p className="mt-2 text-[13px] text-gold">{fallo}</p>}
      </div>
    </div>
  );
}
