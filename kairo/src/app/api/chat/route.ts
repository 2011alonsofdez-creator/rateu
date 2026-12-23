import { clienteServidor } from "@/lib/supabase/server";
import { miPerfil } from "@/lib/supabase/mi-perfil";
import {
  CREDITOS,
  ESFUERZO,
  HISTORIAL_MAX,
  MAX_SALIDA,
  NIVELES_POR_PLAN,
  RAZONAMIENTO,
  TEMPERATURA,
  cadenaDe,
  nombreModelo,
} from "@/lib/ia/config";
import { nivelesDe } from "@/lib/planes";
import {
  aceptaArchivos,
  arrancar,
  puedeBuscar,
  type Arranque,
  type Trozo,
  partir,
  proveedorActivo,
} from "@/lib/ia/proveedores";
import { marcaDeArchivos, revisarAdjuntos } from "@/lib/ia/adjuntos";
import { decidirBusqueda } from "@/lib/ia/decidir-busqueda";
import { esReplica } from "@/lib/ia/replica";
import { esSeguimiento } from "@/lib/ia/buscar";
import { NECESITA_UBICACION, datosDeMapa, pideMapa } from "@/lib/ia/mapas";
import { enlacesDe, leerEnlaces } from "@/lib/ia/enlaces";
import { bloqueSiglas, conSiglasParaBuscar } from "@/lib/ia/siglas";
import { veredicto } from "@/lib/ia/ahora";
import { hayQueBuscar, modoValido } from "@/lib/buscar-modo";
import { detectarRecuerdo, RECUERDOS_EN_PROMPT, mismoRecuerdo } from "@/lib/memoria";
import { elegirNivel, loQueCabe } from "@/lib/ia/nivel";
import { buscarHechos, type Diario } from "@/lib/ia/buscar";
import { correrMega } from "@/lib/ia/mega";
import { tamanoFusion } from "@/lib/ia/fusion";
import { clasificarError, segundosDeEspera } from "@/lib/ia/errores";
import { apartar, disponible } from "@/lib/ia/cuarentena";
import { construirPrompt } from "@/lib/ia/prompt";
import { tituloDesde } from "@/lib/conversaciones";
import { tituloChat } from "@/lib/titulo-chat";
import { tituloConIA } from "@/lib/ia/titulo-ia";
import { agendaPara, PIDE_AGENDA } from "@/lib/google/calendar";
import { calendarioConectado, leerEvento, pideApuntar } from "@/lib/google/evento";
import { datosAlDia, tipoAlDia } from "@/lib/ia/al-dia";
import { recortar } from "@/lib/texto";
import { faltaColumna } from "@/lib/supabase/compat";
import type { Level } from "@/lib/mock";
import type { ModoEdad, PlanId } from "@/lib/planes";
import type { Fuente, Mente } from "@/lib/tipos";
import { cuentaDirecta } from "@/lib/ia/cuentas";
import { conEspecialistas, encargoDe, pensarPara, salidaMinima } from "@/lib/ia/especialistas";
import { asomarse, pareceElPrompt } from "@/lib/ia/eco";
import { cabePeticion } from "@/lib/limite";

export const runtime = "nodejs";

/** Espera a que el modelo empiece, pero no más de `ms`. */
function conPlazo<T>(promesa: Promise<T>, ms: number, quien: string): Promise<T> {
  return new Promise<T>((ok, mal) => {
    let tarde = false;
    const reloj = setTimeout(() => {
      tarde = true;
      mal(new Error(`${quien} no ha empezado a contestar en ${Math.round(ms / 1000)} s`));
    }, ms);
    /* Si llega tarde, ya se ha pasado al siguiente modelo: se cierra su
       respuesta para que no siga escribiendo (y gastando cuota) sola. */
    promesa.then((v) => {
      if (!tarde) return;
      const resto = (v as { resto?: AsyncGenerator<unknown> } | null)?.resto;
      resto?.return?.(undefined)?.catch?.(() => {});
    }, () => {});
    promesa.then(
      (v) => {
        clearTimeout(reloj);
        ok(v);
      },
      (e) => {
        clearTimeout(reloj);
        mal(e);
      },
    );
  });
}
/* (18-12) De 60 a 120 s: con búsqueda, datos y una respuesta larga con
   tablas, a veces no llegaba y la respuesta no se guardaba. */
export const maxDuration = 120;

/* Por defecto Vercel ejecuta esto en Estados Unidos, mientras que tu base
   de datos está en Irlanda y tú en España. Cada mensaje cruzaba el
   Atlántico dos veces antes de llegar siquiera al modelo. Fijándolo en
   Fráncfort, todo el viaje se queda en Europa. Es el mayor recorte de
   espera de todo el proyecto, y es una línea. */
export const preferredRegion = "fra1";

/* El cerebro de Kairo.
 *
 * Todo pasa por aquí, en el servidor, y por un motivo: la clave de la API
 * no puede acercarse al navegador ni de lejos. Si se filtra, cualquiera
 * gasta tu cuota en una noche.
 *
 * Orden de comprobaciones, y ninguna es opcional:
 *   sesión → perfil → plan → créditos → límite de peticiones → modelo
 *
 * Los créditos se cobran cuando llega el primer trozo de respuesta, no
 * antes: así, si el modelo falla o el filtro de seguridad corta, al usuario
 * no se le cobra nada.
 */

const NIVELES: Level[] = ["fast", "normal", "forja", "mega"];

/* Solo se acepta algo con forma de identificador. Filtrar aquí evita
   mandarle a la base de datos cualquier cosa que llegue en el cuerpo. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Entrada = { rol: "user" | "kairo"; texto: string; adjuntos?: unknown };

// ---------------------------------------------------------------
// Límite de peticiones. Vive en memoria, así que en un servidor sin
// estado como Vercel solo protege dentro de cada instancia. Es una
// primera barrera contra el abuso tonto, no contra un ataque serio;
// para eso hace falta llevarlo a la base de datos.
// ---------------------------------------------------------------
const ventanas = new Map<string, number[]>();

function permitePeticion(id: string, max = 20, ventanaMs = 60_000) {
  const ahora = Date.now();
  const previas = (ventanas.get(id) ?? []).filter((t) => ahora - t < ventanaMs);
  if (previas.length >= max) return false;
  previas.push(ahora);
  ventanas.set(id, previas);
  if (ventanas.size > 5000) ventanas.clear(); // no crecer sin fin
  return true;
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));

/* La cuarentena de modelos (disponible, apartar) vive en lib/ia/cuarentena.ts:
   la comparte con la búsqueda, que gasta la misma cuota. */

/* ¿Está puesta la migración 0007, la que añade las columnas de las
   fuentes? Se averigua a la primera y no se vuelve a preguntar. Sin
   esto, una web con la migración pendiente dejaría de guardar las
   respuestas enteras, y perder la conversación por no poder guardar de
   dónde salió un dato sería un pésimo canje. */
let columnasDeFuentes = true;

/* La conversación abierta, más el identificador que la base de datos le
   dio a la pregunta. Ese identificador es lo que luego permite EDITAR la
   pregunta: para rehacer la conversación desde ese punto hay que saber
   cuál es ese punto, y el navegador solo lo sabe si se lo decimos. */
type Guardado = {
  id: string;
  titulo: string;
  nueva: boolean;
  mensajeUsuario: string | null;
};

/* Abre la conversación (o continúa la que ya había) y guarda de
   inmediato lo que acaba de escribir el usuario.
   Se guarda ANTES de llamar al modelo a propósito: si el modelo falla o
   se cae la conexión, tu pregunta no se pierde. */
