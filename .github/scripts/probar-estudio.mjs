/* ESTUDIO DE PUNTA A PUNTA (24-12).
 *
 * Le pasa a Kairo apuntes de verdad (y un tema suelto) y le pide un test,
 * unas tarjetas y un esquema con la MISMA función que usa la pantalla de
 * Estudio (/api/control/estudio). Y luego lo revisa:
 *
 *  - Test: un modelo DISTINTO lo resuelve sin ver las soluciones. Donde
 *    no coinciden, se enseña la pregunta entera para mirarla a mano: o la
 *    marcada está mal, o hay dos buenas. Además, las reglas del encargo
 *    (4 opciones, sin "todas las anteriores", sin LaTeX, signos de libro
 *    de texto, sin decir la letra en la explicación, sin voseo…).
 *  - Tarjetas: cuántas, sin repetidas, respuestas cortas.
 *  - Esquema: título, secciones, negritas y "Lo que más cae".
 *  - Con apuntes: números que salen en las respuestas y NO en los apuntes
 *    (posible dato inventado; se avisa, se mira a mano).
 *
 * Necesita KAIRO_URL y KAIRO_CRON_SECRET. No cobra créditos de nadie.
 */
const URL_KAIRO = (process.env.KAIRO_URL ?? "").trim().replace(/\/+$/, "");
const SECRETO = (process.env.KAIRO_CRON_SECRET ?? "").replace(/\s+/g, "");
if (!URL_KAIRO || !SECRETO) { console.error("Faltan KAIRO_URL y KAIRO_CRON_SECRET."); process.exit(2); }

const FOTOSINTESIS = `Tema 4. La nutrición de las plantas (2º ESO)

La fotosíntesis es el proceso por el que las plantas fabrican su propio alimento (materia orgánica) a partir de materia inorgánica, usando la energía de la luz del Sol. Por eso decimos que las plantas son seres autótrofos.

¿Dónde ocurre? En los cloroplastos, que están sobre todo en las células de las hojas. Los cloroplastos tienen clorofila, un pigmento verde que capta la energía luminosa.

¿Qué necesita?
- Agua (H2O), que la raíz absorbe del suelo junto con sales minerales. Esta mezcla se llama savia bruta y sube por los vasos leñosos (xilema) hasta las hojas.
- Dióxido de carbono (CO2), que entra en la hoja por los estomas, unos pequeños poros que hay sobre todo en el envés.
- Luz solar.

¿Qué produce?
- Glucosa, un azúcar que la planta usa como alimento y para crecer. Con ella se forma la savia elaborada, que se reparte por toda la planta por los vasos liberianos (floema).
- Oxígeno (O2), que sale a la atmósfera por los estomas.

Ecuación: dióxido de carbono + agua + luz → glucosa + oxígeno (6 CO2 + 6 H2O → C6H12O6 + 6 O2).

La respiración: las plantas también respiran, de día y de noche, igual que los animales. Toman oxígeno y expulsan dióxido de carbono. Durante el día la fotosíntesis es más intensa que la respiración, así que en conjunto la planta desprende oxígeno.

Importancia: la fotosíntesis produce el oxígeno que respiramos y es la base de casi todas las cadenas alimentarias.`;

const ECUACIONES = `Ecuaciones de segundo grado (3º ESO)

Forma general: ax² + bx + c = 0, con a ≠ 0.

Fórmula: x = (−b ± √(b² − 4ac)) / 2a

El discriminante es Δ = b² − 4ac y dice cuántas soluciones hay:
- Si Δ > 0: dos soluciones distintas.
- Si Δ = 0: una solución doble.
- Si Δ < 0: no tiene solución real.

Ecuaciones incompletas (más rápido sin fórmula):
- Si b = 0 (ax² + c = 0): se despeja x² y se hace la raíz. Ejemplo: x² − 9 = 0 → x² = 9 → x = 3 o x = −3.
- Si c = 0 (ax² + bx = 0): se saca factor común x. Ejemplo: x² − 5x = 0 → x(x − 5) = 0 → x = 0 o x = 5.

Ejemplo completo: x² − 5x + 6 = 0. a = 1, b = −5, c = 6. Δ = 25 − 24 = 1. x = (5 ± 1) / 2 → x = 3 o x = 2.

Comprobación: sustituye cada solución en la ecuación y tiene que dar 0. Para x = 2: 4 − 10 + 6 = 0. ✓

Error típico: olvidar el signo de b al ponerlo en la fórmula (−b con b = −5 es +5).`;

