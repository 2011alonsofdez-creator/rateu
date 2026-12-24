import type { Metadata } from "next";
import { EstudioContenido } from "./contenido";

/* La séptima página de intención, y la primera de una función nacida
 * esta semana.
 *
 * Por qué existe (informe de mercado del 23-12): Estudio es lo más
 * nuevo y lo más diferencial que tiene Kairo —test cronometrado,
 * repaso espaciado y los exámenes que ya tienes en Google Calendar— y
 * era la ÚNICA función sin una página que la buscara. Había seis
 * páginas de intención, las seis de cosas más viejas, y de Estudio
 * solo `(app)/estudio`, que pide cuenta: o sea, invisible para quien
 * llega desde una búsqueda.
 *
 * Y el nicho tiene demanda probada, con seis competidores y precio
 * publicado (NotebookLM, Anki, Revizly, Laxu, SuperOpo, Quizlet). Lo
 * que no hace ninguno de los seis es lo que esta página cuenta: que el
 * repaso acabe en tu calendario y que el examen que ya tienes apuntado
 * sea el que dispara el plan.
 *
 * Como las otras seis, es un componente de servidor: lo que hace útil
 * a una página de intención es su propio title y su propia
 * descripción, y esos no se exportan desde un cliente. El texto
 * bilingüe vive en ./contenido.tsx.
 *
 * Y lo que esta página NO hace, por la misma regla que /multas con los
 * plazos: no promete notas. Un método de estudio no garantiza un
 * aprobado, y escribirlo sería vender algo que no se puede cumplir. */
export const metadata: Metadata = {
  title: "Estudiar con IA en español — test, tarjetas y repaso con Kairo",
  description:
    "Súbele tus apuntes o dile el tema y Kairo te hace un test de 10 preguntas, 12 tarjetas o un esquema. Modo examen cronometrado, repaso espaciado de lo que fallas y las sesiones de repaso en tu Google Calendar.",
  alternates: { canonical: "/estudio-con-ia" },
  openGraph: {
    title: "Estudiar con IA en español, con Kairo",
    description:
      "Test, tarjetas y esquemas de tus propios apuntes. Modo examen con nota sobre 10 y repaso espaciado de lo que fallas.",
    url: "/estudio-con-ia",
    type: "article",
  },
};

export default function EstudioConIaPage() {
  return <EstudioContenido />;
}
