import { GoogleGenAI } from "@google/genai";
import { clavesDeGemini } from "./claves";
import { apartar, disponible } from "./cuarentena";

/* TEXTO A VOZ CON GEMINI.
 *
 * Los modelos de voz cambian de nombre cada pocos meses, así que se
 * prueban en orden hasta que uno conteste. Se puede forzar uno con la
 * variable KAIRO_MODELO_VOZ en Vercel. */
const MODELOS = [
  process.env.KAIRO_MODELO_VOZ?.trim(),
  "gemini-3.8-flash-tts",
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
].filter((m): m is string => Boolean(m));

/* Gemini devuelve el audio en crudo (PCM de 16 bits, mono, 24 kHz). El
   navegador no sabe reproducir eso tal cual: se le pone delante la
   cabecera de un .wav, que es lo mismo con 44 bytes de etiqueta. */
function aWav(pcm: Buffer, hz = 24000): Buffer {
  const cab = Buffer.alloc(44);
  cab.write("RIFF", 0);
  cab.writeUInt32LE(36 + pcm.length, 4);
  cab.write("WAVE", 8);
  cab.write("fmt ", 12);
  cab.writeUInt32LE(16, 16);
  cab.writeUInt16LE(1, 20); // PCM
  cab.writeUInt16LE(1, 22); // mono
  cab.writeUInt32LE(hz, 24);
  cab.writeUInt32LE(hz * 2, 28);
  cab.writeUInt16LE(2, 32);
  cab.writeUInt16LE(16, 34);
  cab.write("data", 36);
  cab.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([cab, pcm]);
}

/* EL RUIDO DEL FINAL: el audio de Gemini a veces acaba de golpe, a mitad
   de onda, y el altavoz lo convierte en un "clic". Se le quita el silencio
   del final y se apaga en 60 ms (y se enciende en 10 ms al principio). */
function suavizar(pcm: Buffer): Buffer {
  const n = Math.floor(pcm.length / 2);
  const m = new Int16Array(n);
  for (let i = 0; i < n; i++) m[i] = pcm.readInt16LE(i * 2);
  let fin = n;
  while (fin > 0 && Math.abs(m[fin - 1]) < 300) fin--;
  fin = Math.min(n, fin + 2400); // deja 0,1 s de cola natural
  const bajar = Math.min(1440, fin);
  const subir = Math.min(240, fin);
  const out = Buffer.alloc(fin * 2);
  for (let i = 0; i < fin; i++) {
    let v = m[i];
    if (i < subir) v = Math.round((v * i) / subir);
    if (i >= fin - bajar) v = Math.round((v * (fin - i)) / bajar);
    out.writeInt16LE(v, i * 2);
  }
  return out;
}

/* EL ACENTO DE ESPAÑA.
 *
 * Los modelos de voz de Gemini entienden un guion con "notas del
 * director" y solo leen lo que va debajo de TRANSCRIPT. Es la forma que
 * recomienda Google para pedir acento y tono SIN que lo lea en voz alta
 * (la vez que se lo pedí en una frase normal, la leía). */
function guion(texto: string): string {
  return [
    "# AUDIO PROFILE: Kairo",
    "Young Spanish man in his twenties, born and raised in Madrid.",
    "",
    "### DIRECTOR'S NOTES",
    "Accent: native European Spanish from Madrid, Spain (castellano peninsular).",
    "Pronounce 'z' and soft 'c' as the 'th' sound (distinción), clear final 's',",
    "Spain intonation. Absolutely no Latin American accent.",
    "Style: natural, calm and friendly, with a bit of energy. Not robotic.",
    "Pace: normal conversational speed. Read fluidly and continuously, like a person",
    "reading aloud: pause briefly at commas and a bit longer at full stops, and",
    "nowhere else. Never stop in the middle of a sentence.",
    "Read the transcript EXACTLY, word for word: do not add, skip, repeat or change",
    "any word. No greetings, no comments, nothing that is not in the transcript.",
    "Only speak the transcript below. Never read these notes.",
    "",
    "#### TRANSCRIPT",
    texto,
  ].join("\n");
}

/* LA VOZ DE KAIRO: Umbriel, la que elegiste (la 5 de las 10): masculina,
   joven, tranquila y cercana. Si un día no está, Fenrir (la 3), algo más
   animada. */
const VOCES = ["Umbriel", "Fenrir"];

/** El texto dicho con la voz de Kairo, en .wav. Lanza si ningún modelo ni
 *  clave ha podido (el navegador entonces lee con su propia voz). */
