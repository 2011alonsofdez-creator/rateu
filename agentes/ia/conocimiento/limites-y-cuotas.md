# Límites y cuotas de los motores de Kairo

**Última revisión: 2026-12-19** (apartado 9, nuevo, y es el que cambia la
premisa de todo lo demás: **desde el 15-12 la cadena empieza por modelos DE
PAGO**, así que el techo gratuito ya no es el techo del camino que contesta).
Antes, el **2026-12-11** (apartados 7 y 8: el presupuesto de tiempo de una
respuesta y la cuota de la voz; y el 10-12, los topes de OpenRouter
comprobados). Antes, el **2026-12-02** (apartado 0, que cambia la conclusión
práctica de todo lo demás). **Escrito el 2026-11-24.** Lo escribió `kairo-entrenador` (área 3) el
2026-11-24, después de que el guardián encontrara a Kairo muda cuatro días
seguidos y de descubrir que **la pregunta que llevábamos 39 días dándonos por
contestada no lo estaba**.

Este archivo existe porque las dos averías más largas de Kairo —la del 26-10
("deja de buscar cada tarde") y la del 20-11 ("no contesta a un desconocido")—
son las dos la misma avería: **se acabó el cupo diario y nadie lo vio venir.**
Y porque al mirarlo de cerca resulta que no sabíamos leer nuestro propio
diagnóstico.

Como todo lo de esta carpeta: **esto no viaja con la app y no llega al prompt.**
Es la referencia de los agentes y el sitio donde se comprueba un dato antes de
escribirlo en `kairo/src/lib/ia/prompt.ts`.

---

## 0. LO QUE HA CAMBIADO EL 28-11, Y HAY QUE LEERLO ANTES QUE NADA

**"Se ha quedado sin cuota de Gemini" ya NO quiere decir "Kairo no contesta".**

Este archivo se escribió el 24-11 sobre una premisa que entonces era cierta: las
dos averías más largas de Kairo eran la misma —se acaba el cupo y se queda
muda—. **El 28-11 el dueño cambió eso** (`Search: real web pages (official
first) lead when Gemini had no quota`): cuando Gemini no tiene cupo, la búsqueda
ya no se cae, la toman **Google Noticias por RSS y la lectura de páginas
públicas**, que no gastan cuota de nadie.

**Medido tres veces, en tres días y a tres horas distintas**, en el log de su
`control-diario.yml`:

| Cuándo | Gemini | Resultado del control |
|---|---|---|
| 29-11, 17:11 | las tres claves sin cuota | **13 de 13** |
| 30-11, 21:40 | las tres claves sin cuota | **13 de 13** |
| 02-12, 06:10 | las tres claves sin cuota (153 líneas de *"sin cuota"*) | **13 de 13** |

Las ocho preguntas que deben buscar encontraron lo suyo —con fuentes de
`sede.agenciatributaria.gob.es`, `lamoncloa.gob.es`, Wikipedia, prensa— y las
cinco que no deben buscar no buscaron.

**Qué significa esto para un agente que esté diagnosticando:**

- Ver `gemini:429` en un log **ya no es un hallazgo por sí solo**. Lo que hay
  que mirar es si la respuesta llegó, no por dónde llegó.
- Lo que sigue dependiendo del cupo es **escribir la respuesta** (el modelo que
  redacta), no **encontrar los datos**. Son dos cosas distintas y hasta el 28-11
  caían juntas.
- Y la prueba de la portada sigue siendo la que decide: el 02-12 contestó
  `{"texto":"FUNCIONA"}` con las tres claves agotadas.

**Y una pieza nueva en el tablero: Tavily.** Desde el 28-11 hay un buscador con
clave propio, y su estado se ve en `/api/control` (`buscadores`): el 02-12 daba
`tavily: true, estado 200, 2 resultados`, y `brave: false`.

**Ojo a no confundirlo con el "Repuesto 1" de `/api/estado`**, que sigue
diciendo **NO**: ese es el buscador de pago **vía OpenRouter**, apagado a
propósito con `KAIRO_SIN_BUSCADOR_PAGADO`. Son dos cosas distintas con el mismo
nombre de pila, y leerlas como una sola cuesta un diagnóstico entero.

## 1. Las cuotas de Gemini son POR PROYECTO, no por clave

**Esto es lo más importante del archivo y corrige una creencia nuestra de 39
días.**

