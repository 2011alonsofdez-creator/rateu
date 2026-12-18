import type { Fuente } from "@/lib/tipos";

/* FÚTBOL AL DÍA (17-12): resultados, próximos partidos y clasificación.
 *
 * De la API pública de ESPN (la que usa su web), sin clave ni cuenta.
 * Se le pasa al modelo como datos, igual que el tiempo: así "¿cómo quedó
 * el Madrid?" se contesta con el marcador de verdad y no con lo que el
 * modelo recuerde de la temporada pasada. */

const BASE = "https://site.api.espn.com/apis";

type Liga = { id: string; nombre: string };
const LIGAS: { re: RegExp; liga: Liga }[] = [
  { re: /\bchampions\b/i, liga: { id: "uefa.champions", nombre: "Champions League" } },
  { re: /\beuropa league\b|\bliga europa\b/i, liga: { id: "uefa.europa", nombre: "Europa League" } },
  { re: /\bconference\b/i, liga: { id: "uefa.europa.conf", nombre: "Conference League" } },
  { re: /\bcopa del rey\b/i, liga: { id: "esp.copa_del_rey", nombre: "Copa del Rey" } },
  { re: /\bsegunda( divisi[oó]n)?\b|\bhypermotion\b/i, liga: { id: "esp.2", nombre: "Segunda División" } },
  { re: /\bpremier\b/i, liga: { id: "eng.1", nombre: "Premier League" } },
  { re: /\bserie a\b|\bcalcio\b/i, liga: { id: "ita.1", nombre: "Serie A" } },
  { re: /\bbundesliga\b/i, liga: { id: "ger.1", nombre: "Bundesliga" } },
  { re: /\bligue 1\b|\bliga francesa\b/i, liga: { id: "fra.1", nombre: "Ligue 1" } },
  { re: /\b(la ?liga|primera( divisi[oó]n)?|liga española|la liga)\b/i, liga: { id: "esp.1", nombre: "LaLiga" } },
];
const LALIGA = LIGAS[LIGAS.length - 1].liga;
const POR_ID = Object.fromEntries(LIGAS.map((l) => [l.liga.id, l.liga])) as Record<string, Liga>;

/* Equipos: cómo se les llama aquí → cómo los llama ESPN (sin tildes y en
   minúsculas, que es como se compara) y dónde juegan. */
