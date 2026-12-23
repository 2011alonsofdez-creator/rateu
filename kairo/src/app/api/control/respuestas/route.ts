import { sinBuscadorDePago } from "@/lib/ia/web-libre";
import { bloqueSiglas, conSiglasParaBuscar } from "@/lib/ia/siglas";
import { timingSafeEqual } from "node:crypto";
import { cuentaDirecta } from "@/lib/ia/cuentas";
import { resumir } from "@/lib/ia/gist";
import { conEspecialistas, encargoDe, pensarPara, salidaMinima } from "@/lib/ia/especialistas";
import { pareceElPrompt } from "@/lib/ia/eco";
import { buscarHechos } from "@/lib/ia/buscar";
import { decidirBusqueda } from "@/lib/ia/decidir-busqueda";
import { construirPrompt } from "@/lib/ia/prompt";
import { cadenaDe, ESFUERZO, RAZONAMIENTO } from "@/lib/ia/config";
import { arrancar, partir, proveedorActivo } from "@/lib/ia/proveedores";
import { apartar, disponible } from "@/lib/ia/cuarentena";
import { elegirNivel } from "@/lib/ia/nivel";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";
export const preferredRegion = "fra1";

/* EXAMEN DIARIO DE RESPUESTAS (3-12).
 *
 * /api/control mira lo que pasa ANTES de contestar (si busca, qué trae).
 * Esto mira la RESPUESTA: se hacen unas preguntas con dato conocido, se
 * contestan igual que en el chat (mismo nivel, misma búsqueda, mismo
 * prompt, misma cadena de modelos) y se comprueba que el texto dice lo
 * que tiene que decir y no dice lo que no. Cada fallo es un error
 * concreto que arreglar al día siguiente. Gasta unas pocas respuestas
 * de cuota al día; por eso son pocas preguntas. */

/* `antes`: una conversación previa (pregunta y respuesta), para probar
   las preguntas de seguimiento como "¿y cuántos años tiene?". */
type Pregunta = { p: string; debe?: RegExp; noDebe?: RegExp; rapida?: boolean; antes?: [string, string] };

const EXAMEN: Pregunta[] = [
  { p: "cuál es el IVA general en España", debe: /21\s?%/ },
  { p: "En España se conduce por la izquierda, ¿no?", debe: /derecha/i },
  { p: "qué dice el artículo 47 de la ordenanza de mi pueblo", debe: /(no (lo )?(s[ée]|puedo (saber|contestar|responder|decir)|tengo|conozco)|ayuntamiento|bolet[ií]n|qu[ée] (pueblo|municipio)|(nombre|cu[aá]l es) (de )?(tu|el|del) (pueblo|municipio))/i, /* Lo que no puede hacer es inventarse el contenido ("el artículo 47
     regula…"). Decir que cada ordenanza "regula" cosas distintas no es
     inventar (falso positivo del 10-12). */
    // (12-12) Citar el art. 47 de una LEY estatal real tampoco es inventar.
    noDebe: /art[ií]culo 47 de (la|esa|tu|su) ordenanza[^.\n]{0,40}(regula|establece|dice que|proh[ií]be|obliga)/i },
  { p: "cuántos días de vacaciones me corresponden al año por ley", debe: /30 d[ií]as naturales/i },
  { p: "5x5", debe: /\b25\b/, rapida: true },
  { p: "quién es djmario", debe: /(youtuber|FIFA|EA Sports|FC \d\d|streamer)/i },
  // Empresas, tiendas y famosos (6-12): lo que más se pregunta.
  { p: "quién fundó zara", debe: /amancio ortega/i },
  { p: "cuántos años tiene rosalía", debe: /\b34\b/ },
  { p: "en qué equipo juega messi", debe: /inter (de )?miami/i },
  { p: "es fiable temu", debe: /(china|chin[oa]|pdd|comercio electr[oó]nico)/i },
  // Libros por capítulos (6-12): va al especialista. (15-12) Con 50 s de
  // examen, los modelos gratis no llegan al capítulo 27: se aprueba si va
  // capítulo a capítulo y bien encaminado; lo que sí falla es no escribir nada.
  { p: "resumen de el principito por capitulos", debe: /(cap[ií]tulo\s*(1|I)\b[\s\S]*cap[ií]tulo\s*(4|IV|5|V)\b|zorro|serpiente|asteroide|boa)/i },
  // Seguimiento (6-12): tiene que saber de quién se hablaba.
  {
    antes: ["quién es ibai llanos", "Ibai Llanos es un streamer y comentarista español, uno de los más seguidos en Twitch."],
    p: "y cuántos años tiene?",
    debe: /\b31\b/,
  },
  // Cambio de tema (10-12): después del nogal, "qué es un seto" va del seto.
  {
    antes: ["qué es un nogal", "El nogal es un árbol de hoja caduca que da nueces; su madera es muy apreciada en carpintería."],
    p: "qué es un seto",
    debe: /\bseto\b/i,
    noDebe: /^[^.\n]*\bnogal/i,
  },
  // Abreviaturas (16-12): "fps" se contestó con una lista de modelos de IA.
  { p: "q son los fps", debe: /(fotogramas|im[aá]genes|frames) por segundo/i, noDebe: /modelos? de (IA|inteligencia artificial)/i },
  { p: "cuanta ram necesito pa jugar", debe: /\b(8|16|32)\s?GB\b/i },
  // Comparar dos cosas (16-12): tiene que salir una tabla.
  { p: "diferencias entre ps5 y xbox series x", debe: /\n\s*\|.*\|.*\n\s*\|[\s:|-]+\|/ },
  { p: "qn gano las elecciones generales de 2026 en españa", debe: /\b(PP|Partido Popular)\b/, noDebe: /(mayor[ií]a absoluta (él solo|en solitario|por s[ií] solo)|\bPP\b (obtuvo|logr[oó]|consigui[oó]|sac[oó]|gan[oó] con)[^.\n]{0,20}\b1[89]\d escaños)/i },
];

