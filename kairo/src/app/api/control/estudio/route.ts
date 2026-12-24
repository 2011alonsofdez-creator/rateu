import { timingSafeEqual } from "node:crypto";
import { estudiar, type Pregunta, type Tipo } from "@/lib/ia/estudio";
import { cadenaDe } from "@/lib/ia/config";
import { arrancar, partir, proveedorActivo } from "@/lib/ia/proveedores";
import { disponible } from "@/lib/ia/cuarentena";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";
export const preferredRegion = "fra1";

/* LA PRUEBA DE ESTUDIO, POR LA PUERTA DE ATRÁS (24-12).
 *
 * Dos cosas, con el secreto del cron y sin cobrar a nadie:
 *  - { tipo, texto }: prepara un test, unas tarjetas o un esquema con
 *    `estudiar()`, la MISMA función que usa la pantalla de Estudio.
 *  - { resolver, evitar }: un modelo DISTINTO del que hizo el test lo
 *    contesta sin ver las soluciones. Si no coinciden, lo más probable
 *    es que la marcada como correcta esté mal (o que haya dos buenas),
 *    que es justo el fallo que más daño hace en un test de estudio.
 *
 * Lo usa .github/scripts/probar-estudio.mjs. */

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

const TIPOS: Tipo[] = ["test", "tarjetas", "esquema"];

async function resolver(preguntas: Pregunta[], evitar: string) {
  const ids = [
    ...cadenaDe("normal", "adulto").filter((id) => partir(id).proveedor === "gemini" && !/lite|2\.5/.test(id)),
    "extra:anthropic/claude-haiku-5.5",
    "extra:qwen/qwen3.8-flash",
  ].filter((id) => disponible(id) && proveedorActivo(partir(id).proveedor) && partir(id).modelo !== evitar);
  const enunciado = preguntas
    .map((q, i) => `${i + 1}. ${q.p}\n${q.opciones.map((o, j) => `   ${j}) ${o}`).join("\n")}`)
    .join("\n\n");
  const t0 = Date.now();
  const motivos: string[] = [];
  for (const id of ids) {
    if (Date.now() - t0 > 40_000) break;
    try {
      const { primero, resto } = await arrancar({
        id,
        plazoInicio: 18_000,
        sistema: "Eres un profesor que resuelve tests con cuidado. Piensa cada pregunta y contesta SOLO con un JSON.",
        mensajes: [{ rol: "user", texto: `Resuelve este test. Para cada pregunta di el número de la opción correcta (0, 1, 2 o 3). Si ves que hay DOS correctas o NINGUNA, pon -1.\nContesta SOLO con: {"respuestas":[n, n, ...]}\n\n${enunciado}` }],
        maxSalida: 1500,
        esfuerzo: "medio",
        modoEdad: "adulto",
        pensar: partir(id).proveedor === "gemini" ? 1024 : 600,
        temperatura: 0,
      });
      let texto = primero && "texto" in primero ? primero.texto : "";
      for (;;) {
        const r = await resto.next();
        if (r.done) break;
        if ("texto" in r.value) texto += r.value.texto;
      }
      const m = /\{[\s\S]*\}/.exec(texto.replace(/```(json)?/gi, ""));
      const respuestas = m ? (JSON.parse(m[0]).respuestas as unknown) : null;
      if (Array.isArray(respuestas) && respuestas.length === preguntas.length) {
        return { respuestas: respuestas.map(Number), modelo: partir(id).modelo, motivos };
      }
      motivos.push(`${partir(id).modelo}: no vale`);
    } catch (e) {
      motivos.push(`${partir(id).modelo}: ${(e instanceof Error ? e.message : String(e)).slice(0, 100)}`);
    }
  }
  return { respuestas: null, modelo: "ninguno", motivos };
}

export async function POST(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const cuerpo = (await req.json().catch(() => null)) as Record<string, unknown> | null;

  if (Array.isArray(cuerpo?.resolver)) {
    const preguntas = (cuerpo.resolver as Pregunta[]).slice(0, 15);
    return Response.json(await resolver(preguntas, String(cuerpo.evitar ?? "")));
  }

  const tipo = TIPOS.find((t) => t === cuerpo?.tipo);
  const texto = typeof cuerpo?.texto === "string" ? cuerpo.texto.slice(0, 30_000) : "";
  if (!tipo || !texto.trim()) return Response.json({ error: "falta_tipo_o_texto" }, { status: 400 });
  const t0 = Date.now();
  try {
    const { resultado, modelo, motivos } = await estudiar(tipo, texto, [], "adolescente", 52_000);
    return Response.json({ resultado, modelo, motivos, ms: Date.now() - t0 });
  } catch (e) {
    return Response.json({ error: (e instanceof Error ? e.message : String(e)).slice(0, 600), ms: Date.now() - t0 });
  }
}
