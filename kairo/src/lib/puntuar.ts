/* PUNTUACIÓN DEL DICTADO, AL MOMENTO (19-12).
 *
 * El dictado del navegador lo da todo seguido, sin un signo. Antes se le
 * pedía a una IA que lo puntuara y la caja cambiaba de golpe dos segundos
 * después ("hola kairo qué tiempo hace" → salto → "Hola, Kairo, ¿qué
 * tiempo hace?"). No era fluido. Ahora se puntúa con reglas, en el mismo
 * instante en que aparece cada palabra, mientras hablas:
 *   - mayúscula al empezar;
 *   - ¿…? si la frase (o lo que va después de un saludo) es pregunta;
 *   - comas tras los saludos y muletillas ("hola,", "vale,", "oye,"),
 *     alrededor de "Kairo" cuando le hablas, y antes de "pero",
 *     "aunque", "sino", "así que", "o sea", "es decir", "por ejemplo";
 *   - punto al final cuando haces la pausa (la frase ya es firme).
 * No acierta como una persona, pero no salta: lo que ves es lo que hay. */

/* Con tilde: el dictado las escribe así cuando son pregunta; "que", "como"
   o "cuando" sin tilde son casi siempre frases normales. */
const INTERROGATIVA_ES =
  /^(qué|cómo|cuándo|dónde|adónde|quién(es)?|cuál(es)?|cuánt[oa]s?|por qué|para qué|me (puedes|podr[ií]as|dices|explicas|ayudas|recomiendas)|puedes|podr[ií]as|sabes|hay|es verdad|tienes|conoces|te acuerdas|has visto|existe|vale la pena|merece la pena)(?=[\s,]|$)/i;
const INTERROGATIVA_EN = /^(what|how|when|where|who|which|why|can|could|do|does|did|is|are|will|would|should|have|has)\b/i;

/* Lo que va al principio y lleva coma detrás: "hola", "vale", "oye"…
   (y "Kairo" si va detrás: "hola Kairo" → "hola, Kairo,"). */
const SALUDO_ES = /^((?:hola|buenas|buenos d[ií]as|buenas tardes|buenas noches|vale|bueno|oye|mira|venga|perdona|perd[oó]n|gracias|ey|eh|vamos a ver|a ver|pues nada|tío|tio|bro)(?:\s+kairo)?|kairo)(?=\s+\S)/i;
const SALUDO_EN = /^((?:hi|hello|hey|ok|okay|well|so|thanks|sorry)(?:\s+kairo)?|kairo)(?=\s+\S)/i;

const COMA_ANTES_ES = /\s+(pero|aunque|sino|as[ií] que|o sea|es decir|por ejemplo|sin embargo)(?=\s)/gi;
const COMA_ANTES_EN = /\s+(but|although|so that|for example|however)(?=\s)/gi;

/** Mayúscula en la primera LETRA (en "¿qué…?" es la q, no el ¿). */
const mayus = (t: string, idioma: "es" | "en") =>
  t.replace(/\p{L}/u, (l) => l.toLocaleUpperCase(idioma === "es" ? "es-ES" : "en-US"));

/** Puntúa una frase dictada. `final`: ya has hecho la pausa (lleva su
 *  punto); si no, aún la estás diciendo y no se le pone punto. */
export function puntuarFrase(texto: string, idioma: "es" | "en", final = true): string {
  let t = texto.trim().replace(/\s+/g, " ");
  if (!t) return t;
  if (/[.!?…,;:¿¡]/.test(t)) return final && !/[.!?…]$/.test(t) ? `${mayus(t, idioma)}.` : mayus(t, idioma);

  const es = idioma === "es";
  // Comas antes de "pero", "aunque"…
  t = t.replace(es ? COMA_ANTES_ES : COMA_ANTES_EN, ", $1");

  // El saludo del principio, con su coma; "Kairo" con mayúscula.
  let saludo = "";
  const m = (es ? SALUDO_ES : SALUDO_EN).exec(t);
  if (m) {
    saludo = m[1].replace(/\s+kairo$/i, ", Kairo").replace(/^kairo$/i, "Kairo");
    t = t.slice(m[0].length).trim();
  }
  t = t.replace(/\bkairo\b/gi, "Kairo");

  const pregunta = (es ? INTERROGATIVA_ES : INTERROGATIVA_EN).test(t);
  let cuerpo = t;
  if (pregunta) cuerpo = es ? `¿${t}?` : `${t}?`;
  else if (final) cuerpo = `${t}.`;

  // Detrás de un saludo, lo que sigue va en minúscula ("Hola, ¿qué tal?").
  const out = saludo ? `${saludo}, ${cuerpo}` : cuerpo;
  return mayus(out, idioma);
}

/** Compatibilidad: la frase ya terminada. */
export const puntuarYa = (texto: string, idioma: "es" | "en") => puntuarFrase(texto, idioma, true);
