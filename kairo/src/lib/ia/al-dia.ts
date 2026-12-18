/* DATOS AL DÍA, PUESTOS POR DEFECTO (16-12).
 *
 * Como el mapa: sin cuentas, sin claves y gratis. Si la pregunta es del
 * tiempo o de cambiar moneda, se sacan los datos de verdad y van al
 * modelo como hechos comprobados, en vez de que se los invente o busque
 * en webs de relleno.
 *
 *   · El tiempo  → Open-Meteo (geocoding + previsión a 7 días). Sin clave.
 *   · Monedas    → Frankfurter, con los cambios oficiales del Banco
 *                  Central Europeo (los de referencia, del día). Sin clave.
 */

import { futbolAlDia, pideFutbol } from "./futbol";
import { festivosAlDia, PIDE_FESTIVOS } from "./festivos";
import type { Fuente } from "@/lib/tipos";

/* ---------------- EL TIEMPO ---------------- */

export const PIDE_TIEMPO =
  /(\bq(?:u[eé])? tiempo (hace|har[aá]|va a hacer|hay)|el tiempo (en|para|de|hoy|ma[nñ]ana|este)|previsi[oó]n (del tiempo|meteorol)|va a llover|llover[aá]|lloviendo|\bllueve\b|va a nevar|nevar[aá]|\bnieva\b|temperaturas? (en|de|hoy|ma[nñ]ana|m[aá]xima|m[ií]nima)|cu[aá]ntos grados|hace (mucho )?(fr[ií]o|calor)|har[aá] (fr[ií]o|calor)|necesito (el )?paraguas|\bclima (en|de|hoy|ma[nñ]ana)|ola de (fr[ií]o|calor))/i;

const CIELO: Record<number, string> = {
  0: "despejado", 1: "casi despejado", 2: "parcialmente nublado", 3: "nublado",
  45: "niebla", 48: "niebla con escarcha",
  51: "llovizna débil", 53: "llovizna", 55: "llovizna intensa", 56: "llovizna helada", 57: "llovizna helada intensa",
  61: "lluvia débil", 63: "lluvia", 65: "lluvia fuerte", 66: "lluvia helada", 67: "lluvia helada fuerte",
  71: "nieve débil", 73: "nieve", 75: "nieve fuerte", 77: "granizo fino",
  80: "chubascos débiles", 81: "chubascos", 82: "chubascos fuertes",
  85: "chubascos de nieve", 86: "chubascos de nieve fuertes",
  95: "tormenta", 96: "tormenta con granizo", 99: "tormenta fuerte con granizo",
};

/** El sitio del que se pregunta ("en Sevilla", "de Bilbao"), si lo hay. */
export function lugarDelTiempo(texto: string): string | null {
  const t = texto.replace(/[¿?¡!.,;]+/g, " ").replace(/\s+/g, " ").trim();
  const m = t.match(
    /\b(?:en|para|de|por)\s+((?:la |el |las |los )?[\p{L}][\p{L}'-]*(?:\s+(?:de |del |la |el |de la )?[\p{L}][\p{L}'-]*){0,3})/iu,
  );
  if (!m) return null;
  const NO = /^(hoy|ma[nñ]ana|pasado|este|esta|estos|estas|la semana|el fin|el finde|semana|finde|fin|noche|tarde|ma[nñ]anas?|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|ahora|verdad|momento|calor|fr[ií]o|grados|lluvia|nieve|tiempo|clima)\b/i;
  let lugar = m[1].replace(/\s+(hoy|ma[nñ]ana|pasado( ma[nñ]ana)?|este .*|esta .*|el (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo).*|la semana.*|el fin.*|el finde.*|ahora.*|por la .*|va a .*|hace .*|habr[aá] .*)$/i, "").trim();
  if (!lugar || NO.test(lugar)) return null;
  lugar = lugar.replace(/^(la|el|las|los) /i, "");
  return lugar.length >= 2 ? lugar : null;
}

type Geo = { name: string; latitude: number; longitude: number; country_code?: string; admin1?: string };

