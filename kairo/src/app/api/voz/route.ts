import { clienteServidor } from "@/lib/supabase/server";
import { hablar, hablarEnFlujo } from "@/lib/ia/voz-gemini";
import { hablarConFish } from "@/lib/ia/openrouter-extra";
import { cabePeticion } from "@/lib/limite";

export const runtime = "nodejs";
export const maxDuration = 30;
export const preferredRegion = "fra1";

/* Tope por persona: 60 trozos cada 10 minutos (unos 30.000 caracteres,
   muchas respuestas largas). La cuota de Gemini es UNA para todos: sin
   tope, una sola cuenta podía pedir audio sin parar y dejar sin voz (y
   sin respuestas) a todo el mundo. */
const VENTANA = 10 * 60_000;
const TOPE = 60;
const usos = new Map<string, number[]>();
function cabe(id: string): boolean {
  const ahora = Date.now();
  const previas = (usos.get(id) ?? []).filter((t) => ahora - t < VENTANA);
  if (previas.length >= TOPE) return false;
  previas.push(ahora);
  usos.set(id, previas);
  if (usos.size > 5000) usos.clear(); // no crecer sin fin
  return true;
}

/* Lee un trozo de texto con la voz de Kairo (de Gemini). Solo para
   quien tiene sesión: cada llamada gasta cuota de Gemini. */
export async function POST(req: Request) {
  const supabase = await clienteServidor();
  if (!supabase) return Response.json({ error: "demo" }, { status: 503 });
  // getClaims y no getUser: comprueba la sesión sin ir y volver a Supabase.
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) return Response.json({ error: "sin_sesion" }, { status: 401 });
  if (!cabe(id) || !(await cabePeticion("voz", id, TOPE, VENTANA / 1000))) return Response.json({ error: "demasiadas" }, { status: 429 });

  const cuerpo = await req.json().catch(() => null);
  const texto = typeof cuerpo?.texto === "string" ? cuerpo.texto.trim().slice(0, 1200) : "";
  if (!texto) return Response.json({ error: "mal" }, { status: 400 });

  /* En flujo (19-12): el audio sale según lo va haciendo Gemini, en crudo
     (PCM de 16 bits), y el navegador lo va tocando según llega. */
  let sinGemini = false;
  if (cuerpo?.flujo) {
    try {
      const { hz, tipo, primero, resto } = await hablarEnFlujo(texto, cuerpo?.idioma === "en" ? "en" : "es");
      // Si algún día lo manda ya empaquetado (wav, mp3), se junta y se manda tal cual.
      if (/wav|mpeg|mp3|ogg/i.test(tipo)) {
        const partes = [primero];
        for await (const b of resto) partes.push(b);
        return new Response(new Uint8Array(Buffer.concat(partes)), { headers: { "content-type": tipo, "cache-control": "no-store" } });
      }
      const cuerpoFlujo = new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(new Uint8Array(primero));
        },
        async pull(c) {
          const paso = await resto.next();
          if (paso.done) c.close();
          else c.enqueue(new Uint8Array(paso.value));
        },
        async cancel() {
          await resto.return(undefined);
        },
      });
      return new Response(cuerpoFlujo, {
        headers: { "content-type": `audio/L16; rate=${hz}`, "x-kairo-hz": String(hz), "cache-control": "no-store" },
      });
    } catch (e) {
      // En flujo no ha podido: el modo de siempre, entero (el navegador también lo sabe tocar).
      console.error("[kairo] voz en flujo:", e instanceof Error ? e.message.slice(0, 200) : e);
      /* Sin cuota (o sin ningún modelo de voz de Gemini disponible), el modo
         entero va a fallar igual: directamente a la voz de repuesto. */
      sinGemini = /\b429\b|quota|RESOURCE_EXHAUSTED|rate limit|ningún modelo|sin clave/i.test(String(e));
    }
  }

  if (!sinGemini) try {
    const wav = await hablar(texto, cuerpo?.idioma === "en" ? "en" : "es");
    return new Response(new Uint8Array(wav), {
      headers: { "content-type": "audio/wav", "cache-control": "no-store" },
    });
  } catch (e) {
    console.error("[kairo] voz:", e instanceof Error ? e.message.slice(0, 200) : e);
  }

  /* LA VOZ DE REPUESTO (23-12): Fish Audio S3 Pro, gratis por OpenRouter.
     Cuando Gemini no puede (casi siempre por cuota), antes se pasaba a la
     voz del navegador, que suena a robot. Lo probó Alonso: suena bien. Va
     en mp3, que el navegador ya sabe tocar. */
  try {
    const mp3 = await hablarConFish(texto, 12_000);
    return new Response(new Uint8Array(mp3), {
      headers: { "content-type": "audio/mpeg", "cache-control": "no-store" },
    });
  } catch (e) {
    console.error("[kairo] voz de repuesto:", e instanceof Error ? e.message.slice(0, 200) : e);
    return Response.json({ error: "sin_voz" }, { status: 502 });
  }
}
