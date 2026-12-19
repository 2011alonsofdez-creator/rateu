/* Iconos en SVG, sin librería externa: pesan nada y heredan el color
   del texto, así funcionan igual en tema claro y oscuro. */

type P = { className?: string; style?: React.CSSProperties };

const base = (className = "h-5 w-5") => ({
  className,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const Sparkle = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="currentColor" stroke="none">
    <path d="M12 2.5l2.1 5.6 5.6 2.1-5.6 2.1L12 17.9l-2.1-5.6-5.6-2.1 5.6-2.1L12 2.5zM19 16l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3z" />
  </svg>
);
export const Plus = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Chat = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M21 11.5a8.4 8.4 0 01-9 8.4L4 21l1.1-3.9A8.4 8.4 0 1121 11.5z" />
  </svg>
);
export const Brain = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M9.5 3.5A2.5 2.5 0 007 6a2.5 2.5 0 00-1.5 4.5A2.5 2.5 0 007 15a2.5 2.5 0 002.5 2.5V20M14.5 3.5A2.5 2.5 0 0117 6a2.5 2.5 0 011.5 4.5A2.5 2.5 0 0117 15a2.5 2.5 0 01-2.5 2.5V20M12 4v16" />
  </svg>
);
export const Clock = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 1.8" />
  </svg>
);
export const Code = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M9 17l-5-5 5-5M15 7l5 5-5 5" />
  </svg>
);
export const Plug = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M9 3v5M15 3v5M6.5 8h11v3.5a5.5 5.5 0 01-11 0V8zM12 17v4" />
  </svg>
);
export const Settings = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 14.5a1.7 1.7 0 00.3 1.9l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-2.9 1.2v.2a2 2 0 11-4 0v-.1a1.7 1.7 0 00-2.9-1.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00-1.2-2.9H3a2 2 0 110-4h.1a1.7 1.7 0 001.3-2.9l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 002.9-1.2V3a2 2 0 114 0v.1a1.7 1.7 0 002.9 1.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 001.2 2.9H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1.4z" />
  </svg>
);
/* EL CRÉDITO.
 *
 * Era el mismo rayo que el de los niveles, y eso hacía dos cosas mal a
 * la vez: el rayo es de videojuego donde lo que se enseña es dinero, y
 * el mismo dibujo significaba dos cosas distintas —cuánto te queda y
 * cuánta potencia gasta esta pregunta— en pantallas que se ven juntas.
 *
 * El rombo no se parece a nada de Kairo (la marca son círculos), así que
 * se lee como lo que es: una ficha. Y el rayo se queda donde siempre
 * quiso decir potencia.
 */
export const Credito = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none">
    <path d="M12 3.2 20.8 12 12 20.8 3.2 12 12 3.2Z" strokeWidth="1.7" />
    <path d="M12 8.4 15.6 12 12 15.6 8.4 12 12 8.4Z" fill="currentColor" stroke="none" />
  </svg>
);

/* UN ICONO POR NIVEL.
 *
 * Los cinco llevaban el mismo rayo y solo cambiaba el color. El color
 * solo no distingue: de un vistazo son cinco cosas idénticas, y para
 * quien no separa bien los colores son LA MISMA. La forma tiene que
 * decir algo, y aquí cada una dice lo que hace su nivel.
 *
 * El rayo no se va: se queda en Rápido, que es donde siempre quiso
 * decir velocidad en vez de "nivel" en general.
 */

/** Automático: decide él. */
export const Varita = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none">
    <path d="M4.5 19.5 15 9" strokeWidth="1.8" strokeLinecap="round" />
    <path
      d="M17.5 3.2l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4z"
      fill="currentColor"
      stroke="none"
    />
    <path
      d="M6.2 4.2l.55 1.45L8.2 6.2l-1.45.55L6.2 8.2l-.55-1.45L4.2 6.2l1.45-.55L6.2 4.2z"
      fill="currentColor"
      stroke="none"
    />
  </svg>
);

/** Núcleo (antes Normal): un cerebro (15-12). Probado a 13 px, el
 *  tamaño del menú: se reconoce; el átomo parecía el logo de React. */
export const Cerebro = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none" strokeLinejoin="round">
    <path d="M11.8 4.6C10.9 3.3 9 2.9 7.6 3.7c-1 .6-1.6 1.7-1.5 2.8-1.5.4-2.5 1.8-2.3 3.4.1.8.5 1.5 1.1 2-.7 1-.8 2.3-.1 3.4.6 1 1.7 1.6 2.9 1.5.3 1.5 1.6 2.6 3.1 2.6.4 0 .7-.1 1-.2" />
    <path d="M12.2 4.6c.9-1.3 2.8-1.7 4.2-.9 1 .6 1.6 1.7 1.5 2.8 1.5.4 2.5 1.8 2.3 3.4-.1.8-.5 1.5-1.1 2 .7 1 .8 2.3.1 3.4-.6 1-1.7 1.6-2.9 1.5-.3 1.5-1.6 2.6-3.1 2.6-.4 0-.7-.1-1-.2" />
    <path d="M12 4.6v14.9M8.2 8.6c1.1.1 2 .9 2.2 2M7.6 14.4c.9-.7 2.2-.8 3.2-.2M15.8 8.6c-1.1.1-2 .9-2.2 2M16.4 14.4c-.9-.7-2.2-.8-3.2-.2" />
  </svg>
);

