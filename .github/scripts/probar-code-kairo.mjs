/* KAIRO CODE DE PUNTA A PUNTA, CON LOS MODELOS DE VERDAD (24-12).
 *
 * probar-code.mjs pide la app a UN modelo suelto de OpenRouter. Esto la
 * pide a Kairo (/api/control/code): la misma cadena de modelos, el mismo
 * prompt y el mismo minuto de plazo que la pantalla de Code. Y la
 * compone igual: si se corta por tiempo, pide "sigue" como la pantalla.
 *
 * Después la USA, en dos sitios:
 *  - Dentro del marco aislado de la vista previa (con el vigía y la
 *    memoria de mentira), que es donde la ve quien la pide.
 *  - Como archivo descargado (file://), con la memoria de verdad, para
 *    ver si lo que guarda sigue ahí al volver a abrirla.
 *
 * Rellena los campos, pulsa los botones, lee los lienzos y mira si se
 * sale de la pantalla del móvil. Al final pide un CAMBIO sobre una de
 * ellas y comprueba que lo hace sin romper lo demás.
 *
 * Necesita KAIRO_URL y KAIRO_CRON_SECRET. No cobra créditos de nadie;
 * gasta la cuota de los modelos, como cualquier respuesta.
 */
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs/promises";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const RAIZ = path.resolve(AQUI, "../../kairo");
const SALIDA = path.resolve(AQUI, "../../salida-code");
const jiti = createJiti(fileURLToPath(import.meta.url), { interopDefault: true, alias: { "@": path.join(RAIZ, "src") } });

const { encargo, arreglo, cambio, seguir, SEGUIDAS, sinRepetir, sinVallas } = await jiti.import(path.join(RAIZ, "src/lib/code-encargo.ts"));
const { documentoHtml } = await jiti.import(path.join(RAIZ, "src/lib/chatear.ts"));
const { paraVistaPrevia } = await jiti.import(path.join(RAIZ, "src/lib/ejecutar.ts"));

const URL_KAIRO = (process.env.KAIRO_URL ?? "").trim().replace(/\/+$/, "");
const SECRETO = (process.env.KAIRO_CRON_SECRET ?? "").replace(/\s+/g, "");
const YA_HECHOS = process.env.YA_HECHOS; // carpeta con 1.html, 2.html…: repasar sin pedir nada

/* Las apps. Variadas a propósito: un formulario con cuentas, una lista
   que guarda, un juego con lienzo y teclado, un reloj y un conversor. */
const APPS = [
  { id: "notas", p: "Una calculadora de notas: añado asignaturas con su nota y sus créditos y me da la media ponderada." },
  { id: "tareas", p: "Una lista de tareas: escribo una tarea, la añado, la puedo marcar como hecha y borrar, y se guardan aunque cierre.", guarda: true },
  { id: "serpiente", p: "El juego de la serpiente con las flechas del teclado y botones en pantalla para el móvil, con puntuación y récord." },
  { id: "pomodoro", p: "Un temporizador pomodoro de 25 minutos de trabajo y 5 de descanso, con botones de empezar, pausar y reiniciar." },
  { id: "conversor", p: "Un conversor de unidades: kilómetros a millas, kilos a libras y grados Celsius a Fahrenheit." },
  /* Una grande a propósito: que no quepa en un minuto y haya que pedirle
     que siga, como hace la pantalla. Si sale bien, el "sigue" funciona. */
  { id: "memoria", p: "Un juego de memoria con parejas de cartas de emojis: tres niveles de dificultad (4x3, 4x4 y 6x5), cronómetro, contador de movimientos, animación al girar las cartas, sonidos hechos con Web Audio, pantalla de victoria con estrellas según los movimientos y una tabla de los 5 mejores tiempos de cada nivel guardada.", grande: true },
];
const CAMBIO = { app: "tareas", pedido: "Añade un botón para borrar todas las tareas hechas de golpe.", busca: /(borrar|eliminar|limpiar|quitar)[^<]{0,30}(hechas|completadas|terminadas)/i };