async function geocodificar(lugar: string): Promise<Geo | null> {
  const u = new URL("https://geocoding-api.open-meteo.com/v1/search");
  u.searchParams.set("name", lugar);
  u.searchParams.set("count", "8");
  u.searchParams.set("language", "es");
  const r = await fetch(u, { signal: AbortSignal.timeout(5000) }).catch(() => null);
  const j = (await r?.json().catch(() => null)) as { results?: Geo[] } | null;
  const lista = j?.results ?? [];
  // Si hay uno en España, ese (quien pregunta casi siempre está aquí).
  return lista.find((g) => g.country_code === "ES") ?? lista[0] ?? null;
}

export async function elTiempo(
  pregunta: string,
  ubicacion: { lat: number; lon: number } | null,
): Promise<{ hechos: string; fuentes: Fuente[] } | null> {
  if (!PIDE_TIEMPO.test(pregunta)) return null;
  const lugar = lugarDelTiempo(pregunta);
  let sitio: { nombre: string; lat: number; lon: number } | null = null;
  if (lugar) {
    const g = await geocodificar(lugar);
    if (g) sitio = { nombre: [g.name, g.admin1].filter(Boolean).join(", "), lat: g.latitude, lon: g.longitude };
  } else if (ubicacion) {
    sitio = { nombre: "tu ubicación", lat: ubicacion.lat, lon: ubicacion.lon };
  }
  if (!sitio) {
    return {
      fuentes: [],
      hechos:
        "EL TIEMPO: no sé de qué sitio pregunta (no lo ha dicho y no tengo su ubicación). Pídele en una línea la ciudad o que permita la ubicación, sin inventarte una previsión.",
    };
  }

  const u = new URL("https://api.open-meteo.com/v1/forecast");
  u.searchParams.set("latitude", String(sitio.lat));
  u.searchParams.set("longitude", String(sitio.lon));
  u.searchParams.set("current", "temperature_2m,apparent_temperature,weather_code,wind_speed_10m,precipitation,relative_humidity_2m");
  u.searchParams.set("daily", "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max");
  u.searchParams.set("timezone", "Europe/Madrid");
  u.searchParams.set("forecast_days", "7");
  const r = await fetch(u, { signal: AbortSignal.timeout(6000) }).catch(() => null);
  type Prev = {
    current?: { temperature_2m: number; apparent_temperature: number; weather_code: number; wind_speed_10m: number; precipitation: number; relative_humidity_2m: number };
    daily?: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: (number | null)[]; precipitation_sum: number[]; wind_speed_10m_max: number[] };
  };
  const p = (await r?.json().catch(() => null)) as Prev | null;
  if (!p?.daily?.time?.length) return null;

  const dia = new Intl.DateTimeFormat("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const redondo = (n: number) => Math.round(n);
  const c = p.current;
  const ahora = c
    ? `Ahora mismo: ${redondo(c.temperature_2m)} °C (sensación de ${redondo(c.apparent_temperature)} °C), ${CIELO[c.weather_code] ?? "—"}, viento ${redondo(c.wind_speed_10m)} km/h, humedad ${redondo(c.relative_humidity_2m)} %${c.precipitation > 0 ? `, lloviendo ${c.precipitation} mm` : ""}.`
    : "";
  const d = p.daily;
  const dias = d.time.map((f, i) => {
    const nombre = i === 0 ? "Hoy" : i === 1 ? "Mañana" : dia.format(new Date(`${f}T12:00:00Z`));
    const lluvia = d.precipitation_probability_max[i];
    return `- ${nombre} (${f}): ${redondo(d.temperature_2m_min[i])}–${redondo(d.temperature_2m_max[i])} °C, ${CIELO[d.weather_code[i]] ?? "—"}${lluvia != null ? `, probabilidad de lluvia ${lluvia} %` : ""}${d.precipitation_sum[i] > 0 ? ` (${d.precipitation_sum[i]} mm)` : ""}, viento hasta ${redondo(d.wind_speed_10m_max[i])} km/h`;
  });
  return {
    fuentes: [{ titulo: `El tiempo en ${sitio.nombre} · Open-Meteo`, url: "https://open-meteo.com/", dominio: "open-meteo.com", tipo: "web" }],
    hechos:
      `EL TIEMPO EN ${sitio.nombre.toUpperCase()} (Open-Meteo, datos de ahora mismo):\n${ahora}\n${dias.join("\n")}\n` +
      "Contesta con ESTOS datos: primero el día que pregunta (si no dice, hoy y mañana), en una o dos frases claras (temperaturas, si llueve y qué llevar). " +
      "Para la semana, una tabla corta (Día | Mín–Máx | Cielo | Lluvia). No te inventes nada que no esté aquí. Fuente: Open-Meteo.",
  };
}

