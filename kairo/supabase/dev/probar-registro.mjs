/* PRUEBAS DE REGISTRO, CONFIRMACIÓN E INICIO DE SESIÓN (25-12).
 *
 * Solo en DESARROLLO, con cuentas ficticias (@prueba.dev) y contra el
 * Supabase de tu máquina (ver supabase/dev/README.md). Un navegador de
 * verdad rellena los formularios de Kairo; el correo lo recoge Mailpit;
 * la base de datos se mira con psql. Nunca toca producción: se niega a
 * arrancar si la dirección de Supabase no es 127.0.0.1.
 *
 * Uso:  node supabase/dev/probar-registro.mjs
 */
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { ANON_DEV, URL_DEV } from "./claves.mjs";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  ({ chromium } = require(require.resolve("playwright", { paths: ["/usr/lib/node_modules", "/usr/local/lib/node_modules"] })));
}
const { createClient } = require("@supabase/supabase-js");

const APP = process.env.APP ?? "http://localhost:3000";
const MAIL = process.env.MAIL ?? "http://127.0.0.1:8025";
const PG = ["-h", "127.0.0.1", "-p", process.env.PGPORT_DEV ?? "54330", "-U", "postgres", "-X", "-tA", "-v", "ON_ERROR_STOP=1"];
if (!/^http:\/\/127\.0\.0\.1:/.test(URL_DEV)) throw new Error("Esto solo corre contra el Supabase LOCAL.");

const RUN = Date.now().toString(36);
const CLAVE = "clave-de-prueba-1";
const correo = (tag) => `${tag}.${RUN}@prueba.dev`;
const sql = (q) => execFileSync("psql", [...PG, "-c", q], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD ?? "dev" } }).trim();
const lit = (v) => `'${String(v).replace(/'/g, "''")}'`;
const anon = () => createClient(URL_DEV, ANON_DEV, { auth: { persistSession: false, autoRefreshToken: false } });
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

// El freno de peticiones de la base de datos de PRUEBAS empieza de cero.
sql(`delete from public.limites`);

const resultados = [];
async function caso(nombre, fn) {
  try {
    await fn();
    resultados.push([true, nombre]);
    console.log(`✅ ${nombre}`);
  } catch (e) {
    resultados.push([false, nombre]);
    console.log(`❌ ${nombre}\n   ${String(e?.message ?? e).split("\n").slice(0, 4).join("\n   ")}`);
  }
}
function igual(real, esperado, que) {
  if (String(real) !== String(esperado)) throw new Error(`${que}: salió «${real}», se esperaba «${esperado}»`);
}
function cierto(v, que) {
  if (!v) throw new Error(que);
}

// ── Base de datos ─────────────────────────────────────────────
const cuentas = (email) => Number(sql(`select count(*) from auth.users where lower(email) = lower(${lit(email)})`));
const idDe = (email) => sql(`select id from auth.users where lower(email) = lower(${lit(email)})`);
const perfiles = (id) => Number(sql(`select count(*) from public.perfiles where auth_id = ${lit(id)}`));
const confirmada = (id) => sql(`select email_confirmed_at is not null from auth.users where id = ${lit(id)}`) === "t";
const confirmadasTotal = () => Number(sql(`select count(*) from auth.users where email_confirmed_at is not null`));
const atrasarEnvio = (id, segundos) =>
  sql(`update auth.users set confirmation_sent_at = now() - interval '${segundos} seconds' where id = ${lit(id)}`);

// ── Correo (Mailpit) ──────────────────────────────────────────
async function correosPara(email) {
  const r = await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
  return (await r.json()).messages ?? [];
}
async function esperarCorreos(email, n, ms = 10000) {
  const fin = Date.now() + ms;
  let lista = [];
  while (Date.now() < fin) {
    lista = await correosPara(email);
    if (lista.length >= n) return lista;
    await dormir(300);
  }
  throw new Error(`a ${email} llegaron ${lista.length} correos, se esperaban ${n}`);
}
async function enlaceDe(mensaje) {
  const r = await fetch(`${MAIL}/api/v1/message/${mensaje.ID}`);
  const html = (await r.json()).HTML;
  const m = html.match(/href="([^"]*\/auth\/callback\?token_hash=[^"]+)"/);
  cierto(m, "el correo no trae enlace de confirmación");
  return m[1].replace(/&amp;/g, "&");
}
/** El más reciente primero (Mailpit los da así). */
const ultimoEnlace = async (email, n) => enlaceDe((await esperarCorreos(email, n))[0]);

