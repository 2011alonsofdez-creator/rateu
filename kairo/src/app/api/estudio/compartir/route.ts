import { randomBytes } from "crypto";
import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";

/* Compartir un estudio (17-12, migración 0032).
   POST {id}   → crea el enlace (o devuelve el que ya tenía)
   DELETE ?id= → deja de compartir */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fallo = (estado: number, motivo: string) => Response.json({ error: motivo }, { status: estado });

export async function POST(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return fallo(503, "demo");
  const cuerpo = (await req.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof cuerpo?.id === "string" ? cuerpo.id : "";
  if (!UUID.test(id)) return fallo(400, "id");

  const { perfil } = await miPerfil<{ id: string; modo_edad: string | null }>(supabase, "id, modo_edad");
  if (!perfil) return fallo(401, "sin_sesion");
  // Como con los chats: las cuentas en modo niño no publican enlaces.
  if (perfil.modo_edad === "nino") return fallo(403, "nino");

  const { data: actual, error } = await supabase.from("estudios").select("token").eq("id", id).maybeSingle<{ token: string | null }>();
  if (error) return fallo(409, "sin_migracion");
  if (!actual) return fallo(404, "no_existe");
  if (actual.token) return Response.json({ token: actual.token });

  const token = randomBytes(16).toString("base64url");
  const { error: e2 } = await supabase.from("estudios").update({ token }).eq("id", id);
  if (e2) return fallo(409, "sin_migracion");
  return Response.json({ token });
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return fallo(400, "id");
  const supabase = await clienteServidor();
  if (!supabase) return fallo(503, "demo");
  const { error } = await supabase.from("estudios").update({ token: null }).eq("id", id);
  if (error) return fallo(500, "no_se_ha_podido");
  return Response.json({ ok: true });
}
