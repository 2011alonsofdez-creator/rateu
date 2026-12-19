"use client";

/* PORTADA.
 *
 * Letra normal y limpia (Plus Jakarta Sans), sin redondeos exagerados.
 * Cuenta lo que tiene Kairo de verdad: los cuatro modos y que en Forja y
 * MEGA varias IAs contestan la misma pregunta y Kairo fusiona sus
 * respuestas. Titular que vende lo que de
 * verdad diferencia a Kairo —que te dice de dónde saca cada dato— y una
 * respuesta de ejemplo con sus fuentes al lado. Nada de testimonios ni
 * cifras de usuarios inventadas: lo que convence aquí es poder probarlo
 * sin cuenta un poco más abajo. Solo salen las secciones de la V1. */

import Link from "next/link";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ElegirPlan } from "@/components/ElegirPlan";
import { Probar } from "@/components/Probar";
import { CREDITOS_PLAN } from "@/lib/planes";
import { Arrow, Check, Globo, Image as Imagen, Shield } from "@/components/Icons";
import { IconoNivel } from "@/components/IconoNivel";
import { useUi, type TKey } from "@/lib/i18n";

const letra = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const MODOS: { nivel: "fast" | "normal" | "forja" | "mega"; t: TKey; d: TKey; fusion: boolean }[] = [
  { nivel: "fast", t: "land.mFast", d: "land.mFastD", fusion: false },
  { nivel: "normal", t: "land.mNormal", d: "land.mNormalD", fusion: false },
  { nivel: "forja", t: "land.mForja", d: "land.mForjaD", fusion: true },
  { nivel: "mega", t: "land.mMega", d: "land.mMegaD", fusion: true },
];

const ADEMAS: { icon: typeof Check; t: TKey; d: TKey }[] = [
  { icon: Globo, t: "land.more1t", d: "land.more1d" },
  { icon: Shield, t: "land.more2t", d: "land.more2d" },
  { icon: Imagen, t: "land.more3t", d: "land.more3d" },
  { icon: Check, t: "land.more4t", d: "land.more4d" },
];

const MOTIVOS: { t: TKey; d: TKey }[] = [
  { t: "land.w1t", d: "land.w1d" },
  { t: "land.w2t", d: "land.w2d" },
  { t: "land.w3t", d: "land.w3d" },
];

