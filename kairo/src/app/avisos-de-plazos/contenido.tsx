"use client";

import Link from "next/link";
import { useUi } from "@/lib/i18n";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Probar } from "@/components/Probar";

/* El texto, en los dos idiomas y aquí dentro, como las otras cinco
   páginas de intención: es de esta página y de ninguna otra.

   Sin cifras de producto escritas a mano. Lo que cuesta se dice por
   relación —lo mismo que leer un papel, y los avisos no cuestan
   créditos aparte, porque no llaman a ningún modelo— y se manda a
   /precios, que es donde vive el dato. */
const T = {
  es: {
    migas: "Avisos de plazos",
    h1: "Un plazo no avisa. Kairo sí.",
    lead:
      "Subes el papel una vez —una multa, una carta de Hacienda, una beca, el seguro— y Kairo se queda con la fecha. En la última semana te avisa hasta cuatro veces —al entrar en los siete días, al entrar en los tres, el día de antes y el día que vence— y cada aviso, una sola vez. Por Telegram si lo enlazas; si no, te deja el aviso en tu chat.",
    ctaPrincipal: "Subir un papel",
    ctaSecundario: "Ver qué cuesta",
    pruebaTitulo: "¿Dudas de un plazo? Pregúntalo aquí, sin cuenta.",
    pruebaPie:
      "Para que Kairo se quede con la fecha de tu papel hace falta una cuenta: hay que guardarlo. Para preguntarle por un plazo, no. Escribe aquí tu caso y te contesta.",
    sacaTitulo: "Cómo funciona, en tres pasos",
    saca: [
      {
        t: "1 · Subes el papel",
        d: "Una foto o el PDF, en Paperwork. Kairo lo lee y saca qué te reclaman, cuánto y para cuándo.",
      },
      {
        t: "2 · Se queda con la fecha",
        d: "La fecha límite queda guardada con el papel. No hay que apuntar nada en ningún calendario.",
      },
      {
        t: "3 · Te avisa en la última semana",
        d: "Hasta cuatro avisos, cada uno una sola vez: uno cuando quedan siete días o menos, otro cuando quedan tres o menos, otro el día de antes y otro el día que vence. Son tramos, no días exactos: si subes el papel a cinco días, el primero te llega ese día y no hay otro hasta que queden tres.",
      },
      {
        t: "Y llega donde lo vas a ver",
        d: "Por Telegram si has enlazado el bot, que es lo mejor porque suena en el móvil. Si no lo has enlazado, aparece como una conversación nueva en tu chat.",
      },
    ],
    fechaTitulo: "La fecha sale de tu papel, no de una tabla",
    fechaCuerpo: [
      "Es la misma regla que en el resto de Kairo y aquí importa más que en ningún sitio: el plazo bueno es el que viene escrito en tu notificación. Las guías de internet no se ponen de acuerdo ni en si los veinte días de una multa son naturales o hábiles, y equivocarse en esto le cuesta dinero a quien nos cree.",
      "Por eso Kairo no calcula tu plazo a partir de lo que suele pasar: lo lee de tu documento. Y si el papel no trae fecha, te lo dice en vez de inventársela.",
      "El aviso empieza por lo único que importa en la pantalla de bloqueo del móvil: cuánto queda. Después, qué es. Y al final, qué pasa si no haces nada, que es lo que hace que lo abras.",
    ],
    noTitulo: "Lo que no hace, dicho antes de que lo descubras",
    no: [
      "No te promete una hora del día. Te avisa el día que toca; a qué hora depende del reloj que lo dispara, y preferimos no prometer lo que no controlamos.",
      "No presenta nada por ti ni paga nada. Te dice qué hay que hacer y para cuándo; hacerlo sigue siendo tuyo.",
      "No vigila papeles que no le has dado. Solo sabe de los que has subido.",
      "No avisa con un mes de antelación. La vigilancia empieza cuando quedan siete días: antes de eso la fecha está guardada, pero no suena. Y si subes un papel con el plazo ya pasado, no hay aviso que mandar: te lo dice al leerlo.",
      "No insiste. Como mucho cuatro avisos y para: si no quieres que te persigan, esto no te persigue.",
      "Y no es un abogado. Si el caso es serio, te lo dirá y te mandará a uno.",
    ],
    costeTitulo: "Qué cuesta",
    costeCuerpo:
      "Leer el papel cuesta lo mismo que un mensaje normal. Los avisos no cuestan créditos aparte: no hay ninguna IA pensando cada mañana, solo una fecha guardada y un mensaje. Lo que gasta cada cosa está en la página de precios.",
    cierreTitulo: "El plazo que más caro sale es el que nadie recordó",
    cierreCuerpo:
      "Una multa pierde el descuento del cincuenta por ciento. Una beca cierra. La ITV caduca. Ninguna de esas tres cosas avisa, y las tres salen más caras por un despiste que por una decisión.",
    cierreCta: "Subir mi primer papel",
  },
  en: {
    migas: "Deadline alerts",
    h1: "A deadline won't remind you. Kairo will.",
    lead:
      "Upload the document once — a fine, a tax letter, a grant, your insurance — and Kairo keeps the date. In the last week it warns you up to four times — when seven days are left, when three are left, the day before, and the day it expires — each one only once. By Telegram if you link it; otherwise it leaves the alert in your chat.",
    ctaPrincipal: "Upload a document",
    ctaSecundario: "See what it costs",
    pruebaTitulo: "Not sure about a deadline? Ask here, no account.",
    pruebaPie:
      "For Kairo to keep your document's date you do need an account: it has to be stored. To ask about a deadline, you don't. Type your case here and it answers.",
    sacaTitulo: "How it works, in three steps",
    saca: [
      {
        t: "1 · You upload the document",
        d: "A photo or the PDF, in Paperwork. Kairo reads it and pulls out what they want, how much, and by when.",
      },
      {
        t: "2 · It keeps the date",
        d: "The deadline is stored with the document. Nothing to write down in any calendar.",
      },
      {
        t: "3 · It warns you in the last week",
        d: "Up to four alerts, each sent once: one when seven days or fewer are left, another when three or fewer are left, another the day before, and one on the day it expires. They are bands, not exact days: upload the document with five days left and the first one reaches you that day, with no other until three are left.",
      },
      {
        t: "And it arrives where you'll see it",
        d: "By Telegram if you've linked the bot, which is best because your phone buzzes. If you haven't, it shows up as a new conversation in your chat.",
      },
    ],
    fechaTitulo: "The date comes from your document, not from a table",
    fechaCuerpo: [
      "It's the same rule as everywhere else in Kairo, and here it matters more than anywhere: the deadline that counts is the one written on your notice. Online guides don't even agree on whether the twenty days on a Spanish fine are calendar days or working days, and getting this wrong costs money to whoever believed us.",
      "So Kairo doesn't work out your deadline from what usually happens: it reads it off your document. And if the document has no date, it tells you instead of making one up.",
      "The alert leads with the only thing that matters on a phone's lock screen: how long is left. Then what it is. And last, what happens if you do nothing — which is what makes you open it.",
    ],
    noTitulo: "What it doesn't do, said before you find out",
    no: [
      "It doesn't promise a time of day. It warns you on the right day; what time depends on the clock that triggers it, and we'd rather not promise what we don't control.",
      "It doesn't file anything for you and it doesn't pay anything. It tells you what needs doing and by when; doing it is still yours.",
      "It doesn't watch documents you haven't given it. It only knows about the ones you've uploaded.",
      "It doesn't warn you a month ahead. Watching starts when seven days are left: before that the date is stored, but nothing rings. And if you upload a document whose deadline has already passed, there is no alert to send: it tells you as it reads it.",
      "It doesn't nag. Four alerts at most and it stops.",
      "And it isn't a lawyer. If the case is serious, it will say so and point you to one.",
    ],
    costeTitulo: "What it costs",
    costeCuerpo:
      "Reading the document costs the same as a normal message. The alerts don't cost extra credits: there's no AI thinking every morning, just a stored date and a message. What each thing spends is on the pricing page.",
    cierreTitulo: "The most expensive deadline is the one nobody remembered",
    cierreCuerpo:
      "A fine loses its fifty per cent discount. A grant closes. An inspection expires. None of those three remind you, and all three cost more through forgetting than through deciding.",
    cierreCta: "Upload my first document",
  },
} as const;