async function abrirConversacion(
  supabase: Awaited<ReturnType<typeof clienteServidor>>,
  perfilId: string,
  pedida: string | null,
  menteId: string | null,
  textoUsuario: string,
  /* En un reintento la pregunta ya está guardada del intento que falló.
     Volver a guardarla la dejaría dos veces en el historial. */
  guardarPregunta: boolean,
): Promise<Guardado | null> {
  if (!supabase) return null;

  const guardarMensaje = async (conversacionId: string): Promise<string | null> => {
    if (!guardarPregunta) return null;

    const { data, error } = await supabase
      .from("mensajes")
      .insert({
        conversacion_id: conversacionId,
        rol: "user",
        contenido: textoUsuario,
      })
      .select("id")
      .maybeSingle<{ id: string }>();

    if (error) console.error("[kairo] no se guardó la pregunta:", error.message);
    return data?.id ?? null;
  };

  if (pedida) {
    // Si no es tuya, RLS devuelve vacío y se abre una nueva.
    const { data } = await supabase
      .from("conversaciones")
      .select("id, titulo")
      .eq("id", pedida)
      .maybeSingle<{ id: string; titulo: string }>();

    if (data) {
      return {
        id: data.id,
        titulo: data.titulo,
        nueva: false,
        mensajeUsuario: await guardarMensaje(data.id),
      };
    }
  }

  // El título, resumido con reglas (sin IA): "q es el token d fornite" → "Token de Fortnite".
  const titulo = recortar(tituloChat(textoUsuario), 60) || tituloDesde(textoUsuario);
  const { data, error } = await supabase
    .from("conversaciones")
    .insert({ perfil_id: perfilId, titulo, mente_id: menteId })
    .select("id, titulo")
    .maybeSingle<{ id: string; titulo: string }>();

  if (error || !data) {
    console.error("[kairo] no se pudo abrir la conversación:", error?.message);
    return null;
  }

  return {
    id: data.id,
    titulo: data.titulo,
    nueva: true,
    mensajeUsuario: await guardarMensaje(data.id),
  };
}

const fallo = (estado: number, motivo: string) =>
  new Response(JSON.stringify({ error: motivo }), {
    status: estado,
    headers: { "content-type": "application/json" },
  });

/* Cuánto tiempo se da a una respuesta, de reloj, contando desde que
   entra la petición. Vercel corta la función al minuto y cuando corta no
   se guarda nada: ni la respuesta a medias, ni el crédito bien contado.
   Terminando por nuestra cuenta ocho segundos antes, lo escrito hasta
   ahí queda guardado y el usuario sabe por qué se ha parado. */
const PLAZO_RESPUESTA = 52_000;

