import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { hayGoogle, urlDePermiso } from "@/lib/google/oauth";

/* Te manda a Google para dar permiso (16-12). Ver lib/google/oauth.ts. */
export async function GET(req: Request) {
  const origen = new URL(req.url).origin;
  const ir = (q: string) => NextResponse.redirect(`${origen}/conectores?google=${q}`);
  if (!hayGoogle()) return ir("sin_configurar");
  const supabase = await clienteServidor();
  if (!supabase) return ir("demo");
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return NextResponse.redirect(`${origen}/entrar?volver=/conectores`);
  const { perfil } = await miPerfil<{ modo_edad: string | null }>(supabase, "modo_edad");
  if (perfil?.modo_edad === "nino") return ir("nino");

  // Contra el robo de la vuelta: el mismo valor en la cookie y en Google.
  const estado = randomBytes(24).toString("base64url");
  const r = NextResponse.redirect(urlDePermiso(origen, estado));
  r.cookies.set("kairo_g_estado", estado, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/conectores/google", maxAge: 600 });
  return r;
}
