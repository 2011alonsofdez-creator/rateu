import type { clienteServidor } from "@/lib/supabase/server";
import { respuestaCorta } from "@/lib/ia/titulo-ia";
import { descifrar, hayGoogle, paseDeAcceso } from "./oauth";

/* APUNTAR COSAS EN GOOGLE CALENDAR DESDE EL CHAT (17-12).
 *
 * "Apúntame el examen de mates el jueves a las 10" → un modelo rápido
 * saca el evento (título, día, hora, lugar) y el chat enseña una tarjeta
 * con un botón «Añadir al calendario». No se escribe nada en tu agenda
 * hasta que pulsas el botón: si el modelo entendió mal el día, lo ves
 * antes y no tienes un evento equivocado en el calendario. */

type Cliente = NonNullable<Awaited<ReturnType<typeof clienteServidor>>>;

export type EventoPropuesto = {
  titulo: string;
  /** AAAA-MM-DD */
  fecha: string;
  /** HH:MM, o nada si es de todo el día. */
  hora?: string;
  /** Minutos. Por defecto 60. */
  duracion?: number;
  lugar?: string;
  /** Una nota corta dentro del evento (los repasos de Estudio la llevan). */
  nota?: string;
};

const VERBO = /\b(ap[uú]nta(me|lo|la|r)?|an[oó]ta(me|lo|la)?|a[nñ]ad[ei](me|lo|la)?|a[nñ]ádelo|a[nñ]ádela|mete(me|lo|la)?|pon(me|lo|la)?|crea(me)?|programa(me)?|gu[aá]rda(me|lo|la)?|recu[eé]rda(me|melo)?)\b/i;
const CALENDARIO = /\b(calendario|agenda|calendar)\b/i;
const CUANDO =
  /\b(hoy|ma[nñ]ana|pasado ma[nñ]ana|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|finde|semana que viene|pr[oó]xima semana|a las \d|\d{1,2}[:.h]\d{2}|\d{1,2} de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|d[ií]a \d{1,2})\b/i;

/** ¿Pide apuntar algo en la agenda? */
export function pideApuntar(texto: string): boolean {
  const t = texto.slice(0, 400);
  if (!VERBO.test(t)) return false;
  // "Recuérdame qué tengo mañana" es mirar la agenda, no apuntar.
  if (/\b(qu[eé] tengo|estoy libre|cu[aá]ndo (es|tengo)|qu[eé] hay)\b/i.test(t)) return false;
  return CALENDARIO.test(t) || (CUANDO.test(t) && /\bap[uú]nta|an[oó]ta|recu[eé]rda/i.test(t));
}

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Valida y deja limpio lo que llega (del modelo o del navegador). */
export function limpiarEvento(e: unknown): EventoPropuesto | null {
  if (!e || typeof e !== "object") return null;
  const o = e as Record<string, unknown>;
  const titulo = typeof o.titulo === "string" ? o.titulo.replace(/\s+/g, " ").trim().slice(0, 120) : "";
  const fecha = typeof o.fecha === "string" && FECHA.test(o.fecha) ? o.fecha : "";
  if (!titulo || !fecha || Number.isNaN(Date.parse(`${fecha}T12:00:00Z`))) return null;
  const hora = typeof o.hora === "string" && HORA.test(o.hora) ? o.hora : undefined;
  const d = Number(o.duracion);
  const duracion = hora ? (Number.isFinite(d) && d >= 5 && d <= 24 * 60 ? Math.round(d) : 60) : undefined;
  const lugar = typeof o.lugar === "string" && o.lugar.trim() ? o.lugar.trim().slice(0, 120) : undefined;
  const nota = typeof o.nota === "string" && o.nota.trim() ? o.nota.trim().slice(0, 500) : undefined;
  return { titulo, fecha, hora, duracion, lugar, nota };
}

/** La zona que manda el navegador, si de verdad es una zona. */
export function zonaValida(zona?: string): string {
  try {
    if (zona) {
      new Intl.DateTimeFormat("es-ES", { timeZone: zona });
      return zona;
    }
  } catch {
    /* zona rara: la de España */
  }
  return "Europe/Madrid";
}

function hoyEn(zona: string) {
  const ahora = new Date();
  const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit" }).format(ahora);
  const dia = new Intl.DateTimeFormat("es-ES", { timeZone: zona, weekday: "long" }).format(ahora);
  const hora = new Intl.DateTimeFormat("es-ES", { timeZone: zona, hour: "2-digit", minute: "2-digit" }).format(ahora);
  return { fecha, dia, hora };
}