type Equipo = { alias: RegExp; espn: RegExp; liga: string };
const EQUIPOS: Equipo[] = [
  { alias: /\b(real madrid|el madrid|madridistas?|merengues?)\b/i, espn: /^real madrid$/, liga: "esp.1" },
  { alias: /\b(bar[cç]a|barcelona|fc barcelona|cul[eé]s?|blaugrana)\b/i, espn: /^barcelona$/, liga: "esp.1" },
  { alias: /\b(atl[eé]tico( de madrid)?|atleti|colchoneros?)\b/i, espn: /^atletico madrid$/, liga: "esp.1" },
  { alias: /\b(athletic( club| de bilbao)?|el athletic)\b/i, espn: /^athletic club$/, liga: "esp.1" },
  { alias: /\breal sociedad\b|\bla real\b/i, espn: /^real sociedad$/, liga: "esp.1" },
  { alias: /\b(betis|real betis)\b/i, espn: /betis/, liga: "esp.1" },
  { alias: /\bsevilla( fc)?\b/i, espn: /^sevilla$/, liga: "esp.1" },
  { alias: /\bvalencia( cf)?\b/i, espn: /^valencia$/, liga: "esp.1" },
  { alias: /\bvillarreal\b/i, espn: /^villarreal$/, liga: "esp.1" },
  { alias: /\bcelta\b/i, espn: /celta/, liga: "esp.1" },
  { alias: /\bosasuna\b/i, espn: /osasuna/, liga: "esp.1" },
  { alias: /\bgetafe\b/i, espn: /getafe/, liga: "esp.1" },
  { alias: /\brayo( vallecano)?\b/i, espn: /rayo/, liga: "esp.1" },
  { alias: /\bmallorca\b/i, espn: /mallorca/, liga: "esp.1" },
  { alias: /\bgirona\b/i, espn: /girona/, liga: "esp.1" },
  { alias: /\bespanyol\b/i, espn: /espanyol/, liga: "esp.1" },
  { alias: /\balav[eé]s\b/i, espn: /alaves/, liga: "esp.1" },
  { alias: /\blevante\b/i, espn: /levante/, liga: "esp.1" },
  { alias: /\belche\b/i, espn: /elche/, liga: "esp.1" },
  { alias: /\boviedo\b/i, espn: /oviedo/, liga: "esp.1" },
  { alias: /\b(las palmas)\b/i, espn: /las palmas/, liga: "esp.2" },
  { alias: /\b(legan[eé]s)\b/i, espn: /leganes/, liga: "esp.2" },
  { alias: /\b(valladolid)\b/i, espn: /valladolid/, liga: "esp.2" },
  { alias: /\b(deportivo|el depor)\b/i, espn: /deportivo/, liga: "esp.2" },
  { alias: /\b(m[aá]laga)\b/i, espn: /malaga/, liga: "esp.2" },
  { alias: /\b(zaragoza)\b/i, espn: /zaragoza/, liga: "esp.2" },
  { alias: /\b(sporting( de gij[oó]n)?)\b/i, espn: /sporting gijon/, liga: "esp.2" },
  { alias: /\b(racing( de santander)?)\b/i, espn: /racing santander/, liga: "esp.2" },
  { alias: /\b(manchester city|man city|el city)\b/i, espn: /^manchester city$/, liga: "eng.1" },
  { alias: /\b(manchester united|man united|el united)\b/i, espn: /^manchester united$/, liga: "eng.1" },
  { alias: /\bliverpool\b/i, espn: /^liverpool$/, liga: "eng.1" },
  { alias: /\barsenal\b/i, espn: /^arsenal$/, liga: "eng.1" },
  { alias: /\bchelsea\b/i, espn: /^chelsea$/, liga: "eng.1" },
  { alias: /\btottenham\b/i, espn: /tottenham/, liga: "eng.1" },
  { alias: /\b(bayern|bayern de m[uú]nich)\b/i, espn: /bayern/, liga: "ger.1" },
  { alias: /\b(dortmund|borussia dortmund)\b/i, espn: /dortmund/, liga: "ger.1" },
  { alias: /\b(psg|paris saint.germain|par[ií]s saint.germain)\b/i, espn: /paris saint-germain/, liga: "fra.1" },
  { alias: /\b(inter( de mil[aá]n)?)\b/i, espn: /^internazionale$|^inter milan$/, liga: "ita.1" },
  { alias: /\b(ac milan|el milan)\b/i, espn: /^ac milan$/, liga: "ita.1" },
  { alias: /\b(juventus|la juve)\b/i, espn: /juventus/, liga: "ita.1" },
  { alias: /\bnapoli\b/i, espn: /napoli/, liga: "ita.1" },
];

/* Con (?<!\p{L}) y (?!\p{L}) en vez de \b: \b no sabe que "ó" es una
   letra, y "cómo quedó el Madrid" no casaba. */
const DE_FUTBOL =
  /(?<!\p{L})(partidos?|jug[oó]|juegan?|jugar[aá]n?|jugaron|resultados?|marcador|gan[oó]|ganaron|perdi[oó]|empat\p{L}*|qued[oó]|quedaron|clasificaci[oó]n|tabla|jornada|l[ií]der|goles?|pr[oó]ximo|c[oó]mo va|puntos|cl[aá]sico|derbi|f[uú]tbol)(?!\p{L})/iu;
const CLASIFICACION = /\b(clasificaci[oó]n|tabla|l[ií]der|lidera|va(n)? (primero|segundo|tercero|cuarto|[uú]ltimo)|puntos|descenso|puestos?)\b/i;