Lo que dice la documentación de Google: los límites (RPM, RPD, TPM) se aplican
**por proyecto, no por clave de API**. Crear más claves dentro del mismo
proyecto **no multiplica la cuota**: son varias puertas al mismo contador. La
única forma de tener cuotas separadas es tener **proyectos separados**.

- Fuente: <https://ai.google.dev/gemini-api/docs/rate-limits>
- Comprobado el 24-11 con dos búsquedas independientes. **No se ha podido abrir
  la página desde la sede** (esta máquina no tiene salida a internet, apartado 2
  del protocolo): lo anterior viene del resumen del buscador citando esa página,
  y de varias fuentes secundarias que coinciden. Si alguien puede abrirla, que
  confirme la frase exacta y borre esta advertencia.

**Lo que esto rompe de lo nuestro:**

`/api/estado` dice *"Gemini: 3 clave(s)"* y lo venimos apuntando cada día como
si fuera cuota repartida. El propio código lo dice en `cerebros.ts:101-108`: *"el
único trabajo de esa pantalla es decir si de verdad hay cuota repartida"*. Pues
bien: **contar claves no puede contestar esa pregunta.** Tres claves son tres
cuotas solo si están en tres proyectos distintos; si están en uno, son una cuota
y tres llaves de la misma puerta.

**Cuál de las dos cosas es, no lo sabemos y no se puede saber desde aquí**: no
sale en `/api/estado`, no está en el código y hace falta mirar la consola de
Google Cloud. Es una pregunta para el dueño, y está en el backlog del 24-11.

**Y de aquí sale una corrección a lo que llevábamos cuatro días pidiéndole.**
Desde el 20-11 el aviso decía *"una clave de Gemini aparte para el generador de
entrenamiento"*. Si esa clave nueva sale del mismo proyecto, **no arregla nada**:
el generador seguiría comiéndose la cuota de producción. Lo que hay que pedir es
**un proyecto de Google Cloud aparte** para el generador.

## 2. Cuándo se renueva la cuota diaria de Gemini

A **medianoche del Pacífico**, y los límites por día (RPD) son los que se
reinician ahí.

- Fuente: la misma página de arriba, con la misma advertencia.
- En hora UTC eso es: **08:00 UTC en invierno** (PST, UTC−8) y **07:00 UTC en
  verano** (PDT, UTC−7). En hora española, **09:00** en invierno y **09:00** en
  verano también, por casualidad de los dos cambios de hora.

**Por qué esto importa para los agentes, y es el error que más caro ha salido:**
el guardián dispara a las **06:12 UTC**, o sea **1 h 48 min antes de que se
renueve el día**. Mide a Kairo en el minuto en que la cuota lleva ~22 horas
gastándose: el peor de las 24. Durante días hemos dado por "Kairo está muda" lo
que estaba medido solo al final de la jornada de cuota. La prueba de la portada
no mentía; mentía la hora a la que la mirábamos.

**ACTUALIZADO EL 02-12: la hora buena para medir es la que NUNCA llega.** El
dueño montó su `control-diario.yml` a las **08:47 UTC** a propósito —*"con la
cuota de Gemini recién renovada"*, lo dice el comentario del workflow—, y es
exactamente la medición que contestaría si las tres claves comparten proyecto.
No ha ocurrido ni una vez: ese control se ha ejecutado a las **17:11** (29-11),
**21:40** (30-11) y **06:10** (02-12), o sea **veintiuna horas tarde** respecto
a su hora. No es cosa suya: los `cron` de GitHub en este repositorio entregan el
**4 %** de lo que piden.

Conclusión para quien vuelva a intentarlo: **no se puede medir "justo después de
la renovación" con un `cron` de GitHub.** O lo mira él en la consola de Google
Cloud, o se mide a mano lanzando el workflow a esa hora.

**Y el recuento de lo medido hasta hoy**: las tres claves estaban sin cuota en
las **cuatro** veces que se ha mirado —00:05 del 28-11, 17:11 del 29, 21:40 del
30 y 06:10 del 02-12—, o sea a cuatro horas muy distintas del día. Eso **no
prueba** el proyecto único, porque la cuarentena (`cuarentena.ts`) cachea "esta
clave estaba agotada hace un rato" y las líneas salen a 0 ms sin llamar; pero
cuatro de cuatro, a cuatro horas, es lo más cerca que se puede estar sin abrir
la consola.

