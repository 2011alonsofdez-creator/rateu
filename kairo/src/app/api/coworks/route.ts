import { seccionVisible } from "@/lib/version";
import { COWORKS_POR_PLAN, type PlanId } from "@/lib/planes";
import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { faltaColumna } from "@/lib/supabase/compat";
import { esTipo, necesitaTemas, recetaDe, preguntaSiBusca } from "@/lib/coworks/recetas";
import { sinSesion } from "@/lib/supabase/sesion";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* Tus Co-Works.
 *
 * GET    → los tuyos, con los últimos resultados
 * POST   → crea uno
 * PATCH  → cambia uno  {id, ...}
 * DELETE ?id= → lo borra
 *
 * Ninguna consulta filtra por usuario, y no hace falta: la seguridad a
 * nivel de fila solo deja ver y tocar lo tuyo. Lo que sí se filtra aquí
 * es lo que ENTRA, porque de la base de datos se fía uno, del cuerpo de
 * una petición no.
 */

const COLUMNAS = "id, nombre, tipo, temas, hora, zona, activo, busca, ultima_vez, creado_el";
const COLUMNAS_RESULTADO =
  "id, cowork_id, dia, estado, contenido, fuentes, modelo, conversacion_id, creado_el";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const fallo = (estado: number, motivo: string, extra?: Record<string, unknown>) =>
  Response.json({ error: motivo, ...extra }, { status: estado });

/** Una zona horaria que exista de verdad. Si no, Madrid. */
function zonaValida(z: unknown): string {
  const texto = typeof z === "string" ? z.trim() : "";
  if (!texto || texto.length > 60) return "Europe/Madrid";
  try {
    new Intl.DateTimeFormat("es-ES", { timeZone: texto }).format(new Date());
    return texto;
  } catch {
    return "Europe/Madrid";
  }
}

/** La hora, entera y dentro del día. */
function horaValida(h: unknown, porDefecto = 7): number {
  const n = Math.trunc(Number(h));
  return Number.isFinite(n) && n >= 0 && n <= 23 ? n : porDefecto;
}

const recortar = (v: unknown, tope: number) =>
  (typeof v === "string" ? v : "").trim().slice(0, tope);

export async function GET() {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return Response.json({ coworks: [], resultados: [] });

  const { data, error } = await supabase
    .from("coworks")
    .select(COLUMNAS)
    .order("creado_el", { ascending: true })
    // Por encima del tope más alto (Supreme: 25): con 20, los últimos
    // se ejecutaban pero no salían en la lista.
    .limit(40);

  // Sin la migración 0009 la tabla no existe. No es un error rojo: es
  // que esto todavía no está montado en tu base de datos.
  if (error) return Response.json({ coworks: [], resultados: [], falta: faltaColumna(error) });

  const { data: resultados } = await supabase
    .from("cowork_resultados")
    .select(COLUMNAS_RESULTADO)
    .order("creado_el", { ascending: false })
    .limit(60);

  return Response.json(
    { coworks: data ?? [], resultados: resultados ?? [] },
    { headers: { "cache-control": "no-store" } },
  );
}

