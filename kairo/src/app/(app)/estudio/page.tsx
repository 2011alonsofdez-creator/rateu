"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useUi } from "@/lib/i18n";
import { usePerfil } from "@/lib/perfil-cliente";
import { useCredits } from "@/lib/credits";
import { CREDITOS_NIVEL } from "@/lib/planes";
import { prepararArchivo, tamano } from "@/lib/archivos";
import { ADJUNTOS, ADJUNTOS_ACEPTADOS, type Adjunto } from "@/lib/tipos";
import type { Resultado, Tipo } from "@/lib/ia/estudio";
import { Markdown } from "@/components/Markdown";
import { DescargarRespuesta } from "@/components/DescargarRespuesta";
import { RepasosCalendario } from "@/components/RepasosCalendario";
import dynamic from "next/dynamic";
import { BotonCompartir } from "@/components/estudio/Compartir";
import { ProgresoEstudio } from "@/components/estudio/Progreso";
import { RepasoDeHoy } from "@/components/estudio/Repaso";
import { ExamenesProximos } from "@/components/estudio/ExamenesProximos";

import type { Correccion } from "@/lib/ia/corregir";
import type { AlResponder, ProgresoTarjetas, ProgresoTest } from "@/components/estudio/Juego";
import { Arrow, Birrete, Check, Clip, Close, Documento, Esquema, Examen, Image as Foto, Mazo } from "@/components/Icons";

/* (24-12) Lo que solo sale DESPUÉS de generar algo (los juegos, el modo
   examen, la corrección, el panel de compartir) se descarga cuando hace
   falta, no al abrir Estudio. */
const Tarjetas = dynamic(() => import("@/components/estudio/Juego").then((m) => m.Tarjetas));
const Test = dynamic(() => import("@/components/estudio/Juego").then((m) => m.Test));
const ModoExamen = dynamic(() => import("@/components/estudio/Examen").then((m) => m.Examen));
const VerCorreccion = dynamic(() => import("@/components/estudio/Correccion").then((m) => m.VerCorreccion));
const PanelCompartir = dynamic(() => import("@/components/estudio/Compartir").then((m) => m.PanelCompartir));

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
  enlace: { es: "No he podido ver ese enlace. Si es un vídeo de YouTube, tiene que ser público; si es una página, puede que no deje leerla.", en: "I couldn't open that link. YouTube videos must be public; some pages can't be read." },
  red_social: { es: "Los vídeos de TikTok, Instagram o X no se pueden ver desde el enlace. Prueba con uno de YouTube o pega los apuntes.", en: "TikTok, Instagram or X videos can't be opened from a link. Try YouTube or paste your notes." },
  demasiadas: { es: "Vas muy rápido: espera unos minutos y vuelve a probar (no se te ha cobrado).", en: "Too many in a row: wait a few minutes and try again (you were not charged)." },
  no_ha_salido: { es: "No ha salido bien esta vez. Vuelve a probar en un momento (no se te ha cobrado).", en: "It didn't work this time. Try again in a moment (you were not charged)." },
};

/* SEGUIR DONDE LO DEJASTE (22-12). Por dónde vas en el último estudio a
   medias: qué has contestado en el test o qué tarjetas te quedan. Se guarda
   en este navegador (se borra al cambiar de cuenta) y se quita al acabar. */
