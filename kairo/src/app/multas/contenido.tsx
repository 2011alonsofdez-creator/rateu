"use client";

import Link from "next/link";
import { useUi } from "@/lib/i18n";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Probar } from "@/components/Probar";

/* LA CAJA DE PROBAR, TAMBIÉN AQUÍ. AÑADIDA EL 18-11.
 *
 * Lo encontró el informe de mercado del 17-11, leyendo el código: esta
 * página está en el `sitemap.xml` para que alguien llegue buscando su
 * problema, y su botón principal lleva a `/paperwork`, que está detrás de
 * la cuenta. O sea que el visitante que viene de una búsqueda —el único
 * que esta página existe para atender— se encontraba una puerta cerrada.
 *
 * Y la caja que contesta SIN cuenta existía, funciona —el guardián la
 * comprueba verde cada mañana con `probar-portada`— y se pintaba en un
 * solo sitio: la portada, que es justo donde no aterriza quien busca
 * "recurrir una multa".
 *
 * `<Probar />` no lleva ni una propiedad, así que esto es un `import` y
 * una etiqueta. Subir el papel sigue necesitando cuenta, y eso se dice:
 * lo que no necesita cuenta es preguntar. */

/* El texto, en los dos idiomas, como lo hace /precios con su FAQ: aquí
   dentro y no en lib/i18n.tsx, porque es de esta página y de ninguna
   otra. Si mañana hay seis páginas de intención, cada una trae el suyo.

   Lo que NO lleva: el precio en créditos. El código cobra lo mismo que
   un mensaje normal (`CREDITOS.normal` en lib/ia/config.ts), pero una
   cifra escrita a mano en una página estática envejece el día que el
   dueño la cambie y nadie se entera. Así que se dice la relación —lo
   mismo que un mensaje normal, sin tarifa aparte— y se manda a
   /precios, que es donde vive el dato. */