const PRUEBAS = [
  { id: "test-fotosintesis", tipo: "test", texto: FOTOSINTESIS, apuntes: FOTOSINTESIS },
  { id: "test-ecuaciones", tipo: "test", texto: ECUACIONES, apuntes: ECUACIONES, mates: true },
  { id: "test-tema-suelto", tipo: "test", texto: "La Revolución francesa (4º ESO)" },
  { id: "tarjetas-fotosintesis", tipo: "tarjetas", texto: FOTOSINTESIS, apuntes: FOTOSINTESIS },
  { id: "tarjetas-tema-suelto", tipo: "tarjetas", texto: "Los verbos irregulares en inglés más comunes" },
  { id: "esquema-ecuaciones", tipo: "esquema", texto: ECUACIONES, apuntes: ECUACIONES },
  { id: "esquema-tema-suelto", tipo: "esquema", texto: "La Generación del 27" },
];

async function llamar(cuerpo) {
  const r = await fetch(`${URL_KAIRO}/api/control/estudio`, {
    method: "POST",
    headers: { Authorization: `Bearer ${SECRETO}`, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(80_000),
  }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
  if (!r.ok) return { error: `HTTP ${r.status} ${(await r.text()).slice(0, 200)}` };
  return r.json();
}

/* ---------- Reglas de siempre ---------- */
const LATEX = /\$[^$\n]{1,80}\$|\\(frac|sqrt|cdot|times|left|right|text)\b/;
const VOSEO = /(?<![a-záéíóúñ])(tenés|podés|sabés|querés|recordá|fijate|decime|mirá|vos)(?![a-záéíóúñ])/i;
const SIGNOS_ORDENADOR = /(\d\s*\*\s*\d|\^\d|\bsqrt\(|\d\s+(por|entre)\s+\d|elevado a)/i;

function reglasTexto(todo) {
  const p = [];
  if (LATEX.test(todo)) p.push(`LaTeX: «${todo.match(LATEX)[0]}»`);
  if (VOSEO.test(todo)) p.push(`voseo: «${todo.match(VOSEO)[0]}»`);
  if (SIGNOS_ORDENADOR.test(todo)) p.push(`signos de ordenador o con palabras: «${todo.match(SIGNOS_ORDENADOR)[0]}»`);
  return p;
}

/* Números de la respuesta que no salen en los apuntes. En mates se
   calculan, así que ahí no se mira. */
function inventados(textos, apuntes) {
  const enApuntes = new Set((apuntes.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => n.replace(",", ".")));
  const fuera = new Set();
  for (const t of textos) for (const n of t.match(/\b\d{2,}(?:[.,]\d+)?\b/g) ?? []) if (!enApuntes.has(n.replace(",", "."))) fuera.add(n);
  return [...fuera];
}

const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/* ---------- Venga ---------- */
const informe = [];
for (const prueba of PRUEBAS) {
  console.log("\n" + "═".repeat(64) + `\n${prueba.id.toUpperCase()}\n` + "═".repeat(64));
  const r = await llamar({ tipo: prueba.tipo, texto: prueba.texto });
  const pegas = [];
  const avisos = [];
  if (!r.resultado) {
    console.log(`  ❌ No ha salido: ${r.error ?? "?"}`);
    informe.push({ id: prueba.id, ok: false, pegas: ["no ha salido"], modelo: "-" });
    continue;
  }
  const res = r.resultado;
  console.log(`  ${r.modelo} · ${(r.ms / 1000).toFixed(1)} s · «${res.titulo}»${r.motivos?.length ? ` · antes falló: ${r.motivos.join(" | ").slice(0, 200)}` : ""}`);

  if (res.tipo === "test") {
    const qs = res.preguntas;
    if (qs.length < 8) pegas.push(`solo ${qs.length} preguntas (se piden 10)`);
    for (const [i, q] of qs.entries()) {
      if (q.opciones.length !== 4) pegas.push(`P${i + 1}: ${q.opciones.length} opciones (se piden 4)`);
      if (q.opciones.some((o) => /(todas|ninguna) (de )?las (anteriores|opciones)/i.test(o))) pegas.push(`P${i + 1}: "todas/ninguna de las anteriores"`);
      if (/\b(opci[oó]n|respuesta|letra)\s+[A-D]\b|\bla [A-D]\)|\(([A-D])\)/.test(q.explica)) pegas.push(`P${i + 1}: la explicación dice la letra (se barajan): «${q.explica.slice(0, 160)}»`);
      if (!q.explica) avisos.push(`P${i + 1}: sin explicación`);
    }
    const todo = qs.map((q) => [q.p, ...q.opciones, q.explica].join(" ")).join("\n");
    pegas.push(...reglasTexto(todo));
    if (prueba.apuntes && !prueba.mates) {
      const fuera = inventados(qs.map((q) => `${q.opciones[q.correcta]} ${q.explica}`), prueba.apuntes);
      if (fuera.length) avisos.push(`números que no salen en los apuntes: ${fuera.join(", ")}`);
    }
    const repetidas = qs.length - new Set(qs.map((q) => norm(q.p))).size;
    if (repetidas) pegas.push(`${repetidas} pregunta(s) repetida(s)`);

    // Otro modelo lo resuelve a ciegas.
    const s = await llamar({ resolver: qs.map(({ p, opciones }) => ({ p, opciones })), evitar: r.modelo });
    if (!s.respuestas) {
      avisos.push(`no se ha podido resolver a ciegas (${(s.motivos ?? [s.error]).join(" | ").slice(0, 160)})`);
    } else {
      const distintas = qs.map((q, i) => ({ q, i, suya: s.respuestas[i] })).filter((x) => x.suya !== x.q.correcta);
      console.log(`  Resuelto a ciegas por ${s.modelo}: coinciden ${qs.length - distintas.length} de ${qs.length}`);
      for (const { q, i, suya } of distintas) {
        console.log(`  ⚠ P${i + 1}: ${q.p}`);
        q.opciones.forEach((o, j) => console.log(`       ${j === q.correcta ? "✔" : j === suya ? "✘" : " "} ${o}`));
        console.log(`       explica: ${q.explica}`);
        console.log(`       (✔ = la marcada por Kairo, ✘ = la que eligió ${s.modelo}${suya === -1 ? "; dice que hay dos o ninguna" : ""})`);
      }
      if (distintas.length >= 2) pegas.push(`${distintas.length} preguntas donde otro modelo no da la misma solución`);
      else if (distintas.length === 1) avisos.push("1 pregunta donde otro modelo no da la misma solución (mirar arriba)");
    }
    for (const [i, q] of qs.entries()) console.log(`  ${String(i + 1).padStart(2)}. ${q.p} → ${q.opciones[q.correcta]}`);
  }

  if (res.tipo === "tarjetas") {
    const ts = res.tarjetas;
    if (ts.length < 10) pegas.push(`solo ${ts.length} tarjetas (se piden 12)`);
    const repetidas = ts.length - new Set(ts.map((t) => norm(t.frente))).size;
    if (repetidas) pegas.push(`${repetidas} tarjeta(s) repetida(s)`);
    const largas = ts.filter((t) => t.dorso.length > 260);
    if (largas.length) avisos.push(`${largas.length} respuesta(s) larga(s) para memorizar`);
    const vacias = ts.filter((t) => norm(t.frente) === norm(t.dorso));
    if (vacias.length) pegas.push(`${vacias.length} tarjeta(s) con la respuesta igual a la pregunta`);
    pegas.push(...reglasTexto(ts.map((t) => `${t.frente} ${t.dorso}`).join("\n")));
    if (prueba.apuntes) {
      const fuera = inventados(ts.map((t) => t.dorso), prueba.apuntes);
      if (fuera.length) avisos.push(`números que no salen en los apuntes: ${fuera.join(", ")}`);
    }
    for (const t of ts) console.log(`  · ${t.frente} → ${t.dorso}`);
  }

  if (res.tipo === "esquema") {
    const e = res.esquema;
    if (!/^#\s/.test(e)) pegas.push("no empieza por el título (# …)");
    const secciones = (e.match(/^##\s/gm) ?? []).length;
    if (secciones < 3) pegas.push(`solo ${secciones} secciones`);
    if (!/\*\*[^*]+\*\*/.test(e)) pegas.push("sin conceptos en negrita");
    const cae = /^##\s*Lo que más cae[^\n]*\n([\s\S]*)$/im.exec(e);
    if (!cae) pegas.push('sin la sección "Lo que más cae"');
    else {
      const puntos = (cae[1].match(/^\s*([-*]|\d+[.)])\s/gm) ?? []).length;
      if (puntos < 3 || puntos > 6) avisos.push(`"Lo que más cae" con ${puntos} puntos (se piden 3-5)`);
    }
    pegas.push(...reglasTexto(e));
    if (prueba.apuntes) {
      const fuera = inventados([e], prueba.apuntes);
      if (fuera.length) avisos.push(`números que no salen en los apuntes: ${fuera.join(", ")}`);
    }
    console.log(e.split("\n").map((l) => "  | " + l).join("\n"));
  }

  for (const a of avisos) console.log("  AVISO: " + a);
  for (const p of pegas) console.log("  PEGA: " + p);
  if (!pegas.length) console.log("  ✅ Bien.");
  informe.push({ id: prueba.id, ok: !pegas.length, pegas, avisos, modelo: r.modelo });
}

console.log("\n" + "═".repeat(64) + "\nRESUMEN\n" + "═".repeat(64));
for (const x of informe) console.log(`${x.ok ? "✅" : "❌"} ${x.id.padEnd(24)} ${String(x.modelo).padEnd(24)}${x.pegas.length ? "\n     " + x.pegas.join("\n     ") : ""}${x.avisos?.length ? "\n     (aviso) " + x.avisos.join("\n     (aviso) ") : ""}`);
const malas = informe.filter((x) => !x.ok).length;
console.log(malas ? `\n${malas} de ${informe.length} con pegas.` : `\nTodas bien: ${informe.length} de ${informe.length}.`);
process.exit(malas ? 1 : 0);
