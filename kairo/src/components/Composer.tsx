"use client";

import { seccionVisible } from "@/lib/version";
import { useEffect, useRef, useState } from "react";
import { useUi, type TKey } from "@/lib/i18n";
import { LEVELS, type Level, type Nivel } from "@/lib/mock";
import { nivelesDe } from "@/lib/planes";
import { usePerfil } from "@/lib/perfil-cliente";
import { escuchar, hayMicrofono } from "@/lib/voz";
import { puntuarYa } from "@/lib/puntuar";
import { OndaVoz, type OndaVozRef } from "./OndaVoz";
import { pitido } from "@/lib/sonido";
import { ADJUNTOS, ADJUNTOS_ACEPTADOS, esImagen, type Adjunto, type Mente } from "@/lib/tipos";
import { prepararArchivo, pesoTotal, tamano, tipoDe, tipoAceptado } from "@/lib/archivos";
import { Brain, Chevron, Clip, Close, Image, Mic, Papel, Send } from "./Icons";
import { IconoNivel } from "./IconoNivel";
import { type ModoBusqueda } from "@/lib/buscar-modo";
import Link from "next/link";

/* De cada nivel se enseñan las dos cosas, pero no en el mismo sitio:
   fuera, en la pastilla, va el esfuerzo —cuánto se lo va a pensar—; el
   precio va dentro del menú, al lado de cada nivel, que es donde se
   comparan y donde de verdad se decide. Fuera, un número de créditos
   convierte cada mensaje en un taxímetro. */
const LEVEL_META: { id: Level; label: TKey; desc: TKey; esfuerzo: TKey }[] = [
  { id: "fast", label: "app.fast", desc: "app.fastDesc", esfuerzo: "effort.low" },
  { id: "normal", label: "app.normal", desc: "app.normalDesc", esfuerzo: "effort.mid" },
  { id: "forja", label: "app.forja", desc: "app.forjaDesc", esfuerzo: "effort.high" },
  { id: "mega", label: "app.mega", desc: "app.megaDesc", esfuerzo: "effort.extra" },
];