export async function POST(req: Request) {
  // Co-Works está quitado de la web (12-12): no se crean ni se prueban.
  if (!seccionVisible("coworks")) return Response.json({ error: "no_disponible" }, { status: 403 });
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return fallo(503, "demo");

  const cuerpo = await req.json().catch(() => null);

  /* La lista de tipos está cerrada aquí además de en la base de datos:
     lo que llegue en el cuerpo y no esté en ella es un Daily Brief, no
     un tipo nuevo inventado por quien escribe la petición. */
  const tipo = esTipo(cuerpo?.tipo) ? cuerpo.tipo : "brief";

  /* El vigilante no tiene temas: mira siempre lo mismo, que es que la
     casa no se haya caído. Pedirle temas sería pedirle al detector de
     humo que le digas qué habitación vigilar. */
  const temas = necesitaTemas(tipo) ? recortar(cuerpo?.temas, 600) : "";
  if (necesitaTemas(tipo) && !temas) return fallo(400, "sin_temas");

  const { perfil } = await miPerfil<{ id: string; plan: string }>(supabase, "id, plan");

  if (!perfil) return fallo(401, "sin_sesion");

  /* EL TOPE SALE DEL PLAN, Y NO ES POR TACAÑERÍA.
 
     Un Co-Work se ejecuta cada mañana y cuesta 8 créditos cada vez. Con
     los cuarenta al día del plan gratis, el quinto ya no cabe: antes de
     poner tope se podían crear diez, y a partir del quinto fallaban
     todos los días en silencio. Prometer cinco trabajadores y que
     cuatro no aparezcan nunca es peor que decir que hay uno. Por eso
     cada plan tiene el suyo y sale de los créditos que lleva.
 
     Esto además es lo que de verdad se paga en Kairo. Lo demás son
     momentos sueltos que una cuenta nueva te vuelve a dar; esto es
     continuidad —un encargo que aparece cada mañana y que se acuerda de
     lo de ayer—, y eso no se consigue registrándose otra vez.
 
     La base de datos tiene los mismos números (migración 0023) y es la
     que de verdad corta. Esto es para poder dar un error decente en vez
     de enseñar la excepción de Postgres. */
  /* El `?? free` no es paranoia de tipos: si algún día la columna
     trajera un plan que aquí no existe, lo seguro es dar el tope más
     bajo y no un `undefined` que dejaría pasar todo. */
  const tope = COWORKS_POR_PLAN[perfil.plan as PlanId] ?? COWORKS_POR_PLAN.free;
  const { count } = await supabase
    .from("coworks")
    .select("id", { count: "exact", head: true })
    .eq("perfil_id", perfil.id);

  if ((count ?? 0) >= tope) {
    /* Dos errores distintos a propósito. Al del plan gratis se le ofrece
       subir de plan, que es la salida que tiene; al que ya paga eso
       sería una tomadura de pelo, así que se le dice el número y ya. */
    return perfil.plan === "free"
      ? fallo(409, "solo_uno_gratis")
      : fallo(409, "demasiados", { tope });
  }

  const { data, error } = await supabase
    .from("coworks")
    .insert({
      perfil_id: perfil.id,
      // Ya no hace falta tratar al vigilante aparte: tiene su receta.
      nombre: recortar(cuerpo?.nombre, 120) || recetaDe(tipo).nombre,
      tipo,
      temas,
      hora: horaValida(cuerpo?.hora),
      zona: zonaValida(cuerpo?.zona),
      activo: cuerpo?.activo !== false,
      /* Solo donde la receta pregunta. En los demás la decisión no es
         del dueño, y guardar ahí un `true` que nadie va a mirar es
         dejar puesta una trampa para el que lea esto dentro de un
         año. */
      ...(preguntaSiBusca(tipo) ? { busca: cuerpo?.busca === true } : {}),
    })
    .select(COLUMNAS)
    .maybeSingle();

  if (error) {
    if (faltaColumna(error)) return fallo(503, "falta_migracion");
    // El tope de diez llega como P0001 con su mensaje ya escrito.
    if (error.code === "P0001") return fallo(409, "demasiados");
    /* La lista cerrada de `tipo` no acepta 'salud' hasta que se pega
       0010_vigilante.sql. Pasa de verdad: quien puso 0009 antes de esta
       versión tiene la tabla con la lista vieja. Sin esta línea sale un
       500 genérico y nadie averigua nunca que falta una migración. */
    if (error.code === "23514" && /tipo/i.test(error.message)) {
      return fallo(503, "falta_migracion");
    }
    console.error("[kairo] no se pudo crear el Co-Work:", error.message);
    return fallo(500, "no_se_ha_podido");
  }

  return Response.json({ cowork: data });
}

export async function PATCH(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return fallo(503, "demo");

  const cuerpo = await req.json().catch(() => null);
  const id = typeof cuerpo?.id === "string" ? cuerpo.id : "";
  if (!UUID.test(id)) return fallo(400, "id_no_valida");

  /* Solo estos cinco campos. Lo que no esté en esta lista no se toca, ni
     aunque venga en el cuerpo: `perfil_id` viaja por aquí a diario en
     los intentos de los curiosos. */
  const cambios: Record<string, unknown> = {};
  if (cuerpo?.nombre !== undefined) {
    /* Si lo dejas en blanco se queda como estaba: un Co-Work sin nombre
       en la lista es una tarjeta que no se sabe cuál es, y poner aquí
       "Daily Brief" le cambiaría el nombre a un repaso. */
    const nombre = recortar(cuerpo.nombre, 120);
    if (nombre) cambios.nombre = nombre;
  }
  /* El tipo NO está en esta lista y no es un olvido: convertir a mitad
     de vida un Daily Brief en un vigilante (o al revés) dejaría el
     encargo con los datos del otro. Si quieres el otro, se crea. */
  if (cuerpo?.temas !== undefined) {
    const temas = recortar(cuerpo.temas, 600);
    if (!temas) return fallo(400, "sin_temas");
    cambios.temas = temas;
  }
  if (cuerpo?.hora !== undefined) cambios.hora = horaValida(cuerpo.hora);
  if (cuerpo?.zona !== undefined) cambios.zona = zonaValida(cuerpo.zona);
  if (cuerpo?.activo !== undefined) cambios.activo = Boolean(cuerpo.activo);
  /* Cambiar de opinión sobre buscar sí se permite —es lo que más se
     va a tocar: lo pones, ves lo que cuesta, lo quitas—. El tipo no
     se comprueba aquí porque no se puede cambiar (ver arriba), así
     que el que lo tenga apagado nunca manda este campo. */
  if (cuerpo?.busca !== undefined) cambios.busca = cuerpo.busca === true;

  if (!Object.keys(cambios).length) return fallo(400, "nada_que_cambiar");

  const { data, error } = await supabase
    .from("coworks")
    .update(cambios)
    .eq("id", id)
    .select(COLUMNAS)
    .maybeSingle();

  if (error) {
    console.error("[kairo] no se pudo cambiar el Co-Work:", error.message);
    return fallo(500, "no_se_ha_podido");
  }
  if (!data) return fallo(404, "no_encontrado");

  return Response.json({ cowork: data });
}

export async function DELETE(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return fallo(503, "demo");

  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return fallo(400, "id_no_valida");

  const { error } = await supabase.from("coworks").delete().eq("id", id);
  if (error) return fallo(500, "no_se_ha_podido");

  return Response.json({ ok: true });
}
