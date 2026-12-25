import { razonDeAuth, type Razon } from "./errores";

/* QUÉ HACER DESPUÉS DE PULSAR "CREAR CUENTA" (25-12).
 *
 * Lo importante aquí es lo que NO se dice: si un correo ya tiene cuenta.
 * Supabase, para no destaparlo, contesta "todo bien" aunque el correo ya
 * esté dado de alta (y no manda nada). Antes Kairo lo miraba por dentro y
 * soltaba "ese correo ya tiene cuenta", que es justo lo que Supabase
 * intentaba no revelar: cualquiera podía ir probando correos ajenos.
 *
 * Ahora las tres situaciones acaban en la MISMA pantalla, "Revisa tu
 * correo", con una pista que sirve para todos: si ya tenías cuenta, no te
 * llegará otro enlace, entra o recupera la contraseña.
 *   - cuenta nueva                → llega el enlace
 *   - correo que ya tenía cuenta  → no llega nada (y no se crea otra)
 *   - alta repetida (doble clic, se cortó la red y se volvió a pulsar)
 *                                 → Supabase frena el reenvío; tampoco
 *                                   hay cuenta nueva
 */

export type TrasRegistro =
  /** Hay sesión: la confirmación de correo está desactivada en Supabase. */
  | { paso: "dentro" }
  /** Pantalla de "Revisa tu correo", pase lo que pase con ese correo. */
  | { paso: "revisa" }
  /** Un fallo que sí se puede contar (contraseña débil, sin red...). */
  | { paso: "error"; razon: Razon };

type Fallo = Parameters<typeof razonDeAuth>[0];

/* "Espera N segundos" es el freno POR CUENTA de Supabase: solo salta si
   ese correo ya recibió un enlace hace nada, o sea, si ya existe. Se
   cuenta como un alta normal. El freno GENERAL ("email rate limit
   exceeded", demasiados correos en una hora para todo Kairo) no dice
   nada de nadie y sí se avisa, porque el enlace no va a llegar. */
const FRENO_DE_CUENTA = /security purposes|only request this after/i;

export function trasRegistro(sesion: boolean, err: Fallo | null): TrasRegistro {
  if (err) {
    const razon = razonDeAuth(err);
    if (razon === "ya_existe") return { paso: "revisa" };
    if (razon === "muchos_intentos" && FRENO_DE_CUENTA.test(err.message ?? "")) return { paso: "revisa" };
    return { paso: "error", razon };
  }
  return sesion ? { paso: "dentro" } : { paso: "revisa" };
}

/** Segundos entre reenvíos del enlace. Supabase tiene su propio límite
 *  (60 s por cuenta y un tope por hora); este es el que se VE, para que
 *  nadie pulse diez veces y se coma el bloqueo del servidor. */
export const ESPERA_REENVIO = 60;

/** Correo con pinta de correo. El de verdad lo valida Supabase. */
export function correoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo.trim());
}
