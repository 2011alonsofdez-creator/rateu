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

export async function tituloConIA(pregunta: string): Promise<string | null> {
  const texto = pregunta.trim().slice(0, 600);
  if (texto.length < 3) return null;
  const ids = [
    ...cadenaDe("fast", "adulto").filter((id) => partir(id).proveedor === "gemini" && /lite/.test(id)).slice(0, 2),
    "extra:qwen/qwen3.8-flash",
  ].filter((id) => disponible(id) && proveedorActivo(partir(id).proveedor));

  const fin = Date.now() + 7000;
  for (const id of ids) {
    const queda = fin - Date.now();
    if (queda < 1000) break;
    try {
      const { primero, resto } = await arrancar({
        id,
        plazoInicio: Math.min(4000, queda),
        sistema: SISTEMA,
        mensajes: [{ rol: "user", texto }],
        maxSalida: 60,
        esfuerzo: "bajo",
        modoEdad: "adulto",
        pensar: 0,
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
        if (salida.length > 120) break;
      }
      void resto.return?.(undefined).catch(() => {});
      const t = limpiar(salida);
      if (t) return t;
    } catch {
      /* el siguiente */
    }
  }
  return null;
}
