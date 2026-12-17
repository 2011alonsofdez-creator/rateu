"use client";

import { useEffect, useRef, useState } from "react";
import { useUi } from "@/lib/i18n";
import { usePerfil } from "@/lib/perfil-cliente";
import { useCredits } from "@/lib/credits";
import { CREDITOS_NIVEL } from "@/lib/planes";
import { prepararArchivo, tamano } from "@/lib/archivos";
import { ADJUNTOS, ADJUNTOS_ACEPTADOS, type Adjunto } from "@/lib/tipos";
import type { Pregunta, Resultado, Tarjeta, Tipo } from "@/lib/ia/estudio";
import { Markdown } from "@/components/Markdown";
import { DescargarRespuesta } from "@/components/DescargarRespuesta";
import { RepasosCalendario } from "@/components/RepasosCalendario";
import { Arrow, Birrete, Check, Clip, Close, Documento, Esquema, Examen, Image as Foto, Mazo, Refresh, Trofeo } from "@/components/Icons";

/* MODO ESTUDIO (17-12).
 *
 * Pegas tus apuntes, subes el PDF o la foto de la pizarra, o escribes
 * solo el tema, y eliges: test, tarjetas o esquema. Lo último que hiciste
 * se queda en esta pestaña (sessionStorage) por si recargas; al cambiar
 * de cuenta se borra (ver cuenta-local.ts). */

const GUARDADO = "kairo.estudio";
type Guardado = { id: string; tipo: Tipo; titulo: string; creada_el: string };
const ACCION: { tipo: Tipo; Icono: typeof Examen; color: string; es: [string, string]; en: [string, string] }[] = [
  { tipo: "test", Icono: Examen, color: "var(--blue)", es: ["Test", "10 preguntas tipo examen, con la explicación de cada una"], en: ["Quiz", "10 exam-style questions, each explained"] },
  { tipo: "tarjetas", Icono: Mazo, color: "var(--green)", es: ["Tarjetas", "Dales la vuelta y repite las que no te sabes"], en: ["Flashcards", "Flip them and repeat the ones you miss"] },
  { tipo: "esquema", Icono: Esquema, color: "var(--gold)", es: ["Esquema", "El tema ordenado, para repasar y descargar"], en: ["Outline", "The topic organised, to review and download"] },
];

/* Ideas para empezar: un toque y el tema queda escrito. */
const IDEAS = {
  es: ["La fotosíntesis", "La Revolución francesa", "Ecuaciones de 2º grado", "El present perfect en inglés", "La célula", "La Generación del 27"],
  en: ["Photosynthesis", "The French Revolution", "Quadratic equations", "Spanish verb tenses", "The cell", "World War II"],
};

/* Mientras prepara: frases que van cambiando, para que se vea que trabaja. */
const MIENTRAS = {
  es: ["Leyendo tus apuntes…", "Buscando lo que más cae en el examen…", "Preparando las preguntas…", "Repasando que todo esté bien…"],
  en: ["Reading your notes…", "Finding what usually comes up in exams…", "Writing the questions…", "Double-checking everything…"],
};

const FALLOS: Record<string, { es: string; en: string }> = {
  demo: { es: "En la demo no se puede. Crea una cuenta gratis y pruébalo.", en: "Not available in the demo. Create a free account to try it." },
  sin_creditos: { es: "No te quedan créditos para esto.", en: "You don't have enough credits." },
  vacio: { es: "Pega tus apuntes, sube un archivo o escribe el tema.", en: "Paste your notes, upload a file or type the topic." },
  no_ha_salido: { es: "No ha salido bien esta vez. Vuelve a probar en un momento (no se te ha cobrado).", en: "It didn't work this time. Try again in a moment (you were not charged)." },
};

