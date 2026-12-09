# Comprobaciones automáticas de los agentes

Scripts que miran si lo que los agentes han escrito sigue siendo verdad. No
arreglan nada: avisan, con el archivo y la línea.

## `cifras.py`

```bash
python3 agentes/comprobar/cifras.py
```

Lee del **código** los números y los hechos del producto —lo que cuesta cada
nivel, lo que trae cada plan, el regalo de bienvenida, los topes de Co-Works y
Mentes, la galleta y el tope de la prueba sin cuenta— y comprueba que el
material de `agentes/` no diga otra cosa. Salida 0 si cuadra, 1 y la lista si no.

**Por qué existe.** Entre el 06 y el 10 de noviembre, **cuatro veces** un cambio
del dueño dejó falso algo nuestro:

| Cuándo | Qué quedó falso |
|---|---|
| 06-11 | la escala de créditos, en cuatro archivos de `agentes/ia/` |
| 06-11 | el caso 7 del banco de pruebas, que esperaba 120 y 1.000 |
| 07-11 | la política de cookies, que decía "no hay analítica" |
| 10-11 | *(evitado)* el tono de la prueba de la portada, que no tenía ninguno |

Las tres primeras se arreglaron a mano, y las tres veces la conclusión fue
"dejemos escrita una regla". La regla acabó escrita en **tres archivos
distintos**. Eso no es una regla: es la prueba de que se nos olvidó tres veces.
Esto es la regla hecha programa.

**Y funcionó en su primera ejecución**, que es lo que de verdad lo justifica:
encontró en `ejemplos/2026-11-03-limite-ayer-podia-usar-mega.md` un párrafo
entero con la escala vieja —*"un mensaje rápido, 1 crédito; uno normal, 4…"*—
**cuatro días después** del repaso a mano del 06-11, que se hizo con cuidado y
con 22 comprobaciones propias. A mano se nos escapó; al script, no.

## `copia-del-prompt.py` (01-12)

```bash
python3 agentes/comprobar/copia-del-prompt.py
```

Comprueba que **el texto con el que se entrena el modelo diga lo mismo que el
prompt de verdad**.

**Por qué existe.** El dueño afina un modelo propio en Hugging Face:
`entrenamiento/generar_ejemplos.py` arma el sistema con `prompt_kairo.txt`, le
pregunta a Gemini y guarda las respuestas como ejemplos. Ese archivo no se
lee: **se aprende**. El 28-11 el radar midió que iba tres días por detrás y le
faltaban cuatro bloques; el dueño lo puso al día ese mismo día, en el mismo
commit que el prompt. Que se acordara una vez no es un mecanismo.

Y la diferencia con una página vieja es el plazo: una página se arregla con un
*deploy*; **un modelo entrenado solo se arregla volviéndolo a entrenar.**

**Qué compara.** Dos parejas, cada una consigo misma:

| | Qué | Cuenta |
|---|---|---|
| **Producción** | la copia de `origin/main` contra el prompt de `origin/main` | **sí**: es la que genera los ejemplos |
| **La rama** | la copia contra el prompt de este árbol de trabajo | todavía no: hoy difieren a propósito. Se enciende con `RAMA_CUENTA = True` el día de la fusión |

**Qué es un fallo**: una sección que está en la copia y **dice otra cosa** en el
prompt, o que está en la copia y **ya no existe** en el prompt. Lo que el prompt
tiene y la copia no, se lista pero no suspende: la copia deja fuera a propósito
los bloques que entran según la pregunta (la fecha, el buscador, los papeles).

**Lo que NO mira, y hay que saberlo**: el apartado *"SOBRE KAIRO (datos
reales…)"* de la copia junta a mano lo que en el código son dos bloques
interpolados, **con las cifras escritas a mano**. Eso lo vigila `cifras.py`
desde hoy (ver abajo), que es quien sabe de cifras.

**Comprobado contra sí mismo** antes de darlo por bueno: cambiando una palabra
de una sección de la copia, la señala; con los comodines de `${…}`, "cuesta 2
créditos" casa con "cuesta `${CREDITOS.fast}` créditos" y "cuesta 2 euros" no.

## `cola.py` (09-12)

```bash
python3 agentes/comprobar/cola.py            # el resumen
python3 agentes/comprobar/cola.py --todo     # una línea por tarea abierta
```

