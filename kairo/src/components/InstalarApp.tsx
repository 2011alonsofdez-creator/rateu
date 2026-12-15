"use client";

import { useEffect, useState } from "react";
import { useUi } from "@/lib/i18n";
import { Close, Descarga } from "./Icons";

/* INSTALAR KAIRO COMO APP (15-12).
 *
 * Chrome, Edge y Android avisan con "beforeinstallprompt": se guarda y
 * el botón lo lanza. El iPhone (Safari) no tiene botón de instalar: ahí
 * se enseñan los dos toques (Compartir → Añadir a pantalla de inicio).
 * Si Kairo ya está instalado (abierto como app), el botón no sale. */

type Aviso = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

let guardado: Aviso | null = null;
const oyentes = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    guardado = e as Aviso;
    oyentes.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => {
    guardado = null;
    oyentes.forEach((f) => f());
  });
}

const esIphone = () =>
  typeof navigator !== "undefined" &&
  (/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

const yaInstalada = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true);

export function InstalarApp({ grande = false }: { grande?: boolean }) {
  const { t } = useUi();
  const [, repintar] = useState(0);
  const [montado, setMontado] = useState(false);
  const [ayudaIphone, setAyudaIphone] = useState(false);

  useEffect(() => {
    setMontado(true);
    const f = () => repintar((n) => n + 1);
    oyentes.add(f);
    // Registra el service worker (solo en la web publicada, no en desarrollo).
    if ("serviceWorker" in navigator && location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
    return () => {
      oyentes.delete(f);
    };
  }, []);

  if (!montado || yaInstalada()) return null;
  const iphone = esIphone();
  if (!guardado && !iphone) return null;

  const instalar = async () => {
    if (guardado) {
      await guardado.prompt().catch(() => {});
      await guardado.userChoice.catch(() => null);
      guardado = null;
      repintar((n) => n + 1);
    } else {
      setAyudaIphone(true);
    }
  };

  return (
    <>
      <button
        onClick={instalar}
        className={
          grande
            ? "inline-flex items-center gap-2 rounded-xl bg-acento px-4 py-2.5 text-[14px] font-semibold text-on-accent transition hover:opacity-90"
            : "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line px-2.5 text-[13px] font-medium text-muted transition hover:border-line-hi hover:text-fg"
        }
      >
        <Descarga className="h-[17px] w-[17px]" />
        {t("app.instalar")}
      </button>

      {ayudaIphone && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t("app.instalar")}
          className="fixed inset-0 z-[120] grid place-items-end bg-black/60 p-3 sm:place-items-center"
          onClick={() => setAyudaIphone(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-line bg-panel p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[17px] font-bold">{t("app.instalarIphoneT")}</p>
              <button onClick={() => setAyudaIphone(false)} aria-label={t("file.remove")} className="text-muted hover:text-fg">
                <Close className="h-5 w-5" />
              </button>
            </div>
            <ol className="mt-3 space-y-2.5 text-[14.5px] text-muted">
              <li>1. {t("app.instalarIphone1")}</li>
              <li>2. {t("app.instalarIphone2")}</li>
              <li>3. {t("app.instalarIphone3")}</li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
