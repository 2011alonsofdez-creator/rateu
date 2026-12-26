import { EXTRA_URL, esOpenRouter } from "./proveedores";
import { hablarEnFlujo } from "./voz-gemini";
import { decidirConDecider, deciderNoExiste, hablarConFish, MODELO_DECIDIR } from "./openrouter-extra";

/* LA SALUD DE KAIRO, CADA DÍA (23-12). Lo mira el control diario y, si
 * algo va mal, sale en rojo y llega un correo de GitHub:
 *   - El dinero de OpenRouter: lo que queda y lo gastado hoy. Avisa si
 *     queda poco o si hoy se ha gastado de más (los modelos de pago de
 *     repuesto cuestan ~0,1 céntimos por respuesta).
 *   - Las dos voces de leer en voz alta (Gemini y la de repuesto, Fish).
 *   - El Decider (el que decide si buscar en las preguntas dudosas).
 * No se guarda nada y no sale ninguna clave: solo cifras y sí/no. */

/** Por debajo de esto (en dólares) se avisa. Se puede cambiar en Vercel. */
const MIN_SALDO = Number(process.env.KAIRO_ALERTA_SALDO) || 2;
/** Gastar más que esto en un día (en dólares) se avisa. */
const MAX_GASTO_DIA = Number(process.env.KAIRO_ALERTA_GASTO_DIA) || 1;

type Gasto = { ok: boolean; saldo: number | null; gastadoHoy: number | null; gastadoSemana: number | null; nota?: string };

export async function gastoOpenRouter(): Promise<Gasto> {
  const base = EXTRA_URL();
  const clave = process.env.KAIRO_EXTRA_KEY?.trim();
  if (!base || !clave || !esOpenRouter(base)) return { ok: true, saldo: null, gastadoHoy: null, gastadoSemana: null, nota: "sin OpenRouter" };
  const pedir = (ruta: string) =>
    fetch(`${base}${ruta}`, { headers: { authorization: `Bearer ${clave}` }, signal: AbortSignal.timeout(8000), cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  const [credito, llave] = (await Promise.all([pedir("/credits"), pedir("/key")])) as [
    { data?: { total_credits?: number; total_usage?: number } } | null,
    { data?: { usage_daily?: number; usage_weekly?: number; limit_remaining?: number | null } } | null,
  ];
  const total = credito?.data?.total_credits;
  const usado = credito?.data?.total_usage;
  const saldo =
    typeof total === "number" && typeof usado === "number"
      ? Math.round((total - usado) * 100) / 100
      : typeof llave?.data?.limit_remaining === "number"
        ? Math.round(llave.data.limit_remaining * 100) / 100
        : null;
  const redondo = (n: unknown) => (typeof n === "number" ? Math.round(n * 1000) / 1000 : null);
  const gastadoHoy = redondo(llave?.data?.usage_daily);
  const gastadoSemana = redondo(llave?.data?.usage_weekly);
  const avisos = [
    saldo !== null && saldo < MIN_SALDO ? `queda poco saldo (${saldo} $; aviso por debajo de ${MIN_SALDO} $)` : "",
    gastadoHoy !== null && gastadoHoy > MAX_GASTO_DIA ? `hoy se ha gastado mucho (${gastadoHoy} $; aviso por encima de ${MAX_GASTO_DIA} $)` : "",
  ].filter(Boolean);
  return {
    ok: avisos.length === 0,
    saldo,
    gastadoHoy,
    gastadoSemana,
    nota: avisos.join(" · ") || (saldo === null && gastadoHoy === null ? "OpenRouter no ha dado las cifras" : undefined),
  };
}

type Voces = { ok: boolean; gemini: string; fish: string };

/** Lee una frase corta con cada voz. Mal solo si fallan las DOS (con una basta). */
export async function probarVoces(): Promise<Voces> {
  const frase = "Hola, soy Kairo.";
  const t = (t0: number) => `${Date.now() - t0} ms`;
  const t1 = Date.now();
  const gemini = await hablarEnFlujo(frase, "es")
    .then(async ({ resto }) => {
      void resto.return(undefined);
      return `bien (${t(t1)})`;
    })
    .catch((e) => `no (${(e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 90)})`);
  const t2 = Date.now();
  const fish = await hablarConFish(frase, 15_000)
    .then((b) => `bien (${t(t2)}, ${b.length} bytes)`)
    .catch((e) => `no (${(e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 90)})`);
  return { ok: gemini.startsWith("bien") || fish.startsWith("bien"), gemini, fish };
}

/** Una dudosa que hay que buscar y una que no. */
export async function probarDecider(): Promise<{ ok: boolean; texto: string }> {
  const [kick, cielo] = await Promise.all([
    decidirConDecider("que es kick", "", 5000),
    decidirConDecider("por que el cielo es azul", "", 5000),
  ]);
  if (deciderNoExiste())
    return { ok: false, texto: `${MODELO_DECIDIR} ya no existe en OpenRouter (Kairo decide con las reglas y Gemini; se cambia con KAIRO_MODELO_DECIDIR)` };
  if (kick === null || cielo === null) return { ok: false, texto: "no contesta (Kairo busca en la duda, como antes)" };
  const bien = kick === true && cielo === false;
  return { ok: bien, texto: `"que es kick" → ${kick ? "busca" : "no busca"}; "por qué el cielo es azul" → ${cielo ? "busca" : "no busca"}` };
}
