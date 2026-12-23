/* LAS DECISIONES DEL RENDERIZADOR, FUERA DEL RENDERIZADOR.
 *
 * Viven aquí y no dentro del componente porque son las que hay que poder
 * probar de una en una, y un componente con JSX dentro no se puede
 * cargar en una prueba suelta.
 *
 * Y una de ellas es seria. El texto que se pinta lo escribe un modelo, y
 * un modelo puede escribir `[pulsa aquí](javascript:...)` sin ninguna
 * mala intención, porque lo ha leído en algún sitio. En cuanto eso se
 * convierte en un enlace de verdad, ya no es una cuestión de estilo.
 */

/** ¿Se puede pinchar este enlace sin peligro?
 *
 *  No se descarta lo malo conocido —esa lista nunca está completa, y el
 *  día que aparezca un esquema nuevo ya es tarde—: se admite SOLO lo
 *  bueno conocido. Una dirección web normal, o una página de Kairo.
 *
 *  Devuelve la dirección limpia, o null si no se puede abrir. */
export function enlaceSeguro(url: string): string | null {
  const limpio = url.trim();

  // Ni vacío, ni con espacios o signos que partan el atributo.
  if (!limpio || /[\s<>"'`]/.test(limpio)) return null;
  /* (23-12) Ni barras invertidas: el navegador lee "/\otra.com" como
     "//otra.com", es decir, OTRA web, aunque empiece por una barra. */
  if (limpio.includes("\\")) return null;

  // Una dirección web normal.
  if (/^https?:\/\//i.test(limpio)) return limpio;

  /* Una página de Kairo. Y `//otro-sitio.com` NO lo es: empieza por
     barra, pero es otra web escrita de otra forma —el navegador le pone
     delante el mismo protocolo y se va fuera—. */
  if (limpio.startsWith("/") && !limpio.startsWith("//")) return limpio;

  return null;
}

/** Si esta línea es un título de markdown, su nivel y su texto. */
export function titulo(linea: string): { nivel: number; texto: string } | null {
  /* Hasta tres espacios delante, como manda el markdown, y un espacio
     obligatorio detrás de las almohadillas: sin él, "#kairo" es una
     etiqueta, no un título. */
  const m = linea.match(/^\s{0,3}(#{1,6})\s+(.*)$/);
  if (!m) return null;

  return {
    nivel: m[1].length,
    // Algunos escriben "## Título ##": las de atrás sobran.
    texto: m[2].replace(/\s+#+\s*$/, "").trim(),
  };
}

/* MARKDOWN A TEXTO LLANO.
 *
 * Para la vista previa de dos líneas de una ficha: ahí no se pinta
 * markdown, se recorta texto, y lo que no se limpie sale crudo.
 *
 * Antes se hacía con `replace(/[#*`>-]/g, " ")`, y tenía dos agujeros
 * que se veían en la propia tarjeta:
 *
 *   · los enlaces salían enteros, con su dirección y todo:
 *     «[ 0:00 2:37 ](https://www.youtube.com/watch?v=...&t=0s) · Intro»
 *   · y el guion se cargaba también los de dentro de las palabras y los
 *     de los rangos de minutos: «0:00 - 2:37» se quedaba en «0:00  2:37»,
 *     que es justo lo que hay que leer de un vistazo.
 *
 * Aquí los marcadores se quitan solo donde significan algo: al
 * principio de la línea los de bloque, y por parejas los de énfasis. */
export function enTextoPlano(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    /* Las imágenes se van enteras —su texto alternativo no se lee—, y
       los enlaces se quedan con lo que se ve, sin la dirección. El
       orden importa: primero la imagen, que si no el `!` queda suelto. */
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s{0,3}>\s?/gm, "")
    .replace(/^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/gm, " ")
    .replace(/^\s{0,3}[-*+]\s+/gm, "")
    .replace(/^\s{0,3}\d+[.)]\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/* LAS FUENTES AL LADO DE CADA PÁRRAFO.
 *
 * Cuando Kairo ha buscado, cada párrafo o punto acaba con la web de la
 * que sale, escrita así: `[[elpais.com]]`. Aquí se recogen esas marcas
 * (varias seguidas cuentan como una, «El País +1») y se les pone un
 * nombre que se lea: «El País», no «elpais.com». */

/** Las marcas de fuente seguidas, juntas en una: `[[a]] [[b]]` → `[[a|b]]`. */
export function juntarCitas(texto: string): string {
  return texto.replace(/(?:\s*\[\[[^\][\n]{1,80}\]\])+/g, (bloque) => {
    const nombres = [...bloque.matchAll(/\[\[([^\][\n]{1,80})\]\]/g)].map((m) => m[1].trim());
    return ` [[${[...new Set(nombres)].join("|")}]]`;
  });
}

/** Sin marcas ni el bloque de razonamiento: para leer en voz alta o copiar. */
export function sinCitas(texto: string): string {
  return texto
    .replace(/```(razonamiento|reasoning)[\s\S]*?(```|$)\s*/gi, "")
    .replace(/\s*\[\[[^\][\n]{1,80}\]\]/g, "");
}

const NOMBRES: Record<string, string> = {
  "elpais.com": "El País",
  "elmundo.es": "El Mundo",
  "abc.es": "ABC",
  "lavanguardia.com": "La Vanguardia",
  "elconfidencial.com": "El Confidencial",
  "eldiario.es": "elDiario.es",
  "elcorreo.com": "El Correo",
  "elindependiente.com": "El Independiente",
  "20minutos.es": "20minutos",
  "rtve.es": "RTVE",
  "europapress.es": "Europa Press",
  "efe.com": "EFE",
  "antena3.com": "Antena 3",
  "lasexta.com": "laSexta",
  "cadenaser.com": "Cadena SER",
  "cope.es": "COPE",
  "marca.com": "Marca",
  "as.com": "AS",
  "mundodeportivo.com": "Mundo Deportivo",
  "sport.es": "Sport",
  "expansion.com": "Expansión",
  "cincodias.elpais.com": "Cinco Días",
  "eleconomista.es": "elEconomista",
  "xataka.com": "Xataka",
  "espinof.com": "Espinof",
  "genbeta.com": "Genbeta",
  "boe.es": "BOE",
  "dgt.es": "DGT",
  "agenciatributaria.gob.es": "Agencia Tributaria",
  "sede.agenciatributaria.gob.es": "Agencia Tributaria",
  "seg-social.es": "Seguridad Social",
  "sepe.es": "SEPE",
  "lamoncloa.gob.es": "La Moncloa",
  "ine.es": "INE",
  "bde.es": "Banco de España",
  "who.int": "OMS",
  "youtube.com": "YouTube",
  "wikidata.org": "Wikidata",
  "es.wikipedia.org": "Wikipedia",
  "en.wikipedia.org": "Wikipedia",
  "wikipedia.org": "Wikipedia",
  "youtube.fandom.com": "Fandom",
  "bbc.com": "BBC",
  "reuters.com": "Reuters",
  "nytimes.com": "The New York Times",
};

/** «elpais.com» → «El País». Si no lo conoce, el dominio sin «www.». */
export function nombreDeFuente(dominio: string): string {
  if (/^(https?:\/\/)?(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl)/i.test(dominio.trim())) return "Google Maps";
  const d = dominio.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (NOMBRES[d]) return NOMBRES[d];
  const base = Object.keys(NOMBRES).find((k) => d.endsWith(`.${k}`));
  if (base) return NOMBRES[base];
  if (/\.gob\.es$|\.gov$/.test(d)) return d;
  return dominio.trim();
}
