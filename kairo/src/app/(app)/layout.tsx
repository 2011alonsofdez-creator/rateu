import { redirect } from "next/navigation";
import { estadoDeCuenta, obtenerPerfil } from "@/lib/perfil";
import { CuentaSinPreparar } from "@/components/CuentaSinPreparar";
import { listarConversaciones } from "@/lib/conversaciones";
import { hasSupabase } from "@/lib/supabase/config";
import { AppShell } from "@/components/AppShell";

/* Componente de servidor: el perfil se carga aquí, antes de pintar nada.
   Así la barra lateral nunca parpadea con datos viejos y, sobre todo, el
   plan y los créditos salen de la base de datos y no de lo que diga el
   navegador. */
/* Las pantallas de dentro se preparan en Fráncfort, al lado de la base
   de datos (como las API). Antes se preparaban en EE. UU. y cada consulta
   cruzaba el Atlántico dos veces (8-12). */
export const preferredRegion = "fra1";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  /* Las dos consultas salen a la vez: el historial no le cuesta espera
     a nadie, porque se pide mientras se pide el perfil. */
  const [perfil, conversaciones] = await Promise.all([
    obtenerPerfil(),
    listarConversaciones(),
  ]);

  /* Sin perfil, antes se mandaba a /entrar... y el proxy, al ver la
     sesión, devolvía a /chat: un bucle sin fin. Ahora se mira el motivo.
     (obtenerPerfil ya ha intentado reponer el perfil si faltaba.) */
  if (!perfil) {
    const estado = await estadoDeCuenta();
    if (estado === "sin_confirmar" || estado === "sin_sesion") redirect(`/auth/salir?motivo=${estado}`);
    return <CuentaSinPreparar />;
  }

  // Quien entró con Google no dio fecha de nacimiento: hay que preguntarla
  // antes de dejarle usar nada, porque de ella depende la moderación.
  if (hasSupabase && !perfil.modoEdad) redirect("/bienvenida");

  return (
    <AppShell publicada={process.env.VERCEL_PROJECT_PRODUCTION_URL ?? ""} perfil={perfil} conversaciones={conversaciones}>
      {children}
    </AppShell>
  );
}
