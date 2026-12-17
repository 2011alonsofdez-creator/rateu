import type { clienteServidor } from "@/lib/supabase/server";
import { descifrar, hayGoogle, paseDeAcceso } from "./oauth";

/* TU AGENDA DE GOOGLE CALENDAR EN EL CHAT (16-12).
 *
 * Solo si has conectado Google Calendar (Ajustes) y la pregunta va de
 * tu agenda. Se leen los próximos 14 días del calendario principal y se
 * le pasan al modelo como datos, igual que una búsqueda. No se guarda
 * nada: se lee para contestar y ya. */

type Cliente = NonNullable<Awaited<ReturnType<typeof clienteServidor>>>;

export const PIDE_AGENDA =
  /\b(mi (agenda|calendario|horario)|qu[eé] tengo (hoy|ma[nñ]ana|pasado( ma[nñ]ana)?|el (lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|esta semana|la (semana|pr[oó]xima semana) que viene|la pr[oó]xima semana|este finde|este fin de semana)|tengo (algo|planes|clase|cita|examen|reuni[oó]n|entreno)( (hoy|ma[nñ]ana|el|esta|este))?|estoy libre|(mis|tengo) (eventos|citas|planes|ex[aá]menes|reuniones)|cu[aá]ndo (es|tengo) (mi|el|la) (examen|cita|reuni[oó]n|cumple)|calendar)\b/i;

type Evento = { summary?: string; location?: string; start?: { dateTime?: string; date?: string }; end?: { dateTime?: string; date?: string } };

export async function agendaPara(supabase: Cliente, zona = "Europe/Madrid"): Promise<{ hechos: string; conectado: boolean } | null> {
  if (!hayGoogle()) return null;
  const { data } = await supabase.from("conexiones_google").select("token_cifrado, email").maybeSingle<{ token_cifrado: string; email: string }>();
  if (!data) return { hechos: "", conectado: false };
  const refresh = descifrar(data.token_cifrado);
  const pase = refresh ? await paseDeAcceso(refresh) : null;
  if (!pase) {
    return { hechos: "AGENDA: Google Calendar está conectado pero el permiso ya no vale (quizá se quitó en la cuenta de Google). Dile que lo vuelva a conectar en Ajustes → Tu calendario.", conectado: true };
  }

  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  const hasta = new Date(desde.getTime() + 14 * 86_400_000);
  const u = new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
  u.searchParams.set("timeMin", desde.toISOString());
  u.searchParams.set("timeMax", hasta.toISOString());
  u.searchParams.set("singleEvents", "true");
  u.searchParams.set("orderBy", "startTime");
  u.searchParams.set("maxResults", "60");
  u.searchParams.set("timeZone", zona);
  const r = await fetch(u, { headers: { authorization: `Bearer ${pase}` }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r?.ok) return { hechos: "AGENDA: no se ha podido leer Google Calendar ahora mismo. Dilo y que lo intente en un rato.", conectado: true };
  const j = (await r.json().catch(() => null)) as { items?: Evento[] } | null;
  const eventos = j?.items ?? [];

  const fecha = new Intl.DateTimeFormat("es-ES", { timeZone: zona, weekday: "long", day: "numeric", month: "long" });
  const hora = new Intl.DateTimeFormat("es-ES", { timeZone: zona, hour: "2-digit", minute: "2-digit" });
  const lineas = eventos.map((e) => {
    const titulo = (e.summary ?? "(sin título)").slice(0, 120);
    const lugar = e.location ? ` · ${e.location.slice(0, 80)}` : "";
    if (e.start?.date) return `- ${fecha.format(new Date(`${e.start.date}T12:00:00Z`))}, todo el día: ${titulo}${lugar}`;
    const ini = e.start?.dateTime ? new Date(e.start.dateTime) : null;
    const fin = e.end?.dateTime ? new Date(e.end.dateTime) : null;
    return ini ? `- ${fecha.format(ini)}, ${hora.format(ini)}${fin ? `–${hora.format(fin)}` : ""}: ${titulo}${lugar}` : `- ${titulo}`;
  });
  const hoy = fecha.format(new Date());
  return {
    conectado: true,
    hechos:
      `AGENDA DE GOOGLE CALENDAR (${data.email || "cuenta conectada"}), de hoy (${hoy}) a 14 días, hora de ${zona}:\n` +
      (lineas.length ? lineas.join("\n") : "- No hay nada apuntado en estos 14 días.") +
      "\nUsa SOLO esto para contestar sobre su agenda. Si pregunta por algo fuera de estos 14 días, dile que solo ves dos semanas. No inventes eventos.",
  };
}
