"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Lang = "es" | "en";
export type Theme = "dark" | "light";

/* Todos los textos de la interfaz viven aquí. Añadir un idioma
   es añadir una clave más a este objeto: nada de textos sueltos
   escritos a mano dentro de los componentes. */
const dict = {
  es: {
    "nav.product": "Producto",
    "nav.pricing": "Precios",
    "nav.login": "Entrar",
    "nav.start": "Empezar gratis",

    "hero.badge": "Varios motores de IA, en una sola suscripción",
    "hero.title": "La IA que trabaja",
    "hero.titleAccent": "cuando tú no.",
    /* Esto decía "elige SOLO el adecuado", y justo encima la etiqueta
       vende los tres a la vez. Dos frases en la misma pantalla contando
       cosas distintas: quien llega no sabe qué compra, y de paso el
       subtítulo desmentía lo único que no tiene nadie.

       Y EL 04-12 DEJAN DE NOMBRARSE LOS TRES, aquí y en `land.kicker`,
       que es el que la portada nueva sí pinta. Motivo: `/api/estado`
       contesta "Claude: clave NO · GPT: clave NO" desde el 16-10 —49
       días— y la portada que el dueño reescribió el 03-12 volvió a
       escribir el reclamo a mano. "Varios motores" es verdad hoy
       —`cerebros conectados: gemini, extra`, con diez modelos de Gemini
       y los de respaldo— y sigue siendo verdad el día que ponga las
       otras dos claves. En cuanto las ponga, esto vuelve a nombrarlas:
       es una línea. Estas dos claves, `hero.*`, están además sin usar
       desde que la portada nueva pinta `land.*`; se arreglan igual para
       que no queden de trampa para el siguiente que busque la frase. */
    "hero.sub":
      "Varios motores de IA en el mismo sitio. Kairo elige el que toca para cada cosa, y cuando la pregunta es gorda les pregunta a varios y te da una sola respuesta.",
    "try.hint": "Pruébalo aquí mismo. Sin cuenta y sin tarjeta.",
    /* QUIEN ESCRIBE AQUÍ NO HA LEÍDO NADA DE LA PÁGINA.
       La página entera habla de una IA, pero esta caja está desde el
       26-11 en las cinco páginas de intención además de la portada, y
       es el primer sitio donde alguien escribe: llega buscando "cómo
       recurrir una multa", escribe y se cree la respuesta. Decir quién
       contesta no cuesta nada y es verdad. Va debajo del cuadro, no
       arriba, porque arriba se lee antes de escribir y aquí se lee
       mientras se escribe y al leer la respuesta. */
    "try.ia":
      "Te contesta Kairo, una IA. Puede equivocarse: comprueba lo que importe.",
    "try.busy": "Pensando…",
    "try.left": "Te quedan {n} pruebas gratis.",
    "try.none":
      "Se acabaron las pruebas gratis. Crea una cuenta y te llevas {n} créditos de regalo, que dan para un Mega-Prompt entero.",
    "try.error": "No he podido contestar. Prueba otra vez en un momento.",
    /* CUANDO NO QUEDA NINGÚN MOTOR, Y NO ES LO MISMO QUE UN FALLO SUELTO.
       El 20-11 la prueba de la portada se cayó con los cuatro intentos
       agotados —gemini:429 dos veces y el respaldo otras dos— y el
       visitante veía "prueba otra vez en un momento", que ese día era
       FALSO: una cuota diaria agotada no vuelve en un momento. Quien lo
       leyó reintentó dos veces, falló dos veces y se fue pensando que
       Kairo no funciona. El chat con cuenta ya distinguía este caso
       (`err.cuotaDia`); la caja de la portada, no. */
    "try.saturado":
      "Ahora mismo estoy a tope y no puedo contestar: no es tu pregunta, es que se ha agotado la cuota de hoy. Vuelve dentro de un rato o mañana, que se renueva sola.",
    "try.cta": "Seguir en Kairo · {n} créditos de regalo",
    "try.s1": "¿Puedo recurrir una multa de 200 € por exceso de velocidad?",
    "try.s2": "Explícame la fotosíntesis como si tuviera 15 años",
    "try.s3": "Escríbeme un correo para pedir un día libre",
    "hero.cta": "Empezar gratis",
    "hero.cta2": "Ver cómo funciona",
    "hero.note": "Sin tarjeta. {n} créditos gratis cada día.",

    /* PORTADA DE ASISTENTE, NO DE AGENTE.
       Antes el titular era «la IA que trabaja cuando tú no», que es
       lo que promete un agente. Kairo es un asistente: le preguntas y
       te contesta bien, con fuentes. Eso es lo que se vende ahora. */
    "land.kicker": "Varios motores de IA — un solo asistente",
    "land.title1": "Pregunta lo que sea.",
    "land.title2": "Kairo lo",
    "land.titleAccent": "comprueba",
    "land.title3": "antes de contestarte.",
    "land.sub": "Un asistente que busca en fuentes fiables cuando hace falta, te dice de dónde sale cada dato y te contesta claro. Lo sencillo, al momento.",
    "land.cta2": "Probarlo sin cuenta",
    "land.you": "Tú",
    "land.exQ": "¿Puedo recurrir una multa de 200 € por exceso de velocidad?",
    "land.exA1a": "Sí. Tienes",
    "land.exA1b": "20 días naturales",
    "land.exA1c": "desde que te la notifican para presentar alegaciones",
    "land.exA2": "Ojo: si pagas en esos 20 días te descuentan la mitad (100 €), pero entonces renuncias a recurrir",
    "land.exA3": "Lo que más se suele mirar: que el radar tuviera la verificación al día y que la foto identifique bien el coche.",
    "land.oficial": "oficial",
    "land.howTitle": "Cómo contesta",
    "land.p1t": "Busca cuando hace falta, y solo entonces",
    "land.p1d": "Si preguntas cuánto es el 15 % de 240, te lo dice al momento. Si preguntas por una ley, un precio o alguien famoso, lo mira antes de contestar.",
    "land.p2t": "Cada dato, con su fuente al lado",
    "land.p2d": "Prefiere webs oficiales y medios serios, y te pone de dónde sale cada cifra para que lo compruebes tú si quieres.",
    "land.p3t": "No te da la razón por darla",
    "land.p3d": "Si la pregunta parte de algo falso, te lo dice. Y si le corriges, lo vuelve a mirar en vez de pedirte perdón y cambiar de opinión.",
    "land.insideTitle": "Qué tiene dentro",
    "land.insideSub": "Cuatro cosas, hechas bien. Kairo elige por ti el modelo que mejor va para cada pregunta.",
    "land.chatD": "Pregúntale lo que sea. Rápido para lo sencillo; Forja para pensarlo más; MEGA junta tres modelos y te da una sola respuesta.",
    "land.paperworkD": "Le subes una multa, una beca o un contrato y te explica qué es, qué tienes que hacer y hasta cuándo. Y te avisa antes de que venza.",
    "land.gistD": "Pegas un vídeo o un enlace y te sale el resumen por partes, con los minutos para ir a lo que te interesa.",
    "land.codeD": "Le dices qué herramienta necesitas y te la escribe: un archivo que se abre con doble clic, sin instalar nada.",
    "land.pricingTitle": "Precios",

    "brains.title": "Tres cerebros. Una sola IA.",
    "brains.sub":
      "No eliges modelo porque no deberías tener que saber cuál es mejor. Kairo lo decide en milisegundos según lo que le pides.",
    "brains.claude": "Código y textos largos",
    "brains.claudeDesc":
      "Programar, depurar y analizar documentos de cientos de páginas sin perder el hilo.",
    "brains.gemini": "Velocidad e imagen",
    "brains.geminiDesc":
      "Respuestas instantáneas para lo del día a día, y leer vídeos e imágenes.",
    "brains.gpt": "Razonamiento y voz",
    "brains.gptDesc":
      "Problemas en varios pasos, matemáticas y conversación hablada natural.",
    "brains.note": "¿Y si quieres los tres a la vez? Ese es el Mega-Prompt.",

    "features.title": "Lo que Kairo hace y los demás no",
    "features.sub": "Seis cosas que cambian cómo trabajas con una IA.",
    "features.paperwork": "Paperwork",
    "features.paperworkDesc":
      "Súbele una multa, una beca o un contrato. Te dice qué es, qué tienes que hacer y hasta cuándo —y te avisa una semana antes, tres días antes, el día de antes y el mismo día. Si enlazas Telegram te llega al móvil sin que entres a mirar; si no, te espera dentro.",
    "features.gist": "Gist",
    "features.gistDesc":
      "Pega un vídeo de YouTube o un enlace y te sale el resumen parte por parte, con los minutos para saltar a lo que te interesa. Y un chat al lado para lo que no te haya quedado claro.",
    "features.mentes": "Mentes",
    "features.mentesDesc":
      "Crea tu propia IA especializada: le das instrucciones y archivos, y responde siempre como tú quieres.",
    "features.mega": "Mega-Prompt",
    "features.megaDesc":
      "Un botón que lanza los tres modelos a la vez y combina lo mejor de cada respuesta. Para cuando acertar importa de verdad.",
    "features.coworks": "Co-Works",
    "features.coworksDesc":
      "Encargos con hora. Kairo se despierta solo, lo hace y te deja el resultado esperándote: el resumen de la mañana, el repaso de las cinco, vigilar que algo no se caiga.",
    "features.team": "Team",
    "features.teamDesc":
      "Un equipo que contratas: el abogado que revisa contratos, el contable que ordena facturas, el comercial que contesta a tus clientes. Cada uno sabe de lo suyo y se acuerda de lo tuyo.",
    "features.code": "Code",
    "features.codeDesc":
      "Dile qué herramienta necesitas y te la escribe delante. Sale un archivo que se abre con doble clic: sin instalar nada, sin cuentas y sin internet una vez lo tengas.",
    "features.connect": "Conectores",
    "features.connectDesc":
      "Drive, Gmail, Calendar y GitHub. Kairo trabaja con tus cosas, no con copias pegadas a mano.",
    "features.ages": "Modo adolescente y adulto",
    "features.agesDesc":
      "Tu fecha de nacimiento decide cómo te contesta: de 13 a 17 años la moderación es bastante más estricta que la de un adulto. Los perfiles para menores de 13, que crea y supervisa un adulto de la familia, están en camino.",

    "pricing.title": "Precios claros, sin sorpresas",
    "pricing.sub":
      "Pagas por lo que gastas, y siempre ves cuánto cuesta antes de pulsar.",
    "pricing.monthly": "Mensual",
    "pricing.yearly": "Anual",
    "pricing.save": "2 meses gratis",
    "pricing.month": "/mes",
    "pricing.year": "/año",
    "pricing.popular": "El más elegido",
    "pricing.free": "Free",
    "pricing.freeDesc": "Para probarlo sin compromiso",
    "pricing.plus": "Kairo+",
    "pricing.plusDesc": "Para el día a día",
    "pricing.supreme": "Supreme",
    "pricing.supremeDesc": "Cuando Kairo es tu herramienta de trabajo",
    "pricing.seeAll": "Ver qué incluye cada plan →",
    "pricing.ctaFree": "Empezar gratis",
    "pricing.ctaPaid": "Elegir plan",
    /* EL ÚNICO ARGUMENTO QUE NO TIENE NINGÚN COMPETIDOR, Y ESTABA ESCRITO
       COMO UNA DISCULPA (02-12).
       Decía "¿Y si me quedo sin créditos?" y debajo, en letra pequeña, el
       dato que de verdad distingue a Kairo: los paquetes no caducan. O sea
       que lo único que ninguno de los cuatro grandes ofrece —usar esto sin
       suscribirse— estaba contado como el remedio de un apuro.
       Lo que se dice ahora es lo mismo y es verdad, medido: el plan gratuito
       da sus créditos cada día sin tarjeta, y los comprados "no caducan ni se
       pisan con la recarga", que es literal de la migración 0006_pagos.sql:186
       —el servidor, no la página—. El {n} lo rellena quien sabe la cifra. */
    "pricing.creditsTitle": "No hace falta suscribirse",
    "pricing.creditsSub":
      "El plan gratuito da {n} créditos cada día, sin tarjeta. Y si un mes te quedas corto, compras un paquete suelto: no caducan y la recarga diaria no te los pisa.",

    "footer.legal": "Aviso legal",
    "footer.privacy": "Privacidad",
    "footer.cookies": "Cookies",
    "footer.terms": "Términos",
    "footer.rights": "Todos los derechos reservados.",

    /* EL LEMA, QUE NO ES EL TITULAR. (Suyo, 06-11.)

       Aquí ponía otra vez "la IA que trabaja cuando tú no", que es
       la frase del titular. Repetir el titular en el pie no dice
       nada nuevo: quien llega abajo ya la ha leído, y lo único que
       aprende es que no había nada más que contar.

       El lema es otra cosa. El titular vende lo que hace el
       producto; el lema dice por qué se llama así. Kairós es la
       palabra griega para el momento oportuno —no el tiempo que
       pasa, que ese es jronos, sino el instante en que algo hay que
       hacerlo— y resulta que es exactamente lo que vende Kairo:
       avisarte de la multa antes de que venza, no después. */
    "footer.lema": "El momento justo.",
    "footer.origen": "Kairós, en griego: el instante en que algo hay que hacerlo.",

    /* Y las dos columnas del pie, del 01-11. La de la izquierda es el
       único camino que hay desde la web a las cinco páginas de
       intención: estaban las cinco en el `sitemap.xml` y no se llegaba a
       ninguna desde ninguna parte, o sea que existían para Google y no
       para un visitante. Veintiún días así.
       Los nombres son cortos a propósito: en el pie no cabe un titular,
       y lo que tiene que reconocerse es el problema —"Multas"—, no la
       promesa.
       `footer.tagline` se cae aquí: era la frase que él ha sustituido por
       el lema, y ya no la usa nadie —comprobado en `SiteHeader.tsx`, que
       pinta `lema`, `origen` y estas siete—. */
    "footer.solves": "Lo que resuelve",
    "footer.legalTitle": "Legal",
    "footer.multas": "Multas",
    "footer.cartas": "Cartas de Hacienda",
    "footer.contratos": "Contratos",
    "footer.app": "Crear una app",
    "footer.sinSuscripcion": "Sin suscripción",
    "footer.avisos": "Avisos de plazos",

    "app.newChat": "Nuevo chat",
    "app.chats": "Chats",
    "app.mentes": "Mentes",
    "app.team": "Team",
    "app.coworks": "Co-Works",
    "app.connectors": "Conectores",
    "app.settings": "Ajustes",
    "app.credits": "créditos",
    "app.today": "Hoy",
    "app.week": "Últimos 7 días",
    "app.earlier": "Antes",
    "slider.title": "¿Cuánto vas a usar Kairo?",
    "slider.sub": "Mueve la bolita y te digo qué plan te hace falta.",
    "slider.credits": "créditos al mes",
    "slider.creditsDay": "créditos al día",
    "slider.questionsDay": "preguntas normales al día",
    "slider.fastDay": "preguntas rápidas al día",
    "slider.questions": "preguntas normales",
    "slider.councils": "consejos de las 3 IAs",
    "slider.fast": "preguntas rápidas",
    "slider.perMonth": "al mes con {p}",
    "slider.freePrice": "gratis, sin tarjeta",
    "slider.freeNote": "No se acumulan: cada día vuelves a tener {n}. Solo con Rápido y Estándar.",
    "slider.start": "Empezar gratis",
    "slider.choose": "Elegir {p}",
    "app.costChip": "· {n} créditos",
    "app.costChipOne": "· {n} crédito",
    "app.continue": "Seguir con",
    "time.now": "ahora mismo",
    "time.min": "hace {n} min",
    "time.hour": "hace {n} h",
    "time.yesterday": "ayer",
    "time.day": "hace {n} días",
    "app.greeting": "¿En qué trabajamos hoy?",
    "app.greetingName": "¿En qué trabajamos, {n}?",
    "app.greetingBack": "¿Por dónde seguimos, {n}?",
    "chat.rename": "Cambiar el nombre",
    "chat.toBottom": "Bajar al final",
    "chat.coworkAsk": "¿Quieres que lo haga solo, {cuando}?",
    "chat.coworkWatch": "¿Quieres que esté pendiente y te avise?",
    "chat.coworkMake": "Crear Co-Work",
    "chat.retry": "Reintentar",
    "chat.videoAsk": "Es un vídeo de YouTube. ¿Te lo cuento parte por parte?",
    "chat.videoLead": "Lo veo entero y te cuento qué pasa en cada tramo, con los minutos para que puedas saltar. Tarda hasta un minuto.",
    "chat.videoEs": "Sí, en español",
    "chat.videoOriginal": "Sí, en el idioma del vídeo",
    "chat.videoNo": "No, contéstame sin verlo",
    "chat.videoWorking": "Viendo el vídeo entero…",
    "buscar.auto": "Buscar: auto",
    "buscar.siempre": "Buscar: siempre",
    "buscar.nunca": "Buscar: no",
    "buscar.corto.auto": "Auto",
    "buscar.corto.siempre": "Siempre",
    "buscar.corto.nunca": "No",
    "buscar.ayuda": "Si Kairo te contesta con datos viejos, ponlo en «siempre». En «no» contesta ya, sin esperar a buscar.",
    "chat.videoDemo": "Para ver vídeos hace falta tu cuenta: en la demostración no puedo abrirlos.",
    "chat.videoSaved": "Guardado en Gist",
    "chat.videoFailed": "No he podido con ese vídeo. Tiene que ser público y no demasiado largo.",
    "chat.delete": "Borrar",
    "chat.deleteAsk": "¿Borrar?",
    "chat.yes": "Sí",
    "chat.no": "No",
    "chat.empty": "Tus chats aparecerán aquí en cuanto escribas el primero.",
    "app.placeholder": "Escribe aquí...",
    "app.placeholderChat": "Pregunta a Kairo",
    "app.unlimited": "Sin límite",
    "codeBar.back": "Volver a Kairo",
    "codeBar.new": "Nueva app",
    "codeBar.title": "Tus apps",
    "codeBar.empty": "Las apps que hagas con Code aparecerán aquí.",
    "codeBar.delete": "Borrar app",
    "codeBar.deleteAsk": "¿Borrar esta app?",
    "app.disclaimer": "Kairo es una IA y puede equivocarse. Comprueba lo importante.",
    "app.attach": "Adjuntar archivo",
    "app.voice": "Dictar",
    "app.stopVoice": "Dejar de escuchar",
    "app.listening": "Te escucho… habla",
    "app.micDenied":
      "No tengo permiso para el micrófono. Ábrelo en el candado de la barra de direcciones y vuelve a intentarlo.",
    "app.send": "Enviar",
    "app.copy": "Copiar",
    "auth.showPass": "Ver la contraseña",
    "auth.hidePass": "Ocultar la contraseña",
    "app.read": "Leer en voz alta",
    "app.sources": "Fuentes",
    "app.edit": "Editar la pregunta",
    "pensar.buscando": "Buscando en internet",
    "app.gist": "Gist",
    "app.code": "Code",
    "old.title": "Este no es el Kairo publicado.",
    "old.body": "Has entrado por la dirección de un despliegue concreto, y esas se quedan congeladas con los ajustes que había al construirlas: claves, modelos, todo. Lo que veas aquí puede no ser lo que hay de verdad.",
    "old.go": "Ir al bueno",
    "code.lead": "Dime qué herramienta quieres y te la escribo delante. Sale un archivo que se abre con doble clic: sin instalar nada, sin cuentas y sin internet una vez lo tengas.",
    "code.placeholder": "Una calculadora de notas con la media ponderada…",
    "code.go": "Hazla",
    "code.working": "Escribiendo…",
    "code.writing": "Escribiendo la app. Tarda un poco: es un archivo entero.",
    "code.fixing": "Leyendo el error y corrigiendo…",
    "code.changeAsk": "¿Qué le cambio? Por ejemplo: ponle modo oscuro",
    "code.change": "Cambiar",
    "code.changing1": "Leyendo tu app",
    "code.changing2": "Haciendo el cambio",
    "code.changing3": "Comprobando que lo demás sigue igual",
    "code.f.piensa1": "Pensando la app",
    "code.f.piensa2": "Decidiendo cómo montarla",
    "code.f.empieza1": "Empezando el archivo",
    "code.f.empieza2": "Poniendo los cimientos",
    "code.f.estilo1": "Dándole estilo",
    "code.f.estilo2": "Eligiendo los colores",
    "code.f.estilo3": "Cuadrando el diseño",
    "code.f.pantalla1": "Montando la pantalla",
    "code.f.pantalla2": "Colocando los botones",
    "code.f.pantalla3": "Escribiendo el HTML",
    "code.f.logica1": "Escribiendo la lógica",
    "code.f.logica2": "Haciendo que funcione",
    "code.f.logica3": "Atando los botones a lo que hacen",
    "code.f.casi1": "Rematando",
    "code.f.casi2": "Últimos detalles",
    "code.f.casi3": "Ya casi",
    "code.said": "Esto es lo que ha contestado.",
    "code.cost": "Cuesta {n} créditos.",
    "code.try": "Si no se te ocurre nada:",
    "code.ex1": "Una calculadora de notas: añado asignaturas con su nota y sus créditos y me da la media ponderada.",
    "code.ex2": "Un contador de gastos del mes: apunto lo que gasto, lo agrupo por tipo y veo el total.",
    "code.ex3": "Un cronómetro de estudio de 25 minutos con descansos de 5 y una cuenta de cuántos llevo.",
    "code.editor": "El código",
    "code.preview": "Funcionando",
    "code.download": "Descargar",
    "code.another": "Hacer otra",
    "code.appBroke": "La app ha dado un error al ejecutarse:",
    "code.fix": "Que lo arregle",
    "code.failed": "No he podido escribirla. Inténtalo otra vez.",
    "code.tooSlow": "Se ha pasado del tiempo escribiendo. No es que no sepa: es que el modelo va lento. Pasa casi siempre con los modelos gratis, que van en cola.",
    "code.shorter": "Hazla más corta",
    "code.noFile": "No me ha devuelto un archivo, sino texto. Léelo abajo: a veces es que falta algo por decidir. Prueba a pedírselo más concreto.",
    "code.note": "Esto corre en tu navegador, no en ningún servidor: lo que escribas aquí no sale de tu ordenador. Son apps de un archivo; para un proyecto de verdad, con librerías y compilación, hace falta un generador en tu ordenador.",
    "app.paperwork": "Paperwork",
    "gist.lead": "Pega un enlace y te quedan los apuntes. Un vídeo de YouTube lo ve entero; un artículo o la ficha de un libro, los lee. Y se queda guardado para cuando vuelvas.",
    "gist.placeholder": "Pega aquí el enlace…",
    "gist.go": "Resumir",
    "gist.working": "Leyendo…",
    "gist.workingVideo": "Viendo el vídeo entero. Puede tardar un minuto.",
    "gist.workingWeb": "Abriendo la página y leyéndola.",
    "gist.empty": "Todavía no tienes ninguna ficha. Prueba con un vídeo de YouTube o con un artículo largo.",
    "gist.badUrl": "Eso no parece un enlace. Tiene que empezar por https://",
    "gist.failed":
      "No he podido con ese enlace. Puede ser que el vídeo sea privado, que tenga restricción de edad, o que la página no se deje leer desde fuera.",
    "gist.quotaDay":
      "Google ha cortado por hoy: se ha agotado la cuota gratuita del día. Mañana vuelve sola. No te he cobrado nada.",
    "gist.quotaMinute": "Demasiadas seguidas. Espera un minuto y vuelve a darle.",
    "gist.busy": "El modelo está saturado ahora mismo. Prueba otra vez en un par de minutos.",
    "gist.noText":
      "Lo ha visto pero no ha devuelto nada escrito. Suele pasar con vídeos muy largos: prueba con uno más corto.",
    "gist.noKey": "Esto necesita la clave de Gemini puesta en el servidor.",
    "gist.noCredits": "No te quedan créditos suficientes.",
    "gist.needsMigration": "Falta por ejecutar la migración 0008 en Supabase. Hasta entonces, las fichas no se pueden guardar.",
    "gist.points": "Lo importante",
    "gist.another": "Resumir otro",
    "gist.open": "Abrir el original",
    "gist.ask": "Preguntar sobre esto",
    "gist.copy": "Copiar",
    "gist.copied": "Copiado",
    "gist.download": "Descargar",
    "gist.delete": "Borrar la ficha",
    "gist.video": "Vídeo",
    "gist.web": "Página",
    "gist.count": "{n} guardadas",
    "gist.lang": "¿En qué idioma lo quieres?",
    "gist.langEs": "En español",
    "gist.langOriginal": "En el idioma del vídeo",
    "gist.workingParts": "Viendo el vídeo entero y contándolo por partes. Puede tardar un minuto.",
    "gist.parts": "El vídeo, parte por parte",
    "gist.partsLead": "Dale al minuto para saltar a ese momento del vídeo.",
    "gist.mini": "Pregúntale sobre esto",
    "gist.miniPlaceholder": "¿Qué dice en el minuto 4? ¿Esto es verdad?",
    "gist.miniLead": "Se lo pregunto con el resumen delante. La conversación te queda guardada en el chat.",
    "gist.miniFailed": "No he podido contestar. Inténtalo otra vez.",
    "apunte.demo": "Esto es una demostración: para preguntarle hace falta tu cuenta.",
    "paper.miniPlaceholder": "¿Puedo pagarlo a plazos? ¿Qué pasa si lo recurro?",
    "paper.miniLead": "Se lo pregunto con el papel delante. La conversación te queda guardada en el chat. No es un consejo legal.",
    "gist.demoCard": "Esta ficha es de ejemplo, para que veas cómo queda.",
    "paper.lead": "Hazle una foto a cualquier papel que te llegue —una multa, una carta del banco, un contrato, la póliza— y te digo qué es, qué quieren, cuánto y para cuándo. Lo que corre, arriba.",
    "paper.pick": "Elegir la foto o el PDF",
    "paper.notePlaceholder": "Algo que deba saber (opcional)",
    "paper.go": "Mirarlo",
    "paper.working": "Mirándolo…",
    "paper.workingLong": "Leyendo el papel y buscando el plazo.",
    "paper.privacy": "El papel no se guarda: se lee para sacar esto y se tira. Queda la ficha, no el documento.",
    "paper.empty": "Aquí no hay nada. Sube el primer papel y deja de tener eso en la cabeza.",
    "paper.badFile": "Aquí van fotos o PDF del papel. Un .txt no me vale.",
    "paper.failed": "No he podido leer ese papel. Prueba con una foto más nítida.",
    "paper.want": "Qué quieren",
    "paper.amount": "Cuánto",
    "paper.orElse": "Si no haces nada",
    "paper.steps": "Qué hacer",
    "paper.draft": "Borrador de respuesta",
    "paper.markDone": "Marcar como hecho",
    "paper.isDone": "Hecho",
    "paper.done": "Hechos",
    "paper.noDate": "Sin plazo",
    "paper.today": "Hoy es el último día",
    "paper.inDays": "Faltan {n} días",
    "paper.late": "Se pasó hace {n} días",
    "paper.notLegal": "Esto no es asesoramiento legal ni fiscal: es lo que pone el papel, explicado. Si hay dinero serio de por medio, que lo vea un profesional.",
    "app.sinIa": "Esto es el modo demo: no hay ninguna IA detrás todavía.",
    "file.attach": "Adjuntar un archivo",
    "err.archivos":
      "Ninguno de los cerebros conectados sabe leer imágenes ni PDF. Quita el archivo y pregunta, o conecta la clave de Gemini.",
    "file.drop": "Suelta aquí los archivos",
    "file.reading": "Preparando el archivo…",
    "file.remove": "Quitar",
    "file.tooMany": "Como mucho {n} archivos por mensaje.",
    "file.badType": "«{f}» no vale. Acepto imágenes, PDF y archivos de texto (.txt, .md, .csv).",
    "file.tooBig": "«{f}» pesa demasiado. Las fotos las encojo yo; un PDF tiene que bajar de 3 MB.",
    "file.broken": "No he podido leer «{f}».",
    "file.notKept": "Los archivos no se guardan: se leen para responder y ya está.",
    "app.cancel": "Cancelar",
    "app.saveAsk": "Guardar y preguntar",
    "app.moreSources": "Ver {n} más",
    "app.searched": "Buscó:",
    "app.stopRead": "Parar",
    "chat.sinBusquedaCuota":
      "No he podido buscar en internet: se ha agotado la cuota de hoy. Lo de abajo sale de lo que recuerdo y puede estar desfasado.",
    "chat.sinBusqueda":
      "No he podido buscar en internet ahora mismo. Lo de abajo sale de lo que recuerdo y puede estar desfasado.",
    "chat.verQuePasa": "Ver qué pasa",
    "chat.guardado": "Guardado en mi memoria:",
    "chat.verMemoria": "Ver memoria",

    /* La página de memoria. Estaba entera escrita a pelo en castellano:
       un usuario con la interfaz en inglés se la encontraba en español de
       golpe. El tope de 200 no es un número inventado aquí: es el que
       levanta `limitar_recuerdos()` en la base de datos. */
    "mem.title": "Memoria",
    "mem.lead":
      "Lo que Kairo sabe de ti y usa en cada respuesta. Todo lo de aquí lo has dicho tú: en el chat, escribiendo",
    "mem.leadQuote": "«recuerda que…»",
    "mem.leadEnd": ", o a mano aquí abajo. Kairo no apunta nada por su cuenta.",
    "mem.missing": "Falta montar la memoria en tu base de datos: pega",
    "mem.missingEnd": "en Supabase → SQL Editor → Run.",
    "mem.demo":
      "Esto es una demostración: los recuerdos de abajo son de ejemplo y no se guarda nada.",
    "mem.addLabel": "Añadir algo que quieras que recuerde",
    "mem.addPlaceholder": "Soy alérgico al marisco",
    "mem.add": "Añadir",
    "mem.tooMany": "Has llegado al máximo de 200. Borra alguno para añadir otro.",
    "mem.noMigration": "Falta pegar la migración 0012_memoria.sql en Supabase.",
    "mem.notSaved": "No se ha podido guardar.",
    "mem.already": "Eso ya lo sabía.",
    "mem.nothing": "Todavía no sé nada de ti",
    "mem.one": "1 cosa",
    "mem.many": "{n} cosas",
    "mem.forgetAll": "Olvidarlo todo",
    "mem.sure": "¿Seguro? Kairo dejará de saber todo lo de esta lista. No se puede deshacer.",
    "mem.sureYes": "Sí, olvidarlo todo",
    "mem.sureNo": "No",
    "mem.loading": "Cargando…",
    "mem.emptyA": "Díselo en el chat:",
    "mem.emptyQuote": "«recuerda que soy de Ceuta»",
    "mem.emptyEnd": "O escríbelo aquí arriba.",
    "mem.save": "Guardar",
    "mem.fix": "Corregir",
    "mem.forget": "Olvidar",
    "mem.demo1": "Me llamo Alonso y soy de Ceuta",
    "mem.demo2": "Estoy estudiando 2º de Bachillerato",
    "mem.demo3": "Prefiero respuestas cortas y al grano",
    "app.copied": "Copiado",
    "app.regen": "Regenerar",
    "app.regenWarn": "Vuelve a costar créditos",
    "app.level": "Nivel",
    "app.auto": "Automático",
    "app.autoDesc": "Kairo mira lo que preguntas y elige por ti",
    "app.autoPicked": "· lo he elegido yo",
    "app.autoNote": "Con Automático, Kairo usa el nivel más barato que resuelva bien tu pregunta. MEGA no lo elige nunca: ese lo pides tú.",
    "app.fast": "Rápido",
    "app.fastDesc": "Para lo del día a día",
    "app.normal": "Normal",
    "app.normalDesc": "Redactar, resumir, explicar",
    "app.forja": "Forja",
    "app.forjaDesc": "Programar, analizar, crear",
    "app.mega": "MEGA",
    "app.megaDesc": "Varios cerebros a la vez, y lo mejor de cada uno",
    "app.cr": "cr",
    "effort.low": "Bajo",
    "effort.mid": "Medio",
    "effort.high": "Alto",
    "effort.extra": "Extra",
    "effort.title": "Esfuerzo",
    "effort.note":
      "El esfuerzo es cuánto se piensa Kairo la respuesta. A más esfuerzo, mejor resultado, más tarda y más gasta.",
    "app.noCredits": "Te has quedado sin créditos",
    "app.noCreditsSub":
      "Se renuevan mañana, o puedes subir de plan y seguir ahora mismo.",
    "app.upgrade": "Subir de plan",
    "app.buyCredits": "Comprar créditos",
    "app.later": "Ahora no",
    "app.creditsLeft": "Créditos disponibles",
    "app.thisMonth": "Gastados este mes",
    "app.renews": "Se renuevan el",
    "app.soon": "Próximamente",
    "app.soonDesc":
      "Esta sección llega en la versión 2. De momento, el chat ya funciona.",
    "app.backToChat": "Volver al chat",
    "app.demo": "Demo · datos de ejemplo",

    "mente.one": "Mente",
    "mente.none": "Sin Mente",
    "mente.noneDesc": "Kairo responde como siempre",
    "mente.manage": "Ver mis Mentes",
    "mente.talkingTo": "Hablas con",
    "mente.lead":
      "Una Mente es tu propia IA especializada. Le escribes unas instrucciones —cómo trabaja, en qué formato quieres las respuestas, qué no debe hacer nunca— y a partir de ahí responde siempre así, sin que tengas que repetírselo en cada mensaje. Es lo que otros llaman GPTs. Con tu plan puedes tener hasta {n}, cada una con su tono, y cambiar de una a otra desde el propio chat.",
    "mente.new": "Crear Mente",
    "mente.edit": "Editar",
    "mente.delete": "Borrar",
    "mente.deleteAsk": "¿Seguro? Esto no se puede deshacer.",
    "mente.use": "Usar en el chat",
    "mente.name": "Nombre",
    "mente.namePh": "Revisor de contratos",
    "mente.desc": "Para qué la quieres",
    "mente.descPh": "Una línea que te recuerde de qué se encarga",
    "mente.instr": "Instrucciones",
    "mente.instrPh":
      "Lees contratos y señalas lo que perjudica a quien firma. Citas la cláusula, la explicas en palabras normales y dices si es negociable.",
    "mente.instrHelp":
      "Háblale como a alguien que entra hoy a trabajar contigo: qué hace, cómo lo hace y qué no debe hacer nunca.",
    "mente.icon": "Icono",
    "mente.tone": "Tono",
    "mente.toneInherit": "El de mis ajustes",
    "mente.save": "Guardar",
    "mente.saving": "Guardando…",
    "mente.cancel": "Cancelar",
    "mente.newTitle": "Nueva Mente",
    "mente.editTitle": "Editar Mente",
    "mente.templates": "Empieza por una de estas",
    "mente.templatesSub": "Se abren rellenadas. Cámbialas a tu gusto antes de guardar.",
    "mente.errName": "Ponle un nombre.",
    "mente.errInstr": "Escríbele unas instrucciones: es lo que la hace distinta.",
    "mente.errLimit": "Has llegado al máximo de {n} Mentes de tu plan. Borra alguna para crear otra.",
    "mente.errDemo": "Esto es la demo: aquí no se guarda nada. Entra con tu cuenta.",
    "mente.errSave": "No se ha podido guardar.",

    "card.code": "Code",
    "card.codeDesc": "Describe una app",
    "card.paperwork": "Paperwork",
    "card.paperworkDesc": "Sube un papel",
    "card.gist": "Gist",
    "card.gistDesc": "Pega un vídeo",
    "card.mentes": "Mentes",
    "card.mentesDesc": "Tu IA a medida",
    "card.cowork": "Co-Works",
    "card.coworkDesc": "Programa algo",

    "theme.toggle": "Cambiar tema",
    "lang.toggle": "Cambiar idioma",
    /* Sin cablear desde el 24-11: el chat era el único sitio que la usaba y
       ahora cuenta `cuota_agotada` como la del día, igual que Paperwork y
       Gist. Se queda escrita, no borrada, por si algún día hace falta un
       tercer grado de cuota que de verdad se arregle esperando un rato. */
    "err.cuota": "Se ha agotado la cuota gratuita. Vuelve a probar dentro de un rato.",
    "err.cuotaMinuto":
      "Has llegado al límite de mensajes por minuto de la capa gratuita. No se ha perdido nada: espera un poco y dale a Reintentar.",
    /* "MAÑANA" ES VERDAD CASI SIEMPRE, Y JUSTO CUANDO NO LO ES, MIENTE EN
       CONTRA (área 4, 03-12).
       La cuota de Gemini se renueva a medianoche del Pacífico, o sea a las
       09:00 en España en invierno (ver conocimiento/limites-y-cuotas.md).
       A quien se queda sin cuota a las 23:00, "mañana" le vale. A quien se
       queda a las 08:30, le faltan TREINTA MINUTOS y se le está diciendo que
       vuelva al día siguiente: la única franja en la que el texto se
       equivoca es la única en la que la persona habría vuelto.
       Y no se puede dar la hora exacta, porque depende de la configuración
       de quien lleva Kairo. Así que se dice la frecuencia, que sí se sabe, y
       se deja el plazo abierto hacia los dos lados. Lo que NO se hace es
       volver al "prueba otra vez en un momento" que se quitó el 20-11: eso
       invitaba a reintentar justo cuando reintentar no sirve. */
    "err.cuotaDia":
      "Se ha agotado la cuota gratuita de hoy. Se renueva una vez al día: puede tocar dentro de un rato o mañana. Tu pregunta queda guardada.",
    "err.espera": "Vuelve a intentarlo en {s} s.",
    "err.clave": "Una de las claves de IA no es válida o ha caducado. Revísalas en Vercel.",
    "err.noSirve":
      "Uno de los modelos de la lista no sirve para chatear: el nombre es de otra cosa (los que acaban en «:batch», por ejemplo). Quítalo de KAIRO_EXTRA_MODELOS en Vercel.",
    "err.vetado":
      "Ese modelo gratuito solo se le sirve a agentes de programación, no a una web. Lo he apartado y he seguido con los demás. Tu clave está bien.",
    "err.sobrecargado": "Los servidores de Gemini están saturados ahora mismo. Lo he reintentado sin suerte: prueba otra vez en unos segundos.",
    "err.sin_tiempo": "No ha dado tiempo: los cerebros del MEGA tardaban más de lo que cabe en una respuesta. No es la cuota y no se te ha cobrado de más. Vuelve a intentarlo, o pregunta algo más corto.",
    "err.modelo": "La IA no ha podido responder. Inténtalo otra vez.",
    "err.tiempo":
      "Se ha acabado el tiempo y la respuesta se ha quedado a medias. Lo escrito está guardado: pídele que siga.",
    "err.bloqueado": "No me ha salido ninguna respuesta. No es por tu pregunta: dale a Reintentar.",
    "err.nivel": "Tu plan no incluye este nivel. Sube de plan para usarlo.",
    "err.sesion": "Se ha cerrado tu sesión. Vuelve a entrar.",
    "err.red": "No he podido conectar. Revisa tu conexión y prueba otra vez.",
    "err.reintentar": "Reintentar",
    "pensar.forjando": "Trabajándolo a fondo",
    "pensar.verificando": "Comprobando el resultado",
    "pensar.leyendo": "Leyendo",
    "pensar.pensando": "Pensando",
    "pensar.profundizando": "Profundizando",
    "pensar.analizando": "Analizando",
    "pensar.redactando": "Redactando",
    "pensar.consultando": "Preguntando a varios cerebros a la vez",
    "pensar.comparando": "Comparando respuestas",
    "pensar.combinando": "Combinando lo mejor de cada una",
    "pensar.eligiendo": "Eligiendo el mejor modelo",
    "pensar.entendiendo": "Entendiendo lo que me pides",
    "pensar.ordenando": "Ordenando las ideas",
    "pensar.repasando": "Repasando la respuesta",
    "pensar.atando": "Atando cabos",
    "pensar.leyendoFuentes": "Leyendo las fuentes",
    "pensar.periodicos": "Mirando periódicos y webs",
    "pensar.contrastando": "Contrastando lo que dicen",
    "pensar.comprobandoDatos": "Comprobando los datos",
    "pensar.unaVuelta": "Dándole una vuelta más",
    "pensar.afinando": "Afinando los detalles",
    "pensar.casi": "Ya casi está",
    "menu.open": "Abrir menú",
    "menu.close": "Cerrar menú",
    "cw.lead":
      "Un Co-Work es un encargo con hora. Llega la hora y se hace solo, estés o no delante, y te deja el resultado esperándote.",
    "cw.new": "Nuevo Co-Work",
    "cw.type": "¿Qué tipo de encargo?",
    "cw.typeBrief": "Daily Brief",
    "cw.typeBriefDesc": "Busca cada día las novedades de tus temas y te deja el resumen con sus fuentes.",
    "cw.typeSalud": "Vigilante",
    "cw.typeSaludDesc":
      "Comprueba cada día que todo siga en pie: que Supabase responde, que no se ha pausado, que no falta ninguna migración ni ninguna clave. Solo te escribe cuando algo va mal.",
    "cw.saludWatches": "Vigila que Supabase, la base de datos y los cerebros sigan en pie",
    "cw.free": "No gasta créditos",
    "cw.cost": "{n} créditos al día",
    "cw.name": "Nombre",
    "cw.namePh": "Mi resumen de la mañana",
    "cw.topics": "¿De qué quieres que te informe?",
    "cw.topicsPh": "IA, GTA 6, ofertas de PS5, Real Madrid",
    "cw.topicsHelp": "Sepáralos por comas. Cuanto más concreto, mejor sale.",
    "cw.hour": "¿A qué hora?",
    "cw.hourHelp":
      "Es la hora a partir de la que se hace. El reloj que despierta a Kairo pasa cada pocas horas, así que puede salir algo más tarde; nunca antes.",
    "cw.hourHelpLate":
      "Es la hora a partir de la que se hace, y a estas horas conviene saber una cosa: el reloj pasa cada pocas horas, así que si la siguiente pasada cae después de medianoche, este encargo salta al día siguiente. Si te importa tenerlo cada día sin falta, ponlo por la mañana.",
    "cw.everyDayAt": "Todos los días a partir de las {h}:00",
    "cw.create": "Crear",
    "cw.save": "Guardar",
    "cw.cancel": "Cancelar",
    "cw.on": "Encendido",
    "cw.off": "Apagado",
    "cw.onlyOneFree": "En el plan gratis puedes tener un Co-Work. Con Kairo+ son cinco, y con Supreme veinticinco.",
    "cw.search": "Que busque en internet antes de escribir",
    "cw.searchHelp": "Para encargos que necesiten datos de hoy: precios, noticias, normativa. Tarda unos segundos más y gasta unos céntimos cada vez que se ejecuta. Si lo que le pides se contesta sin mirar nada fuera, déjalo apagado.",
    "cw.test": "Probar ahora",
    "cw.testing": "Buscando y escribiendo...",
    "cw.delete": "Borrar",
    "cw.edit": "Editar",
    "cw.never": "Todavía no se ha ejecutado",
    "cw.lastRun": "Última vez: {f}",
    "cw.empty": "Aún no tienes ninguno. Créalo y mañana te estará esperando.",
    "cw.result": "Lo último que te dejó",
    "cw.noResult": "Todavía no hay nada. Pulsa «Probar ahora» y lo ves al momento.",
    "cw.openChat": "Seguir preguntando en el chat",
    "cw.stateOk": "Hecho",
    "cw.stateError": "No se pudo",
    "cw.stateNoCredits": "Sin créditos ese día",
    "cw.stateRunning": "Haciéndose ahora",
    "cw.alreadyToday": "Lo de hoy ya estaba hecho. Aquí lo tienes.",
    "cw.inProgress": "Se está haciendo ahora mismo. Vuelve en un minuto y estará aquí.",
    "cw.failed": "No ha podido hacerse. Inténtalo de nuevo en un rato.",
    "cw.noCredits": "No te quedan créditos suficientes.",
    "cw.limit": "Has llegado al máximo de {n} Co-Works de tu plan.",
    "cw.needsMigration":
      "Falta pegar una migración en Supabase. Hasta que la pegues, esto no se puede guardar.",
    "cw.needsKey":
      "Falta la variable SUPABASE_SERVICE_ROLE_KEY en Vercel. Sin ella, Kairo no puede ejecutar nada por su cuenta.",
    "cw.demo": "En modo demo no se pueden crear: esto es un ejemplo de cómo se ven.",
    "cw.howTitle": "¿Y quién lo despierta?",
    "cw.how":
      "Un reloj pasa a despertar a Kairo y hace lo que toque. Con el de GitHub activado pasa varias veces al día, aunque no a horas fijas: el encargo sale desde la hora que pusiste, normalmente en las horas siguientes, y nunca antes —y si lo pones de noche, puede saltar al día siguiente—. Si solo tienes el de Vercel, sale a primera hora de la mañana. Por eso un Co-Work es «a partir de» una hora y no «a esa hora en punto»: preferimos decírtelo a que lo descubras esperando.",
    "auth.emailLabel": "Correo electrónico",
    "auth.passLabel": "Contraseña",
    "auth.nameLabel": "¿Cómo te llamas?",
    "auth.birthLabel": "Fecha de nacimiento",
    "auth.birthHelp": "Nos dice qué modo de Kairo te corresponde. No se muestra a nadie.",
    "auth.loginTitle": "Entra en Kairo",
    "auth.loginSub": "Tus chats, tus Mentes y tus créditos, donde los dejaste.",
    "auth.loginCta": "Entrar",
    "auth.google": "Continuar con Google",
    "auth.or": "o",
    "auth.noAccount": "¿Aún no tienes cuenta?",
    "auth.goRegister": "Créala gratis",
    "auth.haveAccount": "¿Ya tienes cuenta?",
    "auth.goLogin": "Entrar",
    "auth.registerTitle": "Crea tu cuenta",
    /* **Hecho por él el 06-11, y era lo que le pedimos el 30-10.** Esta
       clave llevaba la cifra escrita a mano porque la pinta
       `(auth)/registro/page.tsx` y `(auth)/` no se toca sin su permiso: para
       que leyera `CREDITOS_PLAN` hacía falta un `{n}` aquí y un `.replace()`
       allí, y el `.replace()` era suyo. Ya está puesto, así que esta frase
       dejó de poder envejecer: hoy dice 40 porque el plan son 40. */
    "auth.registerSub": "{n} créditos gratis cada día. Sin tarjeta.",
    "auth.registerCta": "Crear cuenta",
    "auth.terms": "Al crear la cuenta aceptas los términos y la política de privacidad.",
    "auth.checkTitle": "Revisa tu correo",
    "auth.checkSub": "Te hemos enviado un enlace para confirmar la cuenta. Ábrelo y vuelve aquí.",
    "auth.welcomeTitle": "Una cosa más",
    "auth.welcomeSub": "Necesitamos tu fecha de nacimiento para ajustar Kairo a tu edad. Solo se pregunta una vez.",
    "auth.welcomeCta": "Entrar en Kairo",
    "auth.logout": "Cerrar sesión",
    "auth.working": "Un momento...",
    "auth.errGeneric": "Algo ha fallado. Inténtalo otra vez.",
    "auth.errCredentials": "Ese correo o esa contraseña no son correctos.",
    "auth.errBirth": "Revisa la fecha de nacimiento.",
    "auth.errTooYoung": "Todavía no puedes usar Kairo con menos de 13 años. Los perfiles para menores, que crea y supervisa un adulto de la familia, están en camino: hasta entonces no hay forma de darte de alta, y preferimos decírtelo a dejarte dando vueltas.",
    "auth.errPass": "La contraseña necesita al menos 8 caracteres.",
    "auth.errGoogle": "Entrar con Google no está disponible todavía. Usa tu correo.",
    "auth.errUnconfirmed":
      "Tu contraseña es correcta, pero falta confirmar el correo. Abre el enlace que te enviamos y vuelve aquí.",
    "auth.errTooMany": "Demasiados intentos seguidos. Espera un minuto y vuelve a probar.",
    "auth.errOffline":
      "No se ha podido conectar con el servidor. Comprueba tu conexión; si sigue igual, la dirección del servidor está mal configurada.",
    "auth.errExists": "Ese correo ya tiene cuenta. Entra con tu contraseña o recupérala.",
    "auth.errEmail": "Esa dirección de correo no es válida. Revísala.",
    "auth.errSignupOff": "El registro está cerrado ahora mismo.",
    "auth.errLinkDead": "Ese enlace ya no vale: ha caducado o se ha usado. Pide otro.",
    "auth.errServer": "El servidor no responde bien en este momento. No es cosa tuya: prueba dentro de un minuto.",
    "auth.triedHost": "Ha intentado conectar con:",
    "auth.seeDiagnosis": "ver diagnóstico",
    "auth.resendCta": "Reenviarme el enlace de confirmación",
    "auth.resendDone": "Enlace enviado. Mira tu correo, y también la carpeta de spam.",
    "auth.forgot": "¿Has olvidado la contraseña?",
    "auth.resetTitle": "Recupera tu contraseña",
    "auth.resetSub": "Escribe tu correo y te enviamos un enlace para cambiarla.",
    "auth.resetCta": "Enviarme el enlace",
    "auth.resetDone": "Enlace enviado",
    "auth.resetDoneSub":
      "Si ese correo tiene cuenta, el enlace ya va de camino. Mira también la carpeta de spam.",
    "auth.newPassTitle": "Elige una contraseña nueva",
    "auth.newPassSub": "Ocho caracteres como mínimo. Al guardarla entras directamente.",
    "auth.newPassLabel": "Contraseña nueva",
    "auth.newPassCta": "Guardar y entrar",
    "auth.newPassNoLink":
      "Este enlace no vale o ha caducado. Pide otro desde «¿Has olvidado la contraseña?».",
    "auth.backToLogin": "Volver a la pantalla de entrar",
    "auth.demoTitle": "Modo demo",
    "auth.demoSub": "Supabase todavía no está configurado, así que el registro no funciona. Puedes ver la app con datos de ejemplo.",
    "auth.demoCta": "Ver la demo",
    "auth.demoWhy": "¿Por qué está en modo demo?",
  },
  en: {
    "nav.product": "Product",
    "nav.pricing": "Pricing",
    "nav.login": "Log in",
    "nav.start": "Start free",

    "hero.badge": "Several AI engines, in one subscription",
    "hero.title": "The AI that works",
    "hero.titleAccent": "when you don't.",
    "hero.sub":
      "Several AI engines in one place. Kairo picks the right one for each job, and when the question really matters it asks more than one and gives you a single answer.",
    "try.hint": "Try it right here. No account, no card.",
    "try.ia":
      "You're talking to Kairo, an AI. It can get things wrong: check anything that matters.",
    "try.busy": "Thinking…",
    "try.left": "You have {n} free goes left.",
    "try.none":
      "That's the free goes used up. Create an account and you get {n} credits, enough for a whole Mega-Prompt.",
    "try.error": "I couldn't answer that. Try again in a moment.",
    "try.saturado":
      "I'm maxed out right now and can't answer: it's not your question, today's quota is used up. Come back in a while or tomorrow, it resets on its own.",
    "try.cta": "Carry on in Kairo · {n} free credits",
    "try.s1": "Can I appeal a 200 euro speeding fine?",
    "try.s2": "Explain photosynthesis like I'm 15",
    "try.s3": "Write me an email asking for a day off",
    "hero.cta": "Start free",
    "hero.cta2": "See how it works",
    "hero.note": "No card required. {n} free credits every day.",

    "land.kicker": "Several AI engines — one assistant",
    "land.title1": "Ask anything.",
    "land.title2": "Kairo",
    "land.titleAccent": "checks it",
    "land.title3": "before answering you.",
    "land.sub": "An assistant that searches reliable sources when it needs to, tells you where every fact comes from and answers clearly. Simple things, instantly.",
    "land.cta2": "Try it without an account",
    "land.you": "You",
    "land.exQ": "Can I appeal a €200 speeding fine?",
    "land.exA1a": "Yes. You have",
    "land.exA1b": "20 calendar days",
    "land.exA1c": "from notification to file an appeal",
    "land.exA2": "Careful: paying within those 20 days halves the fine (€100), but you give up the right to appeal",
    "land.exA3": "What usually gets checked: that the speed camera's calibration was up to date and that the photo clearly identifies the car.",
    "land.oficial": "official",
    "land.howTitle": "How it answers",
    "land.p1t": "Searches when it needs to, and only then",
    "land.p1d": "Ask what 15% of 240 is and you get it instantly. Ask about a law, a price or someone famous and it checks before answering.",
    "land.p2t": "Every fact, with its source next to it",
    "land.p2d": "It prefers official sites and serious media, and shows where each figure comes from so you can check it yourself.",
    "land.p3t": "It won't agree just to please you",
    "land.p3d": "If your question starts from something false, it tells you. And if you correct it, it checks again instead of apologising and flipping.",
    "land.insideTitle": "What's inside",
    "land.insideSub": "Four things, done well. Kairo picks the best model for each question for you.",
    "land.chatD": "Ask anything. Fast for simple things; Forja to think harder; MEGA combines three models into one answer.",
    "land.paperworkD": "Upload a fine, a grant or a contract and it explains what it is, what you need to do and by when. And it reminds you before the deadline.",
    "land.gistD": "Paste a video or a link and get a section-by-section summary, with timestamps to jump to what matters.",
    "land.codeD": "Tell it what tool you need and it writes it: a file that opens with a double click, nothing to install.",
    "land.pricingTitle": "Pricing",

    "brains.title": "Three minds. One AI.",
    "brains.sub":
      "You don't pick a model, because you shouldn't have to know which one is better. Kairo decides in milliseconds based on what you ask.",
    "brains.claude": "Code and long documents",
    "brains.claudeDesc":
      "Write, debug and analyse hundreds of pages without losing the thread.",
    "brains.gemini": "Speed and images",
    "brains.geminiDesc":
      "Instant answers for everyday questions, plus reading video and images.",
    "brains.gpt": "Reasoning and voice",
    "brains.gptDesc":
      "Multi-step problems, maths and natural spoken conversation.",
    "brains.note": "Want all three at once? That's the Mega-Prompt.",

    "features.title": "What Kairo does that others don't",
    "features.sub": "Six things that change how you work with an AI.",
    "features.paperwork": "Paperwork",
    "features.paperworkDesc":
      "Upload a fine, a grant form or a contract. Kairo tells you what it is, what you have to do and by when \u2014 and warns you a week before, three days before, the day before and on the day. Link Telegram and it reaches your phone without you looking; otherwise it waits for you inside.",
    "features.gist": "Gist",
    "features.gistDesc":
      "Paste a YouTube video or a link and get the summary part by part, with timestamps to jump straight to what you came for. Plus a chat beside it for whatever did not land.",
    "features.mentes": "Minds",
    "features.mentesDesc":
      "Build your own specialised AI: give it instructions and files, and it always answers your way.",
    "features.mega": "Mega-Prompt",
    "features.megaDesc":
      "One button fires all three models and merges the best of each answer. For when getting it right really matters.",
    "features.coworks": "Co-Works",
    "features.coworksDesc":
      "Jobs with a time on them. Kairo wakes up by itself, does the work and leaves the result waiting: the morning briefing, the five o'clock revision, keeping an eye on something.",
    "features.team": "Team",
    "features.teamDesc":
      "A team you hire: the lawyer who reads contracts, the bookkeeper who sorts invoices, the salesperson who answers your clients. Each knows their job and remembers yours.",
    "features.code": "Code",
    "features.codeDesc":
      "Tell it what tool you need and it writes it in front of you. Out comes a file you open with a double click: nothing to install, no accounts, and no internet once you have it.",
    "features.connect": "Connectors",
    "features.connectDesc":
      "Drive, Gmail, Calendar and GitHub. Kairo works with your actual files, not pasted copies.",
    "features.ages": "Teen and adult modes",
    "features.agesDesc":
      "Your date of birth decides how Kairo answers you: between 13 and 17 moderation is considerably stricter than an adult's. Profiles for under-13s, created and supervised by an adult in the family, are on the way.",

    "pricing.title": "Clear pricing, no surprises",
    "pricing.sub":
      "You pay for what you use, and you always see the cost before you click.",
    "pricing.monthly": "Monthly",
    "pricing.yearly": "Yearly",
    "pricing.save": "2 months free",
    "pricing.month": "/mo",
    "pricing.year": "/yr",
    "pricing.popular": "Most popular",
    "pricing.free": "Free",
    "pricing.freeDesc": "Try it, no strings attached",
    "pricing.plus": "Kairo+",
    "pricing.plusDesc": "For everyday work",
    "pricing.supreme": "Supreme",
    "pricing.supremeDesc": "For when Kairo is how you work",
    "pricing.seeAll": "See what each plan includes →",
    "pricing.ctaFree": "Start free",
    "pricing.ctaPaid": "Choose plan",
    "pricing.creditsTitle": "No subscription needed",
    "pricing.creditsSub":
      "The free plan gives you {n} credits every day, no card. And if you come up short one month, buy a one-off pack: they never expire, and the daily top-up doesn't wipe them.",

    "footer.legal": "Legal notice",
    "footer.privacy": "Privacy",
    "footer.cookies": "Cookies",
    "footer.terms": "Terms",
    "footer.rights": "All rights reserved.",

    "footer.lema": "The right moment.",
    "footer.origen": "Kairos, in Greek: the moment when a thing has to be done.",
    "footer.solves": "What it solves",
    "footer.legalTitle": "Legal",
    "footer.multas": "Fines",
    "footer.cartas": "Tax letters",
    "footer.contratos": "Contracts",
    "footer.app": "Build an app",
    "footer.sinSuscripcion": "No subscription",
    "footer.avisos": "Deadline alerts",

    "app.newChat": "New chat",
    "app.chats": "Chats",
    "app.mentes": "Minds",
    "app.team": "Team",
    "app.coworks": "Co-Works",
    "app.connectors": "Connectors",
    "app.settings": "Settings",
    "app.credits": "credits",
    "app.today": "Today",
    "app.week": "Last 7 days",
    "app.earlier": "Earlier",
    "slider.title": "How much will you use Kairo?",
    "slider.sub": "Drag the dot and I'll tell you which plan you need.",
    "slider.credits": "credits per month",
    "slider.creditsDay": "credits per day",
    "slider.questionsDay": "normal questions a day",
    "slider.fastDay": "quick questions a day",
    "slider.questions": "normal questions",
    "slider.councils": "councils of all 3 AIs",
    "slider.fast": "quick questions",
    "slider.perMonth": "a month with {p}",
    "slider.freePrice": "free, no card",
    "slider.freeNote": "They don't roll over: every day you get {n} again. Fast and Standard only.",
    "slider.start": "Start free",
    "slider.choose": "Choose {p}",
    "app.costChip": "· {n} credits",
    "app.costChipOne": "· {n} credit",
    "app.continue": "Pick up",
    "time.now": "just now",
    "time.min": "{n} min ago",
    "time.hour": "{n} h ago",
    "time.yesterday": "yesterday",
    "time.day": "{n} days ago",
    "app.greeting": "What are we working on?",
    "app.greetingName": "What are we working on, {n}?",
    "app.greetingBack": "Where do we pick up, {n}?",
    "chat.rename": "Rename",
    "chat.toBottom": "Jump to latest",
    "chat.coworkAsk": "Want me to do this on my own, {cuando}?",
    "chat.coworkWatch": "Want me to keep an eye on it and let you know?",
    "chat.coworkMake": "Create Co-Work",
    "chat.retry": "Try again",
    "chat.videoAsk": "That is a YouTube video. Shall I tell it part by part?",
    "chat.videoLead": "I watch the whole thing and tell you what happens in each stretch, with timestamps so you can jump. Takes up to a minute.",
    "chat.videoEs": "Yes, in Spanish",
    "chat.videoOriginal": "Yes, in the video's language",
    "chat.videoNo": "No, just answer without watching",
    "chat.videoWorking": "Watching the whole video…",
    "buscar.auto": "Search: auto",
    "buscar.siempre": "Search: always",
    "buscar.nunca": "Search: off",
    "buscar.corto.auto": "Auto",
    "buscar.corto.siempre": "Always",
    "buscar.corto.nunca": "Off",
    "buscar.ayuda": "If Kairo answers with stale facts, set it to «always». On «off» it answers right away, without waiting for a search.",
    "chat.videoDemo": "Watching videos needs your account: in the demo I cannot open them.",
    "chat.videoSaved": "Saved in Gist",
    "chat.videoFailed": "I could not do that video. It has to be public and not too long.",
    "chat.delete": "Delete",
    "chat.deleteAsk": "Delete?",
    "chat.yes": "Yes",
    "chat.no": "No",
    "chat.empty": "Your chats will show up here as soon as you write the first one.",
    "app.placeholder": "Type here...",
    "app.placeholderChat": "Ask Kairo",
    "app.unlimited": "Unlimited",
    "codeBar.back": "Back to Kairo",
    "codeBar.new": "New app",
    "codeBar.title": "Your apps",
    "codeBar.empty": "The apps you make with Code will show up here.",
    "codeBar.delete": "Delete app",
    "codeBar.deleteAsk": "Delete this app?",
    "app.disclaimer": "Kairo is an AI and can make mistakes. Check what matters.",
    "app.attach": "Attach file",
    "app.voice": "Dictate",
    "app.stopVoice": "Stop listening",
    "app.listening": "Listening… go ahead",
    "app.micDenied":
      "I do not have microphone permission. Allow it from the padlock in the address bar and try again.",
    "app.send": "Send",
    "app.copy": "Copy",
    "auth.showPass": "Show password",
    "auth.hidePass": "Hide password",
    "app.read": "Read aloud",
    "app.sources": "Sources",
    "app.edit": "Edit this question",
    "pensar.buscando": "Searching the web",
    "app.gist": "Gist",
    "app.code": "Code",
    "old.title": "This is not the published Kairo.",
    "old.body": "You came in through one deployment's own address, and those stay frozen with the settings they were built with: keys, models, everything. What you see here may not be what is really there.",
    "old.go": "Go to the right one",
    "code.lead": "Tell me what tool you want and I write it in front of you. You get one file that opens with a double click: nothing to install, no account, and no internet once you have it.",
    "code.placeholder": "A grade calculator with weighted averages…",
    "code.go": "Make it",
    "code.working": "Writing…",
    "code.writing": "Writing the app. It takes a moment: it is a whole file.",
    "code.fixing": "Reading the error and fixing it…",
    "code.changeAsk": "What should I change? For example: add a dark mode",
    "code.change": "Change",
    "code.changing1": "Reading your app",
    "code.changing2": "Making the change",
    "code.changing3": "Checking the rest stays the same",
    "code.f.piensa1": "Thinking the app through",
    "code.f.piensa2": "Working out how to build it",
    "code.f.empieza1": "Starting the file",
    "code.f.empieza2": "Laying the foundations",
    "code.f.estilo1": "Giving it some style",
    "code.f.estilo2": "Picking the colours",
    "code.f.estilo3": "Squaring up the layout",
    "code.f.pantalla1": "Building the screen",
    "code.f.pantalla2": "Placing the buttons",
    "code.f.pantalla3": "Writing the HTML",
    "code.f.logica1": "Writing the logic",
    "code.f.logica2": "Making it work",
    "code.f.logica3": "Wiring the buttons to what they do",
    "code.f.casi1": "Finishing up",
    "code.f.casi2": "Last details",
    "code.f.casi3": "Almost there",
    "code.said": "This is what it answered.",
    "code.cost": "Costs {n} credits.",
    "code.try": "If nothing comes to mind:",
    "code.ex1": "A grade calculator: I add subjects with their mark and credits and it gives me the weighted average.",
    "code.ex2": "A monthly spending tracker: I note what I spend, group it by kind and see the total.",
    "code.ex3": "A 25-minute study timer with 5-minute breaks and a count of how many I have done.",
    "code.editor": "The code",
    "code.preview": "Running",
    "code.download": "Download",
    "code.another": "Make another",
    "code.appBroke": "The app threw an error when it ran:",
    "code.fix": "Get it fixed",
    "code.failed": "I could not write it. Try again.",
    "code.tooSlow": "It ran out of time while writing. Not because it cannot: because the model is slow. This happens most of the time with free models, which queue.",
    "code.shorter": "Make it shorter",
    "code.noFile": "It gave me text, not a file. Read it below: sometimes something is still undecided. Try asking more specifically.",
    "code.note": "This runs in your browser, not on a server: what you write here does not leave your computer. These are single-file apps; for a real project, with libraries and a build step, you need a generator on your own machine.",
    "app.paperwork": "Paperwork",
    "gist.lead": "Paste a link and keep the notes. A YouTube video it watches all the way through; an article or a book page, it reads. And it stays here for when you come back.",
    "gist.placeholder": "Paste the link here…",
    "gist.go": "Summarise",
    "gist.working": "Reading…",
    "gist.workingVideo": "Watching the whole video. This can take a minute.",
    "gist.workingWeb": "Opening the page and reading it.",
    "gist.empty": "No cards yet. Try a YouTube video or a long article.",
    "gist.badUrl": "That does not look like a link. It has to start with https://",
    "gist.failed":
      "I could not do that link. The video may be private or age-restricted, or the page may not let anyone read it from outside.",
    "gist.quotaDay":
      "Google has cut you off for today: the free daily quota is spent. It comes back tomorrow on its own. You have not been charged.",
    "gist.quotaMinute": "Too many in a row. Wait a minute and try again.",
    "gist.busy": "The model is swamped right now. Try again in a couple of minutes.",
    "gist.noText":
      "It watched it but wrote nothing back. That tends to happen with very long videos: try a shorter one.",
    "gist.noKey": "This needs the Gemini key set on the server.",
    "gist.noCredits": "You do not have enough credits left.",
    "gist.needsMigration": "Migration 0008 has not been run in Supabase yet. Until then, cards cannot be saved.",
    "gist.points": "What matters",
    "gist.another": "Summarise another",
    "gist.open": "Open the original",
    "gist.ask": "Ask about this",
    "gist.copy": "Copy",
    "gist.copied": "Copied",
    "gist.download": "Download",
    "gist.delete": "Delete this card",
    "gist.video": "Video",
    "gist.web": "Page",
    "gist.count": "{n} saved",
    "gist.lang": "Which language do you want it in?",
    "gist.langEs": "In Spanish",
    "gist.langOriginal": "In the video's language",
    "gist.workingParts": "Watching the whole video and telling it part by part. This can take a minute.",
    "gist.parts": "The video, part by part",
    "gist.partsLead": "Tap a timestamp to jump to that moment of the video.",
    "gist.mini": "Ask about this",
    "gist.miniPlaceholder": "What does it say at minute 4? Is this true?",
    "gist.miniLead": "I answer with the summary in front of me. The conversation is saved in your chat.",
    "gist.miniFailed": "I could not answer. Try again.",
    "apunte.demo": "This is a demo: asking needs your account.",
    "paper.miniPlaceholder": "Can I pay in instalments? What if I appeal?",
    "paper.miniLead": "I answer with the letter in front of me. The conversation is saved in your chat. This is not legal advice.",
    "gist.demoCard": "This card is an example, so you can see how it looks.",
    "paper.lead": "Photograph any letter that lands on you — a fine, a bank letter, a contract, an insurance policy — and I tell you what it is, what they want, how much and by when. What is urgent goes on top.",
    "paper.pick": "Choose the photo or PDF",
    "paper.notePlaceholder": "Anything I should know (optional)",
    "paper.go": "Look at it",
    "paper.working": "Looking…",
    "paper.workingLong": "Reading the letter and finding the deadline.",
    "paper.privacy": "The document is not stored: it is read to produce this and dropped. The card stays, the paper does not.",
    "paper.empty": "Nothing here. Add the first letter and get it out of your head.",
    "paper.badFile": "Photos or PDFs of the letter go here. A .txt will not do.",
    "paper.failed": "I could not read that one. Try a sharper photo.",
    "paper.want": "What they want",
    "paper.amount": "How much",
    "paper.orElse": "If you do nothing",
    "paper.steps": "What to do",
    "paper.draft": "Draft reply",
    "paper.markDone": "Mark as done",
    "paper.isDone": "Done",
    "paper.done": "Done",
    "paper.noDate": "No deadline",
    "paper.today": "Today is the last day",
    "paper.inDays": "{n} days left",
    "paper.late": "{n} days overdue",
    "paper.notLegal": "This is not legal or tax advice: it is what the letter says, explained. If real money is involved, have a professional look at it.",
    "app.sinIa": "This is demo mode: there is no AI behind it yet.",
    "file.attach": "Attach a file",
    "err.archivos":
      "None of the connected brains can read images or PDFs. Remove the file and ask, or set up the Gemini key.",
    "file.drop": "Drop the files here",
    "file.reading": "Getting the file ready…",
    "file.remove": "Remove",
    "file.tooMany": "At most {n} files per message.",
    "file.badType": "“{f}” will not do. I take images, PDFs and text files (.txt, .md, .csv).",
    "file.tooBig": "“{f}” is too heavy. Photos I shrink myself; a PDF has to stay under 3 MB.",
    "file.broken": "I could not read “{f}”.",
    "file.notKept": "Files are not stored: they are read to answer and that is it.",
    "app.cancel": "Cancel",
    "app.saveAsk": "Save and ask",
    "app.moreSources": "Show {n} more",
    "app.searched": "Searched:",
    "app.stopRead": "Stop",
    "chat.sinBusquedaCuota":
      "I could not search the web: today\u2019s quota has run out. What follows comes from memory and may be out of date.",
    "chat.sinBusqueda":
      "I could not search the web just now. What follows comes from memory and may be out of date.",
    "chat.verQuePasa": "See what is going on",
    "chat.guardado": "Saved to my memory:",
    "chat.verMemoria": "View memory",

    "mem.title": "Memory",
    "mem.lead":
      "What Kairo knows about you and uses in every answer. Everything here you said yourself: in the chat, by writing",
    "mem.leadQuote": "\u201cremember that\u2026\u201d",
    "mem.leadEnd": ", or by hand below. Kairo never writes anything down on its own.",
    "mem.missing": "Memory is not set up in your database yet: paste",
    "mem.missingEnd": "into Supabase → SQL Editor → Run.",
    "mem.demo":
      "This is a demo: the memories below are examples and nothing gets saved.",
    "mem.addLabel": "Add something you want it to remember",
    "mem.addPlaceholder": "I am allergic to shellfish",
    "mem.add": "Add",
    "mem.tooMany": "You have reached the maximum of 200. Delete one to add another.",
    "mem.noMigration": "Migration 0012_memoria.sql still needs pasting into Supabase.",
    "mem.notSaved": "It could not be saved.",
    "mem.already": "I knew that already.",
    "mem.nothing": "I do not know anything about you yet",
    "mem.one": "1 thing",
    "mem.many": "{n} things",
    "mem.forgetAll": "Forget everything",
    "mem.sure":
      "Are you sure? Kairo will stop knowing everything on this list. It cannot be undone.",
    "mem.sureYes": "Yes, forget everything",
    "mem.sureNo": "No",
    "mem.loading": "Loading…",
    "mem.emptyA": "Tell it in the chat:",
    "mem.emptyQuote": "\u201cremember that I am from Ceuta\u201d",
    "mem.emptyEnd": "Or type it in up above.",
    "mem.save": "Save",
    "mem.fix": "Fix",
    "mem.forget": "Forget",
    "mem.demo1": "My name is Alonso and I am from Ceuta",
    "mem.demo2": "I am in my final year of secondary school",
    "mem.demo3": "I prefer short, to-the-point answers",
    "app.copied": "Copied",
    "app.regen": "Regenerate",
    "app.regenWarn": "Costs credits again",
    "app.level": "Level",
    "app.auto": "Automatic",
    "app.autoDesc": "Kairo reads what you asked and picks for you",
    "app.autoPicked": "· my pick",
    "app.autoNote": "On Automatic, Kairo uses the cheapest level that answers your question properly. It never picks MEGA: that one you ask for.",
    "app.fast": "Fast",
    "app.fastDesc": "For everyday questions",
    "app.normal": "Normal",
    "app.normalDesc": "Write, summarise, explain",
    "app.forja": "Forge",
    "app.forjaDesc": "Code, analyse, create",
    "app.mega": "MEGA",
    "app.megaDesc": "Several brains at once, and the best of each",
    "app.cr": "cr",
    "effort.low": "Low",
    "effort.mid": "Medium",
    "effort.high": "High",
    "effort.extra": "Extra",
    "effort.title": "Effort",
    "effort.note":
      "Effort is how hard Kairo thinks about your answer. More effort means a better result, a longer wait and more spent.",
    "app.noCredits": "You're out of credits",
    "app.noCreditsSub":
      "They reset tomorrow, or you can upgrade and keep going right now.",
    "app.upgrade": "Upgrade",
    "app.buyCredits": "Buy credits",
    "app.later": "Not now",
    "app.creditsLeft": "Credits available",
    "app.thisMonth": "Spent this month",
    "app.renews": "Renews on",
    "app.soon": "Coming soon",
    "app.soonDesc":
      "This section ships in version 2. For now, the chat already works.",
    "app.backToChat": "Back to chat",
    "app.demo": "Demo · sample data",

    "mente.one": "Mind",
    "mente.none": "No Mind",
    "mente.noneDesc": "Kairo answers as usual",
    "mente.manage": "See my Minds",
    "mente.talkingTo": "Talking to",
    "mente.lead":
      "A Mind is your own specialised AI. You write it some instructions — how it works, what format you want answers in, what it must never do — and from then on it always answers that way, without you repeating yourself every message. It is what others call GPTs. On your plan you can keep up to {n}, each with its own tone, and switch between them from the chat itself.",
    "mente.new": "Create a Mind",
    "mente.edit": "Edit",
    "mente.delete": "Delete",
    "mente.deleteAsk": "Are you sure? This cannot be undone.",
    "mente.use": "Use in chat",
    "mente.name": "Name",
    "mente.namePh": "Contract reviewer",
    "mente.desc": "What you want it for",
    "mente.descPh": "One line to remind you what it handles",
    "mente.instr": "Instructions",
    "mente.instrPh":
      "You read contracts and flag what works against the person signing. You quote the clause, explain it in plain words and say whether it is negotiable.",
    "mente.instrHelp":
      "Talk to it like someone starting work with you today: what it does, how it does it, and what it must never do.",
    "mente.icon": "Icon",
    "mente.tone": "Tone",
    "mente.toneInherit": "The one in my settings",
    "mente.save": "Save",
    "mente.saving": "Saving…",
    "mente.cancel": "Cancel",
    "mente.newTitle": "New Mind",
    "mente.editTitle": "Edit Mind",
    "mente.templates": "Start from one of these",
    "mente.templatesSub": "They open pre-filled. Change them however you like before saving.",
    "mente.errName": "Give it a name.",
    "mente.errInstr": "Write it some instructions: that is what makes it different.",
    /* RESUELTO EN LA FUSIÓN DEL 25-11: se queda la suya.
 
       Las dos ramas arreglaron el mismo 🟡 por separado —el aviso prometía 30
       Mentes a todo el mundo— y las dos pusieron el hueco `{n}`. Son la misma
       frase con otro orden de palabras, así que gana la del dueño: es la que
       está publicada y la que sus usuarios ya han leído, y dejarla igual hace
       su próxima fusión más pequeña. */
    "mente.errLimit": "You have reached the maximum of {n} Minds on your plan. Delete one to create another.",
    "mente.errDemo": "This is the demo: nothing is saved here. Sign in with your account.",
    "mente.errSave": "Could not save.",

    "card.code": "Code",
    "card.codeDesc": "Describe an app",
    "card.paperwork": "Paperwork",
    "card.paperworkDesc": "Upload a paper",
    "card.gist": "Gist",
    "card.gistDesc": "Paste a video",
    "card.mentes": "Minds",
    "card.mentesDesc": "Your own AI",
    "card.cowork": "Co-Works",
    "card.coworkDesc": "Schedule a task",

    "theme.toggle": "Toggle theme",
    "lang.toggle": "Switch language",
    /* Not wired since 24-11: see the Spanish side. */
    "err.cuota": "The free quota is used up. Try again in a while.",
    "err.cuotaMinuto":
      "You hit the free tier's per-minute message limit. Nothing is lost: wait a moment and press Try again.",
    "err.cuotaDia":
      "Today's free quota is used up. It resets once a day, so it might be in a while or tomorrow. Your question is saved.",
    "err.espera": "Try again in {s}s.",
    "err.clave": "One of the AI keys is invalid or expired. Check them in Vercel.",
    "err.noSirve":
      "One of the models in the list cannot be used for chat: that name is for something else (the ones ending in \":batch\", for instance). Remove it from KAIRO_EXTRA_MODELOS in Vercel.",
    "err.vetado":
      "That free model is only served to coding agents, not to a web app. I set it aside and carried on with the others. Your key is fine.",
    "err.sobrecargado": "Gemini\u2019s servers are overloaded right now. I retried without luck: give it a few seconds and try again.",
    "err.sin_tiempo": "It ran out of time: the MEGA brains were taking longer than one answer allows. This is not a quota problem. Try again, or ask something shorter.",
    "err.modelo": "The AI could not answer. Please try again.",
    "err.tiempo":
      "Time ran out and the answer is cut short. What was written is saved: ask it to carry on.",
    "err.bloqueado": "No answer came out. It's not your question: hit Retry.",
    "err.nivel": "Your plan does not include this level. Upgrade to use it.",
    "err.sesion": "Your session ended. Please log in again.",
    "err.red": "I could not connect. Check your connection and try again.",
    "err.reintentar": "Retry",
    "pensar.forjando": "Working it through",
    "pensar.verificando": "Checking the result",
    "pensar.leyendo": "Reading",
    "pensar.pensando": "Thinking",
    "pensar.profundizando": "Going deeper",
    "pensar.analizando": "Analysing",
    "pensar.redactando": "Writing",
    "pensar.consultando": "Asking several brains at once",
    "pensar.comparando": "Comparing answers",
    "pensar.combinando": "Merging the best of each",
    "pensar.eligiendo": "Picking the best model",
    "pensar.entendiendo": "Understanding what you need",
    "pensar.ordenando": "Organising the ideas",
    "pensar.repasando": "Reviewing the answer",
    "pensar.atando": "Connecting the dots",
    "pensar.leyendoFuentes": "Reading the sources",
    "pensar.periodicos": "Checking news sites and the web",
    "pensar.contrastando": "Cross-checking them",
    "pensar.comprobandoDatos": "Checking the facts",
    "pensar.unaVuelta": "Giving it one more pass",
    "pensar.afinando": "Polishing the details",
    "pensar.casi": "Almost there",
    "menu.open": "Open menu",
    "menu.close": "Close menu",
    "cw.lead":
      "A Co-Work is a job with a time on it. The time comes and it runs itself, whether you are there or not, and leaves the result waiting for you.",
    "cw.new": "New Co-Work",
    "cw.type": "What kind of job?",
    "cw.typeBrief": "Daily Brief",
    "cw.typeBriefDesc": "Searches every day for what is new on your topics and leaves the summary with its sources.",
    "cw.typeSalud": "Watchdog",
    "cw.typeSaludDesc":
      "Checks every day that everything is still standing: that Supabase answers, that it has not been paused, that no migration or key is missing. It only writes to you when something is wrong.",
    "cw.saludWatches": "Watches that Supabase, the database and the brains are still standing",
    "cw.free": "Costs no credits",
    "cw.cost": "{n} credits a day",
    "cw.name": "Name",
    "cw.namePh": "My morning briefing",
    "cw.topics": "What should it keep you posted on?",
    "cw.topicsPh": "AI, GTA 6, PS5 deals, Real Madrid",
    "cw.topicsHelp": "Separate them with commas. The more specific, the better it comes out.",
    "cw.hour": "At what time?",
    "cw.hourHelp":
      "This is the time it runs from. The clock that wakes Kairo comes round every few hours, so it may go out a little later; never earlier.",
    "cw.hourHelpLate":
      "This is the time it runs from, and at this hour there is something worth knowing: the clock comes round every few hours, so if the next pass falls after midnight, this job slips to the next day. If you need it every day without fail, set it in the morning.",
    "cw.everyDayAt": "Every day from {h}:00",
    "cw.create": "Create",
    "cw.save": "Save",
    "cw.cancel": "Cancel",
    "cw.on": "On",
    "cw.off": "Off",
    "cw.onlyOneFree": "The free plan gives you one Co-Work. Kairo+ gives you five, Supreme twenty-five.",
    "cw.search": "Look things up before writing",
    "cw.searchHelp": "For jobs that need today's facts: prices, news, regulations. It takes a few seconds longer and costs a few cents each time it runs. If what you are asking can be answered without looking anything up, leave it off.",
    "cw.test": "Run it now",
    "cw.testing": "Searching and writing...",
    "cw.delete": "Delete",
    "cw.edit": "Edit",
    "cw.never": "It has not run yet",
    "cw.lastRun": "Last run: {f}",
    "cw.empty": "You do not have any yet. Create one and tomorrow it will be waiting for you.",
    "cw.result": "The last one it left you",
    "cw.noResult": "Nothing yet. Hit \u201cRun it now\u201d and you will see it straight away.",
    "cw.openChat": "Keep asking in the chat",
    "cw.stateOk": "Done",
    "cw.stateError": "Could not be done",
    "cw.stateNoCredits": "No credits that day",
    "cw.stateRunning": "Running right now",
    "cw.alreadyToday": "Today\u2019s was already done. Here it is.",
    "cw.inProgress": "It is being done right now. Come back in a minute and it will be here.",
    "cw.failed": "It could not be done. Try again in a while.",
    "cw.noCredits": "You do not have enough credits left.",
    "cw.limit": "You have reached your plan's maximum of {n} Co-Works.",
    "cw.needsMigration":
      "A migration still has to be pasted into Supabase. Until you do, this cannot be saved.",
    "cw.needsKey":
      "The SUPABASE_SERVICE_ROLE_KEY variable is missing in Vercel. Without it, Kairo cannot run anything on its own.",
    "cw.demo": "You cannot create them in demo mode: this is an example of how they look.",
    "cw.howTitle": "And who wakes it up?",
    "cw.how":
      "A clock comes round to wake Kairo and does whatever is due. With the GitHub clock enabled it comes several times a day, though not at fixed times: the job goes out from the time you set, usually within the following hours, and never before — and if you set it late at night, it can slip to the next day. With only the Vercel clock it goes out first thing in the morning. That is why a Co-Work runs from a time rather than at it: we would rather tell you than have you find out by waiting.",
    "auth.emailLabel": "Email",
    "auth.passLabel": "Password",
    "auth.nameLabel": "What should we call you?",
    "auth.birthLabel": "Date of birth",
    "auth.birthHelp": "It tells us which Kairo mode fits you. It is never shown to anyone.",
    "auth.loginTitle": "Log in to Kairo",
    "auth.loginSub": "Your chats, your Minds and your credits, right where you left them.",
    "auth.loginCta": "Log in",
    "auth.google": "Continue with Google",
    "auth.or": "or",
    "auth.noAccount": "No account yet?",
    "auth.goRegister": "Create one free",
    "auth.haveAccount": "Already have an account?",
    "auth.goLogin": "Log in",
    "auth.registerTitle": "Create your account",
    "auth.registerSub": "{n} free credits every day. No card required.",
    "auth.registerCta": "Create account",
    "auth.terms": "By creating an account you accept the terms and the privacy policy.",
    "auth.checkTitle": "Check your email",
    "auth.checkSub": "We sent you a link to confirm your account. Open it and come back here.",
    "auth.welcomeTitle": "One more thing",
    "auth.welcomeSub": "We need your date of birth to match Kairo to your age. We only ask once.",
    "auth.welcomeCta": "Enter Kairo",
    "auth.logout": "Log out",
    "auth.working": "One moment...",
    "auth.errGeneric": "Something went wrong. Please try again.",
    "auth.errCredentials": "That email or password is not correct.",
    "auth.errBirth": "Please check the date of birth.",
    "auth.errTooYoung": "You can't use Kairo under 13 yet. Profiles for minors, created and supervised by an adult in the family, are on the way: until then there is no way to sign you up, and we would rather tell you than leave you going in circles.",
    "auth.errPass": "The password needs at least 8 characters.",
    "auth.errGoogle": "Google sign-in is not available yet. Use your email instead.",
    "auth.errUnconfirmed":
      "Your password is correct, but the email is still unconfirmed. Open the link we sent you and come back.",
    "auth.errTooMany": "Too many attempts in a row. Wait a minute and try again.",
    "auth.errOffline":
      "Could not reach the server. Check your connection; if it keeps failing, the server address is misconfigured.",
    "auth.errExists": "That email already has an account. Log in with your password or reset it.",
    "auth.errEmail": "That email address is not valid. Please check it.",
    "auth.errSignupOff": "Sign-ups are closed right now.",
    "auth.errLinkDead": "That link is no longer valid: it expired or was already used. Request a new one.",
    "auth.errServer": "The server is not responding properly right now. It is not you: try again in a minute.",
    "auth.triedHost": "It tried to reach:",
    "auth.seeDiagnosis": "see diagnosis",
    "auth.resendCta": "Send me the confirmation link again",
    "auth.resendDone": "Link sent. Check your inbox, and your spam folder too.",
    "auth.forgot": "Forgot your password?",
    "auth.resetTitle": "Reset your password",
    "auth.resetSub": "Type your email and we will send you a link to change it.",
    "auth.resetCta": "Send me the link",
    "auth.resetDone": "Link sent",
    "auth.resetDoneSub":
      "If that email has an account, the link is on its way. Check your spam folder too.",
    "auth.newPassTitle": "Choose a new password",
    "auth.newPassSub": "Eight characters minimum. Saving it logs you straight in.",
    "auth.newPassLabel": "New password",
    "auth.newPassCta": "Save and log in",
    "auth.newPassNoLink": "This link is not valid or has expired. Request a new one from \u201cForgot your password?\u201d.",
    "auth.backToLogin": "Back to the login screen",
    "auth.demoTitle": "Demo mode",
    "auth.demoSub": "Supabase is not configured yet, so signing up does not work. You can still explore the app with sample data.",
    "auth.demoCta": "See the demo",
    "auth.demoWhy": "Why is it in demo mode?",
  },
} as const;

