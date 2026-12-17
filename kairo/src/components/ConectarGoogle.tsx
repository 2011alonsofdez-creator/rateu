"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

/* La tarjeta de Google Calendar (16-12), en Ajustes desde el 17-12. */

type Estado = { configurado: boolean; conectado: boolean; email?: string; sinMigracion?: boolean } | null;

const AVISOS: Record<string, { es: string; en: string; bien?: boolean }> = {
  ok: { es: "¡Conectado! Prueba en el chat: «¿qué tengo mañana?» o «apúntame el examen de mates el jueves a las 10».", en: "Connected! Try “what do I have tomorrow?” or “add my maths exam on Thursday at 10”.", bien: true },
  cancelado: { es: "Has cancelado el permiso en Google. No se ha conectado nada.", en: "You cancelled in Google. Nothing was connected." },
  sin_permiso: { es: "Falta marcar la casilla del calendario en la pantalla de Google. Vuelve a darle a Conectar y márcala.", en: "The calendar box was not ticked in Google. Connect again and tick it." },
  sin_configurar: { es: "Google Calendar aún no está activado en el servidor (faltan las claves de Google en Vercel).", en: "Google Calendar is not set up on the server yet." },
  sin_migracion: { es: "Falta pegar el SQL 0030 en Supabase para poder guardar la conexión.", en: "SQL 0030 still needs to be run in Supabase." },
  nino: { es: "Con una cuenta en modo niño no se puede conectar Google.", en: "Child-mode accounts cannot connect Google." },
  error: { es: "No se ha podido conectar. Vuelve a intentarlo.", en: "It did not connect. Please try again." },
};

export function ConectarGoogle({ es }: { es: boolean }) {
  const params = useSearchParams();
  const aviso = AVISOS[params.get("google") ?? ""];
  const [estado, setEstado] = useState<Estado>(null);
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    fetch("/api/conectores/google")
      .then((r) => r.json())
      .then(setEstado)
      .catch(() => setEstado({ configurado: false, conectado: false }));
  }, []);

  const desconectar = async () => {
    setOcupado(true);
    await fetch("/api/conectores/google", { method: "DELETE" }).catch(() => null);
    setEstado((e) => (e ? { ...e, conectado: false, email: "" } : e));
    setOcupado(false);
  };

  const conectado = Boolean(estado?.conectado);
  return (
    <div className={`flex items-start gap-4 rounded-2xl border bg-panel p-5 ${conectado ? "border-acento/40" : "border-line"}`}>
      <span className="text-[22px]">📅</span>
      <div className="min-w-0 flex-1">
        <h2 className="flex flex-wrap items-center gap-2 text-[15px] font-semibold">
          Google Calendar
          {conectado && (
            <span className="rounded-full bg-[color-mix(in_oklab,var(--green)_15%,transparent)] px-2 py-0.5 text-[11.5px] font-semibold text-green">
              {es ? "Conectado" : "Connected"}
            </span>
          )}
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          {es
            ? "Kairo mira tu agenda cuando le preguntas («¿qué tengo mañana?», «¿estoy libre el viernes?») y te prepara eventos cuando se lo pides («apúntame el dentista el lunes a las 5»). Solo apunta algo cuando tú pulsas «Añadir al calendario»."
            : "Kairo checks your calendar when you ask (“what do I have tomorrow?”) and prepares events when you ask (“add the dentist on Monday at 5”). It only adds something when you press “Add to calendar”."}
          {conectado && estado?.email ? (es ? ` Cuenta: ${estado.email}.` : ` Account: ${estado.email}.`) : ""}
        </p>
        {aviso && <p className={`mt-2 text-[13px] ${aviso.bien ? "text-green" : "text-gold"}`}>{es ? aviso.es : aviso.en}</p>}
        {estado && !estado.configurado && !aviso && (
          <p className="mt-2 text-[12.5px] text-faint">{es ? "Se activa en cuanto estén puestas las claves de Google." : "Available once the Google keys are set."}</p>
        )}
        <div className="mt-3">
          {conectado ? (
            <button
              onClick={desconectar}
              disabled={ocupado}
              className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-muted transition hover:border-red hover:text-red disabled:opacity-50"
            >
              {es ? "Desconectar" : "Disconnect"}
            </button>
          ) : (
            <a
              href="/api/conectores/google/iniciar"
              aria-disabled={!estado?.configurado}
              className={`inline-block rounded-lg px-3.5 py-1.5 text-[13px] font-semibold transition ${
                estado?.configurado ? "bg-acento text-on-accent hover:opacity-90" : "pointer-events-none border border-line text-faint"
              }`}
            >
              {es ? "Conectar" : "Connect"}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
