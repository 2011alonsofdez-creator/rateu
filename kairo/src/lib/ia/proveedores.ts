import { GoogleGenAI, type ToolListUnion } from "@google/genai";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { ajustesSeguridad } from "./seguridad";
import { recolectorDeFuentes } from "./grounding";
import type { ModoEdad } from "@/lib/planes";
import { esImagen, type Adjunto, type Fuente } from "@/lib/tipos";
import { claveDeGemini } from "./claves";

/* Los tres cerebros, detrás de una sola puerta.
 *
 * Cada proveedor tiene su SDK, su forma de pedir las cosas y su forma de
 * devolver el texto trozo a trozo. Aquí se les pone el mismo enchufe:
 * todos reciben una `Peticion` y todos devuelven trozos de texto. El
 * resto de Kairo no sabe con quién está hablando, y por eso puede
 * cambiar de uno a otro sin enterarse.
 */

export type Proveedor = "gemini" | "claude" | "gpt" | "extra";
export type Esfuerzo = "bajo" | "medio" | "alto" | "maximo";

/* Lo que sale de un motor. Casi siempre es texto, pero cuando el modelo
   ha buscado en internet sale además de dónde lo ha sacado. Van por el
   mismo tubo, y con dos formas distintas para que sea imposible
   confundir una fuente con un trozo de respuesta. */
export type Trozo = { texto: string } | { fuentes: Fuente[]; busquedas: string[] };

export type Peticion = {
  /** Identificador completo, con proveedor delante: "claude:claude-opus-5". */
  id: string;
  /** Cuánto se espera a la primera palabra antes de darlo por fallido (ms). */
  plazoInicio?: number;
  sistema: string;
  mensajes: { rol: "user" | "kairo"; texto: string; adjuntos?: Adjunto[] }[];
  maxSalida: number;
  esfuerzo: Esfuerzo;
  /** Solo lo usa Gemini, que es el único con filtro de contenido por petición. */
  modoEdad: ModoEdad | null;
  /** Presupuesto de razonamiento de Gemini. -1 = que decida él. */
  pensar: number;
  /** Cuánto se le deja improvisar, de 0 a 1. SOLO GEMINI.
   *
   *  No es un descuido que no llegue a los demás: en los modelos nuevos
   *  de Anthropic —Sonnet 5.5, Opus 5.5 y los de su familia— mandar
   *  `temperature` devuelve un 400 y tumba la petición entera. Ahí lo
   *  que regula el esfuerzo es `effort`, que ya se manda.
   *
   *  Sin esto, Gemini contesta con su temperatura de fábrica, que es la
   *  alta: la de "sé creativo". Para una respuesta con datos delante,
   *  creatividad es exactamente lo que sobra. */
  temperatura?: number;
};

/** Separa "claude:claude-opus-5" en sus dos mitades. Sin prefijo, Gemini,
 *  que es de donde venimos y así las variables de entorno viejas siguen
 *  valiendo. */
export function partir(id: string): { proveedor: Proveedor; modelo: string } {
  const corte = id.indexOf(":");
  if (corte === -1) return { proveedor: "gemini", modelo: id };

  const cabeza = id.slice(0, corte);
  const proveedor: Proveedor =
    cabeza === "claude" || cabeza === "gpt" || cabeza === "extra" ? cabeza : "gemini";

  return { proveedor, modelo: id.slice(corte + 1) };
}

/* LAS CLAVES, SIN LO QUE SOBRA ALREDEDOR.
 *
 * El `.trim()` no es adorno. Una clave se pega en una caja de texto, y
 * de ahí salen con un espacio delante más veces de las que parece. El
 * salto de línea lo quita el SDK por su cuenta; el espacio NO, y lo que
 * viaja entonces es "Bearer  sk-..." con dos espacios: el servidor no
 * encuentra la credencial y contesta que falta la cabecera de
 * autenticación. Que es lo que dice, y no se parece en nada a "te
 * sobra un espacio".
 *
 * Además `proveedorActivo` ya comparaba con la versión recortada, así
 * que sin esto una clave con un espacio contaba como puesta y luego
 * fallaba en cada llamada. */