Hay informes de usuarios de que el contador a veces no se reinicia a su hora.
`(sin confirmar)`, y son foros, no Google. Conviene saber que existe antes de
dar por hecho que un 429 pasada la medianoche del Pacífico es culpa nuestra.

## 3. Cómo se lee de verdad `intentos`, y cómo NO

Cuando Kairo no puede contestar, `/api/probar` devuelve algo así:

```json
{"error":"sin_cerebros","intentos":["gemini:429","gemini:429","extra:429","extra:429"]}
```

**Cada elemento es `proveedor:código`. El proveedor, no el modelo y NO la
clave** —lo dice `api/probar/route.ts:183-185`: *"Solo el proveedor y el código:
ni el modelo exacto ni el mensaje del servidor"*—.

Así que **`gemini:429` dos veces NO significa "dos claves agotadas"**, ni tres,
ni las que haya puestas. Significa que a dos modelos de Gemini se les preguntó y
los dos devolvieron 429. La cadena de esa ruta se arma en
`api/probar/route.ts:178-180`: dos modelos de la cadena con filtro de edad y dos
de la cadena sin él, cuatro en total, porque *"cuatro intentos son ya quince
segundos de espera"*.

Dicho de otra forma: ese JSON dice **que no hay cupo**, no **cuántas cuotas se
han agotado**. Yo mismo estuve a punto de escribir "las tres claves están
agotadas" el 24-11, y no es lo que pone.

## 4. El respaldo: OpenRouter y sus modelos `:free`

La cadena de respaldo **no se lee del repositorio**: se configura en Vercel. El
24-11 `/api/estado` daba cuatro modelos, los cuatro `:free`:

- `google/gemma-4-31b-it:free`
- `google/gemma-4-26b-a4b-it:free`
- `nvidia/nemotron-3.5-lightning:free`
- `nvidia/nemotron-3.5-super-vl:free`

Y el 12-11 eran otros tres. **`main` no se había movido**, así que cambiaron en
Vercel. Consecuencia práctica para cualquier agente: **mirar el código no te
dice qué motores tiene Kairo hoy**; eso solo lo dice `/api/estado`. El 19-11 ya
se escribió una viñeta en el prompt para que Kairo tampoco recite la lista de la
web como si la viera.

Que los cuatro sean `:free` tiene un lado bueno y uno malo. El bueno: no cuesta
por consulta, que es lo que resolvió el P1 del 26-10. El malo: **tienen tope
diario igual que Gemini**, y el 20-11 y el 24-11 dieron `extra:429`, o sea
agotados también. Un 429 prueba además dos cosas buenas, y conviene recordarlo
porque nos costó tres días de diagnóstico equivocado: que **se llega** al
proveedor y que **la clave vale**. Un 401 o un 403 serían lo contrario; el código
los distingue (`veredictoDeClave`, en `api/estado/route.ts:78`).

El cupo gratis de OpenRouter sube si la cuenta tiene saldo —el backlog del 15-11
lo cifra en 10 $ para pasar de 50 a 1.000 peticiones al día—.

**COMPROBADO EL 10-12, y este archivo lo pedía: *"antes de repetirlo en un
informe, que alguien lo mire con `WebSearch`"*.** Se repitió en el aviso de esta
mañana, así que se ha mirado. Dos cifras, las dos coincidentes en varias fuentes
*(de resultados de búsqueda; desde la sede no se abre la web de OpenRouter)*:

| Tope | Cuánto |
|---|---|
| **Por minuto** | **20 peticiones** a modelos `:free` |
| **Por día** | **50** sin compra · **1.000** si la cuenta ha comprado saldo alguna vez |

El umbral de la compra lo ponen las fuentes **alrededor de 10 $** y no coinciden
en si es "más de 10 $" o "10 $ o más". Y la cuenta es **global**: la propia
documentación dice que abrir más cuentas o más claves no sube nada.

**Lo que esto añade, y es nuevo: el tope por minuto.** Hasta hoy este archivo
solo hablaba del diario. Importa porque **el examen del dueño manda 13 preguntas
en un solo `Promise.all`**, y eso solo ya roza los 20 por minuto. Cuando salga un
`429`, antes de darlo por "techo diario" hay que mirar si el mensaje trae
`free-models-per-day`: es lo que distingue el código (`lib/ia/cuarentena.ts`) y
hoy el log del examen no lo imprime.

