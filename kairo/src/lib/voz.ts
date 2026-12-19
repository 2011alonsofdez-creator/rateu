"use client";

/* La voz del navegador, para hablarle y para que te lea.
 *
 * Todo lo de aquí lo trae el navegador de serie: ni servicios de pago ni
 * claves. Funciona en Chrome y en Edge; donde no esté, los botones no
 * aparecen en vez de aparecer y no hacer nada.
 */

// ---------------------------------------------------------------
// Escuchar por el micrófono
// ---------------------------------------------------------------

type Resultado = { transcript: string };
type Alternativas = { 0: Resultado; length: number; isFinal: boolean };
type EventoVoz = { resultIndex: number; results: { [i: number]: Alternativas; length: number } };

type Escucha = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((e: EventoVoz) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type ConVoz = Window & {
  SpeechRecognition?: new () => Escucha;
  webkitSpeechRecognition?: new () => Escucha;
};

const Motor = () => {
  if (typeof window === "undefined") return undefined;
  const w = window as ConVoz;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const hayMicrofono = () => Boolean(Motor());

/* Arranca el dictado.
 *
 * `onTexto` recibe SIEMPRE el dictado entero desde que empezaste, no el
 * trozo nuevo. Así quien lo use solo tiene que pintar lo que le llega, sin
 * ir pegando cachos: el navegador corrige lo que ya había dicho cuando
 * entiende mejor la frase, y pegando trozos saldrían palabras repetidas.
 */
export function escuchar(
  idioma: "es" | "en",
  onTexto: (texto: string, definitivo: boolean, partes: { firmes: string[]; provisional: string }) => void,
  onFin: (motivo?: string) => void,
  /** Cada vez que el navegador oye voz o entiende algo (para la onda). */
  onActividad?: () => void,
): (() => void) | null {
  const Motor_ = Motor();
  if (!Motor_) return null;

  const escucha = new Motor_();
  escucha.lang = idioma === "es" ? "es-ES" : "en-US";
  escucha.continuous = true;
  escucha.interimResults = true;

  /* SE RECONSTRUYE ENTERO CADA VEZ (19-12). Antes se iban sumando los
     trozos "definitivos" según llegaban. En Chrome de Android eso repetía
     frases ("hola hola qué tal hola qué tal"): allí cada resultado trae
     TODO lo dicho hasta ese momento, no solo lo nuevo. Ahora se mira la
     lista entera y, si un trozo ya contiene al anterior, se queda el
     largo. En el ordenador sale igual que antes. */
  escucha.onresult = (e) => {
    const firmes: string[] = [];
    let provisional = "";
    for (let i = 0; i < e.results.length; i++) {
      const trozo = e.results[i][0].transcript.trim();
      if (!trozo) continue;
      if (!e.results[i].isFinal) {
        provisional += (provisional ? " " : "") + trozo;
        continue;
      }
      // (Con trozos de 8 letras o más: "no" seguido de "no sé" es decir dos cosas.)
      const previo = firmes[firmes.length - 1];
      if (previo && previo.length >= 8 && norm2(trozo).startsWith(norm2(previo))) firmes[firmes.length - 1] = trozo;
      else if (!previo || trozo.length < 8 || !norm2(previo).endsWith(norm2(trozo))) firmes.push(trozo);
    }
    let todo = [...firmes, provisional].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
    const ultimoFirme = firmes[firmes.length - 1];
    if (ultimoFirme && ultimoFirme.length >= 8 && provisional && norm2(provisional).startsWith(norm2(ultimoFirme))) {
      todo = [...firmes.slice(0, -1), provisional].join(" ").trim();
    }
    // La primera letra en mayúscula: el navegador lo da todo en minúsculas.
    todo = todo.charAt(0).toLocaleUpperCase(idioma === "es" ? "es-ES" : "en-US") + todo.slice(1);
    let prov = provisional;
    let fir = firmes;
    if (ultimoFirme && ultimoFirme.length >= 8 && provisional && norm2(provisional).startsWith(norm2(ultimoFirme))) {
      fir = firmes.slice(0, -1);
    } else prov = provisional;
    onTexto(todo, provisional === "", { firmes: fir, provisional: prov });
    onActividad?.();
  };
  const conActividad = escucha as Escucha & { onsoundstart?: () => void; onspeechstart?: () => void };
  conActividad.onsoundstart = () => onActividad?.();
  conActividad.onspeechstart = () => onActividad?.();

  escucha.onerror = (e) => onFin(e?.error);
  escucha.onend = () => onFin();

  try {
    escucha.start();
  } catch {
    return null;
  }

  return () => {
    try {
      escucha.stop();
    } catch {
      /* ya estaba parada */
    }
  };
}

const norm2 = (x: string) => x.toLowerCase().replace(/\s+/g, " ");

// ---------------------------------------------------------------
// Leer en voz alta
// ---------------------------------------------------------------

export const hayVozParaLeer = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

/* Las voces tardan un momento en cargarse y la primera vez getVoices()
   devuelve una lista vacía. Se guardan en cuanto aparecen. */
let vocesGuardadas: SpeechSynthesisVoice[] = [];

export function prepararVoces() {
  if (!hayVozParaLeer()) return;
  const recoger = () => {
    const v = window.speechSynthesis.getVoices();
    if (v.length) vocesGuardadas = v;
  };
  recoger();
  window.speechSynthesis.addEventListener("voiceschanged", recoger);
}

/* Elegir voz es la diferencia entre sonar a persona o a robot de los 90.
 *
 * El navegador, si no le dices nada, coge la primera de la lista, que
 * suele ser la vieja del sistema. Las buenas son las de Google: son las
 * mismas que usan sus propias aplicaciones, y se notan a la primera
 * sílaba. Por eso se buscan en este orden:
 *   1. Una de Google en tu idioma.
 *   2. Cualquiera que venga de la red (casi siempre mejores que las
 *      instaladas en el aparato).
 *   3. La que haya, antes que no leer.
 */
/* LA VOZ QUE HAS ELEGIDO TÚ (Ajustes → Voz para leer).
   Se guarda en este navegador: las voces son del aparato, y la que hay
   en tu móvil no tiene por qué existir en tu ordenador. */
const claveVoz = (idioma: "es" | "en") => `kairo-voz-${idioma}`;

export function vozElegida(idioma: "es" | "en"): string | null {
  try {
    return localStorage.getItem(claveVoz(idioma));
  } catch {
    return null;
  }
}

export function elegirVoz(idioma: "es" | "en", nombre: string | null) {
  try {
    if (nombre) localStorage.setItem(claveVoz(idioma), nombre);
    else localStorage.removeItem(claveVoz(idioma));
  } catch {
    /* sin almacenamiento: se usará la automática */
  }
}

/** Las voces de este navegador para un idioma, para elegir en Ajustes. */
export function vocesDe(idioma: "es" | "en"): SpeechSynthesisVoice[] {
  if (!vocesGuardadas.length && hayVozParaLeer()) {
    vocesGuardadas = window.speechSynthesis.getVoices();
  }
  const prefijo = idioma === "es" ? "es" : "en";
  return vocesGuardadas.filter((v) => v.lang?.toLowerCase().startsWith(prefijo));
}

export function mejorVoz(idioma: "es" | "en"): SpeechSynthesisVoice | null {
  const delIdioma = vocesDe(idioma);
  if (!delIdioma.length) return null;

  const elegida = vozElegida(idioma);
  const tuya = elegida ? delIdioma.find((v) => v.name === elegida) : undefined;
  if (tuya && (idioma !== "es" || /^es[-_]ES$/i.test(tuya.lang))) return tuya;

  /* Español DE ESPAÑA primero: Chrome trae también "Google español de
     Estados Unidos", y si se cuela esa suena sudamericana. */
  const deEspana = delIdioma.filter((v) => /^es[-_]ES$/i.test(v.lang));
  const buena = (lista: SpeechSynthesisVoice[]) =>
    lista.find((v) => /google/i.test(v.name)) ??
    lista.find((v) => v.localService === false) ??
    lista.find((v) => /natural|neural|premium|enhanced/i.test(v.name));
  if (idioma === "es") {
    const espanola = buena(deEspana) ?? deEspana[0];
    if (espanola) return espanola;
  }

  return (
    delIdioma.find((v) => /google/i.test(v.name)) ??
    delIdioma.find((v) => v.localService === false) ??
    delIdioma.find((v) => /natural|neural|premium|enhanced/i.test(v.name)) ??
    delIdioma[0]
  );
}

/* Chrome tiene una manía vieja: si le mandas un texto largo, se calla a
   los quince segundos y te deja la frase a medias. El apaño conocido es
   partirlo en trozos cortos y darle un empujón cada poco. */
export function trocear(texto: string, max = 200): string[] {
  /* Una frase acaba en . ! ? … SEGUIDO DE ESPACIO (o en un salto de
     línea): así "21.5" o "3.000" no se parten por la mitad. Y una frase
     más larga que el trozo se parte por sus comas, no a lo bruto. */
  const frases = (texto.match(/[^\n]+?(?:[.!?…]+(?=\s|$)|(?=\n)|$)\s*/g) ?? [texto]).flatMap((f) =>
    f.length <= max ? [f] : (f.match(/[^,;:]+(?:[,;:]+\s*|$)/g) ?? [f]),
  );
  const trozos: string[] = [];
  let actual = "";

  for (const frase of frases) {
    if ((actual + frase).length > max && actual) {
      trozos.push(actual.trim());
      actual = "";
    }
    actual += frase;
  }
  if (actual.trim()) trozos.push(actual.trim());

  return trozos.filter(Boolean);
}

let empujon: number | undefined;
/* Cada lectura tiene su número. PARAR NO PARABA por esto: `cancel()`
   corta la frase que suena, pero el navegador lo cuenta como "frase
   terminada" y dispara su `onend`/`onerror`, que leía LA SIGUIENTE. Con
   el número, una lectura cancelada sabe que ya no es la de ahora y no
   sigue. */
let lectura = 0;

/* LA VOZ DE KAIRO: una de Gemini (masculina, joven, natural), la que
   suena como cuando Gemini te lee algo. Si no llega —sin cuota, sin red,
   modo demo—, se lee con la voz del navegador, como antes.

   QUE EMPIECE YA (19-12). Antes se pedía el audio ENTERO de la primera
   frase y no sonaba nada hasta tenerlo. Ahora llega en flujo y se va
   tocando según entra (Web Audio): la primera sílaba suena en cuanto
   Gemini la tiene, no cuando ha acabado la frase. Y lo siguiente se pide
   a la vez, así que entre trozo y trozo no hay silencios. */
let sonido: AudioContext | null = null;

/* Si Gemini no ha podido (sin cuota, sin red), no se le vuelve a
   preguntar en un rato: así el siguiente "Leer" suena al instante con la
   voz del navegador en vez de quedarse unos segundos callado. Se guarda
   en el navegador, para que tampoco espere después de recargar. */
const CLAVE_SIN_VOZ = "kairo-sin-voz-hasta";
const sinVozHasta = () => {
  try {
    return Number(localStorage.getItem(CLAVE_SIN_VOZ)) || 0;
  } catch {
    return 0;
  }
};
const marcarSinVoz = () => {
  try {
    localStorage.setItem(CLAVE_SIN_VOZ, String(Date.now() + 10 * 60_000));
  } catch {
    /* sin almacenamiento */
  }
};
/* Lo que se espera a que EMPIECE a llegar la voz de Gemini. Si en 3,5 s
   no ha llegado nada, lee el navegador al momento (10-12). */
const ESPERA_VOZ = 3500;

type Pedido = { texto: string; respuesta: Promise<Response | null> };

/** Pide el audio de un trozo en flujo. Resuelve en cuanto llega la
 *  cabecera (o sea, el primer sonido), o null si no se puede. */
function pedirAudio(texto: string, idioma: "es" | "en", espera: number, corte: AbortController): Promise<Response | null> {
  if (Date.now() < sinVozHasta()) return Promise.resolve(null);
  let porTiempo = false;
  const reloj = window.setTimeout(() => {
    porTiempo = true;
    corte.abort();
  }, espera);
  return fetch("/api/voz", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ texto, idioma, flujo: true }),
    signal: corte.signal,
  })
    .then((r) => {
      window.clearTimeout(reloj);
      if (!r.ok || !r.body) throw new Error(String(r.status));
      return r;
    })
    .catch(() => {
      window.clearTimeout(reloj);
      // Pararlo tú no es que Gemini no pueda: eso no cuenta.
      if (!corte.signal.aborted || porTiempo) marcarSinVoz();
      return null;
    });
}

