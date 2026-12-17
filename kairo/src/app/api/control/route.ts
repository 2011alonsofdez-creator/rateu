import { timingSafeEqual } from "node:crypto";
import { buscarHechos, type Diario } from "@/lib/ia/buscar";
import { decidirBusqueda } from "@/lib/ia/decidir-busqueda";
import { clienteAdmin } from "@/lib/supabase/admin";
import { datosDeMapa } from "@/lib/ia/mapas";
import { enlacesDe, leerEnlaces } from "@/lib/ia/enlaces";
import { leerEvento } from "@/lib/google/evento";
import { estudiar } from "@/lib/ia/estudio";
import { tituloConIA } from "@/lib/ia/titulo-ia";
import { datosAlDia } from "@/lib/ia/al-dia";
import { sinBuscadorDePago } from "@/lib/ia/web-libre";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL, hasSupabase } from "@/lib/supabase/config";
import { hayGoogleMaps } from "@/lib/ia/google-places";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";
export const preferredRegion = "fra1";

/* EL CONTROL DIARIO DE LA BÚSQUEDA (25-11).
 *
 * Cada mañana GitHub (control-diario.yml) llama aquí con la contraseña
 * de los relojes (CRON_SECRET) y Kairo se hace a sí misma unas
 * preguntas de control: ¿decide buscar cuando toca? ¿lo que encuentra
 * habla de lo preguntado? Si alguna falla, la ejecución sale en rojo y
 * GitHub manda un correo. Así un "no busca" o un "trae otra persona" se
 * ve el mismo día, sin esperar a que lo pille alguien en el chat.
 *
 * No contesta con ningún modelo (eso gastaría cuota): mira lo que llega
 * ANTES de contestar, que es donde estaban los fallos de verdad. */

type Control = { pregunta: string; busca: boolean; debe?: RegExp };