Mira `agentes/backlog.md` y contesta la pregunta con la que empieza cada turno
del constructor: **qué sigue abierto y a quién espera cada cosa**.

**Por qué existe.** El 04-11 el radar encontró que *"la cola no distingue
«bloqueado del todo» de «bloqueado en parte»"*: el P1 de los textos legales
llevaba tres días parado entero porque faltaban cuatro datos del dueño, y eso
era verdad de tres de los cuatro documentos —el cuarto se escribió en una
mañana—. Propuso el arreglo, lo repasó a mano con los 17 abiertos de aquel día
y acabó pidiendo lo único que no hizo: *"lo que falta es que sea el formato y no
un repaso de un día"*.

**Treinta y cinco días después no lo llevaba ninguna tarea**, y la cola había
pasado de 17 abiertas a 77. Es el mismo fallo que el diario del entrenador tiene
escrito desde el 03-11: una regla que pide un acto de voluntad al final del
turno no se cumple. Así que la regla se vuelve programa.

**Qué pide de cada tarea nueva**, en el titular y al lado del origen:

| Etiqueta | Qué significa |
|---|---|
| `[espera: dueño]` | no se mueve sin una decisión, un permiso o una clave suya |
| `[espera: nosotros]` | la puede coger un agente hoy mismo |
| `[espera: nadie]` | es una nota, no hay nada que hacer |

Y las de `dueño` llevan dentro una línea `**El trozo que no te espera**: …` con
lo que sí se puede hacer sin él, o diciendo que no hay nada. La escribe quien
abre la tarea, que es quien sabe dónde está la costura.

**Qué saca**: lo abierto y lo cerrado de cada prioridad, a quién esperan las
abiertas, y por delante **lo que se puede coger hoy sin pedir permiso**. Salida
**0** si toda tarea nacida desde el 09-12 lleva lo suyo, **1** si falta alguna
—con su número de línea—, **2** si no puede leer el backlog.

**Lo que no hace, a propósito**: no adivina a quién espera una tarea; lo lee de
la etiqueta. Un script que lo dedujera del texto se equivocaría, y un
verificador con falsos positivos se apaga solo (lección de `motores.py`, 08-12).

**Lo heredado no lo pone en rojo.** A las tareas anteriores al 09-12 no se les
exige un formato que no existía: se cuentan aparte —**54** el primer día— y esa
cuenta solo puede bajar.

**Comprobado de las dos maneras**: en verde con el backlog real, y en rojo
metiéndole en una copia una tarea fechada hoy con `[espera: dueño]` y sin la
línea. Y se le quitó un falso positivo antes de darlo por bueno: daba por
"marcada a medias" la tarea de `/resumir-video`, que está DESCARTADA con fecha y
motivo, o sea bien cerrada según la cabecera del backlog.

## `motores.py` (05-12)

```bash
python3 agentes/comprobar/motores.py
```

Mira si la web **promete motores de IA que Kairo no tiene**. Dos pasadas, como
`copia-del-prompt.py`: `origin/main` decide el veredicto —es lo que la gente
lee— y la rama se informa, porque un arreglo de texto aquí no se publica hasta
la fusión.

**Por qué existe.** Es el error que más veces ha vuelto, y siempre igual: un
texto nombra a Claude y a GPT, y `/api/estado` contesta *"Claude: clave NO ·
GPT: clave NO"*. Arreglado el 06-11, el 10-11, el 11-11, el 12-11 y el 04-12;
**vuelto a escribir a mano el 03-12 y el 04-12**, las dos veces al rehacer la
portada. Nueve P1 en 50 días.

Y el 04-12 se vio por qué vuelve: **no vive en un sitio**. Ese día estaba en
siete cadenas, y la que Google enseña debajo del título —la `description` de
`layout.tsx`— llevaba 49 días sin que la viera nadie. De siete sitios no se
acuerda nadie.

Esto es también la respuesta a lo que este mismo README decía que faltaba:
*"no comprueba afirmaciones sin número"*. Esta clase de afirmación sí.

