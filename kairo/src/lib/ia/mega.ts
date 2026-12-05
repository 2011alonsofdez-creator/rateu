import { arrancar, partir, type Peticion, type Trozo } from "./proveedores";
import { nombreModelo } from "./config";
import type { ModoEdad } from "@/lib/planes";
import type { Adjunto, Fuente } from "@/lib/tipos";

/* El Mega-Prompt, de verdad.
 *
 * Hasta ahora MEGA era el nivel Forja con el modelo más caro y el techo
 * de salida más alto: una sola opinión, mejor pagada. La portada
 * prometía otra cosa —«lanza los tres modelos a la vez y combina lo
 * mejor de cada respuesta»— y eso es lo que hace esto.
 *
 * Cómo funciona:
 *
 *   1. Se elige un equipo: hasta tres modelos, y de casas distintas
 *      siempre que se pueda. Tres respuestas del mismo sitio se parecen
 *      demasiado entre sí para que compararlas sirva de algo.
 *   2. Se les pregunta A LA VEZ. En paralelo tarda lo que tarde el más
 *      lento, no la suma; en serie no cabría en el tiempo que tiene una
 *      función de servidor para responder.
 *   3. El que llegue tarde se queda fuera. Con dos respuestas ya hay algo
 *      que comparar, y es mejor que esperar a la tercera hasta que la
 *      petición se caiga entera.
 *   4. Uno de ellos recibe las respuestas sin nombre y escribe la
 *      definitiva. Esa última sí va en streaming: es la que se lee.
 *
 * Y si solo contesta uno, se enseña la suya tal cual. Combinar una sola
 * respuesta es pagar un modelo más por reescribir lo que ya estaba bien.
 */

export type Mensaje = { rol: "user" | "kairo"; texto: string; adjuntos?: Adjunto[] };

export type PasoMega =
  /** Quiénes van a contestar, con su nombre bonito. */
  | { t: "equipo"; modelos: string[]; combina: string }
  /** En qué va: preguntando, comparando o combinando. */
  | { t: "paso"; v: "consultando" | "comparando" }
  | { t: "fuentes"; fuentes: Fuente[]; busquedas: string[] }
  | { t: "texto"; v: string }
  /** Se ha acabado el tiempo y se ha cortado por lo sano. */
  | { t: "sin_tiempo" };

export type OpcionesMega = {
  /** La cadena del nivel, ya filtrada por claves y por edad. */
  cadena: string[];
  /** El prompt de sistema para un modelo concreto (cambia si sabe buscar). */
  prompt: (id: string) => string;
  mensajes: Mensaje[];
  modoEdad: ModoEdad | null;
  /** Cuánto se espera a los candidatos antes de seguir sin los que falten. */
  msParaCandidatos?: number;
  /** Techo de salida de la respuesta final. */
  maxSalida?: number;
  /* Cuánto tiempo queda en total, de reloj.
   *
   * Una función de servidor tiene un minuto, y cuando se le acaba no
   * avisa: corta. Si corta a mitad de la respuesta final, el usuario ve
   * el texto pararse en seco Y ADEMÁS no se guarda nada, porque el
   * código que guarda no llega a ejecutarse. Sabiendo el plazo, se deja
   * de leer a tiempo y se termina bien: una respuesta un poco más corta
   * pero entera, guardada y con su aviso. */
  msTotales?: number;
  /* Aviso de que un modelo ha fallado, con el error tal cual.
   *
   * Aquí los fallos no paran nada —para eso se pregunta a varios—, pero
   * quien llama sí necesita enterarse: es quien aparta al modelo un rato
   * (la cuarentena) y quien sabe traducir un 429 a "vuelve mañana". Sin
   * esto, un modelo con la cuota del día agotada se lleva un sitio del
   * equipo en CADA mensaje y el usuario nunca sabe por qué. */
  alFallar?: (id: string, error: unknown) => void;
  /** Cuántos modelos en el equipo. MEGA usa 3; la fusión de Normal, 2. */
  tamano?: number;
  /** false en la fusión de Normal: el que junta piensa poco, para que no
   *  tarde como un MEGA. Por defecto, a fondo. */
  profundo?: boolean;
};

/* Lo que se le dice al que combina. Va pegado al prompt de siempre, así
   que conserva el tono, la edad, la fecha y las Mentes: esto solo añade
   el encargo nuevo. */