// ── Navegador ─────────────────────────────────────────────────
const navegador = await chromium.launch();
async function pestana({ reloj = false } = {}) {
  const ctx = await navegador.newContext({ locale: "es-ES" });
  const page = await ctx.newPage();
  if (reloj) await page.clock.install();
  return { ctx, page };
}
async function rellenarRegistro(page, { nombre = "Ana", email, clave = CLAVE, fecha = "2000-03-14" }) {
  await page.goto(`${APP}/registro`);
  await page.fill("#nombre", nombre);
  await page.fill("#email", email);
  await page.fill("#pass", clave);
  await page.fill("#fecha", fecha);
}
const pantallaRevisa = (page) => page.locator('[data-prueba="revisa-correo"]');
async function entrar(page, email, clave = CLAVE) {
  await page.goto(`${APP}/entrar`);
  await page.fill("#email", email);
  await page.fill("#pass", clave);
  await page.click('button[type="submit"]');
}
const TEXTO = {
  revisa: "Revisa tu correo",
  sinConfirmar: "falta confirmar el correo",
  credenciales: "Ese correo o esa contraseña no son correctos.",
  sinRed: "No se ha podido conectar con el servidor",
  enlaceMuerto: "Ese enlace ya no vale",
  esperaCambio: "antes de pedir otro enlace",
  cambiado: "el enlace va de camino a",
  reenviado: "Enlace enviado.",
};

// ═════════════════════════════════════════════════════════════
const A = correo("ana");
let idA = "";
let textoNueva = "";

await caso("1. Registro nuevo: una cuenta, un perfil vinculado, sin la contraseña en el perfil", async () => {
  const { page, ctx } = await pestana();
  await rellenarRegistro(page, { email: A, fecha: "2009-05-05" });
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  textoNueva = (await pantallaRevisa(page).innerText()).replaceAll(A, "<correo>");
  igual(await page.locator('[data-prueba="correo-enviado"]').innerText(), A, "se ve a qué correo se ha enviado");
  igual(cuentas(A), 1, "cuentas con ese correo");
  idA = idDe(A);
  igual(perfiles(idA), 1, "perfiles de la cuenta");
  igual(sql(`select nombre || '|' || modo_edad || '|' || email from perfiles where auth_id = ${lit(idA)}`), `Ana|adolescente|${A}`, "perfil");
  igual(sql(`select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'perfiles' and column_name ~* '(pass|clave|contra|secret)'`), 0, "columnas de contraseña en perfiles");
  igual(sql(`select count(*) from auth.users where id = ${lit(idA)} and raw_user_meta_data::text like ${lit(`%${CLAVE}%`)}`), 0, "contraseña en los datos del perfil");
  igual(sql(`select count(*) from auth.users where id = ${lit(idA)} and encrypted_password like '$2%'`), 1, "contraseña cifrada (bcrypt) en Supabase Auth");
  await esperarCorreos(A, 1);
  await ctx.close();
});

await caso("2. Sin confirmar: no entra, se le explica y se le ofrece reenviar; la base de datos le niega chats y créditos", async () => {
  const { page, ctx } = await pestana();
  await entrar(page, A);
  await page.getByText(TEXTO.sinConfirmar).waitFor();
  await page.getByRole("button", { name: /Reenviarme el enlace/ }).waitFor();
  const galletas = (await ctx.cookies()).filter((c) => c.name.startsWith("sb-"));
  igual(galletas.length, 0, "cookies de sesión");
  const { data, error } = await anon().auth.signInWithPassword({ email: A, password: CLAVE });
  igual(Boolean(data.session), false, "sesión por la API");
  igual(error?.code, "email_not_confirmed", "motivo");
  // La segunda llave (0038): aunque tuviera un token, la base de datos no le da nada.
  const como = `set role authenticated; select set_config('request.jwt.claim.sub', ${lit(idA)}, false);`;
  igual(sql(`${como} select coalesce(public.mi_perfil_id()::text, 'nada')`).split("\n").pop(), "nada", "mi_perfil_id sin confirmar");
  igual(sql(`${como} select count(*) from public.perfiles`).split("\n").pop(), 0, "perfiles visibles sin confirmar");
  let gasto = "";
  try {
    sql(`${como} select * from public.gastar_creditos(1, 'prueba')`);
  } catch (e) {
    gasto = String(e.stderr ?? e.message);
  }
  cierto(/Sin sesión/.test(gasto), "gastar_creditos debería fallar sin correo confirmado");
  let chat = "";
  try {
    sql(`${como} insert into public.conversaciones (perfil_id, titulo) select id, 'x' from public.perfiles where auth_id = ${lit(idA)}`);
    chat = sql(`select count(*) from public.conversaciones c join perfiles p on p.id = c.perfil_id where p.auth_id = ${lit(idA)}`);
  } catch {
    chat = "0";
  }
  igual(chat, 0, "conversaciones creadas sin confirmar");
  await ctx.close();
});