/* ADELANTARSE AL CLIC. Al apoyar el dedo (o el ratón) en "Leer" ya se
   pide el primer trozo: entre que tocas y que sueltas pasan 100-200 ms
   que así no se pierden. */
let adelantado: (Pedido & { corte: AbortController }) | null = null;
/** Los pedidos de la lectura en marcha: al parar, se cancelan (no se
 *  gasta voz de Gemini en trozos que ya no se van a oír). */
let pedidosVivos: AbortController[] = [];

export function prepararLectura(texto: string, idioma: "es" | "en") {
  const [primero] = trozosParaLeer(texto);
  if (!primero || adelantado?.texto === primero) return;
  adelantado?.corte.abort();
  const corte = new AbortController();
  adelantado = { texto: primero, corte, respuesta: pedirAudio(primero, idioma, ESPERA_VOZ, corte) };
}

/** Los trozos: POCOS Y LARGOS (19-12). Cada trozo es una petición aparte
 *  a la voz, y en cada corte la entonación vuelve a empezar: con trozos
 *  de 110 letras sonaba a frases sueltas. Ahora el primero llega hasta
 *  ~240 letras (una o dos frases enteras, para que empiece pronto) y el
 *  resto va en trozos de hasta 1.100, cortados siempre al final de una
 *  frase. */
