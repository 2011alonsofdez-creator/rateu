import { timingSafeEqual } from "node:crypto";
import { clienteAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* UN USUARIO DE PRUEBA DE USAR Y TIRAR (26-12).
 *
 * Para probar Kairo como lo usa la gente (entrar, chatear, ajustes) desde
 * GitHub Actions. Detrás de CRON_SECRET.
 *
 *   - "crear": una cuenta ya confirmada, kairo-prueba-<hora>@example.com
 *     (dominio reservado: nunca llega un correo a nadie), SIN contraseña.
 *     Devuelve un enlace de entrada de un solo uso, como el del correo.
 *   - "borrar": borra TODAS las kairo-prueba-*@example.com.
 *
 * Usa la llave de administrador (ver admin.ts) porque crear una cuenta
 * confirmada sin correo es justo lo que un usuario no puede hacer. */

const PATRON = /^kairo-prueba-\d+@example\.com$/;

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });
  const admin = clienteAdmin();
  if (!admin) return Response.json({ error: "sin_admin" }, { status: 503 });

  const { accion } = ((await req.json().catch(() => null)) ?? {}) as { accion?: string };

  if (accion === "crear") {
    const email = `kairo-prueba-${Date.now()}@example.com`;
    const { error } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { nombre: "Prueba", fecha_nacimiento: "2010-05-05" },
    });
    if (error) return Response.json({ error: error.message }, { status: 500 });
    const { data, error: e2 } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (e2 || !data.properties?.hashed_token) return Response.json({ error: e2?.message ?? "sin_enlace" }, { status: 500 });
    return Response.json({
      email,
      ruta: `/auth/callback?token_hash=${data.properties.hashed_token}&type=magiclink&volver=/chat`,
    });
  }

  if (accion === "borrar") {
    let borradas = 0;
    for (let pagina = 1; pagina <= 20; pagina++) {
      const { data, error } = await admin.auth.admin.listUsers({ page: pagina, perPage: 200 });
      if (error) return Response.json({ error: error.message, borradas }, { status: 500 });
      for (const u of data.users) {
        if (u.email && PATRON.test(u.email)) {
          await admin.auth.admin.deleteUser(u.id);
          borradas++;
        }
      }
      if (data.users.length < 200) break;
    }
    return Response.json({ borradas });
  }

  return Response.json({ error: "accion_desconocida" }, { status: 400 });
}
