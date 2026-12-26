import { createHash } from "node:crypto";
import { GoogleGenAI } from "@google/genai";
import { apartar, disponible } from "./cuarentena";
import Anthropic from "@anthropic-ai/sdk";
import { ajustesSeguridad } from "./seguridad";
import { recolectorDeFuentes } from "./grounding";
import { cadenaDe } from "./config";
import { clavesDeGemini, esDeCuota } from "./claves";
import { limpiarFallo } from "./fallos";
import { partir } from "./proveedores";
import { anexoDe, articulosDe, comoFuentes, comoHechos, entidadDe, ES_RECOMENDACION, nombreDeEntidad } from "./wikipedia";
import { fichaDe, type Ficha } from "./wikidata";
import { comoFuentes as noticiasComoFuentes, comoHechos as noticiasComoHechos, consultaDe, noticiasDe } from "./noticias";
import { hayBuscadorPagado, modeloDeBusqueda, preguntarConBuscador } from "./buscar-web";
import { esPrueba, buscarYLeer, canalesDe, wikiDeYoutubers, comoFuentes as webComoFuentes, comoHechos as webComoHechos, hayBuscadorLibre } from "./web-libre";
import { encargoDe } from "./especialistas";
import { librosDe } from "./libros";
import type { ModoEdad } from "@/lib/planes";

/* (19-12) Una pregunta corta suele ser sobre alguien ("djmario", "anas
   andaloussi")… salvo que sea una obra: "padre rico padre pobre" traía
   canales de YouTube y la wiki de youtubers en vez del libro. */
const DE_OBRA = /\b(libro|novela|pel[ií]cula|peli|serie|temporada|cap[ií]tulo|saga|disco|[aá]lbum|canci[oó]n|videojuego|juego|obra|autor|escritor)\b/i;
import type { Fuente } from "@/lib/tipos";

/* Buscar ANTES de contestar.
 *
 * Darle un buscador a un modelo y esperar que lo use es como dejar un
 * diccionario encima de la mesa: ahí se queda. Esto hace la búsqueda
 * por su cuenta, antes de que el modelo abra la boca, y le pone los
 * resultados delante. A partir de ahí, contestar sin mirar ya no es una
 * opción que tenga.
 *
 * Es una llamada aparte y corta —un modelo rápido, sin pensar, con el
 * buscador puesto— así que cuesta un segundo o dos. Solo se hace cuando
 * la pregunta lo pide (ver `ahora.ts`).
 */

/* EL DIARIO DE LA BÚSQUEDA.
 *
 * Opcional, y solo lo pide la pantalla de revisión. Existe porque este
 * bucle se come todos los fallos en silencio —tiene que hacerlo: si un
 * modelo se cae, se prueba el siguiente y el usuario no tiene por qué
 * enterarse— y eso deja un agujero: cuando NINGUNO funciona, desde
 * fuera se ve exactamente igual que cuando todo va bien y no había nada
 * que encontrar.
 *
 * Con esto, "sigue desactualizado" deja de ser una sospecha y pasa a ser
 * una línea que dice qué modelo, cuánto tardó y en qué falló. */
export type Diario = {
  modelos: string[];
  intentos: { modelo: string; ms: number; resultado: string }[];
};

export type Hallazgo = {
  /** Los hechos encontrados, en viñetas. Vacío si no encontró nada. */
  hechos: string;
  fuentes: Fuente[];
  busquedas: string[];
  modelo: string;
  /** Si llegó a buscar DE VERDAD. Esto no es un detalle: ver abajo. */
  busco: boolean;
  /** Cuántos resultados ha mirado en total (noticias, webs, Wikipedia,
   *  canales…), antes de quedarse con los que de verdad hablan de lo
   *  que se pregunta. Es el "ha consultado N fuentes" de debajo. */
  consultadas?: number;
};

const SISTEMA = `Eres el buscador de Kairo. No hablas con nadie: recoges datos.

Te dan una pregunta y devuelves SOLO lo que encuentres buscando, así:
- Un dato por línea, empezando por guion.
- Cada línea con su fecha cuando la haya ("a 26/09/2026", "temporada 2026").
- Nombres propios, cifras, direcciones y horarios EXACTOS, como los has
  encontrado. Nada de redondear ni de reescribir.
- Si dos fuentes se contradicen, pon las dos y dilo.

Reglas:
- BUSCA. Siempre, sin excepción, aunque estés convencido de saberlo y
  aunque la pregunta te parezca absurda o creas que la respuesta es "eso
  no existe". Una respuesta tuya sin haber usado el buscador no vale
  para nada y se tira.
- No contestes a la persona, no saludes, no expliques, no resumas por
  encima: solo los datos.
- Si buscas y no hay nada sólido, responde exactamente: NADA ENCONTRADO
- Jamás te inventes un dato para rellenar. Un sitio, un precio o una
  fecha que no aparezcan en los resultados no existen.`;

/* Lo que como mucho puede tardar la búsqueda entera.
 *
 * Buscar antes de contestar es lo que evita que Kairo te diga que el GTA
 * 6 no tiene fecha. Pero es tiempo que se suma DELANTE de la primera
 * palabra, y una búsqueda lenta se nota más que una respuesta regular.
 *
 * Esto estuvo en nueve segundos y era demasiado poco. Una búsqueda con
 * Google por detrás se va a diez o doce sin que pase nada raro, así que
 * el tope no recortaba las lentas: recortaba las normales, y cada vez
 * que recortaba una, Kairo contestaba de memoria. Es decir: el tope
 * puesto para que fuera más rápido lo que hacía era devolverle el fallo
 * que veníamos de arreglar, y encima en silencio.
 *
 * Dieciocho deja hueco de sobra para las normales y sigue cortando las
 * que se han colgado, que es lo único que tenía que cortar. */
const PLAZO = 18_000;

const conPlazo = <T>(promesa: Promise<T>, ms: number): Promise<T | null> => {
  let reloj: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    promesa,
    new Promise<null>((listo) => {
      reloj = setTimeout(() => listo(null), ms);
    }),
  ]).finally(() => {
    if (reloj !== undefined) clearTimeout(reloj);
  });
};

/** Busca en internet lo que haga falta para contestar la pregunta.
 *
 *  Dos búsquedas A LA VEZ: la de siempre (Gemini con Google, o el
 *  repuesto) y las fuentes libres (Google Noticias y Wikipedia, que no
 *  gastan cuota). Si la primera encuentra, las libres suman titulares y
 *  fuentes; si no encuentra o no hay cuota, las libres son la respuesta
 *  en vez de "no puedo confirmarlo". */
/** La pregunta es de comprar, de una tienda o de una empresa. */
const DE_EMPRESA =
  /(empresa|marca|compa[nñ][ií]a|tienda|comprar|compra|pedido|env[ií]o|devoluci|fiable|segur[oa]|estafa|legit|opiniones|factura|empleados|trabajar en|acciones|bolsa|cotiza|sede|due[nñ]o|fundador|ceo|app|aplicaci[oó]n|web de)/i;

/* LO QUE SE ACABA DE BUSCAR, GUARDADO 10 MINUTOS (6-12).
 *
 * La misma pregunta ("quién ganó anoche", "qué ha pasado hoy", "edad de
 * rosalía") la hace mucha gente a la vez. Buscarla otra vez son 3-9
 * segundos y gasta cuota para traer lo mismo. Se guarda en memoria del
 * servidor (no en la base de datos, y no lleva nada de nadie: solo lo
 * que dice internet). Cuenta la pregunta y, si es de seguimiento, la
 * anterior, porque "¿y cuántos años tiene?" depende de quién se hable. */
const GUARDADO_MS = 10 * 60_000;
/* (26-12) Lo que no cambia en el día ("pelis de navidad", "quién es
   Ibai", "de qué va el libro X") se guarda 6 horas: la misma pregunta de
   otra persona ya no gasta cuota de Gemini. Lo que cambia (hoy, último,
   resultado, precio, tiempo...) sigue con 10 minutos. */
