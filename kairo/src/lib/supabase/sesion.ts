import type { SupabaseClient } from "@supabase/supabase-js";

/* SIN SESIÓN, FUERA DESDE EL PRINCIPIO (23-12).
 * Las rutas privadas ya estaban protegidas por la base de datos (sin
 * sesión no devuelve nada), pero contestaban 200 con listas vacías o
 * validaban el formulario antes de mirar quién eras. Ahora, lo primero:
 * sin sesión válida, 401 y no se toca nada más. getClaims comprueba la
 * firma del token aquí mismo, sin ir a Supabase por internet. */
export async function sinSesion(supabase: SupabaseClient | null): Promise<Response | null> {
  if (!supabase) return null; // modo demo: cada ruta responde lo suyo
  const { data } = await supabase.auth.getClaims().catch(() => ({ data: null }));
  return data?.claims?.sub ? null : Response.json({ error: "sin_sesion" }, { status: 401 });
}