const T = {
  es: {
    migas: "Multas",
    h1: "Te ha llegado una multa. Kairo te dice qué dice.",
    lead:
      "Le haces una foto o subes el PDF y te lo cuenta en castellano normal: qué te reclaman, cuánto, para cuándo y qué pasa si no haces nada. Sin tener que descifrar el reverso del papel.",
    ctaPrincipal: "Subir mi multa",
    ctaSecundario: "Ver qué cuesta",
    pruebaTitulo: "O pruébalo ahora mismo, sin cuenta.",
    pruebaPie: "Para que Kairo lea la foto de tu multa sí hace falta una cuenta. Para preguntarle, no: escribe aquí lo que quieras saber y te contesta. Las dudas de multas son de las que mejor lleva.",
    sacaTitulo: "Qué saca Kairo de tu multa",
    saca: [
      {
        t: "Quién te la manda",
        d: "DGT, el ayuntamiento de tu ciudad, una empresa de aparcamiento: no es lo mismo y cambia a dónde hay que ir.",
      },
      {
        t: "Qué dicen que hiciste",
        d: "La infracción, traducida. En el papel suele venir como un artículo y un código.",
      },
      {
        t: "Cuánto, y cuánto con descuento",
        d: "El importe y, si tu documento lo trae, el reducido por pronto pago, que casi siempre implica renunciar a recurrir.",
      },
      {
        t: "Para cuándo",
        d: "La fecha límite tal y como figura en tu notificación, no una de memoria. Es lo más importante del papel y lo que peor se ve.",
      },
      {
        t: "Qué pasa si no haces nada",
        d: "Lo que el propio documento anuncia: recargo, apremio, vía ejecutiva. Suele estar en letra pequeña al final.",
      },
      {
        t: "Qué puedes hacer ahora",
        d: "Los pasos concretos, en orden, y qué datos te van a pedir en cada uno.",
      },
    ],
    fechaTitulo: "De dónde sale la fecha, y por qué importa",
    fechaCuerpo: [
      "Kairo lee el plazo de tu documento. No te lo recita de memoria, y eso es a propósito.",
      "Las guías que hay por internet ni siquiera coinciden entre ellas: unas dicen que para recurrir una multa de tráfico hay 20 días naturales y otras que son 20 hábiles. La diferencia son días de verdad y puede dejarte fuera de plazo.",
      "Así que el único plazo que vale es el que viene escrito en tu notificación, y quien lo confirma es el organismo que la ha mandado. Kairo te señala dónde está en el papel, te calcula los días que quedan desde hoy y te dice que lo compruebes ahí. Si tu documento no lo trae legible, te lo dice en vez de rellenar el hueco.",
    ],
    noTitulo: "Lo que no hace",
    no: [
      "No es un abogado y no da consejo legal personalizado. Te explica tu papel y te dice cuándo merece la pena que lo vea alguien.",
      "No presenta el recurso por ti ni entra en ninguna sede electrónica. Te prepara el texto; enviarlo lo haces tú.",
      "No paga nada ni toca tu banco.",
      "No se inventa lo que no se lee. Si la foto sale borrosa o el papel viene cortado, lo dice.",
    ],
    costeTitulo: "Lo que cuesta",
    costeCuerpo:
      "Leer un papel con Paperwork cuesta lo mismo que mandarle un mensaje normal a Kairo: no tiene tarifa aparte. El plan gratuito trae créditos cada día, así que para una multa suelta no hace falta pagar nada. Lo que cuesta cada cosa está en la página de precios.",
    costeComparacion:
      "Y para que tengas con qué compararlo, los tres caminos que hay (precios de diciembre de 2026, que cambian): con un gestor o un jurista, recurrir se mueve entre unos 20 € y unos 100 € según lo enredado que esté el expediente, y hay portales que publican tarifas de 23 a 45 € por recurso y suscripciones anuales desde 55 €. Hay también servicios que generan el escrito con IA por unos pocos euros, el análisis gratis y el PDF aparte. Y está esto, que no cobra por recurso: leer el papel cuesta lo mismo que una pregunta normal.",
    costeOjo:
      "Pero el precio no es lo único que conviene mirar, y esto es de leer dos veces. En julio de 2026 el Tribunal Superior de Xustiza de Galicia multó con 1.800 € a un abogado por presentar un recurso con 24 citas de sentencias falsas generadas por una IA, y no ha sido el único caso del año. Lo que los tribunales dejaron dicho es lo importante: usar una IA no está prohibido, la responsabilidad es de quien firma el escrito. Kairo lleva escrito en sus instrucciones que no se inventa jamás leyes, artículos ni citas textuales, y que cuando no sabe algo lo dice en vez de rellenarlo. Aun así, el escrito lo presentas tú: léelo antes de mandarlo y comprueba que cada norma que cite existe.",
    costeConjunto:
      "Y la comparación justa no es por un recurso: es por lo que te llega el resto del año. Un servicio de recursos resuelve la multa y se acaba ahí. Kairo lee también la carta de Hacienda, el contrato que te pasan a firmar y los apuntes del examen del jueves, y te avisa antes de que venza un plazo. Si lo único que necesitas es un recurso y nada más, hay opciones más baratas y es honesto decirlo. Kairo no hace lo mismo que un abogado y esta página ya dice lo que no hace; lo que sí puede decirte es cuánto cuesta cada camino, y decidir cuál te conviene es tuyo.",
    cierreTitulo: "Y lo que casi nadie hace a tiempo",
    cierreCuerpo:
      "Si el plazo todavía no se te echa encima, Kairo puede programarte un aviso para unos días antes. Eso es un Co-Work: se ejecuta solo, sin que tengas que acordarte tú.",
    cierreCta: "Empezar con mi multa",
  },
  en: {
    migas: "Fines",
    h1: "You got a fine. Kairo tells you what it says.",
    lead:
      "Take a photo or upload the PDF and it explains it in plain words: what they want, how much, by when, and what happens if you do nothing. No need to decipher the back of the page.",
    ctaPrincipal: "Upload my fine",
    ctaSecundario: "See what it costs",
    pruebaTitulo: "Or try it right now, no account.",
    pruebaPie: "Kairo does need an account to read the photo of your fine. To answer a question it does not: type whatever you want to know and it replies. Questions about fines are among the ones it handles best.",
    sacaTitulo: "What Kairo pulls out of your fine",
    saca: [
      {
        t: "Who sent it",
        d: "The national traffic authority, your city council, a private car park: they are not the same and it changes where you have to go.",
      },
      {
        t: "What they say you did",
        d: "The offence, translated. On paper it usually shows up as an article number and a code.",
      },
      {
        t: "How much, and how much with the discount",
        d: "The amount and, if your document carries it, the early-payment reduction, which almost always means giving up your right to appeal.",
      },
      {
        t: "By when",
        d: "The deadline exactly as printed on your notice, not one from memory. It is the most important thing on the page and the hardest to spot.",
      },
      {
        t: "What happens if you do nothing",
        d: "Whatever the document itself announces: surcharges, enforcement, collection. Usually in small print at the end.",
      },
      {
        t: "What you can do now",
        d: "The concrete steps, in order, and what they will ask you for at each one.",
      },
    ],
    fechaTitulo: "Where the date comes from, and why it matters",
    fechaCuerpo: [
      "Kairo reads the deadline off your document. It does not recite it from memory, and that is deliberate.",
      "The guides online do not even agree with each other: some say you have 20 calendar days to appeal a traffic fine, others say 20 working days. That difference is real days and it can leave you out of time.",
      "So the only deadline that counts is the one written on your notice, and the body that sent it is who confirms it. Kairo points to where it is on the page, counts the days left from today, and tells you to check it there. If your document does not carry it legibly, it says so instead of filling the gap.",
    ],
    noTitulo: "What it does not do",
    no: [
      "It is not a lawyer and gives no personalised legal advice. It explains your document and tells you when it is worth having someone look at it.",
      "It does not file the appeal for you and does not log into any government portal. It drafts the text; you send it.",
      "It does not pay anything and never touches your bank.",
      "It does not make up what it cannot read. If the photo is blurry or the page is cut off, it says so.",
    ],
    costeTitulo: "What it costs",
    costeCuerpo:
      "Reading a document with Paperwork costs the same as sending Kairo a normal message: there is no separate rate. The free plan comes with credits every day, so a one-off fine costs you nothing. What each thing costs is on the pricing page.",
    costeComparacion:
      "And so you have something to compare it with, here are the three routes (December 2026 prices, which change): with an agent or a legal professional, appealing runs from about 20 € to about 100 € depending on how tangled the file is, and some sites publish rates of 23 to 45 € per appeal and annual subscriptions from 55 €. There are also services that generate the document with AI for a few euros, with the analysis free and the PDF charged separately. And then there is this, which does not charge per appeal: reading the document costs the same as a normal question.",
    costeOjo:
      "But price is not the only thing worth looking at, and this one is worth reading twice. In July 2026 the High Court of Justice of Galicia fined a lawyer 1,800 € for filing an appeal with 24 citations of non-existent rulings generated by an AI, and it was not the only case that year. What the courts spelled out is the part that matters: using an AI is not forbidden, the responsibility lies with whoever signs the document. Kairo has it written into its instructions that it never invents laws, articles or quotations, and that it says so when it does not know something instead of filling the gap. Even so, you are the one who files it: read it before you send it and check that every rule it cites exists.",
    costeConjunto:
      "And the fair comparison is not one appeal: it is everything else that lands on your doormat for the rest of the year. An appeals service settles the fine and stops there. Kairo also reads the letter from the tax office, the contract someone puts in front of you and the notes for Thursday's exam, and it warns you before a deadline runs out. If an appeal is genuinely all you need, there are cheaper options and it is only honest to say so. Kairo does not do what a lawyer does, and this page already says what it does not do; what it can tell you is what each route costs, and which one suits you is your call.",
    cierreTitulo: "And the bit almost nobody does in time",
    cierreCuerpo:
      "If the deadline is still ahead of you, Kairo can schedule a reminder for a few days before. That is a Co-Work: it runs on its own, without you having to remember.",
    cierreCta: "Start with my fine",
  },
} as const;

export function MultasContenido() {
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
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{c.costeComparacion}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{c.costeOjo}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{c.costeConjunto}</p>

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
