/* ENTORNO DE DESARROLLO (25-12): las claves de JUGUETE del Supabase local.
 * Se firman con un secreto de pruebas que solo existe en tu máquina; no
 * abren nada real. */
import { createHmac } from "node:crypto";

export const SECRETO_DEV = "kairo-dev-secreto-de-juguete-solo-para-pruebas-locales";
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const firmar = (rol) => {
  const cuerpo = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role: rol, iss: "supabase-dev", iat: 1766000000, exp: 2081000000 })}`;
  return `${cuerpo}.${createHmac("sha256", SECRETO_DEV).update(cuerpo).digest("base64url")}`;
};
export const ANON_DEV = firmar("anon");
export const SERVICE_DEV = firmar("service_role");
export const URL_DEV = "http://127.0.0.1:54321";

if (process.argv[1]?.endsWith("claves.mjs")) {
  console.log(`NEXT_PUBLIC_SUPABASE_URL=${URL_DEV}\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${ANON_DEV}\nSUPABASE_SERVICE_ROLE_KEY=${SERVICE_DEV}`);
}