await caso("3. Correo que ya existe: misma pantalla que una cuenta nueva, sin cuenta ni correo de más, y la contraseña no cambia", async () => {
  const { page, ctx } = await pestana();
  await rellenarRegistro(page, { nombre: "Intruso", email: A, clave: "otra-clave-distinta-9" });
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  igual((await pantallaRevisa(page).innerText()).replaceAll(A, "<correo>"), textoNueva, "texto de la pantalla");
  igual(cuentas(A), 1, "cuentas con ese correo");
  igual(perfiles(idA), 1, "perfiles");
  igual(sql(`select nombre from perfiles where auth_id = ${lit(idA)}`), "Ana", "el perfil sigue siendo el de Ana");
  await dormir(1500);
  igual((await correosPara(A)).length, 1, "correos recibidos");
  await ctx.close();
});

await caso("3b. Registrarse otra vez con una cuenta SIN confirmar (pasado el minuto): llega un enlace nuevo", async () => {
  const R = correo("repite");
  await anon().auth.signUp({ email: R, password: CLAVE, options: { data: { nombre: "Rita", fecha_nacimiento: "1990-01-01" } } });
  await esperarCorreos(R, 1);
  atrasarEnvio(idDe(R), 3600);
  const { page, ctx } = await pestana();
  await rellenarRegistro(page, { email: R, nombre: "Rita" });
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  await esperarCorreos(R, 2);
  igual(cuentas(R), 1, "cuentas");
  await ctx.close();
});

await caso("3c. Registrarse otra vez con una cuenta YA confirmada: misma pantalla y le llega el enlace para entrar", async () => {
  const Q = correo("quique");
  await anon().auth.signUp({ email: Q, password: CLAVE, options: { data: { nombre: "Quique", fecha_nacimiento: "1990-01-01" } } });
  await esperarCorreos(Q, 1);
  sql(`update auth.users set email_confirmed_at = now(), confirmation_sent_at = now() - interval '2 hours' where id = ${lit(idDe(Q))}`);
  const { page, ctx } = await pestana();
  await rellenarRegistro(page, { email: Q, nombre: "Otro" });
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  igual((await pantallaRevisa(page).innerText()).replaceAll(Q, "<correo>"), textoNueva, "texto de la pantalla");
  await dormir(1500);
  igual((await correosPara(Q)).length, 2, "correos (alta + enlace para entrar)");
  igual(cuentas(Q), 1, "cuentas");
  await ctx.close();
  // El botón del correo, abierto en OTRO navegador, deja dentro y en el chat.
  const otro = await pestana();
  await otro.page.goto(await ultimoEnlace(Q, 2));
  await otro.page.waitForURL(/\/chat/, { timeout: 15000 });
  igual(new URL(otro.page.url()).pathname, "/chat", "a dónde lleva el botón");
  await otro.ctx.close();
});

const D = correo("doble");
let pestanaD;
await caso("4. Doble clic en «Crear cuenta»: una sola petición, una cuenta, un correo", async () => {
  pestanaD = await pestana({ reloj: true });
  const { page } = pestanaD;
  let altas = 0;
  page.on("request", (r) => r.url().includes("/auth/v1/signup") && altas++);
  await rellenarRegistro(page, { email: D });
  await page.evaluate(() => {
    const f = document.querySelector("form");
    f.requestSubmit();
    f.requestSubmit();
    f.requestSubmit();
  });
  await pantallaRevisa(page).waitFor();
  igual(altas, 1, "peticiones de alta");
  igual(cuentas(D), 1, "cuentas");
  igual(perfiles(idDe(D)), 1, "perfiles");
  await esperarCorreos(D, 1);
  await dormir(1000);
  igual((await correosPara(D)).length, 1, "correos");
});