const GUARDADO_LARGO_MS = 6 * 60 * 60_000;
const CAMBIA_RAPIDO =
  /(\bhoy\b|ahora|ahorita|anoche|\bayer\b|ma[nñ]ana|esta (semana|tarde|noche)|[uú]ltim|reciente|en directo|en vivo|resultado|marcador|gan[oó]|partido|clasificaci|precio|cu[aá]nto (cuesta|vale)|cotiza|bolsa|tiempo (que hace|en)|temperatura|lluvia|huelga|noticia|qu[eé] (ha )?pas|estreno|sale|lanzamiento|horario|abierto|directo)/i;
const guardadoPara = (pregunta: string) => (CAMBIA_RAPIDO.test(pregunta) ? GUARDADO_MS : GUARDADO_LARGO_MS);
const recientes = new Map<string, { cuando: number; hallazgo: Hallazgo }>();

/* (23-12, aislamiento entre cuentas) El resumen guardado lo escribe un
   modelo que VE la conversación ("De qué venían hablando: …"), así que
   puede llevar trozos de ella. Antes la clave solo miraba la pregunta y la
   frase anterior: otra persona con la misma pregunta recibía un resumen
   hecho con la conversación privada de la primera. Ahora la conversación
   entera va en la clave (resumida con un hash): solo se reutiliza entre
   quien pregunta lo mismo SIN conversación detrás, o con la misma. */
export function claveDe(pregunta: string, contexto: string, modoEdad: ModoEdad | null): string {
  const limpio = (t: string) => suelto(t).replace(/[^a-z0-9ñ ]+/g, " ").replace(/\s+/g, " ").trim();
  const conversacion = contexto.trim() ? createHash("sha256").update(contexto).digest("base64url").slice(0, 22) : "-";
  return `${modoEdad ?? "?"}|${conversacion}|${limpio(pregunta)}`;
}

export async function buscarHechos(
  preguntaCruda: string,
  contexto: string,
  modoEdad: ModoEdad | null,
  diario?: Diario,
): Promise<Hallazgo | null> {
  // "curiosidades de la casa d los gemelos" → "… de la casa de los gemelos" (18-12).
  const pregunta = normalizarParaBuscar(preguntaCruda);
  const clave = claveDe(pregunta, contexto, modoEdad);
  const guardado = recientes.get(clave);
  if (guardado && Date.now() - guardado.cuando < guardadoPara(pregunta)) {
    diario?.intentos.push({ modelo: "guardado", ms: 0, resultado: "la misma búsqueda, hecha hace poco" });
    return guardado.hallazgo;
  }
  const hallazgo = await buscarHechosAhora(pregunta, contexto, modoEdad, diario);
  // Solo lo que de verdad se buscó y trajo algo: un fallo no se guarda.
  if (hallazgo?.busco && hallazgo.hechos.trim()) {
    if (recientes.size >= 300) recientes.delete(recientes.keys().next().value as string);
    recientes.set(clave, { cuando: Date.now(), hallazgo });
  }
  return hallazgo;
}