/** Saca el evento de lo que ha escrito. `null` si no hay forma de saber el día. */
export async function leerEvento(texto: string, zonaPedida?: string): Promise<EventoPropuesto | null> {
  const zona = zonaValida(zonaPedida);
  const { fecha, dia, hora } = hoyEn(zona);
  const sistema = `Convierte una petición de apuntar algo en la agenda en un evento.
Hoy es ${dia} ${fecha} y son las ${hora} (${zona}).
Contesta SOLO con un JSON en una línea, sin nada más:
{"titulo":"…","fecha":"AAAA-MM-DD","hora":"HH:MM","duracion":60,"lugar":"…"}
- titulo: corto y claro, con mayúscula ("Examen de matemáticas", "Dentista", "Cumple de Lucía"). Sin "apuntar" ni "recordar".
- fecha: el día exacto. "mañana" = el día siguiente a hoy; "el jueves" = el próximo jueves (si hoy es jueves, el de la semana que viene); "el 3" = el próximo día 3.
- hora: en 24 h. "a las 5 de la tarde" = "17:00". Si no dice hora, quita "hora" y "duracion".
- duracion: en minutos, solo si lo dice ("de 10 a 12" = 120); si no, 60.
- lugar: solo si lo dice; si no, quítalo.
- Si no dice qué día es, contesta {"fecha":""}.`;
  const crudo = await respuestaCorta(sistema, texto.slice(0, 500), {
    maxSalida: 160,
    tope: 400,
    valida: (c) => /\{[\s\S]*\}/.test(c),
  });
  if (!crudo) return null;
  try {
    return limpiarEvento(JSON.parse(crudo.match(/\{[\s\S]*\}/)![0]));
  } catch {
    return null;
  }
}

/** ¿Tiene Google Calendar conectado? */
export async function calendarioConectado(supabase: Cliente): Promise<boolean> {
  if (!hayGoogle()) return false;
  const { data, error } = await supabase.from("conexiones_google").select("perfil_id").maybeSingle();
  return !error && Boolean(data);
}

/* La hora de fin, sumando minutos a una hora "de reloj" sin zona:
   Google ya sabe la zona (timeZone), así no hay que pelearse con los
   cambios de hora. */
function sumar(fecha: string, hora: string, minutos: number) {
  const [a, m, d] = fecha.split("-").map(Number);
  const [h, mi] = hora.split(":").map(Number);
  const t = new Date(Date.UTC(a, m - 1, d, h, mi) + minutos * 60_000);
  return t.toISOString().slice(0, 16) + ":00";
}

function diaSiguiente(fecha: string) {
  const t = new Date(`${fecha}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toISOString().slice(0, 10);
}

/** Lo apunta de verdad en el calendario principal. */
export async function crearEvento(
  supabase: Cliente,
  ev: EventoPropuesto,
  zona = "Europe/Madrid",
): Promise<{ ok: true; enlace?: string } | { ok: false; motivo: "sin_conectar" | "permiso" | "google" }> {
  const { data } = await supabase.from("conexiones_google").select("token_cifrado").maybeSingle<{ token_cifrado: string }>();
  if (!data) return { ok: false, motivo: "sin_conectar" };
  const refresh = descifrar(data.token_cifrado);
  const pase = refresh ? await paseDeAcceso(refresh) : null;
  if (!pase) return { ok: false, motivo: "permiso" };

  const cuerpo: Record<string, unknown> = { summary: ev.titulo };
  if (ev.lugar) cuerpo.location = ev.lugar;
  if (ev.nota) cuerpo.description = ev.nota;
  if (ev.hora) {
    cuerpo.start = { dateTime: `${ev.fecha}T${ev.hora}:00`, timeZone: zona };
    cuerpo.end = { dateTime: sumar(ev.fecha, ev.hora, ev.duracion ?? 60), timeZone: zona };
  } else {
    cuerpo.start = { date: ev.fecha };
    cuerpo.end = { date: diaSiguiente(ev.fecha) };
  }

  const r = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
    method: "POST",
    headers: { authorization: `Bearer ${pase}`, "content-type": "application/json" },
    body: JSON.stringify(cuerpo),
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (!r) return { ok: false, motivo: "google" };
  if (r.status === 401 || r.status === 403) return { ok: false, motivo: "permiso" };
  if (!r.ok) return { ok: false, motivo: "google" };
  const j = (await r.json().catch(() => null)) as { htmlLink?: string } | null;
  const enlace = j?.htmlLink && /^https:\/\/www\.google\.com\/calendar\//.test(j.htmlLink) ? j.htmlLink : undefined;
  return { ok: true, enlace };
}