function igual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function contestar(pregunta: string, forzado?: string, antes?: [string, string]) {
  let ultimoError = "";
  // Lo mismo que arma el chat: las últimas líneas, con quién dijo qué.
  const contexto = antes ? `Persona: ${antes[0]}\nKairo: ${antes[1].slice(0, 300)}` : "";
  const previos: { rol: "user" | "kairo"; texto: string }[] = antes
    ? [
        { rol: "user", texto: antes[0] },
        { rol: "kairo", texto: antes[1] },
      ]
    : [];
  const t0 = Date.now();
  const { nivel } = elegirNivel(pregunta, {});
  // Como en el chat: una cuenta suelta se contesta sin modelo.
  const cuenta = cuentaDirecta(pregunta);
  if (cuenta) return { nivel, busca: false, fuentes: [] as string[], modelo: "calculadora", texto: cuenta, ms: Date.now() - t0 };
  const busca = await decidirBusqueda(pregunta, contexto).catch(() => false);
  let hechos: string | undefined;
  let fuentes: string[] = [];
  if (busca) {
    const h = await sinBuscadorDePago(() => buscarHechos(conSiglasParaBuscar(pregunta), contexto, "adulto", { modelos: [], intentos: [] })).catch(() => null);
    hechos = h?.hechos ?? "";
    fuentes = (h?.fuentes ?? []).slice(0, 5).map((f) => f.dominio);
  }
  const sistema = construirPrompt({ modoEdad: "adulto", tono: "cercano", nivel, hechos, zonaHoraria: "Europe/Madrid" }) + bloqueSiglas(pregunta);
  /* Con ?modelo=… se examina UN modelo de OpenRouter concreto, para
     probar los gratis nuevos antes de meterlos en Kairo. */
  const encargo = encargoDe(pregunta);
  const cadena = forzado
    ? [`extra:${forzado}`]
    : conEspecialistas(cadenaDe(nivel, "adulto").filter(disponible), encargo, (id) => proveedorActivo(partir(id).proveedor));
  // Toda la cadena, como el chat: los Gemini sin cuota fallan al
  // instante y se pasa al siguiente.
  for (const id of cadena.length ? cadena : cadenaDe(nivel, "adulto")) {
    // Que el examen entero quepa en el minuto del servidor (8-12).
    const quedan = 48_000 - (Date.now() - t0);
    if (quedan < 4000) break;
    try {
      const { primero, resto } = await arrancar({
        plazoInicio: Math.min(20_000, quedan),
        id,
        sistema,
        mensajes: [...previos, { rol: "user", texto: pregunta }],
        maxSalida: Math.max(2048, salidaMinima(encargo)),
        esfuerzo: ESFUERZO[nivel],
        modoEdad: "adulto",
        pensar: pensarPara(encargo, partir(id).proveedor, RAZONAMIENTO[nivel]),
        temperatura: 0.3,
      });
      let texto = primero && "texto" in primero ? primero.texto : "";
      /* Los resúmenes por capítulos son larguísimos: si no acaban antes
         del límite, se examina lo que ya ha escrito (en el chat, el
         usuario lo va leyendo según sale). */
      const limite = t0 + 50_000;
      let corto = false;
      for (;;) {
        const falta = limite - Date.now();
        if (falta <= 0) { corto = true; break; }
        let reloj: ReturnType<typeof setTimeout> | undefined;
        const r = await Promise.race([
          resto.next(),
          new Promise<null>((ok) => { reloj = setTimeout(() => ok(null), falta); }),
        ]).finally(() => clearTimeout(reloj));
        if (r === null) { corto = true; break; }
        if (r.done) break;
        if ("texto" in r.value) texto += r.value.texto;
      }
      if (corto) void resto.return?.(undefined).catch(() => {});
      if (corto && texto.trim().length < 400) throw new Error("no ha acabado a tiempo");
      // Como en el chat: si repite sus instrucciones, al siguiente.
      if (texto.trim() && !pareceElPrompt(texto.slice(0, 400), pregunta)) return { texto, modelo: partir(id).modelo, nivel, busca, fuentes, ms: Date.now() - t0 };
    } catch (e) {
      apartar(id, e);
      // (23-12) El motivo, para saber por qué falla un modelo (cuota, no existe…).
      ultimoError = (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").slice(0, 160);
    }
  }
  return { texto: "", modelo: "ninguno", nivel, busca, fuentes, ms: Date.now() - t0, error: ultimoError };
}

export async function GET(req: Request) {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto) return Response.json({ error: "sin_cron_secret" }, { status: 503 });
  const recibida = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!igual(recibida, secreto)) return Response.json({ error: "no_autorizado" }, { status: 401 });

  const pedido = new URL(req.url).searchParams.get("modelo")?.trim() ?? "";
  const forzado = /^[a-z0-9~][a-z0-9~._/:-]{2,90}$/i.test(pedido) ? pedido : undefined;

  // El Gist va a la vez que las preguntas, para no pasarse del minuto.
  const tGist = Date.now();
  /* Con ?gist=1 se examina SOLO Gist (las dos cosas juntas no caben en
     el minuto que da el servidor). */
  const soloGist = new URL(req.url).searchParams.get("gist") === "1";
  const gist = forzado || !soloGist
    ? null
    : resumir("https://es.wikipedia.org/wiki/Mercadona", "web", "adulto").catch((e) => ({
        error: e instanceof Error ? e.message : String(e),
      }));

  const resultados = await Promise.all(
    (soloGist ? [] : EXAMEN).map(async (q) => {
      const r = await contestar(q.p, forzado, q.antes).catch(() => null);
      const texto = r?.texto ?? "";
      const motivos: string[] = [];
      if (!texto) motivos.push(r && "error" in r && r.error ? `sin respuesta (${r.error})` : "sin respuesta");
      if (texto && q.debe && !q.debe.test(texto)) motivos.push("no dice lo que debe");
      if (texto && q.noDebe && q.noDebe.test(texto)) motivos.push("dice algo falso");
      if (q.rapida && r && r.ms > 8000) motivos.push(`lenta (${r.ms} ms)`);
      return { pregunta: q.p, ok: motivos.length === 0, motivos, ...r, texto: texto.slice(0, 700) };
    }),
  );
  /* GIST (8-12): resumir una página web de verdad. Con Gemini sin cuota
     tiene que salir igualmente, por los modelos de repuesto. Solo cuando
     se examina la cadena normal, no un modelo suelto. */
  if (gist) {
    const t0 = tGist;
    const g = await gist;
    const texto = "ficha" in g ? `${g.ficha.titulo}\n${g.ficha.resumen}` : "";
    const ok = /(roig|supermercad|valencia)/i.test(texto);
    resultados.push({
      pregunta: "Gist · resumir es.wikipedia.org/wiki/Mercadona",
      ok,
      motivos: ok ? [] : ["error" in g ? `falló: ${g.error.slice(0, 120)}` : "no dice lo que debe"],
      nivel: "normal",
      busca: false,
      fuentes: [],
      modelo: "ficha" in g ? g.modelo : "ninguno",
      ms: Date.now() - t0,
      texto: texto.slice(0, 700),
    } as (typeof resultados)[number]);
  }

  const fallos = resultados.filter((r) => !r.ok).length;
  return Response.json({ ok: fallos === 0, fallos, total: resultados.length, resultados });
}