/* ---------------- CAMBIO DE MONEDA ---------------- */

const MONEDAS: [RegExp, string][] = [
  [/\b(euros?|eur)\b|€/i, "EUR"],
  [/\b(d[oó]lar(es)?( americanos?| estadounidenses?)?|usd)\b|\$/i, "USD"],
  [/\b(libras?( esterlinas?)?|gbp)\b|£/i, "GBP"],
  [/\b(yen(es)?|jpy)\b/i, "JPY"],
  [/\b(francos? suizos?|chf)\b/i, "CHF"],
  [/\b(pesos? mexicanos?|mxn)\b/i, "MXN"],
  [/\b(yuan(es)?|renminbi|cny)\b/i, "CNY"],
  [/\b(reales?( brasile[nñ]os?)?|brl)\b/i, "BRL"],
  [/\b(d[oó]lar(es)? canadienses?|cad)\b/i, "CAD"],
  [/\b(d[oó]lar(es)? australianos?|aud)\b/i, "AUD"],
  [/\b(coronas? suecas?|sek)\b/i, "SEK"],
  [/\b(coronas? noruegas?|nok)\b/i, "NOK"],
  [/\b(coronas? danesas?|dkk)\b/i, "DKK"],
  [/\b(z[lł]otys?|pln)\b/i, "PLN"],
  [/\b(liras? turcas?|try)\b/i, "TRY"],
  [/\b(rupias? indias?|inr)\b/i, "INR"],
  [/\b(wones?|krw)\b/i, "KRW"],
];

/* Con una moneda sola hace falta que pregunte por el cambio ("¿a cuánto
   está el dólar?"): "¿cuánto vale un iPhone en dólares?" es un precio. */
const CAMBIO_UNA =
  /(cambio|cotiza|a cu[aá]nto (est[aá]|va|se paga)|precio del? (d[oó]lar|euro|libra|yen|franco|peso|yuan|real)|cu[aá]nto (vale|est[aá]|cuesta) (el|la|un|una) (d[oó]lar|euro|libra|yen|franco|peso|yuan|real|corona|z[lł]oty|lira|rupia|won))/i;
const CAMBIO_DOS = /(\d|cambio|cambiar|convert|pasar|equivale|cu[aá]nt[oa]s?|en |a )/i;
export const PIDE_CAMBIO = /(cambio|cambiar|convert|pasar|equivale|cu[aá]nt[oa]s?|a cu[aá]nto|precio del|cotiza)/i;
const pideCambio = (t: string, n: number) => (n >= 2 ? CAMBIO_DOS.test(t) : n === 1 && CAMBIO_UNA.test(t));

/** Las monedas que salen en la pregunta, en el orden en que aparecen. */
function monedasDe(texto: string): string[] {
  const halladas: { pos: number; iso: string }[] = [];
  for (const [re, iso] of MONEDAS) {
    const g = new RegExp(re.source, "gi");
    for (const m of texto.matchAll(g)) halladas.push({ pos: m.index ?? 0, iso });
  }
  // "dólares canadienses" también casa con "dólares": se queda el más largo.
  const vistas: string[] = [];
  for (const h of halladas.sort((a, b) => a.pos - b.pos)) {
    if (h.iso === "USD" && halladas.some((o) => (o.iso === "CAD" || o.iso === "AUD") && Math.abs(o.pos - h.pos) < 3)) continue;
    if (!vistas.includes(h.iso)) vistas.push(h.iso);
  }
  return vistas;
}