async function buscarHechosAhora(
  pregunta: string,
  contexto: string,
  modoEdad: ModoEdad | null,
  diario?: Diario,
): Promise<Hallazgo | null> {
  const hoy = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  /* Wikipedia solo para "quién es / qué es" o cuando se nombra algo con
     mayúscula: para "huelga ferroviaria" traería un artículo genérico. */
  const conWiki =
    /(qui[eé]n(es)? (es|son|fue|fueron|era)|qu[eé] (es|son|era|fue)|historia de|biograf[ií]a|resum|cap[ií]tulo|sinopsis|argumento)/i.test(pregunta) ||
    /\s\p{Lu}\p{L}{2,}/u.test(pregunta);

  /* PREGUNTAS DE SEGUIMIENTO. "el youtuber", "¿y la fecha?", "pero se le
     conoce por el fifa, no?": buscadas solas traen cualquier cosa (con
     la última salieron un club de fútbol, la selección de México y
     Beckham en vez de DjMario). Si la pregunta es corta o se refiere a
     algo de antes ("le", "eso", "su", "pero…", "y…"), se busca junto
     con lo último que preguntó la persona, que es de quién o de qué va. */
  const anterior = [...contexto.matchAll(/^Persona: (.*)$/gm)].pop()?.[1] ?? "";
  const seguimiento = Boolean(anterior) && esSeguimiento(pregunta);
  const consulta = seguimiento ? `${anterior.slice(0, 120)} ${pregunta}` : pregunta;
  const corta = pregunta.trim().split(/\s+/).length <= 4;
  // De qué tienen que hablar las fuentes para valer: del tema de antes si
  // es un seguimiento, si no de la propia pregunta.
  const clave = palabrasClave(seguimiento ? anterior : pregunta);

  /* EL TEMA, SIN LO QUE SE PIDE HACER CON ÉL (16-12). En Wikipedia y en
     las noticias, "resumen del principito por capítulos" no encuentra
     nada en español (y saltaba a "The Little Prince" en inglés), y
     "situación actual de anas andaloussi" tampoco. Se busca "el
     principito" y "anas andaloussi". */
  const tema = temaDe(consulta) || consulta;
  const claveTema = palabrasClave(tema).length ? palabrasClave(tema) : clave;

  const antes = Date.now();
  const quiereWiki = conWiki || corta || seguimiento || tema !== consulta;
  // Corta y sin decir de qué: puede ser una persona… o una obra ("padre rico padre pobre").
  const porCorta = corta && Boolean(clave.length) && !DE_OBRA.test(consulta) && !encargoDe(consulta);
  const sobreAlguien =
    /(qui[eé]n(es)? (es|son|era|fue)|youtuber|streamer|tiktoker|influencer|canal|subs\b|suscriptores|seguidores|sabes (de|qui[eé]n)|conoces a|cu[eé]ntame de|h[aá]blame de|situaci[oó]n actual|estado actual|qu[eé] (ha pasado|pasa|le pasa|le ha pasado) con|qu[eé] es de|[uú]ltimas noticias de|qu[eé] hace ahora|ya no sube|dej[oó] de subir|inactiv)/i.test(consulta) ||
    porCorta;
  /* EMPRESAS, MARCAS, TIENDAS Y FAMOSOS (6-12): su ficha de Wikidata
     (fundación, sede, empleados, edad, pareja, equipo…). Va en paralelo
     con todo lo demás, así que no hace esperar. */
  const sobreEntidad =
    conWiki ||
    sobreAlguien ||
    // (22-12) "es seguro comprar en shein": de compras y tiendas también (antes solo si era corta).
    DE_EMPRESA.test(consulta) ||
    /(empresa|marca|compa[nñ]ia|multinacional|tienda|cadena|grupo|fundador|fund[oó]|due[nñ]o|propietari|ceo|sede|factura|empleados|trabajadores|acciones|bolsa|cotiza|edad|mide|altura|naci[oó]|pareja|novi[oa]|casad[oa]|hijos|patrimonio|equipo|canciones|pel[ií]culas|series|discos|goles|t[ií]tulos)/i.test(consulta);
  const nombreBruto = nombreDeEntidad(seguimiento ? `${anterior} ${pregunta}` : pregunta);
  /* Sin las palabras de comprar ("seguro comprar shein" → "shein"): si no,
     Wikipedia busca "seguro comprar shein" y no trae la tienda. */
  const nombre =
    nombreBruto
      .split(" ")
      .filter((w) => !DE_EMPRESA.test(w))
      .join(" ")
      .trim() || nombreBruto;
  const ficha: Promise<{ ficha: Ficha; titulo: string } | null> =
    sobreEntidad && nombre
      ? entidadDe(
          /* "es fiable temu": buscado a secas sale Temù, un pueblo de Italia.
             Si la pregunta es de comprar o de empresa, se dice que es una
             empresa y Wikipedia trae la tienda. */
          DE_EMPRESA.test(consulta) ? `${nombre} empresa` : nombre,
          "es",
          3500,
        )
          .then(async (e) => {
            /* Solo si el artículo encontrado es de lo preguntado: "edad de
               rosalía" no puede traer la ficha de otra Rosalía. */
            if (!e || !habla(`${e.titulo} ${e.extracto}`, palabrasClave(nombre))) return null;
            const f = await fichaDe(e.qid, 4000, e.titulo).catch(() => null);
            return f ? { ficha: f, titulo: e.titulo } : null;
          })
          .catch(() => null)
      : Promise.resolve(null);
  const deLibro = encargoDe(consulta) === "libros" || /\b(libro|novela|poemario|lectura obligatoria|autor[a]? de)\b/i.test(consulta);
  const tituloLibro = tema
    .replace(/\b(el |la |los |las )?(libro|novela|poemario|resumen|res[uú]meme|sinopsis|argumento|de qu[eé] (va|trata)|por cap[ií]tulos|personajes|autor[a]?|qui[eé]n escribi[oó])\b/gi, " ")
    .replace(/\s+/g, " ")
    .trim() || tema;
  const libres = Promise.all([
    noticiasDe(tema, 5000, sobreAlguien ? 30 : 3).catch(() => []),
    /* Wikipedia en español y, si no tiene nada, en inglés: de muchos
       youtubers, juegos y productos solo hay artículo en inglés. */
    quiereWiki
      ? articulosDe(tema, "es", 5000)
          .catch(() => [])
          .then(async (es) =>
            es.some((a) => habla(`${a.titulo} ${a.extracto}`, claveTema))
              ? es
              : [...es, ...(await articulosDe(tema, "en", 4000).catch(() => []))],
          )
      : Promise.resolve([]),
    // Buscadores web (DuckDuckGo sin clave; Tavily/Brave si hay) + leer las mejores páginas.
    hayBuscadorLibre() ? buscarYLeer(consulta, clave, 9000, [], true).catch(() => []) : Promise.resolve([]),
    /* Si es sobre una persona (o un creador), su canal de YouTube: nombre,
       suscriptores y de qué va, que es lo que más se pregunta. */
    sobreAlguien
      ? Promise.all([
          canalesDe(claveTema.join(" ") || tema, claveTema, 5000).catch(() => []),
          wikiDeYoutubers(claveTema, 5000).catch(() => []),
        ]).then(([c, w]) => [...w, ...c])
      : Promise.resolve([]),

    /* (19-12) Si es de un libro, su ficha: autor, editorial, año y
       sinopsis de Google Books y Open Library. Sin esto, con pocas
       fuentes el modelo se inventaba el autor y el argumento. */
    deLibro || porCorta ? librosDe(tituloLibro, palabrasClave(tituloLibro), 5000).catch(() => []) : Promise.resolve([]),
    // (26-12) Para recomendaciones, la lista de Wikipedia (Anexo:…).
    ES_RECOMENDACION.test(consulta) ? anexoDe(tema, 5000).catch(() => []) : Promise.resolve([]),
  ]);
  const principal = await buscarConModelos(consulta, contexto, modoEdad, diario);
  const [todasNoticias, todosArticulos, webSola, canalesSolos, fichasLibro, anexos] = await libres;
  /* Si una pregunta corta resulta ser un libro (hay ficha cuyo título casa
     con TODO lo preguntado), los canales de YouTube sobran. */
  const sinTilde = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const esLibro =
    porCorta &&
    claveTema.length >= 2 &&
    fichasLibro.some((f) => claveTema.every((w) => sinTilde(f.titulo).includes(w))) &&
    !/youtuber|streamer|canal|subs\b|suscriptores/i.test(consulta);
  const canales = [...fichasLibro, ...(esLibro ? [] : canalesSolos)];
  const laFicha = await ficha;
  const todasWeb = [...canales, ...webSola];
  const consultadas =
    (principal?.fuentes.length ?? 0) + todasNoticias.length + todosArticulos.length + todasWeb.length + (laFicha ? 1 : 0);
  /* Sin buscador con clave, al menos se LEEN las 2 primeras páginas que
     ha encontrado el buscador principal (3 s como mucho): un fragmento
     dice que hay algo; el párrafo dice qué. */
  /* (26-12) Gemini (y los de repuesto) no han podido buscar, o solo han
     sacado titulares: AHORA sí se gastan los buscadores con cupo
     (Tavily, Brave), solo en este caso. */
  const flojo = !principal?.busco || /noticias|wikipedia/i.test(principal.modelo ?? "");
  if (flojo && hayBuscadorLibre()) {
    const conCupo = await buscarYLeer(consulta, clave, 8000).catch(() => []);
    const ya = new Set(todasWeb.map((w) => w.url));
    todasWeb.push(...conCupo.filter((w) => !ya.has(w.url)));
  }
  const webs = todasWeb.length
    ? todasWeb
    : principal?.busco && principal.fuentes.length
      ? await buscarYLeer(consulta, clave, 3000, principal.fuentes.filter((f) => f.tipo === "web").map((f) => f.url).slice(0, 2)).catch(() => [])
      : [];
  /* Fuera lo viejo: si la pregunta no habla de un año concreto, una
     página con un año de hace dos o más en la dirección o el título
     ("/2016/10/…", "elecciones 2019") es de otra cosa. Con "quién ganó
     las elecciones" salían Trump en 2016 y México en 2021. */
  const anioActual = new Date().getFullYear();
  const pideAnio = /\b(19|20)\d{2}\b/.test(pregunta);
  const vieja = (t: string) =>
    !pideAnio &&
    [...t.matchAll(/(?:^|[^\d])((?:19|20)\d{2})(?:[^\d]|$)/g)].some((m) => Number(m[1]) <= anioActual - 2);
  const web = webs.filter((w) => !vieja(`${w.url} ${w.titulo}`) && (w.leida || habla(`${w.titulo} ${w.texto}`, clave)));
  /* Fuera lo que no habla de lo que se pregunta: un artículo de Beckham
     no responde nada sobre DjMario, y si llega al prompt el modelo saca
     conclusiones de él ("no aparece por FIFA"). */
  const noticias = todasNoticias.filter((n) => habla(n.titular, clave));
  /* Wikipedia es la de los homónimos: con "la casa de los gemelos" traía
     "Héroes Gemelos" (18-12). Si el tema tiene dos o más palabras clave,
     el artículo tiene que hablar de al menos dos. */
  const articulos = [
    ...anexos,
    ...todosArticulos.filter(
      (a) =>
        !anexos.some((x) => x.titulo === a.titulo) &&
        habla(`${a.titulo} ${a.extracto}`, clave) &&
        (claveTema.length < 2 || cuantasHabla(`${a.titulo} ${a.extracto}`, claveTema) >= 2),
    ),
  ];
  if (diario) {
    diario.intentos.push({
      modelo: "noticias+wikipedia (en paralelo)",
      ms: Date.now() - antes,
      resultado: `${laFicha ? `ficha de Wikidata (${laFicha.titulo}), ` : ""}${noticias.length} titular(es), ${articulos.length} artículo(s), ${web.length} página(s) web (${web.filter((w) => w.leida).length} leída(s))`,
    });
  }
  if (!noticias.length && !articulos.length && !web.length && !laFicha) return principal && { ...principal, consultadas };

  const extra = [
    laFicha ? laFicha.ficha.texto : "",
    web.length ? webComoHechos(web, hoy) : "",
    noticias.length ? noticiasComoHechos(noticias, hoy) : "",
    articulos.length ? comoHechos(articulos) : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const fuenteFicha: Fuente[] = laFicha
    ? [{ titulo: laFicha.ficha.titulo, url: laFicha.ficha.url, dominio: "wikidata.org", tipo: "web" }]
    : [];
  const masFuentes = [...fuenteFicha, ...webComoFuentes(web.filter((w) => !w.leida || !principal?.fuentes.some((f) => f.url === w.url))), ...noticiasComoFuentes(noticias), ...comoFuentes(articulos)];

  if (principal?.busco && principal.hechos.trim()) {
    const vistas = new Set(principal.fuentes.map((f) => f.url));
    /* Si lo "principal" es solo el repuesto (titulares o Wikipedia,
       porque Gemini no tenía cuota) y hay páginas web de verdad, las
       páginas van DELANTE: lo que se lee primero es lo que más pesa, y
       un párrafo de la web oficial vale más que un titular. */
    const deRepuesto = /^(google-noticias|wikipedia)/.test(principal.modelo);
    if (deRepuesto && web.length) {
      const vistasWeb = new Set(masFuentes.map((f) => f.url));
      return {
        ...principal,
        hechos: `${extra}\n\nAdemás:\n${principal.hechos.trim()}`,
        fuentes: [...masFuentes, ...principal.fuentes.filter((f) => !vistasWeb.has(f.url))].slice(0, 16),
        consultadas,
      };
    }
    return {
      ...principal,
      hechos: `${principal.hechos.trim()}\n\nAdemás, de otras fuentes:\n${extra}`,
      fuentes: [...principal.fuentes, ...masFuentes.filter((f) => !vistas.has(f.url))].slice(0, 16),
      consultadas,
    };
  }
  /* El buscador principal no ha encontrado nada o no ha podido (sin
     cuota): lo de los periódicos es la respuesta, en vez de "no puedo
     confirmarlo" con todo publicado. */
  return {
    hechos: extra,
    fuentes: masFuentes,
    busquedas: principal?.busquedas?.length ? principal.busquedas : [consultaDe(pregunta)],
    modelo: principal?.busco ? principal.modelo : "google-noticias",
    busco: true,
    consultadas,
  };
}

const VACIAS_CLAVE = new Set(
  "pero porque para como cuando donde quien quienes cual cuales sobre desde hasta entre tiene tienen tenia esta estan este esto eso esos esas aquel mucho muchos poco mayormente conoce conocen conocido sabes dime cuentame verdad entonces tambien solo muy mas menos todo todos nada algo alguien".split(" "),
);

const CORTAS_VACIAS = new Set(
  "que qué los las del con por una uno unos son fue era hay muy sin sus mis tus nos les mas más ese esa eso hoy ayer ver dar sea ser han has hes tan cual vez dia año ano mes".split(" "),
);

/** Las palabras que dicen de qué va algo: 4+ letras, sin las vacías. */
function palabrasClave(texto: string): string[] {
  return [
    ...new Set(
      texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .split(/[^a-z0-9ñ]+/)
        /* (18-12) También las de 3 que no son de relleno: "gta", "fps",
           "ps5", "ibai". Antes "reseñas gta 6" se quedaba solo con
           "resenas" y se tiraban las noticias del juego. */
        .filter((w) => (w.length >= 4 || (w.length === 3 && !CORTAS_VACIAS.has(w))) && !VACIAS_CLAVE.has(w)),
    ),
  ];
}

/** ¿Habla este texto de alguna de las palabras clave? Sin claves, sí. */
function habla(texto: string, clave: string[]): boolean {
  if (!clave.length) return true;
  /* Sin letras repetidas a los dos lados: "djmario" tiene que casar con
     "DjMaRiiO", "auronplay" con "AuronPlayy". Antes no casaban y se
     tiraban justo los resultados buenos. */
  const t = suelto(texto);
  return clave.some((w) => t.includes(suelto(w)));
}

/** Cuántas de las palabras clave salen en el texto. */
function cuantasHabla(texto: string, clave: string[]): number {
  const t = suelto(texto);
  return clave.filter((w) => t.includes(suelto(w))).length;
}

/** Minúsculas, sin tildes y sin letras repetidas seguidas. */
export function suelto(texto: string): string {
  return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/(.)\1+/g, "$1");
}