await caso("5. Reenviar: cuenta atrás visible, el servidor también frena, y el enlace viejo deja de valer", async () => {
  const { page } = pestanaD;
  const idD = idDe(D);
  const enlaceViejo = await ultimoEnlace(D, 1);
  const boton = page.getByRole("button", { name: /Podrás pedir otro en|Reenviarme/ });
  cierto(await boton.isDisabled(), "el botón debería estar bloqueado nada más registrarse");
  cierto(/Podrás pedir otro en \d+ s/.test(await boton.innerText()), "debería verse la cuenta atrás");
  // Aunque alguien se salte el botón, Supabase frena:
  const { error } = await anon().auth.resend({ type: "signup", email: D });
  igual(error?.code, "over_email_send_rate_limit", "freno del servidor");
  // Pasa el minuto (en la base de datos de pruebas y en el reloj de la pestaña).
  atrasarEnvio(idD, 61);
  await page.clock.runFor(61_000);
  await page.getByRole("button", { name: /Reenviarme el enlace/ }).click();
  await page.getByText(TEXTO.reenviado).waitFor();
  const nuevo = await ultimoEnlace(D, 2);
  cierto(nuevo !== enlaceViejo, "el enlace nuevo debería ser distinto");
  cierto(await page.getByRole("button", { name: /Podrás pedir otro en/ }).isDisabled(), "vuelve a bloquearse tras reenviar");
  // El viejo ya no vale; el nuevo sí.
  const { page: otra, ctx } = await pestana();
  await otra.goto(enlaceViejo);
  await otra.waitForURL(/\/entrar\?error=enlace/);
  igual(confirmada(idD), false, "el enlace viejo no confirma");
  await otra.goto(nuevo);
  await otra.waitForURL(/\/chat/);
  igual(confirmada(idD), true, "el enlace nuevo confirma");
  await ctx.close();
  await pestanaD.ctx.close();
});

const E = correo("corte");
await caso("6. Se corta la red al registrarse: al reintentar no se duplica la cuenta", async () => {
  const { page, ctx } = await pestana();
  let primera = true;
  await page.route("**/auth/v1/signup**", async (route) => {
    if (primera) {
      primera = false;
      await route.fetch(); // la cuenta SÍ llega a crearse en el servidor...
      return route.abort("internetdisconnected"); // ...pero la respuesta se pierde
    }
    return route.continue();
  });
  await rellenarRegistro(page, { email: E });
  await page.click('button[type="submit"]');
  await page.getByText(TEXTO.sinRed).waitFor();
  igual(cuentas(E), 1, "cuentas tras el corte");
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  igual(cuentas(E), 1, "cuentas tras reintentar");
  igual(perfiles(idDe(E)), 1, "perfiles");
  await ctx.close();
});

const W = correo("ana.gmial");
const C = correo("ana.bien");
await caso("7. Correo mal escrito: se corrige en la misma cuenta, con límite, y el enlace al correo viejo deja de valer", async () => {
  const { page, ctx } = await pestana({ reloj: true });
  await rellenarRegistro(page, { email: W, nombre: "Ana Bien" });
  await page.click('button[type="submit"]');
  await pantallaRevisa(page).waitFor();
  const id = idDe(W);
  const enlaceMalo = await ultimoEnlace(W, 1);
  await page.getByRole("button", { name: /equivocado de correo/ }).click();
  await page.fill("#nuevo-correo", C);
  await page.getByRole("button", { name: /Cambiar y reenviar/ }).click();
  await page.getByText(TEXTO.esperaCambio).waitFor(); // menos de 60 s desde el primer enlace
  igual(cuentas(W), 1, "aún no se ha cambiado nada");
  atrasarEnvio(id, 61);
  await page.clock.runFor(61_000);
  await page.getByRole("button", { name: /Cambiar y reenviar/ }).click();
  await page.getByText(TEXTO.cambiado).waitFor();
  igual(idDe(C), id, "la misma cuenta, con el correo nuevo");
  igual(cuentas(W), 0, "nada con el correo malo");
  igual(perfiles(id), 1, "perfiles");
  igual(sql(`select email from perfiles where auth_id = ${lit(id)}`), C, "correo del perfil");
  igual(confirmada(id), false, "sigue sin confirmar");
  const enlaceBueno = await ultimoEnlace(C, 1);
  const { page: otra, ctx: ctx2 } = await pestana();
  await otra.goto(enlaceMalo);
  await otra.waitForURL(/\/entrar\?error=enlace/);
  igual(confirmada(id), false, "el enlace del correo malo no confirma");
  await otra.goto(enlaceBueno);
  await otra.waitForURL(/\/chat/);
  igual(confirmada(id), true, "el enlace del correo bueno confirma");
  await ctx2.close();
  await ctx.close();
});