const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function equiposDe(texto: string): Equipo[] {
  // "El clásico" es el Madrid-Barça.
  if (/(?<!\p{L})cl[aá]sico(?!\p{L})/iu.test(texto) && !/cl[aá]sico (de|del) /i.test(texto)) return [EQUIPOS[0], EQUIPOS[1]];
  return EQUIPOS.filter((e) => e.alias.test(texto)).slice(0, 2);
}
function ligaDe(texto: string): Liga | null {
  return LIGAS.find((l) => l.re.test(texto))?.liga ?? null;
}

/** ¿La pregunta es de resultados, partidos o clasificación de fútbol? */
/* Las palabras de DE_FUTBOL que también salen en cualquier otra cosa
   ("próximo festivo", "puntos del carnet", "tabla periódica"). Solas,
   con un equipo que se llama como una ciudad, no bastan (18-12). */
const DEBILES = /^(pr[oó]ximo|puntos|tabla|l[ií]der)$/i;

export function pideFutbol(texto: string): boolean {
  const t = texto.slice(0, 300);
  if (!DE_FUTBOL.test(t)) return false;
  const palabras = [...t.matchAll(new RegExp(DE_FUTBOL.source, "giu"))].map((m) => m[1]);
  if (palabras.every((w) => DEBILES.test(w)) && !ligaDe(t) && !/\bf[uú]tbol\b/i.test(t)) return false;
  // "Liga" sola es muy corriente ("liga de matemáticas"): con equipo, competición clara o "fútbol".
  return equiposDe(t).length > 0 || Boolean(ligaDe(t)) || /\bf[uú]tbol\b/i.test(t);
}

type Estado = { type?: { state?: string; completed?: boolean; shortDetail?: string; detail?: string } };
/* En el marcador el resultado es "2"; en el calendario de un equipo es
   {value: 2, displayValue: "2"}. Se aceptan los dos. */
type Competidor = { homeAway?: string; score?: string | { displayValue?: string; value?: number }; team?: { displayName?: string } };
type Evento = {
  id?: string;
  date?: string;
  status?: Estado;
  league?: { name?: string; abbreviation?: string };
  season?: { slug?: string };
  competitions?: { competitors?: Competidor[]; status?: Estado; type?: { abbreviation?: string } }[];
};

const goles = (c: Competidor, siNo: string) =>
  typeof c.score === "object" ? (c.score?.displayValue ?? (c.score?.value != null ? String(c.score.value) : siNo)) : (c.score ?? siNo);

const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");

async function json<T>(url: string): Promise<T | null> {
  const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } }).catch(() => null);
  if (!r?.ok) return null;
  return (await r.json().catch(() => null)) as T | null;
}

const fecha = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", weekday: "short", day: "numeric", month: "short" });
const hora = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit" });

function lineaDe(e: Evento, liga: string): { cuando: number; texto: string } | null {
  const c = e.competitions?.[0]?.competitors ?? [];
  const casa = c.find((x) => x.homeAway === "home") ?? c[0];
  const fuera = c.find((x) => x.homeAway === "away") ?? c[1];
  if (!casa?.team?.displayName || !fuera?.team?.displayName || !e.date) return null;
  const d = new Date(e.date);
  const st = e.competitions?.[0]?.status ?? e.status;
  const estado = st?.type?.state;
  const cuando = `${fecha.format(d)}, ${hora.format(d)}`;
  const a = casa.team.displayName;
  const b = fuera.team.displayName;
  let texto: string;
  if (estado === "post") texto = `${cuando}: ${a} ${goles(casa, "?")}–${goles(fuera, "?")} ${b} (final${/pen|aet|pr[oó]r/i.test(st?.type?.detail ?? "") ? `, ${st?.type?.detail}` : ""})`;
  else if (estado === "in") texto = `${cuando}: ${a} ${goles(casa, "0")}–${goles(fuera, "0")} ${b} (EN JUEGO, ${st?.type?.shortDetail ?? ""})`;
  else texto = `${cuando}: ${a} – ${b} (por jugar${/postpon|aplaz/i.test(st?.type?.detail ?? "") ? ", APLAZADO" : ""})`;
  // "Spanish LALIGA" → "LaLiga", "Spanish Copa del Rey" → "Copa del Rey".
  const comp = liga || (e.league?.name ?? "").replace(/^Spanish\s+/i, "").replace(/^LALIGA$/i, "LaLiga").replace(/^LALIGA 2$/i, "Segunda División");
  return { cuando: d.getTime(), texto: `- ${comp ? `[${comp}] ` : ""}${texto}` };
}

