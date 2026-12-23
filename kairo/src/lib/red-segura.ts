import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/* DESCARGAR PÁGINAS DE FUERA SIN ABRIR LA PUERTA DE DENTRO (1-12).
 *
 * Kairo lee páginas que salen en las búsquedas. Esas direcciones no las
 * elegimos nosotros: una página trampa puede apuntar a "localhost", a
 * una IP interna o redirigir ahí, para que el servidor se pida cosas a
 * sí mismo o a su red (SSRF). Aquí se comprueba, antes de cada salto,
 * que el destino es una dirección pública de internet, y se lee como
 * mucho un tope de bytes para que una página enorme no tumbe nada. */

export function ipPrivada(ip: string): boolean {
  if (isIP(ip) === 6) {
    const v = ip.toLowerCase();
    if (v === "::1" || v === "::") return true;
    if (v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80")) return true;
    const m = /::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(v);
    return m ? ipPrivada(m[1]) : false;
  }
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 || a === 10 || a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

/** ¿Se puede pedir esta dirección desde el servidor? */
export async function esPublica(direccion: string): Promise<boolean> {
  let u: URL;
  try {
    u = new URL(direccion);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  if (u.username || u.password) return false;
  if (u.port && u.port !== "80" && u.port !== "443") return false;
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || host === "localhost" || /\.(local|internal|localhost|lan)$/.test(host)) return false;
  if (isIP(host)) return !ipPrivada(host);
  try {
    const ips = await lookup(host, { all: true });
    return ips.length > 0 && ips.every((r) => !ipPrivada(r.address));
  } catch {
    return false;
  }
}

/** fetch de una página de fuera: solo destinos públicos, como mucho 3
 *  redirecciones (cada una comprobada) y `maxBytes` leídos. Nunca lanza. */
export async function traerPublica(
  direccion: string,
  init: { headers?: Record<string, string>; plazo: number; maxBytes: number },
): Promise<{ ok: boolean; tipo: string; texto: string }> {
  const nada = { ok: false, tipo: "", texto: "" };
  const fin = Date.now() + init.plazo;
  let url = direccion;
  try {
    for (let salto = 0; salto <= 3; salto++) {
      if (!(await esPublica(url))) return nada;
      const r = await fetch(url, {
        headers: init.headers,
        redirect: "manual",
        cache: "no-store",
        signal: AbortSignal.timeout(Math.max(500, fin - Date.now())),
      });
      if (r.status >= 300 && r.status < 400) {
        const sig = r.headers.get("location");
        if (!sig) return nada;
        url = new URL(sig, url).toString();
        continue;
      }
      if (!r.ok || !r.body) return nada;
      const lector = r.body.getReader();
      const trozos: Uint8Array[] = [];
      let total = 0;
      while (total < init.maxBytes) {
        const { done, value } = await lector.read();
        if (done) break;
        trozos.push(value);
        total += value.byteLength;
      }
      await lector.cancel().catch(() => {});
      const texto = new TextDecoder().decode(Buffer.concat(trozos).subarray(0, init.maxBytes));
      return { ok: true, tipo: r.headers.get("content-type") ?? "", texto };
    }
  } catch {
    /* tiempo agotado, red, etc. */
  }
  return nada;
}
