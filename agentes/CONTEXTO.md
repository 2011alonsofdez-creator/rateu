# Contexto de Kairo

> **Lo primero que lee todo agente.** Lo que hay aquí se da por bueno; lo que
> no esté aquí se comprueba en el código antes de afirmarlo.
>
> Creado por `kairo-constructor` el 2026-10-12 (P1 del backlog). Las fuentes
> son `docs/kairo/ESPECIFICACION.md` y el código de `kairo/`; donde las dos
> cosas no coinciden, manda el código y se dice cuál es la diferencia.

## Qué es Kairo

Un asistente de IA conversacional que por dentro usa **Claude, Gemini y GPT a
la vez** y elige solo el mejor modelo para cada tarea. El usuario no elige
motor: habla con una sola IA.

- **Lema**: "La IA que trabaja cuando tú no."
- **Diferencial**: los **Co-Works**, encargos de IA que se ejecutan a una hora
  fija sin que el usuario esté delante.
- **Para quién**: público general, con tres modos de edad (niño, adolescente,
  adulto).
- **Idiomas**: interfaz en español e inglés; la IA responde en cualquiera.
- **Plataforma**: web responsive. Next.js 16, React 19, Tailwind 4, Supabase.

## Dónde vive

| | |
|---|---|
| Producción | https://kairo-six-lemon.vercel.app |
| Repositorio | `2011alonsofdez-creator/rateu` |
| La aplicación | `kairo/` |
| Documentación del producto | `docs/kairo/` |
| Rama de los agentes | `claude/kairo-agentes` (nunca `main`) |
| Diagnóstico propio | `/api/estado` y la página `/revision` |
| El reloj horario | `.github/workflows/kairo-coworks.yml` |
| El reloj diario | `kairo/vercel.json`, una vez al día a las 06:00 |

**Ojo**: el contenedor donde viven los agentes **no tiene permiso de red** para
abrir esa URL (`ENOTFOUND` / 403 del proxy). Lo que hace falta mirar en la web
de verdad se queda sin comprobar y se marca ⚪, nunca 🔴. Está como P1 en el
backlog.

## Qué está construido (verificado en el código el 2026-10-12)

Rutas de aplicación en `kairo/src/app/(app)/`: `chat`, `coworks`, `mentes`,
`memoria`, `paperwork`, `gist`, `conectores`, `team`, `ajustes`.
Rutas de API en `kairo/src/app/api/`: `chat`, `conversaciones`, `coworks`,
`mentes`, `memoria`, `paperwork`, `gist`, `pagos`, `suscripcion`, `telegram`,
`estado`, `revision`.

- **El router multi-modelo está hecho**: cuatro niveles (Rápido, Normal, Forja,
  MEGA) en `lib/ia/`, con los tres proveedores en `lib/ia/proveedores.ts` y la
  cadena de respaldo en `lib/ia/config.ts`.
- **El prompt maestro** está en `lib/ia/prompt.ts`, 399 líneas, armado por
  piezas. Hay un mapa de sus 16 secciones en
  `agentes/ia/diario-entrenamiento.md`.
- **Buscador conectado** (`lib/ia/buscar.ts`): Google, Maps y lectura de
  páginas, con reglas duras de "lo que no esté en los resultados no existe".
- **Modos de edad**: implementados y coherentes en tres archivos. `null` se
  trata como `nino`, a propósito: ante la duda, el modo más protegido.
- **Pagos montados pero apagados**: existen `api/pagos/` y `api/suscripcion/`,
  y los botones de la tienda están detrás del interruptor
  `NEXT_PUBLIC_TIENDA=1` (`api/estado/route.ts:281`). En el repositorio no
  consta que esté encendido, y desde aquí no se puede comprobar.
- **Base de datos**: **22 migraciones** en `kairo/supabase/migrations/`, hasta
  `0022_rastro.sql` (contado el 10-11; el 12-10 eran 15).
