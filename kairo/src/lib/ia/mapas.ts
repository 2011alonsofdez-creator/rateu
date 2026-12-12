import type { Fuente } from "@/lib/tipos";
import { buscarEnGoogle, type SitioGoogle } from "@/lib/ia/google-places";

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
  | { tipo: "sitio"; consulta: string }
  /* Con tu ubicación (12-12): solo si el navegador la manda, y solo para
     esta pregunta. No se guarda en ningún sitio. */
  | { tipo: "cerca"; que: string }
  /* "el McDonald's más cercano al Bernabéu", "farmacias cerca de la Plaza
     Mayor": lo mismo que "cerca de mí", pero alrededor de un sitio (12-12). */
  | { tipo: "cercaDe"; que: string; de: string }
  | { tipo: "hasta"; destino: string; modo: "coche" | "andando" | null }
  | { tipo: "donde_estoy" };

export type Ubicacion = { lat: number; lon: number };

/** Frases que necesitan saber dónde estás. El navegador mira esto para
 *  decidir si pide la ubicación: si no hace falta, no se pide. */
export const NECESITA_UBICACION =
  /(^|[^\p{L}])(cerca de m[ií]|cerca de aqu[ií]|aqu[ií] cerca|por aqu[ií]|cerca de donde estoy|mi ubicaci[oó]n|d[oó]nde estoy|desde aqu[ií]|desde donde estoy|m[aá]s cercan[oa]s?(?!\s+(?:a|al|a la|de|del)\s+(?!m[ií](?![\p{L}]))))(?![\p{L}])/iu;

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
export function pideMapa(pregunta: string, conUbicacion = false): PeticionMapa | null {
  const t = limpio(pregunta);
  if (t.length < 6 || t.length > 200) return null;
  const andando = /\b(andando|a pie|caminando|caminar)\b/i.test(t);
  const modo = andando ? "andando" : "coche";

  if (conUbicacion) {
    if (/\b(d[oó]nde estoy|mi ubicaci[oó]n)\b/i.test(t) && !/\b(llego|voy|ir)\b/i.test(t)) return { tipo: "donde_estoy" };
    // "cómo llego al Retiro desde aquí", "cuánto tardo hasta la estación"
    const hasta =
      /\b(?:c[oó]mo (?:llego|voy|se llega)|cu[aá]nto (?:tardo|se tarda|hay)|ll[eé]vame|ruta)\s+(?:a|al|hasta|para ir a)\s+(.+?)(?:\s+desde (?:aqu[ií]|donde estoy|mi casa))?$/i.exec(
        t,
      );
    if (hasta && NECESITA_UBICACION.test(t)) {
      const destino = sinFinal(hasta[1]);
      if (destino.length >= 2) return { tipo: "hasta", destino, modo: andando ? "andando" : null };
    }
    // "farmacias cerca de mí", "la gasolinera más cercana", "un bar por aquí"
    const cerca =
      /\b(farmacias?|restaurantes?|bares?|cafeter[ií]as?|hoteles?|hospital(?:es)?|urgencias|gasolineras?|supermercados?|cajeros?|parkings?|aparcamientos?|museos?|playas?|parques?|gimnasios?|cines?|bibliotecas?|estaci[oó]n(?:es)?(?: de (?:metro|tren|autob[uú]s))?|paradas? de (?:metro|autob[uú]s|bus)|centros? de salud|comisar[ií]as?|tiendas?|panader[ií]as?|ferreter[ií]as?|peluquer[ií]as?|mercadona|lidl|carrefour|dia|zara|mcdonald'?s|burger king)\b/i.exec(
        t,
      );
    if (cerca && /(cerca|aqu[ií]|por aqu[ií])/i.test(t)) return { tipo: "cerca", que: cerca[1] };
  }

  const cercaDeAlgo =
    /^(?:(?:d[oó]nde (?:est[aá]|hay|queda|tengo)|busca(?:me)?|dime|cu[aá]l es)\s+)?(?:el|la|los|las|un|una|alg[uú]n|alguna)?\s*(.{2,60}?)\s+(?:m[aá]s cercan[oa]s?\s+(?:a|al|a la|de|del)|cerca\s+(?:de|del)|al lado (?:de|del)|junto a(?:l)?)\s+(.{2,80})$/i.exec(
      t,
    );
  if (cercaDeAlgo) {
    const de = sinFinal(cercaDeAlgo[2]).replace(/^(el|la|los|las)\s+/i, "");
    // Cadenas escritas "a lo rápido": así las encuentra el mapa.
    const que = cercaDeAlgo[1]
      .trim()
      .replace(/^mc ?donald'?s?$/i, "McDonald's")
      .replace(/^burguer king$/i, "Burger King")
      .replace(/^kfc$/i, "KFC");
    if (!/^(m[ií]|aqu[ií]|donde estoy|mi casa)$/i.test(de) && de.length >= 3 && que.length >= 2) {
      return { tipo: "cercaDe", que, de };
    }
  }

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

type Lugar = {
  nombre: string;
  lat: number;
  lon: number;
  titulo?: string;
  tipo?: string;
  horario?: string;
  telefono?: string;
  web?: string;
  wikidata?: string;
  imagen?: string;
};

/** Lo que se le enseña al navegador para pintar las tarjetas y el mapa. */
export type LugarMapa = {
  titulo: string;
  direccion: string;
  lat: number;
  lon: number;
  tipo?: string;
  horario?: string;
  telefono?: string;
  web?: string;
  /** Distancia desde ti, ya escrita ("350 m"), si se sabe. */
  distancia?: string;
  /** Enlace para abrirlo o ir en Google Maps. */
  enlace: string;
  /** Solo con Google Places: foto (por nuestro proxy), estrellas, abierto. */
  foto?: string;
  valoracion?: number;
  opiniones?: number;
  abierto?: boolean;
};

type Crudo = {
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
  category?: string;
  type?: string;
  extratags?: Record<string, string> | null;
};

const webSegura = (w?: string) => (w && /^https?:\/\//i.test(w) ? w.slice(0, 200) : undefined);

function aLugar(d: Crudo): Lugar {
  const x = d.extratags ?? {};
  return {
    nombre: String(d.display_name ?? ""),
    lat: Number(d.lat),
    lon: Number(d.lon),
    titulo: d.name ? String(d.name).slice(0, 80) : undefined,
    tipo: d.type && d.type !== "yes" ? String(d.type) : d.category ? String(d.category) : undefined,
    horario: x.opening_hours ? String(x.opening_hours).slice(0, 120) : undefined,
    telefono: (x.phone ?? x["contact:phone"]) ? String(x.phone ?? x["contact:phone"]).slice(0, 40) : undefined,
    web: webSegura(x.website ?? x["contact:website"]),
    wikidata: /^Q\d{1,12}$/.test(x.wikidata ?? "") ? x.wikidata : undefined,
    imagen: /^https:\/\/(upload|commons)\.wikimedia\.org\//.test(x.image ?? "") ? x.image : undefined,
  };
}

/* FOTOS GRATIS (12-12): la de Wikimedia del sitio, si OpenStreetMap
   sabe cuál es su ficha de Wikidata. Sale en monumentos, estadios,
   museos…; en una farmacia de barrio, no (y entonces va el icono). */
async function fotoLibre(l: Lugar, plazo: number): Promise<string | undefined> {
  if (l.imagen) return l.imagen;
  if (!l.wikidata) return undefined;
  const datos = await json<{ claims?: { P18?: { mainsnak?: { datavalue?: { value?: string } } }[] } }>(
    `https://www.wikidata.org/w/api.php?action=wbgetclaims&format=json&property=P18&entity=${l.wikidata}`,
    plazo,
  );
  const archivo = datos?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
  return archivo
    ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(archivo.replace(/ /g, "_"))}?width=480`
    : undefined;
}

async function conFotos(lugares: Lugar[], plazo: number): Promise<Lugar[]> {
  const fotos = await Promise.all(lugares.map((l) => fotoLibre(l, Math.min(plazo, 2500)).catch(() => undefined)));
  return lugares.map((l, i) => ({ ...l, imagen: fotos[i] }));
}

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
    "https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=0&extratags=1" +
    `&limit=${cuantos}&q=${encodeURIComponent(consulta)}` +
    // Preferencia (no obligación) por España: "el Retiro" es el de Madrid.
    "&viewbox=-9.5,43.9,4.4,35.9";
  const datos = await json<Crudo[]>(url, plazo);
  return (datos ?? []).map(aLugar).filter((l) => l.nombre && Number.isFinite(l.lat) && Number.isFinite(l.lon));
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

/** Distancia en línea recta, en km. */
function kmEntre(a: Ubicacion, b: Ubicacion): number {
  const r = (g: number) => (g * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

async function cercaDe(que: string, u: Ubicacion, plazo: number): Promise<Lugar[]> {
  // Una caja de unos 3 km alrededor, y solo dentro de ella.
  const d = 0.03;
  const url =
    "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&bounded=1&extratags=1" +
    `&viewbox=${u.lon - d},${u.lat + d},${u.lon + d},${u.lat - d}` +
    `&q=${encodeURIComponent(que)}`;
  const datos = await json<Crudo[]>(url, plazo);
  return (datos ?? [])
    .map(aLugar)
    .filter((l) => l.nombre && Number.isFinite(l.lat) && Number.isFinite(l.lon))
    .sort((a, b) => kmEntre(u, a) - kmEntre(u, b))
    .slice(0, 5);
}

async function dondeEs(u: Ubicacion, plazo: number): Promise<string | null> {
  const datos = await json<{ display_name?: string }>(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&lat=${u.lat}&lon=${u.lon}`,
    plazo,
  );
  return datos?.display_name ? corto(datos.display_name) : null;
}

const detalles = (l: Lugar) =>
  [l.horario ? `horario: ${l.horario}` : "", l.telefono ? `tel.: ${l.telefono}` : ""].filter(Boolean).join(" · ");

const distancia = (km: number) =>
  km < 1 ? `${Math.round(km * 1000)} m` : `${km < 10 ? km.toFixed(1).replace(".", ",") : Math.round(km)} km`;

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

export type DatosMapa = {
  hechos: string;
  fuentes: Fuente[];
  /** Para las tarjetas y el mapa del chat. */
  lugares?: LugarMapa[];
  /** Dónde centrar el mapa si no hay lugares (tu ubicación). */
  centro?: Ubicacion;
  /** Los sitios vienen de Google: el mapa también será el de Google. */
  google?: boolean;
  /** El mapa de Google insertado, gratis y sin clave. */
  embed?: string;
};

/* EL MAPA DE GOOGLE GRATIS (12-12): Google deja insertar su mapa sin
   clave con output=embed. Se ve el mapa de siempre, con el sitio, la
   búsqueda o la ruta dibujada, y se puede mover. */
const EMBED = "https://maps.google.com/maps?hl=es&output=embed";
const embedSitio = (q: string, z = 16) => `${EMBED}&z=${z}&q=${encodeURIComponent(q)}`;
const embedCerca = (q: string, c: Ubicacion) => `${EMBED}&z=15&q=${encodeURIComponent(q)}&ll=${c.lat},${c.lon}`;
const embedRuta = (o: string, d: string, andando: boolean) =>
  `${EMBED}&saddr=${encodeURIComponent(o)}&daddr=${encodeURIComponent(d)}${andando ? "&dirflg=w" : ""}`;

function deGoogle(g: SitioGoogle, desde?: Ubicacion | null): LugarMapa {
  const km = desde ? kmEntre(desde, g) : null;
  const aqui = desde ? `${desde.lat.toFixed(3)},${desde.lon.toFixed(3)}` : "";
  return {
    titulo: g.titulo,
    direccion: g.direccion,
    lat: g.lat,
    lon: g.lon,
    tipo: g.tipo,
    telefono: g.telefono,
    web: g.web,
    distancia: km !== null ? distancia(km) : undefined,
    enlace: desde
      ? enlaceRuta(aqui, `${g.titulo}, ${g.direccion}`, km !== null && km < 1.5 ? "andando" : "coche")
      : g.enlace ?? enlaceSitio(`${g.titulo}, ${g.direccion}`),
    foto: g.foto ? `/api/lugar-foto?n=${encodeURIComponent(g.foto)}` : undefined,
    valoracion: g.valoracion,
    opiniones: g.opiniones,
    abierto: g.abierto,
  };
}

const lineaGoogle = (l: LugarMapa, i: number) =>
  `- ${i + 1}. ${l.titulo} · ${l.direccion}` +
  (l.distancia ? ` · a ${l.distancia}` : "") +
  (l.valoracion ? ` · ${l.valoracion.toString().replace(".", ",")}★ (${l.opiniones ?? 0} opiniones)` : "") +
  (l.abierto === true ? " · abierto ahora" : l.abierto === false ? " · cerrado ahora" : "") +
  (l.tipo ? ` · ${l.tipo}` : "") +
  ` → ${l.enlace}`;

const direccionDe = (l: Lugar) => {
  const partes = l.nombre.split(",").map((x) => x.trim());
  // Si la primera parte es el nombre, la dirección empieza en la segunda.
  const resto = l.titulo && partes[0] === l.titulo ? partes.slice(1) : partes;
  return resto.slice(0, 3).join(", ");
};

function aMapa(l: Lugar, extra: { distancia?: string; enlace: string }): LugarMapa {
  return {
    titulo: l.titulo || l.nombre.split(",")[0].trim(),
    direccion: direccionDe(l),
    lat: l.lat,
    lon: l.lon,
    tipo: l.tipo,
    horario: l.horario,
    telefono: l.telefono,
    web: l.web,
    foto: l.imagen,
    ...extra,
  };
}

/** Los datos de mapa para la pregunta, o null si no pide mapa o no se encuentra. */
export async function datosDeMapa(
  pregunta: string,
  plazo = 6000,
  ubicacion?: Ubicacion | null,
): Promise<DatosMapa | null> {
  /* Pide algo "cerca de mí" pero el navegador no ha dado la ubicación
     (la has denegado o no hay): se dice, y el enlace de Google Maps la
     usa por su cuenta al abrirlo en el móvil. */
  if (!ubicacion && NECESITA_UBICACION.test(pregunta) && pideMapa(pregunta)?.tipo !== "cercaDe") {
    const q = limpio(pregunta).replace(/^(d[oó]nde (hay|est[aá])|busca(me)?|dime)\s+/i, "");
    const enlace = enlaceSitio(q);
    return {
      hechos:
        `DATOS DE MAPA [[maps.google.com]]\n- No tengo tu ubicación: el navegador no la ha dado (se activa con el permiso de ubicación).\n` +
        `- Abrirlo en Google Maps, que usa tu ubicación: ${enlace}`,
      fuentes: [{ titulo: `${q} en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" }],
    };
  }
  const p = pideMapa(pregunta, Boolean(ubicacion));
  if (!p) return null;
  const fin = Date.now() + plazo;
  const queda = () => Math.max(500, fin - Date.now());
  // Redondeada a ~100 m: de sobra para un mapa, y no da tu portal exacto.
  const aqui = ubicacion ? `${ubicacion.lat.toFixed(3)},${ubicacion.lon.toFixed(3)}` : "";

  if (p.tipo === "donde_estoy" && ubicacion) {
    const sitio = await dondeEs(ubicacion, queda());
    const enlace = enlaceSitio(aqui);
    return {
      hechos:
        `DATOS DE MAPA (tu ubicación, del navegador) [[maps.google.com]]\n` +
        `- Estás por: ${sitio ?? "no he podido poner nombre al sitio"}\n- Verlo en Google Maps: ${enlace}`,
      fuentes: [{ titulo: "Tu ubicación en Google Maps", url: enlace, dominio: "maps.google.com", tipo: "mapa" }],
      centro: ubicacion,
      embed: embedSitio(aqui, 16),
    };
  }

  if (p.tipo === "cerca" && ubicacion) {
    const deG = await buscarEnGoogle(p.que, { cerca: ubicacion, radio: 3000, cuantos: 5, plazo: queda() });
    if (deG?.length) {
      const lugares = deG
        .map((g) => deGoogle(g, ubicacion))
        .sort((a, b) => kmEntre(ubicacion, a) - kmEntre(ubicacion, b));
      const enlace = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.que} cerca de ${aqui}`)}`;
      return {
        hechos: [`DATOS DE MAPA (Google Maps, cerca de tu ubicación) [[maps.google.com]]`, ...lugares.map(lineaGoogle), `- Ver todos en Google Maps: ${enlace}`].join("\n"),
        fuentes: [{ titulo: `${p.que} cerca de ti en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" }],
        centro: ubicacion,
        lugares,
        google: true,
      };
    }
    const lugares = await conFotos(await cercaDe(p.que, ubicacion, queda()), queda());
    const enlace = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.que} cerca de ${aqui}`)}`;
    const fuentes: Fuente[] = [
      { titulo: `${p.que} cerca de ti en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" },
    ];
    if (!lugares.length) {
      return {
        hechos: `DATOS DE MAPA (cerca de tu ubicación) [[maps.google.com]]\n- No he encontrado "${p.que}" a menos de unos 3 km en OpenStreetMap.\n- Buscarlo en Google Maps: ${enlace}`,
        fuentes,
      };
    }
    return {
      hechos: [
        `DATOS DE MAPA (cerca de tu ubicación, en línea recta; OpenStreetMap) [[maps.google.com]]`,
        ...lugares.map(
          (l) =>
            `- ${corto(l.nombre)} · a ${distancia(kmEntre(ubicacion, l))}${detalles(l) ? ` · ${detalles(l)}` : ""} → ${enlaceRuta(aqui, `${l.lat},${l.lon}`, kmEntre(ubicacion, l) < 1.5 ? "andando" : "coche")}`,
        ),
        `- Ver todos en Google Maps: ${enlace}`,
      ].join("\n"),
      fuentes,
      centro: ubicacion,
      embed: embedCerca(p.que, ubicacion),
      lugares: lugares.map((l) =>
        aMapa(l, {
          distancia: distancia(kmEntre(ubicacion, l)),
          enlace: enlaceRuta(aqui, `${l.lat},${l.lon}`, kmEntre(ubicacion, l) < 1.5 ? "andando" : "coche"),
        }),
      ),
    };
  }

  if (p.tipo === "cercaDe") {
    const [sitio] = await buscarLugares(p.de, 1, queda());
    const enlaceTodo = enlaceSitio(`${p.que} cerca de ${p.de}`);
    const fuentesCD: Fuente[] = [
      { titulo: `${p.que} cerca de ${p.de} en Google Maps`, url: enlaceTodo, dominio: "maps.google.com", tipo: "mapa" },
    ];
    if (!sitio) {
      return {
        hechos: `DATOS DE MAPA [[maps.google.com]]\n- No he podido situar "${p.de}" en el mapa.\n- Buscarlo en Google Maps: ${enlaceTodo}`,
        fuentes: fuentesCD,
        embed: embedSitio(`${p.que} cerca de ${p.de}`, 15),
      };
    }
    const punto: Ubicacion = { lat: sitio.lat, lon: sitio.lon };
    const ref = `${punto.lat.toFixed(5)},${punto.lon.toFixed(5)}`;
    const deG = await buscarEnGoogle(p.que, { cerca: punto, radio: 2000, cuantos: 5, plazo: queda() });
    if (deG?.length) {
      const lugares = deG.map((g) => deGoogle(g, punto)).sort((a, b) => kmEntre(punto, a) - kmEntre(punto, b));
      return {
        hechos: [`DATOS DE MAPA (Google Maps, cerca de ${corto(sitio.nombre)}; distancias en línea recta) [[maps.google.com]]`, ...lugares.map(lineaGoogle), `- Ver todos en Google Maps: ${enlaceTodo}`].join("\n"),
        fuentes: fuentesCD,
        lugares,
        google: true,
      };
    }
    const cerca = await conFotos(await cercaDe(p.que, punto, queda()), queda());
    if (!cerca.length) {
      return {
        hechos: `DATOS DE MAPA [[maps.google.com]]\n- No he encontrado "${p.que}" a menos de unos 3 km de ${corto(sitio.nombre)} en OpenStreetMap.\n- Buscarlo en Google Maps: ${enlaceTodo}`,
        fuentes: fuentesCD,
        embed: embedCerca(p.que, punto),
      };
    }
    return {
      hechos: [
        `DATOS DE MAPA (cerca de ${corto(sitio.nombre)}; distancias en línea recta; OpenStreetMap) [[maps.google.com]]`,
        ...cerca.map(
          (l, i) =>
            `- ${i + 1}. ${corto(l.nombre)} · a ${distancia(kmEntre(punto, l))} de ${p.de}${detalles(l) ? ` · ${detalles(l)}` : ""} → ${enlaceRuta(ref, `${l.lat},${l.lon}`, kmEntre(punto, l) < 1.5 ? "andando" : "coche")}`,
        ),
        `- Ver todos en Google Maps: ${enlaceTodo}`,
      ].join("\n"),
      fuentes: fuentesCD,
      embed: embedCerca(p.que, punto),
      lugares: cerca.map((l) =>
        aMapa(l, {
          distancia: distancia(kmEntre(punto, l)),
          enlace: enlaceRuta(ref, `${l.lat},${l.lon}`, kmEntre(punto, l) < 1.5 ? "andando" : "coche"),
        }),
      ),
    };
  }

  if (p.tipo === "hasta" && ubicacion) {
    const [b] = await conFotos(await buscarLugares(p.destino, 1, queda()), queda());
    const destino = b ? `${b.lat},${b.lon}` : p.destino;
    const recta = b ? kmEntre(ubicacion, b) : null;
    const modo = p.modo ?? (recta !== null && recta < 1.5 ? "andando" : "coche");
    const enlace = enlaceRuta(aqui, destino, modo);
    const fuente: Fuente = { titulo: `Cómo llegar a ${p.destino} en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" };
    const r = b ? await calcularRuta({ nombre: "aquí", ...ubicacion }, b, modo, queda()) : null;
    return {
      hechos: [
        `DATOS DE MAPA (desde tu ubicación; tiempos sin tráfico) [[maps.google.com]]`,
        `- Destino: ${b ? corto(b.nombre) : `${p.destino} (no lo he situado en el mapa)`}`,
        r ? `- ${modo === "andando" ? "Andando" : "En coche"}: unos ${distancia(r.km)} y ${duracion(r.minutos)}` : "- No he podido calcular la ruta ahora mismo.",
        `- Ver la ruta en Google Maps: ${enlace}`,
      ].join("\n"),
      fuentes: [fuente],
      centro: ubicacion,
      embed: embedRuta(aqui, destino, modo === "andando"),
      lugares: b ? [aMapa(b, { distancia: r ? distancia(r.km) : undefined, enlace })] : [],
    };
  }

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
    const [conFotoB] = await conFotos([b[0]], queda());
    b[0] = conFotoB;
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
    return {
      hechos: lineas.join("\n"),
      fuentes: [fuente],
      embed: embedRuta(p.origen, p.destino, p.modo === "andando"),
      lugares: [
        aMapa(a[0], { enlace: enlaceSitio(`${a[0].lat},${a[0].lon}`) }),
        aMapa(b[0], { distancia: r ? distancia(r.km) : undefined, enlace }),
      ],
    };
  }

  if (p.tipo !== "sitio") return null;
  const enGoogle = await buscarEnGoogle(p.consulta, { cuantos: 5, plazo: queda() });
  if (enGoogle?.length) {
    const masDeUno = /\s+en\s+/.test(p.consulta);
    const lugares = enGoogle.slice(0, masDeUno ? 5 : 1).map((g) => deGoogle(g));
    const enlace = enlaceSitio(p.consulta);
    return {
      hechos: [`DATOS DE MAPA (Google Maps) [[maps.google.com]]`, ...lugares.map(lineaGoogle), `- Ver en Google Maps: ${enlace}`].join("\n"),
      fuentes: [{ titulo: `${p.consulta} en Google Maps`, url: enlace, dominio: "maps.google.com", tipo: "mapa" }],
      lugares,
      google: true,
    };
  }
  const varios = /\s+en\s+/.test(p.consulta) && /^(farmacia|restaurante|bar|hotel|hospital|gasolinera|supermercado|cajero|parking|aparcamiento|museo|playa|parque|gimnasio|cine|biblioteca|estaci|centro|comisar)/i.test(p.consulta);
  const lugares = await conFotos(await buscarLugares(p.consulta, varios ? 5 : 1, queda()), queda());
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
      (l) => `- ${corto(l.nombre)}${detalles(l) ? ` · ${detalles(l)}` : ""} → ${enlaceSitio(`${l.lat},${l.lon}`)}`,
    ),
    `- Ver en Google Maps: ${enlace}`,
  ];
  return {
    hechos: lineas.join("\n"),
    fuentes,
    embed: varios ? embedSitio(p.consulta, 14) : embedSitio(`${lugares[0].lat},${lugares[0].lon} (${lugares[0].titulo ?? p.consulta})`, 16),
    lugares: lugares.map((l) => aMapa(l, { enlace: enlaceSitio(`${l.titulo ?? ""} ${l.lat},${l.lon}`.trim()) })),
  };
}
