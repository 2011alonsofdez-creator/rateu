import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { claveDeRepaso, NUEVA, siguienteRepaso } from "@/lib/repaso";
import { sinSesion } from "@/lib/supabase/sesion";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* REPASO INTELIGENTE (19-12, migración 0034). Ver lib/repaso.ts.
   POST {respuestas: [{tipo, contenido, nota, estudioId?}]} → apunta cómo
     te ha ido con cada pregunta o tarjeta y calcula cuándo vuelve.
   GET              → cuántas tocan hoy (y cuántas falladas tienes)
   GET ?lista=hoy   → las que tocan hoy (como mucho 20, las más urgentes)
   GET ?lista=fallos → las que has fallado la última vez (como mucho 20) */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hoyDe = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
const hoyEnEspana = () => hoyDe(new Date());
const masDias = (dia: string, n: number) => {
  const [a, m, d] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
};

type Contenido = Record<string, unknown>;
const textoDe = (tipo: "test" | "tarjetas", c: Contenido) => String(tipo === "test" ? c.p ?? "" : c.frente ?? "");
function valido(tipo: "test" | "tarjetas", c: Contenido): boolean {
  if (tipo === "test")
    return (
      typeof c.p === "string" &&
      Array.isArray(c.opciones) &&
      c.opciones.length >= 2 &&
      c.opciones.length <= 6 &&
      c.opciones.every((o) => typeof o === "string") &&
      Number.isInteger(c.correcta) &&
      JSON.stringify(c).length < 4000
    );
  return typeof c.frente === "string" && typeof c.dorso === "string" && JSON.stringify(c).length < 4000;
}

export async function POST(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return Response.json({ error: "demo" }, { status: 503 });
  const cuerpo = (await req.json().catch(() => null)) as { respuestas?: unknown } | null;
  const lista = (Array.isArray(cuerpo?.respuestas) ? cuerpo.respuestas : []).slice(0, 60) as {
    tipo?: unknown;
    contenido?: unknown;
    nota?: unknown;
    estudioId?: unknown;
  }[];
  const buenas = lista.flatMap((r) => {
    const tipo = r.tipo === "test" || r.tipo === "tarjetas" ? r.tipo : null;
    const c = r.contenido && typeof r.contenido === "object" ? (r.contenido as Contenido) : null;
    const nota = Number(r.nota);
    if (!tipo || !c || !valido(tipo, c) || !Number.isFinite(nota) || !textoDe(tipo, c).trim()) return [];
    return [{ tipo, c, nota, clave: claveDeRepaso(tipo, textoDe(tipo, c)), estudio_id: typeof r.estudioId === "string" && UUID.test(r.estudioId) ? r.estudioId : null }];
  });
  if (!buenas.length) return Response.json({ error: "datos" }, { status: 400 });

  const { perfil } = await miPerfil<{ id: string }>(supabase, "id");
  if (!perfil) return Response.json({ error: "sin_sesion" }, { status: 401 });

  const claves = [...new Set(buenas.map((b) => b.clave))];
  const { data: previas, error } = await supabase
    .from("estudio_repaso")
    .select("clave, facilidad, repeticiones, intervalo, fallos, toca_el, visto_el, ultima_nota")
    .in("clave", claves);
  if (error) return Response.json({ ok: false, falta: true });
  const estado = new Map((previas ?? []).map((p) => [p.clave as string, p]));

  const hoy = hoyEnEspana();
  const filas = new Map<string, Record<string, unknown>>();
  for (const b of buenas) {
    const p = (filas.get(b.clave) ?? estado.get(b.clave)) as
      | { facilidad: number; repeticiones: number; intervalo: number; fallos: number; toca_el?: string; visto_el?: string; ultima_nota?: number }
      | undefined;
    /* EL MISMO DÍA NO CUENTA DOS VECES. Acertar una pregunta, darle a
       "Empezar de nuevo" y acertarla otra vez no es haberla recordado al
       cabo de unos días: si ya se vio hoy y ahora la aciertas, se queda
       como estaba. Si la fallas, sí cuenta (vuelve mañana). */
    const vistaHoy = p?.visto_el ? hoyDe(new Date(p.visto_el)) === hoy : false;
    if (p && vistaHoy && b.nota >= 3) {
      filas.set(b.clave, { ...(filas.get(b.clave) ?? {
        perfil_id: perfil.id, clave: b.clave, tipo: b.tipo, contenido: b.c,
        facilidad: p.facilidad, repeticiones: p.repeticiones, intervalo: p.intervalo,
        ultima_nota: p.ultima_nota ?? Math.round(b.nota), fallos: p.fallos, toca_el: p.toca_el ?? masDias(hoy, p.intervalo),
      }), visto_el: new Date().toISOString() });
      continue;
    }
    const sig = siguienteRepaso(p ?? NUEVA, b.nota);
    filas.set(b.clave, {
      perfil_id: perfil.id,
      clave: b.clave,
      tipo: b.tipo,
      contenido: b.c,
      ...(b.estudio_id ? { estudio_id: b.estudio_id } : {}),
      facilidad: sig.facilidad,
      repeticiones: sig.repeticiones,
      intervalo: sig.intervalo,
      ultima_nota: Math.round(b.nota),
      fallos: (p?.fallos ?? 0) + (b.nota < 3 ? 1 : 0),
      toca_el: masDias(hoy, sig.intervalo),
      visto_el: new Date().toISOString(),
    });
  }
  const { error: e2 } = await supabase.from("estudio_repaso").upsert([...filas.values()], { onConflict: "perfil_id,clave" });
  if (e2) return Response.json({ ok: false }, { status: 500 });
  return Response.json({ ok: true });
}

export async function GET(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return Response.json({ falta: true });
  const lista = new URL(req.url).searchParams.get("lista");
  const hoy = hoyEnEspana();

  if (lista === "hoy" || lista === "fallos") {
    const tipo = new URL(req.url).searchParams.get("tipo");
    const base = supabase.from("estudio_repaso").select("tipo, contenido, estudio_id");
    const q = tipo === "test" || tipo === "tarjetas" ? base.eq("tipo", tipo) : base;
    const { data, error } =
      lista === "hoy"
        ? await q.lte("toca_el", hoy).order("toca_el").order("facilidad").limit(20)
        : await q.lt("ultima_nota", 3).order("visto_el", { ascending: false }).limit(20);
    if (error) return Response.json({ falta: true });
    return Response.json({ items: data ?? [] }, { headers: { "cache-control": "no-store" } });
  }

  const [tocan, fallos, total] = await Promise.all([
    supabase.from("estudio_repaso").select("tipo", { count: "exact", head: false }).lte("toca_el", hoy).limit(1000),
    supabase.from("estudio_repaso").select("id", { count: "exact", head: true }).lt("ultima_nota", 3),
    supabase.from("estudio_repaso").select("id", { count: "exact", head: true }),
  ]);
  if (tocan.error) return Response.json({ falta: true });
  const filas = tocan.data ?? [];
  return Response.json(
    {
      hoy: { test: filas.filter((f) => f.tipo === "test").length, tarjetas: filas.filter((f) => f.tipo === "tarjetas").length },
      fallos: fallos.count ?? 0,
      total: total.count ?? 0,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
