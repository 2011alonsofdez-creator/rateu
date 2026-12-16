import { clienteServidor } from "@/lib/supabase/server";
import { descifrar, hayGoogle, revocar } from "@/lib/google/oauth";

/* ¿Está conectado Google? (GET) y desconectarlo (DELETE). 16-12. */
export async function GET() {
  const supabase = await clienteServidor();
  if (!supabase || !hayGoogle()) return Response.json({ configurado: hayGoogle(), conectado: false });
  const { data: s } = await supabase.auth.getClaims();
  if (!s?.claims?.sub) return Response.json({ error: "sesion" }, { status: 401 });
  const { data, error } = await supabase.from("conexiones_google").select("email, permisos").maybeSingle<{ email: string; permisos: string }>();
  if (error) return Response.json({ configurado: true, conectado: false, sinMigracion: true });
  return Response.json({ configurado: true, conectado: Boolean(data), email: data?.email ?? "" });
}

export async function DELETE() {
  const supabase = await clienteServidor();
  if (!supabase) return Response.json({ error: "demo" }, { status: 400 });
  const { data: s } = await supabase.auth.getClaims();
  if (!s?.claims?.sub) return Response.json({ error: "sesion" }, { status: 401 });
  const { data } = await supabase.from("conexiones_google").select("token_cifrado").maybeSingle<{ token_cifrado: string }>();
  const token = data ? descifrar(data.token_cifrado) : null;
  if (token) await revocar(token);
  await supabase.from("conexiones_google").delete().neq("perfil_id", "00000000-0000-0000-0000-000000000000");
  return Response.json({ conectado: false });
}
