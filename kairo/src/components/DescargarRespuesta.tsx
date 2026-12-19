"use client";

import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/i18n";
import { Descarga } from "./Icons";

/* "Descargar" en cada respuesta (16-12): Word (.docx) o PDF.
   La conversión vive en lib/exportar.ts y se carga solo al pulsar. */
export function DescargarRespuesta({ texto, titulo, soloIcono = false }: { texto: string; titulo?: string; soloIcono?: boolean }) {
  const { t } = useUi();
  const [abierto, setAbierto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("mousedown", fuera);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuera);
      window.removeEventListener("keydown", esc);
    };
  }, [abierto]);

  const word = async () => {
    setOcupado(true);
    try {
      const { aWord, nombreArchivo, tituloDe } = await import("@/lib/exportar");
      const tit = tituloDe(titulo, texto);
      const blob = await aWord(tit, texto);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nombreArchivo(tit)}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } finally {
      setOcupado(false);
      setAbierto(false);
    }
  };

  const pdf = async () => {
    const { aHtml, tituloDe } = await import("@/lib/exportar");
    const pagina = aHtml(tituloDe(titulo, texto), texto);
    const url = URL.createObjectURL(new Blob([pagina], { type: "text/html;charset=utf-8" }));
    const ventana = window.open(url, "_blank");
    // Si el navegador bloquea la ventana, se descarga la página y se imprime desde ahí.
    if (!ventana) {
      const a = document.createElement("a");
      a.href = url;
      a.download = "respuesta-kairo.html";
      a.click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    setAbierto(false);
  };

  const opcion =
    "flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition hover:bg-row disabled:opacity-50";

  return (
    <div ref={caja} className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        title={t("dl.boton")}
        aria-label={t("dl.boton")}
        className={
          soloIcono
            ? `grid h-8 w-8 place-items-center rounded-lg text-faint transition hover:bg-panel-hi hover:text-fg ${abierto ? "bg-panel-hi text-fg" : ""}`
            : "inline-flex items-center gap-1.5 rounded-lg border border-line px-2 py-1 text-[12px] text-muted transition hover:border-line-hi hover:text-fg"
        }
      >
        <Descarga className={soloIcono ? "h-[15px] w-[15px]" : "h-3.5 w-3.5"} />
        {!soloIcono && t("dl.boton")}
      </button>
      {abierto && (
        <div className="absolute bottom-full left-0 z-20 mb-1.5 w-56 rounded-xl border border-line bg-panel p-1 shadow-[var(--shadow)]">
          <button onClick={word} disabled={ocupado} className={opcion}>
            <span className="mt-0.5 grid h-5 w-7 shrink-0 place-items-center rounded bg-[#2b579a] text-[9px] font-bold text-white">DOC</span>
            <span>
              <span className="block font-medium text-fg">{t("dl.word")}</span>
              <span className="block text-[11.5px] text-faint">{t("dl.wordD")}</span>
            </span>
          </button>
          <button onClick={pdf} className={opcion}>
            <span className="mt-0.5 grid h-5 w-7 shrink-0 place-items-center rounded bg-[#d93025] text-[9px] font-bold text-white">PDF</span>
            <span>
              <span className="block font-medium text-fg">{t("dl.pdf")}</span>
              <span className="block text-[11.5px] text-faint">{t("dl.pdfD")}</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