/** ¿Es una pregunta que se apoya en lo anterior? */
export function esSeguimiento(pregunta: string): boolean {
  const t = pregunta.trim().toLowerCase();
  if (/^¿?\s*(y|pero|entonces|vale|ok|osea|o sea)\b/.test(t)) return true;
  // Pronombres y "su": se refieren a alguien o algo de antes. Sin los
  // artículos (el, la…), que salen en cualquier frase.
  if (/(^|[^a-zñ])(le|les|lo|él|ella|ellos|ellas|eso|esto|ese|esa|aquel|aquello|su|sus)([^a-zñ]|$)/.test(t)) return true;
  /* Corta, pero con tema propio, NO es seguimiento: "qué es un seto"
     después de "qué es un nogal" se buscaba como "nogal seto" y Kairo
     volvía a explicar el nogal (9-12). Tema propio = una pregunta con
     su cosa delante ("qué es un seto", "quién es ibai") o un nombre
     propio en mayúscula. */
  const temaPropio =
    /^¿?\s*(qu[eé]|qui[eé]n(es)?|c[oó]mo|d[oó]nde|cu[aá]l(es)?|cu[aá]nt[oa]s?|cu[aá]ndo|por ?qu[eé]|define|definici[oó]n|significado)(?=[\s?¿,]).*(?:^|\s)(un|una|unos|unas|el|la|los|las|del|al)\s+[a-zñáéíóúü]{3,}/.test(t) ||
    /^¿?\s*(qu[eé]|qui[eé]n(es)?) (es|son|era|fue|significa) [a-zñáéíóúü]{3,}/.test(t) ||
    /\s\p{Lu}\p{L}{2,}/u.test(pregunta.trim());
  return !temaPropio && t.split(/\s+/).length <= 4;
}