const COMBINAR = `

## LO QUE ESTÁS HACIENDO AHORA

Al final de la conversación tienes varias respuestas a la misma pregunta,
escritas por separado y sin decir quién escribió cada una. Van sin nombre
a propósito: ninguna vale más por venir primero.

Tu trabajo es escribir LA respuesta, una sola:

- Quédate con lo que esté bien de cada una y tira el resto.
- Un dato concreto que solo tenga una —una cifra, una fecha, un nombre,
  una dirección, un enlace— se queda, copiado exactamente igual.
- Si se contradicen en un DATO que importa (una cifra, una fecha), dilo
  en una línea ("hay dos versiones: ...") en vez de elegir a escondidas.
- Si han ENTENDIDO LA PREGUNTA de forma distinta (una sigla o un nombre
  que puede ser varias cosas), no las pongas en paralelo con "si te
  refieres a…". Elige la lectura más probable —la que encaja con la
  conversación, con lo buscado y con alguien que pregunta en España— y
  escribe solo esa, bien hecha. Como mucho, una línea al final: "Si te
  referías a otra cosa, dímelo".
- Si las respuestas traen un bloque \`\`\`razonamiento, escribe UNO solo
  al principio con el razonamiento bueno (qué se entendió, en qué te
  apoyas, cómo llegas a la respuesta), corto.
- Lo que afirme una sola y las demás no sostengan, fuera. Inventarse algo
  es el fallo que esto viene a evitar.
- Si todas dicen lo mismo, no lo repitas tres veces: dilo una, mejor.
- No hables de las respuestas, ni de que eran varias, ni de modelos, ni
  de que estás combinando nada. Quien lee solo ve lo que escribas tú.
- En el idioma de la pregunta.`;

/** Lo que devolvió un modelo, entero. */
type Respuesta = {
  id: string;
  texto: string;
  fuentes: Fuente[];
  busquedas: string[];
};

/* DE QUÉ CASA ES UN MODELO.
 *
 * El proveedor no vale como casa desde que se puede entrar por una
 * pasarela. Por OpenRouter caben Claude, GPT y DeepSeek, y los tres
 * llegan como `extra:`, así que contando por proveedor los tres eran
 * "la misma casa": MEGA fichaba a uno y rellenaba con Geminis. El
 * equipo acababa siendo un modelo de pasarela y DOS Geminis, que es
 * exactamente lo que el reparto por casas quiere evitar.
 *
 * En una pasarela el nombre viene como "casa/modelo", así que la casa
 * de verdad es lo que va antes de la barra.
 *
 * Y se traducen los nombres de los proveedores propios para que
 * `claude:claude-opus-5-5` y `extra:anthropic/claude-opus-5.5` cuenten
 * como la misma casa, que lo son: si tienes las dos puertas abiertas,
 * fichar a Anthropic dos veces es el mismo error con otra cara. */
const CASA_DEL_PROVEEDOR: Record<string, string> = {
  gemini: "google",
  claude: "anthropic",
  gpt: "openai",
};

export function casaDe(id: string): string {
  const { proveedor, modelo } = partir(id);
  if (proveedor !== "extra") return CASA_DEL_PROVEEDOR[proveedor] ?? proveedor;

  const barra = modelo.indexOf("/");
  /* Una pasarela sin barra en el nombre no dice de quién es: se la deja
     como casa propia en vez de inventarle una. */
  return barra === -1 ? "extra" : modelo.slice(0, barra).toLowerCase();
}

/* El equipo: de casas distintas mientras las haya.
 *
 * Preguntarle tres veces a la misma casa da tres respuestas parecidas, y
 * comparar respuestas parecidas no descubre nada. Cuando solo hay una
 * casa —o en modo niño, donde solo entra Gemini— se completa con modelos
 * distintos de esa misma casa, que al menos no son el mismo. */
export function elegirEquipo(cadena: string[], maximo = 3): string[] {
  const equipo: string[] = [];
  const casas = new Set<string>();

  for (const id of cadena) {
    const casa = casaDe(id);
    if (casas.has(casa)) continue;
    casas.add(casa);
    equipo.push(id);
    if (equipo.length >= maximo) return equipo;
  }

  for (const id of cadena) {
    if (equipo.includes(id)) continue;
    equipo.push(id);
    if (equipo.length >= maximo) break;
  }

  return equipo;
}

