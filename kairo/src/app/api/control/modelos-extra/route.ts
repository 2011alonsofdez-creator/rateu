import { timingSafeEqual } from "node:crypto";
import { decidirConDecider, hablarConFish } from "@/lib/ia/openrouter-extra";
import { veredicto } from "@/lib/ia/ahora";

export const runtime = "nodejs";
export const maxDuration = 60;
export const preferredRegion = "fra1";

/* PRUEBA DE LOS MODELOS NUEVOS (23-12). Solo con CRON_SECRET (la lanza un
   workflow de GitHub a mano). No toca nada de Kairo: pregunta al Decider
   si buscaría en unas preguntas que las reglas no saben, y pide a Fish
   Audio una frase en español para escucharla. */

const DUDOSAS: [string, boolean][] = [
  ["que es kick", true],
  ["que es temu", true],
  ["mala luna libro", true],
  ["q nota necesito en la ebau pa medicina", true],
  ["merece la pena el iphone 17", true],
  ["como se juega al mus", false],
  ["que es la fotosintesis", false],
  ["que significa procrastinar", false],
  ["dame ideas para un regalo de 20 euros", false],
  ["por que el cielo es azul", false],
];

const FRASE =
  "Hola, soy Kairo. La fotosíntesis es el proceso por el que las plantas fabrican su propio alimento con la luz del sol, el agua y el dióxido de carbono. ¿Te preparo un test para repasarlo?";

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const decider = [];
  for (const [pregunta, deberia] of DUDOSAS) {
    const t0 = Date.now();
    const dice = await decidirConDecider(pregunta, "", 8000);
    decider.push({ pregunta, reglas: veredicto(pregunta), decider: dice, deberia, ok: dice === deberia, ms: Date.now() - t0 });
  }

  let voz: { ok: boolean; ms: number; bytes?: number; mp3?: string; error?: string };
  const t0 = Date.now();
  try {
    const mp3 = await hablarConFish(FRASE, 30_000);
    voz = { ok: true, ms: Date.now() - t0, bytes: mp3.length, mp3: mp3.toString("base64") };
  } catch (e) {
    voz = { ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message : String(e) };
  }
  return Response.json({ decider, voz }, { headers: { "cache-control": "no-store" } });
}
