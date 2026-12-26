import type { Fuente } from "@/lib/tipos";

/* EL BUSCADOR QUE NO SE AGOTA.
 *
 * Kairo busca con Google (por Gemini) y, si eso falla, con Claude. Las
 * dos son buenas y las dos se acaban: la capa gratuita de Gemini tiene
 * un tope diario POR CLAVE Y POR MODELO, y Claude cuesta dinero y hace
 * falta clave. El día que las dos dicen basta, Kairo se queda mudo y
 * contesta de memoria con un cartel amarillo encima.
 *
 * Wikipedia no se acaba. No hay clave, no hay tarjeta, no hay cupo que
 * se gaste a media tarde. A cambio cubre mucho menos: va bien para
 * "quién es", "qué es" y "qué pasó en", y va mal para lo de hace cuatro
 * horas, porque un artículo tarda en recoger lo que acaba de pasar.
 *
 * Por eso va la última y no la primera. No es el buscador bueno: es el
 * suelo, para que "no he podido mirar" deje de ser la única salida.
 *
 * Aquí no hay modelo de IA. Se le pregunta a la API de MediaWiki, se
 * cogen las entradillas de los artículos que salen y se devuelven tal
 * cual. Lo que no haya en Wikipedia, no se inventa.
 */

/** Cuántos artículos se traen. Tres cubre la pregunta y sus alrededores;
 *  más es llenar el prompt de relleno que empuja fuera lo que importa. */
const ARTICULOS = 3;

/** Cuánto se queda de cada entradilla. */
const POR_ARTICULO = 1200;

/** Lo que como mucho puede tardar. Es el último recurso y entra con el
 *  plazo ya medio gastado: si tarda, no sirve. */
const PLAZO = 6000;

/* Wikimedia pide que cada programa diga quién es y dónde encontrarlo.
   No es un formalismo: las peticiones sin identificar son las primeras
   que se cortan cuando hay que cortar. */
export const QUIEN_SOY = "Kairo/1.0 (+https://github.com/2011alonsofdez-creator/rateu)";

export type Articulo = { titulo: string; url: string; extracto: string };

/* LAS PALABRAS QUE NO AYUDAN A BUSCAR.
 *
 * El buscador de Wikipedia es de texto completo, así que "quién ganó el
 * partido de ayer" no se le atraganta. Pero las palabras de pregunta
 * pesan en el ranking y empujan hacia artículos sobre la palabra en sí
 * —"ayer", "quién"— en vez de hacia el tema. Se quitan solo las de
 * delante y las vacías; los nombres, las cifras y los años se quedan
 * enteros, que son justo lo que encuentra la página buena. */
const VACIAS = new Set([
  "a", "al", "ahora", "algun", "alguna", "alguno", "ayer", "como", "con",
  "cual", "cuales", "cuando", "cuanto", "cuanta", "cuantos", "cuantas",
  "de", "del", "donde", "dime", "el", "ella", "ellos", "en", "es", "esa",
  "ese", "eso", "esta", "este", "esto", "hay", "hoy", "la", "las", "le",
  "lo", "los", "me", "mismo", "much", "muy", "ni", "no", "o", "para",
  "pasado", "por", "porque", "que", "qué", "quien", "quienes", "se",
  "ser", "si", "sobre", "son", "su", "sus", "tal", "te", "tiene", "un",
  "una", "uno", "unos", "unas", "y", "ya",
  /* Éstas no son de relleno: son trampas. "próximas elecciones" lleva
     al artículo general de las elecciones, y "último Gran Premio" al de
     la Fórmula 1. Quitarlas no hace que Wikipedia sepa cuál fue el
     último; hace que al menos busque el tema y no la palabra. */
  "proximo", "proxima", "proximos", "proximas",
  "ultimo", "ultima", "ultimos", "ultimas",
  // y las de siempre en inglés, que la gente mezcla
  "the", "what", "who", "when", "where", "which", "is", "are", "was",
  "were", "did", "does", "do", "of", "in", "on", "at", "to", "for",
]);

const sinTildes = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "");

/**
 * La pregunta, convertida en algo que Wikipedia pueda buscar.
 *
 * Es una función aparte y exportada a propósito: es lo único de aquí
 * que se puede equivocar en silencio —devolver cadena vacía y hacer
 * creer que Wikipedia no tenía nada— y así se prueba sola, sin red.
 */
