import type { Fuente } from "@/lib/tipos";

/* CONECTOR DE MAPAS (12-12).
 *
 * Kairo ya sabía enseñar sitios de Google Maps, pero solo cuando
 * contestaba Gemini con su buscador de mapas, y Gemini pasa medio día sin
 * cuota. Esto funciona siempre y sin claves:
 *
 *   · Dónde está un sitio, y cosas "en" una ciudad ("farmacias en
 *     Valencia"): OpenStreetMap (Nominatim), gratis.
 *   · Cuánto se tarda de un sitio a otro, en coche o andando: OSRM, el
 *     calculador de rutas libre de OpenStreetMap.
 *   · Y siempre, el botón para abrirlo en Google Maps, que es donde la
 *     gente mira las rutas de verdad (con tráfico, transporte público…).
 *
 * Los datos van al prompt como un bloque más de hechos, con sus enlaces,
 * para que el modelo los use en vez de inventarse distancias.
 */

const AGENTE = "Kairo/1.0 (asistente en espanol; contacto via web)";

export type PeticionMapa =
  | { tipo: "ruta"; origen: string; destino: string; modo: "coche" | "andando" }
  | { tipo: "sitio"; consulta: string };

const limpio = (t: string) =>
  t
    .replace(/[¿?¡!]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const sinFinal = (t: string) =>
  t
    .replace(/\b(en (coche|carro|auto|moto|bici(cleta)?|tren|bus|autob[uú]s|metro)|a pie|andando|caminando)\b.*$/i, "")
    .replace(/[.,;]+$/, "")
    .trim();

/** ¿La pregunta pide un mapa? Si no, null. */
export function pideMapa(pregunta: string): PeticionMapa | null {
  const t = limpio(pregunta);
  if (t.length < 6 || t.length > 200) return null;
  const andando = /\b(andando|a pie|caminando|caminar)\b/i.test(t);
  const modo = andando ? "andando" : "coche";

  // "cómo llego de Madrid a Toledo", "cuánto se tarda de A a B", "distancia entre A y B"
  const ruta =
    /\b(?:como (?:llego|voy|se va|ir)|c[oó]mo (?:llego|voy|se va|ir)|cu[aá]nto (?:se )?tard(?:a|as|an|o|ar[ée])|cu[aá]nto hay|cu[aá]ntos? (?:km|kil[oó]metros)(?: hay)?|distancia|ruta|trayecto|tiempo)\b.*?\b(?:de(?:sde)?|entre)\s+(.+?)\s+(?:a|al|hasta|y)\s+(.+)$/i.exec(
      t,
    );
  if (ruta) {
    const origen = sinFinal(ruta[1]);
    const destino = sinFinal(ruta[2]);
    if (origen.length >= 2 && destino.length >= 2) return { tipo: "ruta", origen, destino, modo };
  }

  // "dónde está el Bernabéu", "dirección de la Sagrada Familia", "cómo llego al Retiro"
  const sitio =
    /\b(?:d[oó]nde (?:est[aá]|queda|cae|hay)|direcci[oó]n (?:de|del)|ubicaci[oó]n (?:de|del)|mapa (?:de|del)|c[oó]mo (?:llego|voy|se llega) (?:a|al|hasta))\s+(.+)$/i.exec(
      t,
    );
  if (sitio) {
    const consulta = sinFinal(sitio[1]).replace(/^(el|la|los|las)\s+/i, "");
    // "dónde está mi móvil" no es un sitio del mapa.
    if (/^(mi|mis|tu|tus|su|sus|eso|esto)\b/i.test(consulta)) return null;
    if (consulta.length >= 3) return { tipo: "sitio", consulta };
  }

  // "farmacias en Valencia", "restaurantes cerca de la Plaza Mayor"
  const lugares =
    /\b(farmacias?|restaurantes?|bares?|hoteles?|hospital(?:es)?|gasolineras?|supermercados?|cajeros?|parkings?|aparcamientos?|museos?|playas?|parques?|gimnasios?|cines?|bibliotecas?|estaciones?|centros? de salud|comisar[ií]as?)\s+(?:en|cerca de|por)\s+(.+)$/i.exec(
      t,
    );
  if (lugares) return { tipo: "sitio", consulta: `${lugares[1]} en ${sinFinal(lugares[2])}` };

  return null;
}

type Lugar = { nombre: string; lat: number; lon: number };

async function json<T>(url: string, plazo: number): Promise<T | null> {
  try {
    const r = await fetch(url, {
      headers: { "user-agent": AGENTE, "accept-language": "es" },
      signal: AbortSignal.timeout(plazo),
      cache: "no-store",
    });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null;
  }
}

async function buscarLugares(consulta: string, cuantos: number, plazo: number): Promise<Lugar[]> {
  const url =
    "https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=0" +
    `&limit=${cuantos}&q=${encodeURIComponent(consulta)}` +
    // Preferencia (no obligación) por España: "el Retiro" es el de Madrid.
    "&viewbox=-9.5,43.9,4.4,35.9";
  const datos = await json<{ display_name?: string; lat?: string; lon?: string }[]>(url, plazo);
  return (datos ?? [])
    .map((d) => ({ nombre: String(d.display_name ?? ""), lat: Number(d.lat), lon: Number(d.lon) }))
    .filter((l) => l.nombre && Number.isFinite(l.lat) && Number.isFinite(l.lon));
}

async function calcularRuta(a: Lugar, b: Lugar, modo: "coche" | "andando", plazo: number) {
  const base =
    modo === "andando"
      ? "https://routing.openstreetmap.de/routed-foot/route/v1/foot"
      : "https://router.project-osrm.org/route/v1/driving";
  const datos = await json<{ routes?: { distance?: number; duration?: number }[] }>(
    `${base}/${a.lon},${a.lat};${b.lon},${b.lat}?overview=false`,
    plazo,
  );
  const r = datos?.routes?.[0];
  if (!r || !Number.isFinite(r.distance) || !Number.isFinite(r.duration)) return null;
  return { km: (r.distance as number) / 1000, minutos: (r.duration as number) / 60 };
}

const corto = (nombre: string) => nombre.split(",").slice(0, 3).join(",").trim();

function duracion(min: number): string {
  const m = Math.round(min);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

const enlaceSitio = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const enlaceRuta = (o: string, d: string, modo: "coche" | "andando") =>
  `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(o)}&destination=${encodeURIComponent(d)}&travelmode=${modo === "andando" ? "walking" : "driving"}`;

export type DatosMapa = { hechos: string; fuentes: Fuente[] };

/** Los datos de mapa para la pregunta, o null si no pide mapa o no se encuentra. */
export async function datosDeMapa(pregunta: string, plazo = 6000): Promise<DatosMapa | null> {
  const p = pideMapa(pregunta);
  if (!p) return null;
  const fin = Date.now() + plazo;
  const queda = () => Math.max(500, fin - Date.now());

  if (p.tipo === "ruta") {
    const [a, b] = await Promise.all([
      buscarLugares(p.origen, 1, queda()),
      buscarLugares(p.destino, 1, queda()),
    ]);
    const enlace = enlaceRuta(p.origen, p.destino, p.modo);
    const fuente: Fuente = {
      titulo: `Ruta de ${p.origen} a ${p.destino} en Google Maps`,
      url: enlace,
      dominio: "maps.google.com",
      tipo: "mapa",
    };
    if (!a[0] || !b[0]) {
      return {
        hechos:
          `DATOS DE MAPA [[maps.google.com]]\n- No he podido situar en el mapa "${!a[0] ? p.origen : p.destino}".\n` +
          `- Enlace para ver la ruta en Google Maps: ${enlace}`,
        fuentes: [fuente],
      };
    }
    const r = await calcularRuta(a[0], b[0], p.modo, queda());
    const lineas = [
      `DATOS DE MAPA (OpenStreetMap; tiempos sin tráfico) [[maps.google.com]]`,
      `- Origen: ${corto(a[0].nombre)}`,
      `- Destino: ${corto(b[0].nombre)}`,
      r
        ? `- ${p.modo === "andando" ? "Andando" : "En coche"}: unos ${r.km < 10 ? r.km.toFixed(1).replace(".", ",") : Math.round(r.km)} km y ${duracion(r.minutos)}`
        : "- No he podido calcular la ruta ahora mismo.",
      `- Ver la ruta (con tráfico y transporte público) en Google Maps: ${enlace}`,
    ];
    return { hechos: lineas.join("\n"), fuentes: [fuente] };
  }

  const varios = /\s+en\s+/.test(p.consulta) && /^(farmacia|restaurante|bar|hotel|hospital|gasolinera|supermercado|cajero|parking|aparcamiento|museo|playa|parque|gimnasio|cine|biblioteca|estaci|centro|comisar)/i.test(p.consulta);
  const lugares = await buscarLugares(p.consulta, varios ? 5 : 1, queda());
  const enlace = enlaceSitio(p.consulta);
  const fuentes: Fuente[] = [
    { titulo: `${p.consulta} en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" },
  ];
  if (!lugares.length) {
    return {
      hechos: `DATOS DE MAPA [[maps.google.com]]\n- No lo he encontrado en OpenStreetMap.\n- Buscarlo en Google Maps: ${enlace}`,
      fuentes,
    };
  }
  const lineas = [
    `DATOS DE MAPA (OpenStreetMap) [[maps.google.com]]`,
    ...lugares.map(
      (l) => `- ${corto(l.nombre)} → ${enlaceSitio(`${l.lat},${l.lon}`)}`,
    ),
    `- Ver en Google Maps: ${enlace}`,
  ];
  return { hechos: lineas.join("\n"), fuentes };
}