async function buscarConModelos(
  pregunta: string,
  contexto: string,
  modoEdad: ModoEdad | null,
  diario?: Diario,
): Promise<Hallazgo | null> {
  const hoy = new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  /* Lo que se devuelve si NINGÚN modelo llega a buscar: hechos vacíos,
     que es lo que hace que Kairo diga "he mirado y no lo he
     encontrado" en vez de soltar lo que recordaba. */
  let sinBuscar: Hallazgo | null = null;

  /* Y lo otro, que no es lo mismo: BUSCÓ Y NO ENCONTRÓ.
   *
   * Durante un tiempo esto se devolvía directamente y ahí se acababa
   * todo. Parecía razonable —ha buscado, no está, se dice y ya— y es
   * justo el caso que dejaba a Kairo peor que cualquier buscador:
   * preguntándole cómo quedó el Madrid ayer, Google le devolvía cuatro
   * noticias de alrededor del partido (una de Mourinho, otra de que el
   * Barça se reagrupa tras el clásico) y ninguna con el resultado. Y
   * Kairo contestaba "lo he buscado y no lo he encontrado", con sus
   * cuatro fuentes debajo, mientras el resultado estaba a un clic.
   *
   * "No está en internet" es una afirmación demasiado grande para
   * sacarla de que un buscador no lo haya visto. Así que esto se guarda
   * y se sigue bajando; solo se devuelve si NINGUNO lo encuentra, que
   * entonces sí es verdad. */
  let vacio: Hallazgo | null = null;

  const claves = clavesDeGemini();

  /* EL CONTROL Y EL EXAMEN NO GASTAN LA BÚSQUEDA DE GEMINI (17-12).
     Buscar con Google desde Gemini tiene un cupo gratis al día, y las ~40
     búsquedas de cada noche (más las que se lanzan a mano) lo dejaban
     seco para la gente de verdad: el 17-12 Estudio se quedó sin Gemini.
     En las pruebas se busca por el camino gratis (Wikipedia, noticias,
     DuckDuckGo) y un modelo barato resume. */
  if (esPrueba()) {
    diario?.intentos.push({ modelo: "prueba", ms: 0, resultado: "control/examen: sin la búsqueda de Gemini, para no gastar su cupo" });
    return deRepuesto(pregunta, contexto, hoy, modoEdad, PLAZO, diario);
  }

  /* Sin clave de Gemini no se abandona: se baja directo al de repuesto.
     Antes se devolvía null aquí mismo, y eso dejaba una casa montada con
     Claude y sin Gemini completamente ciega —buscador puesto, pagado y
     sin usar— por un `return` colocado demasiado arriba. */
  if (!claves.length) {
    if (diario)
      diario.intentos.push({
        modelo: "—",
        ms: 0,
        resultado: "sin GEMINI_API_KEY",
      });
    /* Aquí Gemini no ha gastado nada, así que el repuesto se lleva el
       plazo entero. Pero se lo lleva CON plazo: una llamada colgada sin
       techo se come el minuto de la función y deja al usuario sin
       respuesta en vez de con una peor. */
    return deRepuesto(pregunta, contexto, hoy, modoEdad, PLAZO, diario);
  }

  /* TODA la cadena de Gemini, no los tres primeros.
   *
   * Los tres primeros era un apaño para no tardar, y el apaño se basaba
   * en que un intento cuesta tiempo. No es verdad: un intento que FALLA
   * cuesta ciento cincuenta milisegundos. Los que cuestan son los que
   * funcionan, y de esos solo hace falta uno.
   *
   * Y falla más de lo que parecía. En la capa gratuita de Gemini la
   * cuota es POR MODELO, así que un día normal hay media cadena agotada;
   * si además alguno ha dejado de existir, con tres intentos se acaban
   * las balas antes de llegar a uno vivo. Y entonces no se busca, y
   * entonces Kairo contesta de memoria.
   *
   * Ocho intentos fallidos son poco más de un segundo. Vale la pena. */
  /* Los que están en cuarentena —agotados hace un rato, en esta búsqueda
     o en el chat, que gasta la misma cuota— se saltan. Sin esto cada
     búsqueda volvía a preguntar a los diez, con las tres claves, para
     enterarse otra vez de que no hay cuota. */
  const todos = cadenaDe("normal", modoEdad)
    .filter((id) => partir(id).proveedor === "gemini")
    .map((id) => partir(id).modelo);
  const modelos = todos.filter(disponible).slice(0, 8);
  if (diario && todos.length > modelos.length) {
    diario.intentos.push({
      modelo: "cuarentena",
      ms: 0,
      resultado: `${todos.length - modelos.length} modelo(s) saltados: sin cuota hace un rato`,
    });
  }

  if (diario) diario.modelos = [...modelos];

  if (!modelos.length) {
    if (diario) {
      diario.intentos.push({
        modelo: "—",
        ms: 0,
        resultado: "ningún modelo de Gemini en la cadena",
      });
    }
    /* Aquí Gemini no ha gastado nada, así que el repuesto se lleva el
       plazo entero. Pero se lo lleva CON plazo: una llamada colgada sin
       techo se come el minuto de la función y deja al usuario sin
       respuesta en vez de con una peor. */
    return deRepuesto(pregunta, contexto, hoy, modoEdad, PLAZO, diario);
  }

  /* Un cliente por clave, creados una vez. Si solo hay una, esto es
     exactamente lo de antes. */
  const motores = claves.map((c) => new GoogleGenAI({ apiKey: c }));

  const seAcaba = Date.now() + PLAZO;

  /* La misma petición, con el motor que se le dé. Está aquí dentro y no
     fuera porque necesita la pregunta, el contexto y el día, que son de
     esta llamada. */
  const preguntarA = (motor: GoogleGenAI, modelo: string) =>
    motor.models.generateContent({
      model: modelo,
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                `Hoy es ${hoy}.\n` +
                (contexto ? `De qué venían hablando: ${contexto}\n` : "") +
                `\nUsa el buscador y dime qué encuentras sobre esto:\n${pregunta.slice(0, 1500)}` +
                `\n\nNo contestes de memoria. Busca primero, aunque creas que ya lo sabes.`,
            },
          ],
        },
      ],
      config: {
        systemInstruction: SISTEMA,
        safetySettings: ajustesSeguridad(modoEdad),
        /* Que piense, pero con la cuenta hecha.
 
               Aquí hay una trampa de Gemini que cuesta cara: lo que el
               modelo PIENSA se descuenta de `maxOutputTokens`. No son dos
               presupuestos, es uno. Así que "que piense lo que quiera"
               (-1) junto a un techo corto es una forma elegante de pedir
               una respuesta vacía: se gasta el techo entero pensando,
               llega al límite y devuelve cero texto. Sin error, sin
               excepción, sin nada. Solo vacío.
 
               Y vacío aquí significa "he buscado y no he encontrado
               nada", que es mentira: no ha encontrado nada porque no le
               han dejado escribirlo. La respuesta sale de memoria y con
               aplomo, que es justo lo que esto venía a impedir.
 
               Con el presupuesto a cero tampoco vale —sin pensar ni
               siquiera usa el buscador—, así que se le pone una cifra:
               suficiente para decidir buscar, corta para no eternizarse,
               y un techo que la deja muy atrás para que lo que escriba
               quepa entero. */
        thinkingConfig: { thinkingBudget: 512 },
        maxOutputTokens: 2500,
        tools: [{ googleSearch: {} }],
      },
    });

  /* Y probándola con cada clave.
 
     Solo se cambia de clave si el fallo es de CUOTA: un 404 —ese modelo
     ya no existe— o un 400 —la petición está mal— van a fallar igual con
     todas, y recorrerlas enteras solo sirve para tardar cinco veces más
     en dar el mismo error. */
  const conLasClaves = async (modelo: string, plazo: number) => {
    let fallo: unknown = null;

    for (let k = 0; k < motores.length; k++) {
      try {
        return {
          respuesta: await conPlazo(preguntarA(motores[k], modelo), plazo),
          clave: k,
        };
      } catch (e) {
        fallo = e;
        if (!esDeCuota(e) || k === motores.length - 1) break;
        if (diario) {
          diario.intentos.push({
            modelo,
            ms: 0,
            resultado: `clave ${k + 1} sin cuota, probando con la ${k + 2}`,
          });
        }
      }
    }

    throw fallo;
  };

  for (const modelo of modelos) {
    const queda = seAcaba - Date.now();
    // Menos de dos segundos no da ni para empezar: mejor contestar ya.
    if (queda < 2000) {
      if (diario)
        diario.intentos.push({
          modelo,
          ms: 0,
          resultado: "sin tiempo para empezar",
        });
      break;
    }

    const empezo = Date.now();
    try {
      const fuentes = recolectorDeFuentes();

      const { respuesta, clave: queClave } = await conLasClaves(modelo, queda);

      // Se acabó el tiempo: mejor sin datos que tarde.
      if (!respuesta) {
        if (diario) {
          diario.intentos.push({
            modelo,
            ms: Date.now() - empezo,
            resultado: `se acabó el plazo de ${PLAZO / 1000}s`,
          });
        }
        break;
      }

      fuentes.anadir(respuesta.candidates?.[0]?.groundingMetadata);
      const texto = (respuesta.text ?? "").trim();

      /* ¿Buscó de verdad? La prueba no es lo que diga, es si Google
         devolvió algo: páginas consultadas o consultas hechas. Si no
         hay ni una cosa ni la otra, ha contestado de memoria.
         Y eso NO se puede dar por bueno: su texto llega al prompt
         anunciado como "lo que acabas de buscar en internet", así que
         pasarlo tal cual convertiría un recuerdo viejo en un hecho
         recién comprobado. Es peor que no buscar: es blanquearlo.
         Se prueba con otro modelo, y si ninguno busca, se dice que no
         se ha encontrado nada, que es la verdad. */
      const busco = fuentes.fuentes.length > 0 || fuentes.busquedas.length > 0;

      if (!busco) {
        if (diario) {
          diario.intentos.push({
            modelo,
            ms: Date.now() - empezo,
            resultado: texto
              ? "NO buscó: contestó de memoria (se descarta)"
              : "NO buscó y encima devolvió texto vacío",
          });
        }
        sinBuscar = {
          hechos: "",
          fuentes: [],
          busquedas: [],
          modelo,
          busco: false,
        };
        continue;
      }

      if (diario) {
        diario.intentos.push({
          modelo,
          ms: Date.now() - empezo,
          resultado: !texto
            ? /* Buscó (hay rastro en Google) pero no escribió nada. Casi
                 siempre es el techo de tokens: lo que piensa se descuenta
                 de ahí, y si se lo gasta pensando no le queda para
                 escribir. Se distingue de "no hay nada" a propósito,
                 porque se arreglan de forma distinta. */
              "buscó pero devolvió texto VACÍO (¿techo de tokens?)"
            : /^NADA ENCONTRADO/i.test(texto)
              ? "buscó y no encontró nada"
              : `OK · ${fuentes.fuentes.length} fuentes · ${texto.length} caracteres` +
                (motores.length > 1 ? ` · clave ${queClave + 1}` : ""),
        });
      }

      const hechos =
        !texto || /^NADA ENCONTRADO/i.test(texto) ? "" : texto.slice(0, 6000);

      /* Vacío: se guarda y se corta la cadena de Gemini. Cortarla es a
         propósito —si este modelo ha buscado de verdad y no ha salido,
         el siguiente de la misma casa va a buscar lo mismo y va a
         tardar otro tanto—. Lo que puede cambiar algo es un buscador
         distinto, y ésos están más abajo. */
      if (!hechos) {
        vacio = {
          hechos: "",
          fuentes: fuentes.fuentes,
          busquedas: fuentes.busquedas,
          modelo,
          busco: true,
        };
        break;
      }

      return {
        hechos,
        fuentes: fuentes.fuentes,
        busquedas: fuentes.busquedas,
        modelo,
        busco: true,
      };
    } catch (e) {
      // Que la próxima búsqueda (y el chat) no lo vuelva a intentar en balde.
      apartar(modelo, e);
      /* Se prueba con el siguiente modelo de la cadena. El fallo se
         apunta si alguien está mirando: un identificador de modelo que
         ya no existe, o una cuenta sin buscador, fallan aquí los tres y
         desde fuera se ve igual que "no he encontrado nada". */
      if (diario) {
        diario.intentos.push({
          modelo,
          ms: Date.now() - empezo,
          resultado: `ERROR · ${limpiarFallo(e)}`,
        });
      }
    }
  }

  /* Y si Gemini no ha podido, Claude.
   *
   * Esto existe por un día concreto: los tres modelos de Gemini
   * contestaron 429 y 404, no se buscó nada, y Kairo contestó de memoria
   * como si tal cosa. La capa gratuita de Gemini tiene un tope y el tope
   * se acaba; un buscador que depende de una sola casa se queda mudo el
   * día que esa casa dice basta.
   *
   * Y entran en DOS casos, no en uno: cuando Gemini no ha llegado a
   * buscar (sin cuota, sin clave, caído) y cuando ha buscado y ha
   * vuelto vacío. El segundo faltaba, y era el más frecuente de los
   * dos: la cuota se agota una tarde, pero una búsqueda que no da con
   * el dato pasa cualquier día. */
  if (!sinBuscar || !sinBuscar.busco || vacio) {
    /* Con lo que quede del plazo, y con un mínimo: el repuesto también
       tiene techo. Sin esto, el plazo de dieciocho segundos gobernaba
       solo a Gemini y Claude arrancaba después sin ninguno —tres
       búsquedas de servidor más la redacción se van a treinta segundos
       de sobra—, así que entre las dos se podían comer el minuto entero
       de la función ANTES de llamar al modelo que contesta. El usuario
       no recibía una respuesta peor: se quedaba sin respuesta. */
    const queda = Math.max(seAcaba - Date.now(), 0);
    const repuesto = await deRepuesto(
      pregunta,
      contexto,
      hoy,
      modoEdad,
      queda,
      diario,
    );
    /* Solo si trae algo. Un repuesto que tampoco encuentra nada no
       mejora lo que ya teníamos de Gemini —que al menos trae las
       fuentes que leyó—, así que en ese caso se devuelve aquello. */
    if (repuesto?.hechos) return repuesto;
  }

  /* El orden importa: primero lo que buscó y no encontró (es verdad y
     trae fuentes), y solo si no hubo ni eso, lo que ni llegó a buscar. */
  return vacio ?? sinBuscar;
}

