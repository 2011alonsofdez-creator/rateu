/* CUARENTENA DE MODELOS, COMPARTIDA.
 *
 * Si un modelo falla por algo que no se arregla solo (cuota agotada, no
 * existe, no tienes acceso), no tiene sentido volver a pedírselo en cada
 * mensaje: se aparta un rato y se pasa al siguiente.
 *
 * Vive aquí y no dentro del chat porque la búsqueda gasta LA MISMA cuota
 * con los mismos modelos. Antes solo el chat se acordaba: cada búsqueda
 * volvía a probar los diez Gemini con las tres claves para descubrir otra
 * vez que estaban agotados, y eso eran segundos de espera por pregunta.
 *
 * Vive en memoria: cada instancia del servidor aprende por su cuenta. */

import { clasificarError } from "./errores";

const enfriando = new Map<string, number>();

/* EL LÍMITE DIARIO DE LOS GRATIS ES DE TODA LA CUENTA (8-12). Cuando
   OpenRouter dice "free-models-per-day", da igual qué modelo gratis se
   pruebe después: todos van a decir lo mismo. Se apartan todos a la vez
   una hora, y así no se pierden segundos preguntando uno por uno. */
let gratisSinCuotaHasta = 0;
const esGratisExtra = (m: string) => m.startsWith("extra:") && m.endsWith(":free");

/* SIN SALDO EN OPENROUTER (15-12). Cuando se acaba el saldo, TODOS los
   de pago dicen lo mismo (402 «insufficient credits»): se apartan todos
   media hora a la vez y se sigue con los gratis y Gemini. */
let pagoSinSaldoHasta = 0;
const esPagoExtra = (m: string) => m.startsWith("extra:") && !m.endsWith(":free");
const SIN_SALDO = /\b402\b|insufficient (credits|balance|funds)|more credits|credit limit|payment required/i;

export const disponible = (m: string) =>
  (enfriando.get(m) ?? 0) < Date.now() &&
  !(esGratisExtra(m) && gratisSinCuotaHasta > Date.now()) &&
  !(esPagoExtra(m) && pagoSinSaldoHasta > Date.now());
export const enfriar = (m: string, ms: number) => enfriando.set(m, Date.now() + ms);

/** Aparta un modelo que acaba de fallar, el tiempo que toque según por
 *  qué. Devuelve si en ESTA petición hay que dejar de probarlo. */
export function apartar(modelo: string, fallo: unknown): boolean {
  /* Se quedó callado (8-12): a los gratis les pasa en horas punta y se
     les pasa pronto. Tres minutos fuera, no diez. */
  if (esGratisExtra(modelo) && /free-models-per-day/i.test(fallo instanceof Error ? fallo.message : String(fallo))) {
    gratisSinCuotaHasta = Date.now() + 60 * 60_000;
    return true;
  }
  const estado =
    typeof fallo === "object" && fallo !== null && "status" in fallo ? Number((fallo as { status?: unknown }).status) : NaN;
  if (esPagoExtra(modelo) && (estado === 402 || SIN_SALDO.test(fallo instanceof Error ? fallo.message : String(fallo)))) {
    pagoSinSaldoHasta = Date.now() + 30 * 60_000;
    return true;
  }
  if (/no ha empezado a contestar/.test(fallo instanceof Error ? fallo.message : String(fallo))) {
    enfriar(modelo, 3 * 60_000);
    return true;
  }
  switch (clasificarError(fallo)) {
    case "sobrecargado":
      enfriar(modelo, 30_000);
      return false;
    case "cuota_minuto":
      // El límite por minuto se pasa solo; dentro de esta petición ya no.
      enfriar(modelo, 70_000);
      return true;
    case "cuota_dia":
      // Hasta dentro de una hora. Seguir preguntándole es tirar peticiones.
      enfriar(modelo, 60 * 60_000);
      return true;
    case "modelo_no_sirve":
    case "modelo_vetado":
      // Este no vuelve: a una web no se le sirve, y mañana tampoco.
      enfriar(modelo, 24 * 60 * 60_000);
      return true;
    default:
      // No existe, no tienes acceso o lo han retirado.
      enfriar(modelo, 10 * 60_000);
      return true;
  }
}