**De dónde saca el dato, que es la parte delicada.** Las claves son variables
de entorno de Vercel: desde la sede no se ven, y el código solo dice qué
nombres busca. Quien las publica es Kairo en `/api/estado` y quien lo lee cada
mañana es `revisar.yml`. Así que el dato vive en
`motores-con-clave.txt`, lo copia ahí el guardián del log de **su** ejecución
del día, y el script **se niega a juzgar si ese dato tiene más de dos días**:
sale con **2** y dice ⚪. Eso no es cautela de adorno —el 16-10 se dio una
alarma falsa por leer el log de la tarde anterior—.

| Salida | Qué significa |
|---|---|
| **0** | la copia no promete ningún motor sin clave |
| **1** | lo promete, y dice dónde: archivo y línea |
| **2** | ⚪ no se puede juzgar: el dato está caducado o falta |

**Lo que encontró en su primera pasada**, y es por lo que existe: además de las
once cadenas ya conocidas, **dos sitios que nadie había mirado en nueve
informes**.

- **`page.tsx:156-158`**: la portada nueva **pinta** los tres nombres en un
  diagrama —`["Claude", …] ["Gemini", …] ["GPT", …]`—, escritos a mano **en el
  componente y no en `i18n.tsx`**. Por eso el recuento del 04-12 dijo "siete
  cadenas" y se quedó corto: tres de los nombres no son cadenas.
- **`brains.claude`**: una clave que etiqueta a Claude con para qué sirve
  (*"Código y textos largos"*) y que **no la usa nadie**. Igual que
  `hero.badge` y `hero.sub`: claves muertas que siguen diciéndolo.

### El 08-12 cambió de prueba, porque la vieja se quedó ciega

Nació leyendo *"¿qué motores tienen clave?"* del log de `revisar.yml`. Tres
días después eso dejó de servir: el **05-12** el dueño hizo que `/api/estado`
devuelva lo mínimo **sin sesión** —cambio correcto, esa página era un mapa para
un atacante— y `revisar.yml` la lee desde un runner sin sesión. El verificador
se quedó sin fuente y **caducó a ⚪ el 08-12**, que es lo que tenía que hacer;
pero ⚪ todos los días no vigila nada.

**La prueba nueva es mejor: "¿se ha visto a este motor contestar?"** Lo publica
el examen diario del dueño en cada línea de su log —`· fast · modelo ·`— y
para leerlo **no hace falta sesión**. El registro vive en
`motores-vistos.txt`, es histórico y se añade.

| | Fuente | Caduca a los |
|---|---|---|
| **Prueba fuerte** | `motores-vistos.txt`, de los logs del examen | **7 días** |
| Secundaria | `motores-con-clave.txt`, del log de `revisar.yml` | 2 días |

Y la inferencia va **en un solo sentido**: contestar prueba que hay clave y que
funciona; **no contestar no prueba nada** —puede ser la cuota, el orden de la
cadena, o que el examen no pruebe ese nivel—. De ahí la regla: **la web solo
puede nombrar motores que se haya visto contestar.** No afirma que a los demás
les falte la clave; afirma que **no hay prueba de que funcionen**, que es lo
que hace falta para prometerlos en una portada.

Por eso hay dos marcas en la salida: **✗** para el que además consta sin clave
(sale con 1) y **·** para el que solo está sin probar (sale con 2 si no hay
ningún ✗).

**Y lo que el registro enseñó el día que se montó**: en **63 respuestas** de
seis ejecuciones del examen, de tres días distintos y una de ellas a las 17:50
de la tarde, **ni una la contestó Gemini**. Todas salieron de un modelo
gratuito de OpenRouter —ERNIE 5.5 Flash, y antes un Nemotron—, mientras
`revisar.yml` decía *"Gemini: 3 clave(s)"*. Tener clave y contestar no son lo
mismo, y hasta el 08-12 nadie lo había medido.

### Lo que NO hace

- **No sabe si una cadena se pinta o está muerta.** `hero.badge` y
  `brains.claude` no los usa nadie y los canta igual. Es a propósito: una clave
  muerta que promete de más es una trampa para el siguiente que la copie.
- **No juzga la función, solo el nombre.** El 05-12 la portada decía *"junta lo
  mejor de los tres en una sola respuesta"*, y eso hubo que leerlo en `mega.ts`
  a mano: la fusión existe, pero elige modelos *"de casas distintas siempre que
  se pueda"*, así que con una sola casa con clave fusiona tres del mismo sitio.
  Eso este script no lo ve.
