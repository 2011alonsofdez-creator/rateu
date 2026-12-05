/* LA FICHA DE WIKIDATA (6-12).
 *
 * Lo que la gente le pregunta a un asistente de una empresa o de un
 * famoso casi siempre es un dato de ficha: quién la fundó, dónde tiene
 * la sede, cuántos empleados, cuánto factura; cuántos años tiene,
 * cuánto mide, con quién está casado, en qué equipo juega. Las noticias
 * no lo traen (no es noticia) y el primer párrafo de Wikipedia a veces
 * tampoco. Wikidata sí: es la base de datos que hay detrás de las fichas
 * de Wikipedia, con cada dato y su fecha.
 *
 * Se piden solo las propiedades de esta lista, se traducen al español y
 * se devuelven como líneas de hechos, cada una con su año cuando lo hay
 * ("empleados: 1.551.000 (dato de 2024)"). */

import { QUIEN_SOY } from "./wikipedia";

const PROPIEDADES: [string, string][] = [
  // Personas
  ["P1477", "nombre de nacimiento"],
  ["P569", "fecha de nacimiento"],
  ["P19", "lugar de nacimiento"],
  ["P570", "fecha de fallecimiento"],
  ["P27", "nacionalidad"],
  ["P106", "ocupación"],
  ["P2048", "altura"],
  ["P26", "cónyuge"],
  ["P451", "pareja"],
  ["P1971", "número de hijos"],
  ["P54", "equipo"],
  ["P413", "posición"],
  ["P264", "discográfica"],
  ["P800", "obras destacadas"],
  ["P166", "premios"],
  ["P2218", "patrimonio"],
  // Empresas y organizaciones
  ["P571", "fundación"],
  ["P112", "fundadores"],
  ["P159", "sede"],
  ["P17", "país"],
  ["P452", "sector"],
  ["P169", "director ejecutivo (CEO)"],
  ["P488", "presidente"],
  ["P127", "propietario"],
  ["P749", "empresa matriz"],
  ["P355", "filiales"],
  ["P1128", "empleados"],
  ["P2139", "ingresos"],
  ["P2295", "beneficio neto"],
  ["P2226", "capitalización bursátil"],
  ["P414", "cotiza en"],
  ["P249", "símbolo bursátil"],
  ["P1454", "forma jurídica"],
  ["P1056", "productos"],
  ["P856", "web oficial"],
  ["P2002", "X (Twitter)"],
  ["P2003", "Instagram"],
  ["P2397", "canal de YouTube"],
];

/* Las que son una lista y conviene cortar: los premios de Messi o las
   filiales de Inditex son decenas. */
const MAXIMO: Record<string, number> = { P166: 6, P800: 6, P355: 6, P1056: 6, P106: 4, P54: 3, P112: 6 };

/* Propiedades que solo valen si siguen vigentes. */
const ACTUALES = new Set(["P26", "P451", "P54", "P169", "P488", "P127", "P749", "P264"]);

/* Unidades con su símbolo: "1,57 m" y no "1,57 metro". */
const UNIDADES: Record<string, string> = {
  Q11573: "m",
  Q174728: "cm",
  Q11570: "kg",
  Q4917: "$",
  Q4916: "€",
  Q25224: "£",
  Q8146: "¥",
};
const MONEDAS = new Set(["Q4917", "Q4916", "Q25224", "Q8146"]);

/** 716924000000 $ → "716.924 millones de $". */
function cantidad(n: number, unidad?: string): string {
  const simbolo = unidad ? UNIDADES[unidad] : undefined;
  if (unidad && MONEDAS.has(unidad) && Math.abs(n) >= 1e6) {
    return `${numero(Math.round(n / 1e6))} millones de ${simbolo}`;
  }
  return `${numero(n)}${simbolo ? ` ${simbolo}` : ""}`;
}

type Snak = { datavalue?: { type: string; value: unknown } };
type Claim = {
  rank?: string;
  mainsnak?: Snak;
  qualifiers?: Record<string, Snak[]>;
};

