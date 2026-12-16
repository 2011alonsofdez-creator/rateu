import { NextResponse, type NextRequest } from "next/server";
import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import { canjearCodigo, cifrar, emailDe, hayGoogle } from "@/lib/google/oauth";

/* Google vuelve aquí con el código (16-12). Se cambia por el permiso
   duradero, se cifra y se guarda. Luego, de vuelta a Conectores. */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const origen = url.origin;
  const ir = (q: string) => {
    const r = NextResponse.redirect(`${origen}/conectores?google=${q}`);
    r.cookies.set("kairo_g_estado", "", { path: "/api/conectores/google", maxAge: 0 });
    return r;
  };
  if (!hayGoogle()) return ir("sin_configurar");
  if (url.searchParams.get("error")) return ir("cancelado");

  const estado = url.searchParams.get("state") ?? "";
  const codigo = url.searchParams.get("code") ?? "";
  if (!estado || estado !== req.cookies.get("kairo_g_estado")?.value || !codigo) return ir("error");

  const supabase = await clienteServidor();
  if (!supabase) return ir("demo");
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return NextResponse.redirect(`${origen}/entrar?volver=/conectores`);
  const { perfil } = await miPerfil<{ id: string; modo_edad: string | null }>(supabase, "id, modo_edad");
  if (!perfil) return ir("error");
  if (perfil.modo_edad === "nino") return ir("nino");

  const tokens = await canjearCodigo(codigo, origen).catch(() => null);
  if (!tokens?.refresh_token) return ir("error");
  if (!(tokens.scope ?? "").includes("calendar")) return ir("sin_permiso");

  const { error } = await supabase.from("conexiones_google").upsert({
    perfil_id: perfil.id,
    email: emailDe(tokens.id_token),
    token_cifrado: cifrar(tokens.refresh_token),
    permisos: tokens.scope ?? "",
  });
  if (error) return ir(/conexiones_google/.test(error.message) || error.code === "42P01" ? "sin_migracion" : "error");
  return ir("ok");
}
