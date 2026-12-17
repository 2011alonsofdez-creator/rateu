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
import { Birrete } from "@/components/Icons";

/* MODO ESTUDIO (17-12).
 *
 * Pegas tus apuntes, subes el PDF o la foto de la pizarra, o escribes
 * solo el tema, y eliges: test, tarjetas o esquema. Lo último que hiciste
 * se queda en esta pestaña (sessionStorage) por si recargas; al cambiar
 * de cuenta se borra (ver cuenta-local.ts). */

const GUARDADO = "kairo.estudio";
const ACCION: { tipo: Tipo; emoji: string; es: [string, string]; en: [string, string] }[] = [
  { tipo: "test", emoji: "📝", es: ["Test", "10 preguntas con la explicación"], en: ["Quiz", "10 questions with explanations"] },
  { tipo: "tarjetas", emoji: "🃏", es: ["Tarjetas", "Para memorizar, dándoles la vuelta"], en: ["Flashcards", "Flip them to memorise"] },
  { tipo: "esquema", emoji: "🗂️", es: ["Esquema", "El tema ordenado para repasar"], en: ["Outline", "The topic, organised to review"] },
];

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

  // Lo último que hiciste, por si recargas la página.
  useEffect(() => {
    try {
      const g = JSON.parse(sessionStorage.getItem(GUARDADO) ?? "null");
      if (g?.resultado) setResultado(g.resultado);
      if (typeof g?.texto === "string") setTexto(g.texto);
    } catch {
      /* nada guardado */
    }
  }, []);
  useEffect(() => {
    try {
      if (resultado) sessionStorage.setItem(GUARDADO, JSON.stringify({ resultado, texto: texto.slice(0, 20000) }));
    } catch {
      /* lleno o bloqueado: da igual */
    }
  }, [resultado, texto]);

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
    const j = (await r?.json().catch(() => null)) as { resultado?: Resultado; error?: string; saldo?: { creditos: number; creditosExtra: number } } | null;
    setTrabajando(null);
    if (r?.ok && j?.resultado) {
      if (j.saldo) sincronizar(Number(j.saldo.creditos ?? 0), Number(j.saldo.creditosExtra ?? 0));
      setResultado(j.resultado);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setAviso((FALLOS[j?.error ?? ""] ?? FALLOS.no_ha_salido)[es ? "es" : "en"]);
    }
  };

  const coste = CREDITOS_NIVEL.normal;

  if (resultado) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setResultado(null)}
            className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-muted transition hover:bg-panel-hi hover:text-fg"
          >
            ← {es ? "Mis apuntes" : "My notes"}
          </button>
          <h1 className="min-w-0 flex-1 truncate text-[20px] font-semibold tracking-tight">{resultado.titulo}</h1>
        </div>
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
        <p className="mt-8 text-[13px] text-faint">{es ? "¿Otra cosa con los mismos apuntes?" : "Something else with the same notes?"}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ACCION.map((a) => (
            <button
              key={a.tipo}
              onClick={() => hacer(a.tipo)}
              disabled={trabajando !== null}
              className="rounded-lg border border-line px-3 py-1.5 text-[13px] transition hover:bg-panel-hi disabled:opacity-50"
            >
              {a.emoji} {trabajando === a.tipo ? (es ? "Preparando…" : "Preparing…") : (es ? a.es[0] : a.en[0])}
            </button>
          ))}
        </div>
        {aviso && <p className="mt-3 text-[13px] text-gold">{aviso}</p>}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-10">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-panel text-acento">
          <Birrete className="h-5 w-5" />
        </span>
        <h1 className="text-[24px] font-semibold tracking-tight">
          Kairo <span className="font-mono text-[21px] font-medium tracking-tight text-acento">{es ? "Estudio" : "Study"}</span>
        </h1>
      </div>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
        {es
          ? "Pega tus apuntes, sube el PDF, el Word o una foto de la pizarra (o escribe solo el tema) y Kairo te prepara un test, tarjetas para memorizar o un esquema."
          : "Paste your notes, upload a PDF, Word file or a photo of the board (or just type the topic) and Kairo makes you a quiz, flashcards or an outline."}
      </p>

      <textarea
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        rows={8}
        placeholder={es ? "Pega aquí tus apuntes… o escribe el tema: «la Revolución francesa», «ecuaciones de 2º grado»" : "Paste your notes here… or type the topic"}
        className="mt-6 w-full resize-y rounded-2xl border border-line bg-panel p-4 text-[14.5px] leading-relaxed outline-none transition placeholder:text-faint focus:border-line-hi"
      />

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input ref={subir} type="file" multiple accept={ADJUNTOS_ACEPTADOS} className="hidden" onChange={(e) => anadirArchivos(e.target.files)} />
        <button
          onClick={() => subir.current?.click()}
          disabled={adjuntos.length >= ADJUNTOS.max}
          className="rounded-lg border border-line px-3 py-1.5 text-[13px] text-muted transition hover:bg-panel-hi hover:text-fg disabled:opacity-50"
        >
          📎 {es ? "Subir archivo o foto" : "Upload file or photo"}
        </button>
        {adjuntos.map((a, i) => (
          <span key={i} className="flex items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 py-1 text-[12.5px]">
            <span className="max-w-[180px] truncate">{a.nombre}</span>
            <span className="text-faint">{tamano(a.bytes, lang)}</span>
            <button onClick={() => setAdjuntos((l) => l.filter((_, j) => j !== i))} aria-label={es ? "Quitar" : "Remove"} className="text-faint hover:text-red">
              ✕
            </button>
          </span>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {ACCION.map((a) => (
          <button
            key={a.tipo}
            onClick={() => hacer(a.tipo)}
            disabled={trabajando !== null || perfil.demo}
            className="rounded-2xl border border-line bg-panel p-4 text-left transition hover:border-line-hi hover:bg-panel-hi disabled:opacity-60"
          >
            <span className="text-[22px]" aria-hidden>
              {a.emoji}
            </span>
            <p className="mt-2 text-[15px] font-semibold">{trabajando === a.tipo ? (es ? "Preparando…" : "Preparing…") : es ? a.es[0] : a.en[0]}</p>
            <p className="mt-0.5 text-[13px] text-muted">{es ? a.es[1] : a.en[1]}</p>
          </button>
        ))}
      </div>
      <p className="mt-3 text-[12.5px] text-faint">
        {perfil.demo
          ? FALLOS.demo[es ? "es" : "en"]
          : es
            ? `Cada uno cuesta ${coste} créditos, como una pregunta en Núcleo. Si no sale, no se cobra.`
            : `Each one costs ${coste} credits, like a Core question. If it fails, you're not charged.`}
      </p>
      {trabajando && <p className="mt-3 text-[13.5px] text-muted">{es ? "Leyendo tus apuntes… tarda unos 20 segundos." : "Reading your notes… about 20 seconds."}</p>}
      {aviso && <p className="mt-3 text-[13px] text-gold">{aviso}</p>}
    </div>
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
      <p className="text-[13px] text-faint">
        {es ? `${contestadas} de ${lista.length} contestadas · ${bien} bien` : `${contestadas} of ${lista.length} answered · ${bien} right`}
      </p>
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
                    {elegida !== null && buena && <span className="ml-2 text-green">✓</span>}
                    {esta && !buena && <span className="ml-2 text-red">✗</span>}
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
        <p className="text-[28px]">🎉</p>
        <p className="mt-1 text-[15px] font-semibold">{es ? "¡Te las sabes todas!" : "You know them all!"}</p>
        <button onClick={otraVez} className="mt-4 rounded-lg border border-line px-3.5 py-1.5 text-[13px] hover:bg-panel-hi">
          {es ? "Repasarlas otra vez (mezcladas)" : "Review again (shuffled)"}
        </button>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[13px] text-faint">
        {es ? `${sabidas} de ${tarjetas.length} sabidas · quedan ${cola.length}` : `${sabidas} of ${tarjetas.length} known · ${cola.length} left`}
      </p>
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
            {es ? "😕 Repasar" : "😕 Again"}
          </button>
          <button onClick={() => siguiente(true)} className="rounded-xl border border-line px-3 py-2.5 text-[14px] transition hover:border-green hover:text-green">
            {es ? "✓ Me la sé" : "✓ Got it"}
          </button>
        </div>
      )}
    </div>
  );
}