/* LOS REPUESTOS, EN ORDEN.
 *
 * Primero OpenRouter con el buscador puesto: busca en la web de verdad,
 * igual que Google, así que contesta a lo de anoche. Cuesta unos 0,007 $
 * la búsqueda, que es poco pero no es nada, y por eso va aquí y no
 * arriba: solo cuando lo gratis ya ha dicho que no.
 *
 * Después Claude, que busca igual de bien y cuesta bastante más. Va
 * detrás por eso, y porque hace falta una clave de Anthropic aparte.
 *
 * Y detrás Wikipedia, que es la que no se acaba nunca: sin clave, sin
 * tarjeta y sin cupo diario. Cubre menos —lo asentado sí, lo de hace
 * cuatro horas no— y por eso va la última y no la primera. No viene a
 * ser el buscador bueno: viene a que "no he podido mirar" deje de ser
 * la única salida cuando se agota todo lo demás.
 *
 * El orden importa en un caso que no se ve desde fuera: con modo niño
 * no entra ninguno de los dos de pago —a los menores les contesta la
 * cadena de Gemini, que es la única con filtro de contenido por
 * petición, y esa decisión no se amplía por la puerta de atrás—, así
 * que para ellos Wikipedia no es la tercera red: es la única. Hasta
 * ahora un niño con la cuota de Gemini agotada se quedaba sin ninguna.
 *
 * Y entra para ellos aunque Claude no, porque lo que se decidió allí es
 * QUIÉN ESCRIBE la respuesta, no de dónde salen los datos: aquí no
 * escribe ningún modelo. Lo que se trae son entradillas de enciclopedia
 * y la respuesta la sigue redactando Gemini con su filtro puesto.
 */
