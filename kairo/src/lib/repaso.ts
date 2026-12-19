/* REPASO INTELIGENTE (19-12): el algoritmo SM-2, el de Anki.
 *
 * La curva del olvido: lo que aprendes se te va olvidando cada vez más
 * despacio si lo repasas JUSTO antes de olvidarlo. SM-2 calcula ese
 * momento para cada pregunta con tres números:
 *   - facilidad (EF): lo fácil que es PARA TI. Empieza en 2,5; baja si
 *     fallas o dudas y nunca baja de 1,3.
 *   - repeticiones: cuántas veces seguidas la has sabido.
 *   - intervalo: los días hasta el próximo repaso. 1 día, luego 6, y
 *     después el anterior por la facilidad (6 → 15 → 37…).
 * Si la fallas, vuelve a empezar: mañana otra vez.
 *
 * La nota va de 0 a 5 (como en SM-2):
 *   5 = a la primera y segura · 4 = bien · 3 = bien pero dudando
 *   1 = mal · 0 = ni idea */

export type EstadoRepaso = { facilidad: number; repeticiones: number; intervalo: number };

export const NUEVA: EstadoRepaso = { facilidad: 2.5, repeticiones: 0, intervalo: 0 };

export function siguienteRepaso(antes: EstadoRepaso, nota: number): EstadoRepaso {
  const q = Math.max(0, Math.min(5, Math.round(nota)));
  const facilidad = Math.max(1.3, +(antes.facilidad + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)).toFixed(3));
  if (q < 3) return { facilidad, repeticiones: 0, intervalo: 1 };
  const repeticiones = antes.repeticiones + 1;
  const intervalo = repeticiones === 1 ? 1 : repeticiones === 2 ? 6 : Math.round(antes.intervalo * facilidad);
  return { facilidad, repeticiones, intervalo: Math.min(intervalo, 365) };
}

/** La misma pregunta o tarjeta, siempre con la misma clave (aunque venga de otro test). */
export function claveDeRepaso(tipo: "test" | "tarjetas", texto: string): string {
  const limpio = texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .slice(0, 300);
  return `${tipo}:${limpio}`;
}
