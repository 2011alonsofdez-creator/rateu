"use client";

/* PORTADA NUEVA, A PRUEBA.
 *
 * La de ahora tiene la pinta de todas las webs de IA hechas con prisa:
 * pastilla centrada arriba, titular con degradado, resplandor de fondo y
 * dos rejillas de tarjetas con un icono en un cuadradito. Y el titular
 * vendía un agente («la IA que trabaja cuando tú no») cuando Kairo es un
 * asistente: le preguntas y te contesta bien.
 *
 * Esta va alineada a la izquierda, enseña una respuesta de verdad con
 * sus fuentes en vez de prometerla, y cuenta las secciones como una
 * lista y no como seis cajas iguales. Vive aquí hasta que Alonso diga
 * que sí; entonces sustituye a src/app/page.tsx y los textos pasan a
 * i18n. */

import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ElegirPlan } from "@/components/ElegirPlan";
import { Probar } from "@/components/Probar";
import { CREDITOS_PLAN } from "@/lib/planes";
import { Arrow } from "@/components/Icons";

const PRINCIPIOS = [
  {
    n: "01",
    t: "Busca cuando hace falta, y solo entonces",
    d: "Si preguntas cuánto es el 15 % de 240, te lo dice al momento. Si preguntas por una ley, un precio o alguien famoso, lo mira antes de contestar.",
  },
  {
    n: "02",
    t: "Cada dato, con su fuente al lado",
    d: "Prefiere webs oficiales y medios serios, y te pone de dónde sale cada cifra para que lo compruebes tú si quieres.",
  },
  {
    n: "03",
    t: "No te da la razón por darla",
    d: "Si la pregunta parte de algo falso, te lo dice. Y si le corriges, lo vuelve a mirar en vez de pedirte perdón y cambiar de opinión.",
  },
];

const SECCIONES = [
  {
    nombre: "Chat",
    d: "Pregúntale lo que sea. Rápido para lo sencillo; Forja para pensarlo más; MEGA junta tres modelos y te da una sola respuesta.",
  },
  {
    nombre: "Paperwork",
    d: "Le subes una multa, una beca o un contrato y te explica qué es, qué tienes que hacer y hasta cuándo. Y te avisa antes de que venza.",
  },
  {
    nombre: "Gist",
    d: "Pegas un vídeo o un enlace y te sale el resumen por partes, con los minutos para ir a lo que te interesa.",
  },
  {
    nombre: "Code",
    d: "Le dices qué herramienta necesitas y te la escribe: un archivo que se abre con doble clic, sin instalar nada.",
  },
];

export default function PortadaPrueba() {
  return (
    <>
      <SiteHeader />

      <main>
        {/* ---------------- Portada ---------------- */}
        <section className="px-4 pb-16 pt-14 sm:pt-20">
          <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <p className="font-mono text-[12.5px] uppercase tracking-[0.14em] text-faint">
                Claude · Gemini · GPT — un solo asistente
              </p>

              <h1 className="mt-5 text-[40px] font-bold leading-[1.05] tracking-tight sm:text-[58px]">
                Pregunta lo que sea.
                <br />
                Kairo lo <span className="text-acento">comprueba</span> antes de contestarte.
              </h1>

              <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-muted">
                Un asistente que busca en fuentes fiables cuando hace falta, te dice de dónde
                sale cada dato y te contesta claro. Lo sencillo, al momento.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/chat"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-acento px-6 py-3 text-[15px] font-semibold text-on-accent transition hover:opacity-90"
                >
                  Empezar gratis
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  href="#probar"
                  className="inline-flex items-center justify-center rounded-lg border border-line-hi px-6 py-3 text-[15px] font-medium transition hover:bg-panel"
                >
                  Probarlo sin cuenta
                </Link>
              </div>

              <p className="mt-4 text-[13px] text-faint">
                Sin tarjeta. {CREDITOS_PLAN.free} créditos gratis cada día.
              </p>
            </div>

            {/* Una respuesta de ejemplo, como sale en el chat. */}
            <figure className="rounded-xl border border-line bg-panel text-[14px] shadow-[var(--shadow)]">
              <div className="border-b border-line px-5 py-4">
                <p className="text-[12px] text-faint">Tú</p>
                <p className="mt-1 font-medium">¿Puedo recurrir una multa de 200 € por exceso de velocidad?</p>
              </div>
              <div className="space-y-3 px-5 py-4 leading-relaxed text-muted">
                <p className="text-[12px] text-faint">Kairo</p>
                <p className="text-fg">
                  Sí. Tienes <strong>20 días naturales</strong> desde que te la notifican para
                  presentar alegaciones <span className="font-mono text-[12px] text-faint">dgt.es</span>
                </p>
                <p>
                  Ojo: si pagas en esos 20 días te descuentan la mitad (100 €), pero entonces
                  renuncias a recurrir <span className="font-mono text-[12px] text-faint">dgt.es</span>
                </p>
                <p>Lo que más se suele mirar: que el radar tuviera la verificación al día y que la foto identifique bien el coche.</p>
              </div>
              <figcaption className="flex flex-wrap gap-2 border-t border-line px-5 py-3">
                <span className="rounded-md border border-line px-2 py-0.5 font-mono text-[11.5px] text-green">
                  oficial · dgt.es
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
              Cómo contesta
            </h2>
            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {PRINCIPIOS.map((p) => (
                <div key={p.n} className="border-t border-line-hi pt-5">
                  <span className="font-mono text-[13px] text-acento">{p.n}</span>
                  <h3 className="mt-3 text-[17px] font-semibold">{p.t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Qué tiene ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="text-[30px] font-bold tracking-tight sm:text-[36px]">Qué tiene dentro</h2>
              <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-muted">
                Cuatro cosas, hechas bien. Kairo elige por ti el modelo que mejor va para cada
                pregunta.
              </p>
            </div>
            <ul className="divide-y divide-line border-y border-line">
              {SECCIONES.map((s) => (
                <li key={s.nombre} className="grid gap-2 py-6 sm:grid-cols-[140px_1fr] sm:gap-6">
                  <span className="text-[17px] font-semibold">{s.nombre}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{s.d}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------------- Precios ---------------- */}
        <section className="border-t border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-[30px] font-bold tracking-tight sm:text-[36px]">Precios</h2>
            <p className="mt-4 text-[16px] text-muted">
              Pagas por lo que gastas, y ves cuánto cuesta antes de pulsar.
            </p>
            <div className="mt-12">
              <ElegirPlan />
            </div>
            <p className="mt-10">
              <Link href="/precios" className="text-[14px] font-medium text-muted underline-offset-4 hover:text-fg hover:underline">
                Ver qué incluye cada plan →
              </Link>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