/* Le pregunta a un modelo y espera a que termine del todo.
 *
 * `rendirse` es el interruptor común: cuando el que llama ya no espera a
 * nadie más, el que iba tarde deja de leer y CIERRA su flujo. Sin eso, el
 * proveedor sigue generando —y cobrando— una respuesta que ya nadie va a
 * mirar, y la función de servidor sigue despierta aguantándola. */
async function recoger(pet: Peticion, rendirse: { ya: boolean }): Promise<Respuesta> {
  const arranque = await arrancar(pet);

  let texto = "";
  const fuentes: Fuente[] = [];
  const busquedas: string[] = [];

  const tratar = (trozo: Trozo | undefined) => {
    if (!trozo) return;
    if ("fuentes" in trozo) {
      fuentes.push(...trozo.fuentes);
      busquedas.push(...trozo.busquedas);
    } else if (trozo.texto) {
      texto += trozo.texto;
    }
  };

  tratar(arranque.primero);
  while (!rendirse.ya) {
    const siguiente = await arranque.resto.next();
    if (siguiente.done) break;
    tratar(siguiente.value as Trozo);
  }

  if (rendirse.ya) {
    try {
      await arranque.resto.return?.(undefined);
    } catch {
      /* ya se había cerrado por su cuenta */
    }
  }

  return { id: pet.id, texto: texto.trim(), fuentes, busquedas };
}

/* Se rinde al cabo de un rato. Al que llega tarde se le deja atrás.
 *
 * El temporizador se apaga en cuanto se decide la carrera: si no, queda
 * armado hasta el final aunque los tres hayan contestado en tres
 * segundos, y en una función de servidor eso es tenerla despierta
 * esperando a nada. */
function conPrisa<T>(promesa: Promise<T>, ms: number): Promise<T | null> {
  let reloj: ReturnType<typeof setTimeout> | undefined;

  return Promise.race([
    promesa,
    new Promise<null>((listo) => {
      reloj = setTimeout(() => listo(null), ms);
    }),
  ]).finally(() => {
    if (reloj !== undefined) clearTimeout(reloj);
  });
}

/** Las respuestas, sin nombre y numeradas, para el que las combina. */
function dossier(respuestas: Respuesta[]): string {
  const partes = respuestas.map(
    (r, i) => `### Respuesta ${i + 1}\n\n${r.texto}`,
  );

  return (
    `[Material de trabajo, no es un mensaje de la persona]\n\n` +
    `Estas son las ${respuestas.length} respuestas a la pregunta anterior. ` +
    `Escribe ahora la definitiva siguiendo lo que se te ha dicho.\n\n` +
    partes.join("\n\n---\n\n")
  );
}

/** Junta fuentes de varios sitios sin repetir la misma dirección. */
function unir(respuestas: Respuesta[]) {
  const fuentes: Fuente[] = [];
  const vistas = new Set<string>();
  const busquedas = new Set<string>();

  for (const r of respuestas) {
    for (const f of r.fuentes) {
      if (vistas.has(f.url)) continue;
      vistas.add(f.url);
      fuentes.push(f);
    }
    for (const b of r.busquedas) busquedas.add(b);
  }

  return { fuentes, busquedas: [...busquedas] };
}

