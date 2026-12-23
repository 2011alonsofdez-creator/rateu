"use client";

import { renovarSesion } from "@/lib/supabase/client";
import { seccionDeRuta, seccionVisible } from "@/lib/version";
import Link from "next/link";
import { apuntar } from "@/lib/rastro";
import { detectarEncargo } from "@/lib/coworks/detectar";
import { Suspense, memo, useEffect, useRef, useState } from "react";
import { NECESITA_UBICACION } from "@/lib/ia/mapas";
import { PIDE_TIEMPO, lugarDelTiempo } from "@/lib/ia/al-dia";
import { MapaLugares } from "@/components/MapaLugares";
import { useRouter, useSearchParams } from "next/navigation";
import { useUi, type Lang, type TKey } from "@/lib/i18n";
import { LEVELS, pick, type Level, type Message, type Nivel } from "@/lib/mock";
import { useCredits } from "@/lib/credits";
import { usePerfil } from "@/lib/perfil-cliente";
import { useHistorial } from "@/lib/historial";
import { saludarA } from "@/lib/saludos";
import { Gorro, Nieve, useNavidad } from "@/components/Navidad";
import { callar, hayVozParaLeer, leerEnVozAlta, prepararLectura, prepararVoces } from "@/lib/voz";
import { borrarDesde } from "@/app/(app)/actions";
import { esImagen, type Adjunto, type Fuente, type Mente, type MensajeGuardado } from "@/lib/tipos";
import { sePuedeVer, VerAdjunto } from "@/components/VerAdjunto";
import { CompartirChat } from "@/components/CompartirChat";
import { DescargarRespuesta } from "@/components/DescargarRespuesta";
import { TarjetaEvento } from "@/components/TarjetaEvento";
import { tamano } from "@/lib/archivos";
import { idDeYoutube, primerEnlaceDeYoutube } from "@/lib/fichas";
import { Composer } from "@/components/Composer";
import { Fuentes } from "@/components/Fuentes";
import { Markdown } from "@/components/Markdown";
import { sinCitas } from "@/lib/markdown";
import { Pensando } from "@/components/Pensando";
import { Marca } from "@/components/Logo";
import { Birrete, Altavoz, Bolt, Brain, Check, Chevron, Clock, Code as Codigo, Copy, Fichas, Papel, Pencil, PulgarAbajo, PulgarArriba, Refresh, Stop } from "@/components/Icons";

/* Respuestas de ejemplo. Solo se usan en modo demo, cuando no hay
   Supabase ni clave de Gemini configurados. */
const DEMO: Record<Level, Record<Lang, string>> = {
  fast: {
    es: "Esto es el **modo demo**: no hay ninguna IA detrás todavía, solo un texto de ejemplo.\n\nConfigura Supabase y la clave de Gemini y aquí empezará a responder de verdad.",
    en: "This is **demo mode**: there is no AI behind this yet, just sample text.\n\nSet up Supabase and the Gemini key and this will start answering for real.",
  },
  normal: {
    es: "Modo demo. Con las claves puestas, este nivel usa un modelo mejor y responde de verdad.",
    en: "Demo mode. With the keys in place, this level uses a better model and answers for real.",
  },
  forja: {
    es: "Modo demo. Forja es el nivel para trabajar a fondo: programar, analizar y crear.",
    en: "Demo mode. Forge is the level for deep work: coding, analysis and creation.",
  },
  mega: {
    es: "Modo demo. Conectado de verdad, el Mega-Prompt pregunta a varios modelos a la vez y escribe una sola respuesta con lo mejor de cada uno.",
    en: "Demo mode. Properly connected, the Mega-Prompt asks several models at once and writes a single answer with the best of each.",
  },
};

/* LAS CINCO SECCIONES.
 
   Antes la primera era "Chat · pregunta lo que sea", que con la caja de
   escribir justo encima sobra. En su sitio va Code, que es de lo mejor
   que hace y no se veía desde la portada. Los textos son cortos a
   propósito: son atajos, no publicidad. */
const CARDS: {
  icon: typeof Codigo;
  title: TKey;
  desc: TKey;
  href?: string;
  prompt?: { es: string; en: string };
}[] = [
  { icon: Birrete, title: "card.estudio", desc: "card.estudioDesc", href: "/estudio" },
  { icon: Codigo, title: "card.code", desc: "card.codeDesc", href: "/code" },
  { icon: Papel, title: "card.paperwork", desc: "card.paperworkDesc", href: "/paperwork" },
  { icon: Fichas, title: "card.gist", desc: "card.gistDesc", href: "/gist" },
  { icon: Brain, title: "card.mentes", desc: "card.mentesDesc", href: "/mentes" },
  { icon: Clock, title: "card.cowork", desc: "card.coworkDesc", href: "/coworks" },
];

/* La página lee la dirección (?c= y ?mente=), y eso obliga a envolverla:
   sin el Suspense, Next no puede adelantar nada del HTML. */
/* "hace 20 min", "hace 2 h", "ayer".
 *
 * Una fecha completa no dice nada al lado de un título: lo que se quiere
 * saber de un vistazo es si eso es de hace un rato o de la semana
 * pasada, para decidir si seguir ahí o empezar de cero. */
function cuandoFue(iso: string, t: (k: TKey) => string): string {
  const minutos = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (minutos < 1) return t("time.now");
  if (minutos < 60) return t("time.min").replace("{n}", String(minutos));
  const horas = Math.round(minutos / 60);
  if (horas < 24) return t("time.hour").replace("{n}", String(horas));
  const dias = Math.round(horas / 24);
  if (dias === 1) return t("time.yesterday");
  return t("time.day").replace("{n}", String(dias));
}

export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <Chat />
    </Suspense>
  );
}

/** La zona horaria de este navegador, o nada si no se puede saber. */
/** Tu ubicación del navegador, o null si no la da en 6 s o la deniegas. */
function miUbicacion(): Promise<{ lat: number; lon: number } | null> {
  return new Promise((ok) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return ok(null);
    const reloj = setTimeout(() => ok(null), 6500);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        clearTimeout(reloj);
        // Redondeada a unos 100 m antes de salir del navegador.
        ok({ lat: Math.round(p.coords.latitude * 1000) / 1000, lon: Math.round(p.coords.longitude * 1000) / 1000 });
      },
      () => {
        clearTimeout(reloj);
        ok(null);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 10 * 60_000 },
    );
  });
}

function zonaDelNavegador(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  } catch {
    return undefined;
  }
}

/* Saca el texto a ritmo constante en vez de a ráfagas.
 *
 * El modelo no manda el texto letra a letra: llega a trompicones, y a
 * veces un párrafo entero de golpe. Pintarlo tal cual da esa sensación de
 * tirones. Esto guarda lo que llega y lo va soltando; si se acumula
 * mucho, acelera, para no quedarse por detrás de lo que ya está dicho. */
function suavizado(anadir: (v: string) => void, alVaciarse: () => void) {
  let pendiente = "";
  let animando = false;
  let terminado = false;

  const soltar = () => {
    if (!pendiente) {
      animando = false;
      if (terminado) alVaciarse();
      return;
    }

    let n = Math.max(3, Math.ceil(pendiente.length / 25));
    // Sin partir un emoji por la mitad: ocupa dos posiciones.
    const codigo = pendiente.charCodeAt(n - 1);
    if (codigo >= 0xd800 && codigo <= 0xdbff) n += 1;

    anadir(pendiente.slice(0, n));
    pendiente = pendiente.slice(n);
    requestAnimationFrame(soltar);
  };

  return {
    encolar(v: string) {
      if (!v) return;
      pendiente += v;
      if (animando) return;
      animando = true;
      requestAnimationFrame(soltar);
    },
    cerrar() {
      terminado = true;
      if (!animando) alVaciarse();
    },
  };
}

