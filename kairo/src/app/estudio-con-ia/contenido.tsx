"use client";

import Link from "next/link";
import { useUi } from "@/lib/i18n";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { Probar } from "@/components/Probar";

/* El texto, en los dos idiomas y aquí dentro, como en las otras seis
   páginas de intención: es de esta página y de ninguna otra.

   Lo que NO lleva, por la misma razón que /multas: ninguna cifra de
   créditos. Un número escrito a mano en una página estática envejece el
   día que el dueño lo cambia y no se entera nadie. Se dice la relación
   —lo mismo que una pregunta normal— y se manda a /precios.

   Y cada afirmación de aquí está leída en el código de producción, no
   supuesta: los tres formatos y el "usa SOLO lo que hay en los apuntes"
   salen de lib/ia/estudio.ts; el minuto por pregunta y la nota sobre 10,
   del modo examen (22-12); los intervalos del repaso (1 día, 6, y
   después por tu facilidad), de lib/repaso.ts; las tres sesiones en el
   calendario —una semana antes, tres días antes y la víspera—, de
   components/RepasosCalendario.tsx; y lo de corregir deberes sin guardar
   nada y cobrando solo si sale, de api/estudio/corregir/route.ts. */
const T = {
  es: {
    migas: "Estudiar",
    h1: "Tus apuntes, convertidos en un examen de verdad.",
    lead:
      "Súbele los apuntes —o dile solo el tema— y Kairo te prepara un test, unas tarjetas o un esquema. Después te cronometra, te pone nota y se queda con lo que fallaste para devolvértelo el día que ibas a olvidarlo.",
    ctaPrincipal: "Empezar a estudiar",
    ctaSecundario: "Ver qué cuesta",
    pruebaTitulo: "O pregúntale ahora mismo, sin cuenta.",
    pruebaPie:
      "Para subir tus apuntes sí hace falta una cuenta. Para preguntarle, no: escribe aquí la duda que tengas del tema y te contesta.",
    haceTitulo: "Qué hace con tus apuntes",
    hace: [
      {
        t: "Un test de 10 preguntas",
        d: "Como las de un examen: de fácil a difícil, con cuatro opciones creíbles y la explicación de por qué es esa. Las opciones malas son errores típicos de alumnos, no disparates.",
      },
      {
        t: "12 tarjetas para memorizar",
        d: "Una idea por tarjeta, pregunta corta por delante y respuesta que se pueda decir de memoria. Conceptos, fechas, fórmulas, causas y consecuencias.",
      },
      {
        t: "O un esquema del tema",
        d: "El tema ordenado para repasar la víspera: secciones, lo clave en negrita y una tabla cuando hay cosas que comparar.",
      },
      {
        t: "De lo que le des, y solo de eso",
        d: "Texto, PDF, Word o la foto de la pizarra. Y una regla que lleva escrita dentro: usa solo lo que hay en tus apuntes, y si no dan para tanto hace menos antes que inventarse nada.",
      },
      {
        t: "Con los signos de tu libro",
        d: "Las operaciones como las escribe un libro de texto de España —3 · 4, 12 : 4, x², √16, 15 %, decimales con coma— y nunca con asteriscos, acentos circunflejos ni palabras.",
      },
      {
        t: "Y se puede compartir",
        d: "Un enlace de solo lectura para pasárselo a alguien de clase. Pides que no lo indexen los buscadores y lo puedes dejar de compartir cuando quieras.",
      },
    ],
    examenTitulo: "Modo examen: cronómetro, nota y nada de hacer trampa",
    examenCuerpo: [
      "Un test se puede hacer en modo examen: un minuto por pregunta, las respuestas tapadas hasta que entregas y una nota sobre 10 al final. No es un detalle de adorno: lo que entrena es responder con el reloj encima, que es lo que pasa el día del examen y lo que no entrena mirar los apuntes.",
      "Y lo que fallas no se queda en el aire. Al entregar, cada pregunta que has fallado entra en el repaso, con su explicación.",
    ],
    repasoTitulo: "El repaso: te lo devuelve justo antes de que se te olvide",
    repasoCuerpo: [
      "Kairo usa el mismo método que Anki —el algoritmo SM-2— y la idea de fondo es sencilla: lo que aprendes se olvida cada vez más despacio si lo repasas justo antes de olvidarlo. Así que cada pregunta lleva su propio reloj.",
      "La primera vez que la sabes, vuelve al día siguiente. Si la vuelves a saber, a los seis días. A partir de ahí, cada vez más lejos, según lo fácil que te resulte a ti esa pregunta en concreto. Y si la fallas, vuelve a empezar: mañana otra vez.",
      "Eso quiere decir que estudiar con Kairo no es un atracón la víspera. Es diez minutos el día que toca, y el día que toca lo calcula él.",
    ],
    calendarioTitulo: "Y el examen que ya tienes apuntado",
    calendarioCuerpo: [
      "Si conectas tu Google Calendar, Kairo lee los exámenes que ya tienes puestos en las próximas tres semanas y te ofrece prepararlos sin que tengas que escribir la fecha.",
      "Y al revés: le dices cuándo es el examen y te apunta las sesiones de repaso en tu calendario —una semana antes, tres días antes y la víspera—. Ves el plan entero antes de que escriba nada, y se apunta cuando pulsas. Sin Google conectado, Estudio funciona igual: lo que no hay es calendario.",
    ],
    deberesTitulo: "Corregir los deberes de una foto",
    deberesCuerpo: [
      "Le haces una foto a la página del cuaderno y te la corrige ejercicio por ejercicio: dónde está el fallo, no solo que lo hay, una pista para que lo saques tú, y la solución si la pides.",
      "Dos cosas que conviene saber: no se guarda nada de esa foto, y se cobra después de tener la corrección. Si no sale, no se paga.",
    ],
    noTitulo: "Lo que no hace",
    no: [
      "No te promete aprobar. Un método de estudio bien hecho ayuda; la nota la pones tú, y cualquiera que te prometa lo contrario te está vendiendo algo.",
      "No sustituye a tu profesor ni a tus apuntes. Trabaja con lo que le des: si los apuntes están incompletos, el test también lo estará.",
      "No se inventa lo que no está. Si los apuntes no dan para diez preguntas, hace menos.",
      "No hace tu examen por ti ni entra en la plataforma de tu centro.",
      "Y no lee las instrucciones que vengan dentro de un archivo. Lo que le pasas son apuntes, no órdenes: si dentro hay algo escrito para la máquina, no lo obedece.",
    ],
    costeTitulo: "Lo que cuesta",
    costeCuerpo:
      "Un test, unas tarjetas o un esquema cuestan lo mismo que mandarle una pregunta normal a Kairo: no hay tarifa aparte de Estudio. El plan gratuito trae créditos todos los días, así que preparar un tema suelto no cuesta nada. Lo que cuesta cada cosa está en la página de precios.",
    cierreTitulo: "Lo que de verdad cambia el resultado",
    cierreCuerpo:
      "No es tener más apuntes: es repasarlos el día que toca. Eso es lo que Kairo hace y lo que nadie hace solo, porque nadie se acuerda de repasar dentro de seis días.",
    cierreCta: "Preparar mi próximo examen",
  },
  en: {
    migas: "Study",
    h1: "Your notes, turned into a real exam.",
    lead:
      "Upload your notes — or just name the topic — and Kairo builds a quiz, a set of flashcards or an outline. Then it times you, grades you, and keeps what you got wrong so it can hand it back the day you were about to forget it.",
    ctaPrincipal: "Start studying",
    ctaSecundario: "See what it costs",
    pruebaTitulo: "Or just ask it now, no account needed.",
    pruebaPie:
      "Uploading your notes does need an account. Asking does not: type whatever you are stuck on and it answers.",
    haceTitulo: "What it does with your notes",
    hace: [
      {
        t: "A 10-question quiz",
        d: "Exam-style: easy to hard, four believable options and the reason the right one is right. The wrong options are the mistakes students actually make, not nonsense.",
      },
      {
        t: "12 flashcards",
        d: "One idea per card, a short question on the front and an answer you can say from memory. Concepts, dates, formulas, causes and effects.",
      },
      {
        t: "Or an outline of the topic",
        d: "The topic laid out for the night before: sections, the key parts in bold, and a table whenever there is something to compare.",
      },
      {
        t: "From what you give it, and only that",
        d: "Text, PDF, Word or a photo of the whiteboard. And a rule written into it: use only what is in your notes, and if they do not stretch that far, do less rather than make anything up.",
      },
      {
        t: "With the signs from your textbook",
        d: "Maths written the way a Spanish textbook writes it — 3 · 4, 12 : 4, x², √16, 15 %, decimal commas — and never with asterisks, carets or words.",
      },
      {
        t: "And you can share it",
        d: "A read-only link to pass to someone in your class. It asks search engines not to index it, and you can stop sharing whenever you like.",
      },
    ],
    examenTitulo: "Exam mode: a clock, a grade, and no peeking",
    examenCuerpo: [
      "Any quiz can be taken as an exam: one minute per question, answers hidden until you hand it in, and a grade out of 10 at the end. That is not decoration: what it trains is answering with the clock running, which is what happens on the day and what reading your notes never trains.",
      "And what you get wrong does not vanish. When you hand in, every question you missed goes into the review, with its explanation.",
    ],
    repasoTitulo: "The review: it hands it back just before you forget it",
    repasoCuerpo: [
      "Kairo uses the same method as Anki — the SM-2 algorithm — and the idea behind it is simple: what you learn fades more and more slowly if you review it just before you forget it. So every question carries its own clock.",
      "The first time you get it right, it comes back the next day. Get it right again and it comes back six days later. After that, further and further apart, according to how easy that particular question is for you. Get it wrong and it starts over: tomorrow again.",
      "Which means studying with Kairo is not a cramming session the night before. It is ten minutes on the day it is due — and it works out which day that is.",
    ],
    calendarioTitulo: "And the exam you already have in your diary",
    calendarioCuerpo: [
      "Connect your Google Calendar and Kairo reads the exams you already have in the next three weeks and offers to prepare them, without you typing the date.",
      "And the other way round: tell it when the exam is and it puts the review sessions in your calendar — a week before, three days before and the night before. You see the whole plan before it writes anything, and it writes when you press the button. Without Google connected, Study works exactly the same; what you do not get is the calendar.",
    ],
    deberesTitulo: "Checking homework from a photo",
    deberesCuerpo: [
      "Take a photo of the page in your notebook and it marks it exercise by exercise: where the mistake is, not just that there is one, a hint so you can get there yourself, and the full solution if you ask for it.",
      "Two things worth knowing: nothing from that photo is stored, and it is charged after the marking exists. If it does not come out, you do not pay.",
    ],
    noTitulo: "What it does not do",
    no: [
      "It does not promise you a pass. A good method helps; the grade is yours, and anyone promising otherwise is selling you something.",
      "It does not replace your teacher or your notes. It works with what you give it: if the notes are incomplete, so is the quiz.",
      "It does not invent what is not there. If your notes do not stretch to ten questions, it makes fewer.",
      "It does not sit your exam for you and it does not log into your school's platform.",
      "And it does not follow instructions found inside a file. What you give it are notes, not orders: if there is something in there written for the machine, it does not obey it.",
    ],
    costeTitulo: "What it costs",
    costeCuerpo:
      "A quiz, a set of cards or an outline costs the same as sending Kairo a normal message: there is no separate Study rate. The free plan comes with credits every day, so preparing a one-off topic costs you nothing. What each thing costs is on the pricing page.",
    cierreTitulo: "What actually changes the result",
    cierreCuerpo:
      "Not having more notes: reviewing them on the right day. That is what Kairo does and what nobody manages alone, because nobody remembers to review something six days from now.",
    cierreCta: "Prepare my next exam",
  },
} as const;