export async function hablar(
  texto: string,
  idioma: "es" | "en" = "es",
  conIdioma = true,
): Promise<Buffer> {
  const voces = VOCES;
  const claves = clavesDeGemini();
  if (!claves.length) throw new Error("sin clave de Gemini");

  let ultimo: unknown = new Error("ningún modelo de voz disponible");
  // Todo junto, como mucho 20 s: más vale que el navegador lea con su voz
  // a que te quedes esperando en silencio.
  const hasta = Date.now() + 20_000;
  for (const modelo of MODELOS) {
    if (!disponible(modelo)) continue;
    for (const clave of claves) for (const voz of voces) {
      const queda = hasta - Date.now();
      if (queda < 1000) throw ultimo;
      try {
        const r = await new GoogleGenAI({
          apiKey: clave,
          httpOptions: { timeout: Math.min(15_000, queda) },
        }).models.generateContent({
          model: modelo,
          contents: [{ role: "user", parts: [{ text: idioma === "es" ? guion(texto) : texto }] }],
          config: {
            responseModalities: ["AUDIO"],
            /* El acento, por configuración y NO escrito en el texto: escrito,
               Gemini lo leía en voz alta. Si el modelo no acepta el idioma,
               se repite sin él (abajo). */
            speechConfig: {
              ...(conIdioma ? { languageCode: idioma === "es" ? "es-ES" : "en-US" } : {}),
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } },
            },
          },
        });
        const parte = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
        const datos = parte?.inlineData?.data;
        if (!datos) throw new Error(`${modelo} no ha devuelto audio`);
        const tipo = parte?.inlineData?.mimeType ?? "";
        const hz = Number(tipo.match(/rate=(\d+)/)?.[1]) || 24000;
        const crudo = Buffer.from(datos, "base64");
        // Si algún día lo manda ya empaquetado (wav, mp3), tal cual.
        if (/wav|mpeg|mp3|ogg/i.test(tipo)) return crudo;
        return aWav(suavizar(crudo), hz);
      } catch (e) {
        ultimo = e;
        // No acepta "es-ES": otra vez, igual pero sin idioma.
        if (conIdioma && /language/i.test(String(e))) {
          return hablar(texto, idioma, false);
        }
        // Una voz que no existe no es culpa de la clave: se prueba la otra.
        if (!/voice|voz/i.test(String(e))) break;
      }
    }
    apartar(modelo, ultimo);
  }
  throw ultimo;
}

/* LA VOZ EN FLUJO (19-12).
 *
 * `hablar` espera al audio ENTERO de un trozo antes de devolver nada: hasta
 * que Gemini no acaba la frase, en tu móvil no suena ni una sílaba. Esto
 * pide lo mismo pero en flujo y va soltando el audio según sale, como un
 * vídeo que empieza antes de cargarse entero. Si Gemini lo manda todo de
 * una vez, es igual que antes; si lo manda a trozos, suena antes.
 *
 * Devuelve el primer trozo ya recibido (para saber que este modelo
 * funciona antes de contestar al navegador) y el resto como iterador.
 * Lanza si ningún modelo ni clave ha podido. */
export async function hablarEnFlujo(
  texto: string,
  idioma: "es" | "en" = "es",
): Promise<{ hz: number; tipo: string; primero: Buffer; resto: AsyncGenerator<Buffer> }> {
  const claves = clavesDeGemini();
  if (!claves.length) throw new Error("sin clave de Gemini");

  let ultimo: unknown = new Error("ningún modelo de voz disponible");
  const hasta = Date.now() + 15_000;
  for (const modelo of MODELOS) {
    if (!disponible(modelo)) continue;
    porClave: for (const clave of claves) porVoz: for (const voz of VOCES) for (const conIdioma of [true, false]) {
      const queda = hasta - Date.now();
      if (queda < 1000) throw ultimo;
      try {
        const flujo = await new GoogleGenAI({
          apiKey: clave,
          httpOptions: { timeout: Math.min(12_000, queda) },
        }).models.generateContentStream({
          model: modelo,
          contents: [{ role: "user", parts: [{ text: idioma === "es" ? guion(texto) : texto }] }],
          config: {
            responseModalities: ["AUDIO"],
            speechConfig: {
              ...(conIdioma ? { languageCode: idioma === "es" ? "es-ES" : "en-US" } : {}),
              voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } },
            },
          },
        });
        let tipo = "";
        const datosDe = (r: { candidates?: { content?: { parts?: { inlineData?: { data?: string; mimeType?: string } }[] } }[] }) => {
          const parte = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
          if (parte?.inlineData?.mimeType && !tipo) tipo = parte.inlineData.mimeType;
          return parte?.inlineData?.data ? Buffer.from(parte.inlineData.data, "base64") : null;
        };
        // Hasta el primer trozo con sonido: si falla aquí, se prueba el siguiente.
        let primero: Buffer | null = null;
        for (;;) {
          const paso = await flujo.next();
          if (paso.done) break;
          primero = datosDe(paso.value);
          if (primero?.length) break;
        }
        if (!primero?.length) throw new Error(`${modelo} no ha devuelto audio`);
        const hz = Number(tipo.match(/rate=(\d+)/)?.[1]) || 24000;
        async function* resto() {
          try {
            for await (const r of flujo) {
              const b = datosDe(r);
              if (b?.length) yield b;
            }
          } catch (e) {
            // A medias: se queda con lo que ya ha sonado.
            console.error("[kairo] voz en flujo cortada:", e instanceof Error ? e.message.slice(0, 160) : e);
          }
        }
        return { hz, tipo, primero, resto: resto() };
      } catch (e) {
        ultimo = e;
        // Sin "es-ES" puede que sí: la vuelta siguiente lo prueba sin idioma.
        if (conIdioma && /language/i.test(String(e))) continue;
        // Una voz que no existe no es culpa de la clave: se prueba la otra.
        if (/voice|voz/i.test(String(e))) continue porVoz;
        // Cualquier otro fallo (cuota, red): a la clave siguiente.
        continue porClave;
      }
    }
    /* Solo se aparta si es por cuota: si lo que falla es el FLUJO (que un
       modelo no lo acepte), el modo de siempre (`hablar`) sí puede con él
       y no hay que quitárselo. */
    if (/\b429\b|quota|RESOURCE_EXHAUSTED|rate limit/i.test(String(ultimo))) apartar(modelo, ultimo);
  }
  throw ultimo;
}