/** Antes era el icono de Normal: texto, literalmente. */
export const Renglones = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none">
    <path d="M4.5 7h15M4.5 12h15M4.5 17h9" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);

/** Forja: programar, analizar, crear.
 *
 *  La cabeza va maciza a propósito. El primer intento era de línea fina
 *  y a trece píxeles —el tamaño real del menú— se deshacía y parecía
 *  una lupa. Una mancha sólida aguanta el tamaño pequeño. */
export const Martillo = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none">
    <path d="M3.2 20.8 11 13" strokeWidth="2.1" strokeLinecap="round" />
    <path d="M9.9 6.3 14.1 2.1l7.8 7.8-4.2 4.2-7.8-7.8z" fill="currentColor" stroke="none" />
  </svg>
);

/** MEGA: varios cerebros a la vez, uno encima de otro. */
export const Capas = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="none">
    <path d="M12 2.8 21 7.4 12 12 3 7.4l9-4.6z" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M3.6 11.8 12 16.1l8.4-4.3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3.6 16.2 12 20.5l8.4-4.3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Bolt = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="currentColor" stroke="none">
    <path d="M13.5 2L4 13.2h6L9.9 22 20 10.5h-6.4L13.5 2z" />
  </svg>
);
export const Clip = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M20 11.5l-7.8 7.8a4.6 4.6 0 01-6.5-6.5l8-8a3.1 3.1 0 014.4 4.4l-7.9 7.9a1.5 1.5 0 01-2.2-2.2l7.2-7.2" />
  </svg>
);
export const Mic = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="9" y="2.5" width="6" height="11" rx="3" />
    <path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21" />
  </svg>
);
export const Send = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 19.5V5M5.5 11.5L12 5l6.5 6.5" />
  </svg>
);
export const Copy = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M5.5 15H5a1.5 1.5 0 01-1.5-1.5V5A1.5 1.5 0 015 3.5h8.5A1.5 1.5 0 0115 5v.5" />
  </svg>
);
/* Un globo terráqueo: buscar en internet. */
export const Globo = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.2 2.3 3.3 5.2 3.3 8.5s-1.1 6.2-3.3 8.5c-2.2-2.3-3.3-5.2-3.3-8.5S9.8 5.8 12 3.5z" />
  </svg>
);
/* Una flecha hacia abajo con suelo: descargar. */
export const Descarga = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 4v10.5M7.5 10L12 14.5 16.5 10M4.5 19.5h15" />
  </svg>
);
export const Refresh = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M20 12a8 8 0 11-2.6-5.9M20 4v4.5h-4.5" />
  </svg>
);
export const Sun = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
  </svg>
);
export const Moon = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" />
  </svg>
);
export const Globe = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.2 2.4 3.3 5.4 3.3 8.5S14.2 18.1 12 20.5c-2.2-2.4-3.3-5.4-3.3-8.5S9.8 5.9 12 3.5z" />
  </svg>
);
export const Menu = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const Close = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const Check = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M4.5 12.5l5 5 10-11" />
  </svg>
);
export const Arrow = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Image = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <circle cx="9" cy="10" r="1.6" />
    <path d="M4 17l4.5-4.5 3.5 3.5 3-3L20 17" />
  </svg>
);
export const Chevron = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M6 9.5l6 6 6-6" />
  </svg>
);
export const Team = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="9" cy="8" r="3.4" />
    <path d="M3 20c0-3.3 2.7-5.4 6-5.4s6 2.1 6 5.4" />
    <path d="M16.5 6.2a3.4 3.4 0 010 6.6M17.5 14.9c2.2.6 3.5 2.3 3.5 4.6" />
  </svg>
);
export const Shield = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 3l7.5 3v5.5c0 4.5-3.1 8.2-7.5 9.5-4.4-1.3-7.5-5-7.5-9.5V6L12 3z" />
  </svg>
);

export const Pencil = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" />
  </svg>
);
export const Trash = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
  </svg>
);

export const Altavoz = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M11 5 6 9H3v6h3l5 4V5z" />
    <path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" />
  </svg>
);
export const Stop = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

export const Ojo = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);
export const OjoTachado = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M10.6 6.2A9.9 9.9 0 0112 6c6.4 0 10 7 10 7a17 17 0 01-3.2 4M6.6 6.7A17 17 0 002 13s3.6 7 10 7a9.8 9.8 0 005.5-1.6" />
    <path d="M9.9 9.9a3 3 0 004.2 4.2" />
    <path d="M3 3l18 18" />
  </svg>
);

/* Un alfiler de mapa y una lupa: las dos formas en las que Kairo puede
   haber averiguado algo. Salen junto a cada fuente para que se vea de un
   golpe si el dato viene de un sitio real o de una página web. */
