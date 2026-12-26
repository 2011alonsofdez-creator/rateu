import { timingSafeEqual } from "node:crypto";
import { buscarHechos, type Diario } from "@/lib/ia/buscar";
import { buscadorPagadoApagado, modeloDeBusqueda } from "@/lib/ia/buscar-web";
import { claveExtra, EXTRA_URL, esOpenRouter } from "@/lib/ia/proveedores";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/* ¿POR QUÉ NO BUSCA EL CHAT? (26-12)
 *
 * El control de cada mañana busca por el camino de las pruebas (sin
 * Gemini ni buscador de pago) y sale verde, pero el chat de la gente
 * sacaba "no he podido buscar: cuota agotada". Esto hace UNA búsqueda
 * por el camino del chat, el de verdad, y devuelve el diario paso a paso:
 * qué modelo se probó, cuánto tardó y por qué falló. Detrás de
 * CRON_SECRET. Puede gastar una búsqueda de pago (céntimos). */

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const cuerpo = (await req.json().catch(() => null)) as { pregunta?: string } | null;
  const pregunta = (cuerpo?.pregunta ?? "").trim().slice(0, 300) || "películas de navidad para ver en familia";
  const diario: Diario = { modelos: [], intentos: [] };
  const t = Date.now();
  const h = await buscarHechos(pregunta, "", "adulto", diario).catch((e) => ({ error: String(e).slice(0, 200) }));
  const hallazgo = h && "busco" in h ? h : null;
  /* Qué le falta a cada buscador, sin enseñar ninguna clave. */
  let ddg: number | string = "?";
  let ddgResultados = 0;
  try {
    const r = await fetch("https://html.duckduckgo.com/html/", {
      method: "POST",
      signal: AbortSignal.timeout(6000),
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      },
      body: new URLSearchParams({ q: pregunta, kl: "es-es" }).toString(),
      cache: "no-store",
    });
    ddg = r.status;
    ddgResultados = ((await r.text()).match(/class="result__a"/g) ?? []).length;
  } catch (e) {
    ddg = String(e).slice(0, 80);
  }
  /* Buscadores gratis sin clave: ¿cuáles deja entrar Vercel? (26-12) */
  const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
  const q = encodeURIComponent(pregunta);
  const probar = async (url: string, patron: RegExp) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { "user-agent": UA, "accept-language": "es-ES,es;q=0.9" }, cache: "no-store" });
      const t = await r.text();
      return { estado: r.status, resultados: (t.match(patron) ?? []).length };
    } catch (e) {
      return { estado: String(e).slice(0, 60), resultados: 0 };
    }
  };
  const [bingRss, ddgLite, mojeek, startpage] = await Promise.all([
    probar(`https://www.bing.com/search?format=rss&setlang=es&cc=ES&q=${q}`, /<item>/g),
    probar(`https://lite.duckduckgo.com/lite/?q=${q}&kl=es-es`, /class=['"]result-link['"]/g),
    probar(`https://www.mojeek.com/search?q=${q}&lb=es`, /class="ob"/g),
    probar(`https://www.startpage.com/do/search?q=${q}&language=espanol`, /class="[^"]*result-link/g),
  ]);
  const motores = {
    gratis: { bingRss, ddgLite, mojeek, startpage },
    pagado: {
      apagadoAMano: buscadorPagadoApagado(),
      hayClaveOpenRouter: Boolean(claveExtra()),
      urlEsOpenRouter: esOpenRouter(EXTRA_URL()),
      modelo: modeloDeBusqueda() || null,
    },
    duckduckgo: { estado: ddg, resultados: ddgResultados },
    hayClaveClaude: Boolean(process.env.ANTHROPIC_API_KEY?.trim()),
  };
  return Response.json({
    motores,
    pregunta,
    ms: Date.now() - t,
    busco: hallazgo?.busco ?? false,
    modelo: hallazgo?.modelo ?? null,
    fuentes: (hallazgo?.fuentes ?? []).map((f) => f.dominio).slice(0, 10),
    caracteres: hallazgo?.hechos.length ?? 0,
    error: h && "error" in h ? h.error : null,
    modelosProbados: diario.modelos,
    intentos: diario.intentos.map((i) => ({ ...i, resultado: i.resultado.slice(0, 220) })),
  });
}
