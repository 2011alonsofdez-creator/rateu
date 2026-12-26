import { EXTRA_URL, esOpenRouter } from "./proveedores";

/* DOS MODELOS GRATIS DE OPENROUTER, A PRUEBA (23-12).
 *
 *   - Decider Flash (Perplexity): no escribe; contesta preguntas con una
 *     probabilidad. Para "¿hace falta buscar en internet?" cuando las
 *     reglas dudan y Gemini está sin cuota (ahora, en la duda, se busca).
 *   - Fish Audio S3 Pro: voz para leer en voz alta, de repuesto cuando la
 *     de Gemini no está (ahora se pasa a la voz del navegador).
 *
 * Los dos van por la misma conexión de OpenRouter que los modelos de
 * repuesto (KAIRO_EXTRA_URL y KAIRO_EXTRA_KEY), y solo los ":free". */

/* (26-12) El Decider gratis desapareció del catálogo de OpenRouter el
   25-12 (hoy hay 18 modelos gratis y no está). Si sale otro, se pone en
   Vercel con KAIRO_MODELO_DECIDIR sin tocar código. Mientras no exista,
   cada pregunta dudosa le hacía una llamada que fallaba: ahora, al primer
   "no existe" (404), deja de llamarlo hasta que se reinicie el servidor,
   y Kairo decide como antes (reglas y, si hay cuota, Gemini). */
export const MODELO_DECIDIR = (process.env.KAIRO_MODELO_DECIDIR ?? "").trim() || "perplexity/pplx-decider-flash-v1.3:free";
let deciderRetirado = false;
/** ¿OpenRouter ha dicho que el Decider ya no existe? */
export const deciderNoExiste = (): boolean => deciderRetirado;
export const MODELO_VOZ = "fish-audio/s3-pro:free";

function conexion(): { base: string; clave: string } | null {
  const base = EXTRA_URL();
  const clave = process.env.KAIRO_EXTRA_KEY?.trim();
  return base && clave && esOpenRouter(base) ? { base, clave } : null;
}

const PREGUNTA_BUSCAR =
  "¿Hace falta buscar en internet para contestar BIEN a la última pregunta? Sí: datos que cambian (precios, fechas, horarios, resultados, " +
  "noticias, quién ocupa un cargo), hechos concretos de personas, empresas, productos, sitios, juegos, apps, libros o eventos reales, leyes " +
  "y trámites, recomendaciones de cosas concretas. No: escribir, resumir, traducir, calcular, programar, razonar, aconsejar en general, " +
  "charlar, y explicar conocimiento estable (ciencia básica, historia, definiciones, gramática, temas de clase).";

/** ¿Buscar? true/false, o null si no ha contestado a tiempo. */
export async function decidirConDecider(pregunta: string, contexto = "", plazo = 1500): Promise<boolean | null> {
  const c = conexion();
  if (!c || deciderRetirado) return null;
  try {
    const r = await fetch(`${c.base}/decisions`, {
      method: "POST",
      headers: { authorization: `Bearer ${c.clave}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: MODELO_DECIDIR,
        state: { conversacion: contexto.slice(-1500), ultima_pregunta: pregunta.slice(0, 600) },
        questions: { buscar: { type: "noul", instructions: PREGUNTA_BUSCAR } },
      }),
      signal: AbortSignal.timeout(plazo),
    });
    if (!r.ok) {
      // "No existe": 404, o 400 diciendo que el modelo no vale.
      const cuerpo = r.status === 400 ? await r.text().catch(() => "") : "";
      if (r.status === 404 || /not a valid model|model.*(not found|does not exist)|no endpoints/i.test(cuerpo)) deciderRetirado = true;
      return null;
    }
    const j = (await r.json()) as { answers?: { buscar?: { noul?: number } } };
    const p = j.answers?.buscar?.noul;
    return typeof p === "number" ? p >= 0.5 : null;
  } catch {
    return null;
  }
}

/** El texto leído con la voz de Fish Audio, en mp3. Lanza si no puede. */
export async function hablarConFish(texto: string, plazo = 15_000): Promise<Buffer> {
  const c = conexion();
  if (!c) throw new Error("sin conexión con OpenRouter");
  const r = await fetch(`${c.base}/audio/speech`, {
    method: "POST",
    headers: { authorization: `Bearer ${c.clave}`, "content-type": "application/json" },
    body: JSON.stringify({ model: MODELO_VOZ, input: texto, response_format: "mp3", speed: 1 }),
    signal: AbortSignal.timeout(plazo),
  });
  if (!r.ok) throw new Error(`Fish ${r.status}: ${(await r.text().catch(() => "")).slice(0, 200)}`);
  const tipo = r.headers.get("content-type") ?? "";
  if (!/audio|octet/i.test(tipo)) throw new Error(`Fish no ha devuelto audio (${tipo})`);
  return Buffer.from(await r.arrayBuffer());
}