const CLAVES: Record<Proveedor, () => string | undefined> = {
  // La primera de las que haya: ver claves.ts.
  gemini: () => claveDeGemini(),
  claude: () => process.env.ANTHROPIC_API_KEY?.trim(),
  gpt: () => process.env.OPENAI_API_KEY?.trim(),
  extra: () => process.env.KAIRO_EXTRA_KEY?.trim(),
};

/** La clave del proveedor de repuesto, para poder probarla desde fuera. */
export const claveExtra = (): string => CLAVES.extra() ?? "";

/* LA DIRECCIÓN DEL PROVEEDOR DE REPUESTO, PUESTA DERECHA.
 *
 * Esta casilla la rellena alguien copiando de una web, y hay tres
 * formas de equivocarse que acaban todas en el mismo sitio: una llamada
 * a una dirección que no existe y un error que no se parece en nada a
 * "te has dejado un trozo". Ya nos costó una tarde con la dirección de
 * Kairo en el reloj, así que aquí se arregla antes de usarla:
 *
 *   · sin https:// delante
 *   · con una barra (o tres) al final, que deja // en medio
 *   · y la de OpenRouter sin el /api/v1, que es el error de siempre:
 *     la web se anuncia como "openrouter.ai" y la API vive más abajo.
 *
 * Lo que no se toca es el resto: cualquier otro proveedor que hable
 * como OpenAI tiene su propio camino y no nos toca adivinarlo. */
export function EXTRA_URL(): string {
  let url = (process.env.KAIRO_EXTRA_URL ?? "").trim();
  if (!url) return "";

  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  url = url.replace(/\/+$/, "");

  /* Solo para OpenRouter, y solo si falta. Si alguien escribió otra cosa
     a propósito —una pasarela suya, por ejemplo— se respeta. */
  if (/^https:\/\/openrouter\.ai$/i.test(url)) url = `${url}/api/v1`;

  return url;
}

/** ¿La dirección de repuesto apunta a OpenRouter? */
export const esOpenRouter = (url: string): boolean => /(^|\.)openrouter\.ai$/i.test(hostDe(url));

function hostDe(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

/* LOS GRATIS QUE MEJOR LO HACEN, DELANTE (6-12).
 *
 * Probados con el examen diario: ERNIE 5.5 Flash 11/11 en 4-8 s (el de
 * antes, 10/11 en 7-13 s) y Nemotron 3 Ultra 11/11, más lento pero el
 * que más sabe. Van delante de lo que haya en KAIRO_EXTRA_MODELOS sin
 * tener que tocar Vercel. Con KAIRO_EXTRA_SOLO=1 manda solo la lista de
 * Vercel (por si alguno de estos deja de ser gratis). */
/* 8-12: ERNIE dejó de ser gratis (ya no sale en el catálogo y falla al
   instante). Nemotron 3.5 Super sacó 13/13 en el examen y además VE
   fotos; Lightning es el rápido de reserva; Ultra, el que más sabe pero
   el más lento, va el último para no pasarse del minuto. */
const PREFERIDOS = [
  "nvidia/nemotron-3.5-super-vl:free",
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-31b-it:free",
  // 11/13 en el examen (8-12) y ve fotos y vídeo: buen repuesto.
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
];

/* LOS DE PAGO, DELANTE DE LOS GRATIS (15-12).
 *
 * Con saldo en OpenRouter. Examen del 15-12 (14 preguntas, mismo prompt y
 * búsqueda que el chat): Qwen 3.8 Flash 14/14 en 2-9 s; Claude Haiku 5.5
 * 13/14 y VE fotos. Cuestan ~0,1 céntimos por respuesta: 10 $ dan para
 * unas 8.000. Descartados: GPT-6 Luna (se inventó la ordenanza) y
 * DeepSeek V4.1 Flash (dijo algo falso de las elecciones).
 * Se apagan con KAIRO_EXTRA_SIN_PAGO=1 en Vercel, sin tocar código.
 * Nunca van a la demo pública ni al modo niño (ver probar y cadenaDe). */
const DE_PAGO = ["qwen/qwen3.8-flash", "anthropic/claude-haiku-5.5"];

/** Los modelos del proveedor de repuesto: los de pago, los gratis buenos y luego los tuyos. */
export function modelosExtra(): string[] {
  const tuyos = (process.env.KAIRO_EXTRA_MODELOS ?? "")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);
  if (!tuyos.length) return [];
  const pago = process.env.KAIRO_EXTRA_SIN_PAGO === "1" ? [] : DE_PAGO;
  const todos = [...new Set([...pago, ...(process.env.KAIRO_EXTRA_SOLO === "1" ? tuyos : [...PREFERIDOS, ...tuyos])])];
  return todos.filter((m) => pagoPermitido(`extra:${m}`)).map((m) => `extra:${m}`);
}

