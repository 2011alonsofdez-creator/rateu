import type { Metadata } from "next";
import { AvisosContenido } from "./contenido";

/* LA SEXTA PÁGINA DE INTENCIÓN, Y LA ÚNICA QUE NO COMPITE CONTRA NADIE.
 *
 * La pidió el informe de mercado del 05-11 con ese argumento: las otras
 * cinco pelean por búsquedas donde ya hay alguien —"recurrir una multa"
 * tiene a GovEasy delante—, y "que me avisen antes de que venza un
 * plazo" no lo vende ningún asistente de IA. ChatGPT y Gemini no leen tu
 * papel y no se acuerdan de él la semana que viene.
 *
 * ANTES DE ESCRIBIRLA SE COMPROBÓ QUE EXISTE, que es lo que esta casa
 * exige antes de prometer nada (03-12):
 *
 *   - Los avisos salen de `api/coworks/ejecutar`, PRIMERO y antes de los
 *     Co-Works, con su propio comentario explicando por qué: "un aviso
 *     que llega tarde no es un aviso tarde: es un recargo".
 *   - Los hitos son 7, 3, 1 y 0 días, y los decide la base de datos
 *     (migración `0014`, columna `hito`). Y son TRAMOS, no días
 *     exactos: la vista solo mira papeles con `dias between 0 and 7`, y
 *     dentro de ahí el `case` mete 4-7 en el hito 7, 2-3 en el 3, el 1
 *     en el 1 y el 0 en el 0. Su propio comentario lo dice: "el hito es
 *     el cajón, no el número que se enseña". Eso tiene dos
 *     consecuencias que la página escribe en vez de esconder: un papel
 *     subido a cinco días recibe su primer aviso ESE día y no siete
 *     antes, y uno subido con el plazo pasado no recibe ninguno. La
 *     primera versión del texto prometía "siete días antes, tres, uno
 *     y el mismo día", que es la especificación y no el código; se
 *     corrigió antes de publicar.
 *   - Cada hito se manda UNA sola vez: la clave primaria de
 *     `avisos_papel` es `(papel_id, hito)`.
 *   - Llega por Telegram si está enlazado y, si no, como una
 *     conversación nueva en el chat (`dejarAvisoDePapel`).
 *   - Y no depende de los Co-Works, que están escondidos en la V1: es
 *     otra consulta y otro camino dentro del mismo reloj.
 *
 * Lo que la página NO promete, y es deliberado: una hora del día. El
 * reloj de GitHub entrega lo que le da la gana —el guardián lo tiene
 * medido— y el cron de Vercel es diario. Así que se promete el día, que
 * es lo que se cumple. */
export const metadata: Metadata = {
  title: "Que no se te pase un plazo — Kairo te avisa antes",
  description:
    "Subes la multa, la carta de Hacienda o la beca una vez y Kairo se queda con la fecha. En la última semana te avisa hasta cuatro veces, por Telegram o en tu chat, y cada aviso una sola vez.",
  alternates: { canonical: "/avisos-de-plazos" },
  openGraph: {
    title: "Que no se te pase un plazo",
    description:
      "Kairo lee la fecha de tu papel y te avisa en la última semana: hasta cuatro avisos y ninguno repetido.",
    url: "/avisos-de-plazos",
    type: "article",
  },
};

export default function AvisosDePlazosPage() {
  return <AvisosContenido />;
}