- **Planes en código** (`lib/planes.ts`, leído el **10-11**): `free` **40**
  créditos al día, `plus` ("Kairo+") **2.000** y `supreme` **6.000**; coste por
  nivel **2 / 8 / 40 / 240** (`CREDITOS_NIVEL`) y regalo de bienvenida **300**
  (`0020_escala_x2.sql`). `free` alcanza **rápido y normal**
  (`NIVELES_PLAN.free`), no solo rápido.
  *Esta línea decía "`free` 15, `plus` 1000, `supreme` 3000, solo rápido" y era
  la foto del 12-10: el dueño mejoró el plan gratis el 29-10 (`4a23a57`) y **dobló la escala
  entera el 05-11**. Corregido el 10-11 por el radar, cinco días tarde, porque
  `agentes/comprobar/cifras.py` todavía no mira este archivo.*

Según la especificación los precios son Kairo+ 9,99 €/mes y Supreme
24,99 €/mes, con anual de 99 € y 249 €. Eso está en el documento, no en el
código que he mirado: antes de usarlo en un texto de cara al público, que lo
confirme el dueño.

**Una divergencia entre el documento y el código, y toca dinero.** La
especificación da a Kairo+ "Rápido + Estándar" y reserva el nivel Máximo y el
Mega-Prompt para Supreme (sección 3). El código no: en `lib/planes.ts:41-45`,
`plus` y `supreme` tienen exactamente los mismos cuatro niveles, `mega`
incluido. Si eso llega así al día en que se enciendan los pagos, quien pague
9,99 € tendrá lo mismo que quien pague 24,99 € en lo que más cuesta por
mensaje, y el plan de arriba pierde su razón de ser. Ni se ha tocado ni se va
a tocar sin permiso —los créditos y los planes son del dueño—, pero queda
anotado como P1 del backlog.

## Fuentes de datos

**CORREGIDO EL 2026-12-10, Y LLEVABA 34 DÍAS MAL.** Lo que decía aquí —*"no hay
ninguna conectada, comprobado el 2026-10-12"*— dejó de ser verdad el **06-11**,
y de esta línea salió que tres informes del radar siguieran pidiendo *"una
analítica, la que sea"* cuando ya existía. Es el fallo que avisa el protocolo:
el código no miente, el README sí envejece.

**Lo que hay, y es suyo de arriba abajo** (06-11): `kairo/src/lib/rastro.ts`,
`kairo/src/app/api/rastro/route.ts`, `kairo/src/components/Rastro.tsx` y la
migración `0022_rastro.sql`. Cuenta **sucesos, no personas**: `visita`,
`prueba`, `prueba_agotada`, `registro`, `mensaje`, los dos de la sugerencia de
Co-Works y, desde el 09-12, los pulgares de las respuestas. Guarda el suceso, la
página y el dominio de origen; **ni IP, ni identificador, ni galleta**, y no se
manda nada a un tercero.

No hay analítica **de fuera** —ni Plausible, ni PostHog, ni Google Analytics, ni
`@vercel/analytics`—, y es a propósito: mandar a un tercero por dónde navega
quien entra en Kairo es justo lo que Kairo promete no hacer.

**Lo que falta no es instalarla: es poder leerla.** La tabla tiene RLS y
`revoke all` para `anon` y `authenticated`, así que hoy solo se mira pegando SQL
en el editor de Supabase —la consulta está escrita dentro de la propia
migración, en un comentario—. Ningún agente ni workflow alcanza esa tabla.

Consecuencia directa, y no es negociable: **mientras esto siga así, toda
métrica de uso se escribe "sin datos"**. Ningún agente estima visitas,
usuarios, conversiones ni ingresos. Un número inventado con cara de real es el
peor daño que puede hacer este sistema.

Para que dejen de estar en blanco hace falta, por orden de lo que menos cuesta:

| Métrica | De dónde saldría | Qué falta |
|---|---|---|
| Visitas, pruebas y registros | **La tabla `rastro`, que ya los cuenta desde el 06-11** | Un camino de lectura: que el dueño pegue la consulta de `0022_rastro.sql`, o que `/api/estado` devuelva los contadores con `CRON_SECRET` y los lea `revisar.yml` |
| Usuarios y conversaciones | Supabase, contando filas | Una consulta de solo lectura, y que los agentes alcancen la red |
| Ingresos y suscripciones | La tienda de pagos | Que esté dada de alta y encendida |
| Salud de la web | `/api/estado` y `/revision`, ya hechos | Permiso de red para el contenedor |

