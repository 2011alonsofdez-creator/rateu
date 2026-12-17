"use client";

import { useEffect, useState } from "react";
import { Check, Close, Copy, Send } from "@/components/Icons";

/* COMPARTIR UN ESTUDIO (17-12).
 *
 * Un botón que crea un enlace público: tus amigos abren el test o las
 * tarjetas sin cuenta. Desde aquí se copia, se manda por WhatsApp (o lo
 * que tenga el móvil) y se deja de compartir. */

const FALLOS: Record<string, string> = {
  sin_migracion: "Falta pegar el SQL 0032 en Supabase para poder compartir.",
  nino: "Con una cuenta en modo niño no se pueden compartir enlaces.",
};

export function BotonCompartir({ es, onClick }: { es: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex shrink-0 items-center gap-1.5 rounded-xl border border-line bg-panel px-3 py-2 text-[13px] font-medium transition hover:border-line-hi hover:bg-panel-hi"
    >
      <Send className="h-4 w-4" />
      {es ? "Compartir" : "Share"}
    </button>
  );
}

export function PanelCompartir({ id, titulo, tipo, es, onCerrar }: { id: string; titulo: string; tipo: string; es: boolean; onCerrar: () => void }) {
  const [enlace, setEnlace] = useState<string>();
  const [ocupado, setOcupado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [fallo, setFallo] = useState<string>();

  // Al abrir el panel se crea el enlace (o se recupera el que ya había).
  useEffect(() => {
    void crear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function crear() {
    setOcupado(true);
    setFallo(undefined);
    const r = await fetch("/api/estudio/compartir", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { token?: string; error?: string } | null;
    setOcupado(false);
    if (j?.token) setEnlace(`${window.location.origin}/e/${j.token}`);
    else setFallo(FALLOS[j?.error ?? ""] ?? (es ? "No se ha podido crear el enlace. Vuelve a probar." : "Couldn't create the link. Try again."));
  }

  const mensaje = tipo === "test"
    ? `¿Cuántas aciertas? Test de ${titulo}: `
    : tipo === "tarjetas"
      ? `Tarjetas para repasar ${titulo}: `
      : `Esquema de ${titulo}: `;

  const copiar = async () => {
    if (!enlace) return;
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sin portapapeles: el enlace se ve y se puede seleccionar */
    }
  };

  const enviar = async () => {
    if (!enlace) return;
    try {
      if (navigator.share) {
        await navigator.share({ title: titulo, text: mensaje, url: enlace });
        return;
      }
    } catch {
      return; // canceló el menú de compartir
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(mensaje + enlace)}`, "_blank", "noopener");
  };

  const dejar = async () => {
    setOcupado(true);
    await fetch(`/api/estudio/compartir?id=${id}`, { method: "DELETE" }).catch(() => null);
    setOcupado(false);
    setEnlace(undefined);
    onCerrar();
  };

  return (
    <div className="mt-4 rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[14.5px] font-semibold">{es ? "Compártelo con tus amigos" : "Share it with your friends"}</p>
          <p className="mt-0.5 text-[12.5px] text-muted">
            {es ? "Lo abren sin cuenta. Solo ven esto: ni tu nombre ni tu correo." : "They open it without an account. They only see this: not your name or email."}
          </p>
        </div>
        <button onClick={onCerrar} aria-label={es ? "Cerrar" : "Close"} className="rounded-lg p-1 text-faint hover:text-fg">
          <Close className="h-4 w-4" />
        </button>
      </div>
      {ocupado && !enlace && <p className="mt-3 text-[13px] text-muted">{es ? "Creando el enlace…" : "Creating the link…"}</p>}
      {fallo && <p className="mt-3 text-[13px] text-gold">{fallo}</p>}
      {enlace && (
        <>
          <div className="mt-3 flex items-center gap-2">
            <input readOnly value={enlace} onFocus={(e) => e.target.select()} className="min-w-0 flex-1 rounded-xl border border-line bg-[var(--bg)] px-3 py-2 text-[13px] text-muted outline-none" />
            <button onClick={copiar} className="flex shrink-0 items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[13px] font-medium transition hover:bg-panel-hi">
              {copiado ? <Check className="h-4 w-4 text-green" /> : <Copy className="h-4 w-4" />}
              {copiado ? (es ? "Copiado" : "Copied") : es ? "Copiar" : "Copy"}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button onClick={enviar} className="flex items-center gap-1.5 rounded-xl bg-acento px-3.5 py-2 text-[13px] font-semibold text-on-accent transition hover:opacity-90">
              <Send className="h-4 w-4" />
              {es ? "Enviar por WhatsApp…" : "Send…"}
            </button>
            <button onClick={dejar} disabled={ocupado} className="ml-auto text-[12.5px] text-faint underline-offset-2 hover:text-red hover:underline disabled:opacity-50">
              {es ? "Dejar de compartir" : "Stop sharing"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