if (!YA_HECHOS && (!URL_KAIRO || !SECRETO)) {
  console.error("Faltan KAIRO_URL y KAIRO_CRON_SECRET (o YA_HECHOS=carpeta para repasar sin pedir).");
  process.exit(2);
}

async function preguntar(texto) {
  for (let intento = 0; intento < 2; intento++) {
    const r = await fetch(`${URL_KAIRO}/api/control/code`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SECRETO}`, "Content-Type": "application/json" },
      body: JSON.stringify({ texto }),
      signal: AbortSignal.timeout(75_000),
    }).catch((e) => ({ ok: false, status: 0, text: async () => String(e) }));
    if (r.ok) return r.json();
    const cuerpo = (await r.text()).slice(0, 200);
    if (r.status === 401 || r.status === 404 || r.status === 503 || intento === 1) return { texto: "", error: `HTTP ${r.status} ${cuerpo}` };
  }
}

/* Igual que la pantalla de Code (code/page.tsx, función `ronda`). */
async function pedirApp(primerTexto, pedida) {
  let todo = "";
  const rondas = [];
  let prompt = primerTexto;
  for (let vuelta = 0; vuelta <= SEGUIDAS; vuelta++) {
    const r = await preguntar(prompt);
    rondas.push({ modelo: r.modelo ?? "?", ms: r.ms ?? 0, cortado: !!r.cortado, chars: (r.texto ?? "").length, error: r.error, probados: r.probados });
    if (!r.texto) break;
    const antes = todo;
    todo = vuelta === 0 ? r.texto : antes + sinRepetir(antes, sinVallas(r.texto));
    if (!r.cortado) return { codigo: documentoHtml(vuelta === 0 ? todo : sinVallas(todo)), bruto: todo, rondas };
    if (vuelta === SEGUIDAS) break;
    prompt = seguir(pedida, todo);
  }
  return { codigo: null, bruto: todo, rondas, cortado: rondas.at(-1)?.cortado };
}

/* El mismo error llega por tres sitios (la consola, la excepción y el
   vigía de Kairo): se cuenta una vez. */
const normal = (t) => t.replace(/^(REVIENTA: |Uncaught )+/, "").replace(/ \(línea \d+\)$/, "").trim();
const distintos = (...listas) => new Set(listas.flat().map(normal)).size;

/* ---------- Usarla ---------- */
const pw = await import("playwright");
const navegador = await pw.chromium.launch();

const NUMEROS = ["7", "4", "8.5", "6", "3"];

async function usar(html, nombre) {
  const pegas = [];
  const notas = [];
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
  const errores = [];
  pagina.on("console", (m) => { if (m.type() === "error") errores.push(m.text().slice(0, 200)); });
  pagina.on("pageerror", (e) => errores.push("REVIENTA: " + String(e).slice(0, 200)));
  pagina.on("dialog", (d) => d.accept().catch(() => {}));

  /* EL MARCO, como en Code: aislado, sin allow-same-origin, con el vigía
     y la memoria de mentira dentro. Los avisos del vigía se recogen en la
     página de fuera, que es lo que hace Code para enseñar "se ha roto". */
  const vigia = [];
  await pagina.exposeFunction("__aviso", (t) => vigia.push(String(t).slice(0, 200)));
  await pagina.setContent(`<!doctype html><html><body style="margin:0">
    <iframe id="m" sandbox="allow-scripts allow-modals allow-forms" style="border:0;width:390px;height:844px"></iframe>
    <script>window.addEventListener("message", (e) => { if (e.data && e.data.kairo === "error") window.__aviso(e.data.texto); });</script>
  </body></html>`);
  await pagina.$eval("#m", (m, doc) => { m.srcdoc = doc; }, paraVistaPrevia(html, true));
  await pagina.waitForTimeout(1500);
  const marco = pagina.frames().find((f) => f !== pagina.mainFrame());
  if (!marco) { await pagina.close(); return { pegas: ["no se ha podido abrir el marco"], notas, errores, vigia }; }

  const retrato = () => marco.evaluate(() => ({
    texto: (document.body?.innerText || "").replace(/\s+/g, " ").trim(),
    ancho: document.documentElement.scrollWidth,
    lienzos: [...document.querySelectorAll("canvas")].map((c) => {
      try {
        const ctx = c.getContext("2d");
        if (!ctx || !c.width || !c.height) return -1;
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        const vistos = new Set();
        for (let i = 0; i < d.length && vistos.size < 8; i += 4 * 97) vistos.add(`${d[i]},${d[i + 1]},${d[i + 2]},${d[i + 3]}`);
        return vistos.size;
      } catch { return -2; }
    }),
    huella: [...document.querySelectorAll("canvas")].map((c) => { try { return c.toDataURL().length; } catch { return 0; } }).join(","),
  })).catch(() => null);

  const alAbrir = await retrato();
  await pagina.screenshot({ path: path.join(SALIDA, `${nombre}-1-abrir.png`) });
  if (!alAbrir || (!alAbrir.texto && !alAbrir.lienzos.length)) pegas.push("sale en blanco");
  if (alAbrir && alAbrir.ancho > 392) pegas.push(`en el móvil se sale de la pantalla (${alAbrir.ancho}px de ancho en 390)`);
  const erroresAlAbrir = distintos(errores, vigia);
  if (erroresAlAbrir) pegas.push(`${erroresAlAbrir} error(es) al abrir`);

  /* Rellenar lo que haya: números en los de número, texto en los de texto,
     la segunda opción en los desplegables. */
  const campos = await marco.locator("input:visible, textarea:visible, select:visible").all();
  let n = 0;
  for (const c of campos.slice(0, 10)) {
    const tipo = ((await c.getAttribute("type").catch(() => "")) || "").toLowerCase();
    const etiqueta = await c.evaluate((e) => e.tagName.toLowerCase()).catch(() => "");
    try {
      if (etiqueta === "select") {
        const opciones = await c.locator("option").count();
        if (opciones > 1) await c.selectOption({ index: 1 }, { timeout: 1500 });
      } else if (["checkbox", "radio", "range", "color", "file", "hidden", "submit", "button"].includes(tipo)) {
        continue;
      } else if (tipo === "number" || (await c.getAttribute("inputmode").catch(() => "")) === "decimal") {
        await c.fill(NUMEROS[n++ % NUMEROS.length], { timeout: 1500 });
      } else {
        await c.fill(`Prueba ${n++ + 1}`, { timeout: 1500 });
      }
    } catch { /* uno que no se deja: siguiente */ }
  }
  if (campos.length) notas.push(`${campos.length} campo(s) rellenados`);

  /* Pulsar los botones, de uno en uno, mirando si alguno rompe algo.
     Primero los de añadir/calcular/empezar, que son los que importan. */
  const IMPORTANTE = /a[ñn]adir|agregar|calcular|convertir|empezar|iniciar|comenzar|jugar|start|guardar|\+/i;
  const PELIGRO = /borrar todo|reiniciar todo|vaciar/i;
  const botones = await marco.locator("button:visible, input[type=button]:visible, input[type=submit]:visible").all();
  const textos = await Promise.all(botones.map((b) => b.innerText().catch(() => "").then((t) => t || b.getAttribute("value").catch(() => "") || b.getAttribute("aria-label").catch(() => ""))));
  const orden = botones.map((b, i) => ({ b, t: (textos[i] || "").trim() })).sort((a, b) => Number(IMPORTANTE.test(b.t)) - Number(IMPORTANTE.test(a.t)));
  const antesDePulsar = distintos(errores, vigia);
  const pulsados = [];
  /* Se mira DESPUÉS DE CADA botón si cambió algo. Mirar solo al final
     engaña: Empezar, Pausar y Reiniciar seguidos dejan un temporizador
     exactamente como estaba, y parecía que no hacía nada. */
  let algunoCambia = false;
  let previo = alAbrir;
  const ARRANCA = /empezar|iniciar|comenzar|jugar|start|play/i;
  for (const { b, t } of orden.slice(0, 8)) {
    if (PELIGRO.test(t)) continue;
    const ok = await b.click({ timeout: 2000 }).then(() => true).catch(() => false);
    if (!ok) continue;
    pulsados.push(t || "(sin texto)");
    // Lo que arranca algo (un reloj, un juego) necesita un segundo para notarse.
    await pagina.waitForTimeout(ARRANCA.test(t) ? 1300 : 350);
    const ahora = await retrato();
    if (ahora && previo && (ahora.texto !== previo.texto || ahora.huella !== previo.huella)) algunoCambia = true;
    /* Un juego que se acaba solo nada más darle a empezar, sin tocar
       nada, es un juego que no se puede jugar. */
    if (ARRANCA.test(t) && ahora && /fin del juego|game over|has perdido|has chocado|ha chocado/i.test(ahora.texto) && !/fin del juego|game over|has perdido|chocado/i.test(previo?.texto ?? "")) {
      pegas.push(`se acaba solo nada más pulsar "${t}", sin tocar nada`);
    }
    previo = ahora ?? previo;
  }
  for (const tecla of ["Enter", "Space", "ArrowUp", "ArrowRight", "ArrowDown"]) {
    await pagina.keyboard.press(tecla).catch(() => {});
    await pagina.waitForTimeout(200);
  }
  await pagina.waitForTimeout(1800);
  const despues = await retrato();
  await pagina.screenshot({ path: path.join(SALIDA, `${nombre}-2-usar.png`) });
  notas.push(`pulsado: ${pulsados.join(" · ") || "(nada)"}`);

  const nuevos = distintos(errores, vigia) - antesDePulsar;
  if (nuevos > 0) pegas.push(`${nuevos} error(es) al usarla`);
  if (!botones.length && !campos.length && !(alAbrir?.lienzos.length)) pegas.push("no tiene nada que tocar");
  if (alAbrir && despues) {
    const cambio = algunoCambia || despues.texto !== alAbrir.texto || despues.huella !== alAbrir.huella;
    if (!cambio && (botones.length || campos.length)) pegas.push("usarla no cambia nada en la pantalla");
    const muertos = despues.lienzos.filter((x) => x >= 0 && x <= 1).length;
    if (muertos) pegas.push(`lienzo de un solo color después de usarla (${muertos})`);
    if (/\bNaN\b|undefined|\[object Object\]|Infinity/.test(despues.texto)) pegas.push(`enseña "${despues.texto.match(/\bNaN\b|undefined|\[object Object\]|Infinity/)[0]}" en pantalla`);
    if (despues.ancho > 392) pegas.push(`al usarla se sale de la pantalla (${despues.ancho}px)`);
    notas.push(`pantalla después: ${despues.texto.slice(0, 220)}`);
  }
  await pagina.close();
  return { pegas, notas, errores, vigia };
}

/* Lo que guarda, ¿sigue ahí al volver? En el archivo descargado, que es
   donde la memoria es de verdad. */
async function guarda(html, nombre) {
  const archivo = path.join(SALIDA, `${nombre}.html`);
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
  pagina.on("dialog", (d) => d.accept().catch(() => {}));
  await pagina.goto(`file://${archivo}`);
  await pagina.waitForTimeout(800);
  const campo = pagina.locator("input[type=text]:visible, input:not([type]):visible, textarea:visible").first();
  const marca = "Comprar pan 4821";
  try {
    await campo.fill(marca, { timeout: 2000 });
    await campo.press("Enter");
    await pagina.waitForTimeout(300);
    if (!(await pagina.content()).includes(marca)) {
      const boton = pagina.locator("button:visible").filter({ hasText: /a[ñn]adir|agregar|\+|guardar|crear/i }).first();
      await boton.click({ timeout: 2000 });
    }
  } catch { /* abajo se ve */ }
  await pagina.waitForTimeout(400);
  const antes = (await pagina.innerText("body").catch(() => "")).includes(marca);
  await pagina.reload();
  await pagina.waitForTimeout(800);
  const despues = (await pagina.innerText("body").catch(() => "")).includes(marca);
  await pagina.close();
  if (!antes) return "no se ha podido añadir una tarea escribiendo y pulsando Enter o Añadir";
  if (!despues) return "lo añadido NO sigue al volver a abrirla (no guarda)";
  return null;
}

/* ---------- Reglas del encargo ---------- */
function reglas(codigo) {
  const p = [];
  if (!/<html/i.test(codigo)) p.push("no es un HTML entero");
  if (!/<\/html>\s*$/i.test(codigo.trim())) p.push("no acaba en </html> (¿cortada?)");
  if (/<script[^>]+src\s*=\s*["']https?:/i.test(codigo)) p.push("carga un script de internet");
  if (/<link[^>]+href\s*=\s*["']https?:/i.test(codigo)) p.push("carga estilos de internet");
  if (/@import\s+url\(\s*["']?https?:/i.test(codigo)) p.push("importa una fuente de internet");
  if (/\b(fetch|XMLHttpRequest)\s*\(/.test(codigo)) p.push("llama a internet");
  if (!/<meta[^>]+viewport/i.test(codigo)) p.push("sin meta viewport (en el móvil se ve diminuta)");
  if (/<html[^>]*lang=["']en/i.test(codigo)) p.push('lang="en" (está en español)');
  return p;
}

/* ---------- Venga ---------- */
await fs.mkdir(SALIDA, { recursive: true });
const informe = [];
const codigos = {};

for (const app of APPS) {
  console.log("\n" + "═".repeat(64) + `\n${app.id.toUpperCase()}: ${app.p}\n` + "═".repeat(64));
  let codigo, rondas = [];
  if (YA_HECHOS) {
    codigo = await fs.readFile(path.join(YA_HECHOS, `${app.id}.html`), "utf8").catch(() => null);
  } else {
    const r = await pedirApp(encargo(app.p), app.p);
    codigo = r.codigo;
    rondas = r.rondas;
    for (const [i, x] of rondas.entries()) console.log(`  ronda ${i + 1}: ${x.modelo} · ${(x.ms / 1000).toFixed(1)} s · ${x.chars} caracteres${x.cortado ? " · CORTADA" : ""}${x.error ? ` · ${x.error}` : ""}${x.probados?.length > 1 ? ` · probados: ${x.probados.join(", ")}` : ""}`);
    if (!codigo) {
      await fs.writeFile(path.join(SALIDA, `${app.id}-respuesta.txt`), r.bruto ?? "", "utf8");
      console.log(`  !! Sin archivo. Empieza: ${(r.bruto ?? "").slice(0, 300).replace(/\s+/g, " ")}`);
      informe.push({ app: app.id, ok: false, pegas: [r.cortado ? "se cortó por tiempo incluso siguiendo 3 veces" : "no devolvió un archivo"], modelo: rondas[0]?.modelo, rondas: rondas.length });
      continue;
    }
  }
  if (!codigo) { informe.push({ app: app.id, ok: false, pegas: ["no hay archivo"] }); continue; }
  codigos[app.id] = codigo;
  await fs.writeFile(path.join(SALIDA, `${app.id}.html`), codigo, "utf8");

  const pegas = reglas(codigo);
  const uso = await usar(codigo, app.id);
  pegas.push(...uso.pegas);
  if (app.guarda) { const g = await guarda(codigo, app.id); if (g) pegas.push(g); }
  for (const nota of uso.notas) console.log("  · " + nota);
  for (const e of new Set([...uso.errores, ...uso.vigia].map(normal))) console.log("  JS: " + e);
  for (const p of pegas) console.log("  PEGA: " + p);

  /* EL BOTÓN DE ARREGLAR. Si se ha roto, se hace lo que haría quien la
     pidió en Code: pulsar "Arreglar", que le manda al modelo el error
     que cazó el vigía y el archivo entero. Y se vuelve a usar. */
  const fallo = uso.vigia[0] ?? uso.errores[0];
  if (fallo && !YA_HECHOS) {
    console.log(`  → Pulso «Arreglar» con: ${normal(fallo)}`);
    const r = await pedirApp(arreglo(codigo, fallo), app.p);
    for (const [i, x] of r.rondas.entries()) console.log(`    ronda ${i + 1}: ${x.modelo} · ${(x.ms / 1000).toFixed(1)} s · ${x.chars} caracteres${x.cortado ? " · CORTADA" : ""}`);
    if (!r.codigo) {
      console.log("    ❌ El arreglo no devolvió un archivo.");
    } else {
      await fs.writeFile(path.join(SALIDA, `${app.id}-arreglada.html`), r.codigo, "utf8");
      const otra = await usar(r.codigo, `${app.id}-arreglada`);
      const resto = [...reglas(r.codigo), ...otra.pegas];
      for (const e of new Set([...otra.errores, ...otra.vigia].map(normal))) console.log("    JS: " + e);
      if (resto.length) console.log(`    ❌ Sigue con pegas: ${resto.join(" · ")}`);
      else console.log("    ✅ Arreglada: ya no da errores.");
      informe.push({ app: `${app.id} (arreglo)`, ok: !resto.length, pegas: resto, modelo: r.rondas[0]?.modelo, rondas: r.rondas.length });
    }
  }
  if (!pegas.length) console.log("  ✅ Bien: arranca, se usa y no da errores.");
  informe.push({ app: app.id, ok: !pegas.length, pegas, modelo: rondas[0]?.modelo, rondas: rondas.length, kb: Math.round(codigo.length / 1024) });
}

/* El cambio sobre una app ya hecha: que lo haga y no rompa lo demás. */
if (codigos[CAMBIO.app] && !YA_HECHOS) {
  console.log("\n" + "═".repeat(64) + `\nCAMBIO en ${CAMBIO.app}: ${CAMBIO.pedido}\n` + "═".repeat(64));
  const r = await pedirApp(cambio(codigos[CAMBIO.app], CAMBIO.pedido), CAMBIO.pedido);
  for (const [i, x] of r.rondas.entries()) console.log(`  ronda ${i + 1}: ${x.modelo} · ${(x.ms / 1000).toFixed(1)} s · ${x.chars} caracteres${x.cortado ? " · CORTADA" : ""}${x.error ? ` · ${x.error}` : ""}`);
  const pegas = [];
  if (!r.codigo) pegas.push(r.cortado ? "el cambio se cortó por tiempo" : "el cambio no devolvió un archivo");
  else {
    await fs.writeFile(path.join(SALIDA, `${CAMBIO.app}-cambiada.html`), r.codigo, "utf8");
    pegas.push(...reglas(r.codigo));
    if (!CAMBIO.busca.test(r.codigo)) pegas.push("no se ve el botón pedido");
    const uso = await usar(r.codigo, `${CAMBIO.app}-cambiada`);
    pegas.push(...uso.pegas);
    const g = await guarda(r.codigo, `${CAMBIO.app}-cambiada`);
    if (g) pegas.push(g);
    for (const e of new Set([...uso.errores, ...uso.vigia].map(normal))) console.log("  JS: " + e);
  }
  for (const p of pegas) console.log("  PEGA: " + p);
  if (!pegas.length) console.log("  ✅ Bien: hace el cambio y lo demás sigue funcionando.");
  informe.push({ app: `${CAMBIO.app} (cambio)`, ok: !pegas.length, pegas, modelo: r.rondas[0]?.modelo, rondas: r.rondas.length });
}

await navegador.close();

console.log("\n" + "═".repeat(64) + "\nRESUMEN\n" + "═".repeat(64));
for (const x of informe) console.log(`${x.ok ? "✅" : "❌"} ${x.app.padEnd(18)} ${String(x.modelo ?? "").padEnd(26)} ${x.rondas ? `${x.rondas} ronda(s)` : ""} ${x.kb ? `${x.kb} KB` : ""}${x.pegas.length ? "\n     " + x.pegas.join("\n     ") : ""}`);
await fs.writeFile(path.join(SALIDA, "informe.json"), JSON.stringify(informe, null, 2));
const malas = informe.filter((x) => !x.ok).length;
console.log(malas ? `\n${malas} de ${informe.length} con pegas.` : `\nTodas bien: ${informe.length} de ${informe.length}.`);
process.exit(malas ? 1 : 0);
