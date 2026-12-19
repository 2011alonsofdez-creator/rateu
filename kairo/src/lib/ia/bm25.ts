/* BM25 (19-12): la fórmula con la que los buscadores deciden qué texto
 * contesta mejor a una pregunta.
 *
 * Para cada párrafo y cada palabra de la pregunta suma:
 *
 *            IDF(palabra) · f · (k1 + 1)
 *   ─────────────────────────────────────────────
 *    f + k1 · (1 − b + b · largo / largo_medio)
 *
 *   - f: cuántas veces sale la palabra en el párrafo. Pero la segunda vez
 *     vale menos que la primera, y la décima casi nada (k1 = 1,2): un
 *     párrafo que repite "Messi" diez veces no es diez veces mejor.
 *   - IDF: las palabras raras pesan más. Si "Messi" sale en todos los
 *     párrafos de su biografía, no distingue nada; "Inter Miami" sí.
 *   - largo: un párrafo larguísimo nombra de todo por casualidad, así que
 *     se le baja un poco la nota (b = 0,75).
 *
 * Antes Kairo cogía los primeros párrafos que nombraban el tema, y la
 * respuesta de verdad, si venía más abajo, no llegaba al modelo. */

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/(.)\1+/g, "$1");

/** Raíz corta para que "fotosíntesis" y "fotosintética" cuenten igual. */
const raiz = (p: string) => (p.length > 6 ? p.slice(0, Math.max(5, p.length - 3)) : p);

const palabras = (t: string) =>
  norm(t)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((p) => p.length >= 2)
    .map(raiz);

/** La nota BM25 de cada bloque para esos términos (mismo orden que `bloques`). */
export function notasBM25(bloques: string[], terminos: string[], k1 = 1.2, b = 0.75): number[] {
  const consulta = [...new Set(terminos.flatMap(palabras))];
  if (!consulta.length || !bloques.length) return bloques.map(() => 0);
  const docs = bloques.map(palabras);
  const medio = docs.reduce((n, d) => n + d.length, 0) / docs.length || 1;
  const N = docs.length;
  const idf = new Map(
    consulta.map((q) => {
      const n = docs.filter((d) => d.includes(q)).length;
      return [q, Math.log(1 + (N - n + 0.5) / (n + 0.5))];
    }),
  );
  return docs.map((d) => {
    let nota = 0;
    for (const q of consulta) {
      const f = d.filter((p) => p === q).length;
      if (!f) continue;
      nota += (idf.get(q)! * f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.length) / medio));
    }
    return nota;
  });
}

/** Los mejores bloques hasta `max` letras, devueltos EN EL ORDEN DE LA
 *  PÁGINA (se leen mejor así). Si nada casa, los primeros. */
export function mejoresBloques(bloques: string[], terminos: string[], max: number): string[] {
  const notas = notasBM25(bloques, terminos);
  const orden = bloques.map((_, i) => i).filter((i) => notas[i] > 0).sort((x, y) => notas[y] - notas[x]);
  const elegidos = orden.length ? orden : bloques.map((_, i) => i).slice(0, 4);
  const quedan: number[] = [];
  let letras = 0;
  for (const i of elegidos) {
    if (letras + bloques[i].length > max) {
      if (!quedan.length) return [bloques[i].slice(0, max)];
      continue; // uno largo no cabe: quizá cabe otro más corto
    }
    quedan.push(i);
    letras += bloques[i].length + 1;
  }
  return quedan.sort((x, y) => x - y).map((i) => bloques[i]);
}
