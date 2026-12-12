import { NextResponse, type NextRequest } from "next/server";
import { claveGoogleMaps } from "@/lib/ia/google-places";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* EL MAPA DE GOOGLE (12-12): una imagen del mapa de verdad con los
   sitios numerados, pedida aquí para que la clave no salga del servidor.
   /api/mapa?m=lat,lon|lat,lon…&yo=lat,lon */

const NUM = /^-?\d{1,3}(\.\d{1,7})?$/;
const punto = (t: string) => {
  const [a, b] = t.split(",");
  return a && b && NUM.test(a) && NUM.test(b) && Math.abs(+a) <= 90 && Math.abs(+b) <= 180 ? `${+a},${+b}` : null;
};

// Estilo oscuro, a juego con Kairo.
const ESTILO = [
  "element:geometry|color:0x1d2028",
  "element:labels.text.fill|color:0x9aa0ad",
  "element:labels.text.stroke|color:0x0d0f14",
  "feature:road|element:geometry|color:0x2c303a",
  "feature:road.highway|element:geometry|color:0x3a3f4b",
  "feature:water|element:geometry|color:0x0e1a2b",
  "feature:poi|element:geometry|color:0x23262e",
  "feature:poi.park|element:geometry|color:0x17261d",
  "feature:transit|element:geometry|color:0x23262e",
]
  .map((e) => `&style=${encodeURIComponent(e)}`)
  .join("");

const porIp = new Map<string, number[]>();
function demasiadas(ip: string): boolean {
  const ahora = Date.now();
  const previas = (porIp.get(ip) ?? []).filter((t) => ahora - t < 60_000);
  if (previas.length >= 30) return true;
  previas.push(ahora);
  porIp.set(ip, previas);
  if (porIp.size > 5000) porIp.clear();
  return false;
}

export async function GET(req: NextRequest) {
  const clave = claveGoogleMaps();
  if (!clave) return new NextResponse(null, { status: 404 });
  const ip = (req.headers.get("x-forwarded-for") ?? "?").split(",")[0].trim();
  if (demasiadas(ip)) return new NextResponse(null, { status: 429 });

  const marcas = (req.nextUrl.searchParams.get("m") ?? "")
    .split("|")
    .map(punto)
    .filter((p): p is string => Boolean(p))
    .slice(0, 8);
  const yo = punto(req.nextUrl.searchParams.get("yo") ?? "");
  if (!marcas.length && !yo) return new NextResponse(null, { status: 400 });

  const url =
    "https://maps.googleapis.com/maps/api/staticmap?size=640x320&scale=2&language=es" +
    ESTILO +
    marcas.map((p, i) => `&markers=${encodeURIComponent(`color:0xff4a1c|label:${i + 1}|${p}`)}`).join("") +
    (yo ? `&markers=${encodeURIComponent(`color:0x3b82f6|size:small|${yo}`)}` : "") +
    (marcas.length + (yo ? 1 : 0) === 1 ? "&zoom=15" : "") +
    `&key=${encodeURIComponent(clave)}`;

  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!r.ok || !r.body) return new NextResponse(null, { status: 502 });
    return new NextResponse(r.body, {
      headers: {
        "content-type": r.headers.get("content-type") ?? "image/png",
        "cache-control": "public, max-age=86400",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
