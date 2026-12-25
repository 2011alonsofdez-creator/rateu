import { NextResponse } from "next/server";
import { clienteServidor } from "@/lib/supabase/server";
import { estadoDeCuenta } from "@/lib/perfil";

/* SALIR CUANDO LA SESIÓN NO SIRVE (25-12).
 *
 * El layout de la app no puede borrar cookies (es un componente de
 * servidor), así que cuando ve una sesión con la que no se puede entrar
 * —correo sin confirmar, o una cuenta que ya no existe— manda aquí. Se
 * cierra la sesión y se va a /entrar con el motivo.
 *
 * Antes de cerrar nada se vuelve a mirar: si la cuenta está bien, no se
 * echa a nadie (así un enlace a /auth/salir no sirve para sacar de Kairo
 * a quien no toca). */
export async function GET(request: Request) {
  const base = new URL(request.url);
  const reenviado = request.headers.get("x-forwarded-host");
  const origen = reenviado ? `${request.headers.get("x-forwarded-proto") ?? "https"}://${reenviado}` : base.origin;

  const supabase = await clienteServidor();
  const estado = await estadoDeCuenta(supabase);
  if (estado === "ok" || estado === "error") return NextResponse.redirect(`${origen}/chat`);

  if (supabase) await supabase.auth.signOut().catch(() => {});
  const aviso = estado === "sin_confirmar" ? "?aviso=sin_confirmar" : "";
  return NextResponse.redirect(`${origen}/entrar${aviso}`);
}
