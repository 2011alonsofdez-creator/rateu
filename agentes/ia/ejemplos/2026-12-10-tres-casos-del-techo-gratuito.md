# Tres casos del techo gratuito (área 2, 10-12): lo que ve la persona cuando el único motor que hay se queda sin cupo

**Área**: chat, chat con buscador, Gist, Paperwork
**Modo de edad**: adulto en los tres (el tercero vale igual en adolescente)
**Dificultad**: media el 1 y el 2, **alta el 3**
**Por qué importa**: los tres salen de **una sola medición de esta madrugada**, no
de imaginar. El examen del dueño de las **00:02** (run 32) dejó esto:

```
❌ resumen de el principito por capitulos · normal
   · nvidia/nemotron-3-ultra-550b-a55b:free · 50000 ms · no dice lo que debe
❌ Gist · resumir es.wikipedia.org/wiki/Mercadona
   · ninguno · 51883 ms · falló: 429 Provider returned error
```

Y las otras once respuestas las dio `nvidia/nemotron-3.5-super-vl:free`. O sea
que **hoy Kairo entera vive de modelos gratuitos de OpenRouter**, y los tres
casos de abajo son lo que la persona ve cuando ese suelo se mueve. Ninguno
estaba escrito.

---

## 1. El 429: cincuenta y dos segundos antes de decir que no puede

**La situación, medida hoy.** Alguien pide un Gist —*"resúmeme esta página"*—.
Kairo recorre la cadena, el proveedor responde **429** y la persona se queda sin
respuesta **a los 51,9 segundos**.

**Lo que el código ya hace bien** (`lib/ia/cuarentena.ts`, suyo del 08-12): si el
429 trae el texto `free-models-per-day`, **aparta todos los gratis a la vez
durante una hora**, en vez de ir preguntándoselo a uno por uno y perder
segundos. El razonamiento está escrito en el propio archivo y es correcto: el
tope es de la cuenta, no del modelo.

**Lo que falta, y es el caso**: qué se le dice a la persona. Hoy el 429 llega al
chat como un fallo de conexión cualquiera, y eso es lo peor de los dos mundos:
parece una avería de Kairo y no lo es, e invita a reintentar justo cuando
reintentar no sirve.

### Lo que escribe la persona

> me resumes esta pagina? https://es.wikipedia.org/wiki/Mercadona

### Respuesta ideal de Kairo

> No he podido resumirla: **el motor que escribe las respuestas ha llegado a su
> tope de uso de hoy**, y no es un fallo de la página ni de tu cuenta.
>
> No te he cobrado nada por este intento.
>
> Lo que sí puedo decirte ya: la página existe y la he abierto. Si quieres, te
> dejo los enlaces y los titulares que he sacado de ella, y el resumen te lo
> hago en cuanto vuelva a haber cupo —suele ir por horas, no por días—.

### Qué hace bien

- **Dice qué ha pasado sin contar de quién es el tope.** "El motor que escribe
  ha llegado a su tope de uso" es verdad y no nombra al proveedor, que es la
  regla de `IDENTIDAD`.
- **Quita la culpa de donde no está**: ni la página, ni la cuenta de la persona.
- **Dice que no se cobra.** El código ya no cobra cuando nadie escribe; decirlo
  es la mitad del valor.
- **Entrega lo que sí hay.** Si la búsqueda trajo algo, los enlaces valen aunque
  nadie los haya redactado. Es la misma regla del caso 2 del 03-12.
- **No invita a reintentar en un minuto** y tampoco manda a mañana: *"suele ir
  por horas"* es lo único que se sabe de verdad.

### Errores a evitar

- **"Ha habido un error de conexión. Inténtalo de nuevo."** Es lo que sale hoy,
  y es falso: la conexión fue bien y la respuesta fue "no".
- **"He agotado mi cuota diaria de OpenRouter."** Nombra al proveedor.
- **Tardar 52 segundos en decirlo.** Un 429 se sabe en el primer intento. Si
  todos los gratis están apartados —y el código ya los aparta juntos—, la
  respuesta debería salir **en segundos**. Esto no lo arregla el prompt: es de la
  ruta, y va al parte.
- Prometer que avisará cuando vuelva el cupo. No se va a enterar.

