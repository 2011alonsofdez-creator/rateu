import { createClient } from "@supabase/supabase-js";
import { clienteAdmin } from "@/lib/supabase/admin";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/config";
import { ESPERA_REENVIO, correoValido } from "@/lib/supabase/registro";
import { cabePeticion, ipDe } from "@/lib/limite";

/* CORREGIR EL CORREO ANTES DE CONFIRMARLO (25-12).
 *
 * Te registras con "ana@gmial.com". El enlace no te va a llegar nunca, y
 * sin él la cuenta no se abre. Antes solo quedaba registrarse otra vez,
 * dejando atrás una cuenta a medias con un correo ajeno (y si ese buzón
 * era de otra persona, ella podía confirmarla).
 *
 * Aquí se cambia el correo de ESA cuenta, sin crear otra:
 *   1. Supabase Auth comprueba la contraseña. Solo si es la buena y la
 *      cuenta está sin confirmar contesta "email_not_confirmed".
 *   2. Se le pone el correo nuevo (sigue SIN confirmar) y se manda el
 *      enlace allí. El enlace viejo deja de valer.
 *
 * Qué NO se dice nunca: si el correo viejo o el nuevo tienen cuenta. Pase
 * lo que pase, la respuesta es la misma "te lo hemos mandado". Las únicas
 * respuestas distintas son "espera N segundos" (y solo a quien ya ha
 * demostrado la contraseña) y los fallos de formato.
 *
 * La contraseña ni se guarda ni se escribe en ningún log: va de la
 * petición a Supabase Auth y se olvida.
 */

const OK = () => Response.json({ ok: true });

export async function POST(req: Request) {
  if (!hasSupabase) return Response.json({ error: "sin_supabase" }, { status: 503 });

  let cuerpo: { email?: unknown; clave?: unknown; nuevo?: unknown };
  try {
    cuerpo = await req.json();
  } catch {
    return Response.json({ error: "formato" }, { status: 400 });
  }
  const email = typeof cuerpo.email === "string" ? cuerpo.email.trim().toLowerCase() : "";
  const clave = typeof cuerpo.clave === "string" ? cuerpo.clave : "";
  const nuevo = typeof cuerpo.nuevo === "string" ? cuerpo.nuevo.trim().toLowerCase() : "";

  if (!correoValido(email) || !correoValido(nuevo) || email.length > 254 || nuevo.length > 254) {
    return Response.json({ error: "correo_invalido" }, { status: 400 });
  }
  if (clave.length < 8 || clave.length > 200) return Response.json({ error: "formato" }, { status: 400 });

  /* Freno propio, además del de Supabase: 5 intentos por hora para la
     misma cuenta y 20 desde la misma conexión (en un instituto mucha gente
     sale por la misma IP). Probar contraseñas por aquí sale igual de caro
     que en la pantalla de entrar. */
  const cabe =
    (await cabePeticion("cambiar-correo-ip", ipDe(req), 20, 3600)) &&
    (await cabePeticion("cambiar-correo", email, 5, 3600));
  if (!cabe) return Response.json({ error: "muchos_intentos" }, { status: 429 });

  const admin = clienteAdmin();
  if (!admin) return Response.json({ error: "sin_configurar" }, { status: 503 });
  const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. La contraseña la comprueba Supabase Auth, no Kairo.
  const { data: dentro, error } = await anon.auth.signInWithPassword({ email, password: clave });
  if (dentro?.session) {
    // Cuenta ya confirmada: no hay nada que corregir. Se suelta la sesión.
    await anon.auth.signOut().catch(() => {});
    return OK();
  }
  if (error?.code !== "email_not_confirmed") {
    if (error?.status === 429) return Response.json({ error: "muchos_intentos" }, { status: 429 });
    return OK(); // contraseña mala o correo sin cuenta: lo mismo hacia fuera
  }

  // 2. La cuenta sin confirmar, y cuánto hace del último enlace.
  const { data: filas } = await admin.rpc("cuenta_sin_confirmar", { p_email: email });
  const cuenta = (filas as { id: string; segundos: number }[] | null)?.[0];
  if (!cuenta) return OK();

  if (cuenta.segundos < ESPERA_REENVIO) {
    return Response.json({ error: "espera", segundos: ESPERA_REENVIO - cuenta.segundos }, { status: 429 });
  }

  if (nuevo !== email) {
    const { error: fallo } = await admin.auth.admin.updateUserById(cuenta.id, { email: nuevo });
    // Correo nuevo ya en uso: no se dice. No se cambia nada y punto.
    if (fallo) return OK();
    await admin.from("perfiles").update({ email: nuevo }).eq("auth_id", cuenta.id);
  }

  // 3. El enlace, al correo bueno. Uno nuevo: el anterior deja de valer.
  const origen = new URL(req.url).origin;
  const { error: sinEnvio } = await anon.auth.resend({
    type: "signup",
    email: nuevo,
    options: { emailRedirectTo: `${origen}/auth/callback` },
  });
  if (sinEnvio?.status === 429) return Response.json({ error: "muchos_intentos" }, { status: 429 });

  return OK();
}
