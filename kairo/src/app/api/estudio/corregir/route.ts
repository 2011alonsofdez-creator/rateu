import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { CREDITOS } from "@/lib/ia/config";
import { revisarAdjuntos } from "@/lib/ia/adjuntos";
import { corregir } from "@/lib/ia/corregir";
import { limpiarFallo } from "@/lib/ia/fallos";
import { cabePeticion } from "@/lib/limite";
import { sinSesion } from "@/lib/supabase/sesion";

export const runtime = "nodejs";
export const maxDuration = 120;
export const preferredRegion = "fra1";

/* CORREGIR DEBERES (23-12). POST {texto, adjuntos} → la corrección paso a
   paso (ver lib/ia/corregir.ts). Cuesta lo de una pregunta en Núcleo y se
   cobra DESPUÉS de tenerla: si no sale, no se paga. No se guarda nada. */

const fallo = (estado: number, motivo: string) => Response.json({ error: motivo }, { status: estado });

export async function POST(req: Request) {
  const supabase = await clienteServidor();
  { const fuera = await sinSesion(supabase as never); if (fuera) return fuera; }
  if (!supabase) return fallo(503, "demo");
  const cuerpo = (await req.json().catch(() => null)) as { texto?: unknown; adjuntos?: unknown } | null;
  const escrito = typeof cuerpo?.texto === "string" ? cuerpo.texto.slice(0, 20000) : "";
  const archivos = revisarAdjuntos(cuerpo?.adjuntos);
  const texto = `${escrito}${archivos.texto}`.trim();
  if (texto.length < 3 && !archivos.adjuntos.length) return fallo(400, "vacio");

  const { perfil } = await miPerfil<{ id: string; modo_edad: "nino" | "adolescente" | "adulto" | null; creditos: number; creditos_extra: number }>(
    supabase,
    "id, modo_edad, creditos, creditos_extra",
  );
  if (!perfil) return fallo(401, "sin_sesion");
  if (!(await cabePeticion("corregir", perfil.id, 15, 600))) return fallo(429, "demasiadas");
  const coste = CREDITOS.normal;
  if (perfil.creditos + perfil.creditos_extra < coste) return fallo(402, "sin_creditos");

  let hecho;
  try {
    hecho = await corregir(texto, archivos.adjuntos, perfil.modo_edad, 105_000);
  } catch (e) {
    console.error("[kairo] corregir:", limpiarFallo(e).slice(0, 600));
    return fallo(e instanceof Error && e.message === "sin_modelo" ? 503 : 502, "no_ha_salido");
  }

  const { data: cobro, error } = await supabase.rpc("gastar_creditos", { p_cantidad: coste, p_motivo: "estudio corregir" });
  if (error) return fallo(402, "sin_creditos");
  const fila = Array.isArray(cobro) ? cobro[0] : cobro;
  const saldo = typeof fila?.creditos === "number" ? { creditos: fila.creditos, creditosExtra: fila.creditos_extra ?? 0 } : null;
  return Response.json({ correccion: hecho.correccion, modelo: hecho.modelo, saldo });
}
