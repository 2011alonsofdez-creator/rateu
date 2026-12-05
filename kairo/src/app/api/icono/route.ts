import { NextResponse, type NextRequest } from "next/server";

/* EL LOGO DE UNA WEB, SERVIDO DESDE KAIRO.
 *
 * Debajo de cada respuesta salen los logos de las primeras fuentes. Si
 * el navegador los pide directamente a Google, muchos bloqueadores de
 * anuncios y redes de colegio o empresa los cortan, y en vez del logo
 * sale una letra. Pedidos desde aquí llegan siempre, y de paso quien lee
 * no le cuenta a Google qué fuentes está mirando.
 *
 * Solo se pide a dos servicios fijos de iconos —nunca a la dirección que
 * mande el navegador—, así que esto no sirve para que alguien use Kairo
 * de puente hacia otras webs. El dominio se valida antes de usarlo. */

const DOMINIO = /^(?=.{3,100}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,24}$/;

const ORIGENES = (d: string) => [
  `https://www.google.com/s2/favicons?domain=${d}&sz=64`,
  `https://icons.duckduckgo.com/ip3/${d}.ico`,
];

/* Como mucho 120 logos por minuto y dirección: una respuesta enseña dos;
   más que esto es alguien usando Kairo de servidor de iconos gratis. */
const porIp = new Map<string, number[]>();
function demasiados(ip: string): boolean {
  const ahora = Date.now();
  const previos = (porIp.get(ip) ?? []).filter((t) => ahora - t < 60_000);
  previos.push(ahora);
  porIp.set(ip, previos);
  if (porIp.size > 5000) porIp.clear();
  return previos.length > 120;
}

export async function GET(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "?").split(",")[0].trim();
  if (demasiados(ip)) return new NextResponse(null, { status: 429 });
  const d = (req.nextUrl.searchParams.get("d") ?? "").trim().toLowerCase().replace(/^www\./, "");
  if (!DOMINIO.test(d)) return new NextResponse(null, { status: 400 });

  for (const url of ORIGENES(d)) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(3000), redirect: "follow" });
      const tipo = r.headers.get("content-type") ?? "";
      if (!r.ok || !tipo.startsWith("image/")) continue;
      const cuerpo = await r.arrayBuffer();
      if (cuerpo.byteLength < 100 || cuerpo.byteLength > 200_000) continue;
      return new NextResponse(cuerpo, {
        headers: {
          "Content-Type": tipo,
          "Cache-Control": "public, max-age=604800, s-maxage=2592000, immutable",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch {
      /* el siguiente */
    }
  }
  return new NextResponse(null, { status: 404, headers: { "Cache-Control": "public, max-age=86400" } });
}