/* El marcador de una competición, día a día: ESPN no acepta rangos de
   fechas (contesta 400), pero sí un día suelto. */
async function partidosDeLiga(ligaId: string, dias: number[]): Promise<Evento[]> {
  const ahora = Date.now();
  const listas = await Promise.all(
    dias.map((d) => json<{ events?: Evento[] }>(`${BASE}/site/v2/sports/soccer/${ligaId}/scoreboard?dates=${ymd(new Date(ahora + d * 86_400_000))}`)),
  );
  const vistos = new Set<string>();
  return listas.flatMap((j) => j?.events ?? []).filter((e) => {
    const k = e.id ?? `${e.date}${e.competitions?.[0]?.competitors?.map((c) => c.team?.displayName).join()}`;
    if (vistos.has(k)) return false;
    vistos.add(k);
    return true;
  });
}

/* El calendario de un equipo: todos sus partidos jugados (liga, Copa,
   Europa) y los que vienen. El id se saca de la lista de su liga. */
async function partidosDeEquipo(q: Equipo): Promise<Evento[]> {
  const lista = await json<{ sports?: { leagues?: { teams?: { team?: { id?: string; displayName?: string } }[] }[] }[] }>(
    `${BASE}/site/v2/sports/soccer/${q.liga}/teams`,
  );
  const id = lista?.sports?.[0]?.leagues?.[0]?.teams?.find((t) => q.espn.test(sinTildes(t.team?.displayName ?? "")))?.team?.id;
  if (!id) return [];
  const [jugados, vienen] = await Promise.all([
    json<{ events?: Evento[] }>(`${BASE}/site/v2/sports/soccer/all/teams/${id}/schedule`),
    json<{ events?: Evento[] }>(`${BASE}/site/v2/sports/soccer/${q.liga}/teams/${id}/schedule?fixture=true`),
  ]);
  return [...(jugados?.events ?? []), ...(vienen?.events ?? [])];
}

type Fila = { team?: { displayName?: string }; stats?: { name?: string; value?: number; displayValue?: string }[] };

async function clasificacion(liga: Liga): Promise<string | null> {
  const j = await json<{ children?: { name?: string; standings?: { entries?: Fila[] } }[] }>(`${BASE}/v2/sports/soccer/${liga.id}/standings`);
  const grupos = j?.children ?? [];
  if (!grupos.length) return null;
  const partes = grupos.slice(0, 8).map((g) => {
    const filas = (g.standings?.entries ?? [])
      .map((f) => {
        const s = (n: string) => f.stats?.find((x) => x.name === n);
        return {
          pos: s("rank")?.value ?? 99,
          eq: f.team?.displayName ?? "?",
          pts: s("points")?.value ?? 0,
          pj: s("gamesPlayed")?.value ?? 0,
          g: s("wins")?.value ?? 0,
          e: s("ties")?.value ?? 0,
          p: s("losses")?.value ?? 0,
          dg: s("pointDifferential")?.displayValue ?? "",
        };
      })
      .sort((a, b) => a.pos - b.pos)
      .map((f) => `${f.pos}. ${f.eq} — ${f.pts} pts (PJ ${f.pj}, ${f.g}G ${f.e}E ${f.p}P${f.dg ? `, DG ${f.dg}` : ""})`);
    return `${grupos.length > 1 && g.name ? `${g.name}:\n` : ""}${filas.join("\n")}`;
  });
  return `CLASIFICACIÓN DE ${liga.nombre.toUpperCase()} (ESPN, ahora mismo):\n${partes.join("\n\n")}`;
}