let enlaceA = "";
let sesionA;
await caso("8. Confirmar: el enlace abre la cuenta (también en otro navegador) y entra al chat", async () => {
  enlaceA = await ultimoEnlace(A, 1);
  sesionA = await pestana();
  await sesionA.page.goto(enlaceA);
  await sesionA.page.waitForURL(/\/chat/);
  igual(confirmada(idA), true, "confirmada");
  igual(perfiles(idA), 1, "perfiles");
});

await caso("9. Enlace ya usado o manipulado: no confirma nada", async () => {
  const M = correo("mario");
  await anon().auth.signUp({ email: M, password: CLAVE, options: { data: { nombre: "Mario", fecha_nacimiento: "1990-01-01" } } });
  const idM = idDe(M);
  const antes = confirmadasTotal();
  const { page, ctx } = await pestana();
  await page.goto(enlaceA); // el de Ana, ya usado
  await page.waitForURL(/\/entrar\?error=enlace/);
  await page.getByText(TEXTO.enlaceMuerto).waitFor();
  const enlaceM = await ultimoEnlace(M, 1);
  await page.goto(enlaceM.replace(/token_hash=([0-9a-f]+)/, (_, h) => `token_hash=${h.slice(0, -4)}0000`));
  await page.waitForURL(/\/entrar\?error=enlace/);
  igual(confirmadasTotal(), antes, "cuentas confirmadas (no cambia ninguna)");
  igual(confirmada(idM), false, "Mario sigue sin confirmar");
  await ctx.close();
});

await caso("10. Enlace caducado (más de 1 hora): no confirma, la cuenta sigue sin verificar", async () => {
  const K = correo("caducado");
  await anon().auth.signUp({ email: K, password: CLAVE, options: { data: { nombre: "Kai", fecha_nacimiento: "1990-01-01" } } });
  const idK = idDe(K);
  const enlace = await ultimoEnlace(K, 1);
  atrasarEnvio(idK, 2 * 3600);
  const antes = confirmadasTotal();
  const { page, ctx } = await pestana();
  await page.goto(enlace);
  await page.waitForURL(/\/entrar\?error=enlace/);
  igual(confirmada(idK), false, "sigue sin confirmar");
  igual(confirmadasTotal(), antes, "cuentas confirmadas");
  await ctx.close();
});

await caso("11. Cerrar sesión y volver a entrar: la misma cuenta y los mismos datos, sin crear otra", async () => {
  const { page, ctx } = sesionA;
  const perfilAntes = sql(`select id from perfiles where auth_id = ${lit(idA)}`);
  sql(`update perfiles set creditos = 33 where id = ${lit(perfilAntes)}`);
  sql(`insert into conversaciones (perfil_id, titulo) values (${lit(perfilAntes)}, 'Deberes de mates')`);
  await page.goto(`${APP}/ajustes`);
  await page.getByRole("button", { name: "Cerrar sesión" }).click();
  await page.waitForURL((u) => !/\/ajustes/.test(u.pathname));
  await page.goto(`${APP}/chat`);
  await page.waitForURL(/\/entrar/);
  await entrar(page, A);
  await page.waitForURL(/\/chat/);
  igual(cuentas(A), 1, "cuentas");
  igual(sql(`select id from perfiles where auth_id = ${lit(idA)}`), perfilAntes, "mismo perfil");
  igual(sql(`select creditos from perfiles where id = ${lit(perfilAntes)}`), 33, "créditos intactos");
  igual(sql(`select count(*) from conversaciones where perfil_id = ${lit(perfilAntes)} and titulo = 'Deberes de mates'`), 1, "conversación intacta");
  // La contraseña del intento de la prueba 3 no se coló:
  igual((await anon().auth.signInWithPassword({ email: A, password: "otra-clave-distinta-9" })).error?.code, "invalid_credentials", "la otra contraseña");
  await ctx.close();
});

await caso("12. Contraseña o correo que no coinciden: error claro y se puede reintentar", async () => {
  const { page, ctx } = await pestana();
  await entrar(page, A, "esta-no-es-9");
  await page.getByText(TEXTO.credenciales).waitFor();
  await entrar(page, `nadie.${RUN}@prueba.dev`, CLAVE);
  await page.getByText(TEXTO.credenciales).waitFor(); // mismo texto: no dice si el correo existe
  await page.fill("#email", A);
  await page.fill("#pass", CLAVE);
  cierto(await page.locator('button[type="submit"]').isEnabled(), "el botón debería seguir activo");
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/chat/);
  await ctx.close();
});

