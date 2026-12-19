/* UN ESPECIALISTA PARA CADA ENCARGO (6-12).
 *
 * No todos los modelos valen igual para todo. Un resumen de un libro por
 * capítulos pide uno que SEPA mucho (literatura, argumentos, personajes)
 * y que escriba largo y ordenado sin cortarse; el rápido de siempre
 * contesta antes, pero se salta capítulos o se los inventa.
 *
 * Así que, según lo que se pida, el especialista va el PRIMERO de la
 * cadena, y si falla o está saturado se sigue con la cadena normal. Se
 * puede cambiar sin tocar código con KAIRO_ESPECIALISTAS en Vercel:
 *   libros=extra:nvidia/nemotron-3-ultra-550b-a55b:free|extra:baidu/ernie-5.5-flash-preview:free
 */

export type Encargo = "libros";

const LIBROS =
  /\b(resumen|res[uú]meme|resume|resumir|sinopsis|argumento|de qu[eé] (va|trata)|trama|personajes|an[aá]lisis|tema principal|final de|summary)\b[^\n]{0,80}\b(libro|novela|obra|cap[ií]tulos?|cuento|poema|poemario|saga|trilog[ií]a|lectura|tomo|acto|actos|canto|cantos)\b|\b(cap[ií]tulo a cap[ií]tulo|por cap[ií]tulos|cada cap[ií]tulo|chapter by chapter)\b/i;

/* "resúmeme el Quijote", "personajes de La casa de Bernarda Alba": sin
   la palabra "libro", pero es una obra. Cuenta si pide un resumen o los
   personajes de ALGO que no sea un texto pegado, un vídeo o lo de hoy. */
const OBRA_SIN_DECIRLO =
  /^\s*(hazme |dame |quiero |me haces )?(un |el )?(resumen|res[uú]meme|resume|sinopsis|personajes|argumento)( corto| breve| completo| detallado)?( de| del)?\s+(?!((de|del)\s+)?((el|la|las|los|lo|este|esta|estos|estas|esto|mi|mis|tu|tus|hoy|ayer)\s+)?(partido|partidos|noticias?|reuni[oó]n|v[ií]deos?|clases?|conversaci[oó]n|texto|documento|pdf|correo|email|d[ií]a|semana|chat|audio|enlace|link|p[aá]gina|art[ií]culo)\b|(este|esta|esto|lo|mi|mis|tu)\b)\S/i;

const PREDETERMINADOS: Record<Encargo, string[]> = {
  /* Probados con el examen (6-12): Nemotron Super hizo El Principito entero (27 capítulos). De segundo,
     Gemma 4 31B: Ultra sabía más pero no acababa dentro del minuto (10-12). (ERNIE dejó de ser gratis el 8-12.) */
  // (15-12) Qwen 3.8 Flash (pago, céntimos) hizo El Principito entero en 24 s.
  libros: ["extra:qwen/qwen3.8-flash", "extra:nvidia/nemotron-3.5-super-vl:free", "extra:google/gemma-4-31b-it:free"],
};

/** ¿Qué encargo es esta pregunta? Por ahora solo se reconoce uno. */
export function encargoDe(pregunta: string): Encargo | null {
  const t = pregunta.normalize("NFC");
  if (/\b(este|esta|el siguiente|que te (paso|he pasado)|adjunto)\b/i.test(t) && !/\bpor cap[ií]tulos\b/i.test(t)) {
    // "resúmeme este texto": es lo que viene pegado, no un libro que haya que saber.
    return null;
  }
  return LIBROS.test(t) || OBRA_SIN_DECIRLO.test(t) ? "libros" : null;
}

function configurados(): Partial<Record<Encargo, string[]>> {
  const salida: Partial<Record<Encargo, string[]>> = {};
  for (const trozo of (process.env.KAIRO_ESPECIALISTAS ?? "").split(/[;\n]/)) {
    const [clave, lista] = trozo.split("=");
    if (clave?.trim() === "libros" && lista) {
      salida.libros = lista.split("|").map((x) => x.trim()).filter((x) => /^[a-z]+:[\w~./:-]+$/i.test(x));
    }
  }
  return salida;
}

/** La cadena con los especialistas del encargo delante (sin repetir). */
export function conEspecialistas(cadena: string[], encargo: Encargo | null, puede: (id: string) => boolean): string[] {
  if (!encargo) return cadena;
  const lista = (configurados()[encargo] ?? PREDETERMINADOS[encargo]).filter(puede);
  if (!lista.length) return cadena;
  return [...lista, ...cadena.filter((m) => !lista.includes(m))];
}

/** Lo largo que puede escribir: un resumen por capítulos no cabe en 4.000. */
export function salidaMinima(encargo: Encargo | null): number {
  return encargo === "libros" ? 16000 : 0;
}

/** Cuánto puede pensar antes de escribir (19-12).
 *  Con un resumen por capítulos el techo es 16.000 y, sin decirle nada,
 *  un modelo de OpenRouter piensa hasta un tercio de eso: 5.000 fichas,
 *  más de veinte segundos callado. Por la tarde, sin cuota de Gemini,
 *  el plazo para empezar se agotaba en todos y no salía nada. Así que
 *  para estos encargos largos se le pone un tope corto: lo largo es
 *  escribir, no pensar. Si el nivel ya pide un número (Forja, MEGA),
 *  manda el nivel. */
export function pensarPara(encargo: Encargo | null, proveedor: string, delNivel: number): number {
  if (encargo === "libros" && proveedor !== "gemini" && delNivel <= 0) return 1024;
  return delNivel;
}
