import type { Fuente } from "@/lib/tipos";

/* FESTIVOS DE ESPAÑA (17-12): nacionales y de cada comunidad.
 *
 * De Nager.Date, una API pública y gratis, sin clave. Los festivos
 * LOCALES (los de cada pueblo o ciudad) no vienen: eso se le dice al
 * modelo para que no se los invente. */

export const PIDE_FESTIVOS =
  /\b(festivos?|puentes?|d[ií]as? de fiesta|es fiesta|hay fiesta|no lectivo|se trabaja|abren (los )?(bancos|tiendas|supers?)|calendario laboral|hay (clase|cole|colegio|insti|instituto))\b/i;

/* Comunidad → código ISO (ES-XX). Por el nombre o por sus ciudades grandes. */
const COMUNIDADES: { re: RegExp; codigo: string; nombre: string }[] = [
  { re: /\b(andaluc[ií]a|sevilla|m[aá]laga|c[oó]rdoba|granada|c[aá]diz|almer[ií]a|huelva|ja[eé]n)\b/i, codigo: "ES-AN", nombre: "Andalucía" },
  { re: /\b(arag[oó]n|zaragoza|huesca|teruel)\b/i, codigo: "ES-AR", nombre: "Aragón" },
  { re: /\b(asturias|oviedo|gij[oó]n)\b/i, codigo: "ES-AS", nombre: "Asturias" },
  { re: /\b(baleares|mallorca|menorca|ibiza|palma)\b/i, codigo: "ES-IB", nombre: "Illes Balears" },
  { re: /\b(canarias|tenerife|gran canaria|las palmas|lanzarote)\b/i, codigo: "ES-CN", nombre: "Canarias" },
  { re: /\b(cantabria|santander)\b/i, codigo: "ES-CB", nombre: "Cantabria" },
  { re: /\b(castilla y le[oó]n|valladolid|burgos|le[oó]n|salamanca|segovia|[aá]vila|soria|zamora|palencia)\b/i, codigo: "ES-CL", nombre: "Castilla y León" },
  { re: /\b(castilla.la mancha|toledo|albacete|ciudad real|cuenca|guadalajara)\b/i, codigo: "ES-CM", nombre: "Castilla-La Mancha" },
  { re: /\b(catalu[nñ]a|catalunya|barcelona|girona|lleida|tarragona)\b/i, codigo: "ES-CT", nombre: "Cataluña" },
  { re: /\b(comunidad valenciana|comunitat valenciana|valencia|alicante|castell[oó]n|elche)\b/i, codigo: "ES-VC", nombre: "Comunidad Valenciana" },
  { re: /\b(extremadura|badajoz|c[aá]ceres|m[eé]rida)\b/i, codigo: "ES-EX", nombre: "Extremadura" },
  { re: /\b(galicia|coru[nñ]a|vigo|santiago|lugo|ourense|pontevedra)\b/i, codigo: "ES-GA", nombre: "Galicia" },
  { re: /\b(madrid)\b/i, codigo: "ES-MD", nombre: "Comunidad de Madrid" },
  { re: /\b(murcia|cartagena)\b/i, codigo: "ES-MC", nombre: "Región de Murcia" },
  { re: /\b(navarra|pamplona)\b/i, codigo: "ES-NC", nombre: "Navarra" },
  { re: /\b(pa[ií]s vasco|euskadi|bilbao|vitoria|san sebasti[aá]n|donostia)\b/i, codigo: "ES-PV", nombre: "País Vasco" },
  { re: /\b(la rioja|rioja|logro[nñ]o)\b/i, codigo: "ES-RI", nombre: "La Rioja" },
  { re: /\bceuta\b/i, codigo: "ES-CE", nombre: "Ceuta" },
  { re: /\bmelilla\b/i, codigo: "ES-ML", nombre: "Melilla" },
];
const NOMBRE = Object.fromEntries(COMUNIDADES.map((c) => [c.codigo, c.nombre]));

type Festivo = { date: string; localName?: string; name?: string; global?: boolean; counties?: string[] | null };

async function delAno(ano: number): Promise<Festivo[]> {
  const r = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${ano}/ES`, { signal: AbortSignal.timeout(6000) }).catch(() => null);
  if (!r?.ok) return [];
  const j = (await r.json().catch(() => null)) as Festivo[] | null;
  return Array.isArray(j) ? j : [];
}

const fecha = new Intl.DateTimeFormat("es-ES", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Los festivos que vienen (12 meses), de toda España y de tu comunidad. */
export async function festivosAlDia(pregunta: string): Promise<{ hechos: string; fuentes: Fuente[] } | null> {
  const ahora = new Date();
  const ano = ahora.getUTCFullYear();
  const pedidoAno = Number(/\b(20\d\d)\b/.exec(pregunta)?.[1] ?? 0);
  const anos = pedidoAno >= ano - 1 && pedidoAno <= ano + 2 ? [pedidoAno] : [ano, ano + 1];
  const todos = (await Promise.all(anos.map(delAno))).flat();
  if (!todos.length) return null;

  const comunidad = COMUNIDADES.find((c) => c.re.test(pregunta));
  const hoy = ahora.toISOString().slice(0, 10);
  const hasta = new Date(ahora.getTime() + 365 * 86_400_000).toISOString().slice(0, 10);
  const enRango = pedidoAno ? todos : todos.filter((f) => f.date >= hoy && f.date <= hasta);

  const lineas = enRango
    .filter((f) => f.global || !comunidad || (f.counties ?? []).includes(comunidad.codigo))
    .map((f) => {
      const nombre = f.localName || f.name || "Festivo";
      const donde = f.global
        ? "toda España"
        : (f.counties ?? []).map((c) => NOMBRE[c] ?? c).join(", ") || "algunas comunidades";
      return `- ${fecha.format(new Date(`${f.date}T12:00:00Z`))}: ${nombre} (${donde})`;
    })
    .slice(0, 45);
  if (!lineas.length) return null;

  const diaHoy = fecha.format(new Date(`${hoy}T12:00:00Z`));
  return {
    hechos:
      `FESTIVOS EN ESPAÑA (Nager.Date)${comunidad ? `, nacionales y de ${comunidad.nombre}` : ", nacionales y autonómicos"}. Hoy es ${diaHoy}.\n` +
      lineas.join("\n") +
      "\nUsa SOLO esta lista. Aquí NO están los festivos locales de cada municipio (suele haber 2 al año, los fija cada ayuntamiento): si preguntan por uno, dilo. Si preguntan si hay clase, recuerda que el calendario escolar es otra cosa (vacaciones de Navidad, Semana Santa…) y lo fija cada comunidad." +
      (comunidad ? "" : " Si no dijo comunidad y depende de ella, pregúntale de dónde es o dale los de las comunidades más grandes."),
    fuentes: [{ titulo: "Festivos de España · Nager.Date", url: "https://date.nager.at/PublicHoliday/Country/ES", dominio: "date.nager.at", tipo: "web" }],
  };
}
