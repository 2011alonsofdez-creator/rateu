/* CUANDO EL MODELO REPITE SUS INSTRUCCIONES (6-12).
 *
 * Un modelo gratis, a "cuántos años tiene rosalía", contestó con un
 * trozo del prompt de Kairo: "PÁRRAFO O PUNTO LLEVA SU FUENTE AL FINAL,
 * con este formato exacto…". Eso no es una respuesta, y además enseña
 * las tripas. Así que antes de dejar salir la primera palabra se mira el
 * principio: si suena a las instrucciones, ese modelo se descarta y se
 * pregunta al siguiente, sin que la persona vea nada. */

import type { Arranque, Trozo } from "./proveedores";

const FIRMAS = [
  /lleva su fuente al final/i,
  /<<<RESULTADOS|FIN DE LOS RESULTADOS/i,
  /contesta con esto delante/i,
  /ord[ée]nalo as[ií]/i,
  /te est[áa]n corrigiendo/i,
  /lo que acabas de buscar en internet/i,
  /con este formato exacto/i,
  /^\s*(eres kairo|you are kairo)\b/i,
  /nunca te inventes uno/i,
  /SEG[ÚU]N LO QUE TE PIDAN/,
  /la idea en negrita/i,
  /puntos con guion, cada uno/i,
  // Pensando en voz alta, en inglés, en vez de contestar.
  /\b(let'?s draft|let me draft|let me think|we need to|i need to|the user (asks|wants|is asking)|final (line|answer)\s*:|first sentence|draft\s*:)/i,
  /^\s*(so|okay|ok|alright)\s*[:,]\s*$/im,
];

const INGLES = /\b(the|it|that|this|is|are|was|from|doesn'?t|don'?t|we|should|search|results|key|answer|user|which|there|about|with)\b/gi;
const ESPANOL = /\b(que|qu[eé]|el|la|los|las|de|del|en|es|un|una|por|para|como|c[oó]mo|cu[aá]nto|d[oó]nde|y)\b/gi;

/** ¿El principio de la respuesta es un trozo del prompt, o el modelo
 *  pensando en voz alta? Con la pregunta, además: si se pregunta en
 *  español y empieza a contestar en inglés, es que está razonando. */
export function pareceElPrompt(texto: string, pregunta = ""): boolean {
  if (FIRMAS.some((re) => re.test(texto))) return true;
  if (pregunta) {
    const enEspanol = (pregunta.match(ESPANOL) ?? []).length >= 1 && (pregunta.match(INGLES) ?? []).length === 0;
    const principio = texto.slice(0, 300);
    if (enEspanol && (principio.match(INGLES) ?? []).length >= 5 && (principio.match(INGLES) ?? []).length > (principio.match(ESPANOL) ?? []).length) {
      return true;
    }
  }
  // Cuatro o más palabras largas en MAYÚSCULAS al principio: así está escrito el prompt.
  const gritadas = texto.slice(0, 160).match(/\b[A-ZÁÉÍÓÚÑ]{5,}\b/g) ?? [];
  return new Set(gritadas).size >= 4;
}

/** Lee el principio (hasta `n` letras) sin perderlo: devuelve ese texto
 *  y un arranque nuevo que vuelve a dar los mismos trozos y luego sigue. */
export async function asomarse(a: Arranque, n = 220, plazo = 5000): Promise<{ texto: string; arranque: Arranque }> {
  const guardados: Trozo[] = [];
  let texto = "";
  if (a.primero) {
    guardados.push(a.primero);
    if ("texto" in a.primero) texto += a.primero.texto;
  }
  let acabado = false;
  const limite = Date.now() + plazo;
  while (texto.length < n && Date.now() < limite) {
    const r = await a.resto.next();
    if (r.done) {
      acabado = true;
      break;
    }
    if (!r.value) continue;
    guardados.push(r.value as Trozo);
    if ("texto" in (r.value as Trozo)) texto += (r.value as { texto: string }).texto;
  }
  const [primero, ...demas] = guardados;
  const original = a.resto;
  const resto = (async function* () {
    for (const t of demas) yield t;
    if (acabado) return;
    while (true) {
      const r = await original.next();
      if (r.done) return;
      if (r.value) yield r.value as Trozo;
    }
  })();
  return { texto, arranque: { primero, resto } };
}
