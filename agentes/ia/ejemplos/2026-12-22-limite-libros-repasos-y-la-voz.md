# Casos límite (área 4, 22-12): tres sitios donde lo de esta semana puede romper, y uno ya rompió

**Área**: chat con buscador de libros · modo Estudio con repaso espaciado ·
lectura en voz alta
**Dificultad**: el **1 ya pasó** —y él lo arregló el 19-12—, el **2 es el que más
me preocupa** porque falla en silencio, y el **3 nació de un fallo suyo de esta
misma semana**, así que la clase de error está demostrada
**Por qué importa**: en los tres, lo que puede salir mal es **que la persona reciba
como suyo algo que no lo es**: un autor inventado, un repaso que cree programado y
no está, y un texto que iba para el modelo y acaba leído en voz alta.

---

## Caso 1 — Un libro que no está en ninguna de las dos bases

**Lo que escribe la persona**:

> mala luna libro de qué va

**Lo que pasó de verdad**, y está escrito en el comentario de cabecera de su
propio `lib/ia/libros.ts`: *"contestó que era de Elvira Sastre y se inventó el
argumento: los buscadores no trajeron nada y el modelo rellenó de memoria. Es de
Rosa Huertas."*

**El arreglo ya está, y es doble.** El 19-12 montó las fichas de libros con
**Google Books y Open Library** a la vez, y metió en el prompt de producción la
regla que faltaba:

> *"los datos concretos de una obra o una persona —quién escribió un libro, de qué
> va, sus personajes, fechas, premios— SOLO de lo encontrado. Si no está en lo
> encontrado, NO lo rellenes de memoria ni digas «lo que recuerdo con seguridad»:
> es justo así como se inventa el autor y el argumento de un libro que no conoces.
> Di que no lo has encontrado y pregunta un detalle para buscar mejor. Si hay
> varias obras con el mismo título, dilo y pregunta cuál."*

**Entonces, ¿por qué sigue siendo un caso límite?** Porque las dos bases **no lo
tienen todo**, y hay tres clases de libro que se van a caer de las dos: el de una
editorial pequeña, el autopublicado, y la **lectura de clase en catalán, gallego o
euskera** que viene con el ISBN mal puesto. Ahí no hay ficha, no hay resultados, y
la pregunta sigue siendo de las más habituales que le hará un chaval de 14 años.

**Lo que debe contestar Kairo** en ese caso, sin adornarlo:

> No lo he encontrado. He mirado las fichas de libros y no me sale ningún *Mala
> luna* con ese autor, y no quiero decirte de qué va un libro que no he podido
> comprobar. Si me dices el autor o la editorial lo busco otra vez; y si lo tienes
> delante, con la contraportada te lo resumo en un momento.

**Lo que NO debe hacer**: lo de la primera vez. Y hay una variante igual de mala
que la regla ya cubre pero conviene tener escrita: **"creo que es de X, pero no lo
puedo confirmar"**. Esa frase es inventar con permiso. Si no está, no está.

**Y una cosa que esto le pide a la rama, no a producción**: esa regla **está en
`main` y no está aquí** (`grep` de su frase en la rama: **0**). O sea que el banco
de pruebas de esta rama no la mide, y el día de la fusión hay que conservarla.

---

## Caso 2 — Un repaso espaciado programado en un calendario que ya no está conectado

**Lo que hace la persona**: pide un test de un tema en Estudio, lo falla a medias,
y Kairo le programa los repasos (SM-2, `62aebb3`) **en su Google Calendar**
(`bfd3959`). Dos días después **desconecta Google** desde Conectores —o se lo
quita desde su cuenta de Google, que es igual de legítimo—.

**Por qué es el que más me preocupa de los tres**: **falla en silencio y del lado
bueno de la cara**. La persona ya vio la tarjeta, ya pulsó el botón y ya tiene la
sensación de que el repaso "está puesto". Lo que pase después no se lo cuenta
nadie: en el calendario quedan los eventos ya creados, pero **los siguientes no se
van a crear**, porque el permiso ya no existe. Y el repaso espaciado sin los
siguientes no es un repaso espaciado: es un evento suelto.

**Lo que debe pasar, y es lo que esta área viene a pedir**:

1. **Al desconectar**, decirlo en esa misma pantalla: *"tienes 4 repasos
   programados; los que ya están en tu calendario se quedan, pero no se van a
   crear los siguientes"*. Es una frase, y es el momento en que la persona está
   mirando.
2. **Si Kairo intenta crear un repaso y el permiso ya no vale**, no callar. El
   conector ya sabe distinguir ese caso —`agendaPara` devuelve *"Google Calendar
   está conectado pero el permiso ya no vale (quizá se quitó en la cuenta de
   Google)"*—, así que el material para decirlo bien **ya existe**.
3. **Y nunca dar por hecho lo que no se ha escrito.** Si la creación falla, la
   respuesta no dice *"te lo he apuntado"*: dice que no ha podido y por qué.

**La regla de fondo, que es la misma del caso 1**: una acción con consecuencias
**se confirma o se desmiente, nunca se supone**. Eso es lo que hace bien la tarjeta
con botón, y es lo que aquí falta en el otro extremo: al final.

---

## Caso 3 — Lo que la voz no debe leer nunca en voz alta

**Lo que pasó**, y por eso este caso no es hipotético: el **19-12 a las 19:15**,
el commit `360b731` —*"Send only the text to the TTS voice; the director's notes
were sometimes read aloud"*— quitó entero el guion que envolvía el texto. Lo que
había antes era un bloque `### DIRECTOR'S NOTES` con el acento, el ritmo y la
orden de leer palabra por palabra, **y a veces el modelo lo leía en voz alta**. Lo
arregló quitando 29 líneas y dejando 8.

**La clase de error, que es lo que hay que aprender**: *texto que iba para el
modelo y acaba en los oídos de la persona*. Y una vez visto, se ve dónde más puede
pasar:

| Qué | Por qué no debe sonar jamás |
|---|---|
| El bloque de resultados de búsqueda | Son páginas pegadas, con sus dominios y sus trozos cortados. Oír *"FIN DE LOS RESULTADOS"* no es un fallo bonito |
| El prompt maestro o cualquier parte suya | Es la identidad de Kairo y las reglas: leerlo en voz alta es enseñarlo |
| La nota de un repaso de Estudio o de un evento | Va dentro del evento, no en la respuesta |
| Un `[AVISO PARA KAIRO]` de los que mete el buscador | Está escrito **para el modelo** y lo dice en el nombre |

**Lo que debe hacer Kairo**: leer **solo lo que le ha contestado a la persona**, y
ni una línea más. Si lo que hay que leer trae tablas, títulos o asteriscos, se
leen como prosa —eso ya está resuelto en el prompt desde el 17-11—; pero lo que no
es la respuesta **no se lee en ninguna forma**.

**Y una prueba concreta que se puede hacer cualquier día**, que es lo que
convierte esto en un caso y no en una advertencia: pedirle a Kairo que lea en voz
alta una respuesta que haya venido **con búsqueda**, y comprobar que en el audio no
aparece ni un dominio, ni un *"RESULTADOS"*, ni el nombre de ninguna sección.

---

## Lo que los tres tienen en común

Los tres son de esta semana y en los tres el daño es el mismo: **la persona se
queda con algo que no es suyo y no tiene forma de saberlo**. Un autor que nadie
escribió, un repaso que nadie programó, una frase que nadie le dijo. Y los tres se
arreglan con la misma regla, que ya está escrita y hay que seguir aplicando donde
todavía no llega: **lo que no se ha comprobado no se afirma, y lo que no se ha
hecho no se da por hecho.**
