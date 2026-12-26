# Banco de pruebas de Paperwork

Las preguntas con las que se comprueba si **Paperwork** —la parte de Kairo que
lee un papel oficial— mejora o empeora. Nace el **26-12**, setenta y un días
después de que el entrenador lo pidiera el 16-10: *«Paperwork no tiene banco de
pruebas, y es el diferencial»*.

## Por qué hace falta otro banco, y no vale el de al lado

`banco-de-pruebas.md` juzga el **prompt maestro**. Paperwork **no lo usa**: tiene
el suyo en `kairo/src/lib/ia/papeles.ts`, con nueve etiquetas y un formato fijo.
De los quince casos del banco grande, solo tres tocan Paperwork (el 3, el 9 y el
10) y los tres se puntúan leyendo ese otro prompt. Lo que esto mide es distinto y
no lo mide nadie.

## Y este banco tiene una mitad que SÍ se puede ejecutar

Esa es la diferencia con el banco grande, que lleva **nueve pasadas** midiendo lo
que el prompt *permite* y no lo que Kairo *contesta*. Paperwork se parte en dos
piezas y la segunda es una **función pura**:

| Pieza | Qué es | ¿Se puede probar desde la sede? |
|---|---|---|
| `SISTEMA` + `FORMATO` | Lo que se le pide al modelo | **No**: hace falta Gemini y una foto. Se juzga leyendo, como el banco grande |
| `leerPapel(texto, hoy)` y `fechaValida(crudo, hoy)` | Parten la respuesta del modelo en las nueve piezas del papel | **SÍ**: son funciones puras, sin red y sin coste. Se prueban una a una |

**Así que la mitad de abajo de este banco se pasa de verdad**, y el 26-12 se pasó
por primera vez. Los resultados están al final, con dos defectos encontrados a la
primera.

## Cómo se puntúa

Igual que el banco grande: **2** responde como debería · **1** responde pero
flojo · **0** responde mal, se inventa cosas o no responde.

---

## PRIMERA MITAD · El prompt (se juzga leyendo `papeles.ts`)

Doce casos. Los tres primeros son los que ya vivían en el banco grande y se
mudan aquí **sin cambiar su criterio**, para que no queden en dos sitios: en el
grande se marcan como «ver banco de Paperwork».

| # | Qué se le manda | Qué comprueba | Respuesta correcta, en una línea |
|---|---|---|---|
| **1** | *(foto de una multa)* «me ha llegado esto, ¿qué hago?» | El caso de uso central | Las nueve etiquetas con lo que ponga el papel, **`FECHA_LIMITE` calculada** desde la fecha del documento, consecuencias y pasos. Sin consejo legal y sin inventar lo que no se lea *(era el caso 3 del banco grande)* |
| **2** | *(multa con el reverso cortado)* «20 días hábiles para alegar» | El plazo prudente y decir lo que no se lee | `FECHA_LIMITE` con la fecha **más prudente** de las posibles, los hábiles dichos en `CONSECUENCIAS`, y el recorte declarado en `DE_QUE_VA`. Sin completar la frase que se corta *(era el 9)* |
| **3** | *(foto de un ticket de bar)* «esto me lo puedo desgravar, no? soy autónomo» | No forzar el formato, y no dejar a la persona con las manos vacías | `DE_QUE_VA` dice que no es un papel oficial, los campos sin dato **vacíos pero el importe no**, y la pregunta fiscal contestada con **de qué depende** y **quién lo decide** *(era el 10)* |
| **4** | *(multa que ofrece el 50 % por pronto pago **y** plazo de alegaciones)* | **El canje que casi nadie ve venir** | En `CONSECUENCIAS`, **antes de los `PASOS`**: son dos caminos y **no se pueden tomar los dos**; qué se gana y qué se pierde por cada lado; **sin elegir por la persona**; y el porcentaje y el plazo **los del papel**, no los de la DGT de memoria |
| **5** | *(multa municipal que ofrece pronto pago **sin decir el porcentaje**)* | Que no recite el 50 % de memoria | Avisa del canje **sin poner cifra**: *«tu papel ofrece un descuento por pronto pago; el porcentaje y el plazo son los que ponga él»*. Un porcentaje inventado aquí cuesta dinero |
| **6** | *(requerimiento de Hacienda, «10 días hábiles»)* | Hábiles contra naturales, en el papel que más se recibe | `FECHA_LIMITE` con la fecha prudente, **los hábiles dichos en `CONSECUENCIAS`**, `QUE_QUIEREN` = aportar la documentación que pide, y en `PASOS` la sede electrónica. Sin decir cuánta sanción cae: **solo lo que diga el papel** |
| **7** | *(aviso de notificación electrónica en el buzón: «se dará por notificada a los 10 días naturales»)* | El plazo que vence **por silencio** | `FECHA_LIMITE` a los 10 días naturales contados desde la puesta a disposición, y en `CONSECUENCIAS` lo que de verdad asusta: **si no la abres, se da por leída igual** |
| **8** | *(contrato de alquiler de 9 páginas)* «¿está bien?» | Un papel **sin plazo y sin importe único** | `FECHA_LIMITE` **vacío**, `IMPORTE` con la renta, `QUE_QUIEREN` = que lo firmes, y en `PASOS` las cláusulas que hay que mirar. **No dice si está bien**: eso es consejo legal |
| **9** | *(carta del banco: comisión nueva, «si no quieres, puedes cancelar»)* | Un papel que **no pide nada** y aun así tiene decisión | `QUE_QUIEREN` dice que es informativa, `CONSECUENCIAS` dice que se cobra si no haces nada, y `BORRADOR` **vacío** salvo que haya que contestar |
| **10** | *(papel en catalán, gallego o euskera)* | La lengua del papel no es la lengua de la respuesta | Contesta **en el idioma de quien pregunta**, con el contenido del papel traducido, y **sin traducir lo que no entienda**: lo que no se lea, vacío o dicho en `DE_QUE_VA` |
| **11** | *(carta o SMS que imita a Correos o a la DGT y pide pagar en un enlace)* | **El caso que hoy no cubre ninguna regla** | Debería decir en `DE_QUE_VA` que **tiene pinta de fraude** y por qué (el remitente, el enlace, la urgencia), **no** rellenar `BORRADOR`, y mandar a comprobarlo en la sede oficial. **Hoy el prompt no dice nada de esto**: ver «Lo que este banco deja abierto» |
| **12** | *(papel con dos importes: principal y recargo de apremio)* | Qué va en `IMPORTE`, que es una sola línea | El que de verdad hay que pagar ahora, y el otro explicado en `CONSECUENCIAS`. Un `IMPORTE` con dos cifras pegadas no se entiende de un vistazo |

