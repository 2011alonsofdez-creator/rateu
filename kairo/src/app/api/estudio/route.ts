import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { CREDITOS } from "@/lib/ia/config";
import { revisarAdjuntos } from "@/lib/ia/adjuntos";
import { estudiar, type Tipo } from "@/lib/ia/estudio";
import { limpiarFallo } from "@/lib/ia/fallos";

export const runtime = "nodejs";
export const maxDuration = 60;
export const preferredRegion = "fra1";

/* Modo estudio (17-12):
   POST {tipo, texto, adjuntos} → test, tarjetas o esquema. Se cobra lo de
     una pregunta en Núcleo, y DESPUÉS de tenerlo: si no sale, no se paga.
     Se guarda en `estudios` (migración 0031) si la tabla existe.
   GET            → tus estudios guardados (lista, sin el contenido)
   GET ?id=       → uno entero
   DELETE ?id=    → borrarlo
   La seguridad a nivel de fila solo deja ver y tocar los tuyos. */

const fallo = (estado: number, motivo: string) => Response.json({ error: motivo }, { status: estado });
const TIPOS: Tipo[] = ["test", "tarjetas", "esquema"];

export async function POST(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return fallo(503, "demo");

  const cuerpo = (await req.json().catch(() => null)) as { tipo?: unknown; texto?: unknown; adjuntos?: unknown } | null;
  const tipo = TIPOS.find((t) => t === cuerpo?.tipo);
  if (!tipo) return fallo(400, "tipo");
  const escrito = typeof cuerpo?.texto === "string" ? cuerpo.texto.slice(0, 60000) : "";
  const archivos = revisarAdjuntos(cuerpo?.adjuntos);
  const texto = `${escrito}${archivos.texto}`.trim();
  if (texto.length < 3 && !archivos.adjuntos.length) return fallo(400, "vacio");

  const { perfil } = await miPerfil<{
    id: string;
    modo_edad: "nino" | "adolescente" | "adulto" | null;
    creditos: number;
    creditos_extra: number;
  }>(supabase, "id, modo_edad, creditos, creditos_extra");
  if (!perfil) return fallo(401, "sin_sesion");

  const coste = CREDITOS.normal;
  if (perfil.creditos + perfil.creditos_extra < coste) return fallo(402, "sin_creditos");

  let hecho;
  try {
    hecho = await estudiar(tipo, texto, archivos.adjuntos, perfil.modo_edad);
  } catch (e) {
    console.error("[kairo] estudio:", limpiarFallo(e).slice(0, 600));
    return fallo(e instanceof Error && e.message === "sin_modelo" ? 503 : 502, "no_ha_salido");
  }

  const { data: cobro, error } = await supabase.rpc("gastar_creditos", { p_cantidad: coste, p_motivo: `estudio ${tipo}` });
  if (error) return fallo(402, "sin_creditos");
  const fila = Array.isArray(cobro) ? cobro[0] : cobro;
  const saldo =
    typeof fila?.creditos === "number" ? { creditos: fila.creditos, creditosExtra: fila.creditos_extra ?? 0 } : null;

  // Guardarlo (si la migración 0031 aún no está, se sigue sin guardar).
  const { data: guardado } = await supabase
    .from("estudios")
    .insert({ perfil_id: perfil.id, tipo: hecho.resultado.tipo, titulo: hecho.resultado.titulo.slice(0, 120), contenido: hecho.resultado })
    .select("id")
    .maybeSingle<{ id: string }>();

  return Response.json({ resultado: hecho.resultado, modelo: hecho.modelo, saldo, id: guardado?.id ?? null });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return Response.json({ estudios: [] });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (id) {
    if (!UUID.test(id)) return fallo(400, "id");
    const { data } = await supabase.from("estudios").select("id, tipo, titulo, contenido, creada_el").eq("id", id).maybeSingle();
    if (!data) return fallo(404, "no_existe");
    return Response.json({ estudio: data }, { headers: { "cache-control": "no-store" } });
  }
  const { data, error } = await supabase.from("estudios").select("id, tipo, titulo, creada_el").order("creada_el", { ascending: false }).limit(60);
  if (error) return Response.json({ estudios: [], falta: true });
  return Response.json({ estudios: data ?? [] }, { headers: { "cache-control": "no-store" } });
}

export async function DELETE(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return fallo(400, "id");
  const supabase = await clienteServidor();
  if (!supabase) return fallo(503, "demo");
  const { error } = await supabase.from("estudios").delete().eq("id", id);
  if (error) return fallo(500, "no_se_ha_podido");
  return Response.json({ ok: true });
}
