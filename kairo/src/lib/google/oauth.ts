import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto";

/* CONECTAR LA CUENTA DE GOOGLE (16-12).
 *
 * El flujo de siempre de "Iniciar sesión con Google": Kairo te manda a
 * Google, das permiso, Google vuelve a /api/conectores/google/vuelta con
 * un código, y ese código se cambia por un permiso duradero (refresh
 * token) que se guarda CIFRADO en conexiones_google (migración 0030).
 *
 * Variables en Vercel (las pones tú, nunca en el chat):
 *   GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET  → de Google Cloud
 *   KAIRO_CIFRADO (opcional)                → si no está, la clave de
 *     cifrado se deriva de SUPABASE_SERVICE_ROLE_KEY, que ya existe. */

export const PERMISOS_CALENDAR = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/calendar.events",
];

export const hayGoogle = () => Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());

function clave(): Buffer | null {
  const base = process.env.KAIRO_CIFRADO?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!base) return null;
  return createHash("sha256").update(`kairo-google:${base}`).digest();
}

export function cifrar(texto: string): string {
  const k = clave();
  if (!k) throw new Error("sin_clave_cifrado");
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", k, iv);
  const datos = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  return `v1.${iv.toString("base64url")}.${c.getAuthTag().toString("base64url")}.${datos.toString("base64url")}`;
}

export function descifrar(cifrado: string): string | null {
  try {
    const k = clave();
    const [v, iv, tag, datos] = cifrado.split(".");
    if (!k || v !== "v1") return null;
    const d = createDecipheriv("aes-256-gcm", k, Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(datos, "base64url")), d.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export const vuelta = (origen: string) => `${origen}/api/conectores/google/vuelta`;

export function urlDePermiso(origen: string, estado: string, permisos = PERMISOS_CALENDAR): string {
  const u = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  u.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!.trim());
  u.searchParams.set("redirect_uri", vuelta(origen));
  u.searchParams.set("response_type", "code");
  u.searchParams.set("scope", permisos.join(" "));
  u.searchParams.set("access_type", "offline");
  u.searchParams.set("prompt", "consent");
  u.searchParams.set("include_granted_scopes", "true");
  u.searchParams.set("state", estado);
  return u.toString();
}

type Tokens = { access_token?: string; refresh_token?: string; scope?: string; id_token?: string; expires_in?: number; error?: string };

export async function canjearCodigo(codigo: string, origen: string): Promise<Tokens> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: codigo,
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      redirect_uri: vuelta(origen),
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  return (await r.json().catch(() => ({ error: "respuesta_rara" }))) as Tokens;
}

/** Un pase de una hora a partir del permiso guardado. */
export async function paseDeAcceso(refresh: string): Promise<string | null> {
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: refresh,
      client_id: process.env.GOOGLE_CLIENT_ID!.trim(),
      client_secret: process.env.GOOGLE_CLIENT_SECRET!.trim(),
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  const j = (await r?.json().catch(() => null)) as Tokens | null;
  return j?.access_token ?? null;
}

export async function revocar(token: string): Promise<void> {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(token)}`, {
    method: "POST",
    signal: AbortSignal.timeout(6000),
  }).catch(() => {});
}

/** El correo de la cuenta, sacado del id_token (sin verificar firma: solo para enseñarlo). */
export function emailDe(idToken?: string): string {
  try {
    const cuerpo = JSON.parse(Buffer.from((idToken ?? "").split(".")[1] ?? "", "base64url").toString("utf8"));
    return typeof cuerpo.email === "string" ? cuerpo.email : "";
  } catch {
    return "";
  }
}