## Lo que solo sabe el dueño

Tres cosas no se pueden deducir del repositorio, y mientras no estén
contestadas los agentes trabajan con el supuesto que se indica. Se contestan
en `agentes/notas.md`, en una línea.

1. **¿Está Kairo lanzada y usándola alguien?** Supuesto de trabajo: montada y
   en pie, sin usuarios reales todavía.
2. **¿Está la tienda de pagos dada de alta y encendida?** Supuesto: montada en
   el código pero apagada, así que nadie puede pagar aún.
3. **¿Cuál es el objetivo de este trimestre?** Supuesto: terminar el checklist
   de lanzamiento de `agentes/lanzamiento/checklist.md` y conseguir los diez
   primeros usuarios de los que habla la especificación.

En cuanto haya respuesta, se corrige aquí con la fecha y se deja constancia del
supuesto que sustituye.

## Con quién compite (primera foto, 2026-10-14)

Del primer informe de `kairo-crecimiento`. Cifras de resultados de búsqueda,
sin abrir ninguna web: confirmar antes de usarlas en público.

- **ChatGPT Go**, 8 €/mes en España, "puede incluir anuncios". Plus 23 €.
  Tiene tareas programadas, pero su guía dice que se ejecutan como mucho una
  vez por hora, no admiten archivos y **informan en vez de ejecutar**.
- **Google AI Pro**, 21,99 €/mes, con Scheduled Actions para Pro y Ultra.
  Ojo: Google es a la vez proveedor de Kairo y competidor.
