import { timingSafeEqual } from "node:crypto";
import { construirPrompt } from "@/lib/ia/prompt";
import { cadenaDe, ESFUERZO, MAX_SALIDA, RAZONAMIENTO } from "@/lib/ia/config";
import { arrancar, partir } from "@/lib/ia/proveedores";
import { apartar, disponible } from "@/lib/ia/cuarentena";
import { pensarPara } from "@/lib/ia/especialistas";
import { pareceElPrompt } from "@/lib/ia/eco";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";
export const preferredRegion = "fra1";

/* LA PRUEBA DE KAIRO CODE, POR LA PUERTA DE ATRÁS (24-12).
 *
 * Code pide sus apps al chat (/api/chat con para: "code") con el nivel
 * Normal. Para probarlo de punta a punta sin una cuenta de verdad, esto
 * hace lo MISMO —misma cadena de modelos, mismo prompt de Kairo, mismo
 * techo de salida y el mismo minuto de plazo— pero sin sesión, sin
 * cobrar créditos y sin guardar nada. Solo con el secreto del cron.
 *
 * Devuelve lo que escribió y si se cortó por tiempo, igual que lo ve la
 * pantalla: quien llama (el script de la prueba) pide "sigue" igual que
 * hace Code. Así se prueba también eso. */

const NIVEL = "normal" as const;
const PLAZO = 52_000;

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const cuerpo = (await req.json().catch(() => null)) as { texto?: unknown } | null;
  const pregunta = typeof cuerpo?.texto === "string" ? cuerpo.texto.slice(0, 60_000) : "";
  if (!pregunta.trim()) return Response.json({ error: "sin_texto" }, { status: 400 });

  const t0 = Date.now();
  const sistema = construirPrompt({ modoEdad: "adulto", tono: "cercano", nivel: NIVEL, zonaHoraria: "Europe/Madrid" });
  const cadena = cadenaDe(NIVEL, "adulto").filter(disponible);
  const probados: string[] = [];
  let ultimoError = "";

  for (const id of cadena.length ? cadena : cadenaDe(NIVEL, "adulto")) {
    const quedan = PLAZO - (Date.now() - t0) - 4000;
    if (quedan < 3000) break;
    probados.push(partir(id).modelo);
    try {
      const { primero, resto } = await arrancar({
        plazoInicio: Math.min(20_000, quedan),
        id,
        sistema,
        mensajes: [{ rol: "user", texto: pregunta }],
        maxSalida: MAX_SALIDA[NIVEL],
        esfuerzo: ESFUERZO[NIVEL],
        modoEdad: "adulto",
        pensar: pensarPara(null, partir(id).proveedor, RAZONAMIENTO[NIVEL]),
        temperatura: 0.7,
      });
      let texto = primero && "texto" in primero ? primero.texto : "";
      let cortado = false;
      for (;;) {
        const falta = t0 + PLAZO - Date.now();
        if (falta <= 0) { cortado = true; break; }
        let reloj: ReturnType<typeof setTimeout> | undefined;
        const r = await Promise.race([
          resto.next(),
          new Promise<null>((ok) => { reloj = setTimeout(() => ok(null), falta); }),
        ]).finally(() => clearTimeout(reloj));
        if (r === null) { cortado = true; break; }
        if (r.done) break;
        if ("texto" in r.value) texto += r.value.texto;
      }
      if (cortado) void resto.return?.(undefined).catch(() => {});
      if (!texto.trim()) throw new Error("respuesta vacía");
      if (!cortado && pareceElPrompt(texto.slice(0, 400), pregunta)) throw new Error("repite el encargo");
      return Response.json({ texto, cortado, modelo: partir(id).modelo, probados, ms: Date.now() - t0 });
    } catch (e) {
      apartar(id, e);
      ultimoError = (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 160);
    }
  }
  return Response.json({ texto: "", cortado: false, modelo: "ninguno", probados, error: ultimoError, ms: Date.now() - t0 });
}