async function deRepuesto(
  pregunta: string,
  contexto: string,
  hoy: string,
  modoEdad: ModoEdad | null,
  plazo: number,
  diario?: Diario,
): Promise<Hallazgo | null> {
  /* Menos de dos segundos y medio no da ni para la llamada a Wikipedia,
     que es la más corta de las dos. */
  if (plazo < 2500) {
    if (diario) {
      diario.intentos.push({
        modelo: "repuestos",
        ms: 0,
        resultado: "sin tiempo para los repuestos",
      });
    }
    return null;
  }

  const empezo = Date.now();

  /* Los de pago solo si da tiempo a algo más que a empezar: una búsqueda
     más la redacción no cabe en cuatro segundos, y una llamada que se
     corta a la mitad cuesta dinero y no devuelve nada. */
  if (plazo >= 4000) {
    const conWeb = await conPlazo(
      buscarEnLaWeb(pregunta, contexto, hoy, modoEdad, diario),
      plazo,
    );
    if (conWeb?.busco) return conWeb;

    const sobra = plazo - (Date.now() - empezo);
    if (sobra >= 4000) {
      const conClaude = await conPlazo(
        buscarConClaude(pregunta, contexto, hoy, modoEdad, diario),
        sobra,
      );
      if (conClaude?.busco) return conClaude;
    }
  }

  /* Google Noticias, gratis y sin cupo: titulares de los últimos días.
     Delante de Wikipedia porque para lo de hoy es la única de las dos
     que sabe algo. */
  const paraNoticias = plazo - (Date.now() - empezo);
  if (paraNoticias >= 1500) {
    const antesN = Date.now();
    const noticias = await noticiasDe(pregunta, Math.min(paraNoticias - 500, 4000));
    if (diario) {
      diario.intentos.push({
        modelo: "google-noticias",
        ms: Date.now() - antesN,
        resultado: noticias.length ? `OK · ${noticias.length} titular(es)` : "sin titulares (o no contestó)",
      });
    }
    if (noticias.length) {
      return {
        hechos: noticiasComoHechos(noticias, hoy),
        fuentes: noticiasComoFuentes(noticias),
        busquedas: [consultaDe(pregunta)],
        modelo: "google-noticias",
        busco: true,
      };
    }
  }

  const queda = plazo - (Date.now() - empezo);
  if (queda < 1500) {
    if (diario) {
      diario.intentos.push({
        modelo: "wikipedia",
        ms: 0,
        resultado: "sin tiempo después de Claude",
      });
    }
    return null;
  }

  const antes = Date.now();
  const [anexosR, sueltos] = await Promise.all([
    ES_RECOMENDACION.test(pregunta) ? anexoDe(pregunta, queda).catch(() => []) : Promise.resolve([]),
    articulosDe(pregunta, "es", queda),
  ]);
  const articulos = [...anexosR, ...sueltos.filter((a) => !anexosR.some((x) => x.titulo === a.titulo))];

  /* Sin artículos se devuelve null, y no un hallazgo vacío. La
     diferencia la nota el usuario: un hallazgo vacío hace que Kairo diga
     "he mirado y no lo he encontrado", y eso aquí sería mentira. Que no
     haya artículo en Wikipedia no quiere decir que no esté en internet;
     quiere decir que no hemos podido mirar en internet. Devolver null
     deja que lo diga tal cual. */
  if (!articulos.length) {
    if (diario) {
      diario.intentos.push({
        modelo: "wikipedia",
        ms: Date.now() - antes,
        resultado: "sin artículos (o Wikipedia no contestó)",
      });
    }
    return null;
  }

  if (diario) {
    diario.intentos.push({
      modelo: "wikipedia",
      ms: Date.now() - antes,
      resultado: `OK · ${articulos.length} artículo(s)`,
    });
  }

  return {
    hechos: comoHechos(articulos),
    fuentes: comoFuentes(articulos),
    busquedas: articulos.map((a) => a.titulo),
    modelo: "wikipedia",
    busco: true,
  };
}

/* EL BUSCADOR DE PAGO, QUE ES EL QUE SABE LO DE AYER.
 *
 * OpenRouter le engancha un buscador al modelo y devuelve, aparte del
 * texto, las páginas que ha leído. Esas páginas son la prueba: si no
 * viene ninguna, no ha buscado, por muy seguro que suene lo que diga. Y
 * entonces no cuela, igual que no cuela en Gemini ni en Claude. Su
 * texto llega al prompt anunciado como "lo que acabas de buscar en
 * internet"; darlo por bueno sin haber buscado sería blanquear un
 * recuerdo viejo y presentarlo como comprobado.
 */
async function buscarEnLaWeb(
  pregunta: string,
  contexto: string,
  hoy: string,
  modoEdad: ModoEdad | null,
  diario?: Diario,
): Promise<Hallazgo | null> {
  if (!hayBuscadorPagado()) {
    if (diario) {
      diario.intentos.push({
        modelo: "buscador web",
        ms: 0,
        resultado: "no configurado (o apagado con KAIRO_SIN_BUSCADOR_PAGADO)",
      });
    }
    return null;
  }

  /* Lo mismo que con Claude: a los menores les contesta la cadena de
     Gemini porque es la única que acepta un filtro de contenido por
     petición, y meter aquí otro modelo sería vaciar esa decisión sin
     que nadie la revise. */
  if (modoEdad === "nino" || modoEdad === null) return null;

  const modelo = modeloDeBusqueda();
  const empezo = Date.now();

  try {
    const salida = await preguntarConBuscador(
      SISTEMA,
      `Hoy es ${hoy}.\n` +
        (contexto ? `De qué venían hablando: ${contexto}\n` : "") +
        `\nBusca en internet y dime qué encuentras sobre esto:\n${pregunta.slice(0, 1500)}` +
        `\n\nNo contestes de memoria. Busca primero, aunque creas que ya lo sabes.`,
    );

    if (!salida) return null;

    if (!salida.fuentes.length) {
      if (diario) {
        diario.intentos.push({
          modelo,
          ms: Date.now() - empezo,
          resultado: "NO buscó: contestó de memoria (se descarta)",
        });
      }
      return { hechos: "", fuentes: [], busquedas: [], modelo, busco: false };
    }

    if (diario) {
      diario.intentos.push({
        modelo,
        ms: Date.now() - empezo,
        resultado: `OK · ${salida.fuentes.length} fuentes · ${salida.texto.length} caracteres`,
      });
    }

    return {
      hechos:
        !salida.texto || /^NADA ENCONTRADO/i.test(salida.texto)
          ? ""
          : salida.texto.slice(0, 6000),
      fuentes: salida.fuentes,
      /* Aquí no se sabe qué escribió en el buscador —OpenRouter no lo
         devuelve—, así que se enseñan los sitios leídos y ya. Inventar
         una consulta para rellenar el hueco sería enseñar algo que no
         ha pasado. */
      busquedas: [],
      modelo,
      busco: true,
    };
  } catch (e) {
    if (diario) {
      diario.intentos.push({
        modelo,
        ms: Date.now() - empezo,
        resultado: `ERROR · ${limpiarFallo(e)}`,
      });
    }
    return null;
  }
}

/* EL BUSCADOR DE REPUESTO.
 *
 * Claude busca de otra forma: en Gemini se hace una llamada y se le mira
 * el rastro para saber si buscó de verdad; aquí la búsqueda es una
 * herramienta del servidor de Anthropic, así que el rastro viene en la
 * propia respuesta, en bloques aparte. Si no hay ni un bloque de
 * resultados, no ha buscado, y se trata igual que allí: no cuela.
 */
async function buscarConClaude(
  pregunta: string,
  contexto: string,
  hoy: string,
  modoEdad: ModoEdad | null,
  diario?: Diario,
): Promise<Hallazgo | null> {
  const clave = process.env.ANTHROPIC_API_KEY?.trim();
  if (!clave) return null;

  /* A los menores no se les cambia de casa por la puerta de atrás: la
     cadena de Gemini se eligió para ellos porque es la única que acepta
     un filtro de contenido por petición (ver config.ts), y saltárselo
     aquí sería vaciar esa decisión sin que nadie la revise. */
  if (modoEdad === "nino" || modoEdad === null) return null;

  const modelo = "claude-sonnet-5-5";
  const empezo = Date.now();

  try {
    const cliente = new Anthropic({ apiKey: clave });

    const respuesta = await cliente.messages.create({
      model: modelo,
      max_tokens: 2000,
      system: SISTEMA,
      // Bajo a propósito: esto recoge datos, no razona sobre ellos.
      output_config: { effort: "low" },
      messages: [
        {
          role: "user",
          content:
            `Hoy es ${hoy}.\n` +
            (contexto ? `De qué venían hablando: ${contexto}\n` : "") +
            `\nBusca en internet y dime qué encuentras sobre esto:\n${pregunta.slice(0, 1500)}` +
            `\n\nNo contestes de memoria. Busca primero, aunque creas que ya lo sabes.`,
        },
      ],
      /* `max_uses` es el freno de mano: cada búsqueda se factura, y una
         pregunta abierta puede irse a diez sin darse cuenta. */
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 3 }],
    } as never);

    const { texto, fuentes, busquedas } = leerLoDeClaude(respuesta);

    if (!busquedas.length && !fuentes.length) {
      if (diario) {
        diario.intentos.push({
          modelo,
          ms: Date.now() - empezo,
          resultado: "NO buscó: contestó de memoria (se descarta)",
        });
      }
      return { hechos: "", fuentes: [], busquedas: [], modelo, busco: false };
    }

    if (diario) {
      diario.intentos.push({
        modelo,
        ms: Date.now() - empezo,
        resultado: `OK · ${fuentes.length} fuentes · ${texto.length} caracteres`,
      });
    }

    return {
      hechos:
        !texto || /^NADA ENCONTRADO/i.test(texto) ? "" : texto.slice(0, 6000),
      fuentes,
      busquedas,
      modelo,
      busco: true,
    };
  } catch (e) {
    if (diario) {
      diario.intentos.push({
        modelo,
        ms: Date.now() - empezo,
        resultado: `ERROR · ${limpiarFallo(e)}`,
      });
    }
    return null;
  }
}

