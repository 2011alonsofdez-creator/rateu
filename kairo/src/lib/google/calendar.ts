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

/* TUS PRÓXIMOS EXÁMENES (22-12).
 *
 * Los eventos de las próximas 3 semanas que parecen un examen ("Examen de
 * mates", "control de inglés", "parcial", "EBAU"…). Estudio los enseña con
 * un botón para preparar el test de repaso. Fuera los repasos que apunta el
 * propio Kairo ("Repaso: …"). No se guarda nada. */
export type ExamenProximo = { id: string; titulo: string; fecha: string; hora?: string; dias: number; nota?: string };

const ES_EXAMEN = /\b(ex[aá]men(es)?|control|prueba (de|escrita|oral)|parcial|recuperaci[oó]n|final de|test de|oposici[oó]n|selectividad|ebau|evau|pau|exam|quiz|midterm)\b/i;

export async function examenesProximos(
  supabase: Cliente,
  zona = "Europe/Madrid",
  dias = 21,
): Promise<{ conectado: boolean; examenes: ExamenProximo[]; error?: boolean }> {
  if (!hayGoogle()) return { conectado: false, examenes: [] };
  const { data } = await supabase.from("conexiones_google").select("token_cifrado").maybeSingle<{ token_cifrado: string }>();
  if (!data) return { conectado: false, examenes: [] };
  const refresh = descifrar(data.token_cifrado);
  const pase = refresh ? await paseDeAcceso(refresh) : null;
  if (!pase) return { conectado: true, examenes: [], error: true };

  const desde = new Date();
  desde.setHours(0, 0, 0, 0);
  const u = new URL("https://www.googleapis.com/calendar/v3/calendars/primary/events");
  u.searchParams.set("timeMin", desde.toISOString());
  u.searchParams.set("timeMax", new Date(desde.getTime() + dias * 86_400_000).toISOString());
  u.searchParams.set("singleEvents", "true");
  u.searchParams.set("orderBy", "startTime");
  u.searchParams.set("maxResults", "100");
  u.searchParams.set("timeZone", zona);
  const r = await fetch(u, { headers: { authorization: `Bearer ${pase}` }, signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r?.ok) return { conectado: true, examenes: [], error: true };
  const j = (await r.json().catch(() => null)) as { items?: (Evento & { id?: string; description?: string })[] } | null;

  const diaEn = (d: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: zona, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const hoy = diaEn(new Date());
  const entre = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86_400_000);

  return {
    conectado: true,
    examenes: (j?.items ?? [])
      .filter((e) => e.summary && ES_EXAMEN.test(e.summary) && !/^\s*(repaso|review)\s*:/i.test(e.summary))
      .flatMap((e) => {
        const ini = e.start?.dateTime ? new Date(e.start.dateTime) : null;
        const fecha = e.start?.date ?? (ini ? diaEn(ini) : "");
        if (!fecha) return [];
        const hora = ini
          ? new Intl.DateTimeFormat("es-ES", { timeZone: zona, hour: "2-digit", minute: "2-digit" }).format(ini)
          : undefined;
        // La descripción, sin el enlace que pone Kairo a sus propios eventos.
        const nota = (e.description ?? "").replace(/<[^>]+>/g, " ").replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim().slice(0, 300) || undefined;
        return [{ id: e.id ?? `${fecha}-${e.summary}`, titulo: e.summary!.slice(0, 120), fecha, hora, dias: entre(hoy, fecha), nota }];
      })
      .slice(0, 8),
  };
}
