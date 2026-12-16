/* ABREVIATURAS Y SIGLAS QUE LA GENTE ESCRIBE SIN PENSAR (16-12).
 *
 * "qué son los fps" se contestó con una lista de modelos de IA. Un modelo
 * con una pregunta de tres palabras y sin contexto puede tirar por
 * cualquier lado. Aquí se miran las abreviaturas más comunes en España
 * (juegos, ordenadores, estudios, trámites y lo de escribir rápido) y se
 * le dice al modelo QUÉ significan antes de contestar, y al buscador qué
 * tiene que buscar.
 *
 * Solo se añaden las que salen como palabra suelta en el mensaje. Si una
 * sigla tiene dos sentidos, va primero el más común y luego el otro. */

const SIGLAS: Record<string, string> = {
  // Videojuegos
  fps: "fotogramas (imágenes) por segundo: lo fluido que va un juego o un vídeo; en géneros de juegos también 'first-person shooter' (shooter en primera persona)",
  rpg: "juego de rol (role-playing game)",
  mmo: "juego multijugador masivo en línea",
  mmorpg: "juego de rol multijugador masivo en línea",
  moba: "juego de arena de batalla multijugador (tipo League of Legends)",
  rts: "estrategia en tiempo real",
  fov: "campo de visión (field of view) en un juego",
  dlc: "contenido descargable de un juego",
  npc: "personaje no jugable",
  pvp: "jugador contra jugador",
  pve: "jugador contra el entorno (contra la máquina)",
  xp: "puntos de experiencia",
  ping: "latencia de la conexión, en milisegundos",
  lag: "retraso de la conexión o del juego",
  kda: "muertes, bajas y asistencias (kills/deaths/assists)",
  mmr: "puntuación oculta de emparejamiento",
  elo: "sistema de puntuación por nivel",
  nerf: "cuando una actualización empeora algo de un juego",
  buff: "cuando una actualización mejora algo de un juego",
  op: "demasiado fuerte (overpowered)",
  afk: "ausente, sin jugar (away from keyboard)",
  gg: "buena partida (good game)",
  noob: "novato",
  // Ordenadores y móviles
  ram: "memoria RAM (memoria de trabajo del ordenador o móvil)",
  gpu: "tarjeta gráfica",
  cpu: "procesador",
  ssd: "disco de estado sólido",
  hdd: "disco duro mecánico",
  hz: "hercios: refresco de la pantalla (imágenes por segundo que puede mostrar)",
  rgb: "luces de colores (rojo, verde, azul)",
  vpn: "red privada virtual",
  wifi: "conexión inalámbrica a internet",
  ia: "inteligencia artificial",
  api: "interfaz para que dos programas se comuniquen",
  // Estudios
  eso: "Educación Secundaria Obligatoria",
  bach: "Bachillerato",
  ebau: "examen de acceso a la universidad (selectividad)",
  paeu: "examen de acceso a la universidad (selectividad)",
  fp: "Formación Profesional",
  tfg: "Trabajo de Fin de Grado",
  tfm: "Trabajo de Fin de Máster",
  // Trámites en España
  dni: "documento nacional de identidad",
  nie: "número de identidad de extranjero",
  irpf: "impuesto sobre la renta (la declaración de la renta)",
  iva: "impuesto sobre el valor añadido",
  sepe: "Servicio Público de Empleo Estatal (el paro)",
  dgt: "Dirección General de Tráfico",
  itv: "inspección técnica de vehículos",
  ss: "Seguridad Social",
  smi: "salario mínimo interprofesional",
  boe: "Boletín Oficial del Estado",
  // Escribir rápido
  q: "que / qué",
  xq: "porque / por qué",
  pq: "porque / por qué",
  tb: "también",
  tmb: "también",
  ns: "no sé",
  nse: "no sé",
  bn: "bien",
  mjr: "mejor",
  dnd: "dónde",
  cndo: "cuándo",
  cnt: "cuánto",
  tqm: "te quiero mucho",
  xd: "risa",
  pls: "por favor",
  porfa: "por favor",
  finde: "fin de semana",
  insta: "Instagram",
  yt: "YouTube",
  tt: "TikTok",
  wsp: "WhatsApp",
  wasap: "WhatsApp",
};

/** Las abreviaturas del mensaje con su significado, para el prompt. */
export function siglasDe(texto: string): { sigla: string; significa: string }[] {
  const vistas = new Set<string>();
  const out: { sigla: string; significa: string }[] = [];
  /* "eso" es una palabra normal ("eso es"): solo cuenta como la ESO si
     va en mayúsculas o con el curso delante ("4º de la eso"). */
  const esLaEso = /\bESO\b/.test(texto) || /\b\d\s*º?\s*(de\s+)?(la\s+)?eso\b/i.test(texto);
  for (const m of texto.toLowerCase().matchAll(/[\p{L}\p{N}]+/gu)) {
    const p = m[0];
    if (vistas.has(p) || !(p in SIGLAS)) continue;
    if (p === "eso" && !esLaEso) continue;
    vistas.add(p);
    out.push({ sigla: p, significa: SIGLAS[p] });
  }
  return out.slice(0, 8);
}

/** Las que importan para buscar (no las de escribir rápido). */
const PARA_BUSCAR = new Set([
  "fps", "rpg", "mmo", "mmorpg", "moba", "rts", "fov", "dlc", "npc", "pvp", "pve", "ping", "kda", "mmr",
  "ram", "gpu", "cpu", "ssd", "hdd", "hz", "vpn", "ebau", "paeu", "tfg", "tfm", "irpf", "sepe", "dgt", "itv", "smi",
]);

/** La pregunta con las siglas explicadas entre paréntesis, para el buscador. */
export function conSiglasParaBuscar(texto: string): string {
  const extra = siglasDe(texto)
    .filter((s) => PARA_BUSCAR.has(s.sigla))
    .map((s) => `${s.sigla.toUpperCase()}: ${s.significa.split(/[:;]/)[0].trim()}`);
  return extra.length ? `${texto} (${extra.join("; ")})` : texto;
}

/** El bloque para el prompt, o "" si no hay nada. */
export function bloqueSiglas(texto: string): string {
  const s = siglasDe(texto);
  if (!s.length) return "";
  return (
    "\n\nABREVIATURAS EN EL ÚLTIMO MENSAJE (léelas así, salvo que la conversación diga claramente otra cosa):\n" +
    s.map((x) => `- «${x.sigla}» = ${x.significa}`).join("\n")
  );
}