/** Los datos para contestar, o null si no hay de dónde sacarlos. */
export async function futbolAlDia(pregunta: string): Promise<{ hechos: string; fuentes: Fuente[] } | null> {
  const equipos = equiposDe(pregunta);
  const liga = ligaDe(pregunta) ?? (equipos[0] ? POR_ID[equipos[0].liga] ?? LALIGA : LALIGA);
  const ahora = Date.now();
  const bloques: string[] = [];

  const nombres = (e: Evento) => (e.competitions?.[0]?.competitors ?? []).map((c) => sinTildes(c.team?.displayName ?? ""));
  const juega = (e: Evento, q: Equipo) => nombres(e).some((n) => q.espn.test(n));
  const aLineas = (ev: Evento[], comp: string) =>
    ev.map((e) => lineaDe(e, comp)).filter((x): x is { cuando: number; texto: string } => x !== null);
  const unicas = (l: { cuando: number; texto: string }[]) => [...new Map(l.map((x) => [x.texto, x])).values()].sort((a, b) => a.cuando - b.cuando);

  let lineas: { cuando: number; texto: string }[];
  if (equipos.length) {
    // Los partidos de cada equipo (todas las competiciones).
    const delEquipo = (await Promise.all(equipos.map(partidosDeEquipo))).flat();
    // Con dos equipos ("el clásico", "Betis-Sevilla"), sus partidos entre ellos; si no hay, los de cada uno.
    const entreEllos = equipos.length === 2 ? delEquipo.filter((e) => equipos.every((q) => juega(e, q))) : [];
    lineas = unicas(aLineas(entreEllos.length ? entreEllos : delEquipo, ""));
    const pasados = lineas.filter((l) => l.cuando <= ahora + 3 * 3_600_000).slice(-6);
    const futuros = lineas.filter((l) => l.cuando > ahora + 3 * 3_600_000).slice(0, 5);
    lineas = [...pasados, ...futuros];
  } else {
    // La competición: los últimos 8 días y los próximos 8, día a día.
    const dias = Array.from({ length: 17 }, (_, i) => i - 8);
    lineas = unicas(aLineas(await partidosDeLiga(liga.id, dias), liga.nombre));
    const pasados = lineas.filter((l) => l.cuando <= ahora).slice(-12);
    const futuros = lineas.filter((l) => l.cuando > ahora).slice(0, 12);
    lineas = [...pasados, ...futuros];
  }
  if (lineas.length) {
    bloques.push(
      `PARTIDOS ${equipos.length ? "DEL EQUIPO (últimos jugados y próximos, todas las competiciones)" : `DE ${liga.nombre.toUpperCase()} (última semana y la que viene)`} (ESPN; horas de Madrid):\n` +
        lineas.map((l) => l.texto).join("\n"),
    );
  }

  if (CLASIFICACION.test(pregunta) || (!equipos.length && !lineas.length)) {
    const tabla = await clasificacion(liga);
    if (tabla) bloques.push(tabla);
  }

  if (!bloques.length) return null;
  const hoy = new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  return {
    hechos:
      `DATOS DE FÚTBOL AL DÍA. Hoy es ${hoy}.\n${bloques.join("\n\n")}\n` +
      "Contesta con ESTOS datos (son de ahora, mandan sobre lo que recuerdes). El último partido jugado es el último con «final». Si piden algo que no está aquí (goleadores, alineaciones), dilo y da lo que sí hay.",
    fuentes: [{ titulo: `${liga.nombre} · ESPN`, url: "https://www.espn.com/soccer/", dominio: "espn.com", tipo: "web" }],
  };
}