function trozosParaLeer(texto: string): string[] {
  const [primero, ...resto] = trocear(texto, 240);
  return [primero, ...trocear(resto.join(" "), 1100)].filter(Boolean);
}

export function callar() {
  lectura++;
  adelantado?.corte.abort();
  adelantado = null;
  for (const c of pedidosVivos) c.abort();
  pedidosVivos = [];
  if (sonido) {
    void sonido.close().catch(() => {});
    sonido = null;
  }
  if (!hayVozParaLeer()) return;
  window.clearInterval(empujon);
  empujon = undefined;
  window.speechSynthesis.cancel();
}

/** Toca un trozo que llega en flujo (PCM de 16 bits) a partir de `desde`.
 *  Devuelve cuándo acaba, o null si se cortó antes de sonar nada. */
async function tocarFlujo(ctx: AudioContext, r: Response, desde: number, esta: number): Promise<number | null> {
  const tipo = r.headers.get("content-type") ?? "";
  // Empaquetado (wav, mp3): se decodifica entero y se toca.
  if (!/L16/i.test(tipo)) {
    const datos = await r.arrayBuffer();
    if (esta !== lectura) return null;
    const buf = await ctx.decodeAudioData(datos);
    const f = ctx.createBufferSource();
    f.buffer = buf;
    f.connect(ctx.destination);
    const t = Math.max(desde, ctx.currentTime + 0.02);
    f.start(t);
    return t + buf.duration;
  }

  const hz = Number(r.headers.get("x-kairo-hz")) || Number(tipo.match(/rate=(\d+)/)?.[1]) || 24000;
  const lector = r.body!.getReader();
  let t = desde;
  let sobra: number | null = null; // un byte suelto entre dos paquetes
  let alPrincipio = true; // para quitar el silencio de delante
  let saltado = 0;
  // Se guarda el último paquete hasta saber si es el último, para apagarlo suave.
  let pendiente: Float32Array | null = null;
  let sonoAlgo = false;

  const programar = (m: Float32Array, ultimo: boolean) => {
    if (!m.length) return;
    if (ultimo) {
      // Sin la cola de silencio y apagándose en 60 ms: sin "clic" al final.
      let n = m.length;
      while (n > 0 && Math.abs(m[n - 1]) < 0.009) n--;
      n = Math.min(m.length, n + Math.round(hz * 0.1));
      m = m.subarray(0, n);
      const bajar = Math.min(Math.round(hz * 0.06), m.length);
      for (let i = 0; i < bajar; i++) m[m.length - 1 - i] *= i / bajar;
    }
    if (!m.length) return;
    const buf = ctx.createBuffer(1, m.length, hz);
    buf.copyToChannel(m as Float32Array<ArrayBuffer>, 0);
    const f = ctx.createBufferSource();
    f.buffer = buf;
    f.connect(ctx.destination);
    t = Math.max(t, ctx.currentTime + 0.03);
    f.start(t);
    t += buf.duration;
    sonoAlgo = true;
  };

  for (;;) {
    const { done, value } = await lector.read().catch(() => ({ done: true, value: undefined }));
    if (esta !== lectura) {
      void lector.cancel().catch(() => {});
      return null;
    }
    if (done || !value) break;
    let bytes = value;
    if (sobra !== null) {
      const junto = new Uint8Array(bytes.length + 1);
      junto[0] = sobra;
      junto.set(bytes, 1);
      bytes = junto;
      sobra = null;
    }
    if (bytes.length % 2) {
      sobra = bytes[bytes.length - 1];
      bytes = bytes.subarray(0, bytes.length - 1);
    }
    const vista = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let m = new Float32Array(bytes.length / 2);
    for (let i = 0; i < m.length; i++) m[i] = vista.getInt16(i * 2, true) / 32768;

    if (alPrincipio) {
      // Fuera el silencio del principio (como mucho medio segundo): suena antes.
      let i = 0;
      while (i < m.length && Math.abs(m[i]) < 0.009 && saltado + i < hz * 0.5) i++;
      saltado += i;
      m = m.subarray(i);
      if (m.length) {
        alPrincipio = false;
        const subir = Math.min(Math.round(hz * 0.01), m.length);
        for (let k = 0; k < subir; k++) m[k] *= k / subir;
      } else continue;
    }
    if (pendiente) programar(pendiente, false);
    pendiente = m.slice();
  }
  if (pendiente) programar(pendiente, true);
  return sonoAlgo ? t : null;
}

