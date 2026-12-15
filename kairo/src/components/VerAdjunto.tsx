"use client";

import { useEffect, useState } from "react";
import { useUi } from "@/lib/i18n";
import { esImagen, type Adjunto } from "@/lib/tipos";
import { Close, Descarga } from "./Icons";

/* ABRIR UN ARCHIVO QUE LE HAS MANDADO A KAIRO (15-12).
 *
 * Foto → a pantalla completa. PDF → el documento, dentro de Kairo.
 * Word, Excel, PowerPoint, código… → el texto que leyó Kairo, con un
 * botón para descargar el original. Todo sale de la memoria del
 * navegador: los archivos no se guardan en ningún servidor, así que al
 * recargar la página ya no se pueden abrir. */

export const ext = (nombre: string) => (nombre.toLowerCase().split(".").pop() ?? "").slice(0, 5);

/** ¿Hay algo que enseñar de este archivo? */
export const sePuedeVer = (a: Adjunto) => Boolean(a.url || a.textoUrl || (esImagen(a.tipo) && a.datos));

export function VerAdjunto({ adjunto, onClose }: { adjunto: Adjunto; onClose: () => void }) {
  const { t } = useUi();
  const [texto, setTexto] = useState<string | null>(null);
  const e = ext(adjunto.nombre);
  const esFoto = esImagen(adjunto.tipo) || /^(png|jpe?g|webp|gif)$/.test(e);
  /* Muchos móviles no saben pintar un PDF dentro de la página: ahí se
     enseña el texto que leyó Kairo y el botón de abrirlo/descargarlo. */
  const veoPdf = typeof navigator === "undefined" || (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled !== false;
  const esPdf = e === "pdf" && Boolean(adjunto.url) && veoPdf;
  const fuenteFoto = adjunto.url || (adjunto.datos ? `data:${adjunto.tipo};base64,${adjunto.datos}` : "");

  useEffect(() => {
    if (esFoto || esPdf || !adjunto.textoUrl) return;
    fetch(adjunto.textoUrl)
      .then((r) => r.text())
      .then(setTexto)
      .catch(() => setTexto(""));
  }, [adjunto.textoUrl, esFoto, esPdf]);

  useEffect(() => {
    const esc = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={adjunto.nombre}
      onClick={onClose}
      className="kairo-soltar fixed inset-0 z-[110] flex flex-col bg-black/80 p-3 backdrop-blur-sm sm:p-6"
    >
      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 pb-3" onClick={(ev) => ev.stopPropagation()}>
        <p className="min-w-0 flex-1 truncate text-[14px] font-medium text-white">{adjunto.nombre}</p>
        {adjunto.url && (
          <a
            href={adjunto.url}
            download={adjunto.nombre}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white transition hover:bg-white/20"
          >
            <Descarga className="h-4 w-4" />
            {t("adj.descargar")}
          </a>
        )}
        {esPdf && (
          <a
            href={adjunto.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden rounded-lg bg-white/10 px-3 py-1.5 text-[13px] font-medium text-white transition hover:bg-white/20 sm:inline-flex"
          >
            {t("adj.pestana")}
          </a>
        )}
        <button
          onClick={onClose}
          aria-label={t("adj.cerrar")}
          className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 text-white transition hover:bg-white/20"
        >
          <Close className="h-5 w-5" />
        </button>
      </div>

      <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 items-center justify-center" onClick={(ev) => ev.stopPropagation()}>
        {esFoto && fuenteFoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={fuenteFoto} alt={adjunto.nombre} className="max-h-full max-w-full rounded-xl object-contain shadow-2xl" />
        ) : esPdf ? (
          <iframe src={adjunto.url} title={adjunto.nombre} className="h-full w-full rounded-xl bg-white" />
        ) : (
          <div className="h-full w-full overflow-auto rounded-xl border border-line bg-panel p-4 sm:p-6">
            <p className="mb-3 text-[12.5px] text-faint">{t("adj.leido")}</p>
            <pre className="whitespace-pre-wrap break-words font-mono text-[13px] leading-relaxed text-fg">
              {adjunto.textoUrl ? (texto ?? "…") : t("adj.sinTexto")}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