const SEGUIR = "kairo.estudio.seguir";
type Seguir = {
  id: string;
  titulo: string;
  tipo: "test" | "tarjetas";
  hechas: number;
  total: number;
  cuando: number;
  estado: ProgresoTest | ProgresoTarjetas;
};
function leerSeguir(): Seguir | null {
  try {
    const s = JSON.parse(localStorage.getItem(SEGUIR) ?? "null") as Seguir | null;
    // Más de dos semanas: ya no vale la pena.
    return s?.id && Date.now() - s.cuando < 14 * 86_400_000 ? s : null;
  } catch {
    return null;
  }
}
function quitarSeguir(id?: string | null) {
  try {
    if (!id || leerSeguir()?.id === id) localStorage.removeItem(SEGUIR);
  } catch {
    /* sin almacenamiento */
  }
}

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
  const [compartiendo, setCompartiendo] = useState(false);
  /* Sube con cada resultado nuevo: es la `key` del test, las tarjetas y los
     repasos, para que empiecen de cero y no enseñen el resultado anterior. */
  const [vez, setVez] = useState(0);
  /* (19-12) Rachas: al acabar un test o un mazo se apunta en la cuenta y
     sube este número, que hace que la tarjeta de la racha se recargue. */
  const [apuntadas, setApuntadas] = useState(0);
  const demo = perfil.demo;
  const alAcabar = useCallback(
    (tipo: "test" | "tarjetas") => (bien: number, total: number) => {
      if (demo) return;
      fetch("/api/estudio/progreso", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tipo, bien, total, estudioId: idActual }),
      })
        .then(() => setApuntadas((n) => n + 1))
        .catch(() => {});
    },
    [demo, idActual],
  );
  /* REPASO INTELIGENTE (19-12): cada respuesta va a una cola y se manda
     en bloque cada poco (y al salir de la página), no una por una. */
  const cola = useRef<{ tipo: string; contenido: unknown; nota: number; estudioId: string | null }[]>([]);
  const reloj = useRef<number | undefined>(undefined);
  const mandarCola = useCallback(() => {
    window.clearTimeout(reloj.current);
    const lote = cola.current.splice(0);
    if (!lote.length) return;
    void fetch("/api/estudio/repaso", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ respuestas: lote }),
      keepalive: true,
    })
      .then(() => setApuntadas((n) => n + 1))
      .catch(() => {});
  }, []);
  const responder: AlResponder = useCallback(
    (tipo, contenido, nota) => {
      if (demo) return;
      cola.current.push({ tipo, contenido, nota, estudioId: idActual });
      window.clearTimeout(reloj.current);
      reloj.current = window.setTimeout(mandarCola, 2500);
    },
    [demo, idActual, mandarCola],
  );
  useEffect(() => {
    const fuera = () => document.visibilityState === "hidden" && mandarCola();
    document.addEventListener("visibilitychange", fuera);
    return () => {
      document.removeEventListener("visibilitychange", fuera);
      mandarCola();
    };
  }, [mandarCola]);
  const [esRepaso, setEsRepaso] = useState(false);
  const [seguir, setSeguir] = useState<Seguir | null>(null);
  useEffect(() => setSeguir(leerSeguir()), [vez]);
  // Lo que ya llevabas, si este es el estudio a medias (se lee al abrirlo).
  const inicial = useMemo(() => {
    const s = leerSeguir();
    return s && s.id === idActual ? s.estado : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vez, idActual]);
  const guardarPorDonde = useCallback(
    (tipo: "test" | "tarjetas", estado: ProgresoTest | ProgresoTarjetas, hechas: number, total: number) => {
      if (!idActual || esRepaso || !resultado) return;
      try {
        if (hechas <= 0 || hechas >= total) {
          if (hechas >= total) quitarSeguir(idActual);
          return;
        }
        const s: Seguir = { id: idActual, titulo: resultado.titulo, tipo, hechas, total, cuando: Date.now(), estado };
        localStorage.setItem(SEGUIR, JSON.stringify(s));
      } catch {
        /* sin almacenamiento */
      }
    },
    [idActual, esRepaso, resultado],
  );
  const progresoTest = useCallback(
    (p: ProgresoTest) => guardarPorDonde("test", p, p.elegidas.filter((e) => e !== null).length, p.elegidas.length),
    [guardarPorDonde],
  );
  const progresoTarjetas = useCallback(
    (p: ProgresoTarjetas) => {
      const total = resultado?.tipo === "tarjetas" ? resultado.tarjetas.length : 0;
      guardarPorDonde("tarjetas", p, total - p.pendientes.length, total);
    },
    [guardarPorDonde, resultado],
  );
  /* (22-12) "Prepararlo" en un examen del calendario: rellena la caja de
     apuntes con el examen y deja el cursor donde van los temas. */
  const cajaApuntes = useRef<HTMLTextAreaElement>(null);
  const prepararExamen = (t: string) => {
    setTexto(t);
    setAviso(es ? "Escribe los temas que entran (o pega tus apuntes) y elige Test." : "Add the topics (or paste your notes) and choose Quiz.");
    requestAnimationFrame(() => {
      const c = cajaApuntes.current;
      if (!c) return;
      c.scrollIntoView({ behavior: "smooth", block: "center" });
      c.focus();
      c.setSelectionRange(c.value.length, c.value.length);
    });
  };
  /* (22-12) Modo examen: el mismo test con cuenta atrás y nota al final.
     Se vuelve a práctica con cada estudio nuevo. */
  const [modoExamen, setModoExamen] = useState(false);
  useEffect(() => setModoExamen(false), [vez]);
  const empezarRepaso = (r: Resultado) => {
    mandarCola();
    setResultado(r);
    setIdActual(null);
    setEsRepaso(true);
    setCompartiendo(false);
    setVez((v) => v + 1);
    ponerEnDireccion(null);
    window.scrollTo({ top: 0 });
  };
  const acabarTest = useCallback((b: number, t: number) => alAcabar("test")(b, t), [alAcabar]);
  const acabarTarjetas = useCallback((b: number, t: number) => alAcabar("tarjetas")(b, t), [alAcabar]);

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
      setEsRepaso(false);
      setVez((v) => v + 1);
      setCompartiendo(false);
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
    quitarSeguir(id);
    setSeguir((x) => (x?.id === id ? null : x));
    await fetch(`/api/estudio?id=${id}`, { method: "DELETE" }).catch(() => null);
  };

  // Al entrar: el que pide la dirección, o lo último de esta pestaña; y la lista.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    // (19-12) Viene de "Estudiar esto" en el chat: esa respuesta son los apuntes.
    let nuevo: string | null = null;
    try {
      nuevo = sessionStorage.getItem("kairo.estudio.nuevo");
      /* Se borra un poco después, no al momento: la página puede montarse
         dos veces al entrar y la segunda se quedaba sin los apuntes. */
      if (nuevo) setTimeout(() => sessionStorage.removeItem("kairo.estudio.nuevo"), 3000);
    } catch {
      /* sin almacenamiento */
    }
    if (nuevo) setTexto(nuevo);
    else if (id && /^[0-9a-f-]{36}$/i.test(id)) void abrir(id);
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

  /* CORREGIR DEBERES (23-12): foto o texto de un ejercicio ya hecho → en
     qué paso te has equivocado y por qué, con pista y la solución aparte. */
  const [correccion, setCorreccion] = useState<Correccion | null>(null);
  const [corrigiendo, setCorrigiendo] = useState(false);
  const corregirDeberes = async () => {
    if (!texto.trim() && !adjuntos.length) {
      setAviso(es ? "Haz una foto a tu ejercicio ya hecho (o escríbelo) y te lo corrijo." : "Take a photo of your finished exercise (or type it) and I'll check it.");
      return;
    }
    setAviso(undefined);
    setCorrigiendo(true);
    const r = await fetch("/api/estudio/corregir", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ texto, adjuntos: adjuntos.map(({ nombre, tipo, datos, bytes }) => ({ nombre, tipo, datos, bytes })) }),
    }).catch(() => null);
    const j = (await r?.json().catch(() => null)) as { correccion?: Correccion; error?: string; saldo?: { creditos: number; creditosExtra: number } } | null;
    setCorrigiendo(false);
    if (r?.ok && j?.correccion) {
      if (j.saldo) sincronizar(Number(j.saldo.creditos ?? 0), Number(j.saldo.creditosExtra ?? 0));
      setCorreccion(j.correccion);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setAviso((FALLOS[j?.error ?? ""] ?? FALLOS.no_ha_salido)[es ? "es" : "en"]);
    }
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
      setEsRepaso(false);
      setVez((v) => v + 1);
      setCompartiendo(false);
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
            setCompartiendo(false);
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
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: a.color }}>
                  {es ? a.es[0] : a.en[0]}
                  {n ? ` · ${n} ${resultado.tipo === "test" ? (es ? "preguntas" : "questions") : es ? "tarjetas" : "cards"}` : ""}
                </p>
                <h1 className="truncate text-[22px] font-semibold tracking-tight">{resultado.titulo}</h1>
              </div>
              {idActual && !perfil.demo && !compartiendo && <BotonCompartir es={es} onClick={() => setCompartiendo(true)} />}
            </div>
          );
        })()}
        {/* El panel de compartir, a todo el ancho debajo del título */}
        {idActual && compartiendo && (
          <PanelCompartir key={idActual} id={idActual} titulo={resultado.titulo} tipo={resultado.tipo} es={es} onCerrar={() => setCompartiendo(false)} />
        )}
        <div className="mt-6">
          {resultado.tipo === "test" && (
            <>
              {/* Práctica (ves si aciertas al momento) o examen (cronometrado, nota al final) */}
              <div className="mb-4 inline-flex rounded-xl border border-line bg-panel p-1" role="tablist" aria-label={es ? "Modo" : "Mode"}>
                {([false, true] as const).map((ex) => (
                  <button
                    key={String(ex)}
                    role="tab"
                    aria-selected={modoExamen === ex}
                    onClick={() => setModoExamen(ex)}
                    className={`rounded-lg px-3.5 py-1.5 text-[13px] font-medium transition ${
                      modoExamen === ex ? "bg-panel-hi text-fg shadow-sm" : "text-muted hover:text-fg"
                    }`}
                  >
                    {ex
                      ? es ? `Examen · ${resultado.preguntas.length} min` : `Exam · ${resultado.preguntas.length} min`
                      : es ? "Práctica" : "Practice"}
                  </button>
                ))}
              </div>
              {modoExamen ? (
                <ModoExamen
                  key={`examen-${vez}`}
                  preguntas={resultado.preguntas}
                  es={es}
                  onAcabar={acabarTest}
                  onResponder={responder}
                  onPracticar={() => setModoExamen(false)}
                />
              ) : (
                <Test key={vez} preguntas={resultado.preguntas} es={es} onAcabar={acabarTest} onResponder={responder} inicial={inicial as ProgresoTest | undefined} onProgreso={progresoTest} />
              )}
            </>
          )}
          {resultado.tipo === "tarjetas" && <Tarjetas key={vez} tarjetas={resultado.tarjetas} es={es} onAcabar={acabarTarjetas} onResponder={responder} inicial={inicial as ProgresoTarjetas | undefined} onProgreso={progresoTarjetas} />}
          {resultado.tipo === "esquema" && (
            <div className="rounded-2xl border border-line bg-panel p-5">
              <Markdown text={resultado.esquema} />
              <div className="mt-4 flex justify-end">
                <DescargarRespuesta texto={resultado.esquema} titulo={resultado.titulo} />
              </div>
            </div>
          )}
        </div>
        {!perfil.demo && apuntadas > 0 && <ProgresoEstudio key={apuntadas} es={es} refrescar={apuntadas} compacto />}
        {!perfil.demo && !esRepaso && <RepasosCalendario key={vez} titulo={resultado.titulo} es={es} id={idActual} />}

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
            ? "Tus apuntes, un PDF, una foto de la pizarra o un vídeo de YouTube, convertidos en un test, tarjetas para memorizar o un esquema."
            : "Your notes, a PDF, a photo of the board or a YouTube video, turned into a quiz, flashcards or an outline."}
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

      {/* Seguir donde lo dejaste: el último test o mazo a medias */}
      {!trabajando && seguir && (
        <button
          onClick={() => abrir(seguir.id)}
          disabled={abriendo}
          className="mt-4 flex w-full items-center gap-3 rounded-3xl border border-acento/40 bg-panel p-4 text-left transition hover:bg-panel-hi disabled:opacity-60"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[12.5px] font-semibold text-acento">{es ? "Seguir donde lo dejaste" : "Pick up where you left off"}</span>
            <span className="block truncate text-[15px] font-medium">{seguir.titulo}</span>
            <span className="block text-[12.5px] text-muted">
              {seguir.tipo === "test"
                ? es ? `${seguir.hechas} de ${seguir.total} contestadas` : `${seguir.hechas} of ${seguir.total} answered`
                : es ? `${seguir.hechas} de ${seguir.total} tarjetas sabidas` : `${seguir.hechas} of ${seguir.total} cards known`}
            </span>
            <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line">
              <span className="block h-full rounded-full bg-acento" style={{ width: `${Math.round((seguir.hechas / seguir.total) * 100)}%` }} />
            </span>
          </span>
          <Arrow className="h-4 w-4 shrink-0 text-faint" />
        </button>
      )}
      {!perfil.demo && !trabajando && <ExamenesProximos es={es} onPreparar={prepararExamen} />}
      {!perfil.demo && !trabajando && <ProgresoEstudio es={es} refrescar={apuntadas} />}
      {!perfil.demo && !trabajando && <RepasoDeHoy es={es} refrescar={apuntadas} onEmpezar={empezarRepaso} />}

      {correccion && !trabajando && !corrigiendo ? (
        <VerCorreccion
          c={correccion}
          es={es}
          onOtro={() => {
            setCorreccion(null);
            setTexto("");
            setAdjuntos([]);
          }}
        />
      ) : corrigiendo ? (
        <div className="mt-6 rounded-3xl border border-line bg-panel p-6 text-center sm:p-8">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[color-mix(in_oklab,var(--green)_30%,transparent)] bg-[color-mix(in_oklab,var(--green)_12%,transparent)] text-[var(--green)] kairo-estudio-late" aria-hidden>
            <Check className="h-7 w-7" />
          </span>
          <p className="mt-4 text-[16px] font-semibold">{es ? "Corrigiendo tu ejercicio…" : "Checking your exercise…"}</p>
          <FraseQueCambia
            frases={es ? ["Leyendo lo que has hecho…", "Resolviéndolo por mi cuenta…", "Mirando paso a paso…", "Buscando dónde está el fallo…"] : ["Reading your work…", "Solving it myself…", "Going step by step…", "Finding the mistake…"]}
          />
          <div className="mx-auto mt-5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-line">
            <div className="kairo-estudio-barra h-full rounded-full" style={{ background: "var(--green)" }} />
          </div>
        </div>
      ) : trabajando ? (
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
          <FraseQueCambia
            frases={
              /^\s*https?:\/\/\S+\s*$/.test(texto)
                ? es
                  ? ["Abriendo el enlace…", "Viendo el vídeo entero (puede tardar un minuto)…", "Sacando los apuntes…", "Preparando las preguntas…"]
                  : ["Opening the link…", "Watching the whole video (up to a minute)…", "Taking notes…", "Writing the questions…"]
                : MIENTRAS[es ? "es" : "en"]
            }
          />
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
              ref={cajaApuntes}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={7}
              placeholder={es ? "Pega aquí tus apuntes, escribe el tema… o pega el enlace de un vídeo de YouTube" : "Paste your notes, type the topic… or paste a YouTube link"}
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
          <button
            onClick={corregirDeberes}
            disabled={perfil.demo}
            className="group mt-3 flex w-full items-center gap-3 rounded-2xl border border-line bg-panel p-4 text-left transition hover:-translate-y-0.5 hover:border-line-hi hover:bg-panel-hi disabled:pointer-events-none disabled:opacity-60"
          >
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[color-mix(in_oklab,var(--green)_30%,transparent)] bg-[color-mix(in_oklab,var(--green)_12%,transparent)] text-[var(--green)] transition group-hover:scale-105"
              aria-hidden
            >
              <Check className="h-[22px] w-[22px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15.5px] font-semibold">{es ? "Corregir mis deberes" : "Check my homework"}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">
                {es ? "Sube una foto de tu ejercicio hecho y te digo en qué paso fallas y por qué, sin dártelo hecho" : "Upload a photo of your finished exercise and I'll show where it goes wrong, without doing it for you"}
              </span>
            </span>
            <Arrow className="h-4 w-4 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-fg" />
          </button>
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