export default function EstudioPage() {
  const { lang } = useUi();
  const es = lang === "es";
  const perfil = usePerfil();
  const { sincronizar } = useCredits();

  const [texto, setTexto] = useState("");
  const [adjuntos, setAdjuntos] = useState<Adjunto[]>([]);
  const [aviso, setAviso] = useState<string>();
  const [trabajando, setTrabajando] = useState<Tipo | null>(null);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const subir = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);
  /* (17-12) Lo guardado en la cuenta: la lista de "Mis estudios" y cuál
     está abierto (va en la dirección, ?id=, para que el enlace de los
     repasos del calendario lo abra directamente). */
  const [guardados, setGuardados] = useState<Guardado[]>([]);
  const [idActual, setIdActual] = useState<string | null>(null);
  const [abriendo, setAbriendo] = useState(false);

  const ponerEnDireccion = (id: string | null) => {
    try {
      window.history.replaceState(null, "", id ? `/estudio?id=${id}` : "/estudio");
    } catch {
      /* da igual */
    }
  };

  const abrir = async (id: string) => {
    setAbriendo(true);
    const j = (await fetch(`/api/estudio?id=${id}`)
      .then((r) => r.json())
      .catch(() => null)) as { estudio?: { contenido?: Resultado } } | null;
    setAbriendo(false);
    if (j?.estudio?.contenido) {
      setResultado(j.estudio.contenido);
      setIdActual(id);
      ponerEnDireccion(id);
      window.scrollTo({ top: 0 });
    } else {
      setAviso(es ? "Ese estudio ya no existe." : "That study no longer exists.");
      ponerEnDireccion(null);
    }
  };

  const borrar = async (id: string) => {
    setGuardados((l) => l.filter((g) => g.id !== id));
    await fetch(`/api/estudio?id=${id}`, { method: "DELETE" }).catch(() => null);
  };

  // Al entrar: el que pide la dirección, o lo último de esta pestaña; y la lista.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (id && /^[0-9a-f-]{36}$/i.test(id)) void abrir(id);
    else {
      try {
        const g = JSON.parse(sessionStorage.getItem(GUARDADO) ?? "null");
        if (g?.resultado) setResultado(g.resultado);
        if (typeof g?.texto === "string") setTexto(g.texto);
        if (typeof g?.id === "string") setIdActual(g.id);
      } catch {
        /* nada guardado */
      }
    }
    if (!perfil.demo)
      fetch("/api/estudio")
        .then((r) => r.json())
        .then((j) => setGuardados(Array.isArray(j?.estudios) ? j.estudios : []))
        .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      if (resultado) sessionStorage.setItem(GUARDADO, JSON.stringify({ resultado, texto: texto.slice(0, 20000), id: idActual }));
    } catch {
      /* lleno o bloqueado: da igual */
    }
  }, [resultado, texto, idActual]);

  const anadirArchivos = async (lista: FileList | null) => {
    if (!lista) return;
    setAviso(undefined);
    const nuevos: Adjunto[] = [];
    for (const f of Array.from(lista).slice(0, ADJUNTOS.max - adjuntos.length)) {
      const r = await prepararArchivo(f);
      if (r.ok) nuevos.push({ ...r.adjunto, url: undefined, textoUrl: undefined });
      else
        setAviso(
          r.motivo === "grande"
            ? es ? `«${r.nombre}» es demasiado grande.` : `“${r.nombre}” is too big.`
            : es ? `«${r.nombre}» no se puede leer.` : `“${r.nombre}” can't be read.`,
        );
    }
    setAdjuntos((a) => [...a, ...nuevos].slice(0, ADJUNTOS.max));
    if (subir.current) subir.current.value = "";
  };

  const hacer = async (tipo: Tipo) => {
    if (!texto.trim() && !adjuntos.length) {
      setAviso(FALLOS.vacio[es ? "es" : "en"]);
      return;
    }
    setAviso(undefined);
    setTrabajando(tipo);
    const r = await fetch("/api/estudio", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ tipo, texto, adjuntos: adjuntos.map(({ nombre, tipo, datos, bytes }) => ({ nombre, tipo, datos, bytes })) }),
    }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { resultado?: Resultado; id?: string | null; error?: string; saldo?: { creditos: number; creditosExtra: number } } | null;
    setTrabajando(null);
    if (r?.ok && j?.resultado) {
      if (j.saldo) sincronizar(Number(j.saldo.creditos ?? 0), Number(j.saldo.creditosExtra ?? 0));
      setResultado(j.resultado);
      setIdActual(j.id ?? null);
      ponerEnDireccion(j.id ?? null);
      if (j.id) {
        const nuevo: Guardado = { id: j.id, tipo: j.resultado.tipo, titulo: j.resultado.titulo, creada_el: new Date().toISOString() };
        setGuardados((l) => [nuevo, ...l]);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setAviso((FALLOS[j?.error ?? ""] ?? FALLOS.no_ha_salido)[es ? "es" : "en"]);
    }
  };

  const coste = CREDITOS_NIVEL.normal;

  if (resultado) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <button
          onClick={() => {
            setResultado(null);
            setIdActual(null);
            ponerEnDireccion(null);
          }}
          className="rounded-lg px-2 py-1 text-[13px] text-muted transition hover:bg-panel-hi hover:text-fg"
        >
          <Arrow className="mr-1 inline h-3.5 w-3.5 rotate-180 align-[-2px]" />
          {es ? "Volver a mis apuntes" : "Back to my notes"}
        </button>
        {(() => {
          const a = ACCION.find((x) => x.tipo === resultado.tipo)!;
          const n = resultado.tipo === "test" ? resultado.preguntas.length : resultado.tipo === "tarjetas" ? resultado.tarjetas.length : 0;
          return (
            <div className="mt-3 flex items-center gap-3">
              <span
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border"
                style={{ background: `color-mix(in oklab, ${a.color} 12%, transparent)`, borderColor: `color-mix(in oklab, ${a.color} 30%, transparent)`, color: a.color }}
                aria-hidden
              >
                <a.Icono className="h-[22px] w-[22px]" />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: a.color }}>
                  {es ? a.es[0] : a.en[0]}
                  {n ? ` · ${n} ${resultado.tipo === "test" ? (es ? "preguntas" : "questions") : es ? "tarjetas" : "cards"}` : ""}
                </p>
                <h1 className="truncate text-[22px] font-semibold tracking-tight">{resultado.titulo}</h1>
              </div>
            </div>
          );
        })()}
        <div className="mt-6">
          {resultado.tipo === "test" && <Test preguntas={resultado.preguntas} es={es} />}
          {resultado.tipo === "tarjetas" && <Tarjetas tarjetas={resultado.tarjetas} es={es} />}
          {resultado.tipo === "esquema" && (
            <div className="rounded-2xl border border-line bg-panel p-5">
              <Markdown text={resultado.esquema} />
              <div className="mt-4 flex justify-end">
                <DescargarRespuesta texto={resultado.esquema} titulo={resultado.titulo} />
              </div>
            </div>
          )}
        </div>
        {!perfil.demo && <RepasosCalendario titulo={resultado.titulo} es={es} id={idActual} />}

        <p className="mt-10 text-[13px] font-medium text-muted">{es ? "¿Otra cosa con los mismos apuntes?" : "Something else with the same notes?"}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACCION.map((a) => (
            <button
              key={a.tipo}
              onClick={() => hacer(a.tipo)}
              disabled={trabajando !== null}
              className="rounded-xl border border-line bg-panel px-3.5 py-2 text-[13.5px] font-medium transition hover:border-line-hi hover:bg-panel-hi disabled:opacity-50"
            >
              <a.Icono className="mr-1.5 inline h-4 w-4 align-[-3px]" style={{ color: a.color }} />
              {trabajando === a.tipo ? (es ? "Preparando…" : "Preparing…") : (es ? a.es[0] : a.en[0])}
            </button>
          ))}
        </div>
        {aviso && <p className="mt-3 text-[13px] text-gold">{aviso}</p>}
      </div>
    );
  }

  const hayMaterial = texto.trim().length > 0 || adjuntos.length > 0;
  const accion = ACCION.find((a) => a.tipo === trabajando);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      {/* Cabecera con un fondo suave del color de Kairo */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-panel p-5 sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--acento), transparent 70%)" }}
        />
        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color-mix(in_oklab,var(--acento)_14%,transparent)] text-acento">
            <Birrete className="h-6 w-6" />
          </span>
          {/* "Estudio" en una de libro, en cursiva: se lee a la primera
              que esto va de estudiar, y queda serio, no de app de juegos. */}
          <h1 className="flex items-baseline gap-2 text-[25px] font-semibold tracking-tight sm:text-[28px]">
            Kairo
            <span className="font-display text-[33px] font-normal italic leading-none tracking-normal text-acento sm:text-[37px]">
              {es ? "Estudio" : "Study"}
            </span>
          </h1>
        </div>
        <p className="relative mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted">
          {es
            ? "Tus apuntes convertidos en un test, tarjetas para memorizar o un esquema. En unos 20 segundos."
            : "Your notes turned into a quiz, flashcards or an outline. In about 20 seconds."}
        </p>
        <ol className="relative mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-faint">
          {(es ? ["Pon tus apuntes o el tema", "Elige cómo estudiar", "¡A por el examen!"] : ["Add your notes or topic", "Choose how to study", "Ace the exam!"]).map((paso, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-line-hi text-[11px] font-semibold text-muted">{i + 1}</span>
              {paso}
            </li>
          ))}
        </ol>
      </div>

      {trabajando ? (
        /* Preparando: un panel que se ve que trabaja, en vez de un texto suelto */
        <div className="mt-6 rounded-3xl border border-line bg-panel p-6 text-center sm:p-8">
          <span
            className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border kairo-estudio-late"
            style={{ background: `color-mix(in oklab, ${accion?.color ?? "var(--acento)"} 12%, transparent)`, borderColor: `color-mix(in oklab, ${accion?.color ?? "var(--acento)"} 30%, transparent)`, color: accion?.color }}
            aria-hidden
          >
            {accion && <accion.Icono className="h-7 w-7" />}
          </span>
          <p className="mt-4 text-[16px] font-semibold">
            {es ? `Preparando tu ${accion?.es[0].toLowerCase()}…` : `Preparing your ${accion?.en[0].toLowerCase()}…`}
          </p>
          <FraseQueCambia frases={MIENTRAS[es ? "es" : "en"]} />
          <div className="mx-auto mt-5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
            <div className="kairo-estudio-barra h-full rounded-full" style={{ background: accion?.color ?? "var(--acento)" }} />
          </div>
        </div>
      ) : (
        <>
          {/* Los apuntes: el cuadro, los archivos y el botón de subir, juntos */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setEncima(true);
            }}
            onDragLeave={() => setEncima(false)}
            onDrop={(e) => {
              e.preventDefault();
              setEncima(false);
              anadirArchivos(e.dataTransfer.files);
            }}
            className={`mt-6 rounded-3xl border bg-panel transition ${encima ? "border-acento" : "border-line focus-within:border-line-hi"}`}
          >
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={7}
              placeholder={es ? "Pega aquí tus apuntes… o escribe solo el tema" : "Paste your notes here… or just type the topic"}
              className="block w-full resize-y rounded-t-3xl bg-transparent px-5 pt-5 pb-3 text-[15px] leading-relaxed outline-none placeholder:text-faint"
            />
            {adjuntos.length > 0 && (
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {adjuntos.map((a, i) => (
                  <span key={i} className="flex items-center gap-2 rounded-xl border border-line bg-[var(--bg)] px-2.5 py-1.5 text-[12.5px]">
                    {a.tipo.startsWith("image/") ? <Foto className="h-4 w-4 text-muted" /> : <Documento className="h-4 w-4 text-muted" />}
                    <span className="max-w-[160px] truncate">{a.nombre}</span>
                    <span className="text-faint">{tamano(a.bytes, lang)}</span>
                    <button onClick={() => setAdjuntos((l) => l.filter((_, j) => j !== i))} aria-label={es ? "Quitar" : "Remove"} className="text-faint hover:text-red">
                      <Close className="h-3.5 w-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2.5">
              <input ref={subir} type="file" multiple accept={ADJUNTOS_ACEPTADOS} className="hidden" onChange={(e) => anadirArchivos(e.target.files)} />
              <button
                onClick={() => subir.current?.click()}
                disabled={adjuntos.length >= ADJUNTOS.max}
                className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[13px] font-medium text-muted transition hover:bg-panel-hi hover:text-fg disabled:opacity-50"
              >
                <Clip className="h-4 w-4" />
                {es ? "Subir PDF, Word o foto" : "Upload PDF, Word or photo"}
              </button>
              <span className="hidden text-[12px] text-faint sm:inline">{es ? "o arrástralo aquí" : "or drop it here"}</span>
              {texto.length > 0 && (
                <span className="ml-auto text-[12px] text-faint">
                  {texto.length.toLocaleString(es ? "es-ES" : "en-GB")} {es ? "letras" : "characters"}
                </span>
              )}
            </div>
          </div>

          {/* Ideas para empezar, solo cuando aún no hay nada */}
          {!hayMaterial && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[12.5px] text-faint">{es ? "Prueba con:" : "Try:"}</span>
              {IDEAS[es ? "es" : "en"].map((idea) => (
                <button
                  key={idea}
                  onClick={() => setTexto(idea)}
                  className="rounded-full border border-line px-3 py-1 text-[12.5px] text-muted transition hover:border-line-hi hover:text-fg"
                >
                  {idea}
                </button>
              ))}
            </div>
          )}

          <p className="mt-7 text-[13px] font-medium text-muted">{es ? "¿Cómo quieres estudiarlo?" : "How do you want to study it?"}</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {ACCION.map((a) => (
              <button
                key={a.tipo}
                onClick={() => hacer(a.tipo)}
                disabled={perfil.demo}
                className={`group relative flex items-center gap-3 rounded-2xl border border-line bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-line-hi hover:bg-panel-hi disabled:pointer-events-none disabled:opacity-60 sm:flex-col sm:items-start ${hayMaterial ? "" : "opacity-80"}`}
              >
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition group-hover:scale-105"
                  style={{ background: `color-mix(in oklab, ${a.color} 12%, transparent)`, borderColor: `color-mix(in oklab, ${a.color} 30%, transparent)`, color: a.color }}
                  aria-hidden
                >
                  <a.Icono className="h-[22px] w-[22px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold">{es ? a.es[0] : a.en[0]}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-muted">{es ? a.es[1] : a.en[1]}</span>
                </span>
                <Arrow className="h-4 w-4 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-fg sm:absolute sm:right-4 sm:top-4" />
              </button>
            ))}
          </div>
          {aviso && <p className="mt-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-[13px] text-gold">{aviso}</p>}

          {/* Mis estudios: lo guardado, para volver otro día o desde el móvil */}
          {guardados.length > 0 && (
            <div className="mt-10">
              <p className="text-[13px] font-medium text-muted">
                {es ? "Mis estudios" : "My studies"} <span className="text-faint">· {guardados.length}</span>
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {guardados.map((g) => {
                  const a = ACCION.find((x) => x.tipo === g.tipo) ?? ACCION[0];
                  return (
                    <div key={g.id} className="group flex items-center gap-3 rounded-2xl border border-line bg-panel p-3 transition hover:border-line-hi hover:bg-panel-hi">
                      <button onClick={() => abrir(g.id)} disabled={abriendo} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border"
                          style={{ background: `color-mix(in oklab, ${a.color} 12%, transparent)`, borderColor: `color-mix(in oklab, ${a.color} 30%, transparent)`, color: a.color }}
                          aria-hidden
                        >
                          <a.Icono className="h-[18px] w-[18px]" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-[14px] font-medium">{g.titulo || (es ? a.es[0] : a.en[0])}</span>
                          <span className="block text-[12px] text-faint">
                            {es ? a.es[0] : a.en[0]} · {new Date(g.creada_el).toLocaleDateString(es ? "es-ES" : "en-GB", { day: "numeric", month: "short" })}
                          </span>
                        </span>
                      </button>
                      <button
                        onClick={() => borrar(g.id)}
                        aria-label={es ? "Borrar" : "Delete"}
                        className="rounded-lg p-1.5 text-faint opacity-0 transition hover:bg-panel hover:text-red focus:opacity-100 group-hover:opacity-100 max-sm:opacity-100"
                      >
                        <Close className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <p className="mt-4 text-center text-[12px] text-faint">
            {perfil.demo
              ? FALLOS.demo[es ? "es" : "en"]
              : es
                ? `Cada uno cuesta ${coste} créditos, como una pregunta en Núcleo · Si no sale, no se cobra`
                : `Each one costs ${coste} credits, like a Core question · If it fails, you're not charged`}
          </p>
        </>
      )}
    </div>
  );
}

/* Una frase que cambia cada pocos segundos mientras se prepara. */
function FraseQueCambia({ frases }: { frases: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => Math.min(n + 1, frases.length - 1)), 4500);
    return () => clearInterval(t);
  }, [frases.length]);
  return (
    <p key={i} className="kairo-tarjeta mt-1 text-[13.5px] text-muted">
      {frases[i]}
    </p>
  );
}

/* ---------- Test ---------- */

function Test({ preguntas, es }: { preguntas: Pregunta[]; es: boolean }) {
  const [lista, setLista] = useState(preguntas);
  const [elegidas, setElegidas] = useState<(number | null)[]>(() => preguntas.map(() => null));
  const contestadas = elegidas.filter((e) => e !== null).length;
  const bien = elegidas.filter((e, i) => e === lista[i]?.correcta).length;
  const acabado = contestadas === lista.length;
  const falladas = lista.filter((p, i) => elegidas[i] !== p.correcta);

  const empezar = (nuevas: Pregunta[]) => {
    setLista(nuevas);
    setElegidas(nuevas.map(() => null));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-4">
      <div className="sticky top-0 z-10 -mx-1 bg-[var(--bg)]/90 px-1 py-2 backdrop-blur">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted">{es ? `${contestadas} de ${lista.length} contestadas` : `${contestadas} of ${lista.length} answered`}</span>
          <span className="font-medium text-green">{es ? `${bien} bien` : `${bien} right`}</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-[var(--blue)] transition-all" style={{ width: `${(contestadas / lista.length) * 100}%` }} />
        </div>
      </div>
      {lista.map((p, i) => {
        const elegida = elegidas[i];
        return (
          <div key={`${i}-${p.p}`} className="rounded-2xl border border-line bg-panel p-4">
            <p className="text-[15px] font-medium leading-relaxed">
              <span className="text-faint">{i + 1}.</span> {p.p}
            </p>
            <div className="mt-3 grid gap-2">
              {p.opciones.map((o, k) => {
                const esta = elegida === k;
                const buena = k === p.correcta;
                const color =
                  elegida === null
                    ? "border-line hover:border-line-hi hover:bg-panel-hi"
                    : buena
                      ? "border-green bg-[color-mix(in_oklab,var(--green)_12%,transparent)]"
                      : esta
                        ? "border-red bg-[color-mix(in_oklab,var(--red)_12%,transparent)]"
                        : "border-line opacity-60";
                return (
                  <button
                    key={k}
                    disabled={elegida !== null}
                    onClick={() => setElegidas((e) => e.map((x, j) => (j === i ? k : x)))}
                    className={`rounded-xl border px-3 py-2 text-left text-[14px] transition ${color}`}
                  >
                    <span className="mr-2 font-semibold text-faint">{"ABCDE"[k]}</span>
                    {o}
                    {elegida !== null && buena && <Check className="ml-2 inline h-4 w-4 align-[-3px] text-green" />}
                    {esta && !buena && <Close className="ml-2 inline h-4 w-4 align-[-3px] text-red" />}
                  </button>
                );
              })}
            </div>
            {elegida !== null && p.explica && (
              <p className={`mt-3 text-[13.5px] leading-relaxed ${elegida === p.correcta ? "text-muted" : "text-fg"}`}>
                {elegida === p.correcta ? (es ? "¡Bien! " : "Right! ") : es ? "No era esa. " : "Not that one. "}
                {p.explica}
              </p>
            )}
          </div>
        );
      })}
      {acabado && (
        <div className="rounded-2xl border border-acento/40 bg-panel p-5 text-center">
          <p className="text-[28px] font-semibold">
            {bien}/{lista.length}
          </p>
          <p className="mt-1 text-[14px] text-muted">
            {bien === lista.length
              ? es ? "¡Perfecto! Te lo sabes." : "Perfect! You know it."
              : bien / lista.length >= 0.7
                ? es ? "Muy bien. Repasa las que has fallado." : "Well done. Review the ones you missed."
                : es ? "Todavía flojea. Repasa las falladas y vuelve a intentarlo." : "Still shaky. Review the misses and try again."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {falladas.length > 0 && (
              <button onClick={() => empezar(falladas)} className="rounded-lg bg-acento px-3.5 py-1.5 text-[13px] font-semibold text-on-accent hover:opacity-90">
                {es ? `Repetir las ${falladas.length} falladas` : `Retry the ${falladas.length} missed`}
              </button>
            )}
            <button onClick={() => empezar(preguntas)} className="rounded-lg border border-line px-3.5 py-1.5 text-[13px] hover:bg-panel-hi">
              {es ? "Empezar de nuevo" : "Start over"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- Tarjetas ---------- */

function Tarjetas({ tarjetas, es }: { tarjetas: Tarjeta[]; es: boolean }) {
  // La cola: las que no te sabes vuelven al final.
  const [cola, setCola] = useState(tarjetas);
  const [vuelta, setVuelta] = useState(false);
  const [sabidas, setSabidas] = useState(0);
  const actual = cola[0];

  const siguiente = (laSe: boolean) => {
    setVuelta(false);
    setCola((c) => (laSe ? c.slice(1) : [...c.slice(1), c[0]]));
    if (laSe) setSabidas((n) => n + 1);
  };
  const otraVez = () => {
    setCola([...tarjetas].sort(() => Math.random() - 0.5));
    setSabidas(0);
    setVuelta(false);
  };

  if (!actual) {
    return (
      <div className="rounded-2xl border border-acento/40 bg-panel p-6 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-gold/30 bg-gold/10 text-gold">
          <Trofeo className="h-7 w-7" />
        </span>
        <p className="mt-3 text-[15px] font-semibold">{es ? "¡Te las sabes todas!" : "You know them all!"}</p>
        <button onClick={otraVez} className="mt-4 rounded-lg border border-line px-3.5 py-1.5 text-[13px] hover:bg-panel-hi">
          {es ? "Repasarlas otra vez (mezcladas)" : "Review again (shuffled)"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between text-[13px]">
        <span className="text-muted">{es ? `Quedan ${cola.length}` : `${cola.length} left`}</span>
        <span className="font-medium text-green">{es ? `${sabidas} de ${tarjetas.length} sabidas` : `${sabidas} of ${tarjetas.length} known`}</span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-[var(--green)] transition-all" style={{ width: `${(sabidas / tarjetas.length) * 100}%` }} />
      </div>
      <button
        onClick={() => setVuelta((v) => !v)}
        className="mt-3 grid min-h-[220px] w-full place-items-center rounded-2xl border border-line bg-panel p-6 text-center transition hover:border-line-hi"
        aria-label={es ? "Dar la vuelta" : "Flip"}
      >
        <span key={vuelta ? "d" : "f"} className="kairo-tarjeta block">
          <span className="block text-[11.5px] font-semibold uppercase tracking-wider text-faint">
            {vuelta ? (es ? "Respuesta" : "Answer") : es ? "Pregunta" : "Question"}
          </span>
          <span className={`mt-3 block leading-relaxed ${vuelta ? "text-[16px]" : "text-[19px] font-semibold"}`}>{vuelta ? actual.dorso : actual.frente}</span>
          {!vuelta && <span className="mt-4 block text-[12.5px] text-faint">{es ? "Toca para ver la respuesta" : "Tap to see the answer"}</span>}
        </span>
      </button>
      {vuelta && (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={() => siguiente(false)} className="rounded-xl border border-line px-3 py-2.5 text-[14px] transition hover:border-red hover:text-red">
            <Refresh className="mr-1.5 inline h-4 w-4 align-[-3px]" />
            {es ? "Repasar" : "Again"}
          </button>
          <button onClick={() => siguiente(true)} className="rounded-xl border border-line px-3 py-2.5 text-[14px] transition hover:border-green hover:text-green">
            <Check className="mr-1.5 inline h-4 w-4 align-[-3px]" />
            {es ? "Me la sé" : "Got it"}
          </button>
        </div>
      )}
    </div>
  );
}