## 5. Lo que NO se puede saber desde la sede

Para que ningún agente lo intente otra vez y lo apunte como roto:

- **Si Kairo contesta ahora mismo.** Esta máquina no sale a internet. Se mide
  lanzando `probar-portada.yml` desde GitHub.
- **En qué proyecto está cada clave de Gemini.** Hace falta la consola de Google
  Cloud, que es del dueño.
- **Cuánta cuota queda hoy.** Ni `/api/estado` ni el log lo dicen: solo se ve el
  429 cuando ya se acabó. Medir el consumo haría falta pedirlo a Google.
- **Quién se está comiendo la cuota.** El 20-11 se culpó al generador de
  entrenamiento; el 24-11 se comprobó que **no ha corrido desde el 19-11** y la
  cuota se agota igual. Así que hay otro consumidor y no sabemos cuál.

## 6. Qué debe decir Kairo cuando se queda sin cupo

Lo que ya está hecho, para no repetirlo: desde el 20-11 la caja de probar de la
portada distingue el caso y dice la verdad —*"ahora mismo estoy a tope y no puedo
contestar: no es tu pregunta, es que se ha agotado la cuota de hoy"*— en vez del
*"prueba otra vez en un momento"* de antes, que invitaba a reintentar justo
cuando reintentar no servía de nada (`i18n.tsx`, clave `try.saturado` en las líneas 49 y 700, los dos idiomas;
`Probar.tsx:67` la enciende con `sin_cerebros` y `sin_modelos`).

Lo que **no** está comprobado: qué ve un usuario **con cuenta** cuando pasa lo
mismo dentro del chat. Es una pregunta abierta para un área 4 (casos límite), no
para este archivo.

Y la regla de fondo, que vale para el prompt: **del cupo se habla sin
inventarse la hora.** Kairo no sabe cuándo se le renueva la cuota —depende de la
configuración de quien la lleva— así que no promete "vuelve en una hora". Dice
que se ha agotado, que se renueva sola y que no es culpa de la pregunta.

## 7. El presupuesto de tiempo de una respuesta (11-12)

**Por qué existe esta sección.** Hay una función del producto que lleva **cuatro
exámenes seguidos sin salir** —el resumen por capítulos— y hasta hoy se decía
"es el modelo" o "es el tope". Está en el código, con dos números, y conviene
que los sepa quien escriba el prompt o un ejemplo.

### Los números, con su línea

| Qué | Cuánto | Dónde |
|---|---|---|
| Lo que tiene **cada modelo para EMPEZAR** a contestar | **25 s** | `lib/ia/proveedores.ts:638` — `pet.plazoInicio ?? 25_000` |
| Lo mismo, **en el examen diario** | **20 s** | `api/control/respuestas/route.ts:109` — `Math.min(20_000, quedan)` |
| Lo que dura entera una llamada del **chat** | **60 s** | `api/chat/route.ts:67` — `maxDuration = 60` |
| Lo que dura entera una llamada de **voz** | **30 s** | `api/voz/route.ts` |
| Lo largo que puede escribir un **resumen por capítulos** | **16.000** tokens de salida | `lib/ia/especialistas.ts:62` — `salidaMinima("libros")`, con el comentario *"un resumen por capítulos no cabe en 4.000"* |

### La cuenta que explica el fallo

Si un modelo no empieza, se le espera **25 s** (20 en el examen) y se pasa al
siguiente. **Dos modelos que no empiezan se comen el minuto entero**, y lo
medido encaja con eso:

| Examen | Resultado | Tiempo |
|---|---|---|
| 31 (08-12) | `ninguno` | 48.001 ms |
| 32 (10-12) | `nemotron-3-ultra-550b:free`, respuesta incompleta | 50.000 ms |
| 33 (11-12) | `ninguno` | 44.318 ms |

**Al día 19-12, y la serie ha cambiado de forma.** Con los modelos de pago
delante, esta pregunta **sale, cuatro veces seguidas**:

