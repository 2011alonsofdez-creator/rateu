/* PROBAR KAIRO COMO UN USUARIO (26-12).
 *
 * Lo lanza el workflow "Probar Kairo como un usuario" contra la web
 * publicada. Sin cuenta: portada, páginas públicas, la caja de probar.
 * Con una cuenta de usar y tirar (ver /api/control/usuario-prueba): el
 * chat con preguntas de verdad, seguimiento, y las demás pantallas.
 * Apunta todo lo raro (errores de consola, peticiones fallidas, cosas que
 * se salen de la pantalla del móvil, respuestas lentas o vacías) y saca
 * capturas. La cuenta se borra al final pase lo que pase. */
import { chromium, devices } from "playwright";
import { writeFileSync, mkdirSync, appendFileSync } from "node:fs";

const BASE = (process.env.KAIRO_URL || "").trim().replace(/\/+$/, "");
const SECRETO = (process.env.KAIRO_CRON_SECRET || "").trim();
const DIR = "capturas";
mkdirSync(DIR, { recursive: true });
const informe = [];
const problemas = [];
const nota = (t) => { console.log(t); informe.push(t); };
const mal = (t) => { console.log("❌ " + t); problemas.push(t); informe.push("❌ " + t); };

async function control(accion) {
  const r = await fetch(`${BASE}/api/control/usuario-prueba`, {
    method: "POST",
    headers: { authorization: `Bearer ${SECRETO}`, "content-type": "application/json" },
    body: JSON.stringify({ accion }),
  });
  return r.json();
}

