/* EL TÍTULO DEL CHAT, EN TRES PALABRAS (16-12).
 *
 * Las reglas de titulo-chat.ts limpian la pregunta, pero se quedan en
 * frases ("Cuántos fps necesito para jugar bien al Fortnite"). Aquí un
 * modelo rápido lo resume en 2-4 palabras que dicen de qué va la
 * conversación ("FPS en Fortnite"). Primero los Gemini Lite (gratis) y,
 * si no tienen cuota, Qwen 3.8 Flash: unas 100 letras, menos de una
 * milésima de céntimo. Si todo falla, se queda el título de las reglas. */

import { cadenaDe } from "./config";
import { disponible } from "./cuarentena";
import { arrancar, partir, proveedorActivo } from "./proveedores";

const SISTEMA = `Pon un título a una conversación a partir de su primer mensaje.
- De 2 a 4 palabras (lo ideal, 3). En español de España.
- Que diga el TEMA concreto, con el nombre propio si lo hay: "FPS en Fortnite", "Multa de tráfico", "Resumen de El Principito", "Precio iPhone 17", "Receta de tortilla".
- Sin comillas, sin punto final, sin emojis, sin "Pregunta sobre". Primera letra en mayúscula.
- Contesta SOLO con el título.`;

function limpiar(crudo: string): string | null {
  let t = crudo
    .split("\n")
    .map((l) => l.trim())
    .find((l) => l && !/^```/.test(l)) ?? "";
  t = t
    .replace(/^(t[íi]tulo|title)\s*:\s*/i, "")
    .replace(/^[«"'“*#\s]+|[»"'”*.\s]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const palabras = t.split(" ").filter(Boolean);
  if (!t || palabras.length > 6 || t.length > 48) return null;
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Una respuesta corta de un modelo rápido y barato: primero los Gemini
 *  Lite (gratis) y luego Qwen 3.8 Flash. Lo usan el título del chat y
 *  la lectura de eventos para el calendario. `null` si nadie contesta. */
export async function respuestaCorta(
  sistema: string,
  texto: string,
  { plazo = 7000, maxSalida = 60, tope = 120, valida }: { plazo?: number; maxSalida?: number; tope?: number; valida: (crudo: string) => boolean },
): Promise<string | null> {
  const ids = [
    ...cadenaDe("fast", "adulto").filter((id) => partir(id).proveedor === "gemini" && /lite/.test(id)).slice(0, 2),
    "extra:qwen/qwen3.8-flash",
  ].filter((id) => disponible(id) && proveedorActivo(partir(id).proveedor));

  const fin = Date.now() + plazo;
  for (const id of ids) {
    const queda = fin - Date.now();
    if (queda < 1000) break;
    try {
      const { primero, resto } = await arrancar({
        id,
        plazoInicio: Math.min(4000, queda),
        sistema,
        mensajes: [{ rol: "user", texto }],
        maxSalida,
        esfuerzo: "bajo",
        modoEdad: "adulto",
        /* Gemini: 0 = sin pensar. En OpenRouter 0 significa "hasta un tercio
           del techo", y Qwen tardaba más que el plazo en empezar (18-12). */
        pensar: partir(id).proveedor === "gemini" ? 0 : 128,
        temperatura: 0.2,
      });
      let salida = primero && "texto" in primero ? primero.texto : "";
      for (;;) {
        const r = await Promise.race([
          resto.next(),
          new Promise<null>((ok) => setTimeout(() => ok(null), Math.max(300, fin - Date.now()))),
        ]);
        if (!r || r.done) break;
        if ("texto" in r.value) salida += r.value.texto;
        if (salida.length > tope) break;
      }
      void resto.return?.(undefined).catch(() => {});
      if (valida(salida)) return salida;
    } catch {
      /* el siguiente */
    }
  }
  return null;
}

export async function tituloConIA(pregunta: string): Promise<string | null> {
  const texto = pregunta.trim().slice(0, 600);
  if (texto.length < 3) return null;
  const crudo = await respuestaCorta(SISTEMA, texto, { valida: (c) => Boolean(limpiar(c)) });
  return crudo ? limpiar(crudo) : null;
}
