import { randomBytes } from "crypto";
import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";

/* COMPARTIR UNA CONVERSACIÓN (15-12). Ver la migración 0029.
 *
 *   GET    ?conversacionId=…  → si está compartida y su enlace
 *   POST   { conversacionId } → crea el enlace (o lo pone al día: lo que
 *                               has escrito desde entonces pasa a verse)
 *   DELETE { conversacionId } → deja de compartir; el enlace deja de ir
 *
 * Todo con TU sesión: la base de datos solo deja tocar enlaces de tus
 * propias conversaciones. Las cuentas en modo niño no comparten. */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const sinTabla = (e: { code?: string; message?: string } | null) =>
  Boolean(e && (e.code === "42P01" || e.code === "PGRST205" || /compartidas/.test(e.message ?? "")));

async function contexto(req: Request, id: unknown) {
  const supabase = await clienteServidor();
  if (!supabase) return { error: Response.json({ error: "demo" }, { status: 400 }) };
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return { error: Response.json({ error: "sesion" }, { status: 401 }) };
  if (typeof id !== "string" || !UUID.test(id)) return { error: Response.json({ error: "conversacion" }, { status: 400 }) };
  const { perfil } = await miPerfil<{ id: string; modo_edad: string | null }>(supabase, "id, modo_edad");
  if (!perfil) return { error: Response.json({ error: "sesion" }, { status: 401 }) };
  const origen = new URL(req.url).origin;
  return { supabase, perfil, id, origen };
}

export async function GET(req: Request) {
  const c = await contexto(req, new URL(req.url).searchParams.get("conversacionId"));
  if ("error" in c) return c.error;
  const { data, error } = await c.supabase
    .from("compartidas")
    .select("token, hasta")
    .eq("conversacion_id", c.id)
    .maybeSingle<{ token: string; hasta: string }>();
  if (sinTabla(error)) return Response.json({ error: "sin_migracion" }, { status: 503 });
  return Response.json(data ? { compartida: true, url: `${c.origen}/c/${data.token}`, hasta: data.hasta } : { compartida: false });
}

export async function POST(req: Request) {
  const cuerpo = (await req.json().catch(() => null)) as { conversacionId?: unknown } | null;
  const c = await contexto(req, cuerpo?.conversacionId);
  if ("error" in c) return c.error;
  if (c.perfil.modo_edad === "nino") return Response.json({ error: "nino" }, { status: 403 });

  // ¿Es tuya? (si no, la base de datos no la enseña)
  const { data: conv } = await c.supabase.from("conversaciones").select("id").eq("id", c.id).maybeSingle();
  if (!conv) return Response.json({ error: "conversacion" }, { status: 404 });

  const ahora = new Date().toISOString();
  const { data: ya, error: e1 } = await c.supabase
    .from("compartidas")
    .select("token")
    .eq("conversacion_id", c.id)
    .maybeSingle<{ token: string }>();
  if (sinTabla(e1)) return Response.json({ error: "sin_migracion" }, { status: 503 });

  if (ya) {
    await c.supabase.from("compartidas").update({ hasta: ahora }).eq("token", ya.token);
    return Response.json({ compartida: true, url: `${c.origen}/c/${ya.token}`, hasta: ahora });
  }

  const token = randomBytes(16).toString("base64url");
  const { error } = await c.supabase
    .from("compartidas")
    .insert({ token, conversacion_id: c.id, perfil_id: c.perfil.id, hasta: ahora });
  if (sinTabla(error)) return Response.json({ error: "sin_migracion" }, { status: 503 });
  if (error) return Response.json({ error: "no_se_pudo" }, { status: 500 });
  return Response.json({ compartida: true, url: `${c.origen}/c/${token}`, hasta: ahora });
}

export async function DELETE(req: Request) {
  const cuerpo = (await req.json().catch(() => null)) as { conversacionId?: unknown } | null;
  const c = await contexto(req, cuerpo?.conversacionId);
  if ("error" in c) return c.error;
  const { error } = await c.supabase.from("compartidas").delete().eq("conversacion_id", c.id);
  if (sinTabla(error)) return Response.json({ error: "sin_migracion" }, { status: 503 });
  return Response.json({ compartida: false });
}
