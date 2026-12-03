"use client";

/* PORTADA, SEGUNDO INTENTO.
 *
 * La primera versión nueva seguía oliendo a plantilla de IA: etiqueta en
 * mayúsculas con letra de máquina, «01 02 03» en tres columnas iguales,
 * frases cortas de eslogan. Esta intenta parecer hecha a mano: titular
 * con letra de libro, una nota escrita a boli señalando de dónde saca
 * el dato, textos contados como se lo contarías a alguien y preguntas
 * frecuentes con respuestas honestas («¿se equivoca? a veces sí»). */

import Link from "next/link";
import { Caveat, Instrument_Serif } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { ElegirPlan } from "@/components/ElegirPlan";
import { Probar } from "@/components/Probar";
import { CREDITOS_PLAN } from "@/lib/planes";

const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
const boli = Caveat({ subsets: ["latin"], weight: ["500", "600"] });

const DENTRO = [
  {
    nombre: "El chat",
    ejemplo: "«¿Qué diferencia hay entre una beca y una ayuda?»",
    d: "Para todo lo demás. Si la pregunta es difícil, en modo Forja se lo piensa más, y en MEGA se la hace a tres modelos y junta lo mejor.",
  },
  {
    nombre: "Paperwork",
    ejemplo: "«Me ha llegado esta carta de Hacienda, ¿qué hago?»",
    d: "Le haces una foto al papel y te explica qué es, qué tienes que hacer y el plazo. Unos días antes de que se acabe, te lo recuerda.",
  },
  {
    nombre: "Gist",
    ejemplo: "«Resúmeme este vídeo de 40 minutos»",
    d: "Pegas el enlace y te lo cuenta por partes, con el minuto de cada cosa por si quieres ir directo.",
  },
  {
    nombre: "Code",
    ejemplo: "«Hazme algo para repartir los gastos del piso»",
    d: "Te escribe la herramienta y te la da en un archivo que abres con doble clic. No hay que instalar nada.",
  },
];

const DUDAS = [
  {
    p: "¿Es gratis?",
    r: `Puedes usarlo gratis: tienes ${CREDITOS_PLAN.free} créditos cada día, que para preguntas normales da de sobra. Si lo usas mucho, hay planes de pago.`,
  },
  {
    p: "¿Qué IA usa por dentro?",
    r: "Claude, Gemini y GPT. No tienes que elegir: Kairo mira qué le estás pidiendo y usa el que mejor va.",
  },
  {
    p: "¿Se equivoca alguna vez?",
    r: "Sí, como cualquier IA. Por eso te pone de dónde ha sacado cada dato: si algo es importante (dinero, plazos, salud), entra en la fuente y compruébalo.",
  },
];

