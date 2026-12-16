"use client";

import { useUi } from "@/lib/i18n";
import { Section } from "@/components/Section";
import { Plug } from "@/components/Icons";
import { BotonAunNo } from "@/components/AunNo";
import { ConectarGoogle } from "@/components/ConectarGoogle";
import { Suspense } from "react";

/* Los que ya funcionan. No piden permiso ni cuenta: Kairo los usa solo
   cuando la pregunta lo necesita (12-12). */
const ACTIVOS = [
  {
    e: "🗺️",
    n: "Google Maps",
    es: "Dónde está un sitio, rutas, distancias y tiempos, y el enlace para abrirlo en Google Maps. Pregunta por ejemplo «cuánto se tarda de Madrid a Toledo» o «farmacias en Valencia».",
    en: "Where a place is, routes, distances and travel times, plus a link to open it in Google Maps. Try “how long from Madrid to Toledo” or “pharmacies in Valencia”.",
  },
  {
    e: "📍",
    n: "Ubicación",
    es: "Para «farmacias cerca de mí», «cómo llego al Retiro desde aquí» o «dónde estoy». Solo se usa cuando la pregunta la necesita; el navegador te pide permiso la primera vez. Va redondeada a unos 100 metros y no se guarda.",
    en: "For “pharmacies near me”, “how do I get to the Retiro from here” or “where am I”. Only used when the question needs it; your browser asks for permission the first time. Rounded to about 100 metres and never stored.",
  },
];

const SERVICES = [
  { e: "📁", n: "Google Drive", es: "Leer y crear documentos", en: "Read and create documents" },
  { e: "✉️", n: "Gmail", es: "Buscar y redactar correos", en: "Search and draft emails" },
  { e: "🐙", n: "GitHub", es: "Leer repositorios y proponer cambios", en: "Read repos and propose changes" },
];

export default function ConectoresPage() {
  const { t, lang } = useUi();
  const es = lang === "es";

  return (
    <Section
      icon={Plug}
      soon={false}
      title={t("app.connectors")}
      lead={
        es
          ? "Servicios con los que Kairo trabaja por ti. Google Maps ya está activo: pregúntale por un sitio o una ruta en el chat y te da el enlace para abrirlo."
          : "Services Kairo works with for you. Google Maps is already on: ask about a place or a route in the chat and it gives you the link to open it."
      }
    >
      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        {ACTIVOS.map((s) => (
          <div key={s.n} className="flex items-start gap-4 rounded-2xl border border-acento/40 bg-panel p-5">
            <span className="text-[22px]">{s.e}</span>
            <div className="min-w-0 flex-1">
              <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                {s.n}
                <span className="rounded-full bg-[color-mix(in_oklab,var(--green)_15%,transparent)] px-2 py-0.5 text-[11.5px] font-semibold text-green">
                  {es ? "Activo" : "On"}
                </span>
              </h2>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{es ? s.es : s.en}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2">
        <Suspense fallback={null}>
          <ConectarGoogle es={es} />
        </Suspense>
      </div>

      <h3 className="mb-3 mt-6 text-[13px] font-semibold text-faint">{es ? "Próximamente" : "Coming soon"}</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        {SERVICES.map((s) => (
          <div
            key={s.n}
            className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-5"
          >
            <span className="text-[22px]">{s.e}</span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[15px] font-semibold">{s.n}</h2>
              <p className="mt-0.5 text-[13px] text-muted">{es ? s.es : s.en}</p>
            </div>
            <BotonAunNo
              className="shrink-0 rounded-lg border border-line-hi px-3 py-1.5 text-[13px] font-medium transition hover:bg-panel-hi"
              titulo={es ? `Conectar ${s.n}` : `Connect ${s.n}`}
              explica={
                es
                  ? `Te llevará a ${s.n} para que le des permiso, y a partir de ahí Kairo podrá trabajar con tus archivos de verdad en vez de con copias pegadas. Tú eliges qué conectas y lo desconectas cuando quieras.`
                  : `It will take you to ${s.n} to grant permission, and from then on Kairo can work with your real files instead of pasted copies. You choose what to connect and can disconnect any time.`
              }
              mientras={
                es
                  ? "Mientras tanto, puedes pegar el texto en el chat y Kairo trabaja con él igual."
                  : "In the meantime, paste the text into the chat and Kairo works with it just the same."
              }
              enlace="/chat"
              enlaceTexto={es ? "Ir al chat" : "Go to the chat"}
            >
              {es ? "Conectar" : "Connect"}
            </BotonAunNo>
          </div>
        ))}
      </div>
    </Section>
  );
}
