"use client";

import Link from "next/link";
import { useUi } from "@/lib/i18n";
import { SiteFooter, SiteHeader } from "@/components/SiteHeader";
import { TITULAR, faltanDelTitular, titularCompleto } from "../datos";
import { Fuerte, Seccion, Tabla } from "../piezas";

/* EL SEGUNDO DOCUMENTO LEGAL, Y DE DÓNDE SALE CADA AFIRMACIÓN.
 *
 * Esto no está escrito de memoria ni copiado de otra web: está escrito
 * leyendo el código que guarda. Así se puede volver a comprobar sin fiarse
 * de quien lo redactó, que es lo único que hace útil a un documento así:
 *
 *   - Paperwork guarda lo leído y el nombre del archivo, y NO el archivo:
 *     `api/paperwork/route.ts:94-108`, donde el `insert` no tiene ninguna
 *     columna con el contenido del fichero.
 *   - Un papel se borra de verdad: `api/paperwork/route.ts:177`, un
 *     `delete()`, no el `update` de estado de la línea 164.
 *   - Las conversaciones y los mensajes se guardan: `api/chat/route.ts:171-205`.
 *   - La memoria solo guarda lo pedido: `api/chat/route.ts:354-355`.
 *   - La analítica cuenta sucesos sin IP, sin identificador y sin cookie:
 *     `supabase/migrations/0022_rastro.sql` y `lib/rastro.ts`.
 *   - La prueba sin cuenta: galleta `kairo_probar` con un número dentro y un
 *     contador por IP que vive en memoria y no se escribe
 *     (`api/probar/route.ts`).
 *   - Google Fonts recibe la IP de quien abre cualquier página:
 *     `app/layout.tsx:73-77`.
 *   - EL MAPA Y TU UBICACIÓN (añadido el 15-12, leyendo el conector que él
 *     montó el 12-12):
 *       · La ubicación sale del navegador **redondeada a unos 100 m**:
 *         `app/(app)/chat/page.tsx:107`, un `Math.round(x * 1000) / 1000`.
 *       · Solo se pide cuando la frase la necesita: `lib/ia/mapas.ts`,
 *         `NECESITA_UBICACION`, que es lo que mira el navegador antes de
 *         pedir el permiso.
 *       · **Y sí queda guardada una cosa, aunque el comentario del código
 *         diga que no**: `api/chat/route.ts:772` mete una fuente
 *         `tipo: "mapa"` con `centro` —tu punto redondeado— y los lugares, y
 *         la línea 1144 la guarda en `mensajes.fuentes` (columna de la
 *         migración `0007`). O sea que dura lo que dure la conversación.
 *         Por eso el apartado 1 lo dice en vez de copiar el comentario.
 *       · Los terceros y el User-Agent genérico: `lib/ia/mapas.ts:20`
 *         (`Kairo/1.0`), 229 y 266 (Nominatim), 240-241 (OSRM), 199-204
 *         (Wikidata y Wikimedia Commons) y `lib/ia/google-places.ts:11,70`
 *         (la clave se lee de `process.env` y la petición sale del servidor).
 *
 * Y lo que este documento NO hace, que es tan importante:
 *
 *   1. No se inventa el titular. Vive en `../datos.ts` y, mientras esté
 *      vacío, el último apartado dice exactamente qué falta.
 *   2. **No afirma que tus datos no se usan para entrenar modelos.** Hoy
 *      Kairo funciona sobre la capa gratuita de la API de Gemini, y la tabla
 *      de precios del propio proveedor dice que en esa capa los datos se usan
 *      para mejorar sus productos. Decir lo contrario en una política de
 *      privacidad no sería una frase de marketing optimista: sería falso en
 *      el documento donde menos se puede. El apartado 5 lo cuenta como es y
 *      dice qué lo cambiaría.
 *   3. No promete plazos de conservación, copias de seguridad ni cifrado:
 *      nada de eso consta en el repositorio, y el apartado 7 lo dice en vez
 *      de rellenarlo con lo que suelen poner otros. */

