/* Puntuación del dictado (19-12): lo que se hace al momento, sin IA, y la
   comprobación de que la IA no ha tocado las palabras. Sirve en el
   navegador y en el servidor. */

const palabras = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

/** ¿Dice exactamente las mismas palabras, en el mismo orden? */
export function mismasPalabras(a: string, b: string): boolean {
  const x = palabras(a);
  const y = palabras(b);
  return x.length > 0 && x.length === y.length && x.every((p, i) => p === y[i]);
}

const PREGUNTA_ES = /^(qu[eé]|c[oó]mo|cu[aá]ndo|d[oó]nde|ad[oó]nde|qui[eé]n(es)?|cu[aá]l(es)?|cu[aá]nt[oa]s?|por qu[eé]|para qu[eé]|me (puedes|podr[ií]as)|puedes|podr[ií]as|sabes|hay|es verdad|tienes|conoces)(?=[\s,]|$)/i;
const PREGUNTA_EN = /^(what|how|when|where|who|which|why|can|could|do|does|did|is|are|will|would|should)\b/i;

/** Lo mínimo al instante: mayúscula al principio y su signo al final
 *  (¿…? si empieza como pregunta). Lo fino lo hace luego la IA. */
export function puntuarYa(texto: string, idioma: "es" | "en"): string {
  let t = texto.trim();
  if (!t) return t;
  t = t.charAt(0).toLocaleUpperCase(idioma === "es" ? "es-ES" : "en-US") + t.slice(1);
  if (/[.!?…]$/.test(t)) return t;
  if (idioma === "es" && PREGUNTA_ES.test(t)) return `¿${t}?`;
  if (idioma === "en" && PREGUNTA_EN.test(t)) return `${t}?`;
  return `${t}.`;
}