/** Lanza el Mega-Prompt y va soltando lo que pasa. */
export async function* correrMega(op: OpcionesMega): AsyncGenerator<PasoMega> {
  const equipo = elegirEquipo(op.cadena, op.tamano ?? 3);
  if (!equipo.length) throw new Error("mega: no hay ningún modelo disponible");

  const maxSalida = op.maxSalida ?? 16000;
  /* La hora a la que hay que haber terminado. Sin plazo, no hay prisa. */
  const plazo = op.msTotales ? Date.now() + op.msTotales : Infinity;

  /* Un modelo solo: no hay nada que combinar, así que MEGA se comporta
     como el nivel de siempre con el mejor modelo que haya. */
  if (equipo.length === 1) {
    yield { t: "equipo", modelos: [nombreModelo(equipo[0])], combina: nombreModelo(equipo[0]) };
    yield* soloUno(equipo[0], op, maxSalida, plazo);
    return;
  }

  yield {
    t: "equipo",
    modelos: equipo.map(nombreModelo),
    combina: nombreModelo(equipo[0]),
  };
  yield { t: "paso", v: "consultando" };

  /* En cuanto se sabe quién ha llegado, al que no se le deja de esperar y
     se le cierra el grifo. Se comparte entre los tres encargos. */
  const rendirse = { ya: false };
  /* El último error de verdad, para poder subirlo si no contesta nadie. */
  let ultimoFallo: unknown;

  /* A los candidatos se les pide una respuesta completa pero no
     interminable: lo que escriban no se enseña, se funde. El espacio
     largo se lo queda la respuesta final, que es la que se lee. */
  /* Cuántos se han quedado sin tiempo. Si al final no contesta nadie, la
     diferencia entre "no dio tiempo" y "falló el proveedor" es lo único
     que le sirve a quien está mirando la pantalla. */
  let cortados = 0;

  const encargos = equipo.map((id) => {
    /* Nunca más de lo que quede: si se les dan 22 segundos cuando solo
       quedan 15, la respuesta final nace muerta. Como mucho, la mitad
       de lo que reste. */
    const suyo = Math.min(
      op.msParaCandidatos ?? 32_000,
      Math.max(3000, (plazo - Date.now()) / 2),
    );

    /* SE LE PIDE QUE PARE, NO SE LE TIRA LO ESCRITO.
     *
     * Antes esto era una carrera contra un reloj: si el modelo no había
     * terminado, se devolvía `null` y se perdía TODO lo que llevara
     * escrito. Y lo que llevaba escrito no es poco ni es gratis: un Opus
     * cortado a los 22 segundos ya había mandado miles de palabras, el
     * proveedor las había cobrado, y acababan en la basura.
     *
     * Peor aún era lo que veía el usuario. Con los tres candidatos
     * tirados no quedaba ninguna respuesta, así que se subía "el último
     * error que hubo" —que podía ser la cuota agotada de otro modelo
     * distinto— y la pantalla decía "se ha agotado la cuota" cuando lo
     * que había pasado era que no dio tiempo. Dos cosas que no se
     * arreglan igual.
     *
     * Ahora el reloj enciende un interruptor y `recoger` sale del bucle
     * y DEVUELVE lo que lleve. Un candidato a medias sigue sirviendo:
     * no se enseña, se funde con los demás. */
    const seAcabo = { ya: false };
    const reloj = setTimeout(() => {
      seAcabo.ya = true;
      cortados++;
    }, suyo);

    const parada = {
      get ya() {
        return seAcabo.ya || rendirse.ya;
      },
    };

    return conPrisa(
      recoger(
        {
          id,
          sistema: op.prompt(id),
          mensajes: op.mensajes,
          maxSalida: 6000,
          esfuerzo: "alto",
          modoEdad: op.modoEdad,
          /* POCO PENSAR, Y A PROPÓSITO.
           *
           * Estaba en 8192, que es lo que se le pide a una respuesta que
           * va a leer alguien. Pero esto no lo lee nadie: es material
           * para fundir, y aquí la cuenta es otra. Con tanto presupuesto
           * un Opus se pasa el turno entero pensando y los veintidós
           * segundos se acaban antes de la primera palabra: el modelo no
           * ha fallado, ha llegado tarde, y lo que se guarda es texto
           * vacío.
           *
           * Tres puntos de vista que llegan valen más que uno profundo
           * que no llega. El que sí piensa a fondo es el que funde al
           * final, que es el que se lee. */
          pensar: 512,
        },
        parada,
      ).catch((e) => {
        /* Que uno falle no para el Mega-Prompt, pero quien llama tiene que
           saberlo: es el que aparta al modelo un rato y el que sabe decir
           "cuota agotada" en vez de "algo ha ido mal". */
        op.alFallar?.(id, e);
        ultimoFallo = e;
        return null;
      }),
      /* Un tope duro por detrás. El interruptor de arriba solo se mira
         cuando llega un trozo nuevo, así que una conexión que se cuelga
         sin mandar nada no lo vería nunca y esperaría para siempre. */
      suyo + 6000,
    ).finally(() => clearTimeout(reloj));
  });

  const llegadas = await Promise.all(encargos);
  rendirse.ya = true;
  const respuestas = llegadas.filter((r): r is Respuesta => Boolean(r?.texto));

  /* Ninguno ha contestado. Se sube el error de verdad del último que
     falló, no uno inventado: dentro va el código de estado, y es lo que
     convierte "algo ha ido mal" en "se ha agotado la cuota del día".
     Pero si lo que pasó es que se les acabó el tiempo, ese error es de
     otro modelo y de otro problema: decir "cuota" cuando lo que falta
     son segundos manda a quien lo lee a mirar donde no es. */
  if (!respuestas.length) {
    if (cortados) {
      throw new Error(
        `No han llegado a tiempo ${cortados} de ${equipo.length} cerebros del Mega-Prompt (KAIRO_SIN_TIEMPO)`,
      );
    }
    throw ultimoFallo ?? new Error("mega: ningún modelo ha contestado a tiempo");
  }

  const { fuentes, busquedas } = unir(respuestas);
  if (fuentes.length || busquedas.length) yield { t: "fuentes", fuentes, busquedas };

  /* Solo ha llegado uno: se enseña lo suyo. Pasarlo por el combinador
     sería pagar otro modelo para que reescriba una respuesta que ya
     está escrita, y de paso arriesgarse a que la empeore. */
  if (respuestas.length === 1) {
    yield { t: "texto", v: respuestas[0].texto };
    return;
  }

  /* De aquí al final hay una sola espera —la del que combina— y dentro
     de ella pasan dos cosas: leer las respuestas y escribir la buena.
     Se avisa una vez y es la pantalla la que va pasando de "comparando"
     a "combinando", en vez de mandar dos avisos con nada en medio. */
  yield { t: "paso", v: "comparando" };

  /* Quién combina: uno de los que SÍ han contestado, y por el orden de la
     cadena. Pedírselo al primero del equipo sin mirar era el fallo gordo:
     si ese es justo el que acaba de devolver un 429, se le vuelve a
     preguntar, vuelve a fallar, y se tira a la basura el trabajo bueno de
     los otros dos. Si el primero tampoco puede ahora, lo intenta el
     siguiente. Las respuestas le llegan numeradas y sin firma, así que no
     puede reconocer la suya para protegerla. */
  const jueces = equipo.filter((id) => respuestas.some((r) => r.id === id));
  const conversacion: Mensaje[] = [
    ...op.mensajes,
    { rol: "user", texto: dossier(respuestas) },
  ];

  for (const juez of jueces) {
    let final;
    try {
      final = await arrancar({
        id: juez,
        sistema: op.prompt(juez) + COMBINAR,
        mensajes: conversacion,
        maxSalida,
        esfuerzo: op.profundo === false ? "medio" : "maximo",
        modoEdad: op.modoEdad,
        pensar: op.profundo === false ? 2048 : 16384,
      });
    } catch (e) {
      op.alFallar?.(juez, e);
      continue;
    }

    yield* soltar(final, plazo);
    return;
  }

  /* Nadie puede combinar. Antes que perder tres respuestas buenas por no
     tener quien las junte, se enseña la del primero de la cadena que
     contestó: es peor que la combinada, y muchísimo mejor que un error. */
  yield { t: "texto", v: respuestas[0].texto };
}