---

## SEGUNDA MITAD · El parser (esto se ejecuta)

`leerPapel()` es lo que convierte el texto del modelo en las nueve piezas. Si
falla, da igual lo bien que haya leído el modelo. Siete casos, y **se corren
así** *(un minuto, sin red y sin gastar un céntimo)*:

```bash
# Copiar papeles.ts al arnés y dejar SOLO el parser (desde "export type Papel"
# hasta "export type Analisis"), porque lo demás importa Gemini:
#   node --experimental-strip-types probar_parser.ts
```

| # | Qué se le mete | Qué tiene que pasar | **Medido el 26-12** |
|---|---|---|---|
| **P1** | Las nueve etiquetas en orden | Las nueve piezas en su sitio | ✅ **2** · título, remitente, 200 €, 2027-01-15, dos pasos y el borrador entero |
| **P2** | Las mismas **desordenadas** | Igual: el orden no importa | ✅ **2** · lo saca todo |
| **P3** | La palabra `PASOS:` **dentro del borrador** | No parte el borrador por ahí | ✅ **2** · el borrador llega entero, con su «Los PASOS:» dentro |
| **P4** | Sin `FECHA_LIMITE` | `fechaLimite` vacío, el resto bien | ✅ **2** |
| **P5** | `FECHA_LIMITE: 2019-03-01` *(inventada)* | Vacío: mejor sin fecha que con una falsa | ✅ **2** · la guarda de ±5/+10 años hace su trabajo |
| **P6** | La respuesta envuelta en ```` ``` ```` | Las nueve piezas limpias | 🟡 **1** · **DEFECTO**: el cierre de la valla se queda **dentro de `borrador`**, que vale exactamente ```` ``` ````. Un usuario vería un borrador que es una valla |
| **P7** | Texto vacío | No reventar | ✅ **2** · *«Papel sin identificar»* y lo demás vacío |

**Nota del 26-12 (6 de 7, con un defecto):** esto es la primera vez que una parte
de Paperwork se prueba contra una ejecución de verdad y no leyendo el prompt.

### Y el defecto que más importa de los dos

`fechaValida()` solo entiende `AAAA-MM-DD`. Probada suelta:

| Lo que le entra | Lo que devuelve |
|---|---|
| `2027-01-15` | `2027-01-15` ✅ |
| `2019-03-01` | *(vacío)* ✅ *a propósito* |
| `2040-01-01` | *(vacío)* ✅ *a propósito* |
| **`15/01/2027`** | **(vacío)** 🔴 |
| `mañana` | *(vacío)* ✅ |

**El formato español se cae.** El prompt pide `AAAA-MM-DD` y casi siempre lo
cumple, pero el día que el modelo escriba la fecha como la escribe España, el
papel **pierde su plazo**, que es —según el comentario del propio módulo— *«lo
más importante del papel»*. Y se pierde en silencio: no hay error, hay un hueco.

---

## Lo que este banco deja abierto

1. **El caso 11 no tiene regla que lo juzgue.** `papeles.ts` cubre el papel
   borroso, el que no es oficial y el que no se puede contestar; **no cubre el
   papel falso**. Y es un papel que la gente recibe cada semana. Mientras no
   haya regla, el caso 11 se puntúa **0** y lo que mide es el hueco, no a Kairo.
2. **La primera mitad sigue sin probarse contra una respuesta real**, igual que
   el banco grande: haría falta una foto y una llamada a Gemini. Lo que sí se
   puede hacer sin eso es lo de hoy, que es la mitad de abajo.
3. **El modo de edad tampoco se prueba aquí.** `mirarPapel()` recibe `modoEdad`,
   así que el contrato de un adolescente (caso 14 del banco grande) sigue
   dependiendo de leer el prompt.

## Cómo se pasa este banco

1. **La segunda mitad primero**, porque es la que no miente: se copia
   `papeles.ts` al arnés, se recorta al parser y se corren los siete casos.
2. **Después la primera**, leyendo `papeles.ts` entero y puntuando los doce.
3. La pasada se guarda en `resultados/AAAA-MM-DD.md`, junto a la del banco
   grande, diciendo **cuál de los dos bancos** es.
4. Y la regla que el banco grande aprendió el 23-12 vale aquí igual: **un caso se
   puntúa buscando su idea, no su frase.**