const API = "https://www.wikidata.org/w/api.php";

async function pedir(params: Record<string, string>, plazo: number) {
  const r = await fetch(`${API}?${new URLSearchParams({ format: "json", ...params })}`, {
    signal: AbortSignal.timeout(plazo),
    headers: { "User-Agent": QUIEN_SOY, "Api-User-Agent": QUIEN_SOY },
  });
  if (!r.ok) throw new Error(`wikidata ${r.status}`);
  return r.json() as Promise<{ entities?: Record<string, { labels?: Record<string, { value: string }>; descriptions?: Record<string, { value: string }>; claims?: Record<string, Claim[]> }> }>;
}

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function fecha(v: { time: string; precision: number }): string {
  const m = v.time.match(/^([+-])(\d+)-(\d\d)-(\d\d)/);
  if (!m) return "";
  const anio = Number(m[2]) * (m[1] === "-" ? -1 : 1);
  if (v.precision >= 11) return `${Number(m[4])} de ${MESES[Number(m[3]) - 1]} de ${anio}`;
  if (v.precision === 10) return `${MESES[Number(m[3]) - 1]} de ${anio}`;
  return String(anio);
}

function anioDe(c: Claim): string {
  const t = c.qualifiers?.P585?.[0]?.datavalue?.value as { time?: string } | undefined;
  return t?.time?.match(/^\+(\d{4})/)?.[1] ?? "";
}

const numero = (n: number) => new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(n);

/** Edad a partir de la fecha de nacimiento, para no dejar la cuenta al modelo. */
function edad(time: string, hasta?: string): number | null {
  const n = time.match(/^\+(\d{4})-(\d\d)-(\d\d)/);
  if (!n) return null;
  const fin = hasta ? new Date(hasta.replace(/^\+/, "")) : new Date();
  let e = fin.getUTCFullYear() - Number(n[1]);
  const mes = fin.getUTCMonth() + 1;
  if (mes < Number(n[2]) || (mes === Number(n[2]) && fin.getUTCDate() < Number(n[3]))) e--;
  return e;
}

export type Ficha = { texto: string; url: string; titulo: string };