export function terminosDe(pregunta: string): string {
  const palabras = pregunta
    .replace(/[¿?¡!.,;:()"«»]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const utiles = palabras.filter(
    (p) => !VACIAS.has(sinTildes(p.toLowerCase())),
  );

  /* Si al quitar lo vacío no queda nada, se busca la pregunta entera.
     Una pregunta de tres palabras corrientes ("qué es esto") no da
     términos, y devolver "" aquí sería llamar a la API con la cadena
     vacía: contesta sin resultados y el diario diría "no hay nada en
     Wikipedia", que no es verdad. */
  const base = utiles.length ? utiles : palabras;

  // Diez palabras es de sobra; a partir de ahí el ranking empeora.
  return base.slice(0, 10).join(" ").trim();
}

/** Lo que devuelve la API, convertido en artículos.
 *
 *  Separado de la llamada para poder probarlo con una respuesta de
 *  verdad guardada en un archivo, sin internet. */
export function leerLoDeWikipedia(datos: unknown): Articulo[] {
  const paginas = (datos as { query?: { pages?: unknown[] } })?.query?.pages;
  if (!Array.isArray(paginas)) return [];

  const salida: Articulo[] = [];
  for (const p of paginas) {
    const pag = p as { title?: string; fullurl?: string; extract?: string };
    const extracto = (pag.extract ?? "").replace(/\s+/g, " ").trim();
    if (!pag.title || !extracto) continue;

    salida.push({
      titulo: pag.title,
      url:
        pag.fullurl ??
        `https://es.wikipedia.org/wiki/${encodeURIComponent(pag.title.replace(/ /g, "_"))}`,
      extracto: extracto.slice(0, POR_ARTICULO),
    });
  }

  /* La API no promete orden, y `index` es el puesto que le dio el
     buscador. Sin esto el artículo más flojo puede salir primero, y el
     primero es el que más pesa en la respuesta. */
  const puesto = new Map<string, number>();
  for (const p of paginas) {
    const pag = p as { title?: string; index?: number };
    if (pag.title) puesto.set(pag.title, pag.index ?? 99);
  }
  salida.sort((a, b) => (puesto.get(a.titulo) ?? 99) - (puesto.get(b.titulo) ?? 99));

  return salida.slice(0, ARTICULOS);
}

/** La dirección que hay que pedir. Exportada para poder verla en una
 *  prueba sin tener que llamar. */
export function urlDeBusqueda(terminos: string, idioma: string): string {
  const q = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: terminos,
    gsrlimit: String(ARTICULOS),
    prop: "extracts|info",
    inprop: "url",
    exintro: "1",
    explaintext: "1",
    exlimit: String(ARTICULOS),
  });
  return `https://${idioma}.wikipedia.org/w/api.php?${q}`;
}

/** Busca en Wikipedia y devuelve los artículos que encuentre. */
export async function articulosDe(
  pregunta: string,
  idioma = "es",
  plazo = PLAZO,
): Promise<Articulo[]> {
  const terminos = terminosDe(pregunta);
  if (!terminos) return [];

  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), plazo);

  try {
    const r = await fetch(urlDeBusqueda(terminos, idioma), {
      signal: corte.signal,
      headers: { "User-Agent": QUIEN_SOY, "Api-User-Agent": QUIEN_SOY },
    });
    if (!r.ok) return [];
    return leerLoDeWikipedia(await r.json());
  } catch {
    /* Se cayó, tardó demasiado o devolvió algo que no es JSON. Da igual
       cuál: esto es la última red, y una red que falla no se anuncia,
       se cae al suelo de abajo —que es decir que no se ha podido
       mirar—. El motivo se apunta en el diario desde `buscar.ts`. */
    return [];
  } finally {
    clearTimeout(reloj);
  }
}

/* LISTAS DE WIKIPEDIA PARA RECOMENDAR (26-12).
 *
 * "pelis de navidad", "libros de miedo", "mejores animes": cuando Gemini
 * se queda sin cuota, Wikipedia solo traía el primer párrafo de un
 * artículo suelto. Pero tiene páginas enteras que SON la respuesta: los
 * anexos ("Anexo:Películas de Navidad", "Anexo:Novelas de terror"...).
 * Gratis, sin clave y sin cupo. Se trae el mejor anexo con su texto
 * (no solo la entradilla, que en un anexo no dice nada). */
export const ES_RECOMENDACION =
  /(recomi[eé]nd|recomendaci|\bmejores\b|\blista de\b|\btop ?\d+|\b(pel[ií]culas|pelis|series|libros|novelas|juegos|videojuegos|animes?|mangas?|documentales|canciones|discos|c[oó]mics|podcasts|youtubers|grupos|cantantes)\b)/i;

const POR_ANEXO = 3500;