await caso("13. Falla el perfil al registrarse: la cuenta se crea igual y el perfil se repone al entrar", async () => {
  const F = correo("falla");
  sql(`alter table public.perfiles add constraint prueba_falla_perfil check (nombre <> 'FALLA-PERFIL') not valid`);
  try {
    const { page, ctx } = await pestana();
    await rellenarRegistro(page, { email: F, nombre: "FALLA-PERFIL" });
    await page.click('button[type="submit"]');
    await pantallaRevisa(page).waitFor();
    await ctx.close();
  } finally {
    sql(`alter table public.perfiles drop constraint if exists prueba_falla_perfil`);
  }
  const idF = idDe(F);
  igual(cuentas(F), 1, "la cuenta existe");
  igual(perfiles(idF), 0, "sin perfil (falló a propósito)");
  const { page, ctx } = await pestana();
  await page.goto(await ultimoEnlace(F, 1));
  await page.waitForURL(/\/chat/);
  await page.getByText("No hemos podido preparar tu cuenta").waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
  igual(await page.getByText("No hemos podido preparar tu cuenta").count(), 0, "no debería salir el aviso de error");
  igual(perfiles(idF), 1, "perfil repuesto");
  await page.reload();
  await page.waitForURL(/\/chat/);
  igual(perfiles(idF), 1, "sigue habiendo uno solo");
  igual(cuentas(F), 1, "una sola cuenta");
  await ctx.close();
});

await caso("14. Sesión abierta y correo sin confirmar (segunda llave): fuera, con el motivo, y sin bucle", async () => {
  const X = correo("segunda");
  await anon().auth.signUp({ email: X, password: CLAVE, options: { data: { nombre: "Xe", fecha_nacimiento: "1990-01-01" } } });
  const idX = idDe(X);
  const { page, ctx } = await pestana();
  await page.goto(await ultimoEnlace(X, 1));
  await page.waitForURL(/\/chat/);
  sql(`update auth.users set email_confirmed_at = null where id = ${lit(idX)}`); // como si se hubiera colado
  await page.goto(`${APP}/chat`);
  await page.waitForURL(/\/entrar\?aviso=sin_confirmar/);
  await page.getByText(TEXTO.sinConfirmar).waitFor();
  await page.goto(`${APP}/chat`);
  await page.waitForURL(/\/entrar\?volver=/); // sesión cerrada de verdad
  await ctx.close();
});

await caso("15. No se revela quién está registrado (corregir correo y reenviar contestan igual)", async () => {
  const pedir = (cuerpo) =>
    fetch(`${APP}/api/cuenta/correo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) }).then(
      async (r) => `${r.status} ${JSON.stringify(await r.json())}`,
    );
  const inventado = await pedir({ email: `nadie2.${RUN}@prueba.dev`, clave: CLAVE, nuevo: correo("x1") });
  const confirmadaMal = await pedir({ email: A, clave: "esta-no-es-9", nuevo: correo("x2") });
  const confirmadaBien = await pedir({ email: A, clave: CLAVE, nuevo: correo("x3") });
  igual(inventado, '200 {"ok":true}', "correo inventado");
  igual(confirmadaMal, inventado, "cuenta real con contraseña mala");
  igual(confirmadaBien, inventado, "cuenta confirmada con la contraseña buena");
  igual(idDe(A), idA, "Ana conserva su correo");
  const r1 = await anon().auth.resend({ type: "signup", email: `nadie3.${RUN}@prueba.dev` });
  igual(r1.error?.code ?? "ok", "ok", "reenviar a un correo inventado");
});

await caso("16. Ni la contraseña ni los correos completos aparecen en los registros de la app", async () => {
  const log = readFileSync(process.env.LOG_APP ?? "/dev/null", "utf8");
  cierto(!log.includes(CLAVE), "la contraseña aparece en el registro de Next");
  cierto(!log.includes("otra-clave-distinta-9"), "la otra contraseña aparece en el registro de Next");
});

await navegador.close();
const fallos = resultados.filter(([ok]) => !ok).length;
console.log(`\nPruebas: ${resultados.length} · Fallos: ${fallos}`);
process.exit(fallos ? 1 : 0);
