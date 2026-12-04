"use client";

/* PORTADA.
 *
 * Letra redonda (Nunito) en toda la página, titular que vende lo que de
 * verdad diferencia a Kairo —que te dice de dónde saca cada dato— y una
 * respuesta de ejemplo con sus fuentes al lado. Nada de testimonios ni
 * cifras de usuarios inventadas: lo que convence aquí es poder probarlo
 * sin cuenta un poco más abajo. Solo salen las secciones de la V1. */

import Link from "next/link";
import { Nunito } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ElegirPlan } from "@/components/ElegirPlan";
import { Probar } from "@/components/Probar";
import { CREDITOS_PLAN } from "@/lib/planes";
import { Arrow, Check } from "@/components/Icons";
import { useUi, type TKey } from "@/lib/i18n";

const redonda = Nunito({ subsets: ["latin"], weight: ["400", "600", "700", "800", "900"] });

const MOTIVOS: { t: TKey; d: TKey }[] = [
  { t: "land.w1t", d: "land.w1d" },
  { t: "land.w2t", d: "land.w2d" },
  { t: "land.w3t", d: "land.w3d" },
];

const DENTRO: { t: TKey; ej: TKey; d: TKey }[] = [
  { t: "land.chatT", ej: "land.chatEx", d: "land.chatD" },
  { t: "land.paperworkT", ej: "land.paperworkEx", d: "land.paperworkD" },
  { t: "land.gistT", ej: "land.gistEx", d: "land.gistD" },
  { t: "land.codeT", ej: "land.codeEx", d: "land.codeD" },
];

const DUDAS: { p: TKey; r: TKey }[] = [
  { p: "land.q1", r: "land.a1" },
  { p: "land.q2", r: "land.a2" },
  { p: "land.q3", r: "land.a3" },
];

export default function Landing() {
  const { t } = useUi();
  const n = String(CREDITOS_PLAN.free);

  return (
    <>
      <SiteHeader />

      <main className={redonda.className}>
        {/* ---------------- Portada ---------------- */}
        <section className="px-4 pb-12 pt-12 sm:pt-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="inline-block rounded-full bg-panel-hi px-4 py-1.5 text-[14px] font-semibold text-muted">
                {t("land.kicker")}
              </p>

              <h1 className="mt-5 text-[44px] font-black leading-[1.05] tracking-tight sm:text-[66px]">
                {t("land.title")}
              </h1>

              <p className="mt-6 max-w-[34rem] text-[18px] leading-relaxed text-muted">
                {t("land.sub")}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-acento px-7 py-3.5 text-[16px] font-extrabold text-on-accent transition hover:opacity-90"
                >
                  {t("land.cta")}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href="#probar"
                  className="inline-flex items-center justify-center rounded-full border-2 border-line-hi px-7 py-3.5 text-[16px] font-bold transition hover:bg-panel"
                >
                  {t("land.cta2")}
                </Link>
              </div>

              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[14.5px] font-semibold text-muted">
                {(["land.ok1", "land.ok2", "land.ok3"] as TKey[]).map((k) => (
                  <li key={k} className="flex items-center gap-1.5">
                    <Check className="h-4 w-4 text-green" />
                    {t(k)}
                  </li>
                ))}
              </ul>
            </div>

            {/* Una respuesta como sale en el chat. Los datos de la multa son
                los de la DGT: 20 días naturales, y 50 % de descuento si se
                paga en ese plazo, renunciando a recurrir. */}
            <div className="rounded-3xl border border-line bg-panel p-6 text-[15px] leading-relaxed shadow-[var(--shadow)]">
              <p className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-panel-hi px-4 py-2.5 font-semibold">
                {t("land.exQ")}
              </p>
              <div className="mt-5 space-y-3 text-muted">
                <p className="text-fg">
                  {t("land.exA1a")} <strong className="font-extrabold">{t("land.exA1b")}</strong>{" "}
                  {t("land.exA1c")}
                </p>
                <p>{t("land.exA2")}</p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4 text-[13px]">
                <span className="mr-1 font-bold text-faint">{t("land.sources")}</span>
                <span className="rounded-full bg-[color-mix(in_oklab,var(--green)_15%,transparent)] px-3 py-1 font-bold text-green">
                  dgt.es
                </span>
                <span className="rounded-full bg-panel-hi px-3 py-1 font-bold text-muted">boe.es</span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Pruébalo ---------------- */}
        <section id="probar" className="scroll-mt-20 px-4 pb-20">
          <Probar />
        </section>

        {/* ---------------- Por qué fiarse ---------------- */}
        <section className="border-y border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[34px] font-black tracking-tight sm:text-[44px]">
              {t("land.whyTitle")}
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {MOTIVOS.map((m) => (
                <div key={m.t} className="rounded-3xl border border-line bg-panel p-7">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[color-mix(in_oklab,var(--green)_15%,transparent)] text-green">
                    <Check className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[20px] font-extrabold">{t(m.t)}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{t(m.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Qué puedes hacer ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[34px] font-black tracking-tight sm:text-[44px]">
              {t("land.insideTitle")}
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {DENTRO.map((s) => (
                <div key={s.t} className="rounded-3xl border border-line bg-panel p-7">
                  <h3 className="text-[22px] font-black">{t(s.t)}</h3>
                  <p className="mt-3 w-fit rounded-2xl bg-panel-hi px-4 py-2 text-[15px] font-semibold text-acento">
                    {t(s.ej)}
                  </p>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{t(s.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Preguntas ---------------- */}
        <section className="border-t border-line px-4 py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center text-[34px] font-black tracking-tight sm:text-[44px]">
              {t("land.faqTitle")}
            </h2>
            <dl className="mt-10 space-y-4">
              {DUDAS.map((d) => (
                <div key={d.p} className="rounded-3xl border border-line bg-panel px-6 py-5">
                  <dt className="text-[17.5px] font-extrabold">{t(d.p)}</dt>
                  <dd className="mt-2 text-[15.5px] leading-relaxed text-muted">
                    {t(d.r).replace("{n}", n)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------------- Precios ---------------- */}
        <section className="border-t border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center text-[34px] font-black tracking-tight sm:text-[44px]">
              {t("land.pricingTitle")}
            </h2>
            <p className="mt-4 text-center text-[16px] text-muted">{t("pricing.sub")}</p>
            <div className="mt-10">
              <ElegirPlan />
            </div>
            <p className="mt-10 text-center">
              <Link
                href="/precios"
                className="text-[15px] font-bold text-muted underline-offset-4 hover:text-fg hover:underline"
              >
                {t("pricing.seeAll")}
              </Link>
            </p>
          </div>
        </section>

        {/* ---------------- Último empujón ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-acento px-6 py-14 text-center text-on-accent">
            <h2 className="text-[32px] font-black tracking-tight sm:text-[42px]">{t("land.endTitle")}</h2>
            <p className="mx-auto mt-3 max-w-md text-[16.5px] font-semibold opacity-85">{t("land.endSub")}</p>
            <Link
              href="/chat"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-on-accent px-7 py-3.5 text-[16px] font-extrabold text-acento transition hover:opacity-90"
            >
              {t("land.cta")}
              <Arrow className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