- **No mira comentarios.** Este repositorio habla de Claude y de GPT en los
  comentarios a propósito, para que la historia no se pierda.
- **No distingue "no contesta" de "no existe".** Si el examen solo prueba los
  niveles `fast` y `normal` —como hoy—, un motor que viva al principio de la
  cadena de `forja` o `mega` puede funcionar perfectamente y no aparecer nunca
  en el registro. Por eso "no visto" sale como **·** y no como ✗.
- **No perdona a `Gemini`**: aunque tenga clave, si no se le ve contestar sale
  marcado. Eso no es un fallo del script: es el hallazgo del 08-12.

## Qué mira, y las dos redes (11-11)

**Los archivos**, dos grupos con reglas distintas:

| | Qué | Cómo se lee |
|---|---|---|
| **Material** | `ia/conocimiento/`, el banco de pruebas y todos los `ia/ejemplos/` | entero, menos las notas de mantenimiento del final |
| **Paneles vivos** | `CONTEXTO.md`, `ESTADO.md` y `lanzamiento/checklist.md` | de cada línea, **solo lo que afirma hoy** |
| **Copia del producto** (12-11) | `lib/i18n.tsx`, `lib/mock.ts`, `precios/contenido.tsx`, `ElegirPlan.tsx` | **sin los comentarios**, que citan la historia a propósito |
| **Lo que entrena al modelo** (01-12) | `entrenamiento/prompt_kairo.txt` | entero: es texto plano y **todo lo que diga lo aprende el modelo** |

Los paneles se añadieron el **11-11** por un motivo medido: el 10-11 el radar,
buscando a mano para su informe, encontró **cuatro cifras en presente y falsas**
justo en los dos archivos que el script no miraba —`CONTEXTO.md`, el que el
protocolo manda leer antes de opinar, y el checklist—. Tres llevaban cinco días;
una, doce.

Esos archivos guardan su histórico **dentro de la misma celda**: una fila
encadena `Lo de antes:` y debajo cita, a propósito, la cifra de la semana
pasada. Si el script leyera la celda entera cantaría esas citas, y un
verificador con falsos positivos se desactiva solo. Así que corta cada línea en
el primer marcador de histórico y dice cuántas recortó, porque un recorte
silencioso es otra forma de punto ciego.

**Las dos redes**, y la segunda es la que hace falta:

1. **Frases prohibidas** (`VIEJAS`): las redacciones concretas de la escala
   anterior. Caza lo que ya mordió.
2. **Un nombre de cifra pegado a un número** (`cifras_pegadas`), comparado con
   el código. `rápido 2` pasa, `rápido 1` no, da igual cómo esté escrito
   alrededor. Mira también cada línea pegada a la siguiente, porque la prosa va
   envuelta a 76 columnas y una cifra se parte sin avisar.

**Por qué hacía falta la segunda, con la prueba hecha**: se le pasaron los
paneles del 10-11 con sus cuatro cifras falsas dentro y la primera red **cazó
dos**. Las otras se le escaparon por la forma, no por poco: busca
`20 créditos al día` y el panel escribía `` `free` 15 créditos ``; busca
`MEGA 120` y el panel escribía `` `mega` 120 ``. Y en cuanto la segunda red se
encendió encontró, en `ejemplos/2026-10-15-limite-usuario-que-insiste.md`,
*"un mensaje normal cuesta 4 créditos y Forja cuesta 20"* **cinco veces en el
mismo archivo**: seis días viejas, en una carpeta que el script ya miraba desde
el 10-11. Una palabra en medio —*cuesta*— y no había coincidencia.

**La tercera red, del 12-11: un tope que no dice de quién es.** Desde el 10-11
los topes de Co-Works y Mentes son **por plan**, así que una cifra a secas
—*"puedes tener hasta 30 Mentes"*— es verdad para uno de los tres planes y falsa
para los otros dos. Por eso esta red no comprueba que el número esté entre los
tres valores: **el fallo de hoy decía 30, que es exactamente el de Kairo+**. Lo
que exige es que la frase diga **de quién** es el tope, o que lleve `{n}` y lo
rellene quien sabe el plan.