export const Pin = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 21.5s7-6.1 7-11a7 7 0 10-14 0c0 4.9 7 11 7 11z" />
    <circle cx="12" cy="10.5" r="2.6" />
  </svg>
);
export const Lupa = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <circle cx="10.8" cy="10.8" r="6.3" />
    <path d="M15.5 15.5L21 21" />
  </svg>
);

/* Un triángulo de "ejecutar". Relleno y no de trazo: es el botón que
   más se pulsa de la pantalla de Código y tiene que verse de lejos. */
export const Play = ({ className, style }: P) => (
  <svg {...base(className)} style={style} fill="currentColor" stroke="none">
    <path d="M7.5 5.2a1 1 0 011.52-.85l9 6.8a1 1 0 010 1.7l-9 6.8A1 1 0 017.5 18.8V5.2z" />
  </svg>
);

/* Dos fichas apiladas: lo que queda después de pegar un enlace. */
export const Fichas = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="3" y="6" width="13" height="14" rx="2.5" />
    <path d="M8 3h9a2.5 2.5 0 012.5 2.5v11" />
    <path d="M6.5 10.5h7M6.5 14h4.5" />
  </svg>
);

/* Un papel con su esquina doblada y un sello: la carta que te llega. */
export const Papel = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
    <path d="M14 3v4a1 1 0 001 1h4" />
    <path d="M9 13h6M9 17h4" />
  </svg>
);
export const PulgarArriba = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M7 10v11M7 10l4-7a2.5 2.5 0 012.5 2.8L13 10h5.6a2 2 0 012 2.3l-1.3 7A2 2 0 0117.3 21H7M7 10H4.5a1 1 0 00-1 1v9a1 1 0 001 1H7" />
  </svg>
);
export const PulgarAbajo = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M17 14V3M17 14l-4 7a2.5 2.5 0 01-2.5-2.8L11 14H5.4a2 2 0 01-2-2.3l1.3-7A2 2 0 016.7 3H17M17 14h2.5a1 1 0 001-1V4a1 1 0 00-1-1H17" />
  </svg>
);

/* El birrete: Estudio (17-12). */
export const Birrete = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M2.5 9.5L12 5l9.5 4.5L12 14 2.5 9.5z" />
    <path d="M6.5 11.5v4c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4" />
    <path d="M21.5 9.5v5" />
  </svg>
);

/* Estudio (17-12): iconos de línea en vez de emojis. */

/* Un examen: hoja con dos casillas marcadas. */
export const Examen = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="4.5" y="3" width="15" height="18" rx="2.5" />
    <path d="M8 8.5l1.3 1.3L11.8 7.3M8 14.5l1.3 1.3 2.5-2.5" />
    <path d="M14 8.5h2.5M14 14.5h2.5" />
  </svg>
);

/* Un mazo: dos tarjetas, una girada detrás de otra. */
export const Mazo = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="7" y="6" width="12" height="15" rx="2.2" />
    <path d="M5.2 16.8L3.6 7.6a2 2 0 011.6-2.3l8.3-1.5a2 2 0 012.2 1.2" />
    <path d="M10.5 11.5h5M10.5 15h3" />
  </svg>
);

/* Un esquema: un punto del que salen ramas. */
export const Esquema = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <rect x="3" y="4" width="6" height="4.5" rx="1.2" />
    <rect x="13" y="3" width="8" height="4" rx="1.2" />
    <rect x="13" y="10" width="8" height="4" rx="1.2" />
    <rect x="13" y="17" width="8" height="4" rx="1.2" />
    <path d="M6 8.5V19h7M6 12h7M9 6.2h1.5a2 2 0 002-1.2" />
  </svg>
);

/* Un trofeo: cuando te lo sabes todo. */
export const Trofeo = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M8 4h8v5a4 4 0 01-8 0V4z" />
    <path d="M8 6H5.5a2.5 2.5 0 002.7 3.5M16 6h2.5a2.5 2.5 0 01-2.7 3.5" />
    <path d="M12 13v3.5M8.5 20h7M9.5 20l.6-3.5h3.8l.6 3.5" />
  </svg>
);

/* Un documento con su esquina doblada, para los archivos subidos. */
export const Documento = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M14 3H7.5A2.5 2.5 0 005 5.5v13A2.5 2.5 0 007.5 21h9a2.5 2.5 0 002.5-2.5V8l-5-5z" />
    <path d="M14 3v4a1 1 0 001 1h4M9 13h6M9 16.5h4" />
  </svg>
);
export const Expandir = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const Llama = ({ className, style }: P) => (
  <svg {...base(className)} style={style}>
    <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.6 3.6-8.3.4 1.9 1.3 3 2.4 3.6.2-2.7 1.4-5.2 3.4-7.1-.2 3 1 4.8 2.2 6.6 1 1.5 1.4 3 1.4 4.9 0 3.9-2.6 6.5-6.5 6.5z" />
  </svg>
);
