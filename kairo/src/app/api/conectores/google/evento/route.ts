import { clienteServidor } from "@/lib/supabase/server";
import { crearEvento, limpiarEvento, zonaValida } from "@/lib/google/evento";

/* El botón «Añadir al calendario» de la tarjeta del chat (17-12).
   Solo apunta lo que tú has visto en la tarjeta y has decidido añadir. */
export async function POST(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return Response.json({ error: "demo" }, { status: 400 });
  const { data: s } = await supabase.auth.getClaims();
  if (!s?.claims?.sub) return Response.json({ error: "sesion" }, { status: 401 });

  const cuerpo = (await req.json().catch(() => null)) as { evento?: unknown; zona?: unknown } | null;
  const ev = limpiarEvento(cuerpo?.evento);
  if (!ev) return Response.json({ error: "evento" }, { status: 400 });
  const zona = zonaValida(typeof cuerpo?.zona === "string" ? cuerpo.zona : undefined);

  const r = await crearEvento(supabase, ev, zona).catch(() => ({ ok: false as const, motivo: "google" as const }));
  if (!r.ok) return Response.json({ error: r.motivo }, { status: r.motivo === "sin_conectar" ? 409 : 502 });
  return Response.json({ ok: true, enlace: r.enlace });
}