export function AvisosContenido() {
  const { lang } = useUi();
  const c = T[lang];

  return (
    <>
      <SiteHeader />
      <main className="px-4 py-16">
        <div className="mx-auto max-w-3xl">
          <p className="text-[12.5px] text-faint">
            <Link href="/" className="transition hover:text-fg">
              Kairo
            </Link>
            {" · "}
            {c.migas}
          </p>

          <h1 className="mt-4 text-[34px] font-bold leading-tight tracking-tight sm:text-[44px]">
            {c.h1}
          </h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{c.lead}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/paperwork"
              className="brand-grad inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-[15px] font-semibold text-on-accent transition hover:opacity-90 sm:w-auto"
            >
              {c.ctaPrincipal}
            </Link>
            <Link
              href="/precios"
              className="inline-flex w-full items-center justify-center rounded-xl border border-line-hi px-6 py-3 text-[15px] font-medium transition hover:bg-panel sm:w-auto"
            >
              {c.ctaSecundario}
            </Link>
          </div>

          {/* La caja de probar: preguntar no necesita cuenta. */}
          <div className="mt-14">
            <p className="text-[15px] font-semibold">{c.pruebaTitulo}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{c.pruebaPie}</p>
            <div className="mt-6">
              <Probar />
            </div>
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.sacaTitulo}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {c.saca.map((item) => (
              <div key={item.t} className="rounded-2xl border border-line bg-panel p-5">
                <p className="text-[15px] font-semibold">{item.t}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{item.d}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.fechaTitulo}</h2>
          <div className="mt-5 space-y-4">
            {c.fechaCuerpo.map((p) => (
              <p key={p} className="text-[15px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.noTitulo}</h2>
          <ul className="mt-5 space-y-3">
            {c.no.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] leading-relaxed text-muted">
                <span aria-hidden className="text-faint">
                  —
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.costeTitulo}</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-muted">{c.costeCuerpo}</p>

          <div className="mt-16 rounded-2xl border border-line bg-panel p-6">
            <p className="text-[17px] font-semibold">{c.cierreTitulo}</p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{c.cierreCuerpo}</p>
            <Link
              href="/paperwork"
              className="brand-grad mt-6 inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-[14px] font-semibold text-on-accent transition hover:opacity-90"
            >
              {c.cierreCta}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
