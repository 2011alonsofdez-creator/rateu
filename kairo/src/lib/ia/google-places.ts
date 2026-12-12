/* GOOGLE MAPS DE VERDAD (12-12).
 *
 * Con la clave de Google Maps Platform en Vercel (GOOGLE_MAPS_API_KEY),
 * los sitios salen de Google Places: con foto, estrellas, número de
 * opiniones, si está abierto ahora, teléfono y web. Sin la clave, todo
 * sigue funcionando con OpenStreetMap (ver mapas.ts).
 *
 * La clave NUNCA sale al navegador: las fotos y el mapa se piden a través
 * de /api/lugar-foto y /api/mapa, que la añaden en el servidor. */

export const claveGoogleMaps = () => process.env.GOOGLE_MAPS_API_KEY?.trim() || "";
export const hayGoogleMaps = () => Boolean(claveGoogleMaps());

export type SitioGoogle = {
  titulo: string;
  direccion: string;
  lat: number;
  lon: number;
  tipo?: string;
  valoracion?: number;
  opiniones?: number;
  abierto?: boolean;
  telefono?: string;
  web?: string;
  /** Nombre interno de la primera foto ("places/…/photos/…"). */
  foto?: string;
  enlace?: string;
};

const CAMPOS = [
  "places.displayName",
  "places.formattedAddress",
  "places.shortFormattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.currentOpeningHours.openNow",
  "places.photos",
  "places.primaryTypeDisplayName",
  "places.googleMapsUri",
  "places.nationalPhoneNumber",
  "places.websiteUri",
].join(",");

type Crudo = {
  displayName?: { text?: string };
  formattedAddress?: string;
  shortFormattedAddress?: string;
  location?: { latitude?: number; longitude?: number };
  rating?: number;
  userRatingCount?: number;
  currentOpeningHours?: { openNow?: boolean };
  photos?: { name?: string }[];
  primaryTypeDisplayName?: { text?: string };
  googleMapsUri?: string;
  nationalPhoneNumber?: string;
  websiteUri?: string;
};

const http = (v?: string) => (v && /^https:\/\//i.test(v) ? v.slice(0, 400) : undefined);

/** Busca sitios en Google. null si no hay clave o falla (se usa OpenStreetMap). */
export async function buscarEnGoogle(
  consulta: string,
  opciones: { cerca?: { lat: number; lon: number }; radio?: number; cuantos?: number; plazo?: number } = {},
): Promise<SitioGoogle[] | null> {
  const clave = claveGoogleMaps();
  if (!clave) return null;
  try {
    const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-Goog-Api-Key": clave,
        "X-Goog-FieldMask": CAMPOS,
      },
      body: JSON.stringify({
        textQuery: consulta.slice(0, 200),
        languageCode: "es",
        regionCode: "ES",
        pageSize: Math.min(opciones.cuantos ?? 5, 8),
        ...(opciones.cerca
          ? {
              locationBias: {
                circle: {
                  center: { latitude: opciones.cerca.lat, longitude: opciones.cerca.lon },
                  radius: opciones.radio ?? 3000,
                },
              },
            }
          : {}),
      }),
      signal: AbortSignal.timeout(opciones.plazo ?? 5000),
      cache: "no-store",
    });
    if (!r.ok) {
      console.error("[kairo] Google Places:", r.status);
      return null;
    }
    const datos = (await r.json()) as { places?: Crudo[] };
    return (datos.places ?? [])
      .map((p) => ({
        titulo: (p.displayName?.text ?? "").slice(0, 80),
        direccion: (p.shortFormattedAddress ?? p.formattedAddress ?? "").slice(0, 160),
        lat: Number(p.location?.latitude),
        lon: Number(p.location?.longitude),
        tipo: p.primaryTypeDisplayName?.text?.slice(0, 40),
        valoracion: typeof p.rating === "number" ? p.rating : undefined,
        opiniones: typeof p.userRatingCount === "number" ? p.userRatingCount : undefined,
        abierto: typeof p.currentOpeningHours?.openNow === "boolean" ? p.currentOpeningHours.openNow : undefined,
        telefono: p.nationalPhoneNumber?.slice(0, 40),
        web: http(p.websiteUri),
        foto: p.photos?.[0]?.name && FOTO.test(p.photos[0].name) ? p.photos[0].name : undefined,
        enlace: http(p.googleMapsUri),
      }))
      .filter((s) => s.titulo && Number.isFinite(s.lat) && Number.isFinite(s.lon));
  } catch {
    return null;
  }
}

/** Forma válida del nombre de una foto de Google Places. */
export const FOTO = /^places\/[A-Za-z0-9_-]{5,300}\/photos\/[A-Za-z0-9_-]{5,800}$/;
