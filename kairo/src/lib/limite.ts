import { createHash } from "node:crypto";
import { clienteAdmin } from "@/lib/supabase/admin";

/* LÍMITE DE PETICIONES COMPARTIDO (23-12).
 *
 * Cuenta en la base de datos (migración 0036), así que vale para todos
 * los servidores a la vez: repartir las peticiones entre instancias de
 * Vercel ya no sirve para saltárselo. La clave se guarda resumida (hash):
 * ni IPs ni identificadores en claro.
 *
 * Si la base de datos no contesta o la migración aún no está, se usa el
 * límite en memoria de siempre: un fallo de esto no puede dejar a nadie
 * sin Kairo, pero tampoco abrir la puerta del todo. */

const memoria = new Map<string, number[]>();
function enMemoria(clave: string, max: number, segundos: number): boolean {
  const ahora = Date.now();
  const previas = (memoria.get(clave) ?? []).filter((t) => ahora - t < segundos * 1000);
  if (previas.length >= max) return false;
  previas.push(ahora);
  memoria.set(clave, previas);
  if (memoria.size > 5000) memoria.clear();
  return true;
}

let sinTabla = 0; // hasta cuándo no se vuelve a intentar (si falta la migración)

/** ¿Cabe una petición más? `quien` es el usuario o la IP; `que`, la acción. */
export async function cabePeticion(que: string, quien: string, max: number, segundos: number): Promise<boolean> {
  const clave = `${que}:${createHash("sha256").update(quien).digest("base64url").slice(0, 22)}`;
  // La memoria primero: corta el abuso burdo sin ir a la base de datos.
  if (!enMemoria(clave, max, segundos)) return false;
  const admin = Date.now() > sinTabla ? clienteAdmin() : null;
  if (!admin) return true;
  try {
    const { data, error } = await admin.rpc("contar_peticion", { p_clave: clave, p_max: max, p_segundos: segundos });
    if (error) {
      // Sin la migración: no insistir en cada petición (se reintenta en 10 min).
      if (/contar_peticion|does not exist|schema cache/i.test(error.message)) sinTabla = Date.now() + 10 * 60_000;
      return true;
    }
    return data !== false;
  } catch {
    return true;
  }
}

/** La IP de quien llama, para lo que no tiene sesión. */
export function ipDe(req: Request): string {
  return (req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "desconocida").trim();
}