async function leerConKairo(trozos: string[], idioma: "es" | "en", alTerminar: () => void) {
  const esta = lectura;
  const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return leerConNavegador(trozos.join(" "), idioma, alTerminar);
  const ctx = new Ctx();
  sonido = ctx;
  void ctx.resume().catch(() => {});

  /* El primero (quizá ya pedido al apoyar el dedo) y el segundo se piden
     A LA VEZ; cada vez que empieza a sonar uno, se pide el de después. */
  const cortes: AbortController[] = [];
  pedidosVivos = cortes;
  const pedir = (i: number, espera: number): Promise<Response | null> => {
    if (i === 0 && adelantado?.texto === trozos[0]) {
      const a = adelantado;
      adelantado = null;
      cortes.push(a.corte);
      return a.respuesta;
    }
    const c = new AbortController();
    cortes.push(c);
    return pedirAudio(trozos[i], idioma, espera, c);
  };
  const pedidos: (Promise<Response | null> | undefined)[] = [];
  pedidos[0] = pedir(0, ESPERA_VOZ);
  if (trozos[1]) pedidos[1] = pedir(1, 25_000);

  let t = 0;
  for (let i = 0; i < trozos.length; i++) {
    const r = await pedidos[i]!;
    if (esta !== lectura) return;
    if (trozos[i + 2]) pedidos[i + 2] = pedir(i + 2, 25_000);
    const acaba = r ? await tocarFlujo(ctx, r, t, esta).catch(() => null) : null;
    if (esta !== lectura) return;
    if (acaba === null) {
      // Lo que falta, con la voz del navegador, cuando acabe lo que ya suena.
      const queda = Math.max(0, t - ctx.currentTime);
      window.setTimeout(() => {
        if (esta !== lectura) return;
        leerConNavegador(trozos.slice(i).join(" "), idioma, alTerminar);
      }, queda * 1000);
      return;
    }
    t = acaba;
  }
  window.setTimeout(() => {
    if (esta !== lectura) return;
    if (sonido === ctx) {
      void ctx.close().catch(() => {});
      sonido = null;
    }
    alTerminar();
  }, Math.max(0, t - ctx.currentTime) * 1000 + 50);
}