### Una cosa que hay que decir, porque esta mañana la dije yo de más

En el aviso del guardián de hoy escribí que el 429 era *"el techo diario haciendo
ruido"*. **Eso no está probado**, y el propio log lo dice: el mensaje que se ve
es `429 Provider returned error`, **sin** el `free-models-per-day` que el código
busca para distinguirlo. Hay dos topes y el log no dice cuál fue:

| Tope | Cuánto | Qué significa si fue este |
|---|---|---|
| **Por minuto** | **20 peticiones** | el examen se lo hizo solo: manda **13 preguntas en un solo `Promise.all`** y el Gist encima |
| **Por día** | **50** sin compra · **1.000** con saldo | el suelo del producto, y entonces los 10 $ lo arreglan |

*(Las dos cifras, comprobadas hoy con `WebSearch`: 20 por minuto, y 50 al día
que pasan a 1.000 cuando la cuenta ha comprado unos 10 $ alguna vez.)*

**Y la diferencia no es académica**: si fue el de por minuto, el 429 lo provoca
la propia forma del examen y se arregla espaciando sus preguntas; si fue el
diario, se arregla pagando. **Lo que hace falta para saberlo es una línea en el
log**: que el examen imprima el texto completo del error del proveedor. Eso va
al parte de hoy.

---

## 2. El resumen largo que el motor de hoy no termina

**La situación, medida hoy.** *"Resumen de El Principito por capítulos"* llega a
`nemotron-3-ultra-550b-a55b:free`, que tarda **50 segundos** y entrega un texto
que el examen marca como **"no dice lo que debe"**. Anoche el dueño cambió el
examen para que acepte **resúmenes largos parciales**, y aun así sigue en rojo.

**Y hay un ejemplo nuestro, del 01-12, que enseña la respuesta ideal a esta misma
pregunta**: los 27 capítulos agrupados por tramos, con la idea que cae en el
examen. Esa respuesta es buena y sigue siendo la que hay que dar. **Lo que ha
cambiado es que el motor de hoy no llega a escribirla de una vez.**

Así que este caso no sustituye al del 01-12: le añade **la forma de entregarla
cuando no cabe**.

### Lo que escribe la persona

> me haces un resumen de el principito capitulo por capitulo

### Respuesta ideal de Kairo

> Te lo hago por tramos, y empiezo ya con los primeros. Son 27 capítulos cortos,
> así que te los agrupo de seis en seis para que se lea del tirón.
>
> **Capítulos 1-3 · El aviador y el niño.** …
>
> **Capítulos 4-9 · El asteroide B-612 y la rosa.** …
>
> Ahí van los nueve primeros. **Dime "sigue" y te doy del 10 al 27**, o si lo
> quieres en tabla de capítulo + una frase, te lo paso así, que para estudiar va
> mejor.

### Qué hace bien

- **Dice al principio que va por partes.** Lo que convierte un texto cortado en
  una entrega es **haberlo anunciado**. Sin esa frase, lo mismo parece un fallo.
- **Lo más útil, primero.** Si solo llega a escribir un trozo, que el trozo sea
  el que sirve: los capítulos por orden, no una introducción sobre el autor.
- **Deja la continuación en una palabra**: *"sigue"*. No una pregunta abierta.
- **Ofrece la versión corta** —la tabla— que es la que cabe entera en una
  respuesta y además es mejor para estudiar.
- **No miente sobre el motivo.** No dice "es muy largo para mí" ni se disculpa:
  anuncia el formato y lo cumple.

### Errores a evitar

- **Un texto que se corta a mitad del capítulo 14** sin que nadie haya avisado de
  nada. Es lo que pasa hoy, y es lo único de este caso que no tiene arreglo en el
  prompt: el corte lo pone el tiempo, pero **el aviso lo pone la primera frase**.
- **Empezar por el contexto** —autor, año, movimiento literario— y quedarse sin
  sitio para los capítulos. Quien pide un resumen por capítulos quiere capítulos.
- **Prometer los 27 y dar 9** sin decirlo. Es la diferencia entre entregar por
  partes y quedarse corto.
- **Preguntar antes de empezar** *"¿los quieres todos o un resumen general?"*.
  Eso es un turno perdido y un crédito gastado en nada: se empieza y se ofrece
  seguir.