function vigilar(page, donde) {
  page.on("console", (m) => {
    if (m.type() === "error" && !/favicon|Download the React DevTools|status of 404/i.test(m.text())) mal(`[${donde}] error de consola: ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => mal(`[${donde}] error de JavaScript: ${String(e).slice(0, 200)}`));
  page.on("response", (r) => {
    if (r.status() >= 500 && r.url().startsWith(BASE)) mal(`[${donde}] ${r.status()} en ${r.url().replace(BASE, "")}`);
  });
}

async function seSale(page, donde) {
  const ancho = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (ancho[0] > ancho[1] + 2) mal(`[${donde}] en el móvil la página se sale por los lados (${ancho[0]} px de ${ancho[1]})`);
}

const navegador = await chromium.launch();
try {
  /* ── 1. SIN CUENTA, EN EL MÓVIL ── */
  const movil = await navegador.newContext({ ...devices["iPhone 13"], locale: "es-ES" });
  const p = await movil.newPage();
  vigilar(p, "sin cuenta");
  for (const ruta of ["/", "/entrar", "/registro", "/recuperar", "/precios", "/legal", "/no-existe-esto"]) {
    const t = Date.now();
    const r = await p.goto(BASE + ruta, { waitUntil: "networkidle", timeout: 45000 }).catch((e) => (mal(`${ruta} no carga: ${e}`), null));
    if (!r) continue;
    const ms = Date.now() - t;
    nota(`${ruta}: ${r.status()} en ${ms} ms`);
    if (r.status() >= 400 && ruta !== "/no-existe-esto") mal(`${ruta} da ${r.status()}`);
    if (ms > 6000) mal(`${ruta} tarda ${ms} ms en cargar`);
    await seSale(p, ruta);
    await p.screenshot({ path: `${DIR}/movil${ruta.replace(/\//g, "_") || "_inicio"}.png`, fullPage: true });
  }

  // Enlaces de la portada que no llevan a ningún sitio.
  await p.goto(BASE + "/", { waitUntil: "networkidle" });
  const enlaces = [...new Set(await p.$$eval("a[href^='/']", (as) => as.map((a) => a.getAttribute("href"))))].slice(0, 30);
  for (const h of enlaces) {
    const r = await fetch(BASE + h, { redirect: "manual" }).catch(() => null);
    if (!r || r.status >= 400) mal(`enlace roto en la portada: ${h} (${r?.status ?? "no contesta"})`);
  }
  nota(`enlaces internos de la portada revisados: ${enlaces.length}`);

  /* ── 2. CON CUENTA ── */
  const cuenta = await control("crear");
  if (!cuenta.ruta) {
    mal(`no se ha podido crear la cuenta de prueba: ${cuenta.error}`);
  } else {
    for (const [nombre, ctxOpts] of [
      ["ordenador", { viewport: { width: 1366, height: 860 }, locale: "es-ES" }],
    ]) {
      const ctx = await navegador.newContext(ctxOpts);
      const c = await ctx.newPage();
      vigilar(c, `chat (${nombre})`);
      await c.goto(BASE + cuenta.ruta, { waitUntil: "networkidle", timeout: 45000 });
      if (!c.url().includes("/chat")) mal(`el enlace de entrar no deja en el chat, deja en ${c.url().replace(BASE, "")}`);
      else nota("entrar con el enlace del correo → chat ✅");
      await c.screenshot({ path: `${DIR}/chat_vacio.png` });

      const preguntas = [
        "hola",
        "quien gano el ultimo mundial de futbol masculino",
        "resuelve 2x + 3 = 11 paso a paso",
        "y si fuera 2x - 3 = 11?",
        "hazme un esquema de la fotosintesis pa un examen",
        "recomiendame pelis de navidad",
        "q tiempo va a hacer mañana en madrid",
        "cuanto es 50 euros en dolares",
        "explicame q es un agujero negro como si tuviera 10 años",
      ];
      let hechas = 0;
      for (const q of preguntas) {
        const caja = c.locator("textarea").last();
        await caja.click();
        await caja.fill(q);
        const t = Date.now();
        await caja.press("Enter");
        /* «Regenerar» solo está en la ÚLTIMA respuesta y desaparece mientras
           Kairo escribe: se espera a que se vaya y a que vuelva. */
        let ok = true;
        await c.waitForFunction(() => !document.querySelector('button[aria-label="Regenerar"]'), null, { timeout: 15000 }).catch(() => {});
        try {
          await c.waitForFunction(() => Boolean(document.querySelector('button[aria-label="Regenerar"]')), null, { timeout: 90000 });
        } catch {
          ok = false;
        }
        const ms = Date.now() - t;
        await c.waitForTimeout(1500);
        const texto = await c.evaluate(() => {
          const bs = [...document.querySelectorAll('button[aria-label="Regenerar"]')];
          const ult = bs[bs.length - 1];
          let n = ult;
          for (let i = 0; i < 8 && n; i++) {
            n = n.parentElement;
            if (n && n.innerText.length > 80) break;
          }
          return n ? n.innerText : "";
        });
        hechas++;
        await c.screenshot({ path: `${DIR}/chat_${String(hechas).padStart(2, "0")}.png`, fullPage: false });
        if (!ok) { mal(`«${q}»: sin respuesta en 90 s`); continue; }
        const resumen = texto.replace(/\s+/g, " ").slice(0, 260);
        nota(`«${q}» → ${ms} ms · ${texto.length} letras · ${resumen}`);
        if (ms > 30000) mal(`«${q}» tarda ${Math.round(ms / 1000)} s`);
        if (texto.length < 20) mal(`«${q}»: respuesta vacía o casi`);
        if (/no he podido|error|algo ha fallado|cuota|429|inténtalo de nuevo/i.test(texto)) mal(`«${q}»: la respuesta tiene un aviso o error: ${resumen}`);
      }

      for (const ruta of ["/ajustes", "/estudio", "/memoria", "/coworks", "/code", "/mentes", "/conectores", "/paperwork", "/team", "/gist"]) {
        const t = Date.now();
        const r = await c.goto(BASE + ruta, { waitUntil: "networkidle", timeout: 45000 }).catch((e) => (mal(`${ruta} no carga: ${e}`), null));
        if (!r) continue;
        nota(`${ruta} (con cuenta): ${r.status()} en ${Date.now() - t} ms`);
        if (r.status() >= 400) mal(`${ruta} da ${r.status()} con sesión`);
        await c.screenshot({ path: `${DIR}/app${ruta.replace(/\//g, "_")}.png`, fullPage: true });
      }

      // Lo mismo en el móvil, con la sesión ya abierta.
      const m2 = await navegador.newContext({ ...devices["iPhone 13"], locale: "es-ES", storageState: await ctx.storageState() });
      const pm = await m2.newPage();
      vigilar(pm, "con cuenta (móvil)");
      for (const ruta of ["/chat", "/ajustes", "/estudio"]) {
        await pm.goto(BASE + ruta, { waitUntil: "networkidle" }).catch(() => {});
        await seSale(pm, `${ruta} con cuenta`);
        await pm.screenshot({ path: `${DIR}/movil_cuenta${ruta.replace(/\//g, "_")}.png`, fullPage: true });
      }
    }
  }
} catch (e) {
  mal(`la prueba se ha roto: ${String(e).slice(0, 300)}`);
} finally {
  const b = await control("borrar").catch((e) => ({ error: String(e) }));
  nota(`cuenta de prueba borrada: ${JSON.stringify(b)}`);
  await navegador.close();
  const md = `## Problemas (${problemas.length})\n\n${problemas.map((x) => `- ${x}`).join("\n") || "ninguno"}\n\n## Todo\n\n${informe.map((x) => `- ${x}`).join("\n")}\n`;
  writeFileSync("informe.md", md);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
}