const T = {
  es: {
    migas: "Información legal",
    h1: "Política de privacidad",
    actualizado: "Última actualización: 18 de diciembre de 2026",
    resumenTitulo: "En una frase",
    resumen:
      "De un papel que subes se guarda lo que Kairo ha leído y el nombre del archivo, pero no el archivo; las conversaciones se guardan para que puedas volver a ellas; la memoria solo guarda lo que le pides que recuerde; si preguntas por un sitio cerca de ti, tu ubicación sale del navegador redondeada a unos 100 m, se usa para esa respuesta y lo único que queda de ella es el punto del mapa que acompaña al mensaje; y hay cosas que todavía no podemos afirmarte —cuánto se conserva, si se cifra, y si el proveedor del modelo usa lo que le mandamos para mejorar el suyo—, así que en vez de prometerlas te las contamos como están.",

    s1: "1. Qué datos se guardan, y cuáles no",
    s1intro:
      "Esta tabla está escrita leyendo el código que guarda, no de memoria. Cada fila se puede comprobar en el repositorio.",
    s1cabeceras: ["Qué", "Se guarda", "No se guarda"],
    s1filas: [
      [
        "Papeles (Paperwork)",
        "Lo que Kairo ha leído del papel: título, remitente, de qué va, qué quieren, importe, fecha límite, consecuencias, pasos y borrador. Y el nombre del archivo.",
        "El archivo. La foto o el PDF viajan al modelo que los lee y no se escriben en ninguna tabla.",
      ],
      [
        "Chat",
        "Las conversaciones y sus mensajes, atados a tu cuenta, para que mañana puedas volver a la de hoy.",
        "Nada se asocia a tu navegación por la web ni se usa para perfilarte.",
      ],
      [
        "Memoria",
        "Solo lo que tú le pides expresamente que recuerde.",
        "Kairo no va apuntando cosas por su cuenta mientras hablas.",
      ],
      [
        "Tu cuenta",
        "Correo, nombre, plan, saldo de créditos, modo de edad, idioma y tono.",
        "No se pide dirección postal, ni teléfono, ni documento de identidad.",
      ],
      [
        "Mentes y Co-Works",
        "Las instrucciones y los encargos que escribes, porque son el producto: sin ellos no hay nada que ejecutar.",
        "—",
      ],
      [
        "Telegram",
        "Solo si lo enlazas tú: el identificador de tu chat, para poder avisarte de un plazo.",
        "Si no lo enlazas, no hay nada. Y se puede desenlazar.",
      ],
      [
        "Tu cuenta de Google (solo si la conectas)",
        "Tu correo de Google y el permiso que das para leer tu agenda, **cifrado** con una clave que solo tiene el servidor. La fila es solo tuya: nadie más puede leerla, ni siquiera otra cuenta de Kairo.",
        "Tus eventos. Ni los que lee ni los que crea se guardan en ninguna tabla de Kairo: la agenda se lee en el momento de preguntar. Y al desconectar, Kairo borra la fila **y le dice a Google que retire el permiso**.",
      ],
      [
        "Lugares y rutas (mapas)",
        "La ficha de mapa que acompaña a la respuesta: los sitios que salieron, con su nombre y sus coordenadas, y —si la pregunta usó tu ubicación— el punto redondeado desde el que se buscó. Se guarda dentro del propio mensaje, en su campo de fuentes, así que dura lo que dure la conversación y se va con ella cuando la borras.",
        "Tu ubicación como dato aparte: no hay ninguna tabla de posiciones, no entra en la medición de uso y nunca se guarda la posición exacta, porque el navegador la redondea a unos 100 m antes de salir de tu dispositivo.",
      ],
      [
        "Estudio (tests, tarjetas y esquemas)",
        "Lo que Kairo prepara a partir de tus apuntes: el tipo, el título y el contenido, para que puedas volver a ello otro día o desde otro aparato. Solo lo ves tú, y se puede borrar.",
        "Tus apuntes de partida no se guardan como tales, y un estudio **no se puede editar**: o está como se creó, o lo borras.",
      ],
      [
        "Medición de uso",
        "Sucesos: una visita, una prueba, un registro, un mensaje; en qué página, y el dominio del sitio del que venías.",
        "Tu dirección IP, ningún identificador de visitante y ninguna cookie. Cuenta sucesos, no personas.",
      ],
    ],

    s1compartirTitulo: "Y lo que puede salir de tu cuenta, pero solo si tú lo pides: compartir un chat o un estudio",
    s1compartir: [
      "**Desde el 15 de diciembre puedes crear un enlace de solo lectura** a una conversación y pasárselo a quien quieras. Mientras no lo crees, no existe: una conversación no sale de tu cuenta por su cuenta.",
      "**Quien abra el enlace ve el título y los mensajes, y nada más**: ni tu nombre, ni tu correo, ni tus archivos, ni ninguna otra conversación tuya. Y esto no es una promesa de redacción: la página pública lee con una función de la base de datos que **solo devuelve cuatro cosas** —el título, quién habla, el texto y la fecha—, así que no se le puede pedir más aunque se quiera. Por eso tampoco viaja el mapa de una respuesta de «cerca de mí»: el punto del que habla la fila de los mapas se queda fuera.",
      "**Es una foto del momento en que pulsas Compartir.** Lo que escribas después no aparece en el enlace. Si vuelves a pulsar, ese mismo enlace pasa a enseñar también lo nuevo.",
      "**La dirección no se puede adivinar** —veintidós caracteres al azar— y la página **pide a los buscadores que no la indexen**, así que no aparece en Google. Aun así, es un enlace público y no un permiso por persona: quien lo tenga puede pasarlo.",
      "**Puedes dejar de compartir cuando quieras**, y el enlace deja de funcionar en ese momento.",
      "**Y desde el 17 de diciembre pasa lo mismo con un estudio** —un test, unas tarjetas o un esquema—: puedes crear un enlace para que alguien lo abra **sin cuenta** y haga el test. Vale lo mismo que arriba, y por el mismo motivo comprobable: la función que lee esa página devuelve **el tipo, el título, el contenido y la fecha**, y nada más, así que de tu cuenta no sale nada; la página pide a los buscadores que no la indexe; y dejar de compartir es quitar el enlace, que deja de funcionar.",
    ],

    s2: "2. Para qué se usa cada cosa",
    s2cuerpo: [
      "**Para prestarte el servicio que has pedido.** Guardar la conversación es lo que te deja volver a ella; guardar lo leído de un papel es lo que te deja consultarlo sin volver a subirlo; guardar un Co-Work es lo que permite que se ejecute mañana a su hora sin que estés delante.",
      "**Para cobrar lo que corresponde.** El saldo de créditos y el plan se guardan porque son la cuenta de lo que usas.",
      "**Para proteger a los menores.** El modo de edad cambia cómo responde Kairo, y por eso se guarda con tu perfil.",
      "**Para saber si la web funciona.** La medición de uso cuenta sucesos agregados, sin identificarte, y sirve para saber si la gente llega y si algo se rompe. Si no existiera, lo único que sabríamos de un fallo es que alguien se queja.",
      "**Y no se usa para nada más.** No se vende, no se cede a terceros con fines comerciales, y no se usa para construir un perfil tuyo ni para publicidad.",
    ],

    s3: "3. Con qué derecho se guardan",
    s3cuerpo: [
      "**La ejecución del contrato** (artículo 6.1.b del RGPD) para todo lo que hace falta para darte el servicio: tu cuenta, tus conversaciones, tus papeles, tus Mentes y tus Co-Works.",
      "**Tu consentimiento** (artículo 6.1.a) para lo que es opcional y lo activas tú: enlazar Telegram, y pedirle a Kairo que recuerde algo.",
      "**El interés legítimo** (artículo 6.1.f) para la medición agregada que no te identifica y para los límites antiabuso de la prueba sin cuenta.",
      "**Y una obligación legal** (artículo 6.1.c) para lo que haya que conservar por facturación cuando los pagos estén activos.",
    ],

    s4: "4. Quién más ve tus datos",
    s4intro:
      "Kairo no funciona sola: se apoya en servicios de terceros, y lo que cada uno ve es distinto. Esta lista es la de hoy; cualquier cambio se refleja aquí.",
    s4filas: [
      [
        "Google (API de Gemini)",
        "Es el motor que escribe las respuestas, así que recibe tu pregunta y, si subes un papel, el papel. Es inevitable: sin mandarle el texto no hay respuesta. Lo que hace Google con eso depende de la capa contratada, y eso está en el apartado 5.",
      ],
      [
        "OpenRouter",
        "La vía de respaldo cuando el motor principal agota su cuota del día. Recibe lo mismo que el anterior y solo cuando entra.",
      ],
      [
        "Supabase",
        "Es la base de datos y el servicio de cuentas: ahí viven tu perfil, tus conversaciones y tus papeles.",
      ],
      [
        "Vercel",
        "Es donde está alojada la web. Como atiende cada petición, ve tu dirección IP y tu navegador en los registros del servidor.",
      ],
      [
        "Telegram",
        "Solo si lo enlazas: recibe el aviso que te mandamos.",
      ],
      [
        "Google Fonts",
        "Las dos tipografías se cargan desde sus servidores, así que al abrir cualquier página Google recibe tu dirección IP. No pone cookies.",
      ],
      [
        "OpenStreetMap (Nominatim y OSRM)",
        "Son el buscador de sitios y el calculador de rutas del mapa, y funcionan sin ninguna clave. Reciben lo que hay que buscar —«farmacias», «la Plaza Mayor»— y, en las preguntas de «cerca de mí», el punto redondeado alrededor del que buscar. No reciben tu nombre, ni tu cuenta, ni tu pregunta entera, y Kairo se identifica ante ellos con un nombre genérico, sin nada tuyo dentro.",
      ],
      [
        "Google Maps y Google Places",
        "El mapa que ves incrustado y el botón de «abrir en Google Maps» los sirve Google, así que al cargarlos recibe tu dirección IP, y en el enlace va el sitio buscado y, si la usaste, tu posición redondeada. Las fichas de los sitios —foto, estrellas, si está abierto— solo se piden a Google Places cuando hay clave puesta, y esa petición sale del servidor de Kairo: la clave no llega nunca a tu navegador.",
      ],
      [
        "Wikidata y Wikimedia Commons",
        "De ahí salen las fotos de los sitios conocidos. Reciben el identificador del lugar, no nada tuyo; la foto la carga después tu navegador desde sus servidores, así que ven tu dirección IP como cualquier imagen alojada fuera.",
      ],
      [
        "Google Calendar (solo si conectas tu cuenta)",
        "Dos cosas, y conviene distinguirlas. **Leer**: cuando preguntas por tu agenda, Kairo pide a Google tus eventos de los próximos 14 días. **Y escribir**: desde el 17 de diciembre puede crear un evento si se lo pides —«apúntame el dentista el martes»—, y **nunca sin que lo confirmes**, porque lo que sale en el chat es una tarjeta con un botón y no se escribe nada en tu calendario hasta que lo pulsas. El permiso que autoriza las dos cosas se guarda cifrado y desconectar lo retira en Google. **Y hay una consecuencia que conviene leer dos veces**: los eventos que lee entran en la pregunta que se le manda al motor, así que **los ve el proveedor del modelo** igual que cualquier otro dato de la conversación. Está en el apartado 5.",
      ],
      [
        "Open-Meteo (el tiempo)",
        "Cuando preguntas qué tiempo hace, recibe el nombre del sitio que has dicho —para convertirlo en coordenadas— y después las coordenadas de ese sitio. **Y si no dices ningún sitio pero has dado tu ubicación, recibe tu punto redondeado**, igual que el mapa. No recibe tu nombre ni tu cuenta. Es gratis y sin clave.",
      ],
      [
        "Frankfurter (cambio de divisa, con datos del Banco Central Europeo)",
        "Cuando preguntas cuánto son X euros en otra moneda, recibe las dos monedas. Nada más: ni el importe hace falta, porque la multiplicación la hace Kairo con el cambio del día.",
      ],
    ],
    s4ubicTitulo: "Y lo que pasa con tu ubicación, paso a paso",
    s4ubic: [
      "**Solo se pide cuando la frase la necesita.** «Farmacias cerca de mí», «cómo llego desde aquí», «dónde estoy». Una pregunta normal no dispara el permiso del navegador: Kairo mira primero si la frase lo pide, y si no lo pide, no se pide nada.",
      "**La das tú y la puedes negar.** El permiso lo pide el navegador, no Kairo. Si lo niegas, o si tarda más de seis segundos, la pregunta se contesta sin ubicación en vez de quedarse esperando.",
      "**Sale redondeada a unos 100 m.** Antes de salir de tu dispositivo se recorta a tres decimales, así que lo que viaja es el barrio, no el portal.",
      "**Quién recibe ese punto**: el buscador de sitios y el de rutas del mapa, el enlace de Google Maps y, desde el 16 de diciembre, **Open-Meteo**, si preguntas qué tiempo hace sin decir de dónde. Si no dices el sitio y tampoco das la ubicación, Kairo **te lo pregunta** en vez de inventarse una previsión.",
      "**Se usa para esa respuesta y no se registra.** No hay tabla de posiciones ni histórico de por dónde has estado, y la ubicación no entra en la medición de uso. Lo único que queda es lo que dice el apartado 1: ese punto redondeado, dentro de la ficha de mapa de esa respuesta, mientras conserves la conversación.",
    ],

    s5: "5. Si lo que le mandas se usa para entrenar modelos",
    s5cuerpo: [
      "**Esta es la pregunta que más se hace, y la contestamos como está, no como nos gustaría.**",
      "Kairo funciona hoy sobre la **capa gratuita** de la API de Gemini. En la tabla de precios del propio proveedor, esa capa figura con la fila *«usado para mejorar nuestros productos»* marcada como **sí**, mientras que en la capa de pago figura como **no**. Así que, mientras Kairo siga en esa capa, **no podemos afirmarte que lo que le mandas no se use para mejorar los modelos de Google**.",
      "**Qué significa en la práctica**: si vas a subir un papel con tu nombre, tu dirección o tu DNI, esa es la información que necesitas para decidir, y preferimos dártela antes que después.",
      "**Y desde el 16 de diciembre esto alcanza a una cosa más, así que se dice aquí y no escondido en una tabla: tu agenda.** Si conectas Google Calendar y preguntas qué tienes mañana, **tus eventos de los próximos 14 días entran en la pregunta que se le manda al motor** —es la única forma de que pueda contestarte sobre ellos—, así que les aplica todo lo de este apartado, igual que a un papel. En ninguna tabla de Kairo se guardan, pero por el proveedor del modelo sí pasan. Si en tu agenda hay cosas que prefieres que no salgan de ahí, esa es la información que necesitas antes de conectarla.",
      "**Qué lo cambiaría**: pasar la cuenta a la capa de pago de esa API. Es una decisión de quien lleva Kairo, no un cambio de código, y el día que se tome este apartado se reescribe con la fecha.",
      "**Y lo que sí podemos decirte hoy**: Kairo no vende tus datos, no los cede con fines comerciales y no los usa para entrenar ningún modelo propio. Lo que no controlamos es lo que el proveedor del motor haga bajo las condiciones de la capa contratada, y por eso lo decimos en vez de callarlo.",
    ],

    s6: "6. Menores",
    s6cuerpo: [
      "Kairo tiene tres modos de edad —niño, adolescente y adulto— y el modo cambia de verdad cómo responde: con un menor no habla de contenido sexual, drogas, apuestas, armas ni autolesión, y con un niño se limita a temas educativos, creativos y de ocio.",
      "**Por debajo de 13 años no se puede abrir cuenta.** Los perfiles que crea y supervisa un adulto de la familia están en camino; mientras no existan, el registro lo dice en vez de prometerlo.",
      "**Ante la duda, el modo más protegido.** Si la edad no consta, Kairo trata la conversación como si hablara con un menor. Esa decisión está en el código y no depende de que nadie se acuerde.",
      "De un perfil de menor se guardan los mismos datos mínimos que de cualquier otro: correo, nombre y preferencias. Nunca se le piden datos personales en la conversación —ni colegio, ni dirección, ni fotos—, y así está escrito en las instrucciones de Kairo.",
    ],

    s7: "7. Lo que todavía no podemos decirte",
    s7intro:
      "Un documento honesto tiene que tener este apartado. Estas cuatro cosas no constan hoy en el proyecto, y preferimos decirlo a escribir lo que suele ponerse:",
    s7lista: [
      "**Cuánto tiempo se conserva cada cosa.** No hay un plazo de borrado automático configurado. Lo que sí puedes hacer hoy es borrar tú: un papel se borra de verdad desde Paperwork.",
      "**Si hay copias de seguridad, y cuánto duran.** Depende de la configuración del servicio de base de datos y no consta documentada.",
      "**Si los datos se cifran en reposo**, más allá de lo que haga el proveedor por defecto.",
      "**Quién puede verlos por dentro.** No hay una política de acceso escrita.",
    ],
    s7pie:
      "Las cuatro se resuelven con decisiones de quien lleva Kairo, y este documento se actualizará con cada una. Mientras tanto, si alguna es importante para ti antes de subir un papel, pregúntalo por el correo de contacto.",

    s8: "8. Tus derechos",
    s8intro:
      "Puedes ejercer en cualquier momento los derechos que te da el Reglamento General de Protección de Datos:",
    s8lista: [
      "**Acceso**: saber qué datos tuyos hay.",
      "**Rectificación**: corregir los que estén mal.",
      "**Supresión**: pedir que se borren.",
      "**Oposición y limitación**: pedir que dejen de usarse para algo concreto.",
      "**Portabilidad**: llevarte tus datos a otra parte.",
      "**Y reclamar** ante la Agencia Española de Protección de Datos (www.aepd.es) si crees que no se ha hecho bien.",
    ],
    s8pie:
      "Se ejercen escribiendo al correo de contacto que aparece al final de esta página. Y dos los puedes ejercer tú mismo y al momento, sin pedir permiso: borrar un papel desde Paperwork, y borrar lo que Kairo recuerda desde Memoria.",

    s9: "9. Cambios en esta política",
    s9cuerpo:
      "Cuando algo de lo de arriba cambie —un servicio nuevo, un dato que empiece a guardarse, la capa de la API—, se cambia esta página y se cambia la fecha de arriba. No se avisa por correo de cada cambio menor, pero los que afecten a qué se guarda o a quién se comparte se anuncian dentro de la aplicación.",

    s10: "10. Quién responde de todo esto",
    s10pendiente:
      "**Este apartado está pendiente.** Los datos del responsable del tratamiento todavía no se han publicado, y preferimos dejarlo dicho a inventarnos un nombre: un titular falso en una política de privacidad es peor que un apartado que avisa de que falta.",
    s10faltan: "Faltan por concretar:",
    s10campos: {
      nombre: "Nombre o razón social del responsable",
      nif: "NIF, NIE o CIF",
      domicilio: "Domicilio a efectos de notificaciones",
      email: "Correo de contacto para ejercer tus derechos",
      fuero: "Ley aplicable y fuero",
    } as Record<string, string>,
    s10etiquetas: {
      nombre: "Responsable",
      nif: "NIF",
      domicilio: "Domicilio",
      email: "Contacto",
      fuero: "Ley aplicable",
    } as Record<string, string>,
    verCookies: "Y lo que Kairo guarda en tu navegador está en la política de cookies.",
    volver: "Volver a información legal",
  },

  en: {
    migas: "Legal information",
    h1: "Privacy policy",
    actualizado: "Last updated: 18 December 2026",
    resumenTitulo: "In one sentence",
    resumen:
      "From a document you upload we store what Kairo read and the file name, but not the file; conversations are stored so you can come back to them; memory only keeps what you ask it to keep; if you ask about a place near you, your location leaves the browser rounded to about 100 m, is used for that answer, and all that remains of it is the map point attached to the message; and there are things we cannot yet promise you —how long data is kept, whether it is encrypted, and whether the model provider uses what we send to improve theirs—, so instead of promising them we tell you how they stand.",

    s1: "1. What is stored, and what is not",
    s1intro:
      "This table was written by reading the code that stores things, not from memory. Every row can be checked in the repository.",
    s1cabeceras: ["What", "Stored", "Not stored"],
    s1filas: [
      [
        "Documents (Paperwork)",
        "What Kairo read from the document: title, sender, what it is about, what they want, amount, deadline, consequences, steps and draft. Plus the file name.",
        "The file itself. The photo or PDF travels to the model that reads it and is never written to any table.",
      ],
      [
        "Chat",
        "Conversations and their messages, tied to your account, so that tomorrow you can return to today's.",
        "Nothing is linked to your browsing or used to profile you.",
      ],
      [
        "Memory",
        "Only what you explicitly ask it to remember.",
        "Kairo does not take notes on its own while you talk.",
      ],
      [
        "Your account",
        "Email, name, plan, credit balance, age mode, language and tone.",
        "No postal address, no phone number, no ID document.",
      ],
      [
        "Minds and Co-Works",
        "The instructions and jobs you write: without them there is nothing to run.",
        "—",
      ],
      [
        "Telegram",
        "Only if you link it yourself: your chat identifier, so we can warn you about a deadline.",
        "If you do not link it, there is nothing. And it can be unlinked.",
      ],
      [
        "Your Google account (only if you connect it)",
        "Your Google email and the permission you grant to read your calendar, **encrypted** with a key only the server has. The row is yours alone: nobody else can read it, not even another Kairo account.",
        "Your events. Neither the ones it reads nor the ones it creates are stored in any Kairo table: the agenda is read at the moment you ask. And on disconnect, Kairo deletes the row **and tells Google to revoke the permission**.",
      ],
      [
        "Places and routes (maps)",
        "The map card that comes with the answer: the places it found, with their names and coordinates, and —if the question used your location— the rounded point it searched around. It is stored inside the message itself, in its sources field, so it lasts as long as the conversation and goes away with it.",
        "Your location as a separate record: there is no table of positions, it never enters usage measurement, and the exact position is never stored, because the browser rounds it to about 100 m before it leaves your device.",
      ],
      [
        "Estudio (quizzes, flashcards and outlines)",
        "What Kairo prepares from your notes: the type, the title and the content, so you can come back to it another day or from another device. Only you can see it, and it can be deleted.",
        "Your original notes are not stored as such, and a study **cannot be edited**: either it stays as it was created, or you delete it.",
      ],
      [
        "Usage measurement",
        "Events: a visit, a trial, a sign-up, a message; on which page, and the domain you came from.",
        "Your IP address, any visitor identifier and any cookie. It counts events, not people.",
      ],
    ],

    s1compartirTitulo: "And what can leave your account, but only if you ask for it: sharing a chat or a study",
    s1compartir: [
      "**Since 15 December you can create a read-only link** to a conversation and pass it to whoever you want. Until you create it, it does not exist: a conversation never leaves your account on its own.",
      "**Whoever opens the link sees the title and the messages, and nothing else**: not your name, not your email, not your files, not any other conversation of yours. And this is not a drafting promise: the public page reads through a database function that **returns only four things** —the title, who is speaking, the text and the date— so it cannot be asked for more even if someone wanted to. That is also why the map of a \"near me\" answer does not travel: the point described in the maps row stays behind.",
      "**It is a snapshot of the moment you press Share.** What you write afterwards does not appear in the link. If you press again, that same link then also shows the newer messages.",
      "**The address cannot be guessed** —twenty-two random characters— and the page **asks search engines not to index it**, so it does not show up in Google. Even so, it is a public link and not a per-person permission: whoever has it can pass it on.",
      "**You can stop sharing whenever you want**, and the link stops working at that moment.",
      "**And since 17 December the same applies to a study** —a quiz, some flashcards or an outline—: you can create a link so that someone opens it **without an account** and takes the quiz. The same applies as above, and for the same checkable reason: the function that reads that page returns **the type, the title, the content and the date**, and nothing else, so nothing of your account leaves; the page asks search engines not to index it; and to stop sharing is to remove the link, which stops working.",
    ],

    s2: "2. What each thing is used for",
    s2cuerpo: [
      "**To provide the service you asked for.** Storing the conversation is what lets you return to it; storing what was read from a document is what lets you consult it without uploading it again; storing a Co-Work is what lets it run tomorrow at its hour without you being there.",
      "**To charge correctly.** Your credit balance and plan are stored because they are the account of what you use.",
      "**To protect minors.** The age mode changes how Kairo answers, which is why it is stored with your profile.",
      "**To know whether the site works.** Usage measurement counts aggregate events, without identifying you, and tells us whether people arrive and whether something breaks. Without it, the only way to learn about a fault is for someone to complain.",
      "**And for nothing else.** Your data is not sold, not shared with third parties for commercial purposes, and not used to build a profile of you or for advertising.",
    ],

    s3: "3. The legal basis",
    s3cuerpo: [
      "**Performance of the contract** (GDPR article 6.1.b) for everything needed to give you the service: your account, conversations, documents, Minds and Co-Works.",
      "**Your consent** (article 6.1.a) for what is optional and switched on by you: linking Telegram, and asking Kairo to remember something.",
      "**Legitimate interest** (article 6.1.f) for aggregate measurement that does not identify you and for the anti-abuse limits of the no-account trial.",
      "**And a legal obligation** (article 6.1.c) for whatever must be kept for invoicing once payments are live.",
    ],

    s4: "4. Who else sees your data",
    s4intro:
      "Kairo does not work alone: it relies on third-party services, and each one sees something different. This is today's list; any change is reflected here.",
    s4filas: [
      [
        "Google (Gemini API)",
        "The engine that writes the answers, so it receives your question and, if you upload a document, the document. That is unavoidable: without sending the text there is no answer. What Google does with it depends on the tier in use, and that is section 5.",
      ],
      [
        "OpenRouter",
        "The fallback route when the main engine runs out of its daily quota. It receives the same, and only when it steps in.",
      ],
      [
        "Supabase",
        "The database and accounts service: your profile, conversations and documents live there.",
      ],
      [
        "Vercel",
        "Where the site is hosted. As it serves every request, it sees your IP address and your browser in the server logs.",
      ],
      [
        "Telegram",
        "Only if you link it: it receives the notice we send you.",
      ],
      [
        "Google Fonts",
        "The two typefaces load from their servers, so opening any page gives Google your IP address. It sets no cookies.",
      ],
      [
        "OpenStreetMap (Nominatim and OSRM)",
        "They are the map's place search and route calculator, and they work without any key. They receive what has to be looked up —\"pharmacies\", \"Plaza Mayor\"— and, for \"near me\" questions, the rounded point to search around. They do not receive your name, your account or your full question, and Kairo identifies itself to them with a generic name that carries nothing of yours.",
      ],
      [
        "Google Maps and Google Places",
        "The embedded map and the \"open in Google Maps\" button are served by Google, so loading them gives Google your IP address, and the link carries the place searched and, if you used it, your rounded position. Place details —photo, stars, open now— are only requested from Google Places when a key is set, and that request leaves from Kairo's server: the key never reaches your browser.",
      ],
      [
        "Wikidata and Wikimedia Commons",
        "That is where photos of well-known places come from. They receive the place's identifier, nothing of yours; your browser then loads the photo from their servers, so they see your IP address like any image hosted elsewhere.",
      ],
      [
        "Google Calendar (only if you connect your account)",
        "Two things, and they are worth telling apart. **Reading**: when you ask about your agenda, Kairo asks Google for your events over the next 14 days. **And writing**: since 17 December it can create an event if you ask it to —\"put the dentist in for Tuesday\"— and **never without your confirmation**, because what appears in the chat is a card with a button and nothing is written to your calendar until you press it. The permission that allows both is stored encrypted, and disconnecting revokes it at Google. **And there is one consequence worth reading twice**: the events it reads go into the question sent to the engine, so **the model provider sees them** like any other piece of the conversation. Section 5 covers it.",
      ],
      [
        "Open-Meteo (the weather)",
        "When you ask what the weather is like, it receives the name of the place you mentioned —to turn it into coordinates— and then that place's coordinates. **And if you name no place but have given your location, it receives your rounded point**, just like the map. It receives neither your name nor your account. It is free and needs no key.",
      ],
      [
        "Frankfurter (currency exchange, with European Central Bank data)",
        "When you ask how much X euros are in another currency, it receives the two currencies. Nothing else: not even the amount is needed, because Kairo does the multiplication itself with the day's rate.",
      ],
    ],
    s4ubicTitulo: "And what happens with your location, step by step",
    s4ubic: [
      "**It is only asked for when the sentence needs it.** \"Pharmacies near me\", \"how do I get there from here\", \"where am I\". An ordinary question does not trigger the browser prompt: Kairo first checks whether the sentence calls for it, and if it does not, nothing is asked.",
      "**You give it and you can refuse it.** The browser asks for the permission, not Kairo. If you refuse, or if it takes more than six seconds, the question is answered without a location instead of waiting.",
      "**It leaves rounded to about 100 m.** Before it leaves your device it is cut to three decimals, so what travels is the neighbourhood, not the doorway.",
      "**Who receives that point**: the map's place search and route calculator, the Google Maps link and, since 16 December, **Open-Meteo**, if you ask what the weather is like without saying where. If you name no place and give no location, Kairo **asks you** instead of inventing a forecast.",
      "**It is used for that answer and not logged.** There is no table of positions and no history of where you have been, and the location never enters usage measurement. The only thing that remains is what section 1 says: that rounded point, inside the map card of that answer, for as long as you keep the conversation.",
    ],

    s5: "5. Whether what you send is used to train models",
    s5cuerpo: [
      "**This is the most asked question, and we answer it as it stands, not as we would like it to stand.**",
      "Kairo currently runs on the **free tier** of the Gemini API. In the provider's own pricing table, that tier shows the row *“used to improve our products”* marked **yes**, while the paid tier shows **no**. So, while Kairo stays on that tier, **we cannot tell you that what you send is not used to improve Google's models**.",
      "**What that means in practice**: if you are about to upload a document with your name, your address or your ID number, that is the information you need in order to decide, and we would rather give it to you beforehand.",
      "**And since 16 December this reaches one more thing, so it is said here and not hidden in a table: your calendar.** If you connect Google Calendar and ask what you have tomorrow, **your events for the next 14 days go into the question sent to the engine** —that is the only way it can answer about them— so everything in this section applies to them, just as it does to a document. They are stored in no Kairo table, but they do pass through the model provider. If your calendar holds things you would rather did not leave it, that is the information you need before connecting it.",
      "**What would change it**: moving the account to the paid tier of that API. That is a decision for whoever runs Kairo, not a code change, and the day it is taken this section will be rewritten with the date.",
      "**And what we can tell you today**: Kairo does not sell your data, does not share it for commercial purposes and does not use it to train any model of its own. What we do not control is what the engine provider does under the terms of the tier in use, which is why we say so rather than keep quiet.",
    ],

    s6: "6. Minors",
    s6cuerpo: [
      "Kairo has three age modes —child, teen and adult— and the mode really does change how it answers: with a minor it does not discuss sexual content, drugs, gambling, weapons or self-harm, and with a child it sticks to educational, creative and wholesome topics.",
      "**Under 13 you cannot open an account.** Profiles created and supervised by an adult in the family are on the way; until they exist, sign-up says so rather than promising it.",
      "**When in doubt, the most protected mode.** If age is unknown, Kairo treats the conversation as if it were talking to a minor. That decision is in the code and does not depend on anyone remembering it.",
      "A minor's profile stores the same minimum data as any other: email, name and preferences. Personal details are never requested in conversation —no school, no address, no photos—, and that is written into Kairo's instructions.",
    ],

    s7: "7. What we cannot tell you yet",
    s7intro:
      "An honest document needs this section. These four things are not established in the project today, and we would rather say so than write what is usually written:",
    s7lista: [
      "**How long each thing is kept.** There is no automatic deletion period configured. What you can do today is delete things yourself: a document is really deleted from Paperwork.",
      "**Whether there are backups, and for how long.** That depends on the database service configuration and is not documented.",
      "**Whether data is encrypted at rest**, beyond whatever the provider does by default.",
      "**Who can see it internally.** There is no written access policy.",
    ],
    s7pie:
      "All four are resolved by decisions from whoever runs Kairo, and this document will be updated with each one. In the meantime, if any of them matters to you before uploading a document, ask at the contact address.",

    s8: "8. Your rights",
    s8intro:
      "You can exercise the rights given to you by the General Data Protection Regulation at any time:",
    s8lista: [
      "**Access**: find out what data about you exists.",
      "**Rectification**: correct anything wrong.",
      "**Erasure**: ask for it to be deleted.",
      "**Objection and restriction**: ask that it stop being used for something specific.",
      "**Portability**: take your data elsewhere.",
      "**And complain** to the Spanish Data Protection Agency (www.aepd.es) if you believe this has not been handled properly.",
    ],
    s8pie:
      "They are exercised by writing to the contact address at the end of this page. And two of them you can exercise yourself, right away, without asking: deleting a document from Paperwork, and clearing what Kairo remembers from Memory.",

    s9: "9. Changes to this policy",
    s9cuerpo:
      "When anything above changes —a new service, a piece of data that starts being stored, the API tier— this page changes and the date at the top changes with it. We do not email about every minor change, but anything affecting what is stored or who it is shared with is announced inside the app.",

    s10: "10. Who is responsible for this",
    s10pendiente:
      "**This section is pending.** The data controller's details have not been published yet, and we would rather say so than invent a name: a false controller in a privacy policy is worse than a section that warns it is missing.",
    s10faltan: "Still to be filled in:",
    s10campos: {
      nombre: "Name or company name of the controller",
      nif: "Tax number",
      domicilio: "Address for notifications",
      email: "Contact address for exercising your rights",
      fuero: "Applicable law and jurisdiction",
    } as Record<string, string>,
    s10etiquetas: {
      nombre: "Controller",
      nif: "Tax number",
      domicilio: "Address",
      email: "Contact",
      fuero: "Applicable law",
    } as Record<string, string>,
    verCookies: "And what Kairo stores in your browser is in the cookie policy.",
    volver: "Back to legal information",
  },
};