- **Álex (Legálitas)**, gratis, en español. El 14-10: >600.000 usuarios
  declarados. **Actualizado el 23-10: un millón de usuarios únicos** en su
  primer año y >2 millones de consultas, y proyectan cerrar 2026 con más de
  2 millones de usuarios ([Legálitas, 7-7-2026](https://www.legalitas.com/actualidad/alex-asistente-legal-millon-usuarios)).
  Cifras de la empresa. Ocupa el sitio mental de "IA legal gratis", y se ha
  multiplicado por 1,7 en siete meses.

~~**Nadie vende créditos recargables sin suscripción en español.** Ese hueco
existe de verdad y es el mejor sitio de Kairo.~~
**Corregido el 2026-10-17: medio falso.** Créditos recargables genéricos sigue
sin venderlos nadie, pero el hueco que importaba —usar esto sin suscribirse a
nada— ya está ocupado en el nicho exacto de Kairo. Ver abajo.

Kairo+ a 9,99 € queda por encima de ChatGPT Go (8 €) sin tener su marca.

## Con quién compite de verdad (2026-10-17)

La foto del 14-10 miraba a quien hace ruido. Buscando por el problema del
usuario —"cómo recurrir una multa"— salen otros tres, que hacen lo mismo que
Kairo y son españoles. Cifras de resultados de búsqueda, sin abrir ninguna web.

- **GovEasy** (`es.goveasy.eu`) — **el más cercano, y no estaba en el mapa.**
  Trámites con la Administración: una página por trámite, extensión de
  navegador que detecta el trámite en AEAT, Seguridad Social y DGT, IA propia
  ("Tramití") y gestores humanos. Hace **las tres cosas que Kairo considera
  suyas**: lee y además **rellena** papeles oficiales (modelo EX-10 con IA,
  4,99 €), **vigila plazos sola y avisa** (Radar de Citas, recordatorios de
  DNI/ITV/renta, vigilancia de convocatorias) y cobra **sin suscripción
  obligatoria**: trámites sueltos **desde 2,99 €**, Plus 4,99 €/mes,
  vigilancia 9,99 € de **pago único** por ciudad. Sale **primero** en la
  búsqueda con intención de usuario; Kairo no sale.
- ~~**Lexlyia** (`lexlyia.com`) — asesor legal con IA en español. Particular
  **9,90 €/mes**, autónomos 29 €, pyme 79 €.~~
  **SIN VERIFICAR desde el 2026-10-23**: la búsqueda no devuelve nada con ese
  nombre. Lo parecido son otros productos (Lexiel AI, Madrid, para despachos;
  Lexly AI, EE. UU.; LexIA, licencia con créditos). No se usa para decidir
  hasta que se abra su web.
- ~~**Lexly** (App Store ES, Lend Power SL) — analiza documentos legales **con
  una foto**, fiscal y laboral en España, **gratis**.~~
  **SIN VERIFICAR desde el 2026-10-23**: no aparece ninguna ficha española. Lo
  que sale es *Lexly SE*, sueca y de pago por documento.
- **Descartados el 2026-11-11, y es una corrección de método**: `Lexlyia`,
  `Lexly ES` y `ClausIA` salen de la lista de competidores. Los tres entraron por
  un título de resultados de búsqueda y **ninguno ha sobrevivido a una búsqueda
  dirigida**: los dos primeros fallaron el 23-10, ClausIA el 11-11, y ya estaba
  marcado `(sin verificar)` desde el 29-10. La regla que queda escrita: **un
  nombre que no reaparece en una segunda búsqueda no es un competidor, es un
  título**, y dejarlo en el mapa hace priorizar contra una amenaza que nadie ha
  podido ver dos veces. Si alguno aparece de verdad, vuelve con su enlace.
- **LexScan** (`lexscan.cc` y App Store) — **nuevo el 23-10, y ocupa el modelo
  de cobro de Kairo en su nicho.** Fotografías un contrato, un alquiler o un
  NDA y lo desglosa, con **nota de riesgo 0-10** y puntuación por cláusula.
  **5 análisis gratis y después 9 $ por 50, sin suscripción**
  ([Product Hunt](https://www.producthunt.com/products/lexscan),
  [App Store](https://apps.apple.com/mx/app/lexscan/id6759403197)). Y promete
  en su ficha que **no guarda los documentos** y que borra los datos tras
  procesarlos. No es español ni de ley española, y solo hace contratos.
- **GovEasy, actualizado el 23-10**: ahora tiene **plan Free a 0 €** con 2
  gestiones al mes y 30 consultas al día a su IA, además de los sueltos desde
  2,99 € ([precios](https://es.goveasy.eu/precios), de búsqueda). Su puerta
  gratis es hoy mejor que la de Kairo.
- **ChatGPT, actualizado el 23-10**: las tareas programadas se **relanzaron el
  17 de junio de 2026** y están en **todos los planes de pago, incluido Go**,
  con intervalos propios y monitorización de webs en tiempo real
  ([guía](https://findskill.ai/es/blog/tareas-programadas-chatgpt/)). El dato
  del 14-10 —"una vez por hora, informan en vez de ejecutar"— ya no vale.

**Dónde gana Kairo**: amplitud. Es un asistente completo —Gist, Mentes,
memoria, cuatro niveles— y no cobra por trámite. **Dónde pierde**: en la
puerta. Kairo tiene **tres páginas públicas** (`/`, `/precios`, `/legal`) y
ninguna responde a quien busca su problema.

## Ya hay usuarios (2026-10-25)

Hasta hoy los agentes razonaban con que Kairo no tiene usuarios —el reloj
informa de **0 Co-Works y 0 papeles**, y de ahí salió el "suena en una casa
vacía" del 22-10—. **Es falso para el chat.** El commit `688ecb2` del dueño
(24-10) dice que **cuatro personas** avisaron de que Kairo da datos viejos, y
explica por qué: con una sola clave de Gemini la cuota gratuita se agota a
media tarde y el buscador deja de funcionar.

Lo que esto cambia, y hay que tenerlo delante al priorizar: **lo que se
prometa en la web ya lo lee alguien, y lo que falle ya lo nota alguien.** Lo
de "no es urgente porque no hay nadie" vale para los Co-Works y los avisos de
plazos; no vale para el chat.

**Y la capa de Gemini, contestada de rebote**: ese mismo commit habla de
*"Gemini's free tier"* como lo que le está pasando a Kairo, así que la cuenta
es **gratuita**. Consecuencia directa: el "No" sobre entrenamiento **no vuelve**
a `/precios`.

## Lo que cuesta "trabajar mientras no estás", y con quién compite Team (2026-10-29)

Dos cosas que cambian cómo se razona, y por eso están aquí y no solo en el
informe del día.

**ACTUALIZADO EL 11-11, Y EL SUELO SE HA MOVIDO A FAVOR DE KAIRO.** Lo de abajo
se escribió el 29-10 diciendo que *"ChatGPT Tasks y Gemini Scheduled Actions
cuestan los dos ~20 $"*. Verificado hoy, eso ya no es verdad y conviene razonar
con lo nuevo:

- **ChatGPT Go**, en España, **~8 €/mes** —salió a 9,99 € en noviembre de 2025—,
  con tareas programadas en **todos** los planes de pago
  ([Xataka Android](https://www.xatakandroid.com/inteligencia-artificial/chatgpt-go-llega-a-nuestro-pais-misil-a-gemini-asi-queda-batalla-precios-ia-espana)).
  `(sin verificar al euro: una guía de agosto dice 7,99 € y otra 8 €)`.
- **Google** ha abierto **AI Plus a 4,99 €/mes**, y ese plan **no** trae
  Scheduled Actions: para eso sigue haciendo falta **AI Pro, 21,99 €/mes**
  ([blog de Google](https://blog.google/products-and-platforms/products/gemini/scheduled-actions-gemini-app/),
  precios de resultados de búsqueda).
- El tope de los dos sigue en **10** tareas activas.

**Lo que fija, y es el argumento de precio de Kairo**: el suelo para tener una
IA que trabaja sola es **~8 €** en OpenAI y **21,99 €** en Google. Kairo da **un
Co-Work que se ejecuta cada día en el plan gratuito, sin tarjeta**, y **25 en
Supreme contra los 10 de los dos**. Lo que ya no se puede decir es que el tope de
Kairo+ sea "el mismo que los grandes": son **5 contra 10**.

**1. Ya hay precio de referencia para la frase con la que se vende Kairo.**
**ChatGPT Tasks y Gemini Scheduled Actions cuestan los dos ~20 $ al mes**
—ChatGPT Plus y Google AI Pro—, el tope de las dos es de **10 tareas
programadas a la vez**, y **en Gemini el plan gratuito no las puede usar**
([techbuzz](https://www.techbuzz.ai/articles/google-gemini-catches-up-to-chatgpt-with-scheduled-actions),
[digitalcitizen](https://www.digitalcitizen.life/gemini-scheduled-actions-how-to-automate-tasks-with-google-gemini/),
[flozic](https://www.flozic.ai/blog/comparison/gemini-vs-chatgpt)), de
resultados de búsqueda y con las cifras bailando entre 19,99 $ y 20 $.
Lo que eso fija, y hay que usarlo al priorizar y al redactar:
- **Los topes de Co-Works, rehechos la noche del 10-11 y ahora por plan**
  (`COWORKS_POR_PLAN` + migración `0023_topes_por_plan.sql`, que es la que
  manda): **1 en Free, 5 en Kairo+, 25 en Supreme**; Mentes, **3 / 30 / 150**.
  *Esta línea decía "el tope de 10 Co-Works no es una carencia: es el mismo que
  tienen los dos grandes", y era verdad hasta esa noche, cuando el tope único de
  10 dejó de existir.* Lo que cambia al redactar y al priorizar:
  - **Supreme gana el argumento**: 25 encargos a la vez contra los **10** de
    ChatGPT Plus y Google AI Pro, y a 24,99 € contra ~20 $. Antes empataba.
  - **Kairo+ lo pierde**: 5 contra 10, por 9,99 € contra ~20 $. Sigue siendo la
    mitad de precio por la mitad de encargos, así que es defendible, pero ya no
    se puede decir "el mismo tope que los grandes" sin mentir.
  - Y el motivo está escrito en su comentario, que conviene citar en vez de
    inventar otro: un Co-Work cuesta 8 créditos y se ejecuta cada mañana, así
    que con los 2.000 al mes de Kairo+ cinco diarios son 40 y dejan sitio para
    chatear; prometer más sería **prometer trabajadores que no aparecen**.
- Un Co-Work cuesta **8 créditos** (`CREDITOS.normal`, leído en
  `api/coworks/ejecutar/route.ts:49` el 10-11) y el plan Free trae **40 al
  día**, así que Kairo deja **probar sin tarjeta** lo que ellos cobran a 20 $.
  Es el argumento de precio más fuerte que tiene y no está escrito en ninguna
  parte (P2). *Decía 4 y 15, que eran las cifras del 29-10; la escala se dobló
  el 05-11 y la proporción no cambia —cinco Co-Works al día—, así que el
  argumento aguanta igual.*
- Pero la frase honesta **no** es "cinco Co-Works gratis al día": esos 40
  créditos son los mismos del chat.

**2. Team dejó de ser un escaparate el 28-10, y entró en un mercado con
precio.** El botón de Contratar crea un Co-Work de verdad, y la ficha del
Abogado promete revisar contratos. Quien ya hace eso en español:
**Prudencia AI** (riesgos y desequilibrios **por gravedad y con la norma que
los justifica**, prueba gratuita), **ClausIA** (cláusula por cláusula contra la
ley española, **3 análisis gratis sin registro**) y **precioalquiler.com**
(solo alquiler, **9,99 € el análisis**, contra la LAU y la Ley 12/2023); arriba,
**Maite.ai** a 99-120 €/mes con derecho español nativo y **Luminance** a precio
empresarial. **Los tres últimos `(sin verificar)`**: salieron en títulos de
resultados y una segunda búsqueda dirigida no los reprodujo —el mismo fallo que
con Lexlyia—, y desde la sede no se puede abrir ninguna web.
**Dónde no compite nadie**: ninguna de ellas es un abogado **que vuelve solo
cada día**. Son herramientas de subir un archivo. Eso es lo que Kairo tiene y
nadie más, y es por donde hay que contarlo.
**Y el dato que decide la pregunta pendiente de las cláusulas abusivas**: una
comparativa del propio sector advierte de que estas herramientas detectan
cláusulas ausentes e incoherencias pero **no juzgan si un trato es bueno**
([kissmyskills](https://kissmyskills.com/es/blogs/news/ai-contract-review-tools-compared)).
La prudencia de `/contratos` no es timidez: es la posición del sector.

## Lo que cuesta la máquina, y la fecha que lo cambia (2026-11-05)

Kairo va sobre Gemini, así que el precio y los límites de esa API **son su cuenta
de resultados**. Dos cosas, las dos de la tabla oficial de precios
([ai.google.dev](https://ai.google.dev/gemini-api/docs/pricing)), leídas de
resultados de búsqueda porque desde la sede no se abre ninguna web:

- **La capa gratuita usa los datos para mejorar los productos de Google.** La
  tabla trae una fila *"Used to improve our products"*: **Yes** en gratuita,
  **No** en pago. Y la capa de Kairo ya se sabía desde el 25-10 (ahí arriba): es
  la **gratuita**. Conclusión, sin más vueltas: **la frase de `/precios` que
  promete que no se entrena con tus conversaciones es falsa mientras la cuenta
  siga así.** No falta ningún dato; falta una decisión del dueño: pagar la capa
  o quitar la frase.
- **Hay una subida con fecha: el 1 de enero de 2027.** En esa misma tabla el
  tramo **Flex** pasa de **0,375 $ a 0,75 $**. Y varios sitios de terceros
  informan de que **Gemini 3.8 Flash** —uno de los diez modelos que la cadena de
  Kairo usa hoy— está en **0,75 $ / 3,75 $** por millón de tokens y **dobla ese
  mismo día** `(sin verificar: lo dicen ellos, no una página de Google)`. La
  dirección y la fecha coinciden con la tabla oficial.

**Para qué sirve saberlo**: los precios de los planes y el valor del crédito
están escritos para el coste de hoy, y el coste tiene fecha de caducidad. Y
Kairo todavía no sabe cuánto gasta por mensaje, porque no hay analítica ni tope
de gasto en el proveedor.

## Los tres números que importan al lanzar

De la especificación, sección 8. Se miran cuando haya datos, no antes:

1. **Coste de API por usuario activo** — si pasa de 1 €/mes en usuarios free,
   hay fuga.
2. **Conversión de free a pago** — por debajo del 2% hay que revisar el plan
   gratuito.
3. **Cuántos vuelven al día siguiente** — si nadie vuelve, ningún precio lo
   arregla.

## Un nicho nuevo en el que Kairo compite desde el 19-12: estudiar (2026-12-23)

Desde el 19-12 Kairo tiene **modo Estudio** con repaso espaciado (SM-2) y, desde
el 22-12, **examen cronometrado** y los exámenes que ya tienes en Google
Calendar. Eso la mete en un mercado que no estaba en este archivo. Cifras **de
resultados de búsqueda, sin abrir ninguna web**, y pendientes de una segunda
búsqueda salvo donde se diga:

| | Qué cobra | Qué hace |
|---|---|---|
| **NotebookLM** (Google) | **gratis** | Preguntar a tus propios apuntes |
| **Anki** | gratis · iOS 24,99 $ una vez | El estándar del repaso espaciado, con curva de aprendizaje alta |
| **Revizly** | gratis 2 temas/mes · **34,99 €/año** | Test y flashcards con repetición espaciada, **en español** |
| **Laxu AI** | 4,99 $/mes · 39,99 $/año | Tarjetas con IA desde PDF, imagen y audio |
| **SuperOpo** | **9,99-29,99 €/mes** | Oposiciones, con test y repaso espaciado |
| **Quizlet** | Plus 35,99 $/año | El plan gratis limita bastante |

**Lo que esto cambia para decidir**: en este nicho **Kairo+ es cara mirada sola**
—9,99 €/mes contra 34,99 €/año de Revizly o gratis de Anki + NotebookLM—, así que
Estudio no se vende por precio. Se vende por lo único que no hace ninguno de los
seis: **meter el repaso espaciado en tu Google Calendar** y sacar de ahí el examen
que ya tienes puesto. Y hoy eso **no está escrito en ninguna página**: es la única
función de Kairo sin página de intención.

**Y un dato que vale como argumento en `/multas` y en `/contratos`**: Economist &
Jurist informa de una **sanción de 1.800 € por presentar un recurso con
jurisprudencia inventada**
([economistjurist](https://www.economistjurist.es/tag/control-humano/)). Es el
riesgo real de la IA barata de al lado, y es exactamente lo que el prompt de Kairo
prohíbe en `NO TE INVENTAS NADA. NUNCA.`

**Corrección de este mismo informe, que conviene que quede aquí**: el aviso de
plazos **no es exclusivo de Kairo**. GovEasy —el competidor más cercano desde el
17-10— también vigila plazos y avisa. Lo propio de Kairo es que el aviso salga
**del papel que tú le has dado** y dentro de un asistente que además contesta, no
que avise.

## GovEasy, al día (2026-12-26)

El competidor más cercano desde el 17-10, revisado hoy y **reaparecido en una
segunda búsqueda dirigida**, que es lo que lo mantiene en este mapa. Cifras **de
resultados de búsqueda, sin abrir la web**:

- **Su IA se llama «Tramití» y no solo informa: RELLENA formularios oficiales y
  VIGILA PLAZOS.** Lo segundo es lo que Kairo llama suyo.
- **Su plan gratuito da 30 consultas al día**; uno superior, 100.
- **Está en España y Portugal**, con *«un asistente por país, fuentes oficiales
  separadas»*.
- **Tiene red de gestores humanos** con **comisión del 12 %** sobre lo cobrado al
  ciudadano, y su IA les pre-cualifica los contactos. **Kairo no tiene salida
  humana.**
- **Sus precios no cuadran ni entre sus propias páginas**: 4,99 €/mes con plan
  gratuito sin permanencia, sueltos desde 2,99 €, y un *«Ciudadano Pro»* a
  **9,99 €** en los datos estructurados de su portada.

**Y una corrección de nuestro informe del 23-12**: allí se escribió que GovEasy es
*«el doble de barato»* que Kairo+. Eso vale para su **entrada**; **su plan alto de
ciudadano cuesta 9,99 €, lo mismo que Kairo+**.

**La comparación que más escuece, y es del plan gratuito**: Tramití da **30
consultas al día** y Kairo Free da **40 créditos = 20 preguntas** en nivel rápido
(`lib/planes.ts`). El competidor más cercano regala **la mitad más de preguntas**.