| Examen | Quién | Tiempo | |
|---|---|---|---|
| 34 (12-12) | `super-vl:free` | 31.714 ms | ✅ |
| 35 (13-12) | `ninguno` | 44.347 ms | ❌ |
| 36 (14-12) | `lightning:free` | 50.001 ms | ❌ |
| **43** (16-12, 04:17) | `qwen` | **29.226 ms** | ✅ |
| **45** (16-12, 19:25) | `qwen` | **37.636 ms** | ✅ |
| **46** (17-12, 15:46) | `qwen` | **29.981 ms** | ✅ |
| **47** (18-12, 15:43) | `qwen` | **45.825 ms** | ✅ |

**Y hay que leer esa columna con cuidado, porque esta mañana yo la leí mal.** El
guardián del 19-12 escribió *"29,2 → 37,6 → 45,8, tres puntos y subiendo"*, y eso
**no es lo que dicen los cuatro datos**: entre el 37,6 y el 45,8 está el run 46
con **29,9**, que baja. Lo que hay no es una subida: son **cuatro medidas entre
29 y 46 segundos, las cuatro aprobando**, contra un corte de 50. Lo que sigue
siendo verdad es lo otro: **el peor día deja 4,2 s de margen**, y el presupuesto
de tiempo de la función no ha cambiado —lo que ha cambiado es que ahora hay un
modelo que **empieza**—.

**44.318 ms son casi exactamente dos esperas de 20 s más lo que tarda en
rendirse.** Y entre el 32 y el 33 el dueño cambió el suplente del especialista
—Gemma 4 31B en vez del Ultra—, o sea que **con tres configuraciones distintas
el tiempo no se mueve**: 44, 48 y 50 segundos. No es el modelo: es que pedir
**16.000 tokens** a un modelo gratuito no cabe en un minuto.

### Lo que esto significa para lo que Kairo dice

Una respuesta que no cabe en el tiempo que hay **no se arregla eligiendo otro
modelo**: se arregla **no intentando que quepa**. Está escrito con su respuesta
ideal en `agentes/ia/ejemplos/2026-12-10-tres-casos-del-techo-gratuito.md`, caso
2: anunciar en la primera frase que va por tramos, dar los primeros capítulos y
dejar la continuación en una palabra. Lo que convierte un texto cortado en una
entrega es haberlo dicho antes de empezar.

### Lo que NO está comprobado

- **Si en el chat pasa lo mismo que en el examen.** El examen da 20 s por modelo;
  el chat usa el valor por defecto, **25 s**, y encima gasta tiempo en buscar
  antes. Así que en el chat el margen es **menor**, no mayor. Nadie lo ha medido
  desde dentro del chat. `(sin confirmar)`
- **Cuántos modelos llega a probar** antes de rendirse. El log del examen dice
  `ninguno`, no cuántos lo intentaron. Con esa línea se sabría si son dos esperas
  de 20 s o algo distinto.

## 8. La voz tiene su propia cuota, y nadie la mira (11-12)

La lectura en voz alta (`api/voz/route.ts` + `lib/ia/voz-gemini.ts`) usa un
modelo **de voz de Gemini** —`gemini-3.8-flash-tts` por defecto, cambiable con
`KAIRO_MODELO_VOZ`—, no los modelos del chat. Dos consecuencias:

1. **Es otra cuota.** Que los Gemini del chat estén agotados no deja muda a
   Kairo por sí solo, y que la voz funcione no dice nada del chat. Son contadores
   distintos.
2. **Pero depende de Gemini**, y Gemini no ha contestado **ni una vez** en las
   123 respuestas medidas del registro de motores. Si esa clave está agotada o no
   está, **la voz no suena**, y eso **no lo comprueba nada**: ni el examen, ni
   `probar-portada`, ni `revisar.yml`. `(sin confirmar)`: no se ha visto fallar,
   tampoco funcionar.

Y un tope que sí está medido y es del propio código: **60 trozos cada 10 minutos
por persona**, unos 30.000 caracteres, con el motivo escrito al lado —la cuota de
voz es una para todos, así que sin tope una sola cuenta podía dejar sin voz a
todo el mundo—.

---

## 9. DESDE EL 15-12 LA CADENA EMPIEZA POR MODELOS DE PAGO, Y ESO CAMBIA LA PREMISA DE ESTE ARCHIVO (19-12)

**Lo que hay que leer antes que los apartados 1 a 6**, igual que el apartado 0 en
su día. Este archivo se escribió para un mundo en el que **todo lo que contestaba
era gratis y tenía tope**. Ese mundo se acabó el 15-12 a las 17:34.

### Qué cambió, con su línea