const DENTRO: { t: TKey; ej: TKey; d: TKey }[] = [
  { t: "land.chatT", ej: "land.chatEx", d: "land.chatD" },
  { t: "land.estudioT", ej: "land.estudioEx", d: "land.estudioD" },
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

      <main className={letra.className}>
        {/* ---------------- Portada ---------------- */}
        <section className="px-4 pb-12 pt-12 sm:pt-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-lg bg-panel-hi px-3 py-1.5 text-[14px] font-semibold text-muted">
                {/* La bandera, dibujada: los emojis de banderas no salen en Windows. */}
                <span
                  aria-hidden
                  className="block h-3 w-[18px] rounded-[2px]"
                  style={{ background: "linear-gradient(#c60b1e 0 25%, #ffc400 25% 75%, #c60b1e 75%)" }}
                />
                {t("land.kicker")}
              </p>

              <h1 className="mt-5 text-[44px] font-bold leading-[1.05] tracking-tight sm:text-[66px]">
                {t("land.title")}
              </h1>

              <p className="mt-6 max-w-[34rem] text-[18px] leading-relaxed text-muted">
                {t("land.sub")}
              </p>

              {/* Lo de las tres IAs fusionadas, a la vista desde el primer
                  momento: es lo que diferencia a Kairo de usar una sola. */}
              <a
                href="#modos"
                className="mt-6 flex max-w-[34rem] items-start gap-3 rounded-xl border border-line bg-panel px-4 py-3 transition hover:border-line-hi"
              >
                <span className="mt-0.5 flex shrink-0 -space-x-1.5" aria-hidden>
                  {/* El logo de cada una, guardado en /public/logos: no depende
                      de ningún servicio de fuera para verse. */}
                  {["claude", "gemini", "chatgpt"].map((d) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={d}
                      src={`/logos/${d}.svg`}
                      alt=""
                      width={28}
                      height={28}
                      className="h-8 w-8 rounded-full border-2 border-panel bg-white object-contain p-[5px]"
                    />
                  ))}
                </span>
                <span className="text-[14.5px] leading-snug">
                  <span className="block font-bold text-fg">{t("land.fuseT")}</span>
                  <span className="block text-muted">{t("land.fuseD")}</span>
                </span>
              </a>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-acento px-7 py-3.5 text-[16px] font-bold text-on-accent transition hover:opacity-90"
                >
                  {t("land.cta")}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href="#probar"
                  className="inline-flex items-center justify-center rounded-xl border border-line-hi px-7 py-3.5 text-[16px] font-bold transition hover:bg-panel"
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
            <div className="rounded-2xl border border-line bg-panel p-6 text-[15px] leading-relaxed shadow-[var(--shadow)]">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-lg bg-panel-hi px-4 py-2.5 font-semibold">
                {t("land.exQ")}
              </p>
              <div className="mt-5 space-y-3 text-muted">
                <p className="text-fg">
                  {t("land.exA1a")} <strong className="font-bold">{t("land.exA1b")}</strong>{" "}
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

        {/* ---------------- Modos y fusión ---------------- */}
        <section id="modos" className="scroll-mt-20 border-t border-line px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-[32px] font-bold tracking-tight sm:text-[42px]">
                {t("land.modesTitle")}
              </h2>
              <p className="mt-4 text-[17px] leading-relaxed text-muted">{t("land.modesSub")}</p>
            </div>

            {/* Cómo funciona la fusión, dibujado */}
            <div className="mx-auto mt-12 flex max-w-4xl flex-col items-center gap-3 text-[14.5px] font-semibold md:flex-row md:justify-center">
              <span className="rounded-xl border border-line bg-panel px-4 py-2.5">{t("land.flowQ")}</span>
              <Arrow className="h-4 w-4 rotate-90 text-faint md:rotate-0" />
              <div className="flex gap-2">
                {[
                  ["Claude", "var(--acento)"],
                  ["Gemini", "var(--acento-2)"],
                  ["GPT", "var(--green)"],
                ].map(([m, c]) => (
                  <span
                    key={m}
                    className="rounded-lg px-3 py-2.5 font-bold"
                    style={{ color: c, background: `color-mix(in oklab, ${c} 14%, transparent)` }}
                  >
                    {m}
                  </span>
                ))}
              </div>
              <Arrow className="h-4 w-4 rotate-90 text-faint md:rotate-0" />
              <span className="rounded-xl border border-line bg-panel px-4 py-2.5">{t("land.flowFuse")}</span>
              <Arrow className="h-4 w-4 rotate-90 text-faint md:rotate-0" />
              <span className="rounded-xl bg-acento px-4 py-2.5 font-bold text-on-accent">{t("land.flowA")}</span>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {MODOS.map((m) => (
                <div
                  key={m.nivel}
                  className={`rounded-2xl border bg-panel p-6 ${m.fusion ? "border-acento/50" : "border-line"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`grid h-10 w-10 place-items-center rounded-xl bg-panel-hi ${m.nivel === "normal" ? "text-blue" : "text-acento"}`}>
                      <IconoNivel nivel={m.nivel} className="h-5 w-5" />
                    </span>
                    {m.fusion && (
                      <span className="rounded-md bg-[color-mix(in_oklab,var(--acento)_15%,transparent)] px-2 py-0.5 text-[12px] font-bold text-acento">
                        {t("land.fusionTag")}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-[19px] font-bold">{t(m.t)}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{t(m.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Por qué fiarse ---------------- */}
        <section className="border-y border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[34px] font-bold tracking-tight sm:text-[44px]">
              {t("land.whyTitle")}
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {MOTIVOS.map((m) => (
                <div key={m.t} className="rounded-2xl border border-line bg-panel p-7">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[color-mix(in_oklab,var(--green)_15%,transparent)] text-green">
                    <Check className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-[20px] font-bold">{t(m.t)}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{t(m.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Qué puedes hacer ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[34px] font-bold tracking-tight sm:text-[44px]">
              {t("land.insideTitle")}
            </h2>
            <div className="mt-12 grid gap-5 md:grid-cols-2">
              {DENTRO.map((s, i) => (
                <div
                  key={s.t}
                  // Si quedan impares, el último ocupa las dos columnas.
                  className={`rounded-2xl border border-line bg-panel p-7 ${DENTRO.length % 2 && i === DENTRO.length - 1 ? "md:col-span-2" : ""}`}
                >
                  <h3 className="text-[22px] font-bold">{t(s.t)}</h3>
                  <p className="mt-3 w-fit rounded-2xl bg-panel-hi px-4 py-2 text-[15px] font-semibold text-acento">
                    {t(s.ej)}
                  </p>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted">{t(s.d)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Y además ---------------- */}
        <section className="border-t border-line px-4 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-center text-[28px] font-bold tracking-tight sm:text-[34px]">
              {t("land.moreTitle")}
            </h2>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {ADEMAS.map((x) => {
                const Icono = x.icon;
                return (
                  <div key={x.t} className="flex gap-3">
                    <Icono className="mt-0.5 h-5 w-5 shrink-0 text-acento" />
                    <div>
                      <h3 className="text-[16px] font-bold">{t(x.t)}</h3>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-muted">{t(x.d)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------- Preguntas ---------------- */}
        <section className="border-t border-line px-4 py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center text-[34px] font-bold tracking-tight sm:text-[44px]">
              {t("land.faqTitle")}
            </h2>
            <dl className="mt-10 space-y-4">
              {DUDAS.map((d) => (
                <div key={d.p} className="rounded-2xl border border-line bg-panel px-6 py-5">
                  <dt className="text-[17.5px] font-bold">{t(d.p)}</dt>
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
            <h2 className="text-center text-[34px] font-bold tracking-tight sm:text-[44px]">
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
          <div className="mx-auto max-w-3xl rounded-2xl bg-acento px-6 py-14 text-center text-on-accent">
            <h2 className="text-[32px] font-bold tracking-tight sm:text-[42px]">{t("land.endTitle")}</h2>
            <p className="mx-auto mt-3 max-w-md text-[16.5px] font-semibold opacity-85">{t("land.endSub")}</p>
            <Link
              href="/chat"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-on-accent px-7 py-3.5 text-[16px] font-bold text-acento transition hover:opacity-90"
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
