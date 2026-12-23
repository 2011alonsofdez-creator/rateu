import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { sinSesion } from "@/lib/supabase/sesion";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* Rachas y progreso de Estudio (19-12).
   POST {tipo, bien, total, estudioId?} → apunta un test o mazo acabado
     (tabla `estudio_sesiones`, migración 0033).
   GET → la racha (días seguidos), la mejor, los últimos 7 días y los
     aciertos. Cuenta como día estudiado acabar un test o unas tarjetas,
     y también preparar un estudio nuevo.
   Los días son los de España: estudiar a las 00:30 cuenta para hoy. */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const fallo = (estado: number, motivo: string) => Response.json({ error: motivo }, { status: estado });

const diaDe = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
/** El día `n` días antes de `dia` (YYYY-MM-DD), sin líos de horario. */
const antes = (dia: string, n: number) => {
  const [a, m, d] = dia.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d - n)).toISOString().slice(0, 10);
};

export async function POST(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return fallo(503, "demo");
  const c = (await req.json().catch(() => null)) as { tipo?: unknown; bien?: unknown; total?: unknown; estudioId?: unknown } | null;
  const tipo = c?.tipo === "test" || c?.tipo === "tarjetas" ? c.tipo : null;
  const bien = Number(c?.bien);
  const total = Number(c?.total);
  if (!tipo || !Number.isInteger(bien) || !Number.isInteger(total) || total < 1 || total > 200 || bien < 0 || bien > total)
    return fallo(400, "datos");
  const { perfil } = await miPerfil<{ id: string }>(supabase, "id");
  if (!perfil) return fallo(401, "sin_sesion");
  const estudio_id = typeof c?.estudioId === "string" && UUID.test(c.estudioId) ? c.estudioId : null;
  const { error } = await supabase.from("estudio_sesiones").insert({ perfil_id: perfil.id, estudio_id, tipo, bien, total });
  // Sin la tabla (migración sin pegar) no se rompe nada: solo no se apunta.
  if (error) return Response.json({ ok: false, falta: true });
  return Response.json({ ok: true });
}

export async function GET() {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return Response.json({ falta: true });
  const desde = new Date(Date.now() - 400 * 864e5).toISOString();
  const [ses, est] = await Promise.all([
    supabase.from("estudio_sesiones").select("tipo, bien, total, hecha_el").gte("hecha_el", desde).order("hecha_el", { ascending: false }).limit(3000),
    supabase.from("estudios").select("creada_el").gte("creada_el", desde).limit(3000),
  ]);
  if (ses.error) return Response.json({ falta: true }, { headers: { "cache-control": "no-store" } });

  const sesiones = ses.data ?? [];
  const dias = new Set<string>([
    ...sesiones.map((s) => diaDe(new Date(s.hecha_el))),
    ...(est.data ?? []).map((e) => diaDe(new Date(e.creada_el))),
  ]);

  const hoy = diaDe(new Date());
  const hoyHecho = dias.has(hoy);
  // La racha sigue viva si estudiaste ayer, aunque hoy aún no.
  let racha = 0;
  for (let i = hoyHecho ? 0 : 1; dias.has(antes(hoy, i)); i++) racha++;

  let mejor = 0;
  let seguidos = 0;
  let previo = "";
  for (const d of [...dias].sort()) {
    seguidos = previo && antes(d, 1) === previo ? seguidos + 1 : 1;
    mejor = Math.max(mejor, seguidos);
    previo = d;
  }

  const semana = Array.from({ length: 7 }, (_, k) => {
    const dia = antes(hoy, 6 - k);
    return { dia, hecho: dias.has(dia) };
  });

  const tests = sesiones.filter((s) => s.tipo === "test");
  const bienTests = tests.reduce((n, s) => n + s.bien, 0);
  const totalTests = tests.reduce((n, s) => n + s.total, 0);
  // Los aciertos de los últimos 7 días frente a los de antes: ¿vas mejor?
  const hace7 = Date.now() - 7 * 864e5;
  const pct = (l: typeof tests) => {
    const t = l.reduce((n, s) => n + s.total, 0);
    return t ? Math.round((100 * l.reduce((n, s) => n + s.bien, 0)) / t) : null;
  };

  return Response.json(
    {
      racha,
      mejor,
      hoyHecho,
      semana,
      tests: tests.length,
      aciertos: totalTests ? Math.round((100 * bienTests) / totalTests) : null,
      aciertosSemana: pct(tests.filter((s) => new Date(s.hecha_el).getTime() >= hace7)),
      aciertosAntes: pct(tests.filter((s) => new Date(s.hecha_el).getTime() < hace7)),
      tarjetas: sesiones.filter((s) => s.tipo === "tarjetas").reduce((n, s) => n + s.bien, 0),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