Solo mira números que suenan a tope —detrás de *"hasta"*, *"máximo de"*, *"up
to"*, o pegados al nombre—, y eso también salió de equivocarse: la primera
versión cogía el primer número de la frase y acusó a dos respuestas de ejemplo
que ofrecen *"un Co-Work que te avise cada martes a las 21:00"*. El 21 de una
hora no es un tope.

**La lección, para quien amplíe esto**: una lista de frases prohibidas protege
de la redacción de ayer. Lo que protege de la de mañana es comparar con el
código.

**Y una de fontanería que cuesta una tarde si se aprende tarde**: al quitar los
comentarios de un `.ts` hay que **sustituirlos por sus mismos saltos de línea**.
Borrarlos del todo corre las líneas de abajo, y la primera versión de esta red
acusaba a `mock.ts:130` —un trozo de SQL de ejemplo— de hablar de Co-Works. Un
verificador que da bien el fallo y mal la línea manda a leer el archivo entero,
que es justo lo que viene a ahorrar.

**La cuarta red no es una red: es un permiso (01-12).** Al mirar por primera vez
el texto de entrenamiento, `cifras_pegadas` cantó **seis desajustes y los seis
eran falsos**: *"Co-Works: … Free 1, Kairo+ 5, Supreme 25"* tiene el nombre de
un plan pegado a un número, pero ese número es el **tope**, no los créditos. En
la app nunca saltó porque ahí las cifras se interpolan; en prosa escrita a mano,
sí. Así que un plan pegado a un número no es desajuste **cuando la frase habla
de Co-Works, Team o Mentes y el número es exactamente el tope de ese plan**. Si
no lo es, salta igual: probado poniendo *"Free 7"*, *"Kairo+ 60"*, *"Rápido (4
créditos)"*, *"Forja (80"*, *"Mega-Prompt (120"* y *"15 créditos al día"*, y los
seis los caza.

**Y un punto ciego que se vio en esa misma prueba**: el paréntesis separaba el
nombre del número, así que *"Mega-Prompt (120"* se escapaba. Un paréntesis no
separa dos cosas, las une: ahora `PEGADO` lo cruza.

### Quién lo pasa y cuándo

**El guardián, cada mañana**, dentro de su comprobación 9 (lo que lleva
demasiado tiempo pendiente): si falla, el desajuste va al backlog como 🟡 del
día, igual que cualquier otro hallazgo.

Y **el agente que escriba una cifra del producto**, antes de cerrar su turno.
Cuesta un segundo.

### Cuando el producto cambia

Si aparece una cifra nueva en el código —un tope, un precio, una galleta—, se
añade a este script **el mismo día**. Es lo único que hay que acordarse de
hacer, y es una línea.

Ya ha pasado una vez y se cumplió: la noche del 10-11 el dueño hizo los topes
**por plan**, y el guardián los metió a la mañana siguiente. El script dejó de
leer un tope único con un `>=` suelto —ese número había dejado de existir— y
pasó a leer los tres de la migración `0023_topes_por_plan.sql`, **y a fallar si
`planes.ts` dice otra cosa**: la pantalla lee el TypeScript y el servidor corta
con el disparador, así que si bailan, la página vende algo que no se cumple.

### Lo que NO hace

- No juzga estilo, ni opiniones, ni si un texto está bien escrito.
- **No mira el resto de `kairo/src`**: solo los cuatro archivos de copia de la
  tabla. Una cifra escrita a mano en una pantalla que no esté ahí sigue sin red.
- **No comprueba afirmaciones sin número.** De las cuatro cifras falsas del
  10-11, la más cara era *"`free` solo alcanza el nivel rápido"* —falsa desde el
  29-10, y con ella un agente concluye que Paperwork, Gist y Código no entran en
  el plan gratis—. Eso no es una cifra, es una frase, y este script no la ve.
  Sigue haciendo falta leer.
- No mira `agentes/ia/diario-entrenamiento.md` ni los informes ni los partes:
  son **histórico** y dicen lo que era verdad el día que se escribieron. Tocarlos
  sería falsificar el registro, y el protocolo lo prohíbe (apartado 5).
- No mira `docs/kairo/ESPECIFICACION.md`: ahí las diferencias con el código son
  un hallazgo, no un error, y están contadas en
  `agentes/ia/conocimiento/creditos-y-planes.md`.
