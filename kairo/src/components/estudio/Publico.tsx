"use client";

import Link from "next/link";
import type { Resultado } from "@/lib/ia/estudio";
import { Markdown } from "@/components/Markdown";
import { Esquema, Examen, Mazo } from "@/components/Icons";
import { Tarjetas, Test } from "./Juego";

/* La página pública de un estudio compartido: el test o las tarjetas para
   jugar, y al final la invitación a hacer los tuyos (17-12). */

const COMO = {
  test: { Icono: Examen, color: "var(--blue)", nombre: "Test" },
  tarjetas: { Icono: Mazo, color: "var(--green)", nombre: "Tarjetas" },
  esquema: { Icono: Esquema, color: "var(--gold)", nombre: "Esquema" },
} as const;

export function EstudioPublico({ resultado }: { resultado: Resultado }) {
  const c = COMO[resultado.tipo];
  const n = resultado.tipo === "test" ? resultado.preguntas.length : resultado.tipo === "tarjetas" ? resultado.tarjetas.length : 0;
  return (
    <main className="mx-auto max-w-3xl px-4 pb-16 pt-8">
      <div className="flex items-center gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border"
          style={{ background: `color-mix(in oklab, ${c.color} 12%, transparent)`, borderColor: `color-mix(in oklab, ${c.color} 30%, transparent)`, color: c.color }}
          aria-hidden
        >
          <c.Icono className="h-[22px] w-[22px]" />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: c.color }}>
            {c.nombre}
            {n ? ` · ${n} ${resultado.tipo === "test" ? "preguntas" : "tarjetas"}` : ""} · compartido
          </p>
          <h1 className="text-[22px] font-semibold tracking-tight sm:text-[26px]">{resultado.titulo}</h1>
        </div>
      </div>
      {resultado.tipo === "test" && <p className="mt-2 text-[14px] text-muted">¿Cuántas aciertas? Elige una respuesta en cada pregunta.</p>}

      <div className="mt-6">
        {resultado.tipo === "test" && <Test preguntas={resultado.preguntas} es />}
        {resultado.tipo === "tarjetas" && <Tarjetas tarjetas={resultado.tarjetas} es />}
        {resultado.tipo === "esquema" && (
          <div className="rounded-2xl border border-line bg-panel p-5">
            <Markdown text={resultado.esquema} />
          </div>
        )}
      </div>

      {/* La invitación: el motivo de que esta página exista */}
      <div className="relative mt-10 overflow-hidden rounded-3xl border border-line bg-panel p-6 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--acento), transparent 70%)" }}
        />
        <p className="relative text-[20px] font-semibold">
          Haz los tuyos con Kairo <span className="font-display text-[24px] font-normal italic text-acento">Estudio</span>
        </p>
        <p className="relative mt-2 text-[14px] text-muted">Sube tus apuntes, un PDF o una foto de la pizarra y en 20 segundos tienes tu test, tus tarjetas o tu esquema.</p>
        <Link href="/registro" className="relative mt-5 inline-block rounded-xl bg-acento px-5 py-3 text-[14.5px] font-semibold text-on-accent transition hover:opacity-90">
          Crear mi cuenta gratis
        </Link>
      </div>
    </main>
  );
}