export function Composer({
  level,
  setLevel,
  mente,
  setMente,
  onSend,
  busy,
  arranque,
}: {
  level: Nivel;
  setLevel: (l: Nivel) => void;
  mente: Mente | null;
  setMente: (m: Mente | null) => void;
  onSend: (text: string, adjuntos: Adjunto[]) => void;
  busy: boolean;
  /** En la portada la caja no es la barra de abajo: va suelta, debajo
      del saludo, sin raya encima y con el ancho de la columna. */
  arranque?: boolean;
}) {
  const { t, lang } = useUi();
  const perfil = usePerfil();
  const permitidos = nivelesDe(perfil.plan, perfil.creditosExtra ?? 0);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState(false);
  const [menuMente, setMenuMente] = useState(false);
  // null = todavía no se han pedido. Se piden al abrir el desplegable,
  // no al cargar el chat: abrir el chat sigue costando una consulta.
  const [mentes, setMentes] = useState<Mente[] | null>(null);
  /* Archivos adjuntos.
   *
   * Viven aquí y no en la página del chat porque son parte de lo que
   * estás escribiendo: se ponen, se quitan y se van con el mensaje. */
  const [adjuntos, setAdjuntos] = useState<Adjunto[]>([]);
  const [avisoArchivo, setAvisoArchivo] = useState<string>();
  const [leyendo, setLeyendo] = useState(false);
  const [encima, setEncima] = useState(false);
  const selector = useRef<HTMLInputElement>(null);

  const box = useRef<HTMLTextAreaElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const wrapMente = useRef<HTMLDivElement>(null);

  /* Dictado. Lo pone el navegador, no un servicio de pago.
   *
   * Si se preguntara "¿hay micrófono?" al pintar, el servidor diría que no
   * (allí no hay navegador) y el navegador diría que sí: dos HTML distintos
   * para la misma página, y React se queja con razón. Se pregunta después
   * de pintar, así que el botón aparece un instante más tarde y ya está. */
  const [conMicrofono, setConMicrofono] = useState(false);
  useEffect(() => setConMicrofono(hayMicrofono()), []);

  /* Una pregunta dejada a medias desde otra pantalla (por ejemplo, el
     "preguntar sobre esto" de una ficha de Gist). Se recoge una vez y
     se borra: si no, volvería a salir cada vez que abres el chat. */
  useEffect(() => {
    try {
      const borrador = sessionStorage.getItem("kairo.borrador");
      if (!borrador) return;
      sessionStorage.removeItem("kairo.borrador");
      setText(borrador);
      requestAnimationFrame(() => {
        const caja = box.current;
        if (!caja) return;
        caja.focus();
        caja.setSelectionRange(borrador.length, borrador.length);
      });
    } catch {
      /* sin memoria de sesión: el chat se abre vacío */
    }
  }, []);

  const [escuchando, setEscuchando] = useState(false);
  const [sinPermiso, setSinPermiso] = useState(false);
  const parar = useRef<(() => void) | null>(null);
  // Lo que ya habías escrito antes de abrir el micro: el dictado se le
  // añade detrás en vez de pisarlo.
  const yaEscrito = useRef("");

  /* EL NÚMERO DE LA APERTURA DEL MICRO.
   *
   * Cada vez que se abre el micro, esto sube. Lo que llegue del dictado
   * con un número viejo se tira.
   *
   * Existe por un fallo que se veía rarísimo y tenía una explicación
   * sencilla: dictabas, dabas a Enter, el mensaje se enviaba... y el
   * texto volvía a aparecer solo en la caja. Al cerrar el micro, el
   * navegador suelta UN ÚLTIMO resultado con lo que tenía pendiente, y
   * ese resultado llegaba después de haber vaciado la caja y la
   * rellenaba otra vez. La caja se vaciaba bien; lo que fallaba es que
   * alguien escribía en ella después. */
  const vozId = useRef(0);
  const onda = useRef<OndaVozRef>(null);

  /* Al cuadro de escribir, y con el cursor al final de lo dictado: si
     el foco vuelve al principio, lo siguiente que escribas se cuela
     delante de lo que acabas de decir. */
  const enfocarAlFinal = () => {
    const cuadro = box.current;
    if (!cuadro) return;
    cuadro.focus();
    try {
      const fin = cuadro.value.length;
      cuadro.setSelectionRange(fin, fin);
    } catch {
      /* algún navegador no deja mover el cursor: con el foco basta */
    }
  };

  const micro = () => {
    if (escuchando) return parar.current?.();

    setSinPermiso(false);
    yaEscrito.current = text.trim() ? `${text.trimEnd()} ` : "";

    const mia = ++vozId.current;

    /* El cierre se atiende UNA vez.
 
       El navegador avisa dos veces de lo mismo: cuando dejas de hablar
       manda `error: no-speech` y a continuación `end`, y las dos llaman
       aquí. Dos pitidos a la vez no suenan a dos pitidos: suenan a uno
       roto, porque se solapan en el mismo instante y se suman. Y el foco
       se robaba dos veces, incluso si mientras tanto te habías ido a
       pulsar otro botón. */
    let yaCerrado = false;
    /* PUNTOS Y COMAS MIENTRAS HABLAS (19-12). Cada vez que haces una pausa,
       el navegador da esa frase por buena: se le pone al momento su
       mayúscula y su punto (o ¿…?), y se pide a la IA que le ponga las
       comas de dentro sin tocar ni una palabra. Cuando llega, se cambia
       en la caja. Lo que aún estás diciendo va detrás, tal cual. */
    let partes = { firmes: [] as string[], provisional: "" };
    const puntuadas = new Map<string, string>();
    const pedidas = new Set<string>();
    const pintar = () => {
      if (vozId.current !== mia) return;
      const hecho = partes.firmes.map((f) => puntuadas.get(f) ?? puntuarYa(f, lang));
      const sigue = partes.provisional.trim();
      setText(yaEscrito.current + [...hecho, sigue].filter(Boolean).join(" "));
    };
    const pulir = (frase: string) => {
      if (perfil.demo || pedidas.has(frase) || frase.trim().length < 3) return;
      pedidas.add(frase);
      fetch("/api/puntuar", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ texto: frase }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { texto?: string | null } | null) => {
          if (!j?.texto || vozId.current !== mia) return;
          const antes = yaEscrito.current + partes.firmes.map((f) => puntuadas.get(f) ?? puntuarYa(f, lang)).concat(partes.provisional.trim() || []).join(" ");
          puntuadas.set(frase, j.texto);
          // Solo si la caja sigue como la dejó el dictado (no has escrito tú).
          setText((ahora) => {
            if (ahora.trim() !== antes.trim()) return ahora;
            const hecho = partes.firmes.map((f) => puntuadas.get(f) ?? puntuarYa(f, lang));
            return yaEscrito.current + [...hecho, partes.provisional.trim()].filter(Boolean).join(" ");
          });
        })
        .catch(() => {});
    };

    const detener = escuchar(
      lang,
      // Solo si sigue siendo esta apertura del micro: lo que llegue de
      // una que ya se cerró al enviar no tiene dónde ir.
      (_todo, _def, p) => {
        if (vozId.current !== mia) return;
        partes = p;
        pintar();
        p.firmes.forEach(pulir);
      },
      (motivo) => {
        setEscuchando(false);
        parar.current = null;

        if (yaCerrado) return;
        yaCerrado = true;
        // Un pitido bajando: ya no te oye. Va aquí y no en el botón
        // porque el micro también se cierra solo —si te callas, si
        // envías, si se acaba el tiempo— y el aviso vale para todos.
        pitido("termina");
        /* Lo que quedaba a medias al cerrar el micro, también se puntúa. */
        if (partes.provisional.trim()) {
          partes = { firmes: [...partes.firmes, partes.provisional.trim()], provisional: "" };
          pintar();
          partes.firmes.forEach(pulir);
        }
        /* Y el foco vuelve al cuadro, que es lo que hace que puedas
           darle a Enter sin tocar el ratón. Salvo si el micro se cerró
           al ENVIAR: ahí el número ya ha subido, el cuadro está vacío, y
           moverte el foco te sacaría de donde hayas ido después. */
        if (vozId.current === mia) enfocarAlFinal();
        // "sin habla" y "cancelado" no son fallos: es que te has callado.
        if (motivo === "not-allowed" || motivo === "service-not-allowed") {
          setSinPermiso(true);
        }
      },
      () => onda.current?.empujon(),
    );

    if (!detener) return;
    parar.current = detener;
    setEscuchando(true);
    pitido("empieza");

    /* El foco se lleva al cuadro de escribir NADA MÁS abrir el micro.
       Antes se quedaba en el botón, así que al terminar de hablar
       pulsabas Enter y no pasaba nada: la tecla se la comía el botón.
       Con el foco aquí, hablas, callas y das a Enter. */
    enfocarAlFinal();
  };

  // Si te vas de la página, que no se quede el micro abierto.
  useEffect(() => () => parar.current?.(), []);

  const abrirMentes = async () => {
    const abriendo = !menuMente;
    setMenuMente(abriendo);
    if (!abriendo || mentes) return;
    try {
      const r = await fetch("/api/mentes");
      const j = await r.json();
      setMentes(Array.isArray(j?.mentes) ? j.mentes : []);
    } catch {
      setMentes([]);
    }
  };

  // La caja crece con el texto, hasta un máximo
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "0px";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [text]);

  // Cerrar los desplegables al pulsar fuera
  useEffect(() => {
    if (!menu && !menuMente) return;
    const close = (e: MouseEvent) => {
      const dentro = (r: React.RefObject<HTMLDivElement | null>) =>
        r.current?.contains(e.target as Node);
      if (!dentro(wrap)) setMenu(false);
      if (!dentro(wrapMente)) setMenuMente(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu, menuMente]);

  /* ARRASTRAR A CUALQUIER SITIO (15-12). Antes había que soltar el
     archivo justo encima de la caja de escribir; si caía en otra parte,
     el navegador lo abría en la pestaña y te sacaba del chat. Ahora, en
     cuanto entra un archivo en la ventana, sale un aviso a pantalla
     completa y se puede soltar donde sea. El contador es porque el
     navegador avisa de "entra"/"sale" en cada elemento que se cruza. */
  const [arrastrando, setArrastrando] = useState(false);
  const anadirRef = useRef<(l: FileList | File[] | null) => void>(() => {});
  useEffect(() => {
    let dentro = 0;
    const conArchivos = (e: DragEvent) => Boolean(e.dataTransfer?.types.includes("Files"));
    const entra = (e: DragEvent) => {
      if (!conArchivos(e)) return;
      e.preventDefault();
      dentro += 1;
      setArrastrando(true);
    };
    const sobre = (e: DragEvent) => {
      if (!conArchivos(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };
    const sale = (e: DragEvent) => {
      if (!conArchivos(e)) return;
      dentro = Math.max(0, dentro - 1);
      if (dentro === 0) setArrastrando(false);
    };
    const suelta = (e: DragEvent) => {
      if (!conArchivos(e)) return;
      e.preventDefault();
      dentro = 0;
      setArrastrando(false);
      setEncima(false);
      if (e.dataTransfer?.files.length) anadirRef.current(e.dataTransfer.files);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        dentro = 0;
        setArrastrando(false);
      }
    };
    window.addEventListener("dragenter", entra);
    window.addEventListener("dragover", sobre);
    window.addEventListener("dragleave", sale);
    window.addEventListener("drop", suelta);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("dragenter", entra);
      window.removeEventListener("dragover", sobre);
      window.removeEventListener("dragleave", sale);
      window.removeEventListener("drop", suelta);
      window.removeEventListener("keydown", esc);
    };
  }, []);

  /* Meter archivos. Da igual por dónde lleguen —el clip, arrastrarlos
     encima o pegar una captura—, acaban todos aquí. */
  const anadirArchivos = async (lista: FileList | File[] | null) => {
    const archivos = [...(lista ?? [])];
    if (!archivos.length) return;

    setAvisoArchivo(undefined);
    setLeyendo(true);

    const sitio = ADJUNTOS.max - adjuntos.length;
    const cabenAhora = archivos.slice(0, Math.max(0, sitio));
    const quejas: string[] = [];

    if (archivos.length > cabenAhora.length) {
      quejas.push(t("file.tooMany").replace("{n}", String(ADJUNTOS.max)));
    }

    const nuevos: Adjunto[] = [];
    for (const archivo of cabenAhora) {
      const r = await prepararArchivo(archivo);
      if (r.ok) {
        nuevos.push(r.adjunto);
        continue;
      }
      quejas.push(
        (r.motivo === "tipo"
          ? t("file.badType")
          : r.motivo === "grande"
            ? t("file.tooBig")
            : t("file.broken")
        ).replace("{f}", r.nombre),
      );
    }

    /* El tope de todos juntos se mira al final, cuando ya se sabe lo
       que ocupa cada uno: una foto de 4 MB puede quedarse en 300 KB
       después de encogerla, y rechazarla antes habría sido injusto. */
    const juntos = [...adjuntos, ...nuevos];
    const buenos: Adjunto[] = [];
    let peso = 0;
    for (const a of juntos) {
      if (peso + a.datos.length > ADJUNTOS.bytesTotal) {
        quejas.push(t("file.tooBig").replace("{f}", a.nombre));
        continue;
      }
      peso += a.datos.length;
      buenos.push(a);
    }

    setAdjuntos(buenos);
    if (quejas.length) setAvisoArchivo(quejas[0]);
    setLeyendo(false);
    box.current?.focus();
  };
  useEffect(() => {
    anadirRef.current = anadirArchivos;
  });

  const quitarArchivo = (i: number) => {
    setAdjuntos((v) => v.filter((_, n) => n !== i));
    setAvisoArchivo(undefined);
  };

  const submit = () => {
    const value = text.trim();
    // Con un archivo delante, "mira esto" puede ir sin texto: la propia
    // foto es la pregunta. Sin archivo, un mensaje vacío no se manda.
    if ((!value && !adjuntos.length) || busy || leyendo) return;

    /* El orden importa. Primero se invalida el dictado y DESPUÉS se
       cierra el micro, porque cerrarlo es justo lo que provoca el último
       resultado: si se cierra antes de invalidar, ese resultado todavía
       se considera bueno y vuelve a escribir la pregunta en la caja. */
    vozId.current++;
    yaEscrito.current = "";
    parar.current?.(); // enviar cierra el micro

    onSend(value, adjuntos);
    setText("");
    setAdjuntos([]);
    setAvisoArchivo(undefined);
  };

  const current = LEVEL_META.find((l) => l.id === level);

  return (
    <div
      className={
        arranque
          ? "w-full shrink-0 px-4 pt-4 sm:px-8"
          : "kairo-app-abajo shrink-0 bg-bg px-3 pb-3 pt-2.5 sm:px-6 sm:pb-4"
      }
    >
      <div className={arranque ? "mx-auto w-full max-w-[680px]" : "mx-auto max-w-3xl"}>
        <div
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={(e) => {
            // Solo cuando se sale del cuadro entero, no al pasar de un
            // hijo a otro: si no, el aviso parpadea al mover el ratón.
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setEncima(false);
          }}
          // Soltar lo recoge la ventana entera (ver "ARRASTRAR A CUALQUIER SITIO").
          className={`relative rounded-2xl border bg-panel transition focus-within:border-line-hi ${
            encima ? "border-acento bg-acento/5" : "border-line"
          }`}
        >
          {arrastrando && (
            <div
              aria-hidden
              className="kairo-soltar pointer-events-none fixed inset-0 z-[100] grid place-items-center bg-bg/85 p-4 backdrop-blur-sm sm:p-6"
            >
              <div
                className={`grid h-full w-full place-items-center rounded-3xl border-2 border-dashed transition ${
                  encima ? "border-acento bg-acento/10" : "border-acento/60 bg-acento/5"
                }`}
              >
                <div className="flex flex-col items-center px-6 text-center">
                  <div className="kairo-soltar-iconos relative mb-6 h-24 w-52">
                    <span className="absolute left-2 top-4 grid h-20 w-16 -rotate-12 place-items-center rounded-xl border border-line-hi bg-panel shadow-lg">
                      <Papel className="h-8 w-8 text-muted" />
                    </span>
                    <span className="absolute right-2 top-4 grid h-20 w-16 rotate-12 place-items-center rounded-xl border border-line-hi bg-panel shadow-lg">
                      <Clip className="h-8 w-8 text-muted" />
                    </span>
                    <span className="absolute left-1/2 top-0 grid h-24 w-20 -translate-x-1/2 place-items-center rounded-2xl bg-acento text-on-accent shadow-xl">
                      <Image className="h-10 w-10" />
                    </span>
                  </div>
                  <p className="text-[22px] font-bold sm:text-[26px]">{t("file.drop")}</p>
                  <p className="mt-2 max-w-sm text-[14.5px] text-muted">{t("file.dropHint")}</p>
                </div>
              </div>
            </div>
          )}

          {/* Lo que llevas puesto, encima de donde escribes. */}
          {Boolean(adjuntos.length) && (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {adjuntos.map((a, i) => (
                <span
                  key={`${a.nombre}-${i}`}
                  className="inline-flex max-w-[220px] items-center gap-2 rounded-xl border border-line bg-bg-soft py-1 pl-1 pr-1.5"
                >
                  {esImagen(a.tipo) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`data:${a.tipo};base64,${a.datos}`}
                      alt=""
                      className="h-8 w-8 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-[10px] font-semibold text-faint">
                      {(a.nombre.split(".").pop() ?? "?").slice(0, 4).toUpperCase()}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] leading-tight">{a.nombre}</span>
                    <span className="block text-[11px] leading-tight text-faint">
                      {tamano(a.bytes, lang)}
                    </span>
                  </span>
                  <button
                    onClick={() => quitarArchivo(i)}
                    title={t("file.remove")}
                    aria-label={`${t("file.remove")}: ${a.nombre}`}
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-panel-hi hover:text-fg"
                  >
                    <Close className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {arranque ? (
            <>
              <textarea
                ref={box}
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onPaste={(e) => {
                  /* Pegar una captura de pantalla. Es como la gente manda
                     de verdad una imagen: Imprimir pantalla y Ctrl+V. */
                  const pegados = [...e.clipboardData.files].filter((f) => tipoAceptado(tipoDe(f)));
                  if (!pegados.length) return;
                  e.preventDefault();
                  anadirArchivos(pegados);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder={t(arranque ? "app.placeholder" : "app.placeholderChat")}
                /* CON SITIO PARA ESCRIBIR, NO UN RENGLÓN.
 
                   Una caja de la altura justa de una línea parece un
                   buscador: invita a meter cuatro palabras. Con dos líneas
                   de alto por dentro invita a contar lo que te pasa, que es
                   con lo que Kairo hace algo decente.
 
                   El alto mínimo va en CSS y no en el `rows`: la caja crece
                   sola con el texto escribiendo `style.height`, y un mínimo
                   en CSS manda sobre esa altura sin pelearse con ella. */
                className={`block max-h-[200px] w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-faint ${
                  arranque ? "min-h-[52px] px-4 pt-4" : "min-h-[44px] flex-1 px-4 py-[11px]"
                }`}
              />

              <div className="flex items-center gap-1.5 px-3 pb-3 pt-1">
                <input
                  ref={selector}
                  type="file"
                  multiple
                  accept={ADJUNTOS_ACEPTADOS}
                  className="hidden"
                  onChange={(e) => {
                    anadirArchivos(e.target.files);
                    // Para que elegir dos veces el mismo archivo funcione.
                    e.target.value = "";
                  }}
                />
                <button
                  onClick={() => selector.current?.click()}
                  disabled={leyendo || adjuntos.length >= ADJUNTOS.max}
                  className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-panel-hi hover:text-fg disabled:opacity-40"
                  title={t("file.attach")}
                  aria-label={t("file.attach")}
                >
                  <Clip className={`h-[18px] w-[18px] ${leyendo ? "animate-pulse" : ""}`} />
                </button>
                {conMicrofono && (
                  <button
                    onClick={micro}
                    aria-pressed={escuchando}
                    title={escuchando ? t("app.stopVoice") : t("app.voice")}
                    aria-label={escuchando ? t("app.stopVoice") : t("app.voice")}
                    className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                      escuchando
                        ? "bg-acento/15 text-acento ring-1 ring-acento/50"
                        : "text-muted hover:bg-panel-hi hover:text-fg"
                    }`}
                  >
                    <Mic className={`h-[18px] w-[18px] ${escuchando ? "animate-pulse" : ""}`} />
                  </button>
                )}

            
                {/* Selector de Mente. Compacto a propósito: al lado del de
                    nivel, y en el móvil solo el icono cuando no hay ninguna. */}
                <div className={seccionVisible("mentes") ? "relative" : "hidden"} ref={wrapMente}>
                  <button
                    onClick={abrirMentes}
                    aria-expanded={menuMente}
                    title={t("mente.one")}
                    className={`inline-flex max-w-[150px] items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[12.5px] font-medium transition ${
                      mente
                        ? "border-acento/50 bg-acento/10 text-fg"
                        : "border-line text-muted hover:border-line-hi hover:text-fg"
                    }`}
                  >
                    {mente ? (
                      <>
                        <span className="text-[14px] leading-none">{mente.emoji}</span>
                        <span className="truncate">{mente.nombre}</span>
                      </>
                    ) : (
                      <Brain className="h-[15px] w-[15px]" />
                    )}
                  </button>

                  {mente && (
                    <button
                      onClick={() => setMente(null)}
                      title={t("mente.none")}
                      aria-label={t("mente.none")}
                      className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full border border-line bg-panel text-faint transition hover:text-fg"
                    >
                      <Close className="h-2.5 w-2.5" />
                    </button>
                  )}

                  {menuMente && (
                    <div className="absolute bottom-full left-0 z-30 mb-2 w-[260px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow)]">
                      <button
                        onClick={() => {
                          setMente(null);
                          setMenuMente(false);
                        }}
                        className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition hover:bg-panel-hi ${
                          mente ? "" : "bg-panel-hi"
                        }`}
                      >
                        <Brain className="mt-0.5 h-4 w-4 shrink-0 text-faint" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-medium">{t("mente.none")}</span>
                          <span className="block text-[12px] text-faint">{t("mente.noneDesc")}</span>
                        </span>
                      </button>

                      <div className="max-h-[210px] overflow-y-auto border-t border-line">
                        {(mentes ?? []).map((m) => (
                          <button
                            key={m.id}
                            onClick={() => {
                              setMente(m);
                              setMenuMente(false);
                            }}
                            className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition hover:bg-panel-hi ${
                              mente?.id === m.id ? "bg-panel-hi" : ""
                            }`}
                          >
                            <span className="mt-0.5 shrink-0 text-[15px] leading-none">{m.emoji}</span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13.5px] font-medium">
                                {m.nombre}
                              </span>
                              {m.descripcion && (
                                <span className="block truncate text-[12px] text-faint">
                                  {m.descripcion}
                                </span>
                              )}
                            </span>
                          </button>
                        ))}
                      </div>

                      <Link
                        href="/mentes"
                        onClick={() => setMenuMente(false)}
                        className="block border-t border-line px-3.5 py-2.5 text-[12.5px] text-muted transition hover:bg-panel-hi hover:text-fg"
                      >
                        {t("mente.manage")}
                      </Link>
                    </div>
                  )}
                </div>

                {!arranque && (
                  <span className="hidden min-w-0 flex-1 truncate text-center text-[11.5px] text-faint sm:block">
                    {t("app.disclaimer")}
                  </span>
                )}
                <div className="relative ml-auto" ref={wrap}>
                  <button
                    onClick={() => setMenu((v) => !v)}
                    aria-expanded={menu}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[12.5px] font-medium text-muted transition hover:border-line-hi hover:text-fg"
                  >
                    <IconoNivel
                      nivel={current ? current.id : "auto"}
                      className="h-3.5 w-3.5"
                      style={{ color: current ? LEVELS[current.id].color : "var(--acento-2)" }}
                    />
                    {current ? t(current.label) : t("app.auto")}
                    {/* CUÁNTO SE LO VA A PENSAR.
 
                        En Automático no se pone nada: el nivel lo decide
                        Kairo al leer la pregunta, así que antes de enviar no
                        hay esfuerzo que prometer.
 
                        Se esconde en el móvil, donde no cabe. */}
                    {current && (
                      <span className="hidden text-faint sm:inline">· {t(current.esfuerzo)}</span>
                    )}
                    <Chevron className={`h-3.5 w-3.5 transition ${menu ? "rotate-180" : ""}`} />
                  </button>

                  {menu && (
                    <div className="absolute bottom-full right-0 z-30 mb-2 w-[300px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow)]">
                      <div className="flex items-center justify-between border-b border-line px-3.5 py-2 text-[11px] uppercase tracking-wide text-faint">
                        <span>{t("app.level")}</span>
                        <span>{t("effort.title")}</span>
                      </div>

                      {/* Automático, arriba del todo y sin esfuerzo que
                          enseñar: el esfuerzo lo decide él según preguntes. */}
                      <button
                        onClick={() => {
                          setLevel("auto");
                          setMenu(false);
                        }}
                        className={`flex w-full items-start gap-3 border-b border-line px-3.5 py-3 text-left transition hover:bg-panel-hi ${
                          level === "auto" ? "bg-panel-hi" : ""
                        }`}
                      >
                        <IconoNivel nivel="auto" className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--acento-2)" }} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-medium">{t("app.auto")}</span>
                          <span className="block text-[12px] text-faint">{t("app.autoDesc")}</span>
                        </span>
                      </button>

                      {LEVEL_META.map((l) => {
                        // Un nivel que el plan no incluye no se ofrece como si
                        // funcionara: se marca y se manda a la página de precios.
                        const bloqueado = !permitidos.includes(l.id);

                        const contenido = (
                          <>
                            <IconoNivel
                              nivel={l.id}
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: bloqueado ? "var(--faint)" : LEVELS[l.id].color }}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13.5px] font-medium">{t(l.label)}</span>
                              <span className="block text-[12px] text-faint">
                                {bloqueado ? t("app.upgrade") : t(l.desc)}
                              </span>
                            </span>
                            <span className="shrink-0 text-right text-[12px] text-muted">
                              <span className="block">{t(l.esfuerzo)}</span>
                              <span className="block text-[11px] text-faint">
                                {/* "1 créditos" no lo dice nadie. */}
                                {t(
                                  LEVELS[l.id].credits === 1 ? "app.costChipOne" : "app.costChip",
                                ).replace("{n}", String(LEVELS[l.id].credits))}
                              </span>
                            </span>
                          </>
                        );

                        const clases = `flex w-full items-start gap-3 px-3.5 py-3 text-left transition hover:bg-panel-hi ${
                          level === l.id ? "bg-panel-hi" : ""
                        } ${bloqueado ? "opacity-55" : ""}`;

                        return bloqueado ? (
                          <Link key={l.id} href="/precios" className={clases} onClick={() => setMenu(false)}>
                            {contenido}
                          </Link>
                        ) : (
                          <button
                            key={l.id}
                            onClick={() => {
                              setLevel(l.id);
                              setMenu(false);
                            }}
                            className={clases}
                          >
                            {contenido}
                          </button>
                        );
                      })}

                      <p className="border-t border-line px-3.5 py-2.5 text-[11.5px] leading-relaxed text-faint">
                        {level === "auto" ? t("app.autoNote") : t("effort.note")}
                      </p>
                    </div>
                  )}
                </div>

                {/* AQUÍ ESTUVO UN BOTÓN DE "LAS 3 IAs", Y SE QUITÓ.
 
                    Pegado al de enviar, un atajo de 240 créditos —seis veces
                    Forja— se pulsa sin querer, y el menú de niveles ya
                    explica lo que es. Si alguna vez hace falta sacarlo de
                    ahí, el sitio es el menú, no la fila de enviar. */}
                <button
                  onClick={submit}
                  disabled={(!text.trim() && !adjuntos.length) || busy || leyendo}
                  className={`grid h-9 w-9 place-items-center rounded-lg transition disabled:cursor-not-allowed ${
                    /* Vacía, gris: que se lea "aún no has escrito" y no
                       "esto está roto". En cuanto hay algo, naranja. */
                    (text.trim() || adjuntos.length) && !busy && !leyendo
                      ? "brand-grad text-on-accent hover:opacity-90"
                      : "bg-panel-hi text-faint"
                  }`}
                  title={t("app.send")}
                  aria-label={t("app.send")}
                >
                  <Send className="h-[18px] w-[18px]" />
                </button>
              </div>
            </>
          ) : (
            /* EN CONVERSACIÓN, COMO LA DE CLAUDE: la caja solo para
               escribir y enviar, y las herramientas fuera, debajo. Al
               arrancar sí va todo dentro, que es cuando se elige. */
            <div className="flex items-end gap-2 pr-2 pb-[5px]">
              <textarea
                ref={box}
                rows={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                onPaste={(e) => {
                  /* Pegar una captura de pantalla. Es como la gente manda
                     de verdad una imagen: Imprimir pantalla y Ctrl+V. */
                  const pegados = [...e.clipboardData.files].filter((f) => tipoAceptado(tipoDe(f)));
                  if (!pegados.length) return;
                  e.preventDefault();
                  anadirArchivos(pegados);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault();
                    submit();
                  }
                }}
                placeholder={t(arranque ? "app.placeholder" : "app.placeholderChat")}
                /* CON SITIO PARA ESCRIBIR, NO UN RENGLÓN.
 
                   Una caja de la altura justa de una línea parece un
                   buscador: invita a meter cuatro palabras. Con dos líneas
                   de alto por dentro invita a contar lo que te pasa, que es
                   con lo que Kairo hace algo decente.
 
                   El alto mínimo va en CSS y no en el `rows`: la caja crece
                   sola con el texto escribiendo `style.height`, y un mínimo
                   en CSS manda sobre esa altura sin pelearse con ella. */
                className={`block max-h-[200px] w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-faint ${
                  arranque ? "min-h-[52px] px-4 pt-4" : "min-h-[44px] flex-1 px-4 py-[11px]"
                }`}
              />
                {/* AQUÍ ESTUVO UN BOTÓN DE "LAS 3 IAs", Y SE QUITÓ.
 
                    Pegado al de enviar, un atajo de 240 créditos —seis veces
                    Forja— se pulsa sin querer, y el menú de niveles ya
                    explica lo que es. Si alguna vez hace falta sacarlo de
                    ahí, el sitio es el menú, no la fila de enviar. */}
                <button
                  onClick={submit}
                  disabled={(!text.trim() && !adjuntos.length) || busy || leyendo}
                  className={`grid h-9 w-9 place-items-center rounded-lg transition disabled:cursor-not-allowed ${
                    /* Vacía, gris: que se lea "aún no has escrito" y no
                       "esto está roto". En cuanto hay algo, naranja. */
                    (text.trim() || adjuntos.length) && !busy && !leyendo
                      ? "brand-grad text-on-accent hover:opacity-90"
                      : "bg-panel-hi text-faint"
                  }`}
                  title={t("app.send")}
                  aria-label={t("app.send")}
                >
                  <Send className="h-[18px] w-[18px]" />
                </button>
            </div>
          )}
        </div>

        {!arranque && (
          <div className="mt-1.5 flex items-center gap-1.5 px-1">
            <input
              ref={selector}
              type="file"
              multiple
              accept={ADJUNTOS_ACEPTADOS}
              className="hidden"
              onChange={(e) => {
                anadirArchivos(e.target.files);
                // Para que elegir dos veces el mismo archivo funcione.
                e.target.value = "";
              }}
            />
            <button
              onClick={() => selector.current?.click()}
              disabled={leyendo || adjuntos.length >= ADJUNTOS.max}
              className="grid h-9 w-9 place-items-center rounded-lg text-muted transition hover:bg-panel-hi hover:text-fg disabled:opacity-40"
              title={t("file.attach")}
              aria-label={t("file.attach")}
            >
              <Clip className={`h-[18px] w-[18px] ${leyendo ? "animate-pulse" : ""}`} />
            </button>
            {conMicrofono && (
              <button
                onClick={micro}
                aria-pressed={escuchando}
                title={escuchando ? t("app.stopVoice") : t("app.voice")}
                aria-label={escuchando ? t("app.stopVoice") : t("app.voice")}
                className={`grid h-9 w-9 place-items-center rounded-lg transition ${
                  escuchando
                    ? "bg-acento/15 text-acento ring-1 ring-acento/50"
                    : "text-muted hover:bg-panel-hi hover:text-fg"
                }`}
              >
                <Mic className={`h-[18px] w-[18px] ${escuchando ? "animate-pulse" : ""}`} />
              </button>
            )}

            
            {/* Selector de Mente. Compacto a propósito: al lado del de
                nivel, y en el móvil solo el icono cuando no hay ninguna. */}
            <div className={seccionVisible("mentes") ? "relative" : "hidden"} ref={wrapMente}>
              <button
                onClick={abrirMentes}
                aria-expanded={menuMente}
                title={t("mente.one")}
                className={`inline-flex max-w-[150px] items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[12.5px] font-medium transition ${
                  mente
                    ? "border-acento/50 bg-acento/10 text-fg"
                    : "border-line text-muted hover:border-line-hi hover:text-fg"
                }`}
              >
                {mente ? (
                  <>
                    <span className="text-[14px] leading-none">{mente.emoji}</span>
                    <span className="truncate">{mente.nombre}</span>
                  </>
                ) : (
                  <Brain className="h-[15px] w-[15px]" />
                )}
              </button>

              {mente && (
                <button
                  onClick={() => setMente(null)}
                  title={t("mente.none")}
                  aria-label={t("mente.none")}
                  className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full border border-line bg-panel text-faint transition hover:text-fg"
                >
                  <Close className="h-2.5 w-2.5" />
                </button>
              )}

              {menuMente && (
                <div className="absolute bottom-full left-0 z-30 mb-2 w-[260px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow)]">
                  <button
                    onClick={() => {
                      setMente(null);
                      setMenuMente(false);
                    }}
                    className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition hover:bg-panel-hi ${
                      mente ? "" : "bg-panel-hi"
                    }`}
                  >
                    <Brain className="mt-0.5 h-4 w-4 shrink-0 text-faint" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-medium">{t("mente.none")}</span>
                      <span className="block text-[12px] text-faint">{t("mente.noneDesc")}</span>
                    </span>
                  </button>

                  <div className="max-h-[210px] overflow-y-auto border-t border-line">
                    {(mentes ?? []).map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setMente(m);
                          setMenuMente(false);
                        }}
                        className={`flex w-full items-start gap-3 px-3.5 py-2.5 text-left transition hover:bg-panel-hi ${
                          mente?.id === m.id ? "bg-panel-hi" : ""
                        }`}
                      >
                        <span className="mt-0.5 shrink-0 text-[15px] leading-none">{m.emoji}</span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[13.5px] font-medium">
                            {m.nombre}
                          </span>
                          {m.descripcion && (
                            <span className="block truncate text-[12px] text-faint">
                              {m.descripcion}
                            </span>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>

                  <Link
                    href="/mentes"
                    onClick={() => setMenuMente(false)}
                    className="block border-t border-line px-3.5 py-2.5 text-[12.5px] text-muted transition hover:bg-panel-hi hover:text-fg"
                  >
                    {t("mente.manage")}
                  </Link>
                </div>
              )}
            </div>

            {!arranque && (
              <span className="hidden min-w-0 flex-1 truncate text-center text-[11.5px] text-faint sm:block">
                {t("app.disclaimer")}
              </span>
            )}
            <div className="relative ml-auto" ref={wrap}>
              <button
                onClick={() => setMenu((v) => !v)}
                aria-expanded={menu}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[12.5px] font-medium text-muted transition hover:border-line-hi hover:text-fg"
              >
                <IconoNivel
                  nivel={current ? current.id : "auto"}
                  className="h-3.5 w-3.5"
                  style={{ color: current ? LEVELS[current.id].color : "var(--acento-2)" }}
                />
                {current ? t(current.label) : t("app.auto")}
                {/* CUÁNTO SE LO VA A PENSAR.
 
                    En Automático no se pone nada: el nivel lo decide
                    Kairo al leer la pregunta, así que antes de enviar no
                    hay esfuerzo que prometer.
 
                    Se esconde en el móvil, donde no cabe. */}
                {current && (
                  <span className="hidden text-faint sm:inline">· {t(current.esfuerzo)}</span>
                )}
                <Chevron className={`h-3.5 w-3.5 transition ${menu ? "rotate-180" : ""}`} />
              </button>

              {menu && (
                <div className="absolute bottom-full right-0 z-30 mb-2 w-[300px] overflow-hidden rounded-xl border border-line bg-panel shadow-[var(--shadow)]">
                  <div className="flex items-center justify-between border-b border-line px-3.5 py-2 text-[11px] uppercase tracking-wide text-faint">
                    <span>{t("app.level")}</span>
                    <span>{t("effort.title")}</span>
                  </div>

                  {/* Automático, arriba del todo y sin esfuerzo que
                      enseñar: el esfuerzo lo decide él según preguntes. */}
                  <button
                    onClick={() => {
                      setLevel("auto");
                      setMenu(false);
                    }}
                    className={`flex w-full items-start gap-3 border-b border-line px-3.5 py-3 text-left transition hover:bg-panel-hi ${
                      level === "auto" ? "bg-panel-hi" : ""
                    }`}
                  >
                    <IconoNivel nivel="auto" className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--acento-2)" }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-medium">{t("app.auto")}</span>
                      <span className="block text-[12px] text-faint">{t("app.autoDesc")}</span>
                    </span>
                  </button>

                  {LEVEL_META.map((l) => {
                    // Un nivel que el plan no incluye no se ofrece como si
                    // funcionara: se marca y se manda a la página de precios.
                    const bloqueado = !permitidos.includes(l.id);

                    const contenido = (
                      <>
                        <IconoNivel
                          nivel={l.id}
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: bloqueado ? "var(--faint)" : LEVELS[l.id].color }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13.5px] font-medium">{t(l.label)}</span>
                          <span className="block text-[12px] text-faint">
                            {bloqueado ? t("app.upgrade") : t(l.desc)}
                          </span>
                        </span>
                        <span className="shrink-0 text-right text-[12px] text-muted">
                          <span className="block">{t(l.esfuerzo)}</span>
                          <span className="block text-[11px] text-faint">
                            {/* "1 créditos" no lo dice nadie. */}
                            {t(
                              LEVELS[l.id].credits === 1 ? "app.costChipOne" : "app.costChip",
                            ).replace("{n}", String(LEVELS[l.id].credits))}
                          </span>
                        </span>
                      </>
                    );

                    const clases = `flex w-full items-start gap-3 px-3.5 py-3 text-left transition hover:bg-panel-hi ${
                      level === l.id ? "bg-panel-hi" : ""
                    } ${bloqueado ? "opacity-55" : ""}`;

                    return bloqueado ? (
                      <Link key={l.id} href="/precios" className={clases} onClick={() => setMenu(false)}>
                        {contenido}
                      </Link>
                    ) : (
                      <button
                        key={l.id}
                        onClick={() => {
                          setLevel(l.id);
                          setMenu(false);
                        }}
                        className={clases}
                      >
                        {contenido}
                      </button>
                    );
                  })}

                  <p className="border-t border-line px-3.5 py-2.5 text-[11.5px] leading-relaxed text-faint">
                    {level === "auto" ? t("app.autoNote") : t("effort.note")}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {avisoArchivo && (
          <p className="mt-2 text-center text-[12px] leading-relaxed text-gold">{avisoArchivo}</p>
        )}
        {leyendo && !avisoArchivo && (
          <p className="mt-2 text-center text-[12px] text-muted">{t("file.reading")}</p>
        )}
        {/* Que quede dicho dónde acaban los archivos: se leen y se
            tiran. Es justo lo que uno querría saber antes de subir una
            factura o los apuntes de clase. */}
        {Boolean(adjuntos.length) && !avisoArchivo && !leyendo && (
          <p className="mt-2 text-center text-[11.5px] text-faint">{t("file.notKept")}</p>
        )}
        {/* La onda, debajo de la caja: puntitos que se hacen rayas al hablar */}
        <OndaVoz ref={onda} activa={escuchando} etiqueta={t("app.listening")} />
        {sinPermiso && (
          <p className="mt-2 text-center text-[12px] leading-relaxed text-gold">
            {t("app.micDenied")}
          </p>
        )}
        {perfil.demo && !escuchando && !sinPermiso && !avisoArchivo && !adjuntos.length && (
          <p className="mt-2 text-center text-[11.5px] text-faint">{t("app.demo")}</p>
        )}
      </div>
    </div>
  );
}
