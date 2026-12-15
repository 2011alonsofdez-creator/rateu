"use client";

import { useEffect, useState } from "react";
import { useUi } from "@/lib/i18n";
import { Check, Close, Copy, Globo } from "./Icons";

/* EL BOTÓN DE COMPARTIR UNA CONVERSACIÓN (15-12). Crea un enlace de solo
   lectura con lo que hay ahora en el chat. Ver /api/compartir. */

type Estado = { compartida: boolean; url?: string } | null;

export function CompartirChat({ conversacionId }: { conversacionId: string }) {
  const { t } = useUi();
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState<Estado>(null);
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setAviso(null);
    fetch(`/api/compartir?conversacionId=${conversacionId}`)
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (!r.ok) throw new Error(j?.error ?? "error");
        setEstado(j);
      })
      .catch((e: Error) => setAviso(e.message === "sin_migracion" ? t("share.sinMigracion") : t("share.error")));
  }, [abierto, conversacionId, t]);

  useEffect(() => {
    if (!abierto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [abierto]);

  const pedir = async (metodo: "POST" | "DELETE") => {
    setOcupado(true);
    setAviso(null);
    try {
      const r = await fetch("/api/compartir", {
        method: metodo,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ conversacionId }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok) {
        setAviso(
          j?.error === "nino" ? t("share.nino") : j?.error === "sin_migracion" ? t("share.sinMigracion") : t("share.error"),
        );
        return;
      }
      setEstado(j);
      if (metodo === "POST") setAviso(t("share.listo"));
    } catch {
      setAviso(t("share.error"));
    } finally {
      setOcupado(false);
    }
  };

  const copiar = async () => {
    if (!estado?.url) return;
    try {
      await navigator.clipboard.writeText(estado.url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      /* sin portapapeles: el enlace está a la vista para copiarlo a mano */
    }
  };

  const compartirMovil = async () => {
    if (!estado?.url || !("share" in navigator)) return;
    await navigator.share({ title: "Kairo", url: estado.url }).catch(() => {});
  };

  return (
    <>
      <button
        onClick={() => setAbierto(true)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-[13px] font-medium text-muted shadow-[var(--shadow)] transition hover:border-line-hi hover:text-fg"
      >
        <Globo className="h-4 w-4" />
        {t("share.boton")}
      </button>

      {abierto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("share.titulo")}
          onClick={() => setAbierto(false)}
          className="kairo-soltar fixed inset-0 z-[110] grid place-items-end bg-black/60 p-3 sm:place-items-center"
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-line bg-panel p-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[17px] font-bold">{t("share.titulo")}</p>
              <button onClick={() => setAbierto(false)} aria-label={t("adj.cerrar")} className="text-muted hover:text-fg">
                <Close className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{t("share.explica")}</p>

            {estado?.compartida && estado.url ? (
              <>
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-line bg-bg-soft p-1.5 pl-3">
                  <input
                    readOnly
                    value={estado.url}
                    onFocus={(e) => e.currentTarget.select()}
                    className="min-w-0 flex-1 bg-transparent text-[13px] text-fg outline-none"
                    aria-label={t("share.enlace")}
                  />
                  <button
                    onClick={copiar}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-acento px-3 py-1.5 text-[13px] font-semibold text-on-accent"
                  >
                    {copiado ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiado ? t("app.copied") : t("app.copy")}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {typeof navigator !== "undefined" && "share" in navigator && (
                    <button onClick={compartirMovil} className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-muted hover:text-fg">
                      {t("share.enviar")}
                    </button>
                  )}
                  <button
                    disabled={ocupado}
                    onClick={() => pedir("POST")}
                    className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-muted hover:text-fg disabled:opacity-50"
                  >
                    {t("share.actualizar")}
                  </button>
                  <button
                    disabled={ocupado}
                    onClick={() => pedir("DELETE")}
                    className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-red hover:border-red disabled:opacity-50"
                  >
                    {t("share.dejar")}
                  </button>
                </div>
              </>
            ) : (
              <button
                disabled={ocupado || !estado}
                onClick={() => pedir("POST")}
                className="mt-4 w-full rounded-xl bg-acento px-4 py-2.5 text-[14px] font-semibold text-on-accent transition hover:opacity-90 disabled:opacity-50"
              >
                {ocupado ? "…" : t("share.crear")}
              </button>
            )}
            {aviso && <p className="mt-3 text-[13px] text-muted">{aviso}</p>}
          </div>
        </div>
      )}
    </>
  );
}
