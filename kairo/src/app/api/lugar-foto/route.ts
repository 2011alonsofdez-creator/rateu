import { NextResponse, type NextRequest } from "next/server";
import { FOTO, claveGoogleMaps } from "@/lib/ia/google-places";

export const runtime = "nodejs";
export const preferredRegion = "fra1";

/* LA FOTO DE UN SITIO (12-12). El navegador pide /api/lugar-foto?n=…
   y aquí se le pregunta a Google con la clave, que nunca sale del
   servidor. Google devuelve una dirección de la foto sin clave, y a esa
   se redirige. Con tope por IP para que nadie gaste la cuota en bucle. */

const porIp = new Map<string, number[]>();
function demasiadas(ip: string): boolean {
  const ahora = Date.now();
  const previas = (porIp.get(ip) ?? []).filter((t) => ahora - t < 60_000);
  if (previas.length >= 60) return true;
  previas.push(ahora);
  porIp.set(ip, previas);
  if (porIp.size > 5000) porIp.clear();
  return false;
}

export async function GET(req: NextRequest) {
  const clave = claveGoogleMaps();
  const nombre = req.nextUrl.searchParams.get("n") ?? "";
  if (!clave || !FOTO.test(nombre)) return new NextResponse(null, { status: 404 });
  const ip = (req.headers.get("x-forwarded-for") ?? "?").split(",")[0].trim();
  if (demasiadas(ip)) return new NextResponse(null, { status: 429 });

  try {
    const r = await fetch(
      `https://places.googleapis.com/v1/${nombre}/media?maxWidthPx=480&skipHttpRedirect=true`,
      { headers: { "X-Goog-Api-Key": clave }, signal: AbortSignal.timeout(5000) },
    );
    if (!r.ok) return new NextResponse(null, { status: 404 });
    const { photoUri } = (await r.json()) as { photoUri?: string };
    if (!photoUri || !/^https:\/\/[a-z0-9.-]+\.(googleusercontent|ggpht|google)\.com\//i.test(photoUri)) {
      return new NextResponse(null, { status: 404 });
    }
    return NextResponse.redirect(photoUri, {
      status: 302,
      headers: { "cache-control": "public, max-age=86400" },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