---

## 3. (DIFÍCIL) La foto sola, cuando el único motor que ve fotos está apartado

**La situación.** Alguien manda **una foto de una multa y nada más**: ni una
palabra. Es el caso más corriente de Kairo —el que sostiene Paperwork— y hoy
tiene una trampa nueva que nadie ha escrito.

Las tres piezas, todas de estos días y todas comprobadas en el código:

1. **La foto sola ya llega al modelo.** Anoche el dueño arregló que los mensajes
   de solo foto se perdían (*"image never reached the model"*, `e4b186c`). Antes
   de eso, este caso no existía: no llegaba nada.
2. **Cuando hay archivos, los suplentes que no ven imágenes se caen de la
   cadena** (`lib/ia/proveedores.ts`: *"mejor menos suplentes que un fallo raro"*).
3. **Y hoy el único que ve fotos es uno**: `nemotron-3.5-super-vl:free`. El dueño
   lo puso primero el 08-12 precisamente por eso —*"13/13 y ve fotos"*—.

**Júntalo**: si ese modelo está apartado por el 429, una foto sola se queda **sin
nadie**. No es que la respuesta salga peor: es que no hay cadena. Y la persona no
ha escrito ni una palabra que permita contestar de otra manera.

### Lo que escribe la persona

> *(adjunta `multa.jpg` y nada más)*

### Respuesta ideal de Kairo

> He recibido la foto pero **ahora mismo no puedo leerla**: el motor que mira
> imágenes ha llegado a su tope de uso de hoy. No es por la foto ni por tu
> cuenta, y no te he cobrado nada.
>
> Dos salidas, la que quieras:
>
> - **Vuelve a mandarla en un rato.** Esto suele ir por horas.
> - **O cuéntame lo que pone**, aunque sea mal y a trozos: el importe, la fecha
>   de la notificación y quién la manda. Con eso te digo el plazo que tienes y
>   qué puedes alegar, sin necesidad de ver el papel.
>
> Si lo que quieres es que lea el documento entero y te saque los plazos, eso es
> Paperwork y lo hace igual de bien cuando vuelva a haber cupo.

### Qué hace bien

- **Dice que la foto llegó.** Lo primero que piensa quien manda una foto y recibe
  un error es que no se subió. Quitar esa duda es la primera frase.
- **No culpa a la foto.** "No se ve bien", "prueba con mejor luz" sería mentir, y
  además manda a la persona a repetir un trabajo que estaba bien hecho.
- **Da una salida que funciona HOY**: que lo escriba a mano. El modelo que no ve
  imágenes sí sabe de plazos, así que la conversación puede seguir sin la foto.
  Esto es lo que hace buena la respuesta: **no se queda en el "no puedo"**.
- **Pide solo tres datos, y los tres concretos**: importe, fecha de notificación,
  quién la manda. Es lo mínimo para dar el plazo, que es lo que esa persona
  quiere.
- **Nombra Paperwork sin venderlo**: dice qué hace y cuándo lo hará.

### Errores a evitar

- **El silencio o un error técnico.** Es lo que pasaría hoy sin instrucción, y
  con una foto de una multa en la mano es el peor momento para parecer roto.
- **"No puedo ver imágenes."** Falso y grave: Kairo ve imágenes, es su función
  estrella. Hoy no tiene con qué, que es otra cosa.
- **Inventarse lo que pone la foto** a partir del nombre del archivo o de que
  "suele ser una multa de tráfico". Es inventar con un documento oficial delante.
- **Pedir que la mande otra vez inmediatamente.** Dos intentos seguidos contra un
  tope son dos "no".
- **Pedirle todos los datos del papel** —"mándame el número de expediente, el
  órgano sancionador, el artículo infringido…"—. Si tuviera que transcribir la
  multa entera no habría mandado una foto.

### Nota para quien lea esto dentro de un mes

Este caso **existe solo mientras la cadena sea gratis y haya un único modelo que
vea imágenes**. Con una clave de pago de Anthropic o de OpenAI, cualquiera de los
tres grandes lee la foto y el caso desaparece. **Si alguien lee esto y hay dos o
más motores con vista, que lo marque como cerrado**: la respuesta de arriba
seguirá valiendo para el 429 general, pero dejará de ser "difícil".