const CONTROLES: Control[] = [
  { pregunta: "quién es djmario", busca: true, debe: /djmar+i+o/i },
  // 11-12: "situación actual de…" no buscaba sin el clasificador de Gemini.
  { pregunta: "cual es la situacion actual de anas andaloussi", busca: true, debe: /andaloussi/i },
  { pregunta: "q sabes de ibai", busca: true, debe: /ibai/i },
  { pregunta: "cuántos subs tiene auronplay", busca: true, debe: /auron/i },
  { pregunta: "reseñas gta 6", busca: true, debe: /gta|grand theft/i },
  { pregunta: "quién ganó el último gran premio de fórmula 1", busca: true, debe: /f(ó|o)rmula|gran premio|\bgp\b/i },
  { pregunta: "precio del euríbor hoy", busca: true, debe: /eur(í|i)bor/i },
  { pregunta: "plazo para presentar la declaración de la renta", busca: true, debe: /renta/i },
  { pregunta: "resumen del principito por capitulos", busca: true, debe: /principito/i },
  { pregunta: "qn gano las elecciones", busca: true, debe: /elecciones/i },
  { pregunta: "cuántos empleados tiene amazon", busca: true, debe: /amazon/i },
  { pregunta: "es fiable temu", busca: true, debe: /temu/i },
  { pregunta: "edad de rosalía", busca: true, debe: /rosal(í|i)a/i },
  { pregunta: "con quién sale shakira", busca: true, debe: /shakira/i },
  { pregunta: "es seguro comprar en shein", busca: true, debe: /shein/i },
  { pregunta: "quién fundó mercadona", busca: true, debe: /mercadona/i },
  { pregunta: "escríbeme un poema corto sobre el otoño", busca: false },
  { pregunta: "calcula el 15% de 240", busca: false },
  { pregunta: "5x5", busca: false },
  { pregunta: "como se dice perro en ingles", busca: false },
  { pregunta: "q dia es hoy", busca: false },
];

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const resultados = await Promise.all(
    CONTROLES.map(async (c) => {
      const t = Date.now();
      const busca = await decidirBusqueda(c.pregunta).catch(() => false);
      let encontrado = false;
      let fuentes: string[] = [];
      let modelo = "";
      let intentos: Diario["intentos"] = [];
      if (busca && c.busca) {
        const diario: Diario = { modelos: [], intentos: [] };
        const h = await sinBuscadorDePago(() => buscarHechos(c.pregunta, "", "adulto", diario)).catch(() => null);
        encontrado = Boolean(h && c.debe?.test(h.hechos));
        fuentes = (h?.fuentes ?? []).map((f) => f.dominio).slice(0, 8);
        modelo = h?.modelo ?? "";
        intentos = diario.intentos.map((i) => ({ ...i, resultado: i.resultado.slice(0, 160) }));
      }
      const ok = busca === c.busca && (!c.busca || encontrado);
      return { pregunta: c.pregunta, ok, busca, deberia_buscar: c.busca, encontrado, fuentes, modelo, ms: Date.now() - t, intentos };
    }),
  );

  const fallos = resultados.filter((r) => !r.ok).length;
  /* Qué buscadores con clave ve el servidor (solo si están, nunca el valor). */
  const clave = process.env.TAVILY_API_KEY?.trim() ?? "";
  let tavilyEstado: number | string = "sin_clave";
  let tavilyResultados = 0;
  if (clave) {
    try {
      const r = await fetch("https://api.tavily.com/search", {
        method: "POST",
        signal: AbortSignal.timeout(8000),
        headers: { "content-type": "application/json", authorization: `Bearer ${clave}` },
        body: JSON.stringify({ query: "plazo declaración de la renta", max_results: 2 }),
        cache: "no-store",
      });
      tavilyEstado = r.status;
      if (r.ok) tavilyResultados = (((await r.json()) as { results?: unknown[] }).results ?? []).length;
    } catch (e) {
      tavilyEstado = String(e).slice(0, 80);
    }
  }
  const buscadores = {
    tavily: Boolean(clave),
    tavily_estado: tavilyEstado,
    tavily_resultados: tavilyResultados,
    // Solo el formato (empieza por "tvly-"), nunca la clave.
    tavily_formato_ok: clave.startsWith("tvly-"),
    brave: Boolean(process.env.BRAVE_SEARCH_KEY?.trim()),
  };
  /* Los pulgares de las últimas 24 h, por modo: así cada mañana se ve
     qué modo gusta y cuál no. Solo cuentas, sin preguntas ni respuestas. */
  const votos: Record<string, { buenas: number; malas: number }> = {};
  try {
    const admin = clienteAdmin();
    if (admin) {
      const { data } = await admin
        .from("rastro")
        .select("evento, ruta")
        .in("evento", ["respuesta_buena", "respuesta_mala"])
        .gte("creado_el", new Date(Date.now() - 86_400_000).toISOString())
        .limit(5000);
      for (const f of (data ?? []) as { evento: string; ruta: string }[]) {
        const modo = f.ruta.split("/")[2] || "?";
        votos[modo] ??= { buenas: 0, malas: 0 };
        if (f.evento === "respuesta_buena") votos[modo].buenas++;
        else votos[modo].malas++;
      }
    }
  } catch {
    /* sin votos no pasa nada */
  }
  /* El conector de mapas (12-12): que OpenStreetMap y el calculador de
     rutas contestan desde el servidor de verdad. */
  const antesMapa = Date.now();
  const deMapa = await datosDeMapa("cuanto se tarda de Madrid a Toledo en coche").catch(() => null);
  const mapa = {
    ok: Boolean(deMapa && /km y/.test(deMapa.hechos)),
    ms: Date.now() - antesMapa,
    // ¿Está puesta la clave de Google Maps (fotos, estrellas, mapa real)?
    google: hayGoogleMaps(),
    embed: Boolean(deMapa?.embed),
    texto: deMapa?.hechos.slice(0, 400) ?? "sin datos",
  };
  // Una foto gratis (Wikimedia) de un sitio conocido.
  const sagrada = await datosDeMapa("donde esta la sagrada familia").catch(() => null);
  const foto = sagrada?.lugares?.[0]?.foto ?? null;
  // "X más cercano a un sitio" (12-12): el McDonald's más cercano al Bernabéu.
  const mcd = await datosDeMapa("donde esta el mcdonalds mas cercano al santiago bernabeu").catch(() => null);
  const cercaDeSitio = mcd?.lugares?.length ? `${mcd.lugares.length} sitio(s); el primero: ${mcd.lugares[0].titulo} a ${mcd.lugares[0].distancia ?? "?"}` : "ninguno";
  /* Leer un enlace pegado en el chat (15-12). */
  const antesWeb = Date.now();
  const web = await leerEnlaces(enlacesDe("resúmeme esto: https://es.wikipedia.org/wiki/Mercadona")).catch(() => null);
  const enlace = {
    ok: Boolean(web && web.leidas === 1 && /Mercadona/i.test(web.bloque)),
    ms: Date.now() - antesWeb,
    letras: web?.bloque.length ?? 0,
    texto: web?.bloque.slice(0, 300) ?? "null",
  };
  /* Compartir conversaciones (15-12): que la función de la migración
     0029 existe y contesta (con un enlace inventado: lista vacía). */
  let compartir = "sin Supabase";
  if (hasSupabase) {
    const anonimo = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: filas, error } = await anonimo.rpc("leer_compartida", { p_token: "enlace-de-prueba-que-no-existe" });
    compartir = error ? `ERROR: ${error.code ?? ""} ${error.message.slice(0, 120)}` : `ok (${Array.isArray(filas) ? filas.length : "?"} filas)`;
  }
  // Modo estudio (17-12): un test de unos apuntes cortos, a la vez que lo demás.
  const estudioP = estudiar(
    "test",
    "La fotosíntesis es el proceso por el que las plantas fabrican su alimento (glucosa) a partir de dióxido de carbono y agua, usando la energía de la luz. Ocurre en los cloroplastos, gracias a la clorofila. Tiene dos fases: la luminosa, en los tilacoides, donde se libera oxígeno, y la oscura o ciclo de Calvin, en el estroma, donde se fija el CO2.",
    [],
    "adolescente",
    30_000,
  );
  estudioP.catch(() => {});
  // El título corto de los chats (16-12).
  const titulos = await Promise.all(
    ["cuantos fps necesito pa jugar bien al fortnite", "me ha llegado una multa de la dgt por ir a 70 en una via de 50 q hago", "resumen del principito por capitulos"].map((q) =>
      tituloConIA(q).catch(() => null),
    ),
  );
  // El tiempo y el cambio de moneda, puestos por defecto (16-12).
  const [tiempo, cambio] = await Promise.all([
    datosAlDia("va a llover mañana en Sevilla?", null),
    datosAlDia("cuantos dolares son 50 euros", null),
  ]);
  // Apuntar en el calendario (17-12): solo se lee el evento, no se apunta nada.
  const apuntar: string[] = [];
  for (const q of ["apúntame el examen de mates el jueves a las 10", "mete en mi agenda el cumple de Lucía el 3 de enero", "apunta el dentista de 5 a 6 de la tarde pasado mañana"]) {
    const ev = await leerEvento(q, "Europe/Madrid").catch(() => null);
    apuntar.push(ev ? `${ev.titulo} · ${ev.fecha}${ev.hora ? ` ${ev.hora} (${ev.duracion} min)` : " todo el día"}` : "null");
  }
  let estudio = "null";
  try {
    const { resultado, modelo, motivos } = await estudioP;
    estudio = resultado.tipo === "test" ? `${resultado.preguntas.length} preguntas (${modelo}${motivos.length ? `; antes: ${motivos.join(" | ")}` : ""}) · 1ª: ${resultado.preguntas[0].p} → ${resultado.preguntas[0].opciones[resultado.preguntas[0].correcta]}` : "tipo raro";
  } catch (e) {
    estudio = `ERROR ${e instanceof Error ? e.message : ""}`;
  }
  // Fútbol y festivos (17-12).
  const [futbolMadrid, tablaLiga, festivosMadrid] = await Promise.all([
    datosAlDia("cómo quedó el madrid en su último partido", null),
    datosAlDia("clasificación de la liga", null),
    datosAlDia("cuál es el próximo festivo en madrid", null),
  ]);
  const resumen = (d: Awaited<ReturnType<typeof datosAlDia>>, n: number) => (d ? `${d.tipo}: ${d.hechos.split("\n").slice(1, 1 + n).join(" · ")}` : "null");
  // Depuración temporal del marcador de ESPN (17-12).
  const prueba = async (url: string) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch((e) => ({ ok: false, status: String(e).slice(0, 60) }) as const);
    if (!("json" in r)) return `fallo ${r.status}`;
    const j = (await r.json().catch(() => null)) as { events?: { date?: string; name?: string }[] } | null;
    return `${r.status} · ${j?.events?.length ?? "sin events"} · ${j?.events?.[0]?.name ?? ""} ${j?.events?.[0]?.date ?? ""}`;
  };
  const hoyE = new Date();
  const f8 = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");
  const equiposEsp = (await fetch("https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/teams", { signal: AbortSignal.timeout(8000) })
    .then((r) => r.json())
    .catch(() => null)) as { sports?: { leagues?: { teams?: { team?: { id?: string; displayName?: string } }[] }[] }[] } | null;
  const lista = equiposEsp?.sports?.[0]?.leagues?.[0]?.teams ?? [];
  const rm = lista.find((t) => t.team?.displayName === "Real Madrid")?.team?.id ?? "?";
  const sched = async (url: string) => {
    const r = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
    if (!r) return "fallo";
    const j = (await r.json().catch(() => null)) as { events?: { date?: string; name?: string; competitions?: { status?: { type?: { state?: string } } }[] }[] } | null;
    const ev = j?.events ?? [];
    const ult = ev.filter((e) => e.competitions?.[0]?.status?.type?.state === "post").slice(-1)[0];
    return `${r.status} · ${ev.length} · último jugado: ${ult?.name ?? "-"} ${ult?.date ?? ""} · primero: ${ev[0]?.name ?? ""} ${ev[0]?.date ?? ""}`;
  };
  const espn = [
    `equipos ${lista.length}, RM id ${rm}`,
    await prueba(`https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/scoreboard?dates=${f8(new Date(hoyE.getTime() - 3 * 864e5))}`),
    await sched(`https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/teams/${rm}/schedule`),
    await sched(`https://site.api.espn.com/apis/site/v2/sports/soccer/esp.1/teams/${rm}/schedule?fixture=true`),
    await sched(`https://site.api.espn.com/apis/site/v2/sports/soccer/all/teams/${rm}/schedule`),
  ];
  const deportes = { espn: espn.join(" || "), futbol: resumen(futbolMadrid, 4), tabla: resumen(tablaLiga, 4), festivos: resumen(festivosMadrid, 3) };
  const alDia = {
    tiempo: tiempo?.hechos.split("\n").slice(0, 4).join(" · ") ?? "null",
    cambio: cambio?.hechos.split("\n").slice(0, 4).join(" · ") ?? "null",
  };
  return Response.json({ ok: fallos === 0, fallos, total: resultados.length, buscadores, votos, mapa: { ...mapa, foto, cercaDeSitio, textoCerca: mcd?.hechos.slice(0, 400) ?? "null" }, enlace, compartir, titulos, apuntar, estudio, deportes, alDia, resultados });
}
