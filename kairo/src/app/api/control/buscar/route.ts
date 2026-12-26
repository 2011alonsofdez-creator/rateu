import { timingSafeEqual } from "node:crypto";
import { buscarHechos, type Diario } from "@/lib/ia/buscar";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* ¿POR QUÉ NO BUSCA EL CHAT? (26-12)
 *
 * El control de cada mañana busca por el camino de las pruebas (sin
 * Gemini ni buscador de pago) y sale verde, pero el chat de la gente
 * sacaba "no he podido buscar: cuota agotada". Esto hace UNA búsqueda
 * por el camino del chat, el de verdad, y devuelve el diario paso a paso:
 * qué modelo se probó, cuánto tardó y por qué falló. Detrás de
 * CRON_SECRET. Puede gastar una búsqueda de pago (céntimos). */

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

  const cuerpo = (await req.json().catch(() => null)) as { pregunta?: string } | null;
  const pregunta = (cuerpo?.pregunta ?? "").trim().slice(0, 300) || "películas de navidad para ver en familia";
  const diario: Diario = { modelos: [], intentos: [] };
  const t = Date.now();
  const h = await buscarHechos(pregunta, "", "adulto", diario).catch((e) => ({ error: String(e).slice(0, 200) }));
  const hallazgo = h && "busco" in h ? h : null;
  return Response.json({
    pregunta,
    ms: Date.now() - t,
    busco: hallazgo?.busco ?? false,
    modelo: hallazgo?.modelo ?? null,
    fuentes: (hallazgo?.fuentes ?? []).map((f) => f.dominio).slice(0, 10),
    caracteres: hallazgo?.hechos.length ?? 0,
    error: h && "error" in h ? h.error : null,
    modelosProbados: diario.modelos,
    intentos: diario.intentos.map((i) => ({ ...i, resultado: i.resultado.slice(0, 220) })),
  });
}