/* TOPE DE GASTO (16-12). Por OpenRouter solo se usan los gratis (":free")
   y los de pago BARATOS de DE_PAGO (~0,1 céntimos por respuesta). Uno
   caro puesto en Vercel (Claude Sonnet, Opus, GPT grande…) se ignora:
   con Forja contestaba Claude Sonnet, unas 20 veces más caro. Para
   permitir otros a propósito: KAIRO_EXTRA_CAROS=modelo1,modelo2 en Vercel. */
export function pagoPermitido(id: string): boolean {
  const { proveedor, modelo } = partir(id);
  if (proveedor !== "extra" || modelo.endsWith(":free")) return true;
  if (DE_PAGO.includes(modelo)) return true;
  const caros = (process.env.KAIRO_EXTRA_CAROS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  return caros.includes(modelo);
}

/** Un proveedor sin clave puesta no existe: se cae de la cadena y ya está.
 *  Kairo sigue funcionando con los que sí tengas. */
export function proveedorActivo(p: Proveedor): boolean {
  if (p === "extra") {
    return Boolean(CLAVES.extra()?.trim()) && Boolean(EXTRA_URL()) && modelosExtra().length > 0;
  }
  return Boolean(CLAVES[p]()?.trim());
}

/* ¿Este modelo sabe mirar una imagen o un PDF?
 *
 * Los tres grandes, sí. El de repuesto es cualquier cosa que hable como
 * OpenAI —puede ser un modelo de texto y nada más—, y mandarle una foto
 * es un error raro en vez de una respuesta. Cuando hay archivos, se cae
 * de la cadena: mejor menos suplentes que un fallo incomprensible. */
/* Los de repuesto que VEN (8-12): los "-vl" (vision-language), los
   "omni" y Gemma 4 leen imágenes; los PDF se los pasa OpenRouter ya
   convertidos en texto (ver deExtra). Antes ningún repuesto aceptaba
   archivos, y con Gemini sin cuota Paperwork no podía leer ni una foto. */
// (15-12) Y los de pago de las grandes casas: Claude, GPT-5/6 y Gemini ven fotos.
const VEN = /(-vl\b|-vl:|vision|omni|gemma-4|^anthropic\/claude|^openai\/gpt-[5-9]|^google\/gemini)/i;

export function aceptaArchivos(id: string): boolean {
  const { proveedor, modelo } = partir(id);
  return proveedor !== "extra" || VEN.test(modelo);
}

export function proveedoresActivos(): Proveedor[] {
  return (["gemini", "claude", "gpt", "extra"] as const).filter(proveedorActivo);
}

/* Claude exige que los mensajes se alternen y que el primero sea del
   usuario. Si una respuesta falló, en el historial pueden quedar dos
   mensajes seguidos del usuario, y eso es un error 400 en la cara.
   Se arregla aquí, para todos, y no en el motor de Claude: un historial
   bien formado no le viene mal a ninguno. */
/** Lo que se le dice al modelo cuando le pasas una foto sin escribir nada. */
export const SOLO_ARCHIVO =
  "Te paso esto (mira la imagen o el archivo). Dime qué es o qué pone y lo importante de ello. Contesta sobre ESTO, no sobre lo que hablábamos antes, salvo que tenga que ver.";

export function normalizar(mensajes: Peticion["mensajes"]) {
  /* Un mensaje con solo una foto (sin texto) NO se tira: antes se
     filtraba por texto vacío y la captura desaparecía, así que el
     modelo volvía a contestar la pregunta anterior (9-12, el nogal). */
  const limpios = mensajes
    .filter((m) => m.texto.trim() || m.adjuntos?.length)
    .map((m) => (m.texto.trim() ? m : { ...m, texto: SOLO_ARCHIVO }));
  const salida: Peticion["mensajes"] = [];

  for (const m of limpios) {
    // Nada de empezar con Kairo hablando solo.
    if (!salida.length && m.rol === "kairo") continue;

    const ultimo = salida[salida.length - 1];
    if (ultimo?.rol === m.rol) {
      ultimo.texto += `\n\n${m.texto}`;
      // Y los archivos de los dos, o el segundo perdería el suyo.
      if (m.adjuntos?.length) ultimo.adjuntos = [...(ultimo.adjuntos ?? []), ...m.adjuntos];
    } else {
      salida.push({ ...m });
    }
  }

  return salida;
}

// ---------------------------------------------------------------
// Gemini
// ---------------------------------------------------------------
/* Las herramientas, de más a menos.
 *
 * Esto es lo que hace que Kairo pueda contestar a "¿dónde está la
 * biblioteca?" o "¿cuánto cuesta el abono?" con un dato de verdad en vez
 * de con lo que recuerde de su entrenamiento:
 *
 *   googleSearch → busca en Google y trae las páginas que leyó
 *   urlContext   → si le pegas un enlace, lo abre y lo lee
 *   googleMaps   → sitios reales: dirección, horario, teléfono
 *
 * El modelo decide cuándo usarlas; no se le fuerza. Y van en escalera
 * porque no todos los modelos ni todas las cuentas aceptan las tres: si
 * una sobra, la petición rebota con un 400 y lo único razonable es
 * volver a intentarlo con menos en vez de dar la respuesta por perdida.
 * El peldaño que funcionó se recuerda, así que ese rebote pasa una vez
 * por modelo y no en cada mensaje. */
const ESCALERA: ToolListUnion[] = [
  [{ googleSearch: {} }, { urlContext: {} }, { googleMaps: {} }],
  [{ googleSearch: {} }, { urlContext: {} }],
  [{ googleSearch: {} }],
  [],
];

/** El último peldaño: sin herramientas. Es el que siempre funciona. */
const SIN_HERRAMIENTAS = ESCALERA.length - 1;

/* Modelo → primer peldaño que se sabe que traga, y hasta cuándo nos lo
   creemos.
 *
 * Lo de la caducidad no es un adorno: un 400 de un mal día dejaba a ese
 * modelo SIN BUSCADOR para siempre (hasta reiniciar el servidor), y
 * como el prompt le dice entonces que no tiene internet, el resultado
 * era Kairo contestando de memoria durante horas sin que nadie supiera
 * por qué. Ahora se vuelve a probar cada cuarto de hora: si la
 * herramienta no estaba de verdad, cuesta una llamada fallida cada
 * quince minutos; si fue cosa de un momento, se arregla solo. */
const CADUCA_MS = 15 * 60_000;

const peldano = new Map<string, { desde: number; hasta: number }>();

function peldanoDe(modelo: string): number {
  const apunte = peldano.get(modelo);
  if (!apunte) return 0;
  if (apunte.hasta < Date.now()) {
    peldano.delete(modelo);
    return 0;
  }
  return apunte.desde;
}

function apuntarPeldano(modelo: string, desde: number) {
  /* Que funcione se recuerda mucho más tiempo que que falle: si este
     modelo acepta las tres herramientas, no hay por qué volver a
     dudarlo cada cuarto de hora. */
  const rato = desde === 0 ? 12 * 60 * 60_000 : CADUCA_MS;
  peldano.set(modelo, { desde, hasta: Date.now() + rato });
}

/** Apagar la búsqueda entera sin tocar código, por si algún día hace falta. */
const busquedaApagada = () => /^(1|true|si|sí)$/i.test(process.env.KAIRO_SIN_BUSQUEDA?.trim() ?? "");

/** ¿Este modelo va a poder buscar? Lo pregunta el prompt: prometerle al
 *  modelo un buscador que no tiene es peor que no prometerle nada. */
export function puedeBuscar(id: string): boolean {
  const { proveedor, modelo } = partir(id);
  if (proveedor !== "gemini" || busquedaApagada()) return false;
  return peldanoDe(modelo) < SIN_HERRAMIENTAS;
}

/* Un 400 o un 403 con herramientas puestas casi siempre significa "esta
   no la tengo": modelo antiguo, cuenta sin Maps, combinación no
   permitida. Un 429 o un 503 no tienen nada que ver con las
   herramientas, y ahí no se baja ningún peldaño: se deja subir el error
   para que la cadena pruebe con otro modelo. */
function puedeSerLaHerramienta(fallo: unknown): boolean {
  const estado = (fallo as { status?: number } | null)?.status;
  if (typeof estado === "number") return estado === 400 || estado === 403 || estado === 404;

  const mensaje = fallo instanceof Error ? fallo.message : String(fallo);
  return /\b(400|403|404)\b|not supported|unsupported|invalid argument|permission denied/i.test(
    mensaje,
  );
}

async function* deGemini(pet: Peticion, modelo: string): AsyncGenerator<Trozo> {
  const ia = new GoogleGenAI({ apiKey: CLAVES.gemini()! });

  const contents = normalizar(pet.mensajes).map((m) => ({
    role: m.rol === "kairo" ? "model" : "user",
    /* El archivo va DELANTE de la pregunta a propósito: el modelo lee
       en orden, y "mira esto y dime qué es" se entiende mejor después
       de haber visto el esto. */
    parts: [
      ...(m.adjuntos ?? []).map((a) => ({
        inlineData: { mimeType: a.tipo, data: a.datos },
      })),
      { text: m.texto },
    ],
  }));

  const desde = busquedaApagada() ? SIN_HERRAMIENTAS : peldanoDe(modelo);

  for (let i = desde; i <= SIN_HERRAMIENTAS; i++) {
    const herramientas = ESCALERA[i];
    const fuentes = recolectorDeFuentes();
    let empezado = false;

    try {
      const respuesta = await ia.models.generateContentStream({
        model: modelo,
        contents,
        config: {
          systemInstruction: pet.sistema,
          safetySettings: ajustesSeguridad(pet.modoEdad),
          thinkingConfig: { thinkingBudget: pet.pensar },
          ...(pet.temperatura === undefined ? {} : { temperature: pet.temperatura }),
          // Los Flash no aceptan techos enormes; los de Forja y MEGA se quedan aquí.
          maxOutputTokens: Math.min(pet.maxSalida, 8192),
          ...(herramientas.length ? { tools: herramientas } : {}),
        },
      });

      /* El primer trozo se pide dentro del `try` a propósito: según el
         fallo, el error salta al hacer la petición o al leer la primera
         respuesta, y bajar un peldaño solo vale si todavía no ha salido
         ni una letra. */
      const lector = respuesta[Symbol.asyncIterator]();
      const primero = await lector.next();
      empezado = true;
      apuntarPeldano(modelo, i);

      let actual = primero;
      while (!actual.done) {
        const trozo = actual.value;
        fuentes.anadir(trozo.candidates?.[0]?.groundingMetadata);
        if (trozo.text) yield { texto: trozo.text };
        actual = await lector.next();
      }

      /* Las fuentes, al final y de una vez. Llegan repartidas y
         repetidas entre los trozos, así que soltarlas a mitad sería
         enseñar media lista y luego cambiarla. */
      if (fuentes.hayAlgo) {
        yield { fuentes: fuentes.fuentes, busquedas: fuentes.busquedas };
      }
      return;
    } catch (fallo) {
      // Ya había salido texto: reintentar duplicaría la respuesta.
      if (empezado || i === SIN_HERRAMIENTAS || !puedeSerLaHerramienta(fallo)) throw fallo;
      // Este modelo no quiere estas herramientas. Se apunta y se baja.
      console.warn(`[kairo] ${modelo} rechaza el peldaño ${i} de herramientas; se prueba con menos`);
      apuntarPeldano(modelo, i + 1);
    }
  }
}

// ---------------------------------------------------------------
// Claude
// ---------------------------------------------------------------
const ESFUERZO_CLAUDE = {
  bajo: "low",
  medio: "medium",
  alto: "high",
  maximo: "max",
} as const;

/* Haiku 4.5 es de la generación anterior: ni acepta `effort` ni entiende
   el pensamiento adaptativo, y mandárselos es un 400.
 
   Ojo con el "-4" del final de la expresión, que no sobra: antes ponía
   `/^claude-haiku/` y eso también casaba con los Haiku nuevos, que SÍ
   los aceptan. No habría roto nada —habría seguido contestando— pero el
   modelo habría trabajado a medio gas sin que nadie se enterara, que es
   la clase de fallo que no se encuentra nunca. */
const ES_HAIKU_VIEJO = /^claude-haiku-4/;

async function* deClaude(pet: Peticion, modelo: string): AsyncGenerator<Trozo> {
  const cliente = new Anthropic({ apiKey: CLAVES.claude()! });

  const extras = ES_HAIKU_VIEJO.test(modelo)
    ? {}
    : {
        thinking: { type: "adaptive" as const },
        output_config: { effort: ESFUERZO_CLAUDE[pet.esfuerzo] },
      };

  const flujo = cliente.messages.stream({
    model: modelo,
    max_tokens: pet.maxSalida,
    system: pet.sistema,
    messages: normalizar(pet.mensajes).map((m) => ({
      role: m.rol === "kairo" ? ("assistant" as const) : ("user" as const),
      content: m.adjuntos?.length
        ? [
            ...m.adjuntos.map((a) =>
              esImagen(a.tipo)
                ? ({
                    type: "image" as const,
                    source: {
                      type: "base64" as const,
                      media_type: a.tipo as "image/png" | "image/jpeg" | "image/webp" | "image/gif",
                      data: a.datos,
                    },
                  })
                : ({
                    type: "document" as const,
                    source: {
                      type: "base64" as const,
                      media_type: "application/pdf" as const,
                      data: a.datos,
                    },
                  }),
            ),
            { type: "text" as const, text: m.texto },
          ]
        : m.texto,
    })),
    ...extras,
  });

  for await (const evento of flujo) {
    if (evento.type === "content_block_delta" && evento.delta.type === "text_delta") {
      yield { texto: evento.delta.text };
    }
  }
}

// ---------------------------------------------------------------
// GPT
// ---------------------------------------------------------------
const ESFUERZO_GPT = { bajo: "low", medio: "low", alto: "high", maximo: "high" } as const;

async function* deGpt(pet: Peticion, modelo: string): AsyncGenerator<Trozo> {
  const cliente = new OpenAI({ apiKey: CLAVES.gpt()! });

  /* El parámetro de razonamiento solo lo entienden los modelos que razonan,
     y a los demás les sienta mal. Se manda únicamente en Forja y MEGA, que
     es justo donde GPT está por lo que sabe razonar. */
  const razona = pet.esfuerzo === "alto" || pet.esfuerzo === "maximo";

  const flujo = await cliente.responses.create({
    model: modelo,
    instructions: pet.sistema,
    input: normalizar(pet.mensajes).map((m) => ({
      role: m.rol === "kairo" ? ("assistant" as const) : ("user" as const),
      content: m.adjuntos?.length
        ? [
            ...m.adjuntos.map((a) =>
              esImagen(a.tipo)
                ? ({
                    type: "input_image" as const,
                    image_url: `data:${a.tipo};base64,${a.datos}`,
                    detail: "auto" as const,
                  })
                : ({
                    type: "input_file" as const,
                    filename: a.nombre,
                    file_data: `data:${a.tipo};base64,${a.datos}`,
                  }),
            ),
            { type: "input_text" as const, text: m.texto },
          ]
        : m.texto,
    })),
    max_output_tokens: pet.maxSalida,
    ...(razona ? { reasoning: { effort: ESFUERZO_GPT[pet.esfuerzo] } } : {}),
    // Que OpenAI no se quede una copia de las conversaciones de tus usuarios.
    store: false,
    stream: true,
  });

  for await (const evento of flujo) {
    if (evento.type === "response.output_text.delta") yield { texto: evento.delta };
  }
}

// ---------------------------------------------------------------
// El de repuesto: cualquiera que hable como OpenAI
// ---------------------------------------------------------------
/* Casi todos los proveedores de IA —incluidos los que tienen capa
   gratuita— copian la interfaz de OpenAI en /chat/completions. Con eso,
   una puerta más y tres variables de entorno bastan para enchufar el que
   sea sin tocar código.
   Aquí se usa /chat/completions y no la API de respuestas de OpenAI a
   propósito: es la que entienden todos, y la otra es solo de OpenAI. */
async function* deExtra(pet: Peticion, modelo: string): AsyncGenerator<Trozo> {
  const base = EXTRA_URL();

  /* OpenRouter mira estas dos cabeceras para saber de qué aplicación
     viene cada llamada. No son obligatorias, pero sin ellas las tuyas
     salen sin nombre en su panel, y ahí es donde se ve qué modelo te
     está gastando la cuota. A cualquier otro proveedor no se le mandan:
     una cabecera que no espera es ruido, y alguno las rechaza. */
  const cabeceras = esOpenRouter(base)
    ? { "HTTP-Referer": "https://kairo.app", "X-Title": "Kairo" }
    : undefined;

  const cliente = new OpenAI({
    apiKey: CLAVES.extra()!,
    baseURL: base,
    ...(cabeceras ? { defaultHeaders: cabeceras } : {}),
  });

  // Techo prudente: de un proveedor desconocido no sabemos cuánto aguanta.
  const techo = Math.min(pet.maxSalida, 8192);

  /* QUE LE QUEDE SITIO PARA ESCRIBIR.
 
     Lo que un modelo PIENSA sale del mismo techo que lo que escribe, y
     eso tiene una forma de fallar que no se parece a un fallo: pidiendo
     un comecocos, DeepSeek se gastó los 8192 tokens enteros pensando
     —noventa segundos, créditos cobrados— y devolvió el texto VACÍO.
     Ni un error, ni una excepción. Kairo lo leía como "no me ha devuelto
     un archivo", que es lo que se ve desde fuera y no lo que pasó.
 
     Así que se le reserva sitio: piensa como mucho un tercio, y los dos
     tercios de abajo son para escribir. Con esto el mismo juego salió en
     34 segundos y funcionando.
 
     `reasoning` es un añadido de OpenRouter —el SDK de OpenAI no lo
     conoce, de ahí que entre por separado— y por eso solo se manda allí:
     a otra pasarela le sobraría un campo que no espera.
     Y el tercio es un TOPE, no una cuota: si quien llama pide pensar
     menos, manda él. Hace falta, porque el tercio solo arregla la mitad
     del problema. Evita que el texto salga vacío, sí, pero dos mil
     fichas de pensamiento siguen siendo medio minuto antes de la
     primera palabra, y eso en el Mega-Prompt —donde cada cerebro tiene
     veintidós segundos— es llegar tarde sin haber fallado nada. */
  const pedido = pet.pensar > 0 ? pet.pensar : Number.POSITIVE_INFINITY;
  const limitarElPensar = esOpenRouter(base)
    ? ({
        reasoning: { max_tokens: Math.min(Math.floor(techo / 3), pedido) },
      } as Record<string, unknown>)
    : {};

  /* Con archivos: las fotos como imagen y los PDF como archivo, que
     OpenRouter convierte en texto gratis con su lector ("pdf-text"). */
  const conPdf = pet.mensajes.some((m) => m.adjuntos?.some((a) => !esImagen(a.tipo)));
  const lectorPdf =
    conPdf && esOpenRouter(base)
      ? ({ plugins: [{ id: "file-parser", pdf: { engine: "pdf-text" } }] } as Record<string, unknown>)
      : {};

  const flujo = await cliente.chat.completions.create({
    model: modelo,
    messages: [
      { role: "system" as const, content: pet.sistema },
      ...normalizar(pet.mensajes).map((m) => ({
        role: m.rol === "kairo" ? ("assistant" as const) : ("user" as const),
        content:
          m.rol !== "kairo" && m.adjuntos?.length
            ? ([
                ...m.adjuntos.map((a) =>
                  esImagen(a.tipo)
                    ? { type: "image_url", image_url: { url: `data:${a.tipo};base64,${a.datos}` } }
                    : { type: "file", file: { filename: a.nombre, file_data: `data:${a.tipo};base64,${a.datos}` } },
                ),
                { type: "text", text: m.texto },
              ] as unknown as string)
            : m.texto,
      })),
    ] as Parameters<typeof cliente.chat.completions.create>[0]["messages"],
    max_tokens: techo,
    stream: true,
    ...limitarElPensar,
    ...lectorPdf,
  });

  for await (const parte of flujo) {
    const texto = parte.choices?.[0]?.delta?.content;
    if (texto) yield { texto };
  }
}

// ---------------------------------------------------------------
// La puerta
// ---------------------------------------------------------------
export type Arranque = {
  /** El primer trozo, si lo hubo. Vacío = el modelo no dijo nada. */
  primero?: Trozo;
  resto: AsyncIterator<Trozo, unknown>;
};

/* Arranca la respuesta y espera al primer trozo.
 *
 * Esperar al primero es lo que hace posible cambiar de modelo: si algo va
 * a fallar —clave mala, modelo retirado, proveedor saturado— falla aquí,
 * antes de que el usuario haya visto una sola letra, y se puede probar
 * con el siguiente. Una vez empieza a salir texto ya no hay vuelta atrás:
 * reintentar duplicaría la respuesta. */
export async function arrancar(pet: Peticion): Promise<Arranque> {
  const { proveedor, modelo } = partir(pet.id);

  const generador =
    proveedor === "claude"
      ? deClaude(pet, modelo)
      : proveedor === "gpt"
        ? deGpt(pet, modelo)
        : proveedor === "extra"
          ? deExtra(pet, modelo)
          : deGemini(pet, modelo);

  const resto = generador[Symbol.asyncIterator]();
  /* UN MODELO QUE NO EMPIEZA ES UN FALLO (8-12). Los gratis a veces
     aceptan la pregunta y se quedan callados; sin plazo, quien llama
     esperaba hasta que el servidor cortaba. Con esto falla a los 25 s
     (o lo que pida quien llama) y se pasa al siguiente. */
  const plazo = pet.plazoInicio ?? 25_000;
  let reloj: ReturnType<typeof setTimeout> | undefined;
  const primero = await Promise.race([
    resto.next(),
    new Promise<never>((_, mal) => {
      reloj = setTimeout(() => mal(new Error(`${pet.id} no ha empezado a contestar en ${Math.round(plazo / 1000)} s (timeout)`)), plazo);
    }),
  ]).finally(() => clearTimeout(reloj));

  return { primero: primero.done ? undefined : primero.value, resto };
}
