import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { clienteAdmin } from "@/lib/supabase/admin";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ¿LLEGA EL CORREO DE BIENVENIDA? (25-12)
 *
 * Con el secreto del cron, y solo para mirar:
 *  - "mirar": las últimas cuentas (con el correo TAPADO: el repositorio y
 *    sus registros son públicos) y si Supabase llegó a mandarles el
 *    correo de confirmar y si lo confirmaron.
 *  - "reenviar": vuelve a pedir el correo de confirmar para la cuenta sin
 *    confirmar más reciente (de las últimas 48 h) y devuelve el error
 *    TAL CUAL lo da Supabase: ahí sale si falla el SMTP de Gmail, la
 *    plantilla o el límite por hora.
 *
 * Es la cuarta ruta que usa la llave de administrador (ver admin.ts): solo
 * para LEER la lista de cuentas, detrás de CRON_SECRET. No escribe nada. */

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** "alonso@gmail.com" → "al***@gmail.com" */
const tapar = (correo?: string) => {
  if (!correo) return "-";
  const [u, d] = correo.split("@");
  return `${u.slice(0, 2)}***@${d ?? "?"}`;
};

export async function POST(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const admin = clienteAdmin();
  if (!admin) return Response.json({ error: "sin_service_role" }, { status: 503 });
  const cuerpo = (await req.json().catch(() => null)) as { accion?: string; huella?: string } | null;

  const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) return Response.json({ error: `listUsers: ${error.message}` });
  const usuarios = [...data.users].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  const ultimas = usuarios.slice(0, 8).map((u) => ({
    correo: tapar(u.email),
    via: u.app_metadata?.provider ?? "?",
    creada: u.created_at,
    correoEnviado: u.confirmation_sent_at ?? null,
    confirmada: u.email_confirmed_at ?? null,
  }));

  /* "diagnostico" (26-12): manda un enlace mágico a un ALIAS del correo
     cuya huella (sha256, primeros 12) se pasa, p. ej. pepe+kairodiag1@x.
     Llega al mismo buzón, así se ve si el SMTP entrega y desde dónde. El
     correo nunca va en la petición ni en la respuesta (repo público).
     "limpiar" borra las cuentas de prueba +kairodiag. */
  if (cuerpo?.accion === "diagnostico" || cuerpo?.accion === "limpiar") {
    const huella = (c: string) => createHash("sha256").update(c.toLowerCase()).digest("hex").slice(0, 12);
    if (cuerpo.accion === "limpiar") {
      const prueba = usuarios.filter((u) => /\+kairodiag\d*@/i.test(u.email ?? ""));
      for (const u of prueba) await admin.auth.admin.deleteUser(u.id);
      return Response.json({ borradas: prueba.length });
    }
    const dueno = usuarios.find((u) => u.email && huella(u.email) === cuerpo.huella);
    if (!dueno?.email) return Response.json({ error: "huella_sin_cuenta" });
    const [local, dominio] = dueno.email.split("@");
    const alias = `${local}+kairodiag${Date.now() % 100000}@${dominio}`;
    const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const r = await anon.auth.signInWithOtp({ email: alias, options: { shouldCreateUser: true } });
    const pendiente = usuarios.find((u) => !u.email_confirmed_at && u.app_metadata?.provider === "email");
    return Response.json({
      enviadoA: tapar(alias),
      ok: !r.error,
      error: r.error ? { mensaje: r.error.message, estado: r.error.status, codigo: (r.error as { code?: string }).code ?? null } : null,
      // Pistas sobre la cuenta sin confirmar (sin revelar el correo).
      pendiente: pendiente && {
        correo: tapar(pendiente.email),
        largo: pendiente.email?.length,
        dominioRaro: !/^[a-z0-9._%+-]+@(gmail|googlemail|hotmail|outlook|yahoo|icloud)\.(com|es)$/i.test(pendiente.email ?? ""),
        espacios: /\s/.test(pendiente.email ?? ""),
        cambioDeCorreo: Boolean((pendiente as { new_email?: string }).new_email),
        identidades: pendiente.identities?.length ?? null,
      },
    });
  }

  if (cuerpo?.accion !== "reenviar") return Response.json({ total: usuarios.length, ultimas });

  const hace48h = Date.now() - 48 * 3600_000;
  const pendiente = usuarios.find(
    (u) => !u.email_confirmed_at && u.email && u.app_metadata?.provider === "email" && Date.parse(u.created_at) > hace48h,
  );
  if (!pendiente?.email) return Response.json({ ultimas, reenviar: "no hay cuentas sin confirmar de las últimas 48 h" });

  const anon = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const r = await anon.auth.resend({ type: "signup", email: pendiente.email });
  return Response.json({
    ultimas,
    reenviar: {
      a: tapar(pendiente.email),
      ok: !r.error,
      error: r.error ? { mensaje: r.error.message, estado: r.error.status, codigo: (r.error as { code?: string }).code ?? null } : null,
    },
  });
}
