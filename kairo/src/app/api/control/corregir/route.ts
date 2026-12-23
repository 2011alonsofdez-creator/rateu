import { timingSafeEqual } from "node:crypto";
import { corregir } from "@/lib/ia/corregir";

export const runtime = "nodejs";
export const maxDuration = 120;
export const preferredRegion = "fra1";

/* PRUEBA DE CORREGIR DEBERES CON UNA FOTO DE VERDAD (23-12). Solo con
   CRON_SECRET. Usa una página de ejercicios de ejemplo (public/pruebas,
   hecha con IA, sin datos de nadie) y dice cuánto tarda y por qué falla. */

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

  const foto = await fetch(new URL("/pruebas/deberes.jpg", req.url)).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  if (!foto) return Response.json({ error: "sin_foto" }, { status: 500 });
  const t0 = Date.now();
  try {
    const { correccion, modelo } = await corregir(
      "",
      [{ nombre: "deberes.jpg", tipo: "image/jpeg", datos: Buffer.from(foto).toString("base64"), bytes: foto.byteLength }],
      "adolescente",
      105_000,
    );
    return Response.json({ ok: true, ms: Date.now() - t0, modelo, correccion });
  } catch (e) {
    return Response.json({ ok: false, ms: Date.now() - t0, error: e instanceof Error ? e.message : String(e) });
  }
}