export async function cambioDeMoneda(pregunta: string): Promise<{ hechos: string; fuentes: Fuente[] } | null> {
  const monedas = monedasDe(pregunta);
  if (!pideCambio(pregunta, monedas.length)) return null;
  // Con una sola moneda: contra el euro (o, si es el euro, contra el dólar).
  const numero = pregunta.match(/(\d{1,3}(?:[.\s]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)/);
  const cantidadTxt = numero?.[1];
  /* La moneda de la cantidad es la que va justo detrás del número:
     "¿cuántos dólares son 50 euros?" → 50 EUR a USD, no al revés. */
  let [de, a] =
    monedas.length >= 2 ? [monedas[0], monedas[1]] : monedas[0] === "EUR" ? ["EUR", "USD"] : [monedas[0], "EUR"];
  if (numero && monedas.length >= 2) {
    const detras = pregunta.slice((numero.index ?? 0) + numero[0].length, (numero.index ?? 0) + numero[0].length + 25);
    const suya = monedasDe(detras)[0];
    if (suya && monedas.includes(suya)) [de, a] = [suya, monedas.find((m) => m !== suya)!];
  }
  const cantidad = cantidadTxt ? Number(cantidadTxt.replace(/[.\s](?=\d{3}\b)/g, "").replace(",", ".")) : 1;

  const pedir = async (base: string) => {
    for (const host of ["https://api.frankfurter.dev/v1", "https://api.frankfurter.app"]) {
      const r = await fetch(`${host}/latest?base=${de}&symbols=${a}`, { signal: AbortSignal.timeout(5000) }).catch(() => null);
      const j = (await r?.json().catch(() => null)) as { date?: string; rates?: Record<string, number> } | null;
      if (j?.rates?.[a]) return { fecha: j.date ?? "", tasa: j.rates[a], host: base };
    }
    return null;
  };
  const dato = await pedir(de);
  if (!dato) return null;
  const fmt = (n: number, d = 2) => n.toLocaleString("es-ES", { minimumFractionDigits: d, maximumFractionDigits: d });
  return {
    fuentes: [{ titulo: "Cambio oficial del Banco Central Europeo · Frankfurter", url: "https://www.frankfurter.app/", dominio: "frankfurter.app", tipo: "web" }],
    hechos:
      `CAMBIO DE MONEDA (tipo de referencia oficial del Banco Central Europeo, del ${dato.fecha}):\n` +
      `- 1 ${de} = ${fmt(dato.tasa, 4)} ${a}\n- 1 ${a} = ${fmt(1 / dato.tasa, 4)} ${de}\n` +
      (cantidad !== 1 ? `- ${fmt(cantidad)} ${de} = ${fmt(cantidad * dato.tasa)} ${a}\n` : "") +
      "Da primero el resultado en negrita. Añade en una línea que es el cambio de referencia del BCE de esa fecha y que el banco, la tarjeta o la casa de cambio aplican su comisión, así que lo que te den será algo menos. No inventes otros cambios.",
  };
}

/** Lo que haya del tiempo o del cambio para esta pregunta. Nunca lanza. */
export type TipoAlDia = "tiempo" | "cambio" | "futbol" | "festivos";

/** De qué es la pregunta, al instante y sin red (o null si de nada de esto). */
export function tipoAlDia(pregunta: string): TipoAlDia | null {
  if (PIDE_TIEMPO.test(pregunta)) return "tiempo";
  // Festivos antes que fútbol: "próximo festivo en Sevilla" no va del Sevilla FC (18-12).
  if (PIDE_FESTIVOS.test(pregunta)) return "festivos";
  if (pideFutbol(pregunta)) return "futbol";
  if (pideCambio(pregunta, monedasDe(pregunta).length)) return "cambio";
  return null;
}

export async function datosAlDia(
  pregunta: string,
  ubicacion: { lat: number; lon: number } | null,
): Promise<{ tipo: TipoAlDia; hechos: string; fuentes: Fuente[] } | null> {
  try {
    const tipo = tipoAlDia(pregunta);
    if (tipo === "tiempo") {
      const t = await elTiempo(pregunta, ubicacion);
      return t ? { tipo, ...t } : null;
    }
    // Fútbol y festivos (17-12): resultados de ESPN y festivos de Nager.Date.
    if (tipo === "futbol") {
      const f = await futbolAlDia(pregunta);
      return f ? { tipo, ...f } : null;
    }
    if (tipo === "festivos") {
      const f = await festivosAlDia(pregunta);
      return f ? { tipo, ...f } : null;
    }
    const c = await cambioDeMoneda(pregunta);
    return c ? { tipo: "cambio", ...c } : null;
  } catch {
    return null;
  }
}

/** Para decidir al instante (sin red) si la pregunta es de esto. */
export const esDeDatosAlDia = (pregunta: string) => tipoAlDia(pregunta) !== null;