/** Va soltando lo que escribe un modelo, trozo a trozo. */
async function* soltar(
  arranque: Awaited<ReturnType<typeof arrancar>>,
  plazo: number,
): AsyncGenerator<PasoMega> {
  const tratar = function* (trozo: Trozo | undefined) {
    if (!trozo) return;
    if ("fuentes" in trozo) {
      if (trozo.fuentes.length || trozo.busquedas.length) {
        yield { t: "fuentes", fuentes: trozo.fuentes, busquedas: trozo.busquedas } as PasoMega;
      }
    } else if (trozo.texto) {
      yield { t: "texto", v: trozo.texto } as PasoMega;
    }
  };

  yield* tratar(arranque.primero);
  while (true) {
    /* Se mira el reloj ANTES de pedir el trozo siguiente: cortar aquí
       deja terminar el guardado; que corte Vercel no deja nada. */
    if (Date.now() > plazo) {
      yield { t: "sin_tiempo" };
      try {
        await arranque.resto.return?.(undefined);
      } catch {
        /* ya se había cerrado por su cuenta */
      }
      return;
    }

    const siguiente = await arranque.resto.next();
    if (siguiente.done) return;
    yield* tratar(siguiente.value as Trozo);
  }
}

/** Con un solo cerebro conectado, MEGA es el de siempre a todo trapo. */
async function* soloUno(
  id: string,
  op: OpcionesMega,
  maxSalida: number,
  plazo: number,
): AsyncGenerator<PasoMega> {
  const arranque = await arrancar({
    id,
    sistema: op.prompt(id),
    mensajes: op.mensajes,
    maxSalida,
    esfuerzo: op.profundo === false ? "medio" : "maximo",
    modoEdad: op.modoEdad,
    pensar: op.profundo === false ? -1 : 24576,
  });

  yield* soltar(arranque, plazo);
}
