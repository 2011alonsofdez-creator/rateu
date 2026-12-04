"use client";

/* PORTADA DE ASISTENTE.
 *
 * La anterior tenía la pinta de todas las webs de IA hechas con prisa:
 * pastilla centrada arriba, titular con degradado, resplandor de fondo y
 * dos rejillas de tarjetas con un icono en un cuadradito. Y el titular
 * vendía un agente («la IA que trabaja cuando tú no») cuando Kairo es un
 * asistente: le preguntas y te contesta bien.
 *
 * Esta va alineada a la izquierda, enseña una respuesta de verdad con
 * sus fuentes en vez de prometerla, y cuenta las secciones como una
 * lista y no como seis cajas iguales. Solo salen las secciones de la V1. */

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ElegirPlan } from "@/components/ElegirPlan";
import { Probar } from "@/components/Probar";
import { CREDITOS_PLAN } from "@/lib/planes";
import { Arrow } from "@/components/Icons";
import { useUi, type TKey } from "@/lib/i18n";

const PRINCIPIOS: { n: string; t: TKey; d: TKey }[] = [
  { n: "01", t: "land.p1t", d: "land.p1d" },
  { n: "02", t: "land.p2t", d: "land.p2d" },
  { n: "03", t: "land.p3t", d: "land.p3d" },
];

const SECCIONES: { nombre: string; d: TKey }[] = [
  { nombre: "Chat", d: "land.chatD" },
  { nombre: "Paperwork", d: "land.paperworkD" },
  { nombre: "Gist", d: "land.gistD" },
  { nombre: "Code", d: "land.codeD" },
];

export default function Landing() {
  const { t } = useUi();

  return (
    <>
      <SiteHeader />

      <main>
        {/* ---------------- Portada ---------------- */}
        <section className="px-4 pb-16 pt-14 sm:pt-20">
          <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="font-mono text-[12.5px] uppercase tracking-[0.14em] text-faint">
                {t("land.kicker")}
              </p>

              <h1 className="mt-5 text-[40px] font-bold leading-[1.05] tracking-tight sm:text-[58px]">
                {t("land.title1")}
                <br />
                {t("land.title2")} <span className="text-acento">{t("land.titleAccent")}</span>{" "}
                {t("land.title3")}
              </h1>

              <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-muted">
                {t("land.sub")}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-acento px-6 py-3 text-[15px] font-semibold text-on-accent transition hover:opacity-90"
                >
                  {t("hero.cta")}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href="#probar"
                  className="inline-flex items-center justify-center rounded-lg border border-line-hi px-6 py-3 text-[15px] font-medium transition hover:bg-panel"
                >
                  {t("land.cta2")}
                </Link>
              </div>

              <p className="mt-4 text-[13px] text-faint">
                {t("hero.note").replace("{n}", String(CREDITOS_PLAN.free))}
              </p>
            </div>

            {/* Una respuesta de ejemplo, como sale en el chat. Los datos de la
                multa son los de la DGT: 20 días naturales y 50 % de descuento
                si se paga, renunciando a recurrir. */}
            <figure className="rounded-xl border border-line bg-panel text-[14px] shadow-[var(--shadow)]">
              <div className="border-b border-line px-5 py-4">
                <p className="text-[12px] text-faint">{t("land.you")}</p>
                <p className="mt-1 font-medium">{t("land.exQ")}</p>
              </div>
              <div className="space-y-3 px-5 py-4 leading-relaxed text-muted">
                <p className="text-[12px] text-faint">Kairo</p>
                <p className="text-fg">
                  {t("land.exA1a")} <strong>{t("land.exA1b")}</strong> {t("land.exA1c")}{" "}
                  <span className="font-mono text-[12px] text-faint">dgt.es</span>
                </p>
                <p>
                  {t("land.exA2")} <span className="font-mono text-[12px] text-faint">dgt.es</span>
                </p>
                <p>{t("land.exA3")}</p>
              </div>
              <figcaption className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
                <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11.5px] text-green">
                  {t("land.oficial")} · dgt.es
                </span>
                <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11.5px] text-faint">
                  boe.es
                </span>
              </figcaption>
            </figure>
          </div>
        </section>

        {/* ---------------- Pruébalo ---------------- */}
        <section id="probar" className="scroll-mt-20 px-4 pb-20">
          <div className="mx-auto max-w-6xl">
            <Probar />
          </div>
        </section>

        {/* ---------------- Cómo contesta ---------------- */}
        <section className="border-y border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="max-w-2xl text-[30px] font-bold tracking-tight sm:text-[36px]">
              {t("land.howTitle")}
            </h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {PRINCIPIOS.map((p) => (
                <div key={p.n} className="border-t border-line-hi pt-5">
                  <span className="font-mono text-[13px] text-acento">{p.n}</span>
                  <h3 className="mt-3 text-[17px] font-semibold">{t(p.t)}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{t(p.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Qué tiene ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="text-[30px] font-bold tracking-tight sm:text-[36px]">{t("land.insideTitle")}</h2>
              <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-muted">
                {t("land.insideSub")}
              </p>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {SECCIONES.map((s) => (
                <li key={s.nombre} className="grid gap-2 py-6 sm:grid-cols-[140px_1fr] sm:gap-6">
                  <span className="text-[17px] font-semibold">{s.nombre}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{t(s.d)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------------- Precios ---------------- */}
        <section className="border-t border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-[30px] font-bold tracking-tight sm:text-[36px]">{t("land.pricingTitle")}</h2>
            <p className="mt-4 text-[16px] text-muted">
              {t("pricing.sub")}
            </p>
            <div className="mt-12">
              <ElegirPlan />
            </div>
            <p className="mt-10">
              <Link href="/precios" className="text-[14px] font-medium text-muted underline-offset-4 hover:text-fg hover:underline">
                {t("pricing.seeAll")}
              </Link>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