export async function anexoDe(pregunta: string, plazo = 5000): Promise<Articulo[]> {
  const terminos = terminosDe(pregunta)
    .replace(/\b(recomi[eé]nd\w*|recomendaci\w*|mejores|lista|top|dime|algun[ao]s?|buen[ao]s?|ver|leer|jugar)\b/gi, " ")
    // Wikipedia no dice "pelis": se busca como está escrito allí.
    .replace(/\bpelis\b/gi, "películas")
    .replace(/\bpeli\b/gi, "película")
    .replace(/\banimes\b/gi, "anime")
    .replace(/\s+/g, " ")
    .trim();
  if (!terminos) return [];
  /* Los anexos están en su propio espacio de nombres (104), no en el de
     los artículos: "intitle:Anexo" no encuentra ninguno. Y el buscador
     de Wikipedia, ahí, ordena regular ("películas navidad" sacaba los
     Muppets): se coge el primero cuyo TÍTULO tenga alguna palabra de la
     pregunta. Si no hay ninguno así, nada: mejor nada que otra lista. */
  const raiz = (t: string) => sinTildes(t.toLowerCase()).slice(0, 5);
  const raices = terminos.split(" ").filter((w) => w.length >= 4).map(raiz);
  if (!raices.length) return [];
  const api = "https://es.wikipedia.org/w/api.php?";
  const cabeceras = { "User-Agent": QUIEN_SOY, "Api-User-Agent": QUIEN_SOY };
  const empezo = Date.now();
  try {
    const busca = new URLSearchParams({
      action: "query", format: "json", formatversion: "2", list: "search",
      srnamespace: "104", srlimit: "10", srprop: "", srsearch: terminos,
    });
    const r = await fetch(api + busca, { signal: AbortSignal.timeout(plazo), headers: cabeceras });
    if (!r.ok) return [];
    const titulos = (((await r.json()) as { query?: { search?: { title?: string }[] } }).query?.search ?? [])
      .map((x) => x.title ?? "")
      .filter(Boolean);
    /* "películas navidad": tiene que salir "navidad" en el título, no
       basta con "películas" (si no, valdría la de los Muppets). Solo si
       no hay más que la categoría ("mejores animes") vale con ella. */
    const CATEGORIAS = new Set(["pelic", "serie", "libro", "novel", "video", "juego", "anime", "manga", "docum", "canci", "disco", "comic", "podca", "youtu", "grupo", "canta"]);
    const tema = raices.filter((x) => !CATEGORIAS.has(x));
    const exigidas = tema.length ? tema : raices;
    const cat = raices.filter((x) => CATEGORIAS.has(x));
    const palabrasDe = (t: string) => sinTildes(t.toLowerCase()).replace(/^anexo:/, "").split(/[^a-z0-9ñ]+/).map((w) => w.slice(0, 5));
    const validos = titulos.filter((t) => exigidas.some((x) => palabrasDe(t).includes(x)));
    // "libros de terror" quiere la lista de libros, no la de películas.
    const elegido = validos.find((t) => !cat.length || !tema.length || cat.some((x) => palabrasDe(t).includes(x)));
    if (!elegido) return [];
    const lee = new URLSearchParams({
      action: "query", format: "json", formatversion: "2", titles: elegido,
      prop: "extracts|info", inprop: "url", explaintext: "1", exchars: String(POR_ANEXO),
    });
    const r2 = await fetch(api + lee, {
      signal: AbortSignal.timeout(Math.max(1000, plazo - (Date.now() - empezo))),
      headers: cabeceras,
    });
    if (!r2.ok) return [];
    const p = (((await r2.json()) as { query?: { pages?: { title?: string; fullurl?: string; extract?: string }[] } }).query?.pages ?? [])[0];
    const texto = (p?.extract ?? "").replace(/\n{2,}/g, "\n").replace(/[ \t]+/g, " ").trim();
    if (!p?.title || texto.length < 200) return [];
    return [{
      titulo: p.title,
      url: p.fullurl ?? `https://es.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
      extracto: texto.slice(0, POR_ANEXO),
    }];
  } catch {
    return [];
  }
}

/** Los artículos, escritos como los hechos que espera el prompt. */
export function comoHechos(articulos: Articulo[]): string {
  if (!articulos.length) return "";

  /* La advertencia va DENTRO del bloque, no en un comentario, porque el
     bloque se presenta al modelo como "lo que acabas de buscar, esto es
     lo que hay HOY". De Wikipedia eso no es del todo cierto: un partido
     de anoche puede tardar horas en aparecer. Decirlo aquí es la
     diferencia entre un dato con su edad y un dato disfrazado de
     recién hecho. */
  const cabecera =
    "ESTO ES WIKIPEDIA, NO UN BUSCADOR WEB, y no va a contestar a todo.\n" +
    "Son los artículos cuyo TÍTULO se parece a la pregunta, con su " +
    "primer párrafo. Léelo así:\n" +
    "- Si el artículo no contesta a lo que te han preguntado, di que no " +
    "lo has encontrado. Es lo normal aquí y es una respuesta válida. No " +
    "rellenes con lo que creas recordar ni fuerces el artículo a " +
    "contestar.\n" +
    "- Las fechas y los datos de estos artículos son del artículo, NO de " +
    "hoy. Si te preguntan por lo próximo o lo último y aquí solo hay " +
    "cosas pasadas, eso no es la respuesta: es que no está.\n" +
    "- Wikipedia tarda horas o días en recoger lo que acaba de pasar. " +
    "Para algo de ayer o de esta semana, avisa de que no lo has podido " +
    "comprobar.";

  const cuerpo = articulos
    .map((a) => `- «${a.titulo}» (${a.url}):\n  ${a.extracto}`)
    .join("\n");

  return `${cabecera}\n\n${cuerpo}`;
}

/** Los artículos, como fuentes para enseñar debajo de la respuesta. */
export function comoFuentes(articulos: Articulo[]): Fuente[] {
  return articulos.map((a) => ({
    titulo: a.titulo,
    url: a.url,
    dominio: "wikipedia.org",
    tipo: "web" as const,
  }));
}

/* DE QUIÉN O DE QUÉ SE PREGUNTA (6-12).
 *
 * "cuántos empleados tiene amazon", "edad de rosalía", "de quién es
 * zara": para sacar la ficha de Wikidata hace falta saber de QUÉ entidad
 * se habla, y buscar la frase entera en Wikipedia trae a veces el
 * artículo de "Empleo" o el de "Edad". Así que se quita lo que es la
 * pregunta (empleados, edad, dueño…) y se busca solo el nombre. */
const DE_LA_PREGUNTA = new Set(
  (
    "empleados trabajadores plantilla factura facturacion beneficios ingresos acciones accion bolsa cotiza " +
    "valor fundador fundadores fundo fundada fundado dueno duenos propietario propietaria ceo presidente presidenta " +
    "sede edad anos mide altura novia novio pareja esposa marido hijos hijas patrimonio gana cobra sueldo salario " +
    "nacio nacimiento murio muerto vive equipo juega canciones cancion peliculas pelicula series discos libros goles " +
    "titulos premios historia empresa marca tienda tiendas opiniones fiable seguro segura comprar legit estafa " +
    "trabajar pagan horario telefono contacto atencion cliente sabes conoces cuentame hablame info informacion " +
    "dedica famoso famosa conocido conocida sale saliendo paso pasado pais origen espanola espanol real nombre " +
    "biografia hace vende grupo cadena compania multinacional mas grande grandes mejor mejores quien quienes"
  ).split(" "),
);

/** El nombre del que se pregunta: "cuántos empleados tiene Amazon" → "Amazon". */
export function nombreDeEntidad(pregunta: string): string {
  const palabras = pregunta.replace(/[¿?¡!.,;:()"«»]/g, " ").split(/\s+/).filter(Boolean);
  const utiles = palabras.filter((p) => {
    const w = sinTildes(p.toLowerCase());
    return !VACIAS.has(w) && !DE_LA_PREGUNTA.has(w);
  });
  return utiles.slice(0, 5).join(" ").trim();
}

export type Entidad = { titulo: string; url: string; qid: string; extracto: string };

/** El artículo de Wikipedia de esa entidad, con su número de Wikidata. */
export async function entidadDe(nombre: string, idioma = "es", plazo = 4000): Promise<Entidad | null> {
  if (!nombre || nombre.length < 2) return null;
  const q = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    generator: "search",
    gsrsearch: nombre,
    gsrlimit: "4",
    prop: "pageprops|info|extracts",
    ppprop: "wikibase_item|disambiguation",
    inprop: "url",
    exintro: "1",
    explaintext: "1",
  });
  try {
    const r = await fetch(`https://${idioma}.wikipedia.org/w/api.php?${q}`, {
      signal: AbortSignal.timeout(plazo),
      headers: { "User-Agent": QUIEN_SOY, "Api-User-Agent": QUIEN_SOY },
    });
    if (!r.ok) return null;
    const datos = (await r.json()) as {
      query?: {
        pages?: {
          index?: number;
          title?: string;
          fullurl?: string;
          extract?: string;
          pageprops?: { wikibase_item?: string; disambiguation?: string };
        }[];
      };
    };
    /* La primera que NO sea una página de desambiguación ("Rosalía"
       a secas es una lista de Rosalías; la cantante va detrás). */
    const p = (datos.query?.pages ?? [])
      .slice()
      .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
      .find((x) => x.pageprops?.wikibase_item && x.pageprops.disambiguation === undefined);
    const qid = p?.pageprops?.wikibase_item;
    if (!p?.title || !qid || !/^Q\d+$/.test(qid)) return null;
    return {
      titulo: p.title,
      url: p.fullurl ?? `https://${idioma}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}`,
      qid,
      extracto: (p.extract ?? "").replace(/\s+/g, " ").trim().slice(0, POR_ARTICULO),
    };
  } catch {
    return null;
  }
}