function Chat() {
  const { t, lang } = useUi();
  const router = useRouter();
  const params = useSearchParams();
  const perfil = usePerfil();
  const historial = useHistorial();
  const { credits, spend, sincronizar } = useCredits();

  const [messages, setMessages] = useState<Message[]>([]);
  /* "auto" = que lo elija Kairo. Es lo que viene puesto de fábrica:
     acertar el nivel no es trabajo del que pregunta. */
  const [level, setLevel] = useState<Nivel>("auto");

  /* El nivel que se ha usado de verdad. En automático no se sabe hasta
     que el servidor lo dice, y hace falta para la etiqueta y para
     apuntar bien lo que ha costado el mensaje. */
  const [nivelReal, setNivelReal] = useState<Level>();
  const elegido = useRef<{ nivel: Level; auto: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [modelo, setModelo] = useState<string>();
  const [buscando, setBuscando] = useState(false);
  /* En qué va el Mega-Prompt: preguntando a varios o comparando lo que
     han dicho. Lo manda el servidor, porque es el único que lo sabe. */
  const [paso, setPaso] = useState<"consultando" | "comparando" | "mapa" | "web" | "agenda" | "tiempo" | "cambio" | "futbol" | "festivos" | null>(null);
  const [mente, setMente] = useState<Mente | null>(null);
  /* Id del mensaje que se está escribiendo ahora mismo. Hace falta aparte
     de `busy`, porque `busy` se apaga con la primera palabra y el logo
     tiene que seguir vivo hasta la última. */
  const [escribiendo, setEscribiendo] = useState<string>();
  /* En qué conversación estamos. Null = todavía no existe; se creará
     con el primer mensaje. */
  const [conversacion, setConversacion] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<TKey>();
  const [detalle, setDetalle] = useState<string>();
  /** Segundos que el proveedor pide esperar, cuando los dice. */
  const [espera, setEspera] = useState<number>();
  const [noCredits, setNoCredits] = useState(false);

  /* Si Kairo busca en internet. El automático acierta casi siempre, y
     para el resto está esto: cuando falla, quien pregunta sabe que esa
     pregunta era de actualidad y Kairo no.

     Arranca en "auto" y lo guardado se lee DESPUÉS de pintar: el
     servidor no tiene localStorage, así que leerlo al pintar daría dos
     HTML distintos para la misma página y React se quejaría con razón. */

  /* UN ENLACE DE VÍDEO ESPERANDO RESPUESTA.
   *
   * Pegar un enlace de YouTube no significa "resúmemelo": la mitad de
   * las veces es "¿esto es verdad?" o "¿de qué va este canal?". Ver un
   * vídeo entero tarda casi un minuto y cuesta créditos, así que no se
   * hace por su cuenta: se pregunta.
   *
   * Y se guarda la lista de mensajes de ese momento, no solo el enlace:
   * si dices que no, hay que poder seguir desde ahí sin volver a
   * escribir la pregunta. */
  const [video, setVideo] = useState<{ url: string; lista: Message[] } | null>(null);
  const [resumiendo, setResumiendo] = useState(false);
  const [falloVideo, setFalloVideo] = useState<TKey>();
  const bottom = useRef<HTMLDivElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  /* ¿Está el usuario pegado al final? Mientras lo esté, la conversación
     baja sola con cada palabra que llega. En cuanto sube a releer algo,
     deja de arrastrarle: antes el chat le devolvía abajo cada pocas
     décimas y era imposible leer nada mientras Kairo escribía. */
  const pegado = useRef(true);
  const [abajo, setAbajo] = useState(true);
  /* Cuál está ya en pantalla. Sin esto, cambiar la dirección al crear una
     conversación volvería a cargarla y borraría lo que se está escribiendo. */
  const puesta = useRef<string | null>(null);

  const mirarPosicion = () => {
    const el = caja.current;
    if (!el) return;
    // 80 píxeles de margen: si casi está abajo, cuenta como abajo.
    const cerca = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    pegado.current = cerca;
    setAbajo(cerca);
  };

  const bajarDelTodo = () => {
    pegado.current = true;
    setAbajo(true);
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!pegado.current) return;
    /* Mientras se escribe, el salto es instantáneo: con "smooth" sesenta
       veces por segundo el navegador se pelea consigo mismo y da tirones.
       Cuando no se escribe, suave, que es cuando se nota bonito. */
    bottom.current?.scrollIntoView({ behavior: escribiendo ? "auto" : "smooth" });
  }, [messages, busy, escribiendo]);

  /* Al llegar desde "Usar en el chat" la Mente viene en la dirección.
     Solo preselecciona; quien decide de verdad qué Mente se usa es el
     servidor, que la busca por su identificador. */
  useEffect(() => {
    const id = params.get("mente");
    if (!id) return;

    fetch("/api/mentes")
      .then((r) => r.json())
      .then((j) => {
        const m = (j?.mentes as Mente[] | undefined)?.find((x) => x.id === id);
        if (m) setMente(m);
      })
      .catch(() => {
        /* sin Mentes: el chat funciona igual */
      });
  }, [params]);

  /* Abrir una conversación guardada, o empezar una limpia si no hay ?c=.
     Es lo que hace que "Nuevo chat" vacíe la pantalla: cambia la
     dirección, y esto se entera. */
  useEffect(() => {
    const c = params.get("c");
    if (c === puesta.current) return; // ya está en pantalla
    puesta.current = c;

    // Otra conversación: el vídeo que estaba esperando no es de aquí.
    setVideo(null);
    setFalloVideo(undefined);

    if (!c) {
      setMessages([]);
      setConversacion(null);
      setMente(null);
      setError(undefined);
      return;
    }

    setCargando(true);
    fetch(`/api/conversaciones/${c}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("404"))))
      .then((j) => {
        const guardados = (j?.mensajes ?? []) as MensajeGuardado[];
        setMessages(
          guardados.map((m) => ({
            id: m.id,
            // Al venir de la base de datos, el identificador ES el suyo.
            dbId: m.id,
            role: m.rol,
            content: { es: m.contenido, en: m.contenido },
            model: m.modelo ?? undefined,
            level: (m.nivel as Level | null) ?? undefined,
            credits: m.rol === "kairo" ? m.creditos : undefined,
            fuentes: m.fuentes.length ? m.fuentes : undefined,
            busquedas: m.busquedas.length ? m.busquedas : undefined,
          })),
        );
        setConversacion(c);

        // Si la conversación se abrió con una Mente, se sigue con ella.
        const menteId = j?.conversacion?.menteId as string | null | undefined;
        if (!menteId) return setMente(null);
        return fetch("/api/mentes")
          .then((r) => r.json())
          .then((jm) => {
            const m = (jm?.mentes as Mente[] | undefined)?.find((x) => x.id === menteId);
            setMente(m ?? null);
          });
      })
      .catch(() => {
        // Borrada, o de otra persona: se vuelve a un chat en blanco.
        setMessages([]);
        setConversacion(null);
        puesta.current = null;
      })
      .finally(() => setCargando(false));
  }, [params]);

  /* Responder de mentira, para el modo demo. Escribe igual que la web de
     verdad: si aquí saliera de golpe, estaríamos enseñando algo que no
     se parece al producto. */
  const responderDemo = async (coste: number) => {
    await spend(coste, `demo ${level}`);
    const idK = `k${Date.now()}`;

    window.setTimeout(() => {
      setBusy(false);
      setEscribiendo(idK);
      setMessages((m) => [
        ...m,
        { id: idK, role: "kairo", level: level === "auto" ? "normal" : level,
          credits: coste, model: "demo", content: { es: "", en: "" } },
      ]);

      const flujo = suavizado(
        (v) =>
          setMessages((m) => {
            const copia = [...m];
            const ult = copia[copia.length - 1];
            if (ult?.id !== idK) return m;
            copia[copia.length - 1] = {
              ...ult,
              content: { es: ult.content.es + v, en: ult.content.en + v },
            };
            return copia;
          }),
        () => setEscribiendo(undefined),
      );
      flujo.encolar(DEMO[level === "auto" ? "normal" : level][lang]);
      flujo.cerrar();
    }, 700);
  };

  /* Pone la pantalla en modo "estoy trabajando" y lanza la respuesta,
     con IA de verdad o con la de ejemplo. Lo usan enviar, editar y
     regenerar: los tres acaban en el mismo sitio. */
  const arrancarRespuesta = async (lista: Message[], esReintento: boolean) => {
    const coste = costeMinimo;
    setNivelReal(undefined);
    elegido.current = null;
    pegado.current = true;
    setAbajo(true);
    setBusy(true);
    setModelo(undefined);

    if (perfil.demo) return responderDemo(coste);
    await pedir(lista, esReintento);
  };

  /* Los archivos ya enviados dejan de hacer falta enteros: el modelo
     ya los vio. Se queda la miniatura de las fotos pequeñas, para que
     la conversación siga teniendo sentido al mirarla, y del resto solo
     el nombre. Un PDF de tres megas por mensaje, multiplicado por una
     tarde de preguntas, es memoria del navegador tirada. */
  const aligerar = (lista: Message[]): Message[] =>
    lista.map((m) =>
      m.adjuntos?.length
        ? {
            ...m,
            adjuntos: m.adjuntos.map((a) =>
              esImagen(a.tipo) && a.datos.length <= 300_000 ? a : { ...a, datos: "" },
            ),
          }
        : m,
    );

  /* Lo que va a costar, para avisar ANTES de molestar al servidor. En
     automático no se puede saber todavía, así que se comprueba contra
     el más barato: si no llega ni para eso, no llega para nada. */
  const costeMinimo = level === "auto" ? LEVELS.fast.credits : LEVELS[level].credits;

  const send = async (texto: string, adjuntos: Adjunto[] = []) => {
    const coste = costeMinimo;
    setError(undefined);
    setDetalle(undefined);
    /* La pregunta de antes sobre un vídeo ya no viene al caso: su lista
       de mensajes es la de hace dos preguntas y responderla ahora
       borraría lo de en medio. */
    setVideo(null);
    setFalloVideo(undefined);

    // Comprobación rápida para no molestar al servidor en vano.
    // La que decide de verdad está en la base de datos.
    if (coste > credits) {
      setNoCredits(true);
      return;
    }

    const bi = { es: texto, en: texto };
    const conElMio: Message[] = [
      ...aligerar(messages),
      {
        id: `u${Date.now()}`,
        role: "user",
        content: bi,
        adjuntos: adjuntos.length ? adjuntos : undefined,
      },
    ];
    setMessages(conElMio);

    /* ¿Lleva un vídeo de YouTube? Entonces no se contesta todavía: se
       pregunta qué quieres. Con archivos adjuntos no, porque entonces
       el enlace es parte de lo que estás mandando, no el tema.

       En la demostración la tarjeta sale igual, sin los botones de
       resumir: que exista se tiene que ver, pero prometer un resumen
       que ahí no se puede hacer sería peor que no decir nada. */
    const enlace = adjuntos.length ? null : primerEnlaceDeYoutube(texto);
    if (enlace) {
      setFalloVideo(undefined);
      setVideo({ url: enlace, lista: conElMio });
      return;
    }

    await arrancarRespuesta(conElMio, false);
  };

  /* Que lo conteste sin ver el vídeo. La pregunta ya está en pantalla,
     así que se sigue desde donde se dejó. */
  const noVerVideo = async () => {
    const pendiente = video;
    if (!pendiente || resumiendo) return;
    setVideo(null);
    setFalloVideo(undefined);
    await arrancarRespuesta(pendiente.lista, false);
  };

  /* Ver el vídeo y contarlo por partes.
   *
   * Lo hace la misma API que Gist, y por eso la ficha queda guardada:
   * el resumen de un vídeo de cuarenta minutos no debería hundirse en
   * el historial del chat a los dos días. */
  const verVideo = async (idioma: "es" | "original") => {
    const pendiente = video;
    if (!pendiente || resumiendo) return;

    setResumiendo(true);
    setFalloVideo(undefined);

    try {
      const r = await fetch("/api/gist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: pendiente.url, idioma }),
      });
      const j = await r.json().catch(() => null);

      if (!r.ok || !j?.ficha) {
        if (j?.error === "sin_creditos") setNoCredits(true);
        else setFalloVideo(j?.error === "sin_clave" ? "gist.noKey" : "chat.videoFailed");
        return;
      }

      const f = j.ficha as { titulo: string; autor: string; resumen: string };
      const cabecera = `## ${f.titulo}${f.autor ? `\n\n*${f.autor}*` : ""}`;
      /* Y se dice que queda guardado. El resumen de un vídeo largo es
         lo último que uno quiere volver a pagar por haber cerrado la
         pestaña, así que conviene saber dónde está. */
      const cuerpo = `${cabecera}\n\n${f.resumen}\n\n*[${t("chat.videoSaved")}](/gist)*`;

      setVideo(null);
      setMessages((m) => [
        ...m,
        {
          id: `k${Date.now()}`,
          role: "kairo",
          content: { es: cuerpo, en: cuerpo },
          level: "normal",
          credits: LEVELS.normal.credits,
        },
      ]);

      if (j.saldo) {
        sincronizar(Number(j.saldo.creditos ?? 0), Number(j.saldo.creditosExtra ?? 0));
      }
      // Que la ficha salga ya en Gist la próxima vez que se abra.
      router.refresh();
    } catch {
      setFalloVideo("err.red");
    } finally {
      setResumiendo(false);
    }
  };

  /* Editar una pregunta ya enviada.
   *
   * Te has equivocado escribiendo y la respuesta ya no vale: contesta a
   * lo que escribiste, no a lo que querías decir. Así que la pregunta
   * se cambia y se vuelve a preguntar desde ahí, y todo lo que venía
   * después se va. También de la base de datos: si se quedara, al
   * reabrir la conversación aparecerían la pregunta vieja y la nueva
   * una detrás de otra, como si hubieras preguntado dos veces. */
  const editar = async (id: string, nuevo: string) => {
    if (busy) return;

    const idx = messages.findIndex((m) => m.id === id);
    if (idx < 0) return;

    const original = messages[idx];
    const texto = nuevo.trim();
    if (!texto || texto === pick(original.content, lang)) return;

    const coste = costeMinimo;
    if (coste > credits) return setNoCredits(true);

    setError(undefined);
    setDetalle(undefined);
    setVideo(null);

    if (conversacion && original.dbId && !perfil.demo) {
      await borrarDesde(conversacion, original.dbId);
    }

    /* Los archivos que llevaba siguen con la pregunta corregida: has
       cambiado lo que preguntas, no lo que le enseñas. Solo los que
       todavía están enteros en memoria; de los viejos se soltó el
       contenido y volver a mandarlos sería mandar un archivo vacío. */
    const conservados = original.adjuntos?.filter((a) => a.datos);

    const lista: Message[] = [
      ...messages.slice(0, idx),
      {
        id: `u${Date.now()}`,
        role: "user",
        content: { es: texto, en: texto },
        adjuntos: conservados?.length ? conservados : undefined,
      },
    ];
    setMessages(lista);
    await arrancarRespuesta(lista, false);
  };

  /* Volver a pedir la última respuesta. La pregunta sigue donde estaba
     —en pantalla y en la base de datos—, así que no se vuelve a guardar;
     lo que se tira es la respuesta que no te ha servido. */
  const regenerar = async (id: string) => {
    if (busy) return;

    const idx = messages.findIndex((m) => m.id === id);
    if (idx < 0 || messages[idx].role !== "kairo") return;

    const coste = costeMinimo;
    if (coste > credits) return setNoCredits(true);

    setError(undefined);
    setDetalle(undefined);
    setVideo(null);

    const dbId = messages[idx].dbId;
    if (conversacion && dbId && !perfil.demo) {
      await borrarDesde(conversacion, dbId);
    }

    const lista = messages.slice(0, idx);
    setMessages(lista);
    await arrancarRespuesta(lista, true);
  };

  /* Habla con el servidor con la lista de mensajes que se le dé.
     Separado de `send` para poder reintentar sin volver a añadir tu
     pregunta: en un reintento ya está en pantalla y en la base de datos. */
  const pedir = async (lista: Message[], esReintento: boolean) => {
    const coste = costeMinimo;
    setError(undefined);
    setDetalle(undefined);
    setEspera(undefined);

    // Si la respuesta ni empieza, no hay cola que cerrar.
    let cerrarFlujo = () => setEscribiendo(undefined);

    /* UBICACIÓN (12-12): solo si la pregunta la necesita ("cerca de mí",
       "cómo llego desde aquí"). El navegador te pide permiso la primera
       vez y luego lo recuerda. No se guarda: va con esta pregunta y ya. */
    const ultimaPregunta = pick([...lista].reverse().find((x) => x.role === "user")?.content ?? { es: "", en: "" }, lang);
    // También "¿va a llover?" sin decir dónde: el tiempo de donde estás (16-12).
    const ubicacion =
      NECESITA_UBICACION.test(ultimaPregunta) || (PIDE_TIEMPO.test(ultimaPregunta) && !lugarDelTiempo(ultimaPregunta))
        ? await miUbicacion()
        : null;

    try {
      const pedir = () => fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ubicacion,
          nivel: level,
          reintento: esReintento,
          /* Lo decide Kairo mirando la pregunta. El interruptor de tres
             estados se quitó: se quedaba en "no" sin querer y entonces
             parecía que el buscador estaba roto. */
          buscar: "auto",
          /* Tu huso horario. Sin esto, Kairo no sabe qué día es hoy para
             ti y acaba contestando "mi conocimiento llega hasta 2024". */
          zona: zonaDelNavegador(),
          // Solo el identificador. Las instrucciones las lee el servidor
          // de la base de datos: si viajaran en la petición, cualquiera
          // podría colar el texto que quisiera en el system prompt.
          menteId: mente?.id ?? null,
          conversacionId: conversacion,
          /* Los archivos van SOLO con la última pregunta. En el resto
             sobran: el modelo ya los vio en su momento y repetirlos en
             cada mensaje haría la petición más grande cada vez, hasta
             que dejara de caber. */
          mensajes: lista.map((m, i) => ({
            rol: m.role,
            texto: pick(m.content, lang),
            ...(i === lista.length - 1 && m.adjuntos?.length
              ? { adjuntos: m.adjuntos.map(({ nombre, tipo, datos, bytes }) => ({ nombre, tipo, datos, bytes })) }
              : {}),
          })),
        }),
      });
      let res = await pedir();
      /* El pase de la sesión caducó con la pestaña en segundo plano: se
         renueva y se manda otra vez, sin enseñarte el error (15-12). */
      if (res.status === 401 && (await renovarSesion())) res = await pedir();

      if (!res.ok || !res.body) {
        setBusy(false);
        if (res.status === 402) return setNoCredits(true);
        if (res.status === 403) return setError("err.nivel");
        if (res.status === 401) return setError("err.sesion");
        if (res.status === 503) {
          const j = await res.json().catch(() => null);
          if (j?.error === "sin_modelo_archivos") return setError("err.archivos");
        }
        return setError("err.modelo");
      }

      const lector = res.body.getReader();
      const decoder = new TextDecoder();
      const idK = `k${Date.now()}`;
      let resto = "";
      let abierto = false;
      let enMapa = false;
      /* Las fuentes que llegan ANTES de la primera palabra. Pasa siempre
         en el Mega-Prompt (las trae quien buscó, que no es quien escribe
         la respuesta final) y también cuando se busca antes de contestar.
         Sin guardarlas, se caían: el mensaje al que colgarlas todavía no
         existía y el aviso no se repite. */
      let fuentesEnEspera: { lista: Fuente[]; buscado: string[]; n: number } | null = null;

      /* Y lo mismo para las otras dos marcas del mensaje.
         Las tres llegan ANTES de la primera palabra —la memoria se
         guarda antes de empezar a escribir, y el aviso de que no se
         pudo buscar viene de la búsqueda, que va delante— así que si se
         cuelgan a la brava del mensaje se pierden: el mensaje todavía no
         existe, `map` no encuentra nada y no hay segundo aviso. Es la
         misma trampa de las fuentes, y la misma solución. */
      let marcasEnEspera: Pick<Message, "recordado" | "sinBusqueda" | "evento"> = {};

      const marcar = (marca: Pick<Message, "recordado" | "sinBusqueda" | "evento">) => {
        if (!abierto) {
          marcasEnEspera = { ...marcasEnEspera, ...marca };
          return;
        }
        setMessages((m) => m.map((x) => (x.id === idK ? { ...x, ...marca } : x)));
      };

      const colgarFuentes = (lista: Fuente[], buscado: string[], n: number) => {
        setMessages((m) =>
          m.map((x) =>
            x.id === idK
              ? {
                  ...x,
                  fuentes: lista.length ? lista : undefined,
                  busquedas: buscado.length ? buscado : undefined,
                  consultadas: n || undefined,
                }
              : x,
          ),
        );
      };

      /* El logo deja de moverse cuando se acaba el texto EN PANTALLA, no
         cuando se acaba el que viene por el cable. */
      const flujo = suavizado(
        (v) => anadirTexto(v),
        () => setEscribiendo(undefined),
      );
      cerrarFlujo = () => flujo.cerrar();

      const anadirTexto = (v: string) => {
        setMessages((m) => {
          if (!abierto) return m;
          const copia = [...m];
          const ult = copia[copia.length - 1];
          if (ult?.id !== idK) return m;
          copia[copia.length - 1] = {
            ...ult,
            content: { es: ult.content.es + v, en: ult.content.en + v },
          };
          return copia;
        });
      };

      while (true) {
        const { done, value } = await lector.read();
        if (done) break;

        resto += decoder.decode(value, { stream: true });
        const lineas = resto.split("\n");
        resto = lineas.pop() ?? "";

        for (const linea of lineas) {
          if (!linea.trim()) continue;
          let ev: Record<string, unknown>;
          try {
            ev = JSON.parse(linea);
          } catch {
            continue; // línea partida a medias: se recompone en la siguiente vuelta
          }

          if (ev.t === "buscando") {
            // Con el mapa delante, "Mirando el mapa…" manda sobre "Buscando…".
            if (!enMapa) setBuscando(true);
          } else if (ev.t === "sin_busqueda") {
            /* Iba a buscar y no ha podido. Se cuelga del mensaje que se
               está escribiendo para que el aviso salga PEGADO a la
               respuesta afectada y no como un error suelto de la app:
               lo que hay debajo puede estar viejo, y eso solo se
               entiende al lado. */
            setBuscando(false);
            marcar({ sinBusqueda: ev.motivo === "cuota" ? "cuota" : "otro" });
          } else if (ev.t === "evento") {
            // El evento para Google Calendar: tarjeta con botón debajo.
            if (ev.v && typeof ev.v === "object") marcar({ evento: ev.v as Message["evento"] });
          } else if (ev.t === "recordado") {
            const v = String(ev.v ?? "");
            if (v) marcar({ recordado: v });
          } else if (ev.t === "paso") {
            const v = String(ev.v);
            if (v === "mapa") {
              enMapa = true;
              setBuscando(false);
              setPaso("mapa");
            } else if (v === "tiempo" || v === "cambio" || v === "futbol" || v === "festivos") {
              setBuscando(false);
              setPaso(v);
            } else if (v === "agenda") {
              setBuscando(false);
              setPaso("agenda");
            } else if (v === "web") {
              setBuscando(false);
              setPaso("web");
            } else if (v === "consultando" || v === "comparando") {
              /* Si antes se había buscado, la búsqueda ya terminó: sin
                 apagarla aquí, "Buscando…" tapa todo el Mega-Prompt,
                 porque tiene prioridad sobre el paso. */
              setBuscando(false);
              setPaso(v);
            }
          } else if (ev.t === "meta") {
            setModelo(String(ev.modelo ?? ""));
            const n = String(ev.nivel ?? "") as Level;
            if (LEVELS[n]) {
              setNivelReal(n);
              elegido.current = { nivel: n, auto: ev.auto === true };
            }
          } else if (ev.t === "conversacion") {
            const id = String(ev.id);
            setConversacion(id);
            puesta.current = id;

            /* La base de datos ya tiene tu pregunta y acaba de decirnos
               con qué identificador. Sin él no se podría editar: editar
               es rehacer la conversación desde ese mensaje, y para eso
               hay que saber cuál es. */
            const idPregunta = ev.mensajeUsuario;
            if (typeof idPregunta === "string") {
              setMessages((m) => {
                const ultimo = [...m].reverse().find((x) => x.role === "user");
                return ultimo && !ultimo.dbId
                  ? m.map((x) => (x.id === ultimo.id ? { ...x, dbId: idPregunta } : x))
                  : m;
              });
            }
            // La dirección pasa a apuntar a esta conversación, para que
            // recargar o compartir el enlace la abra. Sin salto de página.
            if (ev.nueva) {
              router.replace(`/chat?c=${id}`, { scroll: false });
              router.refresh(); // que salga ya en la barra lateral
            }
          } else if (ev.t === "titulo") {
            // El título corto de la conversación (16-12): que salga ya en la barra.
            router.refresh();
          } else if (ev.t === "creditos") {
            sincronizar(Number(ev.creditos ?? 0), Number(ev.creditosExtra ?? 0));
          } else if (ev.t === "texto") {
            if (!abierto) {
              abierto = true;
              setBusy(false);
              setEscribiendo(idK);
              setMessages((m) => [
                ...m,
                {
                  id: idK,
                  role: "kairo",
                  level: elegido.current?.nivel ?? (level === "auto" ? undefined : level),
                  credits: elegido.current ? LEVELS[elegido.current.nivel].credits : coste,
                  model: modelo,
                  content: { es: "", en: "" },
                },
              ]);

              // Ya hay mensaje: lo que esperaba se cuelga de él.
              if (fuentesEnEspera) {
                colgarFuentes(fuentesEnEspera.lista, fuentesEnEspera.buscado, fuentesEnEspera.n);
                fuentesEnEspera = null;
              }
              if (marcasEnEspera.recordado || marcasEnEspera.sinBusqueda || marcasEnEspera.evento) {
                const pendientes = marcasEnEspera;
                marcasEnEspera = {};
                setMessages((m) => m.map((x) => (x.id === idK ? { ...x, ...pendientes } : x)));
              }
            }
            setBuscando(false);
            setPaso(null);
            flujo.encolar(String(ev.v ?? ""));
          } else if (ev.t === "fuentes") {
            /* Se cuelgan del mensaje que se está escribiendo. Si todavía no
               hay mensaje —porque estas fuentes vienen de la búsqueda previa
               o de los cerebros del Mega-Prompt, y llegan antes de la
               primera palabra—, se guardan para colgarlas al abrirlo. */
            const lista = Array.isArray(ev.v) ? (ev.v as Fuente[]) : [];
            const buscado = Array.isArray(ev.busquedas) ? (ev.busquedas as string[]) : [];
            const n = typeof ev.consultadas === "number" ? ev.consultadas : 0;
            if (lista.length || buscado.length) {
              if (abierto) colgarFuentes(lista, buscado, n);
              else fuentesEnEspera = { lista, buscado, n };
            }
          } else if (ev.t === "titulo") {
            // El título resumido del chat nuevo: que la barra lo enseñe ya.
            router.refresh();
          } else if (ev.t === "guardado") {
            // Lo mismo para la respuesta: es lo que "Regenerar" reemplaza.
            const idRespuesta = String(ev.id ?? "");
            if (idRespuesta) {
              setMessages((m) =>
                m.map((x) => (x.id === idK ? { ...x, dbId: idRespuesta } : x)),
              );
            }
          } else if (ev.t === "error") {
            setBusy(false);
            setBuscando(false);
            setPaso(null);
            const v = String(ev.v);
            setError(
              /* Dos cosas distintas que antes caían en el mismo cajón:
                 una respuesta cortada a media frase SÍ deja texto y se
                 puede seguir; un Mega-Prompt cuyos cerebros no llegaron
                 no deja nada, y decirle a alguien "pídele que siga" ahí
                 es mandarlo a continuar un folio en blanco. */
              v === "mega_sin_tiempo"
                ? "err.sin_tiempo"
                : v === "sin_tiempo"
                ? "err.tiempo"
                : v === "cuota_dia"
                ? "err.cuotaDia"
                : v === "cuota_minuto"
                  ? "err.cuotaMinuto"
                : v === "cuota_agotada"
                ? "err.cuota"
                : v === "sobrecargado"
                  ? "err.sobrecargado"
                : v === "bloqueado"
                  ? "err.bloqueado"
                  : v === "modelo_no_sirve"
                    ? "err.noSirve"
                  : v === "modelo_vetado"
                    ? "err.vetado"
                  : v === "clave_invalida"
                    ? "err.clave"
                    : "err.modelo",
            );
            if (ev.detalle) setDetalle(String(ev.detalle));
            if (ev.espera) setEspera(Number(ev.espera));
            if (v === "sin_creditos") setNoCredits(true);
          }
        }
      }
    } catch {
      setError("err.red");
    } finally {
      setBusy(false);
      setBuscando(false);
      setPaso(null);
      // Si no queda nada por soltar se apaga ya; si queda, lo apaga el
      // propio bucle al vaciar la cola.
      cerrarFlujo();
    }
  };

  /* Reintentar solo tiene sentido si la última palabra la tienes tú: si
     Kairo llegó a escribir algo antes de fallar, volver a pedirlo dejaría
     dos respuestas a medias una detrás de otra. */
  const ultimo = messages[messages.length - 1];
  const puedeReintentar = Boolean(error) && !busy && ultimo?.role === "user" && !perfil.demo;

  /* Por el mismo camino que enviar: así sale "Pensando…" mientras
     espera. Antes llamaba directamente a `pedir`, que no pone la pantalla
     en modo "trabajando", y al pulsar no se veía nada hasta la respuesta. */
  const reintentar = () => {
    if (!puedeReintentar) return;
    void arrancarRespuesta(messages, true);
  };

  const empty = messages.length === 0;


  /* "VACÍO" NO ES LO MISMO QUE "LA PORTADA".
 
     Mientras se carga una conversación tampoco hay mensajes, y ahí la
     caja de escribir tiene que seguir siendo la barra de abajo: si no,
     saltaría al medio de la pantalla y volvería abajo medio segundo
     después. `inicio` es la portada de verdad. */
  const inicio = empty && !cargando;

  /* EL SALUDO.
 
     Solo el nombre de pila: el apellido suena a carta del banco.
 
     Y cambia cada vez que abres la portada, según la hora y al azar
     (ver `saludos.ts`). Se sortea en el navegador y no al pintar la
     página, porque al pintarla manda el servidor y allí no son las
     mismas horas que aquí: saldría "buenas tardes" a quien está
     desayunando. Hasta que el navegador despierta se enseña la frase
     de siempre, que es exactamente lo que había hasta hoy. */
  const pila = (perfil.nombre || "").trim().split(/\s+/)[0];
  const deSiempre = pila
    ? t(historial.length ? "app.greetingBack" : "app.greetingName").replace("{n}", pila)
    : t("app.greeting");
  const [saludo, ponSaludo] = useState(deSiempre);
  const navidad = useNavidad();
  useEffect(() => {
    ponSaludo(saludarA(pila, historial.length > 0, lang));
  }, [pila, historial.length, lang]);

  return (
    /* DOS FORMAS DE COLOCAR LO MISMO.
 
       En una conversación esto es una barra: el texto arriba
       desplazándose y la caja de escribir clavada abajo. Al arrancar no:
       entonces el saludo, la caja y los atajos son UN bloque centrado,
       con la caja en medio, porque es lo que vienes a usar.
 
       Y se consigue sin cambiar la caja de sitio en el árbol: las cuatro
       ranuras se escriben siempre, aunque dos no pinten nada según el
       caso. Si la caja cambiara de padre, React la haría de nuevo al
       mandar el primer mensaje y perderías el foco justo cuando ibas a
       seguir escribiendo.
 
       El centrado va con márgenes automáticos arriba y abajo, no con
       `justify-center`: con `justify-center`, el día que no quepa todo,
       la parte de arriba se sale por encima y no hay manera de subir
       hasta ella. Un margen automático se queda en cero cuando no sobra
       sitio, y entonces la barra de desplazamiento funciona. */
    <div className={`relative isolate flex h-full flex-col ${inicio ? "overflow-y-auto" : ""}`}>
      {/* Navidad (23-12): nieve detrás de todo, solo en la pantalla de inicio. */}
      {navidad && inicio && empty && !cargando && <Nieve estilo={navidad} />}
      {/* Compartir (15-12): solo con una conversación guardada. */}
      {!inicio && conversacion && !perfil.demo && !busy && (
        <div className="absolute right-3 top-3 z-10 sm:right-5">
          <CompartirChat conversacionId={conversacion} />
        </div>
      )}
      <div
        ref={caja}
        onScroll={mirarPosicion}
        className={
          inicio
            /* El relleno de arriba es más grande que el de abajo a
               propósito: con márgenes automáticos a los dos lados, lo
               que sobra se reparte a medias, así que cada píxel que se
               añade arriba baja el bloque medio píxel. Estaba todo
               centrado matemáticamente y quedaba alto, porque el ojo no
               busca el centro de la pantalla: busca un poco por debajo. */
            ? "mt-auto w-full shrink-0 px-4 pt-12 sm:px-8 sm:pt-28"
            : "relative min-h-0 flex-1 overflow-y-auto"
        }
      >
        {cargando ? (
          <div className="grid h-full place-items-center">
            <Marca className="h-10 w-10 opacity-60" animada />
          </div>
        ) : empty ? (
          /* SIN EL LOGO EN MEDIO.
 
             Estaba a 48px justo encima del saludo, y el mismo logo ya
             sale arriba a la izquierda en la barra. Repetirlo no es
             marca, es relleno: ocupaba el sitio por el que empieza la
             mirada y empujaba hacia abajo lo único que se usa de verdad
             en esta pantalla, que es la caja de escribir. */
          /* CENTRADO, COMO LA CAJA QUE VA DEBAJO.
 
             El saludo iba pegado a la izquierda y la caja ocupaba el
             ancho entero, así que el bloque tenía dos ejes: el texto
             empezaba en un sitio y el conjunto estaba centrado en otro.
             A simple vista no se sabe decir qué falla, pero se nota.
 
             Centrado, el saludo y la caja comparten eje y la pantalla de
             entrada se lee como una sola cosa en medio, que es lo que
             es. En cuanto escribes el primer mensaje esto desaparece y
             la conversación vuelve a ir alineada a la izquierda, que es
             como se lee un texto largo. */
          <div className="mx-auto w-full max-w-[680px] text-center">
            <h1 className="text-balance text-[25px] font-bold leading-[1.15] tracking-[-0.03em] sm:text-[28px]">
              {navidad === 3 ? (
                <span className="relative inline-block">
                  <Gorro className="absolute -left-[0.55em] -top-[0.62em] h-[0.95em] w-[1.15em] -rotate-[18deg] drop-shadow-sm" />
                  {saludo}
                </span>
              ) : (
                saludo
              )}
            </h1>

            {/* EL SALUDO VA SOLO.
 
                Aquí estuvo "elige por dónde empezar" (una instrucción
                para algo que ya se ve) y después el saldo. El saldo se
                fue a la barra de la izquierda, que es donde ya estaban
                el número y la barrita: tenerlo en dos sitios no informa
                el doble, hace dudar de si son dos cosas distintas. */}
            {mente && (
              <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-acento/40 bg-acento/10 px-3 py-1.5 text-[13px]">
                <span className="text-[15px] leading-none">{mente.emoji}</span>
                <span className="text-faint">{t("mente.talkingTo")}</span>
                <span className="font-medium">{mente.nombre}</span>
              </span>
            )}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-7 px-4 py-8">
            {messages.map((m, i) =>
              m.role === "user" ? (
                <UserMessage
                  key={m.id}
                  m={m}
                  puedeEditar={!busy && !escribiendo}
                  onEditar={(texto) => editar(m.id, texto)}
                />
              ) : (
                <KairoMessage
                  key={m.id}
                  m={m}
                  viva={m.id === escribiendo}
                  /* Solo a la última respuesta se le pasa la pregunta, y
                     por eso solo ella puede sugerir un Co-Work: una
                     sugerencia en cada mensaje viejo llenaría la
                     conversación de carteles. */
                  titulo={pick(messages.slice(0, i).reverse().find((x) => x.role === "user")?.content ?? { es: "", en: "" }, lang)}
                  pregunta={
                    i === messages.length - 1 && !escribiendo
                      ? pick(messages.slice(0, i).reverse().find((x) => x.role === "user")?.content ?? { es: "", en: "" }, lang)
                      : undefined
                  }
                  /* Regenerar solo la última: rehacer una de en medio
                     tiraría también todo lo que viniera después, y eso
                     no es lo que nadie espera de un botón que pone
                     "Regenerar". */
                  onRegenerar={
                    i === messages.length - 1 && !busy && !escribiendo
                      ? () => regenerar(m.id)
                      : undefined
                  }
                />
              ),
            )}

            {busy && (
              <Pensando
                nivel={nivelReal ?? (level === "auto" ? "normal" : level)}
                modelo={modelo}
                buscando={buscando}
                paso={paso}
                /* Solo si lo ha elegido él: enseñar "Normal" cuando lo
                   has puesto tú a mano sería decirte lo que ya sabes. */
                elegido={elegido.current?.auto ? nivelReal : undefined}
              />
            )}

            {error && (
              <div className="flex gap-3">
                <Marca className="mt-0.5 h-8 w-8 shrink-0" />
                <div className="rounded-xl border border-gold/30 bg-gold/10 px-3.5 py-2.5">
                  <p className="text-[14px] leading-relaxed text-gold">
                    {t(error)}
                    {espera ? ` ${t("err.espera").replace("{s}", String(espera))}` : ""}
                  </p>
                  {detalle && (
                    // Detalle técnico: te lo enseña para que puedas
                    // arreglarlo, porque de momento el único usuario eres tú.
                    <p className="mt-1.5 font-mono text-[11px] leading-relaxed text-faint">
                      {detalle}
                    </p>
                  )}

                  {/* Tu pregunta ya está guardada, así que reintentar no la
                      duplica ni te obliga a volver a escribirla. */}
                  {puedeReintentar && (
                    <button
                      onClick={reintentar}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-gold/40 px-2.5 py-1.5 text-[12.5px] font-medium text-gold transition hover:bg-gold/10"
                    >
                      <Refresh className="h-3.5 w-3.5" />
                      {t("chat.retry")}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* EL ENLACE DE VÍDEO, PREGUNTANDO QUÉ HACER.
                Va aquí abajo, pegado a tu mensaje, porque es la
                respuesta a lo que acabas de pegar y no un ajuste de la
                aplicación. */}
            {video && (
              <div className="mt-5 rounded-2xl border border-acento/40 bg-acento/5 p-4">
                <div className="flex gap-3">
                  {idDeYoutube(video.url) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`https://img.youtube.com/vi/${idDeYoutube(video.url)}/mqdefault.jpg`}
                      alt=""
                      className="hidden w-32 shrink-0 rounded-lg object-cover sm:block"
                      loading="lazy"
                      /* Si la miniatura no carga, se quita. Un icono de
                         imagen rota al lado de una pregunta queda como
                         si algo se hubiera estropeado. */
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-medium leading-snug">{t("chat.videoAsk")}</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">
                      {t("chat.videoLead")}
                    </p>
                  </div>
                </div>

                {perfil.demo ? (
                  <div className="mt-3">
                    <p className="text-[13px] text-gold">{t("chat.videoDemo")}</p>
                    <button
                      onClick={() => void noVerVideo()}
                      className="mt-2 rounded-xl border border-line-hi px-3.5 py-2 text-[13.5px] font-medium transition hover:bg-panel-hi"
                    >
                      {t("chat.videoNo")}
                    </button>
                  </div>
                ) : resumiendo ? (
                  <div className="mt-3 flex items-center gap-2.5">
                    <Marca className="h-5 w-5 shrink-0" animada />
                    <p className="text-[13.5px] text-muted">{t("chat.videoWorking")}</p>
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      onClick={() => void verVideo("es")}
                      className="brand-grad rounded-xl px-3.5 py-2 text-[13.5px] font-semibold text-on-accent transition hover:opacity-90"
                    >
                      {t("chat.videoEs")}
                    </button>
                    <button
                      onClick={() => void verVideo("original")}
                      className="rounded-xl border border-line-hi px-3.5 py-2 text-[13.5px] font-medium transition hover:bg-panel-hi"
                    >
                      {t("chat.videoOriginal")}
                    </button>
                    <button
                      onClick={() => void noVerVideo()}
                      className="rounded-xl px-3 py-2 text-[13.5px] text-muted transition hover:text-fg"
                    >
                      {t("chat.videoNo")}
                    </button>
                  </div>
                )}

                {falloVideo && (
                  <p className="mt-2.5 text-[13px] text-gold">{t(falloVideo)}</p>
                )}
              </div>
            )}

            <div ref={bottom} />
          </div>
        )}
      </div>

      {/* EL SALDO FLOTANTE, SOLO EN CONVERSACIÓN.
 
          Al arrancar ya está dicho debajo del saludo, y el mismo número
          dos veces en la misma pantalla no informa: hace dudar de si son
          dos cosas distintas. */}
      {!inicio && (
        <div className="pointer-events-none relative flex justify-center">
          {/* Solo aparece si te has ido hacia arriba: te devuelve al final
              sin tener que arrastrar media conversación. */}
          {!abajo && messages.length > 0 && (
            <button
              onClick={bajarDelTodo}
              title={t("chat.toBottom")}
              aria-label={t("chat.toBottom")}
              className="pointer-events-auto absolute bottom-0 right-4 grid h-9 w-9 place-items-center rounded-full border border-line bg-panel text-muted shadow-[var(--shadow)] transition hover:border-line-hi hover:text-fg"
            >
              <Chevron className="h-4 w-4" />
            </button>
          )}

        </div>
      )}

      <Composer
        level={level}
        setLevel={setLevel}
        mente={mente}
        setMente={setMente}
        onSend={send}
        /* También mientras se ve un vídeo. Ver uno tarda casi un minuto
           con `busy` apagado, y en ese rato se podía mandar otra
           pregunta: la respuesta se ponía a escribirse y el resumen
           caía después, detrás de una conversación que no tenía nada que
           ver y pisando el mensaje que se estaba escribiendo. */
        busy={busy || resumiendo}
        arranque={inicio}
      />
      {/* LO DE DEBAJO DE LA CAJA, SOLO AL ARRANCAR.
 
          Primero por dónde ibas y después las secciones, en ese orden:
          al entrar, lo que más se hace no es empezar algo nuevo, es
          volver a lo de hace un rato. */}
      {inicio && (
        <div className="mb-auto w-full shrink-0 px-4 pb-8 sm:px-8">
          <div className="mx-auto w-full max-w-[680px]">
            {/* SEGUIR CON LO DE ANTES.
 
                Hasta ahora esto estaba solo en la barra lateral, en
                letra pequeña y mezclado con todo lo demás.
 
                Solo sale si hay historial. En una cuenta recién creada
                no hay nada que seguir, y una fila vacía con un rótulo
                encima es peor que no poner nada: parece que algo
                falla. */}
            {historial.length > 0 && (
              <>
                <p className="pb-1 pt-3.5 text-[10px] font-bold uppercase tracking-[0.09em] text-faint">
                  {t("app.continue")}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {historial.slice(0, 2).map((c) => (
                    <Link
                      key={c.id}
                      href={`/chat?c=${c.id}`}
                      className="min-w-0 rounded-[10px] border border-line px-2.5 py-2 text-left transition hover:border-line-hi hover:bg-panel"
                    >
                      <span className="block truncate text-[11.5px] font-semibold">{c.titulo}</span>
                      <span className="mt-px block text-[10px] text-faint">
                        {cuandoFue(c.actualizadaEl, t)}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}

            {/* LAS SECCIONES, ABAJO Y CALLADAS.
 
                Eran cinco tarjetas grandes en el centro de la pantalla,
                y eran lo primero que veías: parecía que Kairo fuese un
                menú de aplicaciones y no algo a lo que preguntar. Siguen
                estando —son la mitad de lo que hace la aplicación— pero
                pequeñas, en una fila, y por debajo de la caja.
 
                Cinco columnas en el ordenador y tres en el móvil: con
                dos, la quinta se queda sola colgando a un lado. */}
            {(() => {
              const visibles = CARDS.filter((c) => { const sec = c.href ? seccionDeRuta(c.href) : null; return !sec || seccionVisible(sec); });
              /* (22-12) Con cuatro, dos y dos en el móvil (con tres
                 columnas la cuarta se quedaba sola debajo). */
              const columnas = visibles.length === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3 sm:grid-cols-5";
              return (
            <div className={`mt-3 grid ${columnas} gap-2`}>
              {visibles.map((c) => {
                const Icon = c.icon;
                const inner = (
                  <>
                    <span className="flex items-center gap-1.5 text-[11.5px] font-semibold">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-acento" />
                      <span className="truncate">{t(c.title)}</span>
                    </span>
                    <span className="mt-0.5 block text-[10px] leading-[1.3] text-faint">
                      {t(c.desc)}
                    </span>
                  </>
                );
                const cls =
                  "min-w-0 rounded-[10px] border border-line px-2 py-2 text-left transition hover:border-line-hi hover:bg-panel";

                return c.prompt ? (
                  <button key={c.title} className={cls} onClick={() => send(c.prompt![lang])}>
                    {inner}
                  </button>
                ) : (
                  <Link key={c.title} href={c.href ?? "/chat"} className={cls}>
                    {inner}
                  </Link>
                );
              })}
            </div>
              );
            })()}
          </div>
        </div>
      )}

      {noCredits && <NoCreditsModal onClose={() => setNoCredits(false)} />}
    </div>
  );
}

/* Quita el formato de Markdown para que la voz no lea los asteriscos ni
   se ponga a deletrear un bloque de código entero. */
/* EL TEXTO PARA LEER EN VOZ ALTA (19-12). La voz lee lo que le llega y
   hace pausa donde hay un signo, así que se le deja prosa limpia: cada
   línea (un punto de una lista, un título) acaba en su punto y se junta
   con la siguiente, sin marcas de formato, emojis, enlaces ni tablas. Así
   lee seguido, para en las comas y los puntos, y no en mitad de nada. */
function paraLeer(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, "\nAquí hay un bloque de código.\n")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+?(?=[.,;:!?)]?(\s|$))/g, "el enlace")
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "")
    .split("\n")
    .map((linea) =>
      linea
        .replace(/^\s*\|?\s*:?-{3,}.*$/, "") // la raya de debajo de la cabecera de una tabla
        .replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/, "") // separadores
        .replace(/^\s{0,3}#{1,6}\s+/, "")
        .replace(/^\s{0,3}>\s?/, "")
        .replace(/^\s*[-*+•]\s+/, "")
        .replace(/\*\*|__|~~/g, "")
        .replace(/(^|[\s(])[*_]([^*_\n]+)[*_](?=[\s.,;:!?)]|$)/g, "$1$2")
        .replace(/\s*\|\s*/g, ", ")
        .replace(/^,\s*|,\s*$/g, "")
        .trim(),
    )
    .filter(Boolean)
    // Cada línea con su signo al final: si no, la voz no sabe dónde acaba.
    .map((l) => (/[.!?…:;]$/.test(l) ? l : `${l}.`))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/* Tu pregunta, con la posibilidad de arreglarla.
 *
 * Mandas la pregunta, la lees ya enviada y ves la errata: has escrito
 * otra cosa, y Kairo te está contestando a lo que escribiste. Hasta
 * ahora la única salida era volver a escribirla entera debajo y dejar
 * la conversación con las dos. Ahora se edita y se pregunta otra vez
 * desde ahí. */
/** Editar y copiar tu mensaje: ocultos hasta pasar el ratón (o llegar con
 *  el teclado); donde no hay ratón, siempre a la vista. */
const ICONO_MENSAJE =
  "mt-1.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg text-faint opacity-70 transition hover:bg-panel-hi hover:text-fg hover:opacity-100 focus-visible:!opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100";

function UserMessage({
  m,
  puedeEditar,
  onEditar,
}: {
  m: Message;
  puedeEditar: boolean;
  onEditar: (texto: string) => void;
}) {
  const { t, lang } = useUi();
  const original = pick(m.content, lang);
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(original);
  const [viendo, setViendo] = useState<Adjunto | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);

  /* Al abrir: el cursor al final (no al principio, que obliga a
     recorrer lo escrito) y la caja con la altura justa del texto. */
  useEffect(() => {
    const caja = area.current;
    if (!editando || !caja) return;
    caja.style.height = "auto";
    caja.style.height = `${caja.scrollHeight}px`;
    caja.focus();
    caja.setSelectionRange(caja.value.length, caja.value.length);
  }, [editando]);

  const [copiado, setCopiado] = useState(false);
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(original);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1600);
    } catch {
      /* portapapeles no disponible */
    }
  };

  const abrir = () => {
    setTexto(original);
    setEditando(true);
  };

  const guardar = () => {
    setEditando(false);
    onEditar(texto);
  };

  if (editando) {
    return (
      <div className="flex justify-end">
        <div className="w-full max-w-[90%] rounded-2xl border border-line-hi bg-panel p-2.5">
          <textarea
            ref={area}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") return setEditando(false);
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault();
                guardar();
              }
            }}
            rows={1}
            className="block max-h-64 w-full resize-none bg-transparent px-1.5 text-[15px] leading-relaxed outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
            <button
              onClick={() => setEditando(false)}
              className="rounded-lg px-2.5 py-1 text-[12.5px] text-muted transition hover:text-fg"
            >
              {t("app.cancel")}
            </button>
            <button
              onClick={guardar}
              disabled={!texto.trim()}
              className="rounded-lg bg-acento px-2.5 py-1 text-[12.5px] font-medium text-on-accent transition hover:opacity-90 disabled:opacity-40"
            >
              {t("app.saveAsk")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="group flex items-start justify-end gap-1.5">
      {puedeEditar && (
        <button
          onClick={abrir}
          title={t("app.edit")}
          aria-label={t("app.edit")}
          /* (22-12) Como copiar y los iconos de las respuestas: sale al pasar
             el ratón por tu mensaje. En pantallas táctiles, siempre. */
          className={ICONO_MENSAJE}
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
      {Boolean(original) && (
        <button
          onClick={copiar}
          title={copiado ? t("app.copied") : t("app.copy")}
          aria-label={t("app.copy")}
          /* Como en el resto de chats: aparece al pasar el ratón por
             encima del mensaje; en el móvil, siempre a la vista. */
          className={ICONO_MENSAJE}
        >
          {copiado ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      )}

      <div className="flex max-w-[85%] flex-col items-end gap-1.5">
        {Boolean(m.adjuntos?.length) && (
          <div className="flex flex-wrap justify-end gap-1.5">
            {m.adjuntos!.map((a, i) => (
              <button
                type="button"
                key={`${a.nombre}-${i}`}
                onClick={() => sePuedeVer(a) && setViendo(a)}
                title={sePuedeVer(a) ? t("adj.abrir") : t("adj.yaNo")}
                aria-disabled={!sePuedeVer(a)}
                className={`inline-flex max-w-[200px] items-center gap-1.5 rounded-xl border border-line bg-bg-soft py-1 pl-1 pr-2 text-left transition ${
                  sePuedeVer(a) ? "cursor-pointer hover:border-line-hi hover:bg-panel-hi" : "cursor-default"
                }`}
              >
                {esImagen(a.tipo) && a.datos ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={`data:${a.tipo};base64,${a.datos}`}
                    alt={a.nombre}
                    className="h-7 w-7 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line text-[9.5px] font-semibold text-faint">
                    {(a.nombre.split(".").pop() ?? "?").slice(0, 4).toUpperCase()}
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block truncate text-[12px] leading-tight">{a.nombre}</span>
                  <span className="block text-[10.5px] leading-tight text-faint">
                    {tamano(a.bytes, lang)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        )}
        {viendo && <VerAdjunto adjunto={viendo} onClose={() => setViendo(null)} />}

        {Boolean(original) && (
          <p className="whitespace-pre-wrap rounded-2xl rounded-br-md bg-panel-hi px-4 py-2.5 text-[15px] leading-relaxed">
            {original}
          </p>
        )}
      </div>
    </div>
  );
}

/* memo (12-12): mientras Kairo escribe, cada trozo nuevo vuelve a pintar
   la lista entera, y cada respuesta vieja volvía a montar todo su
   Markdown. En conversaciones largas eso se notaba como tirones. Con memo,
   solo se vuelve a pintar la respuesta que está cambiando. */
const KairoMessage = memo(function KairoMessage({
  m,
  viva = false,
  onRegenerar,
  pregunta,
  titulo,
}: {
  m: Message;
  viva?: boolean;
  /** La pregunta de antes, para titular el Word o el PDF (16-12). */
  titulo?: string;
  /** Solo la última respuesta se puede regenerar; a las demás no les
   *  llega esta función y no enseñan el botón. */
  onRegenerar?: () => void;
  /** Lo que preguntó el usuario antes de esta respuesta. Solo llega a
   *  la última, y es lo que se mira para sugerir un Co-Work. */
  pregunta?: string;
}) {
  const { t, lang } = useUi();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [leyendo, setLeyendo] = useState(false);
  const texto = pick(m.content, lang);

  /* SUGERIR UN CO-WORK, SOLO CUANDO LA PREGUNTA YA LO ERA.
 
     "Avísame cuando baje el precio" o "todos los lunes hazme un
     resumen" no son preguntas: son encargos descritos con palabras. El
     chat los contesta una vez y se olvida, y quien lo pidió no sabe que
     hay una pantalla donde eso se hace solo cada día.
 
     La sugerencia va DEBAJO de la respuesta y no en la caja de escribir:
     primero se le contesta, y luego se le ofrece que no tenga que volver
     a pedirlo. Al revés sería una pesadez antes de haberle dado nada.
     Y el enlace lleva la pregunta ya escrita: si tuviera que volver a
     escribirla, no la escribiría nadie. */
  const encargo = pregunta && !viva ? detectarEncargo(pregunta) : null;
  useEffect(() => {
    if (encargo) apuntar("cowork_sugerido");
  }, [encargo]);

  /* La voz la pone el navegador, no un servicio de pago: no cuesta nada
     y funciona sin conexión. Si el navegador no la trae, el botón no sale.
     Se comprueba después de pintar, no durante: preguntarlo al pintar da
     un HTML en el servidor y otro distinto en el navegador. */
  const [hayVoz, setHayVoz] = useState(false);

  useEffect(() => {
    setHayVoz(hayVozParaLeer());
    prepararVoces(); // las voces buenas tardan un instante en cargarse
    return () => callar(); // si te vas a media lectura, que no siga hablando
  }, []);

  const leer = () => {
    if (!hayVoz) return;
    if (leyendo) {
      callar();
      return setLeyendo(false);
    }
    setLeyendo(true);
    leerEnVozAlta(paraLeer(sinCitas(texto)), lang, () => setLeyendo(false));
  };

  /* Pulgar arriba / abajo. Se cuenta el voto (sin la pregunta ni la
     respuesta: eso no sale de tu cuenta) y se recuerda en este navegador
     para que el botón siga marcado al volver al chat. */
  // Con el id guardado en la base de datos, que es el mismo al volver a abrir el chat.
  const claveVoto = `kairo-voto-${m.dbId ?? m.id}`;
  const [voto, setVoto] = useState<"buena" | "mala" | null>(null);
  useEffect(() => {
    try {
      const v = localStorage.getItem(claveVoto);
      if (v === "buena" || v === "mala") setVoto(v);
    } catch {
      /* sin almacenamiento */
    }
  }, [claveVoto]);
  const votar = (v: "buena" | "mala") => {
    const nuevo = voto === v ? null : v;
    setVoto(nuevo);
    try {
      if (nuevo) localStorage.setItem(claveVoto, nuevo);
      else localStorage.removeItem(claveVoto);
    } catch {
      /* sin almacenamiento */
    }
    if (nuevo) apuntar(nuevo === "buena" ? "respuesta_buena" : "respuesta_mala", `/chat/${m.level ?? "normal"}`);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sinCitas(texto));
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* portapapeles no disponible */
    }
  };

  return (
    <div className="group/respuesta flex gap-3">
      <Marca className="mt-0.5 h-8 w-8 shrink-0" animada={viva} />

      <div className="min-w-0 flex-1">
        {/* ENCIMA de la respuesta, no debajo: es la advertencia de cómo
            hay que leer lo que viene, y leerla después no sirve. */}
        {m.sinBusqueda && (
          <div className="mb-3 rounded-xl border border-gold/30 bg-gold/10 px-3 py-2 text-[13px] leading-relaxed text-gold">
            {m.sinBusqueda === "cuota"
              ? "No he podido buscar en internet: se ha agotado la cuota de hoy. Lo de abajo sale de lo que recuerdo y puede estar desfasado."
              : "No he podido buscar en internet ahora mismo. Lo de abajo sale de lo que recuerdo y puede estar desfasado."}{" "}
            <Link href="/revision" className="underline underline-offset-2">
              Ver qué pasa
            </Link>
          </div>
        )}

        <Markdown text={texto} fuentes={m.fuentes} />

        {/* Conector de mapas: tarjetas de los sitios y el mapa. */}
        {!viva && <MapaLugares fuentes={m.fuentes} />}
        {!viva && m.evento && <TarjetaEvento evento={m.evento} />}

        {/* Lo que se acaba de guardar, con su enlace para verlo o
            quitarlo. Una memoria en la que no sabes si algo entró no
            sirve: la única forma de comprobarlo sería preguntárselo
            mañana y esperar a ver. */}
        {m.recordado && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-[13px] leading-relaxed text-muted">
            <span className="text-acento">✓</span>
            <span className="min-w-0 flex-1">
              Guardado en mi memoria: <span className="text-fg">{m.recordado}</span>
            </span>
            <Link href="/memoria" className="shrink-0 underline underline-offset-2 hover:text-fg">
              Ver memoria
            </Link>
          </div>
        )}

        <Fuentes fuentes={m.fuentes} busquedas={m.busquedas} consultadas={m.consultadas} />

        {encargo && pregunta && seccionVisible("coworks") && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-acento/35 bg-acento/5 px-3.5 py-2.5 text-[13px] leading-relaxed">
            <Clock className="h-4 w-4 shrink-0 text-acento" />
            <span className="min-w-0 flex-1 text-fg">
              {encargo.tipo === "vigila"
                ? t("chat.coworkWatch")
                : t("chat.coworkAsk").replace("{cuando}", encargo.cuando)}
            </span>
            <Link
              href={`/coworks?contratar=${encodeURIComponent(pregunta)}&puesto=${encodeURIComponent(encargo.nombre)}`}
              onClick={() => apuntar("cowork_aceptado")}
              className="shrink-0 rounded-lg bg-acento px-3 py-1.5 text-[12.5px] font-semibold text-on-accent transition hover:opacity-90"
            >
              {t("chat.coworkMake")}
            </Link>
          </div>
        )}

        {/* LA FILA DE DEBAJO, LIMPIA (19-12). Antes eran siete botones con
            borde y texto ("Copiar", "Descargar", "Leer en voz alta"…) y la
            respuesta se quedaba enterrada debajo de ellos. Ahora son iconos
            sueltos, sin caja, que dicen lo que hacen al pasar por encima;
            y el modelo, en gris, al final. */}
        {/* Los iconos de las respuestas viejas salen al pasar el ratón (o al
            llegar con el teclado); los de la última, siempre. En pantallas
            táctiles no hay "pasar por encima": allí se ven siempre. */}
        <div
          className={`mt-2 -ml-1.5 flex flex-wrap items-center gap-0.5 transition-opacity duration-150 ${
            onRegenerar ? "" : "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/respuesta:opacity-100 focus-within:!opacity-100"
          }`}
        >
          <button onClick={copy} title={copied ? t("app.copied") : t("app.copy")} aria-label={t("app.copy")} className={ICONO}>
            {copied ? <Check className="h-[15px] w-[15px] text-green" /> : <Copy className="h-[15px] w-[15px]" />}
          </button>
          {hayVoz && (
            <button
              onClick={leer}
              // Al apoyar el dedo ya se pide la voz: empieza a sonar antes.
              onPointerDown={() => !leyendo && hayVoz && prepararLectura(paraLeer(sinCitas(texto)), lang)}
              title={leyendo ? t("app.stopRead") : t("app.read")}
              aria-label={leyendo ? t("app.stopRead") : t("app.read")}
              aria-pressed={leyendo}
              className={`${ICONO} ${leyendo ? "bg-acento/10 !text-acento" : ""}`}
            >
              {leyendo ? <Stop className="h-[15px] w-[15px]" /> : <Altavoz className="h-[15px] w-[15px]" />}
            </button>
          )}
          {!viva && (
            <>
              <button
                onClick={() => votar("buena")}
                title={voto === "buena" ? t("app.thanks") : t("app.good")}
                aria-label={t("app.good")}
                aria-pressed={voto === "buena"}
                className={`kairo-pulgar ${ICONO} ${voto === "buena" ? "!text-acento" : ""}`}
              >
                <PulgarArriba className="h-[15px] w-[15px]" />
              </button>
              <button
                onClick={() => votar("mala")}
                title={voto === "mala" ? t("app.thanks") : t("app.bad")}
                aria-label={t("app.bad")}
                aria-pressed={voto === "mala"}
                className={`kairo-pulgar ${ICONO} ${voto === "mala" ? "!text-acento" : ""}`}
              >
                <PulgarAbajo className="h-[15px] w-[15px]" />
              </button>
            </>
          )}
          {onRegenerar && (
            <button onClick={onRegenerar} title={t("app.regenWarn")} aria-label={t("app.regen")} className={ICONO}>
              <Refresh className="h-[15px] w-[15px]" />
            </button>
          )}
          {!viva && texto.trim() && <DescargarRespuesta texto={texto} titulo={titulo} soloIcono />}
          {/* (19-12) Estudiar esta respuesta: se lleva a Estudio como apuntes
              para hacer un test o tarjetas. Solo en respuestas con chicha. */}
          {!viva && texto.length > 400 && (
            <button
              onClick={() => {
                try {
                  sessionStorage.setItem("kairo.estudio.nuevo", texto.slice(0, 30000));
                } catch {
                  /* sin almacenamiento: se abre Estudio vacío */
                }
                apuntar("estudiar_respuesta");
                router.push("/estudio");
              }}
              title={lang === "es" ? "Estudiar esto (test o tarjetas)" : "Study this (quiz or cards)"}
              aria-label={lang === "es" ? "Estudiar esto" : "Study this"}
              className={ICONO}
            >
              <Birrete className="h-[15px] w-[15px]" />
            </button>
          )}

          {m.model && m.model !== "demo" && (
            <span className="ml-1.5 text-[11.5px] text-faint/80">{m.model}</span>
          )}
        </div>
      </div>
    </div>
  );
});

/** Un botón de la fila de debajo de cada respuesta: solo el icono, sin caja. */
const ICONO =
  "grid h-8 w-8 place-items-center rounded-lg text-faint transition hover:bg-panel-hi hover:text-fg focus-visible:bg-panel-hi focus-visible:text-fg";

function NoCreditsModal({ onClose }: { onClose: () => void }) {
  const { t } = useUi();
  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <button className="absolute inset-0 bg-black/60" onClick={onClose} aria-label={t("app.later")} />
      <div className="relative w-full max-w-sm rounded-2xl border border-line bg-panel p-6 text-center shadow-[var(--shadow)]">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-xl border border-gold/30 bg-gold/10 text-gold">
          <Bolt className="h-5 w-5" />
        </span>
        <h2 className="mt-4 text-[18px] font-semibold">{t("app.noCredits")}</h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">{t("app.noCreditsSub")}</p>
        <div className="mt-6 space-y-2">
          <Link
            href="/precios"
            className="brand-grad block rounded-xl px-4 py-2.5 text-center text-[14px] font-semibold text-on-accent transition hover:opacity-90"
          >
            {t("app.upgrade")}
          </Link>
          <button
            onClick={onClose}
            className="block w-full rounded-xl px-4 py-2 text-[13.5px] text-faint transition hover:text-fg"
          >
            {t("app.later")}
          </button>
        </div>
      </div>
    </div>
  );
}