export function leerEnVozAlta(texto: string, idioma: "es" | "en", alTerminar: () => void) {
  if (!texto.trim()) return alTerminar();
  // Lo adelantado al apoyar el dedo se conserva; lo demás se para.
  const guardado = adelantado;
  adelantado = null;
  callar();
  adelantado = guardado;
  void leerConKairo(trozosParaLeer(texto), idioma, alTerminar);
}

function leerConNavegador(texto: string, idioma: "es" | "en", alTerminar: () => void) {
  if (!hayVozParaLeer() || !texto.trim()) return alTerminar();
  const esta = lectura;

  const voz = mejorVoz(idioma);
  const trozos = trocear(texto);
  let i = 0;

  const siguiente = () => {
    // La han parado (o ha empezado otra): no se lee nada más.
    if (esta !== lectura) return;
    if (i >= trozos.length) {
      window.clearInterval(empujon);
      empujon = undefined;
      return alTerminar();
    }

    const frase = new SpeechSynthesisUtterance(trozos[i++]);
    if (voz) frase.voice = voz;
    frase.lang = voz?.lang ?? (idioma === "es" ? "es-ES" : "en-US");
    // Un pelín más rápido que por defecto: leído a 1.0 suena a dictado.
    frase.rate = 1.04;
    frase.pitch = 1;
    frase.onend = siguiente;
    frase.onerror = siguiente;
    window.speechSynthesis.speak(frase);
  };

  // El empujón contra el bug de los quince segundos.
  empujon = window.setInterval(() => {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }
  }, 10_000);

  siguiente();
}