export async function POST(req: Request) {
  const entro = Date.now();
  const supabase = await clienteServidor();
  if (!supabase) return fallo(503, "demo");

  const cuerpo = await req.json().catch(() => null);

  /* "auto" no es un nivel: es dejar que lo elija Kairo. Se resuelve más
     abajo, cuando ya se sabe el plan y el saldo, porque el navegador no
     tiene por qué saber ninguna de las dos cosas y desde luego no puede
     decidir con ellas. */
  const enAutomatico = cuerpo?.nivel === "auto";
  const pedido: Level = NIVELES.includes(cuerpo?.nivel) ? cuerpo.nivel : "fast";
  /* LO QUE MANDA EL NAVEGADOR NO SE CREE A CIEGAS (6-12).
     Solo dos papeles posibles, solo texto, un máximo de mensajes y de
     tamaño, y el último tiene que ser de la persona. Un cliente escrito
     a mano podía mandar papeles inventados ("system"), objetos en vez de
     texto o miles de mensajes. */
  const crudas: unknown[] = Array.isArray(cuerpo?.mensajes) ? cuerpo.mensajes.slice(-80) : [];
  const entradas: Entrada[] = crudas
    .filter(
      (m): m is Entrada =>
        Boolean(m) &&
        typeof m === "object" &&
        ((m as Entrada).rol === "user" || (m as Entrada).rol === "kairo") &&
        typeof (m as Entrada).texto === "string",
    )
    .map((m) => ({ rol: m.rol, texto: m.texto.slice(0, 60000), adjuntos: m.adjuntos }));
  if (entradas.length && entradas[entradas.length - 1].rol !== "user") entradas.length = 0;

  /* De la Mente el navegador manda el identificador y nada más. Las
     instrucciones se leen siempre de la base de datos, nunca del cuerpo
     de la petición: si vinieran de fuera, cualquiera podría inyectar el
     texto que quisiera en el system prompt sin pasar por su cuenta. */
  const menteId: string | null =
    typeof cuerpo?.menteId === "string" && UUID.test(cuerpo.menteId) ? cuerpo.menteId : null;

  /* La conversación en la que estamos. Si no viene, o viene una que no
     es tuya, se abre una nueva: RLS no devuelve la fila y aquí no hay
     forma de escribir en la conversación de otro. */
  const conversacionPedida: string | null =
    typeof cuerpo?.conversacionId === "string" && UUID.test(cuerpo.conversacionId)
      ? cuerpo.conversacionId
      : null;

  /* Reintento de una respuesta que falló. La pregunta ya está guardada,
     así que no se vuelve a guardar. Solo cuenta si además viene la
     conversación: sin ella no hay nada que reintentar. */
  const reintento = cuerpo?.reintento === true && conversacionPedida !== null;

  /* Si busca en internet: automático, siempre o nunca. Lo elige quien
     pregunta desde el cuadro de escribir, y lo que llegue aquí que no
     sea uno de los tres vuelve al automático. */
  const modoBusqueda = modoValido(cuerpo?.buscar);

  /* En qué huso vive quien pregunta. Lo manda el navegador porque es el
     único que lo sabe: el servidor está en Fráncfort y no tiene ni idea
     de si son las nueve de la mañana para ti. Se valida antes de usarlo. */
  const zonaHoraria: string | undefined =
    typeof cuerpo?.zona === "string" ? cuerpo.zona : undefined;

  /* Una sola consulta en vez de dos. Antes se pedía el usuario y después
     su perfil; ahora se pide el perfil directamente, y sale a la vez que
     la Mente y la memoria, así que usarlas no cuesta ni un milisegundo
     de espera de más.

     Lo que SÍ cambió: esto era un `.limit(1)` confiando en que la
     seguridad a nivel de fila devolvería solo el tuyo. Devuelve el tuyo
     y el de los hijos que tengas a cargo —para eso está la política—,
     así que con un hijo había dos filas y la que saliera primero no la
     decidía nadie. `miPerfil` pide la tuya por su nombre. */
  const consultaPerfil = miPerfil<{
    id: string;
    auth_id: string;
    nombre: string | null;
    plan: PlanId;
    creditos: number;
    creditos_extra: number;
    modo_edad: ModoEdad | null;
    tono: string | null;
  }>(supabase, "id, auth_id, nombre, plan, creditos, creditos_extra, modo_edad, tono");

  // Aquí tampoco hace falta filtrar por dueño: RLS solo deja ver las tuyas,
  // así que pedir una Mente ajena por su id devuelve simplemente nada.
  const consultaMente = menteId
    ? supabase
        .from("mentes")
        .select("id, nombre, emoji, descripcion, instrucciones, tono")
        .eq("id", menteId)
        .maybeSingle<Mente>()
    : null;

  /* La memoria sale en el mismo viaje que el perfil. Es lo que hace que
     acordarse de ti no cueste ni un milisegundo de espera: si fuera una
     consulta aparte, cada respuesta empezaría más tarde por saber quién
     eres, y eso se nota más que lo que aporta. */
  const consultaMemoria = supabase
    .from("recuerdos")
    .select("texto")
    .order("creado_el", { ascending: false })
    .limit(RECUERDOS_EN_PROMPT);

  /* EL HISTORIAL SALE DE LA BASE DE DATOS, NO DEL NAVEGADOR (6-12).
     Si la conversación ya existe, lo que se dijo antes se lee de lo
     guardado (y RLS solo deja leer lo tuyo). Así nadie puede inventarse
     respuestas antiguas "de Kairo" para engañarle en la siguiente: del
     navegador solo se coge la pregunta nueva. */
  const consultaHistorial = conversacionPedida
    ? supabase
        .from("mensajes")
        .select("rol, contenido")
        .eq("conversacion_id", conversacionPedida)
        .order("creado_el", { ascending: false })
        .limit(HISTORIAL_MAX + 2)
    : null;

  const [resPerfil, resMente, resMemoria, resHistorial] = await Promise.all([
    consultaPerfil,
    consultaMente,
    consultaMemoria,
    consultaHistorial,
  ]);
  const perfil = resPerfil.perfil;
  const mente = resMente?.data ?? null;

  /* Sin la migración 0012 esta tabla no existe, y eso NO puede tirar el
     chat: se contesta sin memoria, como se contestaba antes. */
  const recuerdos = ((resMemoria.data ?? []) as { texto: string }[]).map((r) => r.texto);

  if (!perfil) return fallo(401, "sin_sesion");
  if (!entradas.length) return fallo(400, "sin_mensaje");

  /* "RECUERDA QUE...".
   *
   * La única puerta de entrada a la memoria, y es estrecha a propósito:
   * aquí solo entra lo que has pedido que entre. Un Kairo que va
   * apuntando solo lo que él cree importante acaba teniendo una ficha
   * tuya que tú no escribiste, no viste venir y se equivoca en silencio.
   *
   * Se guarda ANTES de contestar y se mete en la lista de este mismo
   * mensaje: si no, al decirle "recuerda que me llamo Alonso" te
   * contestaría sin saber todavía cómo te llamas, que es exactamente lo
   * que no puede pasar la primera vez que alguien prueba esto. */
  const loQueMePides = detectarRecuerdo(entradas[entradas.length - 1]?.texto ?? "");
  let recordadoAhora: string | null = null;

  if (loQueMePides && !recuerdos.some((r) => mismoRecuerdo(r, loQueMePides))) {
    const { error: falloMemoria } = await supabase
      .from("recuerdos")
      .insert({ perfil_id: perfil.id, texto: loQueMePides, origen: "chat" });

    /* Si no se puede guardar —falta la migración, o has llegado al tope
       de 200— se contesta igual y no se dice nada por aquí: el aviso
       está en la pantalla de la memoria, y reventar una respuesta por
       una nota que no cupo sería desproporcionado. */
    if (!falloMemoria) {
      recuerdos.unshift(loQueMePides);
      recordadoAhora = loQueMePides;
    }
  }

  const permitidos = nivelesDe(perfil.plan, perfil.creditos_extra ?? 0);
  const saldo = perfil.creditos + perfil.creditos_extra;

  /* En automático se mira la pregunta, y luego se recorta a lo que el
     plan permite y el saldo paga. Nunca elige MEGA: 240 créditos se
     piden a mano.
     Se calcula aquí y no en el navegador porque el plan y los créditos
     viven en la base de datos; fiarse de lo que diga el cliente sería
     regalarle el nivel caro a quien edite la petición. */
  const eleccion = enAutomatico
    ? elegirNivel(entradas[entradas.length - 1]?.texto ?? "", {
        conArchivos: Array.isArray(entradas[entradas.length - 1]?.adjuntos)
          ? (entradas[entradas.length - 1]!.adjuntos as unknown[]).length > 0
          : false,
        mensajes: entradas.length,
      })
    : null;

  const nivel: Level = enAutomatico
    ? loQueCabe(eleccion!.nivel, permitidos, saldo, CREDITOS)
    : pedido;

  // El plan manda. Y se lee de la base de datos, nunca de lo que diga
  // el navegador, que es justo lo que un usuario listo intentaría cambiar.
  if (!permitidos.includes(nivel)) {
    return fallo(403, "nivel_no_permitido");
  }

  const coste = CREDITOS[nivel];
  if (saldo < coste) {
    return fallo(402, "sin_creditos");
  }

  if (!permitePeticion(perfil.auth_id)) return fallo(429, "demasiadas_peticiones");
  // (23-12) Y el compartido entre servidores: 20 por minuto y 300 por hora.
  const [porMinuto, porHora] = await Promise.all([
    cabePeticion("chat-min", perfil.auth_id, 20, 60),
    cabePeticion("chat-hora", perfil.auth_id, 300, 3600),
  ]);
  if (!porMinuto || !porHora) return fallo(429, "demasiadas_peticiones");

  /* La cadena ya viene filtrada: fuera los proveedores sin clave, y en
     modo niño solo los que llevan filtro de contenido. Si queda vacía es
     que no hay ningún cerebro al que preguntar, y eso se dice, no se
     disimula respondiendo con otro. */
  /* Los archivos solo se aceptan en la ÚLTIMA pregunta, que es la que
     se está contestando. Si vinieran en todas, cada mensaje arrastraría
     los archivos de toda la conversación y la petición crecería hasta
     no caber. Y, de paso, un cliente escrito a mano no puede colar
     cuatro megas en cada línea del historial. */
  const archivos = revisarAdjuntos(entradas[entradas.length - 1]?.adjuntos);

  /* LOS RÁPIDOS DELANTE. Hay menos de un minuto por respuesta, y un
     modelo enorme (Nemotron Ultra, 550B) no suele llegar aunque sea muy
     listo: con Gemini sin cuota, el chat se quedaba esperándolo. Así
     que los gigantes van al final de la cadena, en el chat y en Code. */
  const pesado = (id: string) => /ultra|[-_/]\d{3,}b(?:[-_:]|$)/i.test(id);
  const cadenaBase = cadenaDe(nivel, perfil.modo_edad);
  const todaLaCadena = [...cadenaBase.filter((m) => !pesado(m)), ...cadenaBase.filter(pesado)];

  /* Con una imagen o un PDF delante, los modelos que solo leen texto no
     valen: no es que contesten peor, es que devuelven un error raro. Se
     quedan fuera mientras haya archivos. */
  /* EL ESPECIALISTA DEL ENCARGO (ver especialistas.ts): para un resumen
     de un libro por capítulos, el modelo que más sabe de libros va el
     primero. Con archivos no (el especialista puede no leerlos) ni en
     modo niño (ahí solo valen los que llevan filtro de contenido). */
  const encargo = archivos.adjuntos.length ? null : encargoDe(String(entradas[entradas.length - 1]?.texto ?? ""));
  const conEspecialista =
    perfil.modo_edad === "nino" || perfil.modo_edad === null
      ? todaLaCadena
      : conEspecialistas(todaLaCadena, encargo, (id) => proveedorActivo(partir(id).proveedor));
  const cadena = archivos.adjuntos.length
    ? todaLaCadena.filter(aceptaArchivos)
    : conEspecialista;

  if (!todaLaCadena.length) return fallo(503, "sin_clave");
  if (!cadena.length) return fallo(503, "sin_modelo_archivos");

  /* Los que no son imagen ni PDF se han convertido en texto y se pegan
     a la pregunta. El recorte va antes: lo que escribe la persona no
     compite por sitio con lo que trae el archivo. */
  const guardadas =
    resHistorial && !resHistorial.error && Array.isArray(resHistorial.data)
      ? (resHistorial.data as { rol: string; contenido: string | null }[])
          .reverse()
          .filter((m) => (m.rol === "user" || m.rol === "kairo") && typeof m.contenido === "string")
          .map((m) => ({ rol: m.rol as "user" | "kairo", texto: m.contenido as string }))
      : null;
  const pregunta = entradas[entradas.length - 1];
  // En un reintento, o si ya se guardó, la pregunta nueva estaría dos veces.
  if (guardadas?.length) {
    const ultimaGuardada = guardadas[guardadas.length - 1];
    if (ultimaGuardada.rol === "user" && ultimaGuardada.texto.trim() === pregunta.texto.trim()) guardadas.pop();
  }
  /* Sin conversación todavía, no hay nada antes: solo la pregunta. Si la
     lectura falla (base de datos caída), se usa lo del navegador antes
     que contestar sin contexto. */
  const fiables: Entrada[] = !conversacionPedida ? [pregunta] : guardadas ? [...guardadas, pregunta] : entradas;

  const historial = fiables.slice(-HISTORIAL_MAX).map((m, i, lista) => ({
    rol: m.rol,
    texto:
      i === lista.length - 1 ? recortar(m.texto, 12000) + archivos.texto : recortar(m.texto, 12000),
    ...(i === lista.length - 1 && archivos.adjuntos.length
      ? { adjuntos: archivos.adjuntos }
      : {}),
  }));

  const codificador = new TextEncoder();
  const stream = new ReadableStream({
    async start(controlador) {
      /* Si has cerrado la pestaña, el canal ya no acepta nada: se deja
         de mandar en silencio en vez de lanzar un error dentro del
         propio manejo de errores. */
      let cerrado = false;
      const enviar = (dato: unknown) => {
        if (cerrado) return;
        try {
          controlador.enqueue(codificador.encode(`${JSON.stringify(dato)}\n`));
        } catch {
          cerrado = true;
        }
      };

      // Lo primero, decirle al cliente qué modelo está trabajando:
      // es lo que pinta la etiqueta bajo "Pensando…".
      enviar({
        t: "meta",
        modelo: nombreModelo(cadena[0]),
        nivel,
        // Solo cuando lo ha elegido él: así la etiqueta puede decirlo.
        ...(eleccion ? { auto: true, motivo: eleccion.motivo } : {}),
      });

      /* Y que se vea que se ha guardado. Una memoria en la que no sabes
         si algo entró no sirve de nada: la única forma de comprobarlo
         sería preguntárselo mañana. */
      if (recordadoAhora) enviar({ t: "recordado", v: recordadoAhora });

      let cobrado = false;
      let algoEscrito = false;

      /* Lo que va respondiendo se acumula para guardarlo entero al final.
         Al final y no trozo a trozo: serían cien escrituras por mensaje. */
      let acumulado = "";
      let usado = "";
      /* Con qué se ha contestado, tal y como se guarda. Normalmente es el
         nombre del modelo; en MEGA son varios y el nombre lo pone él. */
      let etiqueta: string | null = null;
      /* De dónde salió lo que ha dicho. Se guarda con la respuesta para
         que al volver a abrir la conversación sigan estando ahí. */
      let fuentes: Fuente[] = [];
      let busquedas: string[] = [];
      /* Cuántos resultados miró la búsqueda en total: más que las fuentes
         que se enseñan, que son solo las que hablan de lo preguntado. */
      let consultadas = 0;
      let conversacion: Guardado | null = null;
      let avisado = false;

      /* GUARDAR MIENTRAS ESCRIBE (18-12). Antes la respuesta se guardaba
         solo al final, y si la función se cortaba (Vercel la para al
         llegar al tiempo máximo con búsqueda + respuesta larga), al volver
         a abrir el chat salía tu pregunta y NO la respuesta. Ahora la fila
         se crea con la primera palabra y se pone al día cada pocos
         segundos; al final se completa con el modelo y las fuentes. */
      let idRespuesta: string | null = null;
      let ultimoParcial = 0;
      let colaParcial: Promise<void> = Promise.resolve();
      const guardarParcial = () => {
        if (idRespuesta && Date.now() - ultimoParcial < 4000) return;
        if (!idRespuesta && ultimoParcial) return; // la primera ya va de camino
        ultimoParcial = Date.now();
        colaParcial = colaParcial
          .then(async () => {
            const conv = conversacion ?? (await abriendo.catch(() => null));
            if (!conv || !acumulado.trim()) return;
            if (!idRespuesta) {
              let { data, error } = await supabase
                .from("mensajes")
                .insert({ conversacion_id: conv.id, rol: "kairo", contenido: acumulado, nivel })
                .select("id")
                .maybeSingle<{ id: string }>();
              if (error && /nivel/i.test(error.message)) {
                ({ data, error } = await supabase
                  .from("mensajes")
                  .insert({ conversacion_id: conv.id, rol: "kairo", contenido: acumulado, nivel: null })
                  .select("id")
                  .maybeSingle<{ id: string }>());
              }
              idRespuesta = data?.id ?? null;
            } else {
              await supabase.from("mensajes").update({ contenido: acumulado }).eq("id", idRespuesta);
            }
          })
          .catch(() => {});
      };

      /* Cobrar y escribir. Lo usan las dos vías —la de un modelo y la del
         Mega-Prompt— porque el momento de cobrar es delicado y no debe
         estar escrito dos veces: ni antes de la primera palabra (el
         modelo podría fallar) ni al final (podrías cerrar la pestaña).
         Devuelve false si no hay saldo, y entonces se para todo. */
      const escribir = async (texto: string) => {
        if (!cobrado) {
          cobrado = true;
          const { data, error } = await supabase.rpc("gastar_creditos", {
            p_cantidad: coste,
            p_motivo: `mensaje ${nivel}`,
          });

          if (error) {
            enviar({ t: "error", v: "sin_creditos" });
            return false;
          }

          const fila = Array.isArray(data) ? data[0] : data;
          enviar({
            t: "creditos",
            creditos: fila?.creditos ?? 0,
            creditosExtra: fila?.creditos_extra ?? 0,
          });
        }

        algoEscrito = true;
        acumulado += texto;
        enviar({ t: "texto", v: texto });
        guardarParcial();
        return true;
      };

      /* Las fuentes nuevas se suman a las que ya hubiera, sin repetir
         direcciones: las de la búsqueda previa no las borran las del
         modelo ni al revés. */
      const anadirFuentes = (nuevas: Fuente[], consultas: string[]) => {
        const vistas = new Set(fuentes.map((f) => f.url));
        fuentes = [...fuentes, ...nuevas.filter((f) => !vistas.has(f.url))];
        busquedas = [...new Set([...busquedas, ...consultas])];
        consultadas = Math.max(consultadas, fuentes.length);
        enviar({ t: "fuentes", v: fuentes, busquedas, consultadas });
      };

      /* El navegador necesita saber en qué conversación está, y lo necesita
         TAMBIÉN cuando el modelo falla: sin el identificador no hay a qué
         reintentar. Por eso se avisa desde dos sitios y solo una vez. */
      const avisarConversacion = () => {
        if (!conversacion || avisado) return;
        avisado = true;
        enviar({
          t: "conversacion",
          id: conversacion.id,
          titulo: conversacion.titulo,
          nueva: conversacion.nueva,
          mensajeUsuario: conversacion.mensajeUsuario,
        });
      };

      /* Se abre la conversación a la vez que se llama al modelo, no antes.
         Así guardar el historial no añade ni un milisegundo de espera:
         mientras la base de datos escribe, el modelo ya está pensando. */
      /* Lo que pide Code no es una conversación: va a su propio historial
         ("Tus apps"). Guardarlo aquí llenaba la lista de chats de
         "Hazme una app web de…" y "Estabas escribiendo un…". */
      /* El título de tres palabras (16-12): se pide a la vez que la
         respuesta, solo en un chat nuevo, y se pone al acabar. */
      const tituloNuevo =
        cuerpo?.para !== "code" && !conversacionPedida
          ? tituloConIA(String(entradas[entradas.length - 1]?.texto ?? "")).catch(() => null)
          : null;
      const abriendo = cuerpo?.para === "code"
        ? Promise.resolve(null)
        : abrirConversacion(
        supabase,
        perfil.id,
        conversacionPedida,
        // Solo la Mente que se ha podido leer como tuya (23-12, migración 0037).
        mente?.id ?? null,
        recortar(entradas[entradas.length - 1]?.texto, 12000) +
          marcaDeArchivos(archivos.nombres),
        !reintento,
      );

      try {
        /* Buscar ANTES de contestar.
         *
         * Si la pregunta va de algo de ahora —un precio, un sitio, algo
         * que ha salido este mes—, se busca primero y la respuesta se
         * escribe con los resultados delante. Dejarle al modelo la
         * decisión de buscar no funciona: cree que se acuerda, y
         * contesta con lo que tenía de hace dos años.
         *
         * Si la búsqueda falla, no pasa nada: se sigue como antes. */
        let hechos: string | undefined;
        /* La búsqueda se intentó y se rompió, que no es lo mismo que no
           haber encontrado nada: lo primero es una avería y lo segundo
           una respuesta. */
        let busquedaFallida = false;

        const ultima = historial[historial.length - 1]?.texto ?? "";

        /* Con un archivo delante NO se busca, diga lo que diga la
           pregunta. Cuando alguien sube una foto o un PDF y pregunta por
           "la información de la tabla" o "los datos de la foto", lo que
           quiere es que mires el archivo, no internet: buscarlo son
           dieciocho segundos de espera y un trozo de cuota gastados en
           algo que no tenía nada que ver, y encima puede acabar con un
           "no he podido comprobarlo" encima de una respuesta que no
           necesitaba comprobar nada. */
        const conArchivos = archivos.adjuntos.length > 0 || archivos.texto.length > 0;

        /* ENLACES PEGADOS EN EL MENSAJE (15-12): se abre la página y su
           texto va con la pregunta, como un archivo (ver enlaces.ts). Con
           un enlace delante no se busca en internet: lo que se pregunta
           es lo que pone ESA página. */
        let conEnlaces = false;
        const enlaces = conArchivos ? [] : enlacesDe(ultima);
        if (enlaces.length) {
          enviar({ t: "paso", v: "web" });
          const web = await leerEnlaces(enlaces).catch(() => null);
          if (web?.bloque) {
            const ultimo = historial[historial.length - 1];
            if (ultimo) ultimo.texto += web.bloque;
            conEnlaces = true;
            if (web.fuentes.length) anadirFuentes(web.fuentes, []);
          }
        }

        /* Y encima de todo eso, lo que haya pedido quien pregunta. El
           detector automático acierta casi siempre, pero el día que
           falla el único que lo sabe es quien ha escrito la pregunta:
           por eso "siempre" manda sobre todo lo demás, archivos
           incluidos, y "nunca" también. */
        // De qué venían hablando, para que "¿y el horario?" se entienda.
        const replica = historial.some((m) => m.rol === "kairo") && esReplica(ultima);
        const contexto = historial
          .slice(-3, -1)
          .map((m) => `${m.rol === "kairo" ? "Kairo" : "Persona"}: ${m.texto.slice(0, 300)}`)
          .join("\n");

        /* ¿Buscar en fuentes o pensarlo? Reglas primero (al instante) y,
           si no está claro, un modelo rápido (máx. 1,5 s). Ni se pregunta
           si Code ha dicho "nunca" o hay archivos delante. */
        /* Si te están corrigiendo ("te equivocas", "eso no existe") y lo
           de antes era de buscar, se vuelve a buscar: decidir quién tiene
           razón se hace con datos, no con memoria. Ver replica.ts. */
        /* TU AGENDA (16-12): con Google Calendar conectado y una pregunta
           de agenda ("¿qué tengo mañana?"), se lee el calendario y va como
           datos. Para eso no se busca en internet. */
        let agendaHechos = "";
        /* APUNTAR (17-12): "apúntame el examen el jueves a las 10". Se saca
           el evento y va al chat como tarjeta con botón: no se escribe en
           tu calendario hasta que tú lo pulsas. */
        const esApuntar = !conArchivos && !conEnlaces && pideApuntar(ultima) && (await calendarioConectado(supabase).catch(() => false));
        if (esApuntar) {
          enviar({ t: "paso", v: "agenda" });
          const ev = await leerEvento(ultima, zonaHoraria).catch(() => null);
          if (ev) {
            enviar({ t: "evento", v: ev });
            agendaHechos =
              `EVENTO PREPARADO PARA SU GOOGLE CALENDAR (todavía NO está apuntado): ${JSON.stringify(ev)}.\n` +
              "Debajo de tu respuesta sale una tarjeta con el evento y un botón «Añadir al calendario». Contesta en 1-2 frases: di qué evento has preparado (título, día de la semana y fecha, hora si la hay) y que lo revise y pulse «Añadir al calendario». NO digas que ya está apuntado ni guardado.";
          } else {
            agendaHechos =
              "Quiere apuntar algo en su Google Calendar pero no queda claro qué día. Pregúntale en una frase el día (y la hora, si la hay) para poder prepararlo. No digas que lo has apuntado.";
          }
        }
        const esAgenda = !esApuntar && !conArchivos && !conEnlaces && PIDE_AGENDA.test(ultima);
        if (esAgenda) {
          enviar({ t: "paso", v: "agenda" });
          const agenda = await agendaPara(supabase, zonaHoraria).catch(() => null);
          // Sin Calendar conectado no se dice nada: la sección está escondida (16-12).
          agendaHechos = agenda?.conectado ? agenda.hechos : "";
        }

        const anteriorPregunta =
          [...historial.slice(0, -1)].reverse().find((m) => m.rol === "user")?.texto ?? "";
        const pinta =
          modoBusqueda === "nunca" || conArchivos || conEnlaces || Boolean(agendaHechos)
            ? false
            : (replica && Boolean(anteriorPregunta) && veredicto(anteriorPregunta) !== "no") ||
              /* "¿solo o con vox?", "¿y cuántos escaños?": seguir hablando
                 de algo que había que buscar es seguir necesitando datos.
                 Sin esto, la pregunta corta no buscaba y el modelo se
                 inventaba la cifra (1-12, elecciones del 29N). */
              (Boolean(anteriorPregunta) && esSeguimiento(ultima) && veredicto(ultima) !== "no" &&
                veredicto(anteriorPregunta) === "si") ||
              (await decidirBusqueda(ultima, contexto));

        /* EL CONECTOR DE MAPAS (12-12): si la pregunta es de un sitio o de
           una ruta, se miran el mapa y la distancia a la vez que se busca
           en internet, y se le da el enlace de Google Maps. */
        /* La ubicación solo llega si la pregunta la necesitaba y diste
           permiso en el navegador. Se usa para esta respuesta y ya: no se
           guarda en ningún sitio ni va al registro. */
        const u = cuerpo?.ubicacion;
        const ubicacion =
          u && typeof u.lat === "number" && typeof u.lon === "number" &&
          Math.abs(u.lat) <= 90 && Math.abs(u.lon) <= 180
            ? { lat: u.lat, lon: u.lon }
            : null;
        /* EL TIEMPO Y EL CAMBIO DE MONEDA (16-12), puestos por defecto como
           el mapa: datos de verdad de Open-Meteo y del Banco Central Europeo. */
        /* (17-12) Y el fútbol (ESPN) y los festivos (Nager.Date). Se espera
           a tener los datos (tarda ~1 s) antes de decidir si se busca en
           internet: si la fuente no contesta, se busca como siempre en vez
           de quedarse sin datos. */
        const tipoDato = !conArchivos && !conEnlaces && modoBusqueda !== "nunca" ? tipoAlDia(ultima) : null;
        if (tipoDato) enviar({ t: "paso", v: tipoDato });
        const datoAlDia = tipoDato ? await datosAlDia(ultima, ubicacion) : null;
        const esAlDia = Boolean(datoAlDia);
        const alDia = datoAlDia ? Promise.resolve(datoAlDia) : null;

        const mapa = conArchivos || conEnlaces || esAlDia || modoBusqueda === "nunca" ? null : datosDeMapa(ultima, 6000, ubicacion).catch(() => null);
        // "Mirando el mapa…" mientras se sitúa, como hace Gemini.
        const esDeMapa = Boolean(mapa && (pideMapa(ultima, Boolean(ubicacion)) || NECESITA_UBICACION.test(ultima)));
        if (esDeMapa) enviar({ t: "paso", v: "mapa" });

        /* Si es de mapa, la respuesta sale del mapa, no de internet (13-12):
           buscando "gimnasios cerca de mí" en la web salían directorios
           de relleno (cercademi24h.com…) y precios genéricos. Solo se busca
           en la web si lo has pedido con "buscar: siempre". */
        if (hayQueBuscar(modoBusqueda, (esDeMapa || esAlDia) && modoBusqueda !== "siempre" ? false : pinta, conArchivos)) {
          enviar({ t: "buscando" });

          /* El diario no es para depurar: es para poder DECIR por qué no
             se ha buscado. Sin él, "no he podido comprobarlo" y "no hay
             nada" se leen igual en pantalla. */
          const diario: Diario = { modelos: [], intentos: [] };
          const hallazgo = await buscarHechos(
            // (16-12) Con las siglas explicadas: "fps" → fotogramas por segundo.
            conSiglasParaBuscar(ultima),
            contexto,
            perfil.modo_edad,
            diario,
          ).catch(() => null);

          /* `busco` es la condición, no que haya devuelto algo.
 
             `buscarHechos` devuelve un objeto también cuando NINGÚN
             modelo llegó a tocar el buscador y contestó de memoria: eso
             viene con `busco: false` y hechos vacíos. Mirar solo si hay
             objeto trata ese caso como "busqué y no había nada", que es
             mentira, y mete en el prompt "acabas de buscar esto y no has
             encontrado nada sólido" cuando no se ha buscado. brief.ts ya
             lo hacía bien (`if (!hallazgo || !hallazgo.busco)`); esto
             no. */
          if (hallazgo?.busco) {
            hechos = hallazgo.hechos;
            fuentes = hallazgo.fuentes;
            busquedas = hallazgo.busquedas;
            consultadas = Math.max(hallazgo.consultadas ?? 0, fuentes.length);
            if (fuentes.length || busquedas.length) {
              enviar({ t: "fuentes", v: fuentes, busquedas, consultadas });
            }
          } else {
            /* La búsqueda no ha salido: se ha caído, se ha acabado el
               tiempo o no había con qué buscar. Lo que NO se puede hacer
               es callarlo y seguir, que es lo que se hacía: se dejaba
               `hechos` sin poner, el prompt no llevaba ningún bloque, y
               el modelo contestaba tan tranquilo con lo que recordaba de
               hace dos años. Con el mismo aplomo que si lo hubiera
               mirado.
 
               La cadena vacía no es lo mismo que no poner nada: significa
               "he mirado y no he encontrado", y el prompt entonces le
               obliga a decirlo y a avisar de que lo suyo puede estar
               desfasado. Un "no lo he podido comprobar" es una respuesta;
               un dato viejo dicho con seguridad, no. */
            hechos = "";
            busquedaFallida = true;

            /* Y se dice en pantalla, no solo en el prompt. Una respuesta
               sacada de memoria y una comprobada hace un segundo se leen
               igual de seguras; si no se avisa, la única forma de
               enterarse es pillarle un dato viejo. */
            const porCuota = diario.intentos.some((i) => /CUOTA AGOTADA/.test(i.resultado));
            enviar({ t: "sin_busqueda", motivo: porCuota ? "cuota" : "otro" });
          }
        }

        if (agendaHechos) hechos = [hechos, agendaHechos].filter(Boolean).join("\n\n");

        const deAlDia = alDia ? await alDia : null;
        if (deAlDia) {
          hechos = [hechos, deAlDia.hechos].filter(Boolean).join("\n\n");
          busquedaFallida = false;
          if (deAlDia.fuentes.length) anadirFuentes(deAlDia.fuentes, []);
        }

        const deMapa = mapa ? await mapa : null;
        if (deMapa) {
          hechos = [hechos, deMapa.hechos].filter(Boolean).join("\n\n");
          busquedaFallida = false;
          const conLugares: Fuente[] =
            deMapa.lugares?.length || deMapa.centro || deMapa.embed
              ? [{ titulo: "Mapa", url: "", dominio: "maps.google.com", tipo: "mapa", lugares: deMapa.lugares ?? [], centro: deMapa.centro, google: deMapa.google, embed: deMapa.embed }]
              : [];
          anadirFuentes([...deMapa.fuentes, ...conLugares], []);
        }

        /* El prompt se arma por candidato y no una vez para todos: no
           todos los modelos de la cadena pueden buscar en internet, y
           decirle a uno que no puede que tiene buscador es pedirle que
           se invente lo que no ha consultado. */
        const siglas = bloqueSiglas(String(pregunta?.texto ?? ""));
        const promptPara = (candidato: string) =>
          construirPrompt({
            modoEdad: perfil.modo_edad,
            tono: perfil.tono ?? "cercano",
            nombre: perfil.nombre || undefined,
            nivel,
            mente,
            conBusqueda: puedeBuscar(candidato),
            conArchivos: archivos.adjuntos.length > 0 || archivos.texto.length > 0 || conEnlaces,
            zonaHoraria,
            hechos,
            busquedaFallida,
            recuerdos,
            replica,
          }) + siglas;

        /* El Mega-Prompt: varios cerebros a la vez.
         *
         * Aquí no hay cadena de suplentes porque no hace falta: si uno de
         * los tres falla, quedan los otros dos y la respuesta sale igual
         * —incluida la de combinarlas, que la escribe alguno de los que sí
         * contestaron—. Solo si no contesta NINGUNO se lanza el fallo, y
         * entonces lo recoge el catch de abajo como cualquier otro. */
        /* La fusión por modos (ver fusion.ts): Normal y Forja también
           pueden juntar a 2 o 3 modelos. Apagada hasta que se encienda
           en Vercel; MEGA va siempre. */
        const fusion = nivel === "mega" ? 3 : tamanoFusion(nivel, perfil.plan);
        if (fusion >= 2) {
          conversacion = await abriendo;
          avisarConversacion();

          /* Los que acaban de fallar se quedan fuera si con los demás
             hay bastante. La cuarentena aquí es una pista, no una
             condena: si apartándolos queda un solo modelo, se pregunta
             a todos y que decida la realidad. */
          const enJuegoMega = cadena.filter(disponible);

          for await (const paso of correrMega({
            cadena: enJuegoMega.length >= 2 ? enJuegoMega : cadena,
            prompt: promptPara,
            mensajes: historial,
            modoEdad: perfil.modo_edad,
            /* Lo que tarde en llegar más allá de esto se queda fuera: la
               función tiene un minuto para contestar y la respuesta final
               todavía tiene que escribirse. */
            msParaCandidatos: 22_000,
            /* Lo que quede del minuto, descontando lo que ya se haya
               ido en buscar en internet antes de contestar. */
            msTotales: Math.max(10_000, PLAZO_RESPUESTA - (Date.now() - entro)),
            maxSalida: Math.min(MAX_SALIDA[nivel], 16000),
            /* Los fallos no paran el Mega-Prompt, pero sí se apuntan: un
               modelo sin cuota tiene que quedarse fuera del equipo en el
               mensaje siguiente en vez de llevarse un sitio otra vez. */
            alFallar: apartar,
            tamano: fusion,
            profundo: nivel !== "normal",
          })) {
            if (paso.t === "equipo") {
              etiqueta = `${nivel === "mega" ? "Mega" : "Fusión"} · ${paso.modelos.join(" + ")}`;
              enviar({
                t: "meta",
                modelo: etiqueta,
                nivel,
                // Si el nivel lo eligió Kairo, que la etiqueta lo siga
                // diciendo: este aviso sustituye al primero.
                ...(eleccion ? { auto: true, motivo: eleccion.motivo } : {}),
              });
            } else if (paso.t === "paso") {
              enviar({ t: "paso", v: paso.v });
            } else if (paso.t === "fuentes") {
              anadirFuentes(paso.fuentes, paso.busquedas);
            } else if (paso.t === "sin_tiempo") {
              /* Se ha cortado por tiempo. Lo escrito hasta aquí es bueno
                 y se guarda igual; lo que no se puede es callarlo y
                 dejar una respuesta que acaba a media frase sin
                 explicación. */
              enviar({ t: "error", v: "sin_tiempo" });
            } else if (paso.t === "texto") {
              if (!(await escribir(paso.v))) {
                controlador.close();
                return;
              }
            }
          }

          if (!algoEscrito) enviar({ t: "error", v: "bloqueado" });
          enviar({ t: "fin" });
          return;
        }

        /* Cómo se busca un cerebro que conteste.
         *
         * Antes se insistía tres veces con el MISMO modelo antes de probar
         * otro. Con la capa gratuita de Google eso es justo al revés de lo
         * que conviene: cuando un modelo está saturado, el de al lado suele
         * estar libre, porque no comparten la misma cola. Ahora se prueban
         * todos una vez, deprisa, y solo si TODOS han fallado por saturación
         * se espera y se da otra vuelta. Se llega al que funciona en el
         * primer segundo en vez de en el quinto.
         *
         * Todo esto ocurre antes de la primera palabra: una vez empieza a
         * salir texto, reintentar duplicaría la respuesta. */
        /* Una cuenta suelta ("5x5", "15% de 240") se resuelve aquí mismo,
           sin modelo: tardaba 8 segundos en contestar "25". Ver cuentas.ts. */
        const cuenta = !fuentes.length && !archivos.nombres.length ? cuentaDirecta(ultima) : null;
        let arrancadaCuenta: Arranque | undefined;
        if (cuenta) {
          arrancadaCuenta = { primero: { texto: cuenta }, resto: (async function* () {})() };
          usado = "kairo:calculadora";
          etiqueta = "Kairo · calculadora";
        }
        const VUELTAS = cuenta ? [] : [0, 1200, 3000];

        const enJuego = cadena.filter(disponible);
        /* Si están todos en cuarentena se prueban igual: la cuarentena es
           una pista de lo que pasó en la petición anterior, no una condena. */
        const candidatos = enJuego.length ? enJuego : cadena;

        let arranque: Arranque | undefined = arrancadaCuenta;
        let ultimoFallo: unknown;
        const descartados = new Set<string>();

        buscar: for (const espera of VUELTAS) {
          // Un poco de azar para que dos usuarios a la vez no vuelvan justo
          // a la vez y se pisen otra vez en la misma cola.
          if (espera) await esperar(espera + Math.round(Math.random() * 400));

          for (const candidato of candidatos) {
            if (descartados.has(candidato)) continue;

            /* CADA MODELO TIENE UN TIEMPO PARA EMPEZAR (8-12). Un gratis
               puede aceptar la pregunta y quedarse callado; sin plazo se le
               esperaba hasta que el servidor cortaba al minuto, y en tu
               pantalla salía "No he podido conectar". Ahora, si no ha
               dicho nada en 20 s (o en lo que quede de minuto), al
               siguiente. */
            const quedan = PLAZO_RESPUESTA - (Date.now() - entro) - 6000;
            if (quedan < 3000) break buscar;
            try {
              arranque = await conPlazo(arrancar({
                id: candidato,
                sistema: promptPara(candidato),
                mensajes: historial,
                maxSalida: Math.max(MAX_SALIDA[nivel], salidaMinima(encargo)),
                esfuerzo: ESFUERZO[nivel],
                modoEdad: perfil.modo_edad,
                pensar: pensarPara(encargo, partir(candidato).proveedor, RAZONAMIENTO[nivel]),
                /* Con datos buscados delante, o preguntando por algo de
                   hoy, se le pide que se ciña. Lo que se gana no es que
                   acierte más: es que no cambie una cifra o un año cada
                   vez que preguntas lo mismo. */
                temperatura: hechos || busquedaFallida
                  ? TEMPERATURA.conDatos
                  : TEMPERATURA.normal,
              }), Math.min(20000, quedan), candidato);
              /* UNA RESPUESTA VACÍA NO ES UNA RESPUESTA.
 
                 Si el modelo cierra sin soltar un solo trozo —un modelo
                 que piensa y se queda sin sitio, un gratuito que devuelve
                 en blanco—, aquí se daba por bueno y el usuario recibía
                 "He preferido no responder a eso". A una pregunta sobre
                 una huelga. Y era mentira: nadie había decidido nada.
 
                 Como todavía no se ha enseñado ni una letra, probar el
                 siguiente no duplica nada. Así que se trata como lo que
                 es, un fallo, y se sigue con la cadena. */
              if (arranque.primero === undefined) {
                ultimoFallo = new Error(`${candidato} contestó vacío`);
                descartados.add(candidato);
                arranque = undefined;
                continue;
              }
              /* ¿Está contestando o repitiendo sus instrucciones? Se mira
                 el principio antes de enseñar nada (ver eco.ts). */
              const visto = await asomarse(arranque);
              if (pareceElPrompt(visto.texto, ultima)) {
                ultimoFallo = new Error(`${candidato} repitió sus instrucciones`);
                descartados.add(candidato);
                try {
                  await arranque.resto.return?.(undefined);
                } catch {
                  /* ya estaba cerrado */
                }
                arranque = undefined;
                continue;
              }
              arranque = visto.arranque;
              usado = candidato;
              break buscar;
            } catch (e) {
              ultimoFallo = e;
              if (apartar(candidato, e)) descartados.add(candidato);

              /* UNA CLAVE RECHAZADA NO ES COSA DEL MODELO: ES DE TODA LA
                 CASA.
 
                 Si el proveedor dice que la clave no vale, va a decir lo
                 mismo con todos sus modelos. Seguir preguntándoles uno a
                 uno es hacer esperar a alguien delante de una pantalla
                 por tres rechazos idénticos, y después enseñarle el
                 mismo error que ya se sabía al primero.
 
                 Pasó de verdad: con Gemini sin cuota y la clave del
                 respaldo mal puesta, una pregunta tardaba lo que tardan
                 quince intentos imposibles antes de dar el error. */
              if (clasificarError(e) === "clave_invalida") {
                const casa = partir(candidato).proveedor;
                for (const otro of candidatos) {
                  if (partir(otro).proveedor === casa) descartados.add(otro);
                }
              }
            }
          }
        }

        /* Ningún modelo ha podido escribir, pero la búsqueda sí trajo
           resultados. Antes salía "cuota agotada" y el usuario se quedaba
           sin nada, con los titulares ya en la mano. Ahora se le enseñan
           tal cual, con su enlace, y se le dice por qué no hay más. No se
           cobra: no ha trabajado ningún modelo. */
        if (!arranque && fuentes.length) {
          conversacion = await abriendo;
          avisarConversacion();
          etiqueta = "Kairo (sin modelo)";

          const lista = fuentes
            .slice(0, 8)
            .map((f) => `- [${f.titulo}](${f.url})${f.dominio ? ` · ${f.dominio}` : ""}`)
            .join("\n");
          const texto =
            "Ahora mismo todos mis modelos están saturados y no puedo redactarte una respuesta, " +
            "pero sí he encontrado esto, lo más reciente primero:\n\n" +
            `${lista}\n\n` +
            "Vuelve a preguntarme en un rato y te lo resumo.";

          algoEscrito = true;
          acumulado += texto;
          enviar({ t: "texto", v: texto });
          enviar({ t: "fin" });
          return;
        }

        if (!arranque) throw ultimoFallo;
        const respuesta = arranque;

        // Si acabó respondiendo otro, que la etiqueta diga la verdad.
        if (usado !== cadena[0]) {
          enviar({
            t: "meta",
            modelo: etiqueta ?? nombreModelo(usado),
            nivel,
            ...(eleccion ? { auto: true, motivo: eleccion.motivo } : {}),
          });
        }

        // Para entonces la conversación ya está abierta. El navegador
        // necesita su identificador para seguir escribiendo en ella.
        conversacion = await abriendo;
        avisarConversacion();

        /* El primer trozo ya está en la mano (es lo que confirmó que el
           modelo responde). Se vuelve a poner al principio de la cola y
           el resto sale del iterador. */
        const trozos: AsyncIterable<Trozo> = {
          async *[Symbol.asyncIterator]() {
            if (respuesta.primero) yield respuesta.primero;
            while (true) {
              /* Si a mitad de respuesta el modelo se queda 25 s sin decir
                 nada, se da por terminada con lo que haya escrito, en vez
                 de esperar a que el servidor corte y perderlo todo (8-12). */
              let reloj: ReturnType<typeof setTimeout> | undefined;
              const siguiente = await Promise.race([
                respuesta.resto.next(),
                new Promise<"parado">((ok) => {
                  reloj = setTimeout(() => ok("parado"), 25_000);
                }),
              ]).finally(() => clearTimeout(reloj));
              if (siguiente === "parado") {
                respuesta.resto.return?.(undefined)?.catch?.(() => {});
                return;
              }
              if (siguiente.done) return;
              if (siguiente.value) yield siguiente.value as Trozo;
            }
          },
        };

        for await (const trozo of trozos) {
          /* El mismo plazo que en el Mega-Prompt, y por lo mismo: una
             respuesta larga de Forja también puede pasarse del minuto,
             y si la corta Vercel no se guarda ni lo que ya estaba
             escrito. */
          if (Date.now() - entro > PLAZO_RESPUESTA) {
            enviar({ t: "error", v: "sin_tiempo" });
            try {
              await respuesta.resto.return?.(undefined);
            } catch {
              /* ya estaba cerrado */
            }
            break;
          }

          /* Las fuentes no son respuesta: no se cobran, no se acumulan
             en el texto y van por su propio aviso. */
          if ("fuentes" in trozo) {
            anadirFuentes(trozo.fuentes, trozo.busquedas);
            continue;
          }

          const texto = trozo.texto;
          if (!texto) continue;

          if (!(await escribir(texto))) {
            controlador.close();
            return;
          }
        }

        // Sin una sola palabra: o lo cortó el filtro de seguridad, o el
        // modelo no tenía nada que decir. Al usuario se le explica, y no
        // se le cobra, porque nunca llegamos a cobrar.
        if (!algoEscrito) enviar({ t: "error", v: "bloqueado" });

        enviar({ t: "fin" });
      } catch (e) {
        const mensaje = e instanceof Error ? e.message : String(e);
        console.error("[kairo] fallo del modelo:", mensaje);
        enviar({
          t: "error",
          // Se le pasa el error entero, no solo su texto: los SDK traen el
          // código de estado dentro, y ese código es más de fiar.
          v: clasificarError(e),
          // Si el propio proveedor dice cuánto hay que esperar, se dice.
          espera: segundosDeEspera(mensaje),
          // El detalle va al dueño de la web, que es quien puede arreglarlo.
          detalle: mensaje.slice(0, 200),
        });
      } finally {
        /* Se guarda aquí, en el `finally`, y no al terminar el bucle:
           si cierras la pestaña a mitad, lo que Kairo llevaba escrito se
           queda guardado igual en vez de perderse. */
        try {
          conversacion = conversacion ?? (await abriendo);
          avisarConversacion();

          if (conversacion && acumulado.trim()) {
            const fila = {
              conversacion_id: conversacion.id,
              rol: "kairo",
              contenido: acumulado,
              modelo_usado: etiqueta ?? (usado ? nombreModelo(usado) : null),
              nivel,
              creditos_gastados: cobrado ? coste : 0,
            };

            const conFuentes =
              columnasDeFuentes && (fuentes.length || busquedas.length)
                ? { ...fila, fuentes, busquedas }
                : fila;

            /* Si ya se fue guardando mientras escribía, se completa esa
               misma fila; si no se deja actualizar, se borra y se guarda
               entera (mejor eso que dos respuestas o una a medias). */
            await colaParcial;
            const yaGuardada = idRespuesta;
            const guardar = async (f: Record<string, unknown>) => {
              if (yaGuardada) {
                const r = await supabase.from("mensajes").update(f).eq("id", yaGuardada).select("id").maybeSingle<{ id: string }>();
                if (!r.error && r.data) return r;
                if (r.error && (faltaColumna(r.error) || /nivel/i.test(r.error.message))) return r;
                await supabase.from("mensajes").delete().eq("id", yaGuardada);
              }
              return supabase.from("mensajes").insert(f).select("id").maybeSingle<{ id: string }>();
            };

            let { data: guardado, error } = await guardar(conFuentes);

            /* Las columnas de fuentes todavía no existen: se guarda la
               respuesta sin ellas. Mejor la conversación sin las fuentes
               que la conversación perdida. */
            if (error && conFuentes !== fila && faltaColumna(error)) {
              columnasDeFuentes = false;
              console.warn("[kairo] falta la migración 0007: las fuentes no se guardan todavía");
              ({ data: guardado, error } = await guardar(fila));
            }

            /* Y sin la 0005, la tabla solo acepta los nombres de nivel
               viejos, así que rechaza CADA respuesta que Kairo escribe:
               escribes, lees la respuesta, vuelves mañana y no está.
               Se guarda sin nivel antes que perderla. */
            if (error && /nivel/i.test(error.message)) {
              console.warn("[kairo] falta la migración 0005: la respuesta se guarda sin nivel");
              // Con las fuentes si todavía caben: quitar el nivel no es
              // motivo para tirar también de dónde salió el dato.
              const base = columnasDeFuentes ? conFuentes : fila;
              ({ data: guardado, error } = await guardar({ ...base, nivel: null }));
            }

            if (error) console.error("[kairo] no se guardó la respuesta:", error.message);

            /* Y el identificador de la respuesta, para que "Regenerar"
               sepa cuál tiene que reemplazar en vez de dejar dos. */
            if (guardado?.id) enviar({ t: "guardado", id: guardado.id });
          }
        } catch (e) {
          console.error("[kairo] fallo al guardar:", e instanceof Error ? e.message : e);
        }

        try {
          const titulo = tituloNuevo ? await tituloNuevo : null;
          if (titulo && conversacion?.nueva) {
            const { error } = await supabase.from("conversaciones").update({ titulo }).eq("id", conversacion.id);
            if (!error) enviar({ t: "titulo", id: conversacion.id, v: titulo });
          }
        } catch {
          /* se queda el título de las reglas */
        }

        try {
          controlador.close();
        } catch {
          /* ya cerrado porque el navegador se fue */
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "application/x-ndjson; charset=utf-8",
      "cache-control": "no-store",
      "x-accel-buffering": "no",
    },
  });
}
