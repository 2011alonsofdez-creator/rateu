"use client";

import { useState } from "react";
import { useUi } from "@/lib/i18n";
import { Chevron, Lupa, Pin } from "@/components/Icons";
import { enlaceSeguro, nombreDeFuente } from "@/lib/markdown";
import type { Fuente } from "@/lib/tipos";

/* De dónde salió la respuesta.
 *
 * Esto es lo que separa un dato de una suposición que suena bien. Si
 * Kairo ha buscado, aquí está cada página que leyó, con el enlace tal y
 * como lo dio el buscador: nadie tiene que creerse el precio ni la
 * dirección, se puede abrir y comprobar.
 *
 * Cerrado se ve como una sola línea: los iconos de las dos primeras
 * webs y cuántas ha consultado en total («23 fuentes consultadas»), que
 * es lo que da confianza de un vistazo. Al pulsar se abre la lista.
 *
 * Solo sale cuando ha buscado de verdad. Un bloque de fuentes vacío
 * debajo de una respuesta de memoria sería peor que no ponerlo. */

function Icono({ dominio }: { dominio: string }) {
  const [roto, setRoto] = useState(false);
  const letra = (nombreDeFuente(dominio)[0] ?? "?").toUpperCase();
  return (
    <span className="grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-bg bg-white text-[11px] font-bold text-neutral-700">
      {roto || !dominio ? (
        letra
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/icono?d=${encodeURIComponent(dominio)}`}
          alt=""
          width={28}
          height={28}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setRoto(true)}
          className="h-[18px] w-[18px] object-contain"
        />
      )}
    </span>
  );
}

export function Fuentes({
  fuentes,
  busquedas,
  consultadas,
}: {
  fuentes?: Fuente[];
  busquedas?: string[];
  consultadas?: number;
}) {
  const { t } = useUi();
  const [abierto, setAbierto] = useState(false);
  // Solo enlaces web normales: una dirección rara de un buscador no se pincha.
  const lista = (fuentes ?? []).filter((f) => enlaceSeguro(f.url)?.startsWith("http"));
  const buscado = busquedas ?? [];

  if (!lista.length && !buscado.length) return null;

  const total = Math.max(consultadas ?? 0, lista.length);
  const dominios = [...new Set(lista.map((f) => f.dominio).filter(Boolean))];
  const iconos = dominios.slice(0, 2);
  const nombres = dominios.slice(0, 2).map(nombreDeFuente);

  return (
    <div className="mt-4">
      {Boolean(lista.length) && (
        <button
          onClick={() => setAbierto((a) => !a)}
          className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-line bg-bg-soft py-1 pl-1.5 pr-3 text-[13px] text-muted transition hover:border-line-hi hover:text-fg"
          aria-expanded={abierto}
        >
          <span className="flex -space-x-2">
            {iconos.map((d) => (
              <Icono key={d} dominio={d} />
            ))}
          </span>
          <span className="truncate">
            <span className="font-medium text-fg">
              {total === 1 ? t("app.oneSource") : t("app.nSources").replace("{n}", String(total))}
            </span>
            {nombres.length > 0 && <span className="text-faint"> · {nombres.join(", ")}</span>}
          </span>
          <Chevron className={`h-3.5 w-3.5 shrink-0 transition ${abierto ? "rotate-180" : ""}`} />
        </button>
      )}

      {(abierto || !lista.length) && (
        <div className={`rounded-xl border border-line bg-bg-soft p-3 ${lista.length ? "mt-2" : ""}`}>
          {Boolean(lista.length) && (
            <ol className="space-y-2">
              {lista.map((f, i) => (
                <li key={f.url} className="flex items-start gap-2.5">
                  <span className="mt-[3px] w-3.5 shrink-0 text-right text-[11px] tabular-nums text-faint">
                    {i + 1}
                  </span>
                  <a
                    href={f.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="group min-w-0 flex-1 text-[13px] leading-snug"
                  >
                    <span className="flex items-center gap-1.5 text-faint">
                      {f.tipo === "mapa" ? <Pin className="h-3.5 w-3.5 shrink-0" /> : null}
                      <span className="truncate text-[11.5px]">{nombreDeFuente(f.dominio || f.url)}</span>
                    </span>
                    <span className="block text-muted underline-offset-2 transition group-hover:text-fg group-hover:underline">
                      {f.titulo}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          )}

          {/* Lo que buscó. Va debajo y en pequeño: es el "cómo", no el "de dónde". */}
          {Boolean(buscado.length) && (
            <div
              className={`flex flex-wrap items-center gap-1.5 ${
                lista.length ? "mt-2.5 border-t border-line pt-2.5" : ""
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-[11.5px] text-faint">
                <Lupa className="h-3.5 w-3.5" />
                {t("app.searched")}
              </span>
              {buscado.map((b) => (
                <a
                  key={b}
                  href={`https://www.google.com/search?q=${encodeURIComponent(b)}`}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-full border border-line px-2 py-0.5 text-[11.5px] text-muted transition hover:border-line-hi hover:text-fg"
                >
                  {b}
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