export function PrivacidadContenido() {
  const { lang } = useUi();
  const t = T[lang];
  const faltan = faltanDelTitular();
  const completo = titularCompleto();

  return (
    <>
      <SiteHeader />
      <main className="px-4 py-16">
        <div className="mx-auto max-w-2xl">
          <Link href="/legal" className="text-[13px] text-muted transition hover:text-fg">
            ← {t.migas}
          </Link>

          <h1 className="mt-4 text-[32px] font-bold tracking-tight">{t.h1}</h1>
          <p className="mt-2 text-[13px] text-faint">{t.actualizado}</p>

          <div className="mt-6 rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-[14px] font-semibold">{t.resumenTitulo}</h2>
            <p className="mt-2 text-[15px] leading-relaxed text-muted">{t.resumen}</p>
          </div>

          <Seccion titulo={t.s1}>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{t.s1intro}</p>
            <Tabla cabeceras={t.s1cabeceras} filas={t.s1filas} />
            <h3 className="mt-6 text-[14px] font-semibold">{t.s1compartirTitulo}</h3>
            <div className="mt-3 space-y-3">
              {t.s1compartir.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s2}>
            <div className="mt-3 space-y-3">
              {t.s2cuerpo.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s3}>
            <div className="mt-3 space-y-3">
              {t.s3cuerpo.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s4}>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{t.s4intro}</p>
            <div className="mt-4 space-y-4">
              {t.s4filas.map(([quien, que]) => (
                <div key={quien} className="rounded-2xl border border-line p-4">
                  <h3 className="text-[14px] font-semibold">{quien}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{que}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-6 text-[14px] font-semibold">{t.s4ubicTitulo}</h3>
            <div className="mt-3 space-y-3">
              {t.s4ubic.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s5}>
            <div className="mt-3 space-y-3">
              {t.s5cuerpo.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s6}>
            <div className="mt-3 space-y-3">
              {t.s6cuerpo.map((p) => (
                <p key={p} className="text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={p} />
                </p>
              ))}
            </div>
          </Seccion>

          <Seccion titulo={t.s7}>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{t.s7intro}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[14.5px] leading-relaxed text-muted">
              {t.s7lista.map((p) => (
                <li key={p}>
                  <Fuerte texto={p} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">{t.s7pie}</p>
          </Seccion>

          <Seccion titulo={t.s8}>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{t.s8intro}</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[14.5px] leading-relaxed text-muted">
              {t.s8lista.map((p) => (
                <li key={p}>
                  <Fuerte texto={p} />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[14.5px] leading-relaxed text-muted">{t.s8pie}</p>
          </Seccion>

          <Seccion titulo={t.s9}>
            <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{t.s9cuerpo}</p>
          </Seccion>

          <Seccion titulo={t.s10}>
            {completo ? (
              <dl className="mt-4 space-y-2 text-[14.5px]">
                {(Object.keys(TITULAR) as (keyof typeof TITULAR)[]).map((k) => (
                  <div key={k} className="flex gap-2">
                    <dt className="font-semibold">{t.s10etiquetas[k]}:</dt>
                    <dd className="text-muted">{TITULAR[k]}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <>
                <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                  <Fuerte texto={t.s10pendiente} />
                </p>
                <p className="mt-3 text-[14px] text-muted">{t.s10faltan}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[14px] text-muted">
                  {faltan.map((k) => (
                    <li key={k}>{t.s10campos[k]}</li>
                  ))}
                </ul>
              </>
            )}
          </Seccion>

          <p className="mt-10 text-[14px] text-muted">
            {t.verCookies}{" "}
            <Link href="/legal/cookies" className="underline underline-offset-4 hover:text-fg">
              /legal/cookies
            </Link>
          </p>

          <div className="mt-12">
            <Link href="/legal" className="text-[14px] text-muted transition hover:text-fg">
              ← {t.volver}
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