/** La ficha de una entidad de Wikidata como líneas de hechos. */
export async function fichaDe(qid: string, plazo = 4000, titulo = ""): Promise<Ficha | null> {
  if (!/^Q\d+$/.test(qid)) return null;
  const antes = Date.now();
  const datos = await pedir(
    { action: "wbgetentities", ids: qid, props: "labels|descriptions|claims", languages: "es|en", languagefallback: "1" },
    plazo,
  );
  /* Si el número es una redirección (dos fichas que se fusionaron), la
     respuesta viene con el número nuevo: se coge la que haya. */
  const ent = datos.entities?.[qid] ?? Object.values(datos.entities ?? {})[0];
  if (!ent?.claims) return null;
  const nombre = ent.labels?.es?.value ?? ent.labels?.en?.value ?? (titulo || qid);
  const esPersona = (ent.claims.P31 ?? []).some(
    (c) => (c.mainsnak?.datavalue?.value as { id?: string } | undefined)?.id === "Q5",
  );
  const descripcion = ent.descriptions?.es?.value ?? ent.descriptions?.en?.value ?? "";

  // Lo que se va a enseñar de cada propiedad: lo preferido, y si no lo normal; sin lo desfasado.
  const elegidos: [string, string, Claim[]][] = [];
  const porTraducir = new Set<string>();
  for (const [p, etiqueta] of PROPIEDADES) {
    // Los premios de una empresa son ruido ("Premios Gran Hermano" para Amazon).
    if (p === "P166" && !esPersona) continue;
    let lista = (ent.claims[p] ?? []).filter((c) => c.rank !== "deprecated" && c.mainsnak?.datavalue);
    /* Lo que ya terminó no es de ahora: una pareja de la que se separó,
       un equipo en el que ya no juega, un CEO que se fue. Con fecha de
       fin, fuera. Si no queda nada, mejor no decir nada que decir algo
       viejo como si fuera de hoy. */
    if (ACTUALES.has(p)) lista = lista.filter((c) => !c.qualifiers?.P582);
    if (!lista.length) continue;
    const pref = lista.filter((c) => c.rank === "preferred");
    /* Las cifras que cambian cada año (empleados, ingresos…): solo la
       más reciente. */
    if (["P1128", "P2139", "P2295", "P2226", "P2218"].includes(p)) {
      lista = (pref.length ? pref : lista).slice().sort((a, b) => anioDe(b).localeCompare(anioDe(a))).slice(0, 1);
    } else if (pref.length && !MAXIMO[p]) {
      lista = pref;
    }
    lista = lista.slice(0, MAXIMO[p] ?? 2);
    for (const c of lista) {
      const v = c.mainsnak!.datavalue!;
      if (v.type === "wikibase-entityid") porTraducir.add((v.value as { id: string }).id);
      if (v.type === "quantity") {
        const u = (v.value as { unit: string }).unit.match(/Q\d+$/)?.[0];
        if (u) porTraducir.add(u);
      }
    }
    elegidos.push([p, etiqueta, lista]);
  }

  const nombres: Record<string, string> = {};
  const ids = [...porTraducir].slice(0, 50);
  if (ids.length) {
    const resto = Math.max(1000, plazo - (Date.now() - antes));
    const t = await pedir({ action: "wbgetentities", ids: ids.join("|"), props: "labels", languages: "es|en" }, resto).catch(() => null);
    for (const [id, e] of Object.entries(t?.entities ?? {})) {
      nombres[id] = e.labels?.es?.value ?? e.labels?.en?.value ?? "";
    }
  }

  const muerte = (ent.claims.P570?.[0]?.mainsnak?.datavalue?.value as { time?: string } | undefined)?.time;
  const lineas: string[] = [];
  for (const [p, etiqueta, lista] of elegidos) {
    const valores = lista
      .map((c) => {
        const v = c.mainsnak!.datavalue!;
        let s = "";
        if (v.type === "wikibase-entityid") s = nombres[(v.value as { id: string }).id] ?? "";
        else if (v.type === "time") {
          const tv = v.value as { time: string; precision: number };
          s = fecha(tv);
          if (p === "P569" && tv.precision >= 9) {
            const e = edad(tv.time, muerte);
            if (e !== null) s += muerte ? ` (murió con ${e} años)` : ` (tiene ${e} años)`;
          }
        } else if (v.type === "quantity") {
          const q = v.value as { amount: string; unit: string };
          const u = q.unit.match(/Q\d+$/)?.[0];
          s = u && UNIDADES[u] ? cantidad(Number(q.amount), u) : `${numero(Number(q.amount))}${u ? ` ${nombres[u] ?? ""}` : ""}`.trim();
        } else if (v.type === "string") s = String(v.value);
        else if (v.type === "monolingualtext") s = (v.value as { text: string }).text;
        if (!s) return "";
        const anio = anioDe(c);
        return anio ? `${s} (dato de ${anio})` : s;
      })
      .filter(Boolean);
    if (!valores.length) continue;
    if (p === "P2397") lineas.push(`- ${etiqueta}: youtube.com/channel/${valores[0]}`);
    else if (p === "P2002") lineas.push(`- ${etiqueta}: @${valores[0]}`);
    else if (p === "P2003") lineas.push(`- ${etiqueta}: @${valores[0]}`);
    else lineas.push(`- ${etiqueta}: ${valores.join(", ")}`);
  }
  if (!lineas.length) return null;

  const texto =
    `FICHA DE WIKIDATA de «${nombre}»${descripcion ? ` (${descripcion})` : ""} [[wikidata.org]]\n` +
    "Datos de ficha, fiables pero no siempre al día: las cifras llevan el año del dato. " +
    "Si una noticia de arriba es más reciente, gana la noticia.\n" +
    lineas.join("\n");
  return { texto, url: `https://www.wikidata.org/wiki/${qid}`, titulo: `${nombre} — Wikidata` };
}