export default function PortadaPrueba() {
  return (
    <>
      <SiteHeader />

      <main>
        {/* ---------------- Portada ---------------- */}
        <section className="px-4 pb-10 pt-12 sm:pt-20">
          <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
            <div>
              <p className="text-[14px] text-muted">
                Funciona con Claude, Gemini y GPT a la vez
              </p>

              <h1
                className={`${serif.className} mt-4 text-[46px] leading-[1.02] sm:text-[72px]`}
              >
                El asistente que te dice{" "}
                <em className="text-acento">de dónde</em> saca lo que te cuenta.
              </h1>

              <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-muted">
                Cuando le preguntas algo que cambia con el tiempo, como una ley, un precio o
                quién ganó ayer, lo busca antes de contestarte y te pone la web al lado. Si
                le preguntas cuánto es 15 × 4, no se pone a buscar nada.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link
                  href="/chat"
                  className="rounded-full bg-fg px-6 py-3 text-[15px] font-semibold text-bg transition hover:opacity-85"
                >
                  Empezar, es gratis
                </Link>
                <Link
                  href="#probar"
                  className="text-[15px] font-medium text-muted underline decoration-line-hi underline-offset-[6px] transition hover:text-fg"
                >
                  o pruébalo aquí abajo sin cuenta
                </Link>
              </div>
            </div>

            {/* Una respuesta como sale en el chat, con una nota a boli. */}
            <div className="lg:mt-10">
              <div className="relative">
              <div className="-rotate-[0.6deg] rounded-2xl border border-line bg-panel p-5 text-[14.5px] leading-relaxed shadow-[var(--shadow)]">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-panel-hi px-4 py-2.5">
                  ¿Puedo recurrir una multa de 200 € por exceso de velocidad?
                </p>
                <div className="mt-4 space-y-3 text-muted">
                  <p className="text-fg">
                    Sí. Tienes <strong>20 días naturales</strong> desde que te la notifican para
                    presentar alegaciones.
                  </p>
                  <p>
                    Si pagas dentro de esos 20 días te descuentan la mitad (te quedaría en 100 €),
                    pero entonces ya no puedes recurrir.
                  </p>
                </div>
                <p className="mt-4 flex flex-wrap gap-2 text-[12.5px]">
                  <span className="rounded-full border border-green/40 px-2.5 py-0.5 text-green">
                    dgt.es
                  </span>
                  <span className="rounded-full border border-line px-2.5 py-0.5 text-faint">
                    boe.es
                  </span>
                </p>
              </div>

              {/* La nota a boli */}
              <div
                className={`${boli.className} pointer-events-none absolute -bottom-[3.25rem] left-3 flex items-start gap-1 text-[24px] leading-none text-acento`}
              >
                <svg viewBox="0 0 60 50" className="-mt-5 h-11 w-12" fill="none" aria-hidden>
                  <path
                    d="M54 46 C 40 40, 20 34, 10 8"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3 15 L10 6 L17 13"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="mt-4 rotate-[-3deg]">de aquí lo saca</span>
              </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- Pruébalo ---------------- */}
        <section id="probar" className="scroll-mt-20 px-4 pb-24 pt-16">
          <Probar />
        </section>

        {/* ---------------- Lo que intentamos ---------------- */}
        <section className="border-y border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className={`${serif.className} text-[40px] leading-tight sm:text-[48px]`}>
              Lo que hemos intentado que haga bien
            </h2>
            <div className="mt-8 space-y-6 text-[16.5px] leading-relaxed text-muted">
              <p>
                <strong className="text-fg">Que no se invente las cosas.</strong> Si le
                preguntas por una persona, una norma o algo que ha pasado hace poco, primero
                busca. Y se fía antes del BOE o de la DGT que de un foro.
              </p>
              <p>
                <strong className="text-fg">Que no te dé la razón porque sí.</strong> Si le
                dices que España tiene 60 provincias, te va a decir que son 50. Y si le corriges
                tú, lo vuelve a mirar antes de cambiar de idea.
              </p>
              <p>
                <strong className="text-fg">Que vaya al grano.</strong> Primero la respuesta,
                después lo demás. Sin párrafos de relleno para parecer más listo.
              </p>
            </div>
          </div>
        </section>

        {/* ---------------- Qué hay dentro ---------------- */}
        <section className="px-4 py-20">
          <div className="mx-auto max-w-6xl">
            <h2 className={`${serif.className} text-[40px] leading-tight sm:text-[48px]`}>
              Qué hay dentro
            </h2>
            <div className="mt-10 grid gap-x-14 gap-y-12 md:grid-cols-2">
              {DENTRO.map((s) => (
                <div key={s.nombre}>
                  <h3 className="text-[19px] font-semibold">{s.nombre}</h3>
                  <p className={`${serif.className} mt-2 text-[21px] italic text-acento`}>
                    {s.ejemplo}
                  </p>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-muted">{s.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Dudas ---------------- */}
        <section className="border-t border-line px-4 py-20">
          <div className="mx-auto max-w-2xl">
            <h2 className={`${serif.className} text-[40px] leading-tight sm:text-[48px]`}>
              Dudas normales
            </h2>
            <dl className="mt-8 divide-y divide-line">
              {DUDAS.map((d) => (
                <div key={d.p} className="py-5">
                  <dt className="text-[16.5px] font-semibold">{d.p}</dt>
                  <dd className="mt-2 text-[15.5px] leading-relaxed text-muted">{d.r}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------------- Precios ---------------- */}
        <section className="border-t border-line bg-bg-soft px-4 py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className={`${serif.className} text-center text-[40px] leading-tight sm:text-[48px]`}>
              Cuánto cuesta
            </h2>
            <div className="mt-10">
              <ElegirPlan />
            </div>
            <p className="mt-10 text-center">
              <Link
                href="/precios"
                className="text-[14px] font-medium text-muted underline underline-offset-4 hover:text-fg"
              >
                Ver qué incluye cada plan
              </Link>
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