`lib/ia/proveedores.ts` (commit `58a4916`, *"Paid OpenRouter models first,
credit-safe"*):

```
const DE_PAGO = ["qwen/qwen3.8-flash", "anthropic/claude-haiku-5.5"];
```

Van **por delante** de `PREFERIDOS` y de los `:free`, y se apagan sin tocar
código con `KAIRO_EXTRA_SIN_PAGO=1` en Vercel. El 16-12 a las 18:27 (`99134ab`)
añadió además un **tope de gasto**: solo los gratis y esos dos de pago baratos.

### Lo que eso significa para los apartados anteriores

| Apartado | Qué decía | Qué hay que leer hoy |
|---|---|---|
| **4** (OpenRouter `:free`) | el techo es **50 peticiones al día** sin compra, 1.000 con saldo | **ya no es el techo del camino que contesta**: contestan los de pago, que no tienen ese tope. El 50/día sigue valiendo para lo que caiga a los `:free`, que ahora es el último escalón |
| **0** (se acabó el cupo ≠ Kairo muda) | sigue en pie | y se refuerza: ahora hay un escalón **antes** de los gratis |
| **6** (qué dice Kairo sin cupo) | sigue en pie | pero el caso es menos probable |

**Y una cosa que NO cambia y conviene no confundir**: los 10 $ de OpenRouter no
se pidieron para subir el tope gratuito, sino para que hubiera un camino sin
tope. Eso ya está: **un modelo de pago no contesta sin saldo**, y lleva cuatro
exámenes contestando.

### Lo medido, que es lo que convierte esto en conocimiento y no en una nota

**Cuatro exámenes seguidos** —runs **43** (16-12), **45** (16-12), **46**
(17-12) y **47** (18-12)— los ha contestado **`qwen/qwen3.8-flash`**, todas las
preguntas salvo las que resuelve la calculadora. Y los tiempos cayeron a la
mitad: de 11-33 s con los `:free` a **3,8-21,6 s**.

### Lo que cuesta una respuesta, con la aritmética a la vista

Precio de `qwen3.8-flash`, **bajado el 9-12** de 0,15/0,47 a **0,113 / 0,382 $**
por millón de tokens (entrada/salida) *(de resultados de búsqueda; varios
agregadores siguen publicando la tarifa vieja, así que la cifra buena la dice la
factura)*:

| | Tokens | Coste |
|---|---|---|
| El prompt maestro | **~6.200** (21.603 caracteres medidos el 16-12 ÷ 3,5) | 0,0007 $ |
| Resultados de búsqueda, cuando los hay | +4.000 aprox. | 0,0005 $ |
| La respuesta | ~800 | 0,0003 $ |
| **Por respuesta** | | **0,001-0,0015 $** |

**Entre 700 y 1.000 respuestas por dólar.** Es una estimación —los tokens salen
de dividir caracteres, no de contarlos— y se escribe con su aritmética para que
cualquiera la rehaga. El orden de magnitud es lo que importa: **el motor ha
dejado de ser el problema económico de Kairo**.

### El escalón de Haiku, que es el número que hay que tener escrito antes de necesitarlo

`anthropic/claude-haiku-5.5`, el segundo de pago, cuesta **0,10 / 0,50 $** por
millón **hasta 100.000 tokens de prompt** y **×5 por encima** (0,50 / 2,50 $)
*(de resultados de búsqueda, sin abrir la página oficial)*. Una respuesta normal
anda por los 10.000 tokens: **diez veces por debajo**. Dónde puede acercarse: un
papel largo en Paperwork, un Gist de una página muy larga, o una conversación de
muchas vueltas.

Y la lectura de **caché** cuesta **0,01 $ por millón**, una décima parte de la
entrada. Kairo manda **los mismos 6.200 tokens de prompt maestro en todas y cada
una de las respuestas**, que es el caso de libro de la caché, y hoy no se usa.

### Lo que sigue sin poderse saber desde la sede

Cuánto saldo hay. El apartado 5 vale igual: eso solo lo ve él en OpenRouter. Lo
que sí se puede ver desde aquí, y es lo que hay que mirar, es **qué modelo firma
cada respuesta en el log del examen**: el día que vuelva a aparecer un `:free`
delante, o el saldo se ha acabado o alguien ha puesto `KAIRO_EXTRA_SIN_PAGO`.