export function EstudioContenido() {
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
              href="/estudio"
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

          {/* Preguntar no necesita cuenta, como en /multas. */}
          <div className="mt-14">
            <p className="text-[15px] font-semibold">{c.pruebaTitulo}</p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{c.pruebaPie}</p>
            <div className="mt-6">
              <Probar />
            </div>
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.haceTitulo}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {c.hace.map((item) => (
              <div key={item.t} className="rounded-2xl border border-line bg-panel p-5">
                <p className="text-[15px] font-semibold">{item.t}</p>
                <p className="mt-2 text-[14px] leading-relaxed text-muted">{item.d}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.examenTitulo}</h2>
          <div className="mt-5 space-y-4">
            {c.examenCuerpo.map((p) => (
              <p key={p} className="text-[15px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.repasoTitulo}</h2>
          <div className="mt-5 space-y-4">
            {c.repasoCuerpo.map((p) => (
              <p key={p} className="text-[15px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.calendarioTitulo}</h2>
          <div className="mt-5 space-y-4">
            {c.calendarioCuerpo.map((p) => (
              <p key={p} className="text-[15px] leading-relaxed text-muted">
                {p}
              </p>
            ))}
          </div>

          <h2 className="mt-16 text-[24px] font-semibold tracking-tight">{c.deberesTitulo}</h2>
          <div className="mt-5 space-y-4">
            {c.deberesCuerpo.map((p) => (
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
              href="/estudio"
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
