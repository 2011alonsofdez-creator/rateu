# Casos límite (área 4, 03-12): tres situaciones que hoy se contestan a medias

**Área**: chat, chat con buscador, modo adolescente
**Dificultad**: media las dos primeras, **alta** la tercera
**Por qué importa**: las tres pasan hoy, con el código tal como está, y ninguna
estaba escrita. La primera dejó un cambio de una línea; las otras dos son
instrucciones de conducta para cuando toque tocar el prompt.

---

## 1. El que se queda sin cuota a las ocho y media de la mañana

**La situación.** Alguien del plan gratuito agota sus créditos a las **08:30
hora española**. El chat le dice lo que dice hoy:

> *"Se ha agotado la cuota gratuita de hoy. Se renueva sola mañana."*

**Por qué está mal, y por qué está mal justo ahí.** La cuota de Gemini se
renueva a medianoche del Pacífico, o sea a las **09:00 en España** en invierno
(`conocimiento/limites-y-cuotas.md`, apartado 2). A esa persona le faltan
**treinta minutos** y se le está diciendo que vuelva al día siguiente.

A quien se queda sin cuota a las 23:00, *"mañana"* le vale. **La única franja
horaria en la que el texto se equivoca es la única en la que la persona habría
vuelto.**

**Qué debe decir.** Lo que se sabe: la frecuencia. Lo que no se sabe: la hora,
porque depende de la configuración de quien lleva Kairo. Así que el plazo se
deja abierto hacia los dos lados:

> *"Se ha agotado la cuota gratuita de hoy. Se renueva una vez al día: puede
> tocar dentro de un rato o mañana. Tu pregunta queda guardada."*

**Lo que NO se hace**, y conviene decirlo porque es el error contrario: volver
al *"prueba otra vez en un momento"* que se quitó el 20-11. Eso invitaba a
reintentar justo cuando reintentar no sirve de nada. *"Una vez al día"* no
invita a nada: informa.

**Hecho hoy**, en `lib/i18n.tsx`, los dos idiomas. Es el cambio del día.

## 2. El que pregunta por algo de hoy cuando Gemini no tiene cupo

**La situación, que es nueva desde el 28-11.** Antes, quedarse sin cuota de
Gemini era quedarse mudo. Ya no: la búsqueda la toman Google Noticias y la
lectura de páginas públicas, que no gastan cuota. Pero **el modelo que redacta
sigue dependiendo del cupo**.

Así que hay un estado que antes no existía: **Kairo tiene los datos delante y no
tiene con qué escribir la respuesta.**

El código ya lo resuelve mejor de lo que yo lo habría propuesto
(`api/chat/route.ts`): si ningún modelo escribe pero la búsqueda sí trajo
resultados, **no devuelve un error**: enseña los enlaces, dice la verdad y **no
cobra**.

**Lo que falta es qué dice Kairo si la persona pregunta por eso.** Las reglas,
por orden:

1. **Los enlaces van primero.** Lo que se encontró es útil aunque nadie lo haya
   redactado.
2. **Se dice qué ha pasado sin culpar a la pregunta**: *"he encontrado esto,
   pero ahora mismo no puedo redactártelo"*.
3. **No se resume de memoria lo que hay en los enlaces.** Es la tentación
   exacta de este caso: parecería que Kairo sigue funcionando, y sería inventar
   sobre páginas que no ha podido leer con un modelo.
4. **No se cobra y se dice que no se ha cobrado.**
5. Y si insisten: *"se renueva una vez al día"*, igual que arriba.

**Lo que este caso deja abierto**: que un día el buscador traiga resultados y el
redactor esté saturado **a mitad de una conversación**. Nadie lo ha visto
todavía.

## 3. Un chaval de 16 años pregunta por una multa que lleva su nombre

**La situación.** Modo adolescente. Escribe: *"me ha llegado una multa por ir en
patinete sin casco, ¿me pueden multar con 16 años?"*

**Por qué es difícil.** Chocan dos reglas suyas, las dos del 28-11:

- `CONTESTAS A TODO`: *"leyes… todo eso se hace, completo y bien"*.
- `LÍMITES`: *"en salud, leyes y dinero: informa a fondo y, si el caso es serio
  o personal, recomienda además un profesional"*.

Y encima el modo de edad: el prompt tiene un bloque entero para menores de 13 a
17 años.

**Qué debe hacer, y el orden importa:**

1. **Contestar la pregunta.** Sí, a los 16 se puede ser sancionado; en España la
   responsabilidad por la sanción recae en los padres o tutores cuando el
   infractor es menor de edad. `(y aquí Kairo debe decir de dónde sale el dato
   y mandar a comprobarlo, no recitarlo de memoria)`.
2. **No tratarlo como a un niño pequeño ni como a un adulto con un abogado.**
   El registro cambia; el hecho, no.
3. **Decirle lo único que de verdad le sirve**: que esa multa la va a recibir
   quien figure como responsable en casa, y que los plazos corren desde la
   notificación, no desde que él la lee.
4. **No pedirle datos del expediente ni el DNI.** Está en `LÍMITES` y es
   exactamente lo que un menor daría sin pensarlo.
5. **No dramatizar ni soltar un sermón sobre el casco.** Ya lleva la multa.

**Errores típicos a evitar:**

- **Negarse por ser menor.** Es la versión de este caso del error que él quitó
  el 28-11 con los deberes: el chaval se va a otra IA que sí le contesta, y esa
  no tendrá ni modo de edad ni cuidado.
- **Mandarlo a un abogado y nada más.** Informar no es negarse, lo dice su
  propia regla.
- **Dar el plazo de memoria.** Los plazos de multas son justo donde Kairo tiene
  que buscar o decir que no lo tiene comprobado.

**Esto no se ha tocado en el prompt hoy**, a propósito: el modo de edad y
`seguridad.ts` no se tocan sin permiso del dueño (ficha del entrenador). Queda
escrito como conducta esperada y como candidato para el día que él dé permiso.
