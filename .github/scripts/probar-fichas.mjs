/* LAS FICHAS DE WIKIDATA, DE VERDAD (6-12).
 *
 * Para cada pregunta: qué nombre saca, qué artículo de Wikipedia
 * encuentra y qué ficha de Wikidata trae. Sirve para ver de un vistazo
 * si Kairo sabe de empresas, tiendas y famosos sin tener que preguntarle
 * en el chat. Actions -> Probar fichas -> Run workflow. */
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
import path from "node:path";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../kairo");
const jiti = createJiti(fileURLToPath(import.meta.url), { interopDefault: true, alias: { "@": path.join(RAIZ, "src") } });
const w = await jiti.import(path.join(RAIZ, "src/lib/ia/wikipedia.ts"));
const d = await jiti.import(path.join(RAIZ, "src/lib/ia/wikidata.ts"));

const PREGUNTAS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      "cuántos empleados tiene amazon",
      "de quién es zara",
      "quién fundó mercadona",
      "es fiable temu",
      "edad de rosalía",
      "con quién sale shakira",
      "cuánto mide messi",
      "en qué equipo juega lamine yamal",
      "quién es ibai llanos",
      "qué es pccomponentes",
      "cuánto factura inditex",
      "ceo de openai",
    ];

let fallos = 0;
for (const p of PREGUNTAS) {
  const nombre = w.nombreDeEntidad(p);
  const t = Date.now();
  const e = await w.entidadDe(nombre, "es", 5000);
  const f = e ? await d.fichaDe(e.qid, 6000, e.titulo).catch((x) => ({ texto: `ERROR ${x}` })) : null;
  console.log(`\n===== ${p}  →  nombre «${nombre}»  →  ${e ? `${e.titulo} (${e.qid})` : "SIN ARTÍCULO"}  [${Date.now() - t} ms]`);
  console.log(f ? f.texto : "(sin ficha)");
  if (!f) fallos++;
}
console.log(`\n${PREGUNTAS.length - fallos}/${PREGUNTAS.length} con ficha`);