export type TKey = keyof (typeof dict)["es"];

type Ui = {
  lang: Lang;
  theme: Theme;
  t: (key: TKey) => string;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  toggleTheme: () => void;
};

const UiContext = createContext<Ui | null>(null);

/** Dónde se guarda el tema elegido en Ajustes. */
export const CLAVE_TEMA = "kairo.tema.v2";

export function UiProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");
  const [theme, setTheme] = useState<Theme>("dark");

  /* Recuperamos las preferencias guardadas. Va en try/catch porque en
     ventana privada o con las cookies bloqueadas, leer localStorage lanza. */
  useEffect(() => {
    try {
      const l = localStorage.getItem("kairo.lang");
      if (l === "es" || l === "en") setLangState(l);
      /* Clave nueva (1-12): la vieja guardaba el tema solo con abrir la
         página y arrastraba un "claro" de cuando el botón estaba a mano.
         Ahora solo se guarda cuando se cambia en Ajustes, y si no hay
         nada guardado, oscuro. */
      const th = localStorage.getItem(CLAVE_TEMA);
      if (th === "dark" || th === "light") setTheme(th);
      localStorage.removeItem("kairo.theme");
    } catch {
      /* preferencias por defecto */
    }
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("kairo.lang", lang);
    } catch {
      /* no se puede guardar: la sesión actual funciona igual */
    }
  }, [theme, lang]);

  const t = useCallback((key: TKey) => dict[lang][key] ?? key, [lang]);

  const value = useMemo<Ui>(
    () => ({
      lang,
      theme,
      t,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === "es" ? "en" : "es")),
      // El único sitio que guarda el tema: el botón de Ajustes.
      toggleTheme: () =>
        setTheme((v) => {
          const nuevo = v === "dark" ? "light" : "dark";
          try {
            localStorage.setItem(CLAVE_TEMA, nuevo);
          } catch {
            /* sin guardar: vale para esta visita */
          }
          return nuevo;
        }),
    }),
    [lang, theme, t],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error("useUi debe usarse dentro de <UiProvider>");
  return ctx;
}
