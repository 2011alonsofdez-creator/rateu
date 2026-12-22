import { clienteServidor } from "@/lib/supabase/server";
import { examenesProximos } from "@/lib/google/calendar";
import { zonaValida } from "@/lib/google/evento";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* GET ?zona= → tus exámenes de las próximas 3 semanas, de tu Google
   Calendar (22-12). Sin Calendar conectado: { conectado: false }. */
export async function GET(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return Response.json({ conectado: false, examenes: [] });
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return Response.json({ conectado: false, examenes: [] }, { status: 401 });
  const zona = zonaValida(new URL(req.url).searchParams.get("zona") ?? undefined);
  const r = await examenesProximos(supabase, zona).catch(() => ({ conectado: true, examenes: [], error: true }));
  return Response.json(r, { headers: { "cache-control": "no-store" } });
}