/** Lo que viene en la respuesta de Claude, ordenado.
 *
 *  Tres tipos de bloque interesan: el texto (los datos), el resultado de
 *  cada búsqueda (las páginas) y la llamada a la herramienta (lo que
 *  escribió en el buscador). El resto se ignora. */
function leerLoDeClaude(respuesta: unknown): {
  texto: string;
  fuentes: Fuente[];
  busquedas: string[];
} {
  const bloques = (respuesta as { content?: unknown[] })?.content ?? [];
  let texto = "";
  const fuentes: Fuente[] = [];
  const busquedas: string[] = [];
  const vistas = new Set<string>();

  const meter = (b: unknown) => {
    const bloque = b as {
      type?: string;
      text?: string;
      name?: string;
      input?: { query?: string };
      content?: unknown;
    };

    if (bloque.type === "text" && bloque.text) texto += bloque.text;

    if (bloque.type === "server_tool_use" && bloque.name === "web_search") {
      const q = bloque.input?.query;
      if (q && !busquedas.includes(q)) busquedas.push(q);
    }

    if (bloque.type === "web_search_tool_result") {
      /* Cuando la búsqueda falla, `content` es UN objeto de error en vez
         de una lista. Recorrer un objeto como si fuera lista no da error:
         da cero fuentes en silencio, que es peor. */
      const lista = Array.isArray(bloque.content) ? bloque.content : [];
      for (const r of lista) {
        const res = r as { type?: string; url?: string; title?: string };
        if (res.type !== "web_search_result" || !res.url || vistas.has(res.url))
          continue;
        vistas.add(res.url);

        let dominio = "";
        try {
          dominio = new URL(res.url).hostname.replace(/^www\./, "");
        } catch {
          dominio = "";
        }

        fuentes.push({
          titulo: (res.title || dominio || res.url).slice(0, 160),
          url: res.url,
          dominio,
          tipo: "web",
        });
      }
    }

    /* Con el filtrado dinámico, las búsquedas van DENTRO de bloques de
       ejecución de código, así que hay que bajar un piso a buscarlas. */
    if (Array.isArray(bloque.content)) {
      for (const dentro of bloque.content) {
        const d = dentro as { type?: string };
        if (d?.type && d.type !== "web_search_result") meter(dentro);
      }
    }
  };

  for (const b of bloques) meter(b);

  return { texto: texto.trim(), fuentes: fuentes.slice(0, 12), busquedas };
}


/* Lo que se pide hacer con el tema, fuera: "resumen de…", "por capítulos",
   "situación actual de…", "reseña de…". Queda el tema para buscar. */
/* LO QUE SE ESCRIBE EN EL MÓVIL, EN LIMPIO PARA BUSCAR (18-12).
   Buscando "casa d los gemelos" ningún buscador sabe qué es "d", y
   Wikipedia trajo a los Héroes Gemelos del Popol Vuh. Solo palabras
   sueltas que en un chat casi siempre son eso. */
const ABREVIATURAS: [RegExp, string][] = [
  [/(?<![\p{L}\p{N}])d(?=\s+(?:el|la|los|las|un|una|mi|tu|su|\p{Lu}))/giu, "de"],
  [/(?<![\p{L}\p{N}])dl(?![\p{L}\p{N}])/giu, "del"],
  [/(?<![\p{L}\p{N}])(q|k|ke)(?![\p{L}\p{N}])/giu, "qué"],
  [/(?<![\p{L}\p{N}])(xq|pq|xk|porq)(?![\p{L}\p{N}])/giu, "por qué"],
  [/(?<![\p{L}\p{N}])pa(?![\p{L}\p{N}])/giu, "para"],
  [/(?<![\p{L}\p{N}])x(?=\s+(?:el|la|los|las|un|una|qu[eé]|que|ejemplo|favor))/giu, "por"],
  [/(?<![\p{L}\p{N}])(tb|tmb|tbn)(?![\p{L}\p{N}])/giu, "también"],
  [/(?<![\p{L}\p{N}])cn(?![\p{L}\p{N}])/giu, "con"],
  [/(?<![\p{L}\p{N}])qn(?![\p{L}\p{N}])/giu, "quién"],
  [/(?<![\p{L}\p{N}])(cndo|cuando)(?![\p{L}\p{N}])/giu, "cuándo"],
  [/(?<![\p{L}\p{N}])(cnto|cnt)(?![\p{L}\p{N}])/giu, "cuánto"],
  [/(?<![\p{L}\p{N}])cntos(?![\p{L}\p{N}])/giu, "cuántos"],
  [/(?<![\p{L}\p{N}])gnte(?![\p{L}\p{N}])/giu, "gente"],
];
export function normalizarParaBuscar(texto: string): string {
  let t = texto;
  for (const [re, por] of ABREVIATURAS) t = t.replace(re, por);
  return t;
}

export function temaDe(pregunta: string): string {
  let t = ` ${pregunta.toLowerCase().replace(/[¿?¡!.,;:"«»]/g, " ")} `;
  const FUERA = [
    /\b(hazme|dame|haz|quiero|necesito|me haces|me das|puedes hacer(me)?)\b/g,
    /\b(un |el |la |las |los )?(resumen|res[uú]meme|sinopsis|argumento|rese[nñ]as?|cr[ií]ticas?|an[aá]lisis|opini[oó]n(es)?|explicaci[oó]n)( corto| breve| completo| detallado)?( de| del| sobre)?\b/g,
    /\b(por|cap[ií]tulo a) (cap[ií]tulos?|actos?|tratados?|partes|episodios|temporadas)\b/g,
    /\b(cu[aá]l es |c[oó]mo est[aá] )?(la )?(situaci[oó]n|estado) actual (de|del)\b/g,
    /\b(qu[eé] (ha pasado|pasa|le pasa|le ha pasado) con|qu[eé] es de|[uú]ltimas noticias (de|sobre)|qu[eé] hace ahora)\b/g,
    /\b(para (un |el )?examen|para clase|para estudiar|sin spoilers?|con spoilers?)\b/g,
    /* (18-12) "curiosidades de…", "datos curiosos de…", "cosas que no sabías de…". */
    /\b(curiosidades|datos curiosos|cosas (curiosas |que no sab[ií]as )?)( de| del| sobre)?\b/g,
    /\b(dime|cu[eé]ntame|h[aá]blame)( algo)?( de| del| sobre)?\b/g,
  ];
  /* "quién ganó las elecciones…" → "las elecciones… ganador": los
     titulares dicen "gana", "vence", "resultados", casi nunca "quién ganó". */
  const QUIEN_GANO = /(?<!\p{L})qui[eé]n (gan[oó]|ha ganado|se llev[oó]|venci[oó])(?!\p{L})/gu;
  if (new RegExp(QUIEN_GANO.source, "u").test(t)) t = t.replace(QUIEN_GANO, " ") + " ganador ";
  for (const re of FUERA) t = t.replace(re, " ");
  t = t.replace(/^\s*(de|del|sobre)\s+/, " ").replace(/\s+/g, " ").trim();
  return t.split(" ").length >= 1 && t.length >= 3 ? t : "";
}
