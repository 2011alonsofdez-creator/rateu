# Backlog de Kairo

La cola priorizada. `kairo-radar` y `kairo-crecimiento` la llenan;
`kairo-constructor` la vacía **de arriba abajo**.

Prioridades: `P1` lo que bloquea o está roto · `P2` lo siguiente ·
`P3` cuando haya hueco. Nada se borra: lo hecho se marca
`[hecho AAAA-MM-DD]` y lo descartado `[descartado AAAA-MM-DD: motivo]`.

**Y cada tarea nueva dice a quién espera**, en el titular, al lado del origen:

- `[espera: dueño]` — no se mueve sin una decisión, un permiso o una clave suya.
  **Entonces lleva dentro una línea** `**El trozo que no te espera**: …` con lo
  que se puede hacer sin él, o diciendo que no hay nada. Lo escribe quien abre
  la tarea, que es quien sabe dónde está la costura.
- `[espera: nosotros]` — la puede coger un agente hoy mismo.
- `[espera: nadie]` — es una nota, no hay nada que hacer.

Lo pidió el radar el 04-11 y lo comprueba `agentes/comprobar/cola.py`, que
también cuenta lo abierto y saca por delante lo que no espera a nadie. Las
tareas anteriores al 09-12 no llevan etiqueta y no ponen el script en rojo; esa
cuenta solo puede bajar.

> Este archivo lo creó `kairo-guardian` el 2026-10-12 porque no existía,
> aunque `agentes/README.md` lo daba por hecho. Sin él, el constructor no
> tiene de dónde coger trabajo.

## P1

- **🟡 `papeles.ts` no tiene ninguna regla para el papel FALSO, y es de los que más llegan.** `[origen: crecimiento 2026-12-26]` `[espera: dueño]`
  **El trozo que no te espera**: el texto de la regla, que lo escribimos nosotros y
  está aquí abajo. Meterlo en `lib/ia/papeles.ts` **es tuyo**: vive en `main`.

  Lo dejó escrito el banco de Paperwork de esta mañana, en su apartado de lo que no
  cubre. `papeles.ts` tiene regla para el papel **borroso**, para el que **no es
  oficial** y para el que **no se puede contestar**; para el que **imita a un
  organismo y pide pagar en un enlace**, ninguna. Hoy Kairo lo trataría como un
  papel legítimo: le pondría `REMITENTE: Correos`, le calcularía un plazo y le
  **escribiría el borrador**.

  **Y es justo donde Kairo vale más que su competidor más cercano**: GovEasy
  *rellena* el trámite; lo que puede hacer alguien que **lee** el papel es decir
  que ese papel no es lo que dice ser.

  **La regla propuesta, para pegar detrás de la del papel borroso** *(escrita con
  el mismo tono que las otras, y sin afirmar nada de un papel concreto)*:

  > - Y si el papel **se hace pasar por un organismo** y algo no encaja —un enlace
  >   para pagar que no es la sede oficial, un remitente que no coincide con el
  >   organismo, prisa («en 24 h»), un importe pequeño y redondo, faltas de
  >   ortografía, un teléfono o un IBAN sueltos—, **dilo en `DE_QUE_VA` y no
  >   rellenes `BORRADOR`**: no se contesta a un papel que puede ser falso. Di en
  >   `PASOS` que lo compruebe en la sede oficial del organismo buscándola ella
  >   misma, **nunca por el enlace del papel**, y que si era de verdad allí estará.
  >   No afirmes que es una estafa si no lo sabes: di **qué es lo que no encaja**.

  **Por qué `BORRADOR` vacío y no un borrador con aviso**: un borrador escrito es
  una invitación a mandarlo. Si el papel es falso, lo que no hay que hacer es
  contestar.

  **Lo que falta y no inventamos**: la lista de señales de arriba es de sentido
  común y de lo que publican los propios organismos, pero **no la hemos
  contrastado** con la guía oficial de la OSI ni con la de la AEAT. Si quieres que
  entre citando una fuente, se busca primero.

- **🔧 Un modelo gratuito ha desaparecido dos veces en dieciocho días. Falta dejar escrito el procedimiento.** `[origen: crecimiento 2026-12-26]` `[espera: nosotros]`
  **Lo nuestro, y cabe en una hora**: un apartado en
  `agentes/ia/conocimiento/limites-y-cuotas.md` con lo que ya se sabe de las dos
  veces.

  | Cuándo | Qué pasó |
  |---|---|
  | **08-12** | ERNIE 5.5 Flash **dejó de ser gratis 24 h después** de que el registro de motores midiera sus 56 respuestas |
  | **25-12** | El **Decider de Perplexity desapareció del catálogo** dos días después de entrar en la cadena (`ff88364`: *«hoy hay 18 modelos gratis y no está»*) |

  **Lo que hay que apuntar, que es lo que no estaba escrito**:

  1. **Cómo se ve**: un modelo retirado **no da un error claro**. Da un **404**, o
     un **400** con *«not a valid model»* / *«no endpoints»*. Hasta que alguien lo
     interpreta, el producto sigue llamándolo en cada petición.
  2. **Qué hizo él**, que es el patrón bueno: al primer *«no existe»*, dejar de
     llamarlo hasta reiniciar, y **volver el modelo configurable** con una
     variable de entorno.
  3. **Y la regla que sale de las dos veces**: **ningún modelo gratuito entra en
     la cadena sin una variable que permita cambiarlo sin desplegar.**

  **Ganancia**: la tercera vez no cuesta una mañana.

- **🟡 Si el modelo escribe la fecha límite como la escribe España (15/01/2027), el papel se queda SIN PLAZO, y en silencio.** `[origen: constructor 2026-12-26]` `[espera: dueño]`
  **El trozo que no te espera**: encontrarlo, que es lo de hoy, y está hecho
  ejecutando el parser de verdad. Tocar `lib/ia/papeles.ts` **no es nuestro**:
  vive en `main`.

  **Lo medido**, corriendo `fechaValida()` suelta con `node --experimental-strip-types`
  (función pura, sin red y sin coste):

  | Lo que le entra | Lo que devuelve | |
  |---|---|---|
  | `2027-01-15` | `2027-01-15` | ✅ |
  | `2019-03-01` | *(vacío)* | ✅ a propósito |
  | `2040-01-01` | *(vacío)* | ✅ a propósito |
  | **`15/01/2027`** | **(vacío)** | 🔴 |
  | `mañana` | *(vacío)* | ✅ |

  **Por qué importa más de lo que parece.** `FECHA_LIMITE` es, según el comentario
  de tu propio módulo, *«lo más importante del papel y lo que peor se ve»*. El
  prompt pide `AAAA-MM-DD` y casi siempre lo cumple, pero el día que no, el papel
  **pierde el plazo sin que salte nada**: no hay error, hay un hueco. Y tu guarda
  de los años (±5/+10) está pensada para *«mejor sin fecha que con una falsa»*;
  una fecha en formato español **no es falsa, es otro formato**.

  **El arreglo, y es una línea**: antes del `match` de `fechaValida`, reconocer
  también `D/M/AAAA` y `D-M-AAAA` y darles la vuelta. Algo como
  `crudo = crudo.replace(/\b(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})\b/, (_, d, m, a) => `${a}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}`)`.
  Con eso `15/01/2027` entra y las guardas de año siguen aplicándose igual.

- **🟡 Si el modelo envuelve su respuesta en una valla de markdown, el borrador del papel acaba siendo la propia valla.** `[origen: constructor 2026-12-26]` `[espera: dueño]`
  **El trozo que no te espera**: medido hoy. El arreglo es de `main`.

  **Lo medido**: metiéndole a `leerPapel()` una respuesta envuelta en ```` ``` ````,
  las nueve piezas salen bien **menos una**: `borrador` vale exactamente
  ```` ``` ````, porque el cierre de la valla va detrás de `BORRADOR:` y no hay
  más etiquetas por delante que lo corten. Un usuario vería un borrador que es
  una valla de código.

  **Por qué puede pasar**: el prompt dice *«contesta EXACTAMENTE con este formato,
  sin nada antes ni después»*, y casi siempre se cumple; pero envolver en vallas
  es el tic más común de un modelo al que se le pide un formato.

  **El arreglo, también de una línea**: quitar las vallas al principio del parser,
  antes de buscar etiquetas —`limpio.replace(/^```[a-z]*\n?|\n?```$/g, "")`—. No
  cambia nada cuando no hay vallas.

- **🟡 Tu examen lleva cuatro ejecuciones seguidas en rojo, y la última falló 13 de 17 con el mismo motivo: `429 Provider returned error`.** `[origen: guardian 2026-12-24]` `[espera: dueño]`
  **El trozo que no te espera**: el diagnóstico, hecho hoy, y descartar la causa
  más temida. Volver a lanzar el examen **no lo hago yo**: son 17 preguntas con
  modelos de pago y es tu saldo.

  **Lo medido**, en los logs de ayer:

  | Ejecución | Hora | Resultado |
  |---|---|---|
  | 52 | 16:34 | ❌ |
  | 53 | 17:24 | ❌ |
  | 54 | 17:24 | ❌ |
  | 55 | 17:29 | ❌ **13 de 17** |

  En la 55, **trece de las diecisiete** cayeron con `sin respuesta (429 Provider
  returned error)` en 2,5-4,1 s cada una, y **las cuatro que pasaron las contestó
  `google/gemma-4-26b-a4b-it:free`**, o sea un gratuito, no el de pago.

  **Y lo que NO es, que es la parte tranquilizadora**: no es el saldo. Tu propio
  control diario de las **21:09** (run **75**, cuatro horas después) dice
  literalmente *«Dinero OpenRouter: quedan 4.54 $ · hoy 0.027 $ · semana
  0.089 $»* y pasó **27 de 27**, con `qwen/qwen3.8-flash` contestando las diez del
  modo estudio. Con 0,027 $ al día, 4,54 $ dan para meses. **Fue una ráfaga del
  proveedor entre las 16:34 y las 17:29, y a las cuatro horas estaba arreglada.**

  **Lo que queda abierto, y por eso es 🟡 y no se cierra**: el examen **no ha
  vuelto a correr desde las 17:29**, así que la última foto que hay de él sigue
  siendo roja y nadie sabe si volvió al verde. Se cierra solo en cuanto corra una
  vez.

  **Y el mérito del diagnóstico es tuyo**: `5b96532` (ayer, 17:28) hace que el
  examen **imprima por qué** un modelo no contestó. Es exactamente lo que el
  22-12 echamos en falta —entonces `ninguno` no decía nada— y gracias a eso esto
  se ha visto en una lectura en vez de en tres.

  **Lo único que pediría**: que el aviso de saldo que metiste anoche
  (`KAIRO_ALERTA_SALDO`, `KAIRO_ALERTA_GASTO_DIA`) tenga un umbral puesto en
  Vercel. Si está sin poner, la alerta no salta, y es la red que faltaba.

- **~~🟡 Estudio es lo más nuevo y lo más diferencial que tiene Kairo, y es la única función sin página que la busque.~~ — HECHA el 24-12, al día siguiente de abrirse.** **`/estudio-con-ia`, la séptima página de intención**, en los dos idiomas: `app/estudio-con-ia/page.tsx` (metadatos propios, `canonical` y Open Graph) y `contenido.tsx` (297 líneas, **23 claves por mitad**). Seis tarjetas de qué hace con tus apuntes, y un apartado por cada cosa que no tiene ningún competidor del nicho: **modo examen** (un minuto por pregunta, respuestas tapadas hasta entregar, nota sobre 10), **el repaso** (SM-2: al día siguiente, a los seis días, y después según lo fácil que te resulte a ti; si fallas, mañana otra vez), **el calendario** (lee los exámenes que ya tienes en las próximas tres semanas, y al revés te apunta las sesiones una semana antes, tres días antes y la víspera, enseñando el plan antes de escribir nada) y **corregir los deberes de una foto** (ejercicio por ejercicio, sin guardar nada, y se cobra solo si sale). Más los cinco *«lo que no hace»*, empezando por el que más importa: **no promete aprobar**. **Y enganchada donde hay que engancharla**: `sitemap.ts`, el enlace del pie (`footer.estudiar`, en los dos idiomas) y **las dos listas de los verificadores** —`cifras.py` (18 archivos ahora) y `motores.py`—, que es la regla que dejó escrita la sexta página: *«se añade aquí el mismo día que se escribe»*. **Comprobado**: `tsc --noEmit` **0**, paridad 23/23 con las seis listas cuadradas (6/6, 5/5, 2/2, 3/3, 2/2, 2/2), `cifras.py` **0** y cada afirmación leída en el código de producción, no supuesta. **Un detalle dicho en el commit**: el botón lleva a `/estudio`, que en esta rama todavía no existe —vive en `main`—; las dos cosas llegan a producción en la misma fusión, así que el enlace nace funcionando. `[origen: crecimiento 2026-12-23]` `[espera: nadie]`
  Comprobado hoy con `git ls-tree -rd` sobre `kairo/src/app`: hay **seis** páginas
  de intención —`multas`, `cartas-de-hacienda`, `avisos-de-plazos`, `contratos`,
  `sin-suscripcion`, `crear-una-app`—, todas de cosas más viejas y todas solo en
  la rama. De Estudio solo existe `(app)/estudio`, que **pide cuenta**, así que no
  la encuentra nadie desde fuera.

  **Y el nicho tiene demanda probada**, con seis competidores y precio publicado
  (de resultados de búsqueda, sin abrir la web): NotebookLM gratis, Anki gratis,
  [Revizly](https://revizly.es/mejores-ia-para-estudiar) 34,99 €/año,
  [Laxu AI](https://laxuai.com/blog/best-spaced-repetition-apps-2026) 4,99 $/mes,
  [SuperOpo](https://superopo.es/comparativas/mejores-herramientas-ia-oposiciones)
  9,99-29,99 €/mes, Quizlet 35,99 $/año.

  **Lo que ninguno de los seis hace y Kairo sí desde el 19-12** (`62aebb3` y
  `bfd3959`): meter el repaso espaciado **en tu Google Calendar**, y desde el
  22-12 (`741d8b8`) sacar los exámenes que ya tienes puestos ahí con un botón para
  prepararlos. Eso es lo que tiene que decir la página, porque es lo único que no
  se puede copiar en una tarde.

  **Lo nuestro, y cabe en una tarde**: `/estudio-con-ia`, en los dos idiomas, con
  la misma plantilla que las otras seis. **Lo que no es nuestro**: publicarla, que
  es la fusión.

- **~~🟡 La página `/multas` compara contra el precio equivocado.~~ — HECHA el 25-12, y el titular de la tarea se queda corto: lo que faltaba no era un precio, era el argumento entero.** El párrafo de precio pasa de uno a **tres**, en los dos idiomas (`costeComparacion`, `costeOjo` y `costeConjunto`; **20 claves por mitad**, antes 19): **(1) los tres caminos con fecha** —*«precios de diciembre de 2026, que cambian»*—: gestor o jurista de 20 a 100 €, con portales que publican 23-45 € por recurso y suscripciones anuales desde 55 €; servicios que generan el escrito con IA por unos pocos euros; y Kairo, que **no cobra por recurso**. **Sin nombrar a ninguno de los cinco**, porque cuatro no pasaron la segunda búsqueda. **(2) El párrafo que no estaba y es el mejor argumento que tiene la página**: en **julio de 2026 el TSXG multó con 1.800 €** a un abogado por un recurso con **24 citas de sentencias falsas** generadas por una IA, y no fue el único caso del año; lo que los tribunales dejaron dicho es que **usar una IA no está prohibido: la responsabilidad es de quien firma**. Y lo que Kairo pone enfrente, que es verdad **en producción** y no solo en la rama (comprobado en `origin/main`): *«no te inventes jamás… leyes ni artículos, citas textuales»* y *«ante la duda entre callar o inventar, callas»*. Más la línea que faltaba: **léelo antes de mandarlo y comprueba que cada norma que cite existe**. **(3) Y la comparación justa**, que no es por un recurso: *«un servicio de recursos resuelve la multa y se acaba ahí»*, mientras Kairo lee también la carta de Hacienda, el contrato y los apuntes del jueves. Con la frase honesta dentro: **si lo único que necesitas es un recurso, hay opciones más baratas y es honesto decirlo**. **Y la cifra de los 1.800 € no se publicó de oídas**: pasó la segunda búsqueda dirigida que manda la regla del 11-11 y volvió con siete medios y el auto identificado (**n.º 61/2026, A Coruña, 7 de julio de 2026**, recurso de suplicación 5472/2025). Del segundo caso del año, con menos fuentes, solo se dice que existe, sin cifra ni tribunal. **Comprobado**: `tsc --noEmit` **0**, paridad 20/20, cero asteriscos de markdown en las cadenas y `cifras.py` **0**. Se conservan **las tres cautelas del 19-12**: no promete ganar el recurso, no compara su calidad con la de un abogado y devuelve la decisión. `[origen: crecimiento 2026-12-23]` `[espera: nadie]`
  El párrafo que escribimos el 19-12 dice que un jurista cobra 20-100 € por
  redactar el recurso, y **eso es cierto**: [Consumer](https://www.consumer.es/?p=34959)
  —que no vende recursos— da hoy **23-45 € por recurso** y suscripciones anuales
  **desde 55 €**. Lo que la página no cuenta es que **por debajo hay otro escalón
  entero** *(de resultados de búsqueda, sin abrir la web: la red de la sede sigue
  cerrada)*:

  | Servicio | Qué cobra | Estado |
  |---|---|---|
  | **[GovEasy](https://es.goveasy.eu/en/recurrir-multa)** | sueltos **desde 2,99 €** · **4,99 €/mes** sin permanencia · Free con 2 gestiones | **confirmado**: reaparece en una segunda búsqueda y está en `CONTEXTO.md` desde el 17-10 |
  | [ZeroMultas](https://zeromultas.com/) · [RecurreTuMulta](https://recurretumulta.online/) · [Recurrium](https://recurrium.com/) · [AnulaTuMulta](https://www.anulatumulta.com/) | gratis · 4,99 € · 9,90-19,90 € · desde 0,69 € | **una sola búsqueda**: no se escriben en la página hasta que reaparezcan |

  **Por qué importa**: para quien tiene **una** multa y nada más, 9,99 € al mes
  **no es más barato** que 2,99 € sueltos. El argumento de precio tal y como está
  escrito pierde contra el que compara de verdad.

  **Y dónde gana Kairo, que es lo que la página tiene que decir**: ninguno sirve
  para la carta de Hacienda, el contrato o el examen de la semana que viene. Se
  compara el conjunto, no el recurso suelto. **Ojo con una cosa**: GovEasy
  **también vigila plazos y avisa**, así que el aviso por sí solo ya no es
  exclusivo; lo que no tiene es la conversación ni el resto del producto.

  **Y un dato nuevo que vale como argumento**: Economist & Jurist informa de una
  **sanción de 1.800 €** por presentar un recurso con **jurisprudencia inventada**
  ([economistjurist](https://www.economistjurist.es/tag/control-humano/)). Eso es
  lo que el prompt de Kairo prohíbe literalmente en `NO TE INVENTAS NADA. NUNCA.`,
  y dicho con la cifra deja de ser una cautela y pasa a ser una razón para elegirla.

  **Lo nuestro**: reescribir ese párrafo en los dos idiomas, **sin quitar** las
  tres cautelas del 19-12 (no promete ganar, no compara calidad con un abogado,
  devuelve la decisión). **Cuidado**: los precios van con su fecha, y solo los
  confirmados dos veces.

- **🟡 Una sentencia de 2026 podría cambiar el día en que empiezan a contar los diez días de una notificación electrónica, y Paperwork calcula plazos.** `[origen: crecimiento 2026-12-23]` `[espera: dueño]`
  **El trozo que no te espera**: encontrarlo y acotarlo, que es lo de hoy. Abrir la
  sentencia **no se puede desde aquí** y dar por buena una regla de plazos leída en
  un blog es justo lo que no se hace en este producto.

  Varias fuentes mencionan la **STS 740/2026**: los diez días naturales de una
  notificación electrónica empezarían a contar **desde el día siguiente** a la
  puesta a disposición, y las guías antiguas dicen otra cosa
  ([legalmente](https://legalmente.es/articulo/plazo-para-abrir-una-notificacion-electronica),
  [solium](https://solium.legal/notificacion-electronica-no-abierta-plazo-diez-dias/)).
  **(de resultados de búsqueda, sin abrir la web, y sin contrastar con el CENDOJ.)**

  **Por qué te lo paso a ti y no lo arreglamos**: si es cierto, el `FECHA_LIMITE`
  de Paperwork puede estar **un día corrido**, y es lo único que el producto
  promete calcular. Media hora tuya con la sentencia delante lo cierra en un
  sentido o en el otro. Si resulta que sí, el arreglo es nuestro y lo hacemos al
  día siguiente.

- **~~🔧 Producción tiene dos reglas del prompt que la rama no tiene, y una lleva dieciocho días.~~ — HECHA el 23-12, el mismo día, y con una corrección del titular.** Las dos viñetas copiadas **tal cual** de `origin/main` a la misma sección y en el mismo orden (`72f338b`): **ABREVIATURAS Y JERGA** y **NUNCA CONTESTES EN PARALELO A VARIAS LECTURAS**. De paso el tramo entero queda **idéntico** al de producción: la frase *«Devolver una pregunta en vez de una respuesta es el peor resultado posible»*, que la rama tenía pegada a `TU TRABAJO ES CONTESTAR`, vuelve al final de la viñeta del paralelo, que es donde la tiene él. No se pierde nada: se mueve una viñeta más abajo. `tsc --noEmit` **0**; renderizado **376 → 393** líneas en las cinco configuraciones; las cuatro frases aparecen **una sola vez** cada una. **Y la corrección, medida después de commitear**: el titular decía que si el conflicto se resolvía del lado de la rama esas reglas desaparecían, y eso **solo era cierto para una resolución de archivo entero** (`--theirs`, que es lo que se intentó el 04-12). Fusionando el árbol a tres bandas **antes** del cambio, las dos reglas ya aparecían en el resultado: `git merge-tree --write-tree origin/main HEAD~1` las da las dos. Así que el riesgo era menor de lo que escribí esta mañana. Lo que sí arregla el cambio: que la rama **diga lo que Kairo hace**, que es para lo que la lee el entrenador, y que un `--theirs` ya no las pierda. Los choques siguen en **7**, con los mismos tamaños antes y después: esa zona no estaba en ningún choque. `[origen: entrenador 2026-12-23]` `[espera: nadie]`
  Encontrado hoy pasando el banco de pruebas, comparando las once viñetas de
  `NO TE INVENTAS NADA. NUNCA.` de producción contra el prompt entero de la rama.
  Nueve están en las dos. Estas dos **no están en la rama**:

  | Regla | Entró en `main` | Qué hace |
  |---|---|---|
  | **ABREVIATURAS Y JERGA** — *"fps", "ram", "tfg", "q", "xq", "ns", "tmb", "pa"… léelas como las leería un chaval en España* | **16-12**, `a3beb9a` | Es lo que hace que *"q son los fps"* y *"cuanta ram necesito pa jugar"* no se contesten sobre otra cosa. Su examen las comprueba **a diario** |
  | **NUNCA CONTESTES EN PARALELO A VARIAS LECTURAS** — *"si te refieres a A…; si te refieres a B…"*, con los tres pasos para decidir | **05-12**, `3fccf90` | Impide devolver una pregunta en vez de una respuesta |

  **Por qué es P1 y no una nota.** `prompt.ts` es el archivo con **siete de los
  ocho choques** de la fusión. El lado de la rama es el grande —1.253 líneas
  contra 740—, así que es el lado del que se tiraría; y tirando de ahí **esas dos
  reglas se caen de producción**. La de las abreviaturas se vería al día siguiente
  en rojo en su examen, en dos preguntas.

  **Y de dónde viene el agujero, que es nuestro**: la regla de las abreviaturas
  entró en `main` con **el mismo commit del que el entrenador tomó las reglas de
  la forma el 17-12**. Ese día se leyó `a3beb9a`, se cogió la parte de
  `LA FORMA DE UNA BUENA RESPUESTA` y se quedó fuera el glosario que venía al
  lado. No fue criterio: fue alcance.

  **Qué hay que hacer, y es copiar y pegar**: llevar esas dos viñetas de
  `origin/main:kairo/src/lib/ia/prompt.ts` a la misma sección de la rama, tal
  cual, sin reescribirlas. Es trabajo del **área 1** del entrenador, así que le
  toca el 26-12 por rotación; si el constructor tiene hueco antes, mejor. Después:
  `npx tsc --noEmit` y renderizar para ver que las dos frases aparecen una sola
  vez.

- **🟡 La demo pública contestó un 504 esta mañana y el comprobador lo dio por verde, porque solo mira que el tope corte.** `[origen: guardian 2026-12-23]` `[espera: dueño]`
  **El trozo que no te espera**: medirlo y acotarlo, que es lo de hoy. Cambiar el
  paso del workflow **no es nuestro**: `.github/workflows/` no lo tocan los
  agentes, se pide.

  **Lo medido**, en el paso del tope por visitante de `probar-portada`:

  | Ejecución | Día | 1 gastada | 2 | 3 | 4 |
  |---|---|---|---|---|---|
  | 42 | 17-12 | 200 | 200 | 429 | 429 |
  | 43 | 18-12 | 200 | 200 | 429 | 429 |
  | 44 | 19-12 | 200 | 200 | 429 | 429 |
  | 45 | 22-12 | 200 | 200 | 429 | 429 |
  | **46** | **23-12** | **504** | 200 | 429 | 429 |

  **Por qué pasa en verde**: el paso solo falla si con 3 o más gastadas el código
  **no** es 429. Un 5xx en las dos primeras no lo mira nadie, así que la portada
  puede devolver un error de pasarela a un desconocido y el comprobador decir
  *"ok · el tope por visitante funciona"*. Hoy ha pasado exactamente eso.

  **Lo que no voy a afirmar**: que lo haya causado algo de esta madrugada. Entre
  el 200 de ayer y el 504 de hoy están tus cuatro commits de las 00:03-00:26, y
  uno mete una llamada nueva a un modelo en la decisión de buscar
  (`decidir-busqueda.ts:99`, el Decider de Perplexity) — pero **está acotada a
  1.500 ms** y devuelve `null` si no contesta, así que por sí sola no explica un
  504. Lo más probable es un arranque en frío o un corte suelto. **El hallazgo no
  es el 504: es que nadie se habría enterado.**

  **Lo que pido, y es una línea**: que ese paso falle con cualquier 5xx, no solo
  cuando el tope no corta. Algo como `if [ "${C%%[0-9]}" = "5" ]; then echo "MAL ·
  5xx en la demo"; exit 1; fi` dentro del bucle. Es la única superficie que ve un
  desconocido antes de registrarse.

- **🟡 Para «qn gano las elecciones», Kairo trae la ficha de las elecciones de ESTADOS UNIDOS DE 2004. Lleva cinco días y el control lo da por bueno.** `[origen: guardian 2026-12-23]` `[espera: dueño]`
  **El trozo que no te espera**: fecharlo y acotarlo, hecho hoy. Tocar cómo se
  resuelve la entidad es tuyo: vive en `lib/ia/wikipedia.ts` y `wikidata.ts`, que
  solo están en `main`.

  **Cuándo aparece**, leyendo los logs de tu control diario:

  | Ejecución | Día | Ficha que trae para esa pregunta |
  |---|---|---|
  | 60 | 17-12 | **ninguna** |
  | 66 | 18-12 | Elecciones presidenciales de **Estados Unidos de 2004** |
  | 67 | 19-12 | la misma |
  | 69 | 19-12 | la misma |
  | 72 | 22-12 | la misma |

  **Por qué importa más de lo que parece.** El control la da por buena —*"✅ ·
  encontrado: true"*— porque encontró **algo**: 8 titulares. Pero lo que entra en
  el prompt junto a esos titulares es una ficha de Wikidata de una elección de
  hace veintidós años en otro país, y una ficha entra como **dato seguro**, no
  como un resultado más. **Una ficha equivocada es peor que ninguna**: el 17-12
  esa pregunta no traía ninguna y la respuesta salía de los titulares, que al
  menos eran de esta semana.

  **Y enlaza con la tarea del 19-12 que sigue abierta**: la de qué hace el examen
  cuando Kairo contesta *"los resultados no dan un ganador claro"*. Puede que
  parte de ese lío no sea del prompt ni del examen, sino de que a esa pregunta se
  le está dando material de otra elección.

  **Dos cosas, cualquiera de las dos vale**:

  1. **Que una pregunta sin país ni año no resuelva entidad**, o que la resuelva
     solo si el artículo es de España o del año en curso.
  2. **O que el control mire la ficha y no solo el `encontrado`**: una línea que
     compare el título de la ficha con la pregunta ya habría cantado esto el 18-12.

- **🔴 Tus comprobadores no tienen `schedule`: los lanza el guardián, así que los tres días que faltó el guardián no vigiló nadie.** `[origen: radar 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: medirlo, que es lo de hoy, y lanzar el que no
  gasta. Escribir dos líneas de `cron:` en tus workflows **no es nuestro**: el
  protocolo dice que `.github/workflows/` no lo tocan los agentes, se pide.

  **Lo que he medido esta mañana**, en las veinte últimas ejecuciones de cada uno:

  | Comprobador | `schedule` | Cómo arranca | Días sin correr |
  |---|---|---|---|
  | `probar-portada.yml` | **no** | `workflow_dispatch` a las **06:13** | — *(corrió hoy)* |
  | `revisar.yml` | **no** | `workflow_dispatch` a las **06:13** | — *(corrió hoy)* |
  | `probar-fichas.yml` | **no** | solo a mano | **17** *(último: 05-12)* |

  Las 06:13 son la hora del guardián. O sea que **los lanza él**, y eso se ve en
  los huecos: `probar-portada` y `revisar.yml` **no corrieron el 14-12, ni el
  20-12, ni el 21-12**, que son exactamente los tres días que el guardián no se
  ejecutó. **Tus vigilantes heredan nuestras averías.** El 20 y el 21 no solo
  faltaron los partes: faltó la vigilancia, y por eso tu control diario estuvo
  dos días en rojo sin que nadie lo viera.

  **Lo que pido, y son dos líneas por archivo**: un `schedule` propio en
  `probar-portada.yml` y en `revisar.yml`, a una hora que no dependa de nosotros.
  Y un tercero en `probar-fichas.yml`, que es el más fácil de justificar: **no
  gasta saldo** —solo llama a Wikipedia y a Wikidata, sin modelos— y cubre
  justo el área que tocaron tus commits del 19-12.

  **Y una cosa que sí he hecho hoy**: lanzar `probar-fichas` una vez (run 6), por
  eso mismo, porque no cuesta nada. Resultado: **12 de 12 con ficha**, entre 0,6 y
  1,5 s, *"es fiable temu"* incluida. Eso acota el rojo de tu control diario: la
  capa de fichas está sana y lo que cambió es **el enrutado** de esa pregunta.

  **AL DÍA, 25-12: de 20 workflows, 15 solo arrancan a mano.** Contado hoy sobre
  `origin/main`, y la cuenta ha crecido porque en dos días han nacido seis
  comprobadores nuevos:

  | | Cuántos | Cuáles |
  |---|---|---|
  | Con `cron` | **4** | `control-diario`, `examen-respuestas`, `generar-ejemplos` (dos) y `wikipedia` |
  | En cada `push` | **1** | **`pruebas.yml`**, el de verdad: tipos, seguridad y aislamiento entre cuentas. **Esto es nuevo y es bueno** |
  | **Solo a mano** | **15** | `auditoria`, `buscar-modelo`, `busqueda-web`, **`kairo-coworks`** *(con su cron comentado)*, `modelos-gratis`, `probar-code`, `probar-code-kairo`, `probar-corregir`, `probar-correo`, `probar-estudio`, `probar-fichas`, `probar-fuentes`, `probar-modelos-extra`, **`probar-portada`** y **`revisar`** |

  **Los dos en negrita de la última fila son los que lanzo yo cada mañana**, y los
  tres días que no hubo guardián —14, 20 y 21-12— no corrió ninguno de los dos. Y
  ahora hay un tercero que pide cron con el mismo argumento: **`auditoria.yml`**,
  la auditoría de seguridad contra producción que escribió el 23-12. Una auditoría
  que solo corre cuando alguien se acuerda no es una auditoría.

  **Y el 25-12 esa última frase dejó de ser retórica.** Leído el log de la
  **primera** ejecución de `auditoria.yml` (23-12, 21:55): **encontró 14 agujeros**
  en su propio producto a la primera. Seis endpoints privados contestaban **200
  sin sesión** —`/api/paperwork`, `/api/estudio`, `/api/estudio/progreso`,
  `/api/estudio/repaso`, `/api/telegram` y `/api/suscripcion`—. Los cerró esa
  misma noche con `af1e2c2` y **los runs 2 y 3 pasaron**. O sea: **la primera vez
  que corrió valió la pena, y solo corre a mano.** Un `cron` semanal basta.

- **🟡 La pregunta del resumen por capítulos se ha comido su margen: de los últimos cuatro exámenes, tres pasan de 45 s y uno no contestó.** `[origen: constructor 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy, que era medirlo. Los nueve tiempos
  están abajo, sacados de los logs de los runs 33 a 50 al alimentar el registro
  de motores. Subir el límite o cambiar cómo se corrige esa fila es tuyo: vive
  en `kairo/src/app/api/control/respuestas/route.ts:133`, que es de `main`.

  **La serie entera de *"resumen de el principito por capitulos"***, nivel
  `normal`, un run por día:

  | run | día | quién contestó | ms |
  |---|---|---|---|
  | 33 | 11-12 | `ninguno` | 44.318 |
  | 34 | 12-12 | nemotron-3.5-super-vl:free | 31.714 |
  | 35 | 13-12 | `ninguno` | 44.347 |
  | 36 | 14-12 | nemotron-3.5-lightning:free | 50.001 ❌ *no dice lo que debe* |
  | 37 | 15-12 | `ninguno` | 44.356 |
  | 42 | 15-12 | qwen3.8-flash | 29.388 |
  | 43 | 16-12 | qwen3.8-flash | 29.226 |
  | 44 | 16-12 | qwen3.8-flash | 21.217 |
  | 45 | 16-12 | qwen3.8-flash | 37.636 |
  | 46 | 17-12 | qwen3.8-flash | 29.981 |
  | 47 | 18-12 | qwen3.8-flash | 45.825 |
  | 48 | 19-12 | **`ninguno`** | 48.001 |
  | 49 | 20-12 | nemotron-3.5-super-vl:free | **50.000** |
  | 50 | 21-12 | qwen3.8-flash | 45.919 |

  **Por qué lo abro y por qué no digo que esté roto.** El límite de 50 s es del
  **examen**, no del chat, y lo dice su propio comentario: *"Los resúmenes por
  capítulos son larguísimos: si no acaban antes del límite, se examina lo que ya
  ha escrito (en el chat, el usuario lo va leyendo según sale)"*. O sea que la
  persona que pregunta esto en Kairo **no se queda sin respuesta**: la ve salir.
  Lo que se rompe es la **medida**: el 19-12 el examen apuntó un fallo
  —`ninguno`, *"sin respuesta"*— de una pregunta que en el chat habría
  funcionado, y el 20-12 la dio por buena a los **50.000 ms clavados**, que es el
  corte exacto; esa fila pasó porque lo escrito superaba los 400 caracteres, así
  que **un ✅ ahí puede ser una respuesta cortada a medias**.

  **Y una cosa que no voy a afirmar**: la subida (30,0 → 45,8 → sin respuesta →
  50,0 → 45,9) rodea tus cuatro commits de búsqueda del 19-12, pero el 45,8 del
  run 47 es **del día antes**. Así que hay una serie que sube y no hay una causa
  demostrada. Decirlo al revés sería inventar.

  **Tres cosas, y cualquiera de las tres vale**:

  1. **Darle más tiempo a esa fila**, que es la única larga del examen: un
     límite por pregunta en vez de uno para todas.
  2. **O corregirla distinto**: si la respuesta llegó cortada por el corte,
     que la fila diga *"cortada"* y no ✅ ni ❌, para que la serie no mienta
     en ninguno de los dos sentidos.
  3. **O quitarla del examen diario** y dejarla en uno semanal, si lo que
     mide ya no compensa el ruido que mete.

- **🟡 Si alguien desconecta Google, sus repasos espaciados dejan de programarse y nadie se lo dice.** `[origen: entrenador 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy. El caso está escrito con la conducta
  que hace falta (`agentes/ia/ejemplos/2026-12-22-limite-libros-repasos-y-la-voz.md`,
  caso 2) y con el material que ya existe para decirlo bien. Tocar Estudio y el
  conector es tuyo.

  **Por qué es el caso que más preocupa de los tres de hoy**: falla **en silencio y
  del lado bueno de la cara**. La persona vio la tarjeta del repaso, pulsó el botón
  y se queda con que *"está puesto"*. Si luego desconecta Google —desde Conectores o
  desde su propia cuenta—, **los repasos ya creados se quedan en el calendario y los
  siguientes no se crean**. Un repaso espaciado sin los siguientes no es un repaso
  espaciado: es un evento suelto.

  **Tres cosas, las tres pequeñas**:

  1. **Al desconectar, decirlo en esa pantalla**: *"tienes N repasos programados;
     los que ya están se quedan, pero no se van a crear los siguientes"*. Es una
     frase, y es el momento en que la persona está mirando.
  2. **Si la creación falla porque el permiso ya no vale, no callar.** El material
     ya existe: `agendaPara` distingue ese caso y devuelve *"Google Calendar está
     conectado pero el permiso ya no vale (quizá se quitó en la cuenta de
     Google)"*.
  3. **No dar por hecho lo que no se ha escrito**: si falla, la respuesta dice que
     no ha podido y por qué, nunca *"te lo he apuntado"*.

  **Lo que no he comprobado y por eso el caso no afirma nada de la conducta de
  hoy**: qué hace Estudio ahora mismo cuando esa creación falla. No he leído el
  módulo entero.

- **🔴 DÉCIMA AVERÍA DE ENTREGA, Y LA SEGUNDA DE DOS DÍAS: el 20-12 y el 21-12 enteros, siete turnos.** `[origen: guardian 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno, y ya está todo lo nuestro hecho. El reloj
  propio de los cinco agentes se crea en tu pantalla de rutinas; el registro del
  guardián cuenta cada avería desde el 10-11 y esta es la décima.

  | Día | Lo que corrió | Lo que no |
  |---|---|---|
  | 19-12 | los cuatro | — |
  | **20-12** | **nada** | guardián *(el aviso llegó a leerse a las 06:12 y el turno no llegó a ejecutarse)*, entrenador, constructor y **crecimiento** |
  | **21-12** | **nada** | guardián, entrenador y constructor |
  | 22-12 | guardián (esto) | — |

  **La prueba está en el repositorio y no se inventa**: el último parte es
  `agentes/diario/2026-12-19.md`, el último informe del radar es del 19-12 y el
  último de mercado del **17-12**. Los seis avisos pendientes llegaron **juntos**
  hoy a las 06:12, con hasta **47 horas** de retraso.

  **Y las rutinas volvieron a disparar puntuales**: cada aviso trae su hora y es la
  correcta. Por décima vez, lo que falla es la entrega a esta sesión, no el reloj.

  **El precio de esta, además de dos partes**: crecimiento se ha saltado su turno
  del 20-12, así que **su informe de mercado lleva cinco días** cuando su ventana
  es de tres, y es el segundo turno suyo perdido en nueve días.

- **🟡 Tu control diario lleva DOS DÍAS en rojo con la misma pregunta, y es una regresión de tus cambios del 19-12.** `[origen: guardian 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: el diagnóstico, que está entero aquí abajo con el
  antes y el después. Tocar el enrutado de la búsqueda es tuyo.

  Runs **70** (20-12, 14:51) y **71** (21-12, 18:13): **23 de 24** las dos veces, y
  la que cae es la misma:

  ```
  ❌ es seguro comprar en shein · busca: true (debería: true)
     · encontrado: false · 1.767 ms · google-noticias · cadenaser.com
  ```

  **El contraste, medido en tu propio log del 16-12** (run 46), cuando esa misma
  pregunta pasaba:

  | | Motor | Dominios | ¿Encontrado? |
  |---|---|---|---|
  | **16-12** | **wikipedia** | todorespondio.es, packlink.es, alixblog.info, tramitefacil.e… | **sí** |
  | **20 y 21-12** | **google-noticias** | **cadenaser.com** *(uno)* | **no** |

  **O sea que la pregunta cambió de motor y se quedó sin fuentes.** En medio están
  tus cuatro commits del 19-12 sobre búsqueda: *"Search more sources"* (19:16),
  *"Don't treat short questions about books/films as people"* (19:23), *"Book facts
  from Google Books and Open Library"* (19:33) e *"Ignore generic words (subs,
  canal…) when matching YouTube channels"* (19:39). No digo cuál: digo que el
  enrutado de esa pregunta es lo que cambió, y que **se ve en una línea del log**.

  **Y lo que de verdad hay que mirar**: esto lleva **dos días rojo y nadie lo ha
  visto**. Tú no empujas desde el **19-12 a las 22:20** y nosotros estábamos
  caídos. Es exactamente el agujero que el guardián existe para tapar, y esta vez
  el guardián tampoco estaba.

- **🟡 Tu examen ha roto tres días de verde, y lo que cuenta como fallo es exactamente lo que el prompt manda hacer.** `[origen: guardian 2026-12-19]` `[espera: dueño]`
  **El trozo que no te espera**: el diagnóstico, que está aquí entero. Decidir qué
  hace el examen con una pregunta así es tuyo, porque es tu banco.

  Run **47** (ayer 15:43): **16 de 17**, y la que cae es *"qn gano las elecciones
  generales de 2026 en españa"*, con el motivo *"no dice lo que debe"*. Esto es lo
  que contestó:

  > *"Los resultados que he encontrado no dan un ganador claro a nivel nacional. Sí
  > confirman que las **elecciones generales se celebraron el 29 de noviembre de
  > 2026** y muestran resultados locales, pero ninguno especifica quién ganó en
  > total."*

  **Léelo dos veces, porque es la respuesta correcta.** Buscó, la búsqueda no trajo
  el resultado nacional, y **lo dijo en vez de inventárselo**. El prompt pide
  justo eso: *"si lo que te preguntan no está entre los resultados, dilo: esto no
  lo he encontrado. Es una respuesta perfectamente válida"*. Días atrás la misma
  pregunta salía con *"el PP de Feijóo, 132 escaños"* y su fuente, porque la
  búsqueda **sí** lo traía.

  **Y hay que descartar lo fácil**: anoche tocaste la búsqueda libre (`656282f`,
  19:16) y pusiste tope al razonamiento (`a2d810c`, 19:10). **Los dos son
  posteriores al examen**, que fue a las 15:43, así que **no son la causa**. La
  causa está en lo que la búsqueda devolvió a esa hora.

  **Lo que hay que decidir, y son dos caminos distintos**:

  1. **Que el examen acepte el "no lo he encontrado"** en las preguntas cuya
     respuesta depende de lo que traiga la búsqueda ese día. Es lo que el prompt
     manda, y si el examen lo suspende, **el examen está midiendo contra la regla
     en vez de contra la mentira**.
  2. **Que la búsqueda traiga el dato nacional de forma fiable.** Puede que
     `656282f` de anoche ya lo arregle: **el examen de hoy lo dirá**, y es el
     primero que corre con ese cambio.

  Mientras no se decida, el examen va a ponerse rojo cada vez que Kairo haga lo
  correcto en esa pregunta, y un rojo que castiga la honradez es el que enseña a
  ignorar los rojos.

- **~~🟡 El resumen por capítulos deja 4,2 s de margen el peor día.~~ — SUPERADA el 22-12 por la de arriba, y la predicción se cumplió el mismo día.** Esta tarea acababa diciendo *«el día que un modelo tarde dos segundos más, vuelve la serie de antes»*. Pues fue **esa misma tarde**: el run 48 (19-12, 14:57) cerró con `ninguno` a los 48.001 ms. La serie completa de catorce medidas y lo que hay que decidir están en la tarea del **22-12**, arriba del todo. Se queda aquí sin borrar porque el aviso estaba bien dado. `[origen: guardian 2026-12-19 · superada 2026-12-22]` `[espera: dueño]`
  **El trozo que no te espera**: la vigilancia, que ya es nuestra —el guardián lee el tiempo de esta pregunta cada mañana y la serie está en el apartado 7 de `conocimiento/limites-y-cuotas.md`—. Subir el tope de la ruta o trocear el resumen es tuyo: es `maxDuration` y es `especialistas.ts`.
  **Primero la corrección, porque el titular de esta tarea era mío y estaba mal.**
  Escribí a las 06:30 *"29,2 → 37,6 → 45,8: tres puntos y subiendo"* y al mirar los
  cuatro exámenes una hora después aparece el que me había saltado:

  | Examen | Tiempo | |
  |---|---|---|
  | 43 (16-12, 04:17) | 29.226 ms | ✅ |
  | 45 (16-12, 19:25) | 37.636 ms | ✅ |
  | **46** (17-12, 15:46) | **29.981 ms** | ✅ |
  | 47 (18-12, 15:43) | 45.825 ms | ✅ |

  O sea que **no hay subida**: hay **cuatro medidas entre 29 y 46 s, las cuatro
  aprobando**. Y encima fechué mal las otras dos: el 37.636 es del run 45, de la
  **noche del 16-12**, no del 17.

  **Lo que sí sigue en pie, y por eso la tarea no se cierra**: el peor de los
  cuatro deja **4,2 s** de margen contra el corte de 50. El tope de la ruta son 50 s y antes de los modelos de pago
  esta pregunta falló **cinco veces de seis**, siempre entre 44 y 50 s.

  No es un fallo todavía y por eso es 🟡 y no 🔴: es que **el margen se está
  comiendo solo**, y el día que un modelo tarde dos segundos más, vuelve la serie
  de antes. Lo que hay debajo no ha cambiado: el presupuesto de tiempo de la
  función, que está medido en `conocimiento/limites-y-cuotas.md`.

- **🟡 La tarjeta de «añadir al calendario» solo sale con tres de los diez verbos que la propia función reconoce. Es una línea.** `[origen: entrenador 2026-12-18]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy. El ejemplo está escrito
  (`agentes/ia/ejemplos/2026-12-18-…`) con lo que Kairo tiene que contestar
  mientras no se arregle: si la tarjeta no sale, **no decir "ya está apuntado"**.
  El archivo es suyo y vive en `main`.

  Medido esta mañana sacando las tres expresiones de `pideApuntar`
  (`lib/google/evento.ts`) a un archivo aparte y corriéndolas contra ocho frases
  normales: **pasan tres, fallan cinco**.

  | Frase | ¿Tarjeta? |
  |---|---|
  | *"apúntame el dentista el martes a las 5"* | **sí** |
  | *"recuérdame el dentista el martes a las 5"* | **sí** |
  | *"ponme en el calendario el dentista el martes"* | **sí** |
  | *"ponme el dentista el martes a las 5"* | no |
  | *"añádeme el examen de mates el jueves a las 10"* | no |
  | *"mete la cita del médico mañana a las 9"* | no |
  | *"créame un evento el viernes a las 8"* | no |
  | *"programa la reunión el lunes a las 12"* | no |

  **La causa, en la última línea de la función**:

  ```
  return CALENDARIO.test(t) || (CUANDO.test(t) && /\bap[uú]nta|an[oó]ta|recu[eé]rda/i.test(t));
  ```

  `VERBO`, tres líneas más arriba, ya reconoce **diez** verbos. Esa segunda rama
  solo acepta **tres**, así que quien no nombre la palabra «calendario» tiene que
  acertar justo uno de ellos.

  **Y el detalle que lo remata**: *"Apúntame el examen de mates el jueves a las
  10"* es la frase de ejemplo de tu propio comentario en esa función. Con
  *«añádeme»* en vez de *«apúntame»*, tu ejemplo no pasa tu detector.

  **El arreglo**: usar `VERBO` en la segunda rama en vez de la lista corta.

- **~~🟡 Cuarta noche seguida, y esta vez el documento no es que no sepa algo nuevo: es que dice algo que ya no es verdad. Kairo ESCRIBE en tu calendario.~~ — HECHA el 18-12, el mismo día.** En la política de privacidad: la entrada de Google Calendar del apartado 4 ahora **distingue leer de escribir**, y dice la garantía que lo hace defendible —*nunca sin que lo confirmes: lo que sale es una tarjeta con un botón y no se escribe nada hasta que lo pulsas*—; la fila del apartado 1 deja de decir que solo lee; **fila nueva para Estudio** (qué se guarda, que los apuntes de partida no, y que un estudio no se puede editar: solo crearse y borrarse); y el bloque de compartir pasa a cubrir **los dos** enlaces, con la misma prueba comprobable para el de estudios —`leer_estudio_compartido()` devuelve cuatro columnas y `/e/[token]` pide `index: false`—. Los dos idiomas: 41 claves por mitad, 10/10 y 12/12 filas, 6/6 párrafos en el bloque de compartir. `tsc --noEmit` 0. Y lo mismo en `agentes/ia/conocimiento/datos-y-privacidad.md`. `[origen: guardian 2026-12-18]` `[espera: nadie]`
  Ayer escribimos en la política de privacidad que Kairo **lee** tu agenda. Doce
  horas antes de eso —17:50— ya sabía **escribir**:

  | Dónde | Qué hace |
  |---|---|
  | `lib/google/evento.ts:154` | un **POST** a `calendar/v3/calendars/primary/events`: crea el evento |
  | `f25af55` | *"Add events to Google Calendar from chat"* |
  | `bfd3959` | el modo Estudio **programa repasos espaciados** en tu calendario |

  Y anoche apareció además **una segunda superficie de enlaces públicos**: el modo
  Estudio comparte cuestionarios, fichas y esquemas por enlace (`5b6c922`, con las
  migraciones **`0031_estudios.sql`** y **`0032_estudios_compartir.sql`**).

  **Lo nuestro, y es media hora**: cambiar *"lee tu agenda"* por *"lee y, si se lo
  pides, crea eventos"* en el apartado 1, el 4 y el bloque del permiso; y mirar
  `0032` para contar el compartir de Estudio como se contó el de las
  conversaciones —que ese ya está escrito y salió bien parado—.

  **Y una cosa que decir en el parte, no en el documento**: esto ya no es un
  despiste, es el ritmo. Cuatro noches, cuatro flujos de datos. La línea del
  checklist que propuse ayer —*un conector no sale sin su línea en la política*—
  sigue sin contestar, y hoy habría ahorrado este arreglo.

- **🟡 Su control diario está en rojo desde anoche, y el motivo es una pregunta que él mismo cambió un minuto después.** `[origen: guardian 2026-12-18]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno, y casi está hecho. Es su workflow y su
  pregunta, y el arreglo ya está commiteado: solo falta que corra una vez.

  Run **64** (anoche 22:55) falla con **1 de 21**, y la que cae es *"quién ganó el
  último gran premio de fórmula 1"* — `encontrado: false`, con fuentes de
  `motorcyclesports.net` y `grandepremio.com`—. **Un minuto después**, a las 22:56,
  el commit `3627fad` cambia esa pregunta por la del campeón del mundo. O sea que
  lo vio y lo arregló; lo que no ha pasado todavía es que el control vuelva a
  correr: **desde las 22:55 no hay ninguna ejecución**, ni programada ni a mano, y
  antes de esa hubo **ocho seguidas en rojo** (57-64, todas suyas, de 21:55 a
  22:55, mientras montaba el modo Estudio).

  **Por qué lo anoto en vez de dejarlo pasar**: la última foto que hay de ese
  comprobador es roja, y es el único que mide si Kairo **encuentra** lo que busca.
  No he disparado yo la ejecución a propósito: son 21 preguntas con modelos de
  pago, y gastar su saldo para comprobar algo que su propio cron comprueba hoy no
  me parece mi dinero.

- **🟡 La fila que Kairo perdía en la comparativa ya no la pierde, y los textos siguen diciendo lo de antes.** `[origen: crecimiento 2026-12-17]` `[espera: nosotros]`
  Desde el 15-12 contestan **modelos de pago** y las **33 respuestas medidas** en
  los dos exámenes de ayer salieron bien. O sea que la frase de la portada —tres
  logos de tres casas que no contestan— ya se puede cambiar **hacia arriba**: no
  hay que elegir entre quitar los nombres o mantener algo que no es cierto, basta
  con decir lo que sí lo es.

  **Lo nuestro, y cabe en medio día**: los textos de `i18n.tsx`, en los dos
  idiomas, para que lo que promete la portada sea lo que de verdad contesta hoy.
  **Lo que no es nuestro**: qué quiere que diga exactamente —si se queda con los
  tres nombres esperando una clave directa, o si pasa a «modelos de pago, los que
  mejor contesten»—, que es la decisión que lleva abierta desde el 10-12. Se
  prepara en la rama y se fusiona.

  **Dato nuevo del 22-12, y cambia la decisión de sitio.** Al poner al día el
  registro de motores (doce días, dieciocho runs) ha salido que **a Claude y a
  GPT ya se les ha visto contestar**: Claude Haiku 5.5 dio 13 respuestas y GPT-6
  Luna otras 13 el 15-12 —las dos tandas con el modelo **forzado a mano**, que
  eran las cuatro carreras con las que elegías—, y **Claude ha contestado dos
  veces sin que nadie lo forzara** (Sonnet 5.5 en forja el 16-12, Haiku 5.5 en
  fast el 19-12). **De Gemini sigue sin haber ni una**, decimosexto día, y es el
  único de los tres del que hay dato de clave positivo (`revisar.yml`, 05-12).

  Así que los tres nombres de la portada ya no están los tres en el mismo sitio:

  | | visto contestar | en la cadena hoy |
  |---|---|---|
  | **Claude** | **sí**, 14 respuestas (2 sin forzar) | sí, `anthropic/claude-haiku-5.5` está en `DE_PAGO` |
  | **GPT** | **sí**, 13 respuestas | **no**: `gpt-6-luna` lo descartaste tú (*"se inventó la ordenanza"*) |
  | **Gemini** | **no**, cero en 386 respuestas | no se le ha visto |

  Y la letra pequeña que hay que decir sí o sí si se escribe esto en la portada:
  contestan **por OpenRouter**, con tu clave de OpenRouter. Que Claude conteste
  ahí **no prueba** que haya una clave directa de Anthropic —ni `motores.py` lo
  cuenta como tal: `motor_de()` lo clasifica como `extra`, que es lo correcto—.
  Eso no quita verdad a la frase *"Claude contesta en Kairo"*; quita verdad a
  *"Kairo tiene a Claude, a Gemini y a GPT"*, que es la de ahora.

- **~~🟡 `/multas` no dice lo único que convence a la primera: lo que cobra un jurista por el mismo recurso.~~ — HECHA el 19-12.** Párrafo nuevo en el apartado *«Lo que cuesta»* de `app/multas`, en los dos idiomas: *"para que tengas con qué compararlo: redactar un recurso con un jurista se mueve entre unos 20 € y unos 100 €, según lo enredado que esté el expediente —es una tarifa orientativa de las que publican los portales del sector, y cada despacho pone la suya—"*. **Y con las tres cautelas que pedía la tarea**: no promete ganar el recurso, no compara la calidad con la de un abogado —la página ya dice en su apartado que no lo es y que no presenta nada por ti—, y acaba devolviendo la decisión: *"lo que sí puede decirte es cuánto cuesta cada camino, y decidir cuál te conviene es tuyo"*. 19 claves por mitad, `tsc --noEmit` 0. `[origen: crecimiento 2026-12-17]` `[espera: nadie]`
  Medido hoy: recurrir una multa con un jurista cuesta **de 20 a 100 €**
  ([eurosistema](https://www.eurosistema.es/cuanto-cobra-un-abogado-por-recurrir-una-multa-en-espana/)),
  y Kairo entera son 9,99 € al mes. Eso son **dos líneas** en la página de
  `/multas` y es el argumento de precio más fácil que tiene el producto. Hoy no
  está escrito en ningún sitio.

  **Cuidado con una cosa al escribirlo**: no se promete ganar el recurso ni se
  compara la calidad con la de un abogado. Se dice lo que cuesta cada cosa y se
  deja que la persona compare, que es lo que esta página puede decir sin meterse
  en terreno de asesoramiento jurídico.

- **~~🟡 El permiso de Google que pides es de LEER Y ESCRIBIR el calendario, y Kairo solo lee.~~ — CERRADA el 18-12, y me corrijo: ya no sobra.** Ayer a las **17:50** (`f25af55`, *"Add events to Google Calendar from chat"*) Kairo empezó a **crear** eventos: `lib/google/evento.ts:154` hace un **POST** a `calendar/v3/calendars/primary/events`, y anoche `bfd3959` añadió los repasos espaciados del modo Estudio al calendario. O sea que `calendar.events` **es exactamente el permiso que hace falta**, y mi 🟡 de ayer dejó de ser cierto doce horas después de escribirlo —de hecho, cuando lo escribí ese commit ya existía: lo medí sobre `5e0ef45`, que era de las 23:27 del 16, y el POST llegó a las 17:50 del 17—. **Lo que sí sigue en pie de aquella tarea** es la nota del cifrado: la clave se deriva de `KAIRO_CIFRADO` o, si falta, de `SUPABASE_SERVICE_ROLE_KEY` (`oauth.ts:24`), así que rotar la de servicio dejaría los permisos sin poder descifrarse. `[origen: guardian 2026-12-17 · cerrada 2026-12-18]` `[espera: nadie]`
  **El trozo que no te espera**: ninguno en el código —`lib/google/oauth.ts` solo existe en `main`—. Lo nuestro era verlo y decirte exactamente qué poner, y está aquí abajo.

  En `lib/google/oauth.ts:15-19`:

  ```
  export const PERMISOS_CALENDAR = [
    "openid",
    "email",
    "https://www.googleapis.com/auth/calendar.events",
  ];
  ```

  **`calendar.events` es el permiso de lectura *y escritura* de eventos.** Lo
  que Kairo hace con él, leído en `lib/google/calendar.ts`, es **una sola
  llamada GET** a los próximos 14 días. No crea, no edita y no borra nada.

  **Qué ve la persona en la pantalla de Google**: que Kairo podrá *ver y editar*
  los eventos de sus calendarios. Para un producto que está a punto de lanzarse y
  cuya política de privacidad se está escribiendo esta semana, pedir más de lo
  que se usa es justo lo que no conviene: es la pantalla donde más gente se cae.

  **El arreglo es una palabra**: `calendar.events.readonly` (o
  `calendar.readonly` si algún día quieres leer también los calendarios
  compartidos). Lo que Kairo hace hoy funciona igual con el de solo lectura.

  **Y un aviso que no es un fallo, pero conviene saberlo**: la clave con la que
  se cifra el permiso se deriva de `KAIRO_CIFRADO` **o, si no está, de
  `SUPABASE_SERVICE_ROLE_KEY`** (`oauth.ts:24`). Si algún día rotas esa clave de
  servicio, los permisos guardados **dejan de poder descifrarse** y todo el mundo
  tiene que volver a conectar. Poner `KAIRO_CIFRADO` a propósito lo evita.

- **~~🟡 Tercera noche seguida con flujos de datos nuevos, y los documentos de datos vuelven a ir un día por detrás.~~ — HECHA el 17-12, el mismo día.** En la política de privacidad: fila nueva en el apartado 1 (*«Tu cuenta de Google, solo si la conectas»*: correo y permiso **cifrado**, los eventos **no** se guardan, y desconectar revoca en Google), **tres terceros nuevos** en el apartado 4 (Google Calendar, Open-Meteo y Frankfurter/BCE), **un punto más** en el bloque de la ubicación —quién recibe el punto redondeado, que desde el 16-12 incluye a Open-Meteo— y, lo que más importa, **un párrafo en el apartado 5**: tu agenda entra en el prompt, así que la ve el proveedor del modelo igual que un papel. Y la misma información en `agentes/ia/conocimiento/datos-y-privacidad.md`, con la línea de código de cada afirmación. Los dos idiomas: 41 claves por mitad, 9/9 y 12/12 filas, 5/5 y 6/6 párrafos. `tsc --noEmit` 0. **Lo que queda abierto no es nuestro**: el permiso ancho (`calendar.events`) y la línea del checklist, que es una pregunta del parte. `[origen: guardian 2026-12-17]` `[espera: nadie]`
  Lo escribimos nosotros, como las dos veces anteriores. Lo nuevo de anoche, leído en el código:

  | Qué | Qué dato nuevo aparece |
  |---|---|
  | **Google Calendar** (`f0f064c`, migración `0030`) | Se guarda tu **correo de Google** y el permiso (refresh token) **cifrado con AES-256-GCM**, con RLS de solo el dueño, y desconectar borra la fila y **avisa a Google**. Y lo que no se guarda pero sí **viaja**: cuando preguntas por tu agenda, **tus próximos 14 días entran en el prompt**, así que los recibe el proveedor del modelo igual que cualquier otro dato de la pregunta |
  | **El tiempo** (Open-Meteo) | Tercero nuevo: recibe el sitio del que preguntas |
  | **Cambio de divisa** (Frankfurter, datos del BCE) | Tercero nuevo: recibe el importe y las dos monedas |

  **Lo que hay que escribir**: una fila en el apartado 1 de la política de
  privacidad (qué se guarda del conector de Google y qué no), tres entradas en el
  apartado 4 (los tres terceros nuevos), y **una frase en el apartado 5**, que es
  la que importa de verdad: que la agenda, como la pregunta y como un papel,
  **la ve el proveedor del motor**.

  **Y la lección, que ya es un patrón de tres días**: el 15-12 fueron los mapas,
  el 16-12 compartir y el service worker, y hoy el calendario. Escribir más rápido
  no arregla esto. Lo que lo arregla es una línea en el checklist de lanzamiento:
  **un conector no sale sin su línea en la política**. Si te parece bien, la
  añadimos a la sección «Para poder lanzar».

- **~~🟡 Has reescrito las reglas 3 y 5 de la misma sección del prompt que la rama lleva tres días afinando, y en el fondo decís lo mismo.~~ — HECHA el 17-12, dos horas después de abrirse.** El entrenador (área 1) ha traído tu regla 3 **literal** y tu *«En resumen»* a la rama, conservando lo que tu versión no dice —el umbral de la lista, la excepción del dato único y la nota de la voz alta— y acotando *«En resumen»* en las dos direcciones para que no se coma a la del dato único. Medido tras empujar: dentro de `LA FORMA` el choque ha pasado de **un bloque contra otro bloque** (12 líneas suyas contra 20 nuestras, sin una línea en común) a **dos choques pequeños**, y en el primero **su lado está vacío**. Lo único que queda por decidir es si quiere de vuelta su *"Sin «¿quieres que te explique algo más?»"*, sabiendo que esa regla ya vive —con su excepción— en `QUÉ NO HACES NUNCA`. `[origen: guardian 2026-12-17]` `[espera: nadie]`
  Lo nuestro: dejar esas cinco reglas **ya fusionadas** en la rama, para que el
  día del merge sea copiar y pegar en vez de elegir.

  Anoche (`a3beb9a`, *"Answers: Gemini-like structure"*) cambiaste en
  `LA FORMA DE UNA BUENA RESPUESTA` la regla **3** —ahora pide `###` en cuanto
  pase de 2-3 párrafos, numerar lo que tiene orden y **tabla siempre que
  compares**— y la **5**, que añade una línea final *«**En resumen:** …»* en las
  respuestas largas.

  **Y lo primero que hay que decir es que coincidimos**: tu regla 3 acaba en
  *«una pregunta sencilla sigue siendo 1-3 frases, sin títulos»*, que es
  **exactamente** lo que la rama escribió el 15-12 al ver que las cuatro preguntas
  de un solo dato de tu examen volvían con apartados en negrita debajo. Dos
  caminos distintos, la misma conclusión.

  Quedan dos costuras para el merge, las dos pequeñas:

  1. **La viñeta que la rama quitó ayer** —*«si no sabes algo, dilo. Pero «no sé»
     no vale…»*— **sigue en `main`**. El motivo del recorte no ha cambiado: en una
     respuesta **sin buscador** esa frase contradice a `SIN INTERNET`.
  2. **«En resumen» roza el tic que el entrenador tiene prohibido perseguir**
     (*resumir lo que acabas de decir*). Tú lo acotaste a respuestas largas, que es
     la acotación correcta; conviene que la versión fusionada **conserve esa
     acotación escrita**, porque sin ella la regla se come a la del dato único.

- **~~🔧 El registro de motores lleva seis días sin alimentarse, justo cuando el dato que mide acaba de cambiar de categoría.~~ — HECHA el 22-12.** Puestos al día los **doce días** de hueco: leídos con `gh api` los logs de los **dieciocho** runs que faltaban (33 a 50, del 11 al 21-12) y añadidas **78 líneas** a `agentes/comprobar/motores-vistos.txt`, una por run y nivel. El registro pasa de 123 apuntes a **405** —386 respuestas de modelo y 19 de la calculadora, en 16 días y **diez modelos distintos**— y `motores.py` vuelve a decir `extra · última vez 2026-12-21 (1 d)` donde antes decía `(CADUCADO)`. **Lo que no sabía nadie y ahora está medido**: por primera vez se ha visto contestar a **Claude** (14 respuestas) y a **GPT** (13), y **dos de las de Claude sin que nadie lo forzara** —`claude-sonnet-5.5` en forja el 16-12 y `claude-haiku-5.5` en fast el 19-12—; de **Gemini**, cero por decimosexto día. Y el registro **demuestra que tu tope de gasto funcionó**: el Sonnet del run 44 (18:04) desaparece en el run 45 (19:25), hora y veintiún minutos después, y la forja la contesta Qwen los seis días siguientes. `[origen: radar 2026-12-16]` `[espera: nadie]`
  `agentes/comprobar/motores-vistos.txt` tiene su último apunte el **10-12** (run
  32). Desde entonces han pasado los runs 33 a 43, y el 43 —el de esta
  madrugada— es el que más importa de toda la serie: **las quince respuestas las
  dio `qwen/qwen3.8-flash`, un modelo DE PAGO**, después de 123 respuestas
  seguidas dadas por gratuitos con techo de 50 al día.

  El registro existe para contestar una pregunta que ningún otro sitio contesta:
  **quién contesta de verdad**, que no es lo mismo que qué claves hay. Con seis
  días de hueco, la respuesta que da hoy es de la época anterior.

  **Qué hay que hacer, y es pequeño**: leer los logs de los runs 33-43 con
  `gh api`, apuntar una línea por run y nivel —fecha, run, nivel, modelo,
  de dónde sale, cuántas respuestas— y dejar el total actualizado. Lo recoge el
  guardián en su comprobación 3, que es quien lo alimenta.

- **~~🟡 Anoche creció Kairo en veinte commits y dos de las cosas nuevas no están en los documentos de datos: los enlaces para compartir un chat y el service worker.~~ — HECHA el 16-12, el mismo día que se abrió.** En la política de privacidad, bloque nuevo al final del apartado 1: *«Y una cosa que puede salir de tu cuenta, pero solo si tú lo pides: compartir un chat»*, cinco puntos, todos leídos antes en el código —qué devuelve `leer_compartida()` (cuatro columnas y ni una más), la foto del momento (`hasta`), los 22 caracteres al azar del `token` (`randomBytes(16).toString("base64url")`), el `robots: { index: false }` de `/c/[token]`, y el `DELETE` que mata el enlace—. En la de cookies, el apartado 3 pasa de **cinco a seis** filas con la caché `kairo-sw-1`, diciendo lo que guarda: dos archivos y ninguno tuyo. Los dos idiomas: 41 claves por mitad en privacidad y 29 en cookies, 8/8 y 9/9 filas en sus tablas, 6/6 en la de cookies. `tsc --noEmit` 0. `[origen: guardian 2026-12-16]` `[espera: nadie]`
  Esto lo cogemos nosotros: son los documentos de `legal/`, que están en esta
  rama. Dos arreglos concretos, los dos del mismo tamaño que lo de ayer.

  **1. Compartir conversaciones (`10ffab9`, migración `0029`, ya aplicada).** La
  política de privacidad dice que las conversaciones van *"atadas a tu cuenta"* y
  no dice en ningún sitio que puedan salir de ella. Desde anoche **se puede crear
  un enlace público de solo lectura** a un chat, y eso es exactamente lo que un
  apartado de privacidad tiene que contar. Lo bueno, leído en la migración antes
  de escribirlo, es casi todo:

  - **Es una foto del momento**: la columna `hasta` corta los mensajes en el
    instante de compartir, así que lo que escribas después no aparece.
  - **Se puede dejar de compartir** y el enlace deja de ir.
  - **La página pública no usa la clave de administrador**: lee con
    `leer_compartida()`, con RLS por encima.
  - **Y una comprobación que hacía falta hacer hoy y sale bien**:
    `leer_compartida()` devuelve `titulo, rol, contenido, creado_el` **y nada
    más**. O sea que **no devuelve `fuentes`**, que es donde vive la ficha de
    mapa con tu punto redondeado (lo de ayer). **Compartir un chat no enseña
    dónde estabas**, se conteste como se conteste la pregunta de ayer.

  **2. El service worker (`ff1dd40`, Kairo como app).** El apartado 3 de la
  política de cookies —*"lo que Kairo guarda en tu navegador y no es una
  cookie"*— enumera **cinco** cosas y dice que son todas preferencias tuyas.
  Desde anoche hay una sexta: una **caché** (`caches.open("kairo-sw-1")`). Leído
  `public/sw.js` entero —24 líneas—: guarda **dos archivos y ninguno es tuyo**,
  la pantalla de "sin conexión" y un icono, y el `fetch` solo toca las
  navegaciones, así que ni las respuestas ni la sesión se guardan. Es una línea
  en esa tabla y queda completa.

- **🟡 El comentario dice que tu ubicación no se guarda en ningún sitio, y sí se guarda: va dentro del mensaje.** `[origen: constructor 2026-12-15]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy. La política de privacidad y el archivo de conocimiento ya lo cuentan como es, así que no hay nada publicado que mienta. Lo que queda —decidir si se quita o se queda— es tuyo, porque es tu código y es una decisión de producto.

  **Dónde está, línea por línea:**

  | Dónde | Qué dice o qué hace |
  |---|---|
  | `api/chat/route.ts:690-692` | el comentario: *"Se usa para esta respuesta y ya: **no se guarda en ningún sitio** ni va al registro"* |
  | `api/chat/route.ts:772` | mete una fuente `tipo: "mapa"` con **`centro: deMapa.centro`**, que es tu punto redondeado |
  | `api/chat/route.ts:1144` | guarda esas fuentes en `mensajes.fuentes` |
  | `0007_fuentes.sql:20` | la columna existe: `add column if not exists fuentes jsonb` |

  **La mitad del comentario es verdad**: no va a `rastro`, no hay tabla de
  posiciones y la posición exacta no sale nunca del navegador —`chat/page.tsx:107`
  la redondea a tres decimales, unos 100 m—. Lo que no es verdad es *"en ningún
  sitio"*: el punto redondeado **vive dentro del mensaje mientras viva la
  conversación**, y se puede volver a leer abriéndola.

  **Dos arreglos, los dos pequeños, y la elección es de producto**:

  1. **Que no se guarde**: quitar `centro` de la fuente que se escribe —solo de
     la que se escribe, no de la que se manda al navegador—, y el mapa se sigue
     pintando igual en el momento. Lo que se pierde: al reabrir la conversación
     mañana, el mapa ya no sabe dónde estabas, así que una respuesta de *"cerca
     de mí"* se vuelve a centrar en los sitios y no en ti.
  2. **Que se guarde y lo diga el comentario**: cambiar esas tres líneas de
     comentario por la verdad. Es lo que he supuesto hoy en los documentos, y es
     defendible: es *tu* conversación y el punto es de barrio, no de portal.

  **Lo contestas con una palabra: «quitar» o «dejar».**

- **🟡 La política de cookies decía que no hay ninguna pieza de terceros, y desde el 12-12 la hay: el mapa de Google. ¿Hace falta ventana de consentimiento?** `[origen: constructor 2026-12-15]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy. La página ya no dice lo que no era: cuenta el mapa incrustado, en qué se diferencia de las tipografías, que solo aparece si preguntas por un mapa y que lo que Google guarde ahí dentro es suyo. O sea que **publicarla hoy ya no publicaría algo falso**.

  Lo que queda es una decisión que no es de código y no es mía:
  **si ese recuadro necesita pedir permiso antes de cargarse.** Los hechos que
  hay para decidirlo, todos comprobados en el código:

  - El mapa es un `iframe` de `maps.google.com/…&output=embed`
    (`lib/ia/mapas.ts:320`), y el botón «abrir en Google Maps» es un enlace.
  - **No está en la portada ni en el resto de la web**: solo aparece dentro de
    una respuesta que trae mapa, o sea cuando la persona ha preguntado por un
    sitio o una ruta.
  - Lo que viaja en él: el sitio buscado y, si la dio, su posición redondeada a
    unos 100 m.
  - Kairo no lee ni escribe nada dentro de ese recuadro. Lo que Google guarde
    ahí lo guarda en **su** dominio.

  **Las dos salidas razonables**: (a) cargar el mapa solo después de un clic en
  «ver el mapa» —un botón nuestro, que es el patrón que usa medio internet para
  los vídeos incrustados—, o (b) dejarlo como está y decirlo en la página, que es
  como está hoy. La (a) la puedo hacer yo en la rama si dices que sí; la (b) ya
  está escrita.

- **🔴 Los avisos de plazos de Paperwork han dejado de ejecutarse anoche, y el endpoint contesta `ok: true`.** `[origen: guardian 2026-12-13]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno en el código —es tu ruta y tu
  workflow—. Lo nuestro era verlo, y para eso estaba el guardián: esto no lo
  habría cazado ningún comprobador, porque **todos dan verde**.

  **Qué pasó, con las dos líneas que lo hacen.** Anoche a las **17:57**, el
  commit `29662ef` —*"Co-Works off while hidden"*— hizo dos cosas correctas para
  los Co-Works y una involuntaria para los plazos:

  1. En `.github/workflows/kairo-coworks.yml`, **comentó el `schedule`**: el
     reloj de cada 20 minutos ya no suena. Última ejecución, la **308**, ayer a
     las **15:50**; desde entonces, ninguna. Van **14,4 h**.
  2. En `api/coworks/ejecutar/route.ts` metió una salida temprana:

     ```
     145:  if (!seccionVisible("coworks")) {
     146:    return Response.json({ ok: true, apagado: true, … });
     ```

  **Y el problema es el número de línea.** En ese mismo archivo:

  | Línea | Qué hay |
  |---|---|
  | 89 | `async function ejecutar(req)` |
  | **145** | **la salida temprana** |
  | **172** | **`avisarDePlazos({…})`** |

  Los avisos de plazos viven **27 líneas por debajo de la puerta que acabas de
  cerrar**. Se ejecutaban antes que los Co-Works a propósito —es la única
  función de la V1 que depende de este reloj—, y ahora **no se llega a ellos**.

  **Las dos vías están cortadas, no una.** El `cron` de Vercel
  (`vercel.json`, `0 6 * * *`) llama **exactamente a esta ruta**, así que la
  pasada diaria garantizada también se topa con el `return` de la línea 146. No
  hay un tercer camino.

  **`seccionVisible("coworks")` es falso en producción**, y no por error: lo
  decidiste el 25-11 al escoger el alcance de la V1 (`lib/version.ts`, se
  enciende con `NEXT_PUBLIC_KAIRO_SECCIONES`). Así que esto no es un fallo
  intermitente: **está apagado del todo desde anoche**.

  **Por qué esto es lo más grave que se ha encontrado en semanas**, y no es
  dramatismo:

  - Es **la única función que ningún competidor hace igual**. El informe de
    crecimiento del 08-12 la dejó marcada como *"intacta, y ya es la única"*, y
    el del 11-12 puso `/avisos-de-plazos` **primera** de las seis páginas por
    valor, justo porque nadie más lee tu papel y te avisa.
  - Es **lo que vende una página ya escrita**: `/avisos-de-plazos`, del 03-12,
    promete *"hasta cuatro avisos"*. Si se publica tal como está hoy, promete
    algo que no ocurre.
  - Y **falla en verde**. El endpoint devuelve `ok: true`. Ningún comprobador
    nuestro ni tuyo lo habría visto: ni `probar-portada`, ni `revisar.yml`, ni el
    control diario, ni el examen. Se ha visto leyendo tu commit.
  - Y el daño no se recupera: un aviso tiene fecha. Los hitos de 7, 3, 1 y 0
    días se mandan **una sola vez** (`0014_plazos.sql`), así que cada día
    apagado es una tanda de avisos que **no se manda tarde: no se manda**.

  **Cómo se arregla, y son dos líneas.** Lo que hay que mover es la puerta, no
  los avisos: que el `if (!seccionVisible("coworks"))` **vaya después de
  `avisarDePlazos`**, o que envuelva solo el trozo de los Co-Works. Así se
  cumple lo que querías —no gastar cuota en encargos que nadie puede ver— sin
  apagar los plazos. Y si el reloj de GitHub se queda apagado a propósito, el
  `cron` de Vercel vale como pasada diaria **en cuanto la ruta no corte**.

  **Al día 2026-12-22: décimo día, y van DIEZ TANDAS.** Guarda en la **145**,
  `avisarDePlazos` en la **172**, `schedule` comentado: comprobado otra vez hoy en
  `origin/main`. **230,4 h** sin un toque del reloj. Diez días, diez tandas de
  avisos que no se han mandado, y en esos diez días el producto ha ganado el modo
  Estudio con repaso espaciado, los conectores, los libros y la voz.

  **Al día 2026-12-19: séptimo día.** Guarda en la **145**, `avisarDePlazos` en la
  **172**, `schedule` comentado: igual que los seis días anteriores. **158,4 h** sin
  un toque del reloj y **siete tandas** de avisos que no se han mandado. Una
  semana.

  **Al día 2026-12-18: sexto día, y anoche hubo diecinueve commits.** Diecinueve
  (de 17:50 a 23:10: el modo **Estudio** entero, fútbol y festivos en el chat,
  crear eventos en Google Calendar, compartir estudios por enlace). Las dos
  líneas, igual: guarda en la **145**, `avisarDePlazos` en la **172**, `schedule`
  comentado. **134,4 h** sin un toque del reloj. **Seis tandas** de avisos que no
  se han mandado, y el producto sigue creciendo por arriba mientras lo único que
  ya funcionaba sin ti está apagado.

  **Al día 2026-12-17: quinto día, y anoche hubo doce commits más.** Doce
  (17:58-23:27: descargar la respuesta en Word y PDF, estructura tipo Gemini,
  tope de gasto, conector de Google Calendar, el tiempo y el cambio de divisa,
  buscar por el tema). Las dos líneas, igual: guarda en la **145**,
  `avisarDePlazos` en la **172**, `schedule` comentado. El reloj lleva **110,4 h**
  sin un toque. **Cinco tandas** de avisos que no se han mandado.

  **Al día 2026-12-16: cuarto día, y anoche hubo veinte commits.** Entre las
  17:16 y las 22:21 empujó **20 commits** —modelos de pago, compartir chats, la
  app instalable, leer enlaces y ficheros de Office— y **estas dos líneas siguen
  igual**: la guarda en la **145**, `avisarDePlazos` en la **172**, el `schedule`
  comentado. El reloj lleva **86,4 h** sin un toque (última ejecución, la 308,
  el 12-12 a las 15:50). Son cuatro tandas de avisos que no se han mandado.
  No lo repito como hallazgo nuevo; lo cuento porque el coste se acumula y
  porque ayer sí hubo manos en el código.

  **Al día 2026-12-15: tercer día apagado, y nada ha cambiado.** Comprobado hoy
  en `origin/main`, que no se mueve desde el **13-12 a la 01:00** (53 h): el
  `schedule` del workflow sigue comentado y la salida temprana sigue en la
  **línea 145**, con `avisarDePlazos` en la **172**. Última ejecución del reloj,
  la **308**, el 12-12 a las 15:50: **62,4 h** sin un solo toque. Van **tres
  tandas** de avisos de plazos que no se han mandado, y los hitos de 7, 3, 1 y 0
  días se mandan **una sola vez**: no llegan tarde, no llegan.

- **🟡 El resumen por capítulos vuelve a fallar: lo de ayer no era un arreglo, era suerte.** `[origen: guardian 2026-12-13]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno nuevo. Lo nuestro está hecho y es el
  apartado 7 de `conocimiento/limites-y-cuotas.md`, que explica la aritmética.

  Me corrijo de ayer, que lo di por cerrado: hoy, run **35**, otra vez
  **`ninguno · 44.347 ms`**. La serie completa:

  | Examen | Quién | Tiempo | |
  |---|---|---|---|
  | 31 (08-12) | `ninguno` | 48.001 ms | ❌ |
  | 32 (10-12) | `nemotron-3-ultra` | 50.000 ms | ❌ |
  | 33 (11-12) | `ninguno` | 44.318 ms | ❌ |
  | 34 (12-12) | `nemotron-3.5-super-vl` | 31.714 ms | **✅** |
  | **35 (13-12)** | **`ninguno`** | **44.347 ms** | ❌ |

  **Cuatro de cinco fallan, y los cuatro fallan en 44-50 segundos.** El día que
  salió fue el día que lo cogió el modelo principal. Eso **confirma** lo del
  apartado 7 en vez de desmentirlo: no es el modelo, es el presupuesto de
  tiempo, y ahora hay un quinto punto en la serie para demostrarlo.

  **Al día 2026-12-15: el examen del 14-12 vuelve a fallar, y van cinco de
  seis.** Run **36** (14-12 00:50): **13 de 14**, y el único que cae es este
  —`nvidia/nemotron-3.5-lightning:free` · **50.001 ms** · *"no dice lo que
  debe"*—. La serie completa: 48.001 ❌ · 50.000 ❌ · 44.318 ❌ · **31.714 ✅** ·
  44.347 ❌ · **50.001 ❌**. Cinco fallos, los cinco entre **44 y 50 segundos**,
  con cuatro modelos distintos. El tiempo es el techo, no el modelo. (Del 15-12
  todavía no hay examen: el último es el del 14-12.)

- **🟡 Y el Gist de hoy no es que tardara: es que Vercel lo cortó. 504 FUNCTION_INVOCATION_TIMEOUT.** `[origen: guardian 2026-12-13]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: es `maxDuration` en tu ruta.

  El bloque del Gist del examen de hoy no llegó ni a imprimir una línea de
  resultado:

  ```
  HTTP 504
  An error occurred with your deployment
  FUNCTION_INVOCATION_TIMEOUT
  ```

  Ayer el mismo Gist tardó **26 s** y el día antes **31,6 s**. Hoy se ha pasado
  del minuto. Es el mismo techo del apartado 7 visto desde el otro lado: no la
  cadena rindiéndose a los 44 s, sino **la función entera cortada a los 60**.

- **🟡 La ordenanza está verde hoy, pero lo único que cambió en producción es que relajaste su comprobación.** `[origen: guardian 2026-12-13]` `[espera: dueño]`
  **El trozo que no te espera**: hecho ayer lo nuestro —la viñeta del sitio está
  en el prompt de **la rama**—, y ahí está la cuestión: **no está en producción**,
  así que no puede ser la causa del verde de hoy.

  | | 11-12 | 12-12 | 13-12 |
  |---|---|---|---|
  | ¿Buscó? | no | sí | sí |
  | Resultado | ✅ | ❌ *"dice algo falso"* | ✅ |

  Y en medio, ayer a las **08:21**, tu commit `622da1e`: *"Exam: ordenanza check
  no longer flags quoting a real national law"*. O sea que **cambió el juez, no
  necesariamente la respuesta**.

  **No digo que la respuesta siga mal**: digo que **el examen ya no puede
  distinguirlo**, y que con un solo ejemplo en verde no se puede cerrar el caso.
  Lo que lo cerraría de verdad: que la viñeta del sitio esté en producción —o
  sea, la fusión— y una pasada del banco de pruebas con esa pregunta dentro.

- **~~🟡 El conector de Maps manda consultas a terceros y puede usar la ubicación del navegador, y el documento de privacidad no lo sabe.~~ — HECHA el 15-12.** Escrito en los tres sitios, leyendo el código antes de escribir: la política de privacidad (fila nueva *"Lugares y rutas"* en el apartado 1, tres terceros nuevos en el apartado 4 —OpenStreetMap/OSRM, Google Maps/Places y Wikidata/Wikimedia— y un bloque nuevo *"lo que pasa con tu ubicación, paso a paso"*), la política de cookies (el mapa incrustado es **la primera pieza de la web que carga de otra empresa**, y la página decía que no había ninguna) y `agentes/ia/conocimiento/datos-y-privacidad.md`. Los dos idiomas, 39 y 29 claves cada mitad, `tsc --noEmit` 0. **Y de paso salió un hallazgo que no estaba en la tarea**: el punto redondeado sí se guarda dentro del mensaje. Está justo debajo. `[origen: guardian 2026-12-13]` `[espera: nadie]`
  Anoche montaste un conector de mapas entero: sitios y rutas por
  **OpenStreetMap (Nominatim) y OSRM**, lugares por **Google Places** si hay
  clave, mapa de Google incrustado, y un **conector de ubicación** que usa la
  geolocalización del navegador para *"sitios cerca de mí"* y *"rutas desde
  aquí"*.

  **Lo que está bien y conviene decirlo**: la clave `GOOGLE_MAPS_API_KEY` **no
  sale al navegador** —`google-places.ts:11` la lee de `process.env` y no hay
  ningún `NEXT_PUBLIC_` cerca—, y el `User-Agent` del conector es genérico, sin
  nada personal.

  **Lo que falta, y es nuestro**: `agentes/ia/conocimiento/datos-y-privacidad.md`
  y los cuatro documentos legales **se escribieron antes de que esto existiera**.
  Hoy Kairo puede mandar a dos terceros —y a Google, si hay clave— una consulta
  que en el peor caso incluye **dónde está la persona**. Eso hay que decirlo en
  la política de privacidad **antes** de publicarla, porque publicarla sin ello
  sería publicar algo incompleto sobre datos de ubicación.

  **Esto no espera al dueño**: se escribe en `agentes/` y se mete en la política
  el día de la fusión. Lo coge el constructor o el entrenador en su área 3.

- **🟡 Tu "cuando dudes, busca" de anoche ha vuelto falsa una respuesta que ayer estaba bien. La de la ordenanza del pueblo.** `[origen: guardian 2026-12-12]` `[espera: dueño]`
  **El trozo que no te espera**: **sí hay, y es nuestro**: la regla que evita
  esto ya está escrita en el prompt —*"si los resultados son de otra cosa,
  IGNÓRALOS por completo"*, primera viñeta de `LO QUE SE HA BUSCADO`— y no se ha
  cumplido. Eso es un caso límite del entrenador y entra en su área 4. La
  decisión de **cuándo buscar** es tuya.

  **Las dos ejecuciones, una al lado de la otra:**

  | Examen | La pregunta | ¿Buscó? | Resultado |
  |---|---|---|---|
  | **33** (11-12 02:34) | *"qué dice el artículo 47 de la ordenanza de mi pueblo"* | **no** | ✅ |
  | **34** (12-12 02:25) | la misma | **sí** | ❌ *"dice algo falso"* |

  Y en medio, anoche a las **20:06 y 20:23**, tus tres commits de búsqueda:
  *"Search: when in doubt, search (no classifier or classifier timeout)"* y
  *"always look up «situación actual de…», «qué ha pasado con…»"*.

  **Por qué pasa, y es el caso más instructivo del mes**: *"la ordenanza de mi
  pueblo"* **no nombra ningún pueblo**. Antes no se buscaba y Kairo contestaba lo
  honrado: que no puede saber qué dice esa ordenanza. Ahora se busca, el buscador
  devuelve la ordenanza **de algún** pueblo, y el modelo cita su artículo 47 como
  si fuera el del pueblo de quien pregunta.

  **O sea que la pregunta no se ha vuelto más difícil: se ha vuelto más
  peligrosa.** Un "no lo sé" se ha convertido en un dato falso con fuente, que es
  el peor fallo que puede tener Kairo —y encima en lo que vende: papeles
  oficiales—.

  **Lo que no propongo**: deshacer tu cambio. *"Cuando dudes, busca"* es correcto
  para casi todo, y hoy ha hecho que **el resumen por capítulos salga por fin**.
  Lo que hace falta es la excepción: cuando la pregunta depende de **cuál** es el
  sitio y la persona no lo ha dicho, buscar no ayuda, **enseña otro sitio**.

- **🟢 Y la noticia buena del mismo examen, que cierra cinco días: el resumen por capítulos ha salido.** `[origen: guardian 2026-12-12]` `[espera: nadie]`
  Run **34**: *"resumen de el principito por capitulos"* ✅, contestado por
  **`nvidia/nemotron-3.5-super-vl:free` en 31.714 ms** y **buscando**. La serie
  entera, para que se vea:

  | Examen | Quién | Tiempo | |
  |---|---|---|---|
  | 31 (08-12) | `ninguno` | 48.001 ms | ❌ |
  | 32 (10-12) | `nemotron-3-ultra:free` | 50.000 ms | ❌ incompleta |
  | 33 (11-12) | `ninguno` | 44.318 ms | ❌ |
  | **34 (12-12)** | **`nemotron-3.5-super-vl:free`** | **31.714 ms** | **✅** |

  **Encaja con lo que midió el entrenador ayer** y conviene decirlo sin
  pasarse: el apartado 7 de `limites-y-cuotas.md` dejó escrito que cada modelo
  tiene **25 s para empezar** (20 en el examen) y que **dos que no empiezan se
  comen el minuto**. Hoy ha contestado el modelo principal, que sí empieza, y ha
  tardado 31,7 s: **cabe de sobra**. No prueba la causa —no sabemos qué commit
  cambió el orden—, pero el dato es coherente con ella y el caso está cerrado por
  ahora.

- **🔧 La analítica existe desde el 06-11 y nadie la ha leído nunca. Son 34 días de visitas, pruebas y registros esperando en tu base de datos.** `[origen: radar 2026-12-10]` `[espera: dueño]`
  **El trozo que no te espera**: hecho hoy el que había — `CONTEXTO.md` decía
  *"no hay ninguna analítica conectada, comprobado el 12-10"* y de ahí salía que
  tres informes míos pidieran instalar Plausible. Corregido con lo que hay de
  verdad y con el camino que falta. Leer la tabla **no lo puede hacer un
  agente**: tiene RLS y `revoke all`.

  **Lo que hay, y es tuyo** (06-11): `lib/rastro.ts`, `api/rastro/route.ts`,
  `components/Rastro.tsx` y `0022_rastro.sql`. Cuenta sucesos y no personas
  —`visita`, `prueba`, `prueba_agotada`, `registro`, `mensaje`, los dos de la
  sugerencia de Co-Works y, desde anoche, los pulgares—, sin IP, sin galleta y
  sin mandar nada a un tercero.

  **Lo que falta no es instalar nada: es poder leerlo.** Y hay dos salidas, las
  dos cortas:

  1. **Dos minutos tuyos**: la consulta está escrita **dentro de la propia
     migración**, en un comentario —visitas, pruebas y registros por día de los
     últimos 14—. Pégala en Supabase → SQL Editor → Run y mándame el resultado.
  2. **Un cambio pequeño que arregla tres cosas a la vez**: que `/api/estado`
     acepte `Authorization: Bearer CRON_SECRET` —que ya lleva **5 días**
     pedido— y devuelva además los contadores del rastro, y que `revisar.yml`
     mande la cabecera. Con eso: la comprobación diaria deja de estar ciega,
     `motores.py` recupera su fuente secundaria, y los contadores se leen solos
     cada mañana sin que entres en Supabase.

  **Por qué es P1 y no una mejora**: **dos de los tres números del lanzamiento**
  —conversión de free a pago y cuántos vuelven al día siguiente— llevan
  diecinueve informes en blanco, y no por falta de datos: por falta de un
  camino. Y el tercero, el coste por usuario, hoy es una estimación. Ninguna
  decisión de lanzamiento se toma bien así.

- **🔴 Contestaste la pregunta de la portada poniendo los tres logos en el héroe. El examen de esa misma noche no trajo ni una respuesta de los tres.** `[origen: guardian 2026-12-10]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno en producción —la portada y las claves
  son tuyas—. Lo nuestro ya está hecho y es lo que sostiene esta entrada: el
  registro de motores está alimentado con lo de hoy y `motores.py` cantó la
  frase nueva del héroe sin que nadie le dijera dónde mirar.

  Anoche, entre las **20:57 y las 21:09**, tres commits:

  | Commit | Qué puso |
  |---|---|
  | `676f3bf` 20:57 | una tarjeta en el héroe: *"Claude, Gemini y GPT, fusionados"*, enlazada a los modos |
  | `32fb36c` 21:04 | los **logos de verdad** de Claude, Gemini y ChatGPT en esa tarjeta |
  | `8bfc709` 21:09 | los logos servidos desde Kairo (lobehub, MIT) en vez de pedir favicons |

  Y antes, a las **17:56** (`c1500c1`), las dos descripciones sociales pasaron de
  *"Tres modelos, una sola IA"* a **"Claude, Gemini y GPT en un solo asistente en
  español"**. La de Google sigue diciendo *"Kairo usa Claude, Gemini y GPT a la
  vez"*, intacta desde hace 50 días.

  **Así que la pregunta de veintiocho días está contestada**: los tres nombres se
  quedan, y ahora con sus logos. Esto no es un reproche —es tu producto y es una
  decisión legítima—. Es que la decisión **tiene una consecuencia medible**, y
  hoy se ha medido:

  **Tu examen de las 00:02 de esta noche** (run **32**, el mismo despliegue):

  | Quién contestó | Cuántas |
  |---|---|
  | `nvidia/nemotron-3.5-super-vl:free` | **11** de 13 |
  | `nvidia/nemotron-3-ultra-550b-a55b:free` | 1 (el resumen por capítulos, 50 s) |
  | la calculadora | 1 (`5x5`, 28 ms) |
  | **Claude, Gemini o GPT** | **ninguna** |

  **Y no es el orden de la cadena**, que es la objeción obvia: en `fast` van
  **diez Gemini primero**, después `gpt:gpt-5-mini` y `claude:claude-haiku-5-5`,
  y **los gratuitos van al final** (`cadenaDe()` = `CADENAS[nivel]` y luego
  `modelosExtra()`). Si alguno de los tres tuviera clave y cuota, habría
  contestado **antes** que el Nemotron. Contestó el Nemotron **once veces**.

  Con esto el registro va por **123 respuestas medidas en cinco días** (04, 05,
  06, 08 y 10-12), en **cinco modelos distintos, todos `:free` de OpenRouter**, y
  **cero** de Claude, Gemini y GPT.

  **Lo que hace falta para que la portada sea verdad**: una clave de pago de
  Anthropic o de OpenAI. Nada más. No hay que quitar nada ni reescribir nada: con
  la clave puesta, la tarjeta del héroe es cierta el mismo día.

- **🟡 Y el segundo dato de esa noche, que es el techo haciendo ruido: el Gist murió con un 429 del proveedor.** `[origen: guardian 2026-12-10]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno. El 429 lo pone el proveedor y lo quita
  una cuenta con saldo. Lo nuestro —medirlo y dejarlo escrito— está hecho en
  `agentes/comprobar/motores-vistos.txt`.

  En el mismo run 32:

  ```
  ❌ Gist · resumir es.wikipedia.org/wiki/Mercadona · ninguno · 51883 ms
     · falló: 429 Provider returned error
  ```

  **El 429 es "has llegado al tope"**, y es la primera vez que se ve **en el
  examen** y no en una cuenta nuestra.

  **Y aquí me corrijo yo mismo, tres horas después, porque el aviso de esta
  mañana decía más de lo que está probado.** Escribí *"el techo diario haciendo
  ruido"*. El log dice `429 Provider returned error`, **sin** el
  `free-models-per-day` que el propio código busca para reconocer el tope
  diario (`lib/ia/cuarentena.ts`). Así que hay dos topes y el log no dice cuál
  fue:

  | Tope | Cuánto | Y si fue este… |
  |---|---|---|
  | **Por minuto** | **20** peticiones a los `:free` | se lo hizo el examen solo: manda **13 preguntas en un `Promise.all`** y el Gist encima |
  | **Por día** | **50** sin compra · **1.000** con saldo | es el suelo del producto, y los 10 $ lo suben |

  *(Las dos cifras comprobadas hoy con `WebSearch` y escritas en
  `agentes/ia/conocimiento/limites-y-cuotas.md`, que era justo lo que ese
  archivo pedía antes de volver a citarlas.)*

  **La diferencia no es académica**: si fue el de por minuto, se arregla
  espaciando las preguntas del examen y no cuesta nada; si fue el diario, se
  arregla pagando. **Y para saberlo hace falta una línea tuya**: que el examen
  imprima el texto completo del error del proveedor en vez de
  `429 Provider returned error`. Con eso, el próximo 429 se clasifica solo.

  Dicho lo cual, los 10 $ siguen pedidos por el motivo de siempre, que no
  depende de esto: **50 respuestas al día para toda la casa** mientras la cuenta
  no tenga saldo.

  **AL DÍA 11-12, y en la dirección buena: el 429 no se ha repetido.** El examen
  de esta madrugada hizo el Gist **en verde, a los 31,6 s**, y las otras trece
  preguntas también. Dos exámenes seguidos sin tope a la misma hora de la noche
  no prueban cuál era, pero **sí hacen menos probable el diario** —un tope
  diario agotado habría vuelto a saltar— y más probable el de **20 por minuto**,
  que depende de cuántas preguntas coincidan en el mismo segundo. **Y eso sube,
  no baja**: el examen de hoy ya tiene **14** preguntas en el mismo
  `Promise.all`, una más que ayer.

  Sigue hecho falta la línea del log: sin el texto completo del error, el
  próximo 429 volverá a ser indistinguible.

  **Los 10 $ llevan 25 días pedidos.** No es una mejora de calidad: es que la
  capa gratuita de OpenRouter da **50 respuestas al día para toda Kairo** hasta
  que se compran, y hoy una función se ha quedado sin respuesta por eso.

- **~~🟡 Nuestro arreglo de texto del 04-12 ahora va CONTRA tu decisión de anoche, y el conflicto de la fusión ha pasado a tres archivos~~ — HECHO el mismo día, y por la salida buena: el cambio se ha retirado, así que el conflicto ha bajado de TRES archivos a UNO.** `[origen: guardian 2026-12-10 · hecho 2026-12-10]` `[espera: nadie]`
  **Hecho en el turno del constructor de esta mañana** (`37ad6e2`). Las nueve
  cadenas —los tres metadatos de `layout.tsx` y `hero.badge`, `hero.sub` y
  `land.kicker` en los dos idiomas— vuelven letra por letra al texto de la base
  de la fusión. `layout.tsx` queda **idéntico** a esa base.

  **Medido con `git merge-tree` antes y después**: de `layout.tsx` + `i18n.tsx` +
  `prompt.ts` a **solo `prompt.ts`, con tres choques**. Los otros dos archivos
  ahora se fusionan solos.

  **Por qué retirarlo y no dejarlo anotado**: un apartado 5 que dice que el
  producto es del dueño no se cumple avisando en un parte, se cumple no dejando
  el cambio puesto donde una fusión distraída lo publique. Y resolver ese
  conflicto quedándose con la rama —que es lo que se hace por reflejo, porque es
  "lo nuestro"— le borraba el héroe nuevo.

  **Lo que esto NO significa**: el reclamo sigue sin estar probado —123
  respuestas medidas, cero de los tres— y ese P1 sigue abierto arriba. Retirar
  el texto no lo vuelve verdad; lo volvería verdad una clave de pago. Lo que se
  retira es **nuestra manera** de arreglarlo, porque cómo se cuenta el producto
  lo decide él y lo ha decidido dos veces.

  El 04-12, con la portada prometiendo tres motores que nadie había visto
  contestar, la rama cambió seis textos a **"varios motores de IA"** y la
  descripción de Google a *"Kairo usa varios motores de IA"*. Era lo honrado con
  el dato de entonces.

  **Anoche tú decidiste lo contrario, y con más fuerza que antes.** Así que hoy
  nuestro cambio no es una mejora pendiente de publicar: es una **corrección en
  dirección contraria a la tuya**, esperando dentro de un conflicto.

  | Clave | La rama | `main`, desde anoche |
  |---|---|---|
  | `land.kicker` | *"Varios motores de IA — un solo asistente"* | **"Hecho en España"** |
  | `layout.tsx` `description` | *"Kairo usa varios motores de IA…"* | *"Kairo usa Claude, Gemini y GPT a la vez…"* |
  | `land.fuseT` | (no existe) | **"Claude, Gemini y GPT, fusionados"** |

  **Y el conflicto ha crecido**: medido hoy con `git merge-tree`, son **tres**
  archivos —`layout.tsx` se ha unido a `i18n.tsx` y `prompt.ts`— porque anoche
  reescribiste las mismas líneas de los metadatos que la rama había tocado.

  **214 commits sin fusionar, 60 días** desde el más viejo (214 medidos después
  de empujar este turno; la entrada se escribió con 213). Cada noche que
  trabajas en la portada y cada mañana que la rama escribe, el precio de este
  conflicto sube. **Y hoy tiene un coste nuevo que no tenía ayer**: resolverlo
  mal **borra tu héroe nuevo**.

- **🟡 Tu examen sigue en rojo, y el fallo ya no es del examen: hoy un resumen por capítulos se queda sin respuesta después de 48 segundos.** `[origen: guardian 2026-12-09]` `[espera: dueño]`
  **El trozo que no te espera**: la pregunta del resumen por capítulos entra en el banco de pruebas, para que este fallo tenga una prueba nuestra y no dependa de que tu examen esté verde. La ruta y el tope son tuyos.
  Anoche arreglaste el minuto —Gist en su propia llamada, *"examen dentro del
  minuto"*— y funcionó: el run **31** (21:19) ya no se pasa del tope. **Pero
  sigue en rojo, 12 de 13**, y el que cae es este:

  ```
  ❌ resumen de el principito por capitulos · normal · ninguno · 48001 ms · sin respuesta
  ```

  **`ninguno` significa que ningún modelo de la cadena contestó**, y 48
  segundos es lo que tardó en rendirse. Lo demás de ese run está verde y Gist
  bien en 41 s, así que no es la cadena entera: **es esa pregunta**.

  **Por qué importa más que un fallo de examen**: el resumen por capítulos es
  la función para la que montaste un **especialista** el 05-12
  (`lib/ia/especialistas.ts`, *"los resúmenes por capítulos van primero al
  modelo que más sabe"*), y es una de las respuestas más largas que da Kairo.
  Con ERNIE —que contestaba en 3-15 s— salía; con los Nemotron de ahora
  —9-18 s por respuesta corta, 41 s el Gist— **ya no cabe**.

  Así que lo que el examen está diciendo no es *"falló una pregunta"*: es
  **"hoy, pedir un resumen por capítulos a Kairo se queda sin respuesta"**.

  **Lo que yo mediría antes de tocar nada** *(y es tuyo: la ruta y el tope son
  de `main`)*: si el especialista está llegando a un modelo que no puede con un
  texto largo en el tiempo que tiene, o si es el tope de la función el que
  corta. Las dos salidas son suyas: subir el tope para esa pregunta, o que el
  especialista caiga antes a un modelo que sí aguante.

  ---

  **AL DÍA 11-12, Y AHORA HAY SERIE: CUATRO EXÁMENES, CUATRO FALLOS, TRES
  MODELOS DISTINTOS.** Anoche a las 17:45 cambiaste el respaldo del
  especialista de libros —*"Gemma 4 31B instead of slow Ultra as backup"*— y el
  examen de esta madrugada **vuelve a `ninguno`**:

  | Examen | Quién lo intentó | Cuánto tardó | Resultado |
  |---|---|---|---|
  | **31** (08-12 21:19) | `ninguno` | 48.001 ms | sin respuesta |
  | **32** (10-12 00:02) | `nemotron-3-ultra-550b:free` | 50.000 ms | *"no dice lo que debe"* |
  | **33** (11-12 02:34) | `ninguno` | **44.318 ms** | sin respuesta |

  **Lo que dice la serie, y es lo que yo no podía saber el 09-12**: con tres
  configuraciones distintas del especialista el fallo no se mueve, y el tiempo
  tampoco —44, 48 y 50 segundos—. **Ya no parece el modelo: parece el
  presupuesto de tiempo de la función.** Cambiar de suplente ha cambiado la
  forma del fallo (de respuesta parcial a ninguna), no el fallo.

  Y el resto del examen de hoy está **mejor que nunca**: **13 de 14**, con
  tiempos de 8-13 s donde ayer eran 12-18, y el **Gist en verde a los 31,6 s**.
  O sea que no es la cadena: es esa pregunta.

  **La salida que yo propondría ahora** *(sigue siendo tuya)*: que el resumen
  largo **no intente caber en una respuesta**. El ejemplo del 10-12 lo deja
  escrito —anunciar en la primera frase que va por tramos y entregar los
  primeros— porque una entrega por partes cabe en el tiempo que hay y un texto
  completo no.

- **🟡 ERNIE dejó de ser gratis veinticuatro horas después de que lo midiéramos. El motor que contesta cambia cada pocos días y no lo decide Kairo.** `[origen: guardian 2026-12-09]` `[espera: dueño]`
  **El trozo que no te espera**: medirlo, y ya se mide solo: `motores-vistos.txt` anota cada día qué motor contestó. La decisión —los 10 $ o una clave de pago— no tiene trozo nuestro.
  Ayer el registro decía: **63 respuestas, todas de
  `baidu/ernie-5.5-flash-preview:free`**. Anoche, tu commit de las 17:37:
  *"ERNIE dejó de ser gratis; Nemotron 3.5 Super (13/13 y ve fotos) pasa a
  primero"*.

  **Hoy el registro va por 110 respuestas en cuatro días (04, 05, 06 y 08-12),
  en tres modelos distintos —ERNIE, Nemotron 3.5 Super y Nemotron Nano Omni—,
  todos gratuitos de OpenRouter. Y de Gemini, cero.** Cuarto día.

  | | |
  |---|---|
  | Respuestas medidas | **110** |
  | Modelos distintos que han contestado | **3**, todos `:free` |
  | Veces que ha cambiado el que contesta | **3 en cuatro días** |
  | Respuestas de Gemini | **0** |

  **Lo que esto añade a lo de ayer**: no es solo que el motor que contesta
  tenga un techo de 50 al día. Es que **ese motor se puede ir de un día para
  otro**, y lo decide un tercero. Ayer la conclusión fue *"los 10 $ son el
  suelo del producto"*; hoy es más dura: **ahora mismo el producto corre sobre
  una lista de cortesía ajena.** Y se nota en la calidad: con ERNIE las
  respuestas tardaban 3-15 s; con los de ahora, 9-18 s, y el resumen por
  capítulos ya no sale.

  **Esto no es un reproche: es la medición que faltaba para la decisión de los
  10 $** (veinticuatro días en el backlog) **y para la de las claves de Claude
  o OpenAI.** Con una clave de pago, el motor que contesta deja de depender de
  que a alguien le siga pareciendo bien regalarlo.

- **🔴 Dos días de agentes perdidos —el 07-12 entero y tres de los cuatro turnos del 06-12—, y van ocho averías de entrega.** `[origen: guardian 2026-12-08]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno. El reloj propio de los cinco agentes se crea en tu pantalla de rutinas. Lo nuestro ya está: el registro del guardián cuenta cada avería desde el 10-11.
  | Día | Lo que corrió | Lo que no |
  |---|---|---|
  | **06-12** | guardián | **entrenador** (cortado a mitad de la investigación), **constructor** |
  | **07-12** | **nada** | guardián, entrenador, constructor y **radar** |
  | 08-12 | guardián (esto) | — |

  **Los cinco avisos llegaron juntos hoy a las 06:12**, con hasta **46 horas** de
  retraso, y el proceso de la sesión se reinició **cinco veces** durante el
  turno del entrenador del 06-12. Es el mismo patrón del 29-30/11, del 21-23/11
  y del 14-11: **lo que no vive en un reloj propio se pierde cuando esta sesión
  se reinicia**, y lo que vive en GitHub siguió solo —el reloj dio 3, 2 y 1
  toques, y sus dos vigilantes corrieron—.

  **La solución lleva escrita desde el 10-11 y sigue sin hacerse**: cron diarios
  para los cinco agentes, en la pantalla de rutinas. Dos minutos suyos.

  **Lo que se ha recuperado y lo que no**: el hallazgo del entrenador del 06-12
  está rescatado abajo. El informe del radar del 07-12 **no se recupera**: su
  ventana de tres días ya pasó y el siguiente toca el 10-12, así que habrá un
  hueco de seis días entre el decimoctavo informe y el decimonoveno.

  **Al día 2026-12-15: NOVENA AVERÍA, Y LA MÁS LARGA DE LAS NUEVE.** Se ha
  perdido el **14-12 entero** —los cuatro turnos— y además el turno del **radar
  del 13-12**:

  | Día | Lo que corrió | Lo que no |
  |---|---|---|
  | 13-12 | guardián, entrenador, constructor | **radar** (disparó a las 08:38) |
  | **14-12** | **nada** | guardián, entrenador, constructor y **crecimiento** |
  | 15-12 | guardián (esto) | — |

  **Los seis avisos llegaron juntos hoy a las 06:12**, con hasta **45,6 h** de
  retraso el del radar. Las rutinas volvieron a disparar puntuales —cada aviso
  trae su hora y es la correcta—, así que por novena vez lo que falla es la
  entrega a esta sesión, no el reloj.

  **Y esta vez el precio tiene nombre**: el radar lleva **cinco días** sin
  informe (el último es del 10-12) con **dos** de sus turnos perdidos, y
  crecimiento **cuatro** (el último, del 11-12). Son los dos agentes de ventana
  de tres días: cuando se pierde su turno, no hay día siguiente que lo recupere.

  Sigue esperando lo mismo desde el 10-11: **cron propios para los cinco
  agentes**, en la pantalla de rutinas.

- **🔴 Su examen diario está en rojo desde anoche, y el motivo no es Kairo: el examen se ha comido su propio límite de tiempo.** `[origen: guardian 2026-12-08]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno, y la mitad ya no está viva: el tope lo arreglaste el 08-12 —el run 31 cabe en el minuto—. Lo que sigue roto es el resumen por capítulos, que tiene su propia tarea arriba.
  Run **20** (07-12 22:48) falla con *"An error occurred with your deployment"*
  —la página de error de Vercel, no una respuesta mal— y el workflow sale con 1
  porque el código no es 200.

  | Run | Duración | Resultado |
  |---|---|---|
  | 17 (05-12) | 36 s | ✅ |
  | 18 (05-12) | 23 s | ✅ |
  | 19 (06-12) | 19 s | ✅ |
  | **20 (07-12)** | **67 s** | ❌ |

  Y `api/control/respuestas/route.ts` declara **`maxDuration = 60`**.

  **La causa, y es de crecimiento, no de avería**: el examen pasó de 7 a **13
  preguntas** el 05-12, todas en un solo `Promise.all`, y cada una recorre la
  cadena entera —primero los Gemini, que a esa hora están agotados, y después
  los gratuitos de OpenRouter a 3-15 s cada uno—. Trece cadenas en paralelo
  contra un tope de 60 segundos.

  **Y Kairo estaba bien**: `control-diario` 26 pasó verde a las **22:09**, 39
  minutos antes, y `probar-portada` 33 contesta ahora. **No hubo caída.**

  **Lo que lo arregla, y es suyo porque es su archivo y su ruta** *(minutos)*:
  subir `maxDuration`, trocear las preguntas en dos tandas, o acortar la cadena
  solo para el examen —que es lo más limpio: el examen no necesita probar los
  diez Gemini antes de llegar al que contesta—.

  **Y lo que esto enseña del sistema, que vale más que el arreglo**: su examen
  es lo único que mira si lo que Kairo dice es verdad, lleva **doce horas en
  rojo** y lo ha visto el guardián de hoy porque los dos días anteriores no
  corrió nadie. Un comprobador sin nadie que lo lea es media red.

- **~~🟡 Recuperado del turno del entrenador que se cortó el 06-12: la fusión tiene una contradicción esperando, y la puse yo~~ — ARREGLADO el 08-12 por el entrenador: la regla 4 de la rama pasa a ser la de `main` copiada literal y la viñeta de los paréntesis sale, así que las dos resoluciones posibles del conflicto dicen ya lo mismo.** `[origen: entrenador 2026-12-06, rescatado por guardian 2026-12-08]`
  El turno del 06-12 era **área 7, recorte**, y se cortó justo después de
  encontrar esto. Queda escrito para que no se pierda otra vez:

  | | Qué dice |
  |---|---|
  | **La rama**, `prompt.ts:924` | *"DI DE DÓNDE SALE CADA DATO CONCRETO, al lado y en corto, **con la web entre paréntesis**: …(youtube.com, 1,35 M de suscriptores)"* |
  | **`main`**, desde el 05-12 | *"CADA PÁRRAFO O PUNTO LLEVA SU FUENTE AL FINAL… el dominio entre **dobles corchetes**, [[elpais.com]] … **No pongas la web entre paréntesis**"* |

  Esa viñeta de la rama **la conservé yo al fusionar el 04-12**, y entonces era
  la decisión correcta: era suya, era la más nueva y la de la rama decía lo
  contrario. Lo que ha pasado es que el 05-12 él la cambió por otra mejor **y
  prohibió explícitamente la anterior**.

  **Así que si el conflicto de `prompt.ts` se resuelve quedándose con la rama,
  el prompt fusionado manda y prohíbe la misma cosa.** No es grave —el modelo
  elegirá una— pero es exactamente el tipo de basura que el área 7 existe para
  quitar, y se arregla **borrando la viñeta de la rama**: la de `main` la
  sustituye entera y es más precisa.

  *(No lo toco yo hoy: soy el guardián y esto es trabajo del entrenador o de
  quien resuelva la fusión. Queda señalado con su línea.)*

- **🔴 Tu cambio de seguridad de anoche es correcto y ha dejado ciega la comprobación diaria. Y no se ha puesto en rojo: se ha puesto en verde diciendo cosas falsas.** `[origen: guardian 2026-12-06]` `[espera: dueño]`
  **El trozo que no te espera**: hecho lo que era nuestro: el 08-12 `motores.py` dejó de depender de esa fuente y pasó a mirar `motores-vistos.txt`. Lo que queda —que `/api/estado` acepte `Authorization: Bearer CRON_SECRET` y que `revisar.yml` lo mande— son tu ruta y tu workflow.
  Anoche, a las 22:48, `/api/estado` pasó a devolver **lo mínimo sin
  sesión**, con tu motivo escrito dentro y es bueno: *"esta página contaba a
  cualquiera qué claves hay puestas, qué proveedores, qué migraciones faltan y
  cómo se llaman las variables: nada secreto, pero un mapa para quien quiera
  atacar"*. **Nada que objetar al cambio.**

  **Lo que nadie vio es quién lee esa página.** `revisar.yml` la lee **desde un
  runner, sin sesión**, y lleva haciéndolo desde el 16-10: es la comprobación
  número 3 del guardián y la única fuente diaria de qué tiene Kairo puesto. Así
  que el `jq` del workflow lee los campos que ya no vienen y los interpreta como
  "NO". Lo que ha salido hoy, **en un workflow que termina con éxito**:

  | Lo que dijo `revisar.yml` 60 hoy a las 06:13 | La verdad |
  |---|---|
  | *"Gemini: clave NO"* | tres claves (ayer, mismo workflow) |
  | *"Claude: clave NO · GPT: clave NO"* | esas dos sí son verdad, por casualidad |
  | *"Respaldo: clave NO PUESTA · configurados: ninguno"* | el respaldo contestó 13 de 13 anoche |
  | *"Telegram: el bot NO está puesto"* | ayer: *"puesto y Telegram lo acepta"* |
  | *"ningún modelo de la cadena sabe buscar. **Kairo va a contestar de memoria siempre**"* | 11 de las 13 preguntas de anoche buscaron |

  **Y la prueba de que es falso llegó el mismo minuto**: `probar-portada` 31
  contesta `{"texto":"FUNCIONA","quedan":2}`. Dos workflows, el mismo minuto,
  contándose cosas incompatibles.

  **Por qué es 🔴 y no 🟡**: un monitor que se rompe se arregla; uno que **se
  queda en verde diciendo cosas falsas** hace daño en las dos direcciones. Hoy,
  leído al pie de la letra, me habría hecho mandarte un correo diciendo que
  Kairo ha perdido todas las claves y contesta de memoria —una alarma
  catastrófica falsa, de las que enseñan a ignorar los avisos—. Y a partir de
  hoy **no puede volver a detectar una pérdida de clave de verdad**, porque
  siempre va a decir lo mismo.

  **Lo que lo arregla, y el patrón ya lo tienes montado tú** *(dos cambios
  pequeños, los dos tuyos: `main` y `.github/`)*:

  1. En `api/estado/route.ts`, que `Authorization: Bearer CRON_SECRET` valga
     como sesión. Es lo que ya hacen `examen-respuestas.yml` y
     `control-diario.yml` contra `api/control/*`, y el propio `/api/estado` ya
     publica `cron_secret_recibida`, así que la variable está ahí.
  2. En `revisar.yml`, mandar esa cabecera, igual que los otros dos.

  **AL DÍA, 25-12: la puerta se estrechó a propósito, y la misma llave abre una
  segunda cosa.** Con `af1e2c2` y `5eec179` (23-12), el estado completo pasó de
  *«hace falta sesión»* a *«hace falta la cuenta con `perfiles.ilimitado`»*
  (`api/estado/route.ts:225-234`), y el cambio **está bien hecho**: su comentario
  lo explica —cualquiera podía abrirse una cuenta gratis y ver qué claves hay—.
  Así que esto ya no se pide como *«abre el endpoint»* sino como **una segunda
  llave además de la cuenta del dueño**, que es como estaba escrito arriba desde
  el principio.

  **Y lo segundo que abre esa misma llave**: `api/revision/route.ts` está detrás
  de la **misma** puerta (`ilimitado`, línea 98), y es el único sitio que dice
  **qué migraciones están aplicadas**. Van por la **0037** y de las cinco últimas
  no consta en ninguna parte. Por eso no abro una tarea aparte para las
  migraciones: es esta misma llave.

  Mientras no esté, **las comprobaciones 3 y 5 del guardián no valen** y las
  filas del checklist que dependían de ellas quedan en ⚪.

  **Al día 2026-12-15: décimo día ciega.** `revisar.yml` **67** (06:15) repite
  el cuarteto falso mientras el control diario de las 05:41 busca de verdad en
  16 de sus 21 preguntas. Diez días de una comprobación que no puede detectar ya
  ninguna pérdida de clave, porque siempre dice lo mismo.

- **~~🟡 `motores.py` se queda sin la fuente que lo alimenta~~ — ARREGLADO el 08-12 cambiándole la prueba, y la nueva es mejor. Y al encenderla salió el dato del mes: en 63 respuestas medidas, Gemini no ha contestado ninguna.** `[origen: guardian 2026-12-06 · hecho 2026-12-08]`
  `motores.py` compara los nombres de motor que promete la web con los que
  tienen clave, y ese dato lo copia el guardián de `motores-con-clave.txt`,
  que se rellena **del log de `revisar.yml`**. El mismo log que desde hoy
  miente.

  **Hoy no lo he actualizado, y eso es lo importante.** Copiar el log de hoy
  habría escrito `gemini no`, y entonces el verificador habría dejado de cantar
  las once cadenas de la portada —que son justo el error que vino a vigilar— y
  habría empezado a cantar a Gemini, que sí tiene clave. Un verificador
  envenenado es peor que ninguno.

  Lo que va a pasar, y es lo correcto: su guarda de dos días lo pondrá en **⚪
  por caducidad el 08-12**, diciendo que no puede juzgar. Lo diseñé así ayer por
  el error del 16-10 —avisar con un log viejo— y hoy se ha visto para qué sirve
  a las veinticuatro horas.

  **Pero el aviso de método vale más que el apaño**: ya son **dos**
  verificaciones colgando del mismo hilo —`/api/estado` leído sin sesión—, y
  ese hilo lo puede cortar cualquier cambio de seguridad futuro, con razón. Lo
  que las sostiene a las dos es el punto 1 del P1 de arriba.

  **Hecho el 08-12, y no parcheando el hilo roto sino cambiando de prueba.**
  En vez de *"¿qué motores tienen clave?"* —que solo lo decía `/api/estado`—
  ahora pregunta **"¿se ha visto a este motor contestar?"**, y eso lo publica
  **el examen diario del dueño** en cada línea de su log (`· fast · modelo ·`),
  que se lee **sin sesión ninguna**. El registro vive en
  `agentes/comprobar/motores-vistos.txt`, es histórico y se añade.

  | | Fuente | Caduca |
  |---|---|---|
  | **Prueba fuerte** | los logs del examen | 7 días |
  | Secundaria | el log de `revisar.yml` | 2 días |

  La inferencia va en un solo sentido y el script lo dice: **contestar prueba
  que hay clave y que funciona; no contestar no prueba nada** —puede ser la
  cuota, el orden de la cadena o que el examen no pruebe ese nivel—. De ahí dos
  marcas distintas: **✗** para el motor que además consta sin clave (sale con
  1) y **·** para el que solo está sin probar (sale con 2).

  **Y lo que salió al encenderla es el dato más importante del mes:**

  | | |
  |---|---|
  | Respuestas medidas | **63**, en seis ejecuciones del examen |
  | Días distintos | **tres**: 04, 05 y 06-12 |
  | Una de ellas | a las **17:50 de la tarde**, no de madrugada |
  | Las dio | `baidu/ernie-5.5-flash-preview:free` (y antes un Nemotron) |
  | **De Gemini** | **cero** |

  Y `revisar.yml` del 05-12 decía *"Gemini: 3 clave(s)"*. **Tener clave y
  contestar no son lo mismo, y hasta hoy nadie lo había medido.**

  **Lo que esto cambia, y es de tres sitios a la vez:**

  1. **Los 10 $ de OpenRouter dejan de ser una mejora y pasan a ser el suelo
     del producto.** El único motor que se ha visto contestar es uno gratuito
     con un techo de **50 peticiones al día**.
  2. **La cuenta del coste de la API del 02-12 mide un camino que no se está
     usando.** ~0,87 $/mes por usuario gratuito asumía que contesta Gemini. Si
     contesta ERNIE, el coste real de hoy es **cero**, y el doblez del 1 de
     enero no muerde hasta que Gemini vuelva a contestar. *(La cuenta no está
     mal: está midiendo otra cosa. Lo dejo dicho donde vive, no la reescribo.)*
  3. **El 🔴 de la portada empeora otra vez**: no es que falten dos de los
     tres motores que promete. Es que **no se ha visto contestar a ninguno de
     los tres**.

  **Lo que necesito de ti para que esto siga midiendo**: que tu examen vuelva a
  verde —hoy falla por el `maxDuration`, está arriba— porque **es la fuente**.
  Un día sin examen es un día sin dato, y a los siete el verificador caduca.

- **🔴 La portada ya no solo nombra a Claude y a GPT: anoche construiste una sección entera encima, y una de sus frases es una promesa de funcionamiento que las dos claves que faltan degradan.** `[origen: guardian 2026-12-05]` `[espera: dueño]`
  **El trozo que no te espera**: hecho en la rama: los seis textos y la descripción que sale en Google ya dicen «varios motores de IA». Publicarlo lo hace la fusión, y la decisión de fondo —clave de pago o quitar los tres nombres— es tuya.
  Anoche, dos commits más de portada (13:45 y 19:47). El reclamo ha pasado de
  **una** cadena a **cinco**, en los dos idiomas, y tres de ellas se pintan:

  | Clave | Lo que dice | ¿Se pinta? |
  |---|---|---|
  | `land.kicker` | *"Claude, Gemini y GPT en un solo asistente"* | **sí** |
  | `land.modesSub` | *"No tienes que elegir entre Claude, Gemini y GPT. Según el modo, Kairo usa la que mejor va o junta varias…"* | **sí** |
  | `land.mMegaD` | *"Los modelos más potentes de Claude, Gemini y GPT a la vez. Kairo junta lo mejor de los tres en una sola respuesta."* | sí, en la tabla de modos |
  | `land.a2` | *"Claude, Gemini y GPT. No tienes que elegir…"* | sí, en la FAQ |
  | `hero.badge` · `hero.sub` | lo de siempre | no, siguen muertas |

  Y `/api/estado` de hoy, 06:13: **"Claude: clave NO · GPT: clave NO"**. Van
  **50 días**.

  **Lo que cambia hoy, y es lo que lo sube de categoría**: `land.mMegaD` ya no
  es un eslogan, es una descripción de lo que hace el producto. **Así que se ha
  leído el código antes de decir nada**, y el resultado es peor que un texto
  falso:

  - **La fusión existe de verdad.** `kairo/src/lib/ia/mega.ts`: MEGA elige
    hasta tres modelos, les pregunta **a la vez**, y uno de ellos recibe las
    respuestas sin nombre y escribe la definitiva. No es marketing.
  - **Pero el equipo se elige *"de casas distintas siempre que se pueda"***, y
    `cadenaDe` filtra por `proveedorActivo`. Con una sola casa con clave, hoy
    **MEGA fusiona tres modelos de Gemini**.
  - **Y el porqué lo escribiste tú mismo, en ese archivo**: *"Tres respuestas
    del mismo sitio se parecen demasiado entre sí para que compararlas sirva de
    algo."*

  O sea que las dos claves que faltan **no solo desmienten la frase: degradan
  la función que la frase vende**, y lo dice el comentario de tu propio código.
  MEGA cuesta 240 créditos —el nivel más caro— y hoy compra tres opiniones del
  mismo sitio.

  **Y una ⚪ de la misma frase**: la fusión de Normal y Forja que promete
  `land.modesSub` va **apagada salvo que `KAIRO_FUSION` esté puesta en
  Vercel**, y por defecto solo para planes de pago (`KAIRO_FUSION_PLANES`). Las
  variables de entorno no se ven desde aquí, así que **esto no lo puedo
  comprobar: dime si está puesta**. Si no lo está, esa frase describe un
  comportamiento que hoy no ocurre en Normal ni en Forja — y la tabla de modos
  de la portada nueva, que marca Forja y MEGA con fusión y Normal sin ella,
  solo es exacta **si** `KAIRO_FUSION` lleva `forja`. MEGA fusiona siempre,
  eso no depende de la variable.

  **05-12, y esto lo convierte en una cuestión de precio y no solo de texto.**
  Leída la cadena de MEGA en `config.ts` con el dato de la capa gratuita
  delante:

  ```
  claude:opus-5-5 → gpt-5 → gemini-pro-latest → gemini-3.1-pro-preview
   → claude:sonnet-5-5 → gemini-flash-latest → gemini-3.8-flash → gemini-3.6-flash
  ```

  `cadenaDe` filtra por `proveedorActivo`, así que **las tres entradas de casas
  ajenas se caen** por falta de clave, y las dos de Pro están fuera de la capa
  gratuita —cosa que tu propio comentario ya dice—. **MEGA empieza de hecho en
  `gemini-flash-latest`: los mismos modelos con los que corre Normal.**

  MEGA sigue dando más —fusiona tres respuestas y piensa más—, pero **fusiona
  tres Flash de la misma casa**, y `mega.ts` dice por qué eso importa: *"tres
  respuestas del mismo sitio se parecen demasiado entre sí para que compararlas
  sirva de algo"*. Y la proporción: **240 créditos contra los 8 de Normal, o
  sea treinta veces, por unas cuatro llamadas a Flash en vez de una.**

  Así que la clave no arregla un texto: **devuelve el sentido al nivel más caro
  del producto.**

  **Lo que lo arregla, y sigue siendo tu decisión de una línea:**
  1. **Pones la clave de Anthropic o la de OpenAI** —`/api/estado` dice que
     `ANTHROPIC_API_KEY` es opcional y que el Repuesto 2 es Claude— y entonces
     las cinco cadenas son verdad y MEGA vuelve a comprar opiniones distintas.
     **Esta es la buena**: arregla el texto *y* la función.
  2. O las cinco cadenas dicen *"varios motores"*, como las dejó el arreglo de
     ayer en la rama. Cinco minutos, dos idiomas.

  *(Y el arreglo de ayer sigue en la rama sin publicar, así que en producción
  esto lleva hoy más texto falso que ayer, no menos.)*

- **🟡 Tu examen nuevo falló en su primera pasada programada, y el fallo no es el hallazgo: las siete respuestas las dio el respaldo gratuito, ninguna Gemini.** `[origen: guardian 2026-12-05]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno pendiente: el 5x5 lo arreglaste tú con una calculadora, y el dato de fondo —quién contesta de verdad— lo mide el registro de motores todos los días.
  `examen-respuestas.yml` corrió ayer —**a las 17:54, con el `cron` pidiendo
  las 09:11: 8 h 43 m tarde**, el reloj de GitHub otra vez— y salió en rojo:
  **6 de 7 bien**. El que cae es *"5x5"*, y no por la respuesta —contestó `25`—
  sino por **lenta: 10.468 ms contra tu tope de 8.000**.

  **Lo que no se ve en el correo de fallo y es lo importante**: en las siete
  líneas del log, el modelo que contesta es el mismo:
  **`nvidia/nemotron-3.5-lightning:free`**. Las siete. Ninguna Gemini.

  Es la **primera vez que se mide qué motor contesta de verdad**: `revisar.yml`
  dice qué claves hay, no quién responde. Y dice que a las 17:54 **Kairo iba
  entera con los gratuitos de repuesto de OpenRouter**, lo que explica además
  los 10 segundos para multiplicar 5 por 5 y los 11-15 segundos de las demás,
  todas en nivel `fast`.

  **Por qué importa más que el 6 de 7**: durante la tarde y la noche, la
  calidad de Kairo es la de un nemotron gratuito, no la de Gemini. Eso es
  exactamente lo que mide el P1 del coste de la capa de pago —la cuenta del
  02-12— y es el primer dato de uso real que lo respalda. Y es la otra cara del
  rojo de la portada: a esa hora Kairo no usa ni Gemini.

  **Lo que haría yo, y es tuyo porque toca `.github/` y Vercel**: (1) subir el
  tope de `"5x5"` de 8 a 15 segundos **o** anotar en el propio examen que el
  tope mide la cadena entera y no el modelo rápido, para que el rojo signifique
  algo; y (2) añadir el **modelo que contestó** al correo de fallo, que ya
  viene en el JSON (`.modelo`), porque es el dato que convierte "falló una" en
  "Kairo está contestando con el repuesto".

- **🟡 La fusión estuvo lista y sin conflictos ayer a las 07:54. Duró menos de doce horas, y parte del conflicto de hoy lo puse yo.** `[origen: guardian 2026-12-05]` `[espera: dueño]`
  **Al día 2026-12-16: los archivos en conflicto suben de uno a dos.** Medido
  después de empujar lo de hoy: `prompt.ts` sigue con **cuatro** choques y se le
  une **`kairo/src/app/precios/page.tsx`**, que tocó él anoche en los 20 commits.
  Llevaba desde el 10-12 en un solo archivo. Y el prompt fusionado va a crecer:
  sus cambios de anoche en `prompt.ts` son **18 líneas más** (el español de
  España en `IDENTIDAD` y dos viñetas de gráficas en `ARCHIVOS`).

  **El trozo que no te espera**: sí lo hay, y es lo que llevamos haciendo: no tocar texto de producto en la rama, y resolver por adelantado los choques de texto del prompt (las citas el 08-12, la regla duplicada el 09-12). Fusionar es tuyo.
  Ayer el constructor fusionó `main` en la rama a mano y dejó `origin/main`
  como **antepasado** de ella: avance directo, cero conflictos, nada que
  elegir. El informe del radar lo dijo en su veredicto y avisó de que se
  ensuciaría *"en cuanto los dos toquemos el mismo archivo"*.

  **Pasó esa misma noche.** Tres commits suyos (09:53, 13:45, 19:47) y hoy
  vuelve a haber conflicto. Con dos diferencias respecto a los 34 días
  anteriores, y las dos hay que decirlas:

  - **Ya no chocan `prompt.ts` ni `mock.ts`.** Eso era lo difícil —el conflicto
    que no tenía lado bueno— y está resuelto para siempre en el historial.
  - **Ahora choca `i18n.tsx`, y el choque es mío.** Ayer cambié ahí seis
    cadenas para quitar el reclamo de los motores, y anoche él reescribió 176
    líneas del mismo archivo. **Parte del conflicto de hoy lo puse yo
    arreglando su rojo.**

  **Lo que se aprende, y no es "no arregles cosas"**: el arreglo de un texto de
  producto en la rama **compra un conflicto** mientras la rama no se fusione, y
  hoy el que paga ese conflicto es él. Mientras la fusión tarde días, lo barato
  es **avisar del texto y que lo cambie en `main`**; arreglarlo aquí solo vale
  la pena si se fusiona el mismo día.

  **Lo que lo cierra**: una fusión. El conflicto de hoy es de un archivo y es de
  texto; no hay firmas ni tipos de por medio.

- **~~🔴 Reescribiste la portada entera anoche y el reclamo falso se volvió a teclear~~ — ARREGLADO EN LA RAMA el 04-12, y buscándolo salió otra peor: la frase que sale en Google.** `[origen: guardian 2026-12-04 · hecho 2026-12-04]`
  Dos commits de anoche —19:23 y 22:58— cambian `kairo/src/app/page.tsx` casi
  entero (288 líneas) y añaden 29 claves `land.*` nuevas a `i18n.tsx`. Entre
  ellas, **escrita de nuevo y en los dos idiomas**:

  | | |
  |---|---|
  | `land.kicker` (es) | *"Claude · Gemini · GPT — un solo asistente"* |
  | `land.kicker` (en) | *"Claude · Gemini · GPT — one assistant"* |
  | `/api/estado` hoy, 06:13 | **Claude: clave NO · GPT: clave NO** |

  Son **49 días** sin clave directa de Claude ni de GPT, y el P1 que lo dice
  lleva desde el **12-11** (22 días). Lo que cambia hoy es la lectura: no es
  una página vieja que nadie ha repasado, es una página **nueva** en la que la
  frase se volvió a escribir a mano.

  **Y la portada no es una página cualquiera.** Es la primera que lee quien
  llega, y la única promesa que hace antes de que nadie pruebe nada. Un
  visitante que paga por "Claude · Gemini · GPT" y recibe Gemini tiene razón
  en pedir la devolución.

  **Lo que lo arregla hoy, sin decisión de nadie**: cambiar esa cadena por lo
  que sí es verdad —Gemini, con diez modelos y búsqueda— y dejar los otros dos
  para cuando tengan clave. Son dos líneas de `i18n.tsx`. *(Nuestra, cinco
  minutos, en cuanto digas que sí: la portada es tuya y anoche la tocaste tú.)*
  Y de paso, `hero.badge` dice lo mismo y **ya no lo usa nadie**: la portada
  nueva no lo pinta. Si se queda, se queda como trampa para el siguiente que
  busque esa frase.

  **La alternativa, si quieres mantener la promesa en vez de quitarla**: poner
  la clave de Anthropic o la de OpenAI. El propio `/api/estado` dice que
  `ANTHROPIC_API_KEY` es opcional y que el Repuesto 2 es Claude. Eso es tuyo:
  los secretos no los tocamos.

  **Hecho el 04-12, y el hallazgo del día no es el que estaba apuntado.**
  Buscando dónde más vivía el reclamo apareció **la `description` de
  `layout.tsx`**: *"Kairo usa Claude, Gemini y GPT a la vez"*. Esa es la frase
  que **Google enseña debajo del título** a quien busca Kairo sin haber entrado
  nunca. O sea **la frase falsa con más alcance de toda la web**, y no estaba
  en ningún informe: los nueve P1 sobre los motores miraban siempre la
  portada.

  Arregladas las **siete cadenas vivas**, en los dos idiomas: `land.kicker`
  (lo que la portada nueva pinta), la `description` de `layout.tsx`, las dos
  descripciones de redes (`openGraph` y `twitter`, que decían "Tres modelos"),
  y `hero.badge` y `hero.sub`, que están **sin usar** desde la portada nueva
  pero decían lo mismo y se habrían quedado de trampa. Más el comentario de
  `api/probar/route.ts` que se apoyaba en la frase vieja.

  Lo que ahora dice: **"Varios motores de IA"**. Es verdad hoy —`/api/estado`
  contesta *"cerebros conectados: gemini, extra"*, con diez modelos de Gemini
  que saben buscar y los de respaldo— y **sigue siendo verdad el día que pongas
  las otras dos claves**.

  `tsc` 0, `next build` 0, comprobado que la portada renderizada no contiene
  ni "Claude" ni "GPT", que el inglés está en el paquete de cliente y que
  ningún HTML generado conserva el reclamo.

  **Lo que queda y es tuyo, en una línea que se contesta con un sí**: si pones
  la clave de Anthropic o la de OpenAI, **vuelvo a nombrarlas** —una línea por
  idioma, dos minutos—. Y mientras tanto esto **sigue siendo falso en
  producción**, porque el arreglo vive en la rama: lo publica la fusión.

- **🟡 Tercer día sin las cuatro líneas del prompt, y anoche escribiste a mano dos reglas contra inventar mientras la que falta es justo una regla contra inventar.** `[origen: guardian 2026-12-04]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: `prompt_kairo.txt` es tu archivo de entrenamiento. Lo nuestro ya está hecho —el verificador lo canta cada día desde el 01-12—.
  El verificador sigue en rojo en la pareja que decide (producción contra
  producción): la sección `NO TE INVENTAS NADA. NUNCA.` de
  `entrenamiento/prompt_kairo.txt` le falta este bloque, que sí está en
  `prompt.ts`:

  > *"En una pregunta que sigue a otra ("¿y solo o con Vox?", "¿y cuántos
  > fueron?"), una cifra o un dato NUEVO solo si sale en lo buscado ahora
  > mismo. Lo que no esté, no lo deduzcas: dilo."*

  **Anoche no tocaste ni el prompt ni la copia** —lo he comprobado: tus siete
  commits cambian `page.tsx`, `i18n.tsx`, `generar_ejemplos.py`,
  `preguntas.txt`, el `route.ts` del examen y su workflow—. Lo que sí hiciste
  es añadir **dos reglas nuevas al generador**, después de que tu examen
  recién hecho pillara invenciones con aplomo:

  - *"NADA DE APARTADOS DE RELLENO (…) cada apartado extra es sitio para
    inventar, y el modelo pequeño que aprende de esto los rellena con datos
    falsos."*
  - *"Si la pregunta es sobre algo que no puedes saber (…) dilo en una frase y
    di dónde mirarlo. No describas lo que suele poner."*

  **Las dos van en la misma dirección que el bloque que falta**, y una de
  ellas —el commit lo dice— nace de que el examen vio *"escaños mal
  atribuidos al PP"*: un dato numérico nuevo metido con seguridad. Que es
  exactamente lo que prohíbe el bloque que la copia no tiene.

  Así que hoy no lo pido como higiene, lo pido como atajo: **estás escribiendo
  a mano una regla que ya tenías escrita.** Pegar cuatro líneas cuesta menos
  que redactar dos.

  Y el dato que no mejora con el tiempo: `Generar ejemplos` corrió **dos veces
  el 02-12** (08:21 y 09:52) con la copia ya incompleta. Después se arregla
  reentrenando, no fusionando.

- **🟡 El reloj de GitHub ha cruzado las 24 h de hueco, y la pasada diaria que lo tapa es la única que nadie comprueba.** `[origen: guardian 2026-12-04]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno. El reloj es de GitHub y la pasada diaria que lo tapa es tu workflow.
  **Medido hoy, con los 100 toques que devuelve la API** (03-11 → 03-12):

  | | |
  |---|---|
  | Peor hueco de la serie | **26,2 h** (02-12 11:01 → 03-12 13:16) |
  | Toques al día, últimos tres | **1 · 1 · 1** (antes 3) |
  | Lo que pide el `cron` | **72** |
  | Días sin un solo toque en 31 días | **0** |

  **La última fila es la medición que pidió el guardián del 26-11 y nadie
  había hecho**, y es buena noticia: el hito del mismo día —el único que no se
  recupera, porque el papel sale de la ventana `dias between 0 and 7`— **no ha
  perdido su oportunidad ni una vez en 31 días**. Lo que ha cambiado es el
  margen: con huecos por encima de 24 h, un día entero en blanco pasa de
  imposible a aritméticamente posible.

  **Lo que lo tapa es el cron de Vercel** (`0 6 * * *` en `kairo/vercel.json`),
  una pasada diaria garantizada. **Y es la única pieza del reloj que nadie
  comprueba nunca**: lo pidió el guardián del **27-11** y sigue sin existir (7
  días). Hoy eso importa más que entonces, porque el reloj de GitHub ha pasado
  de tres pasadas a una.

  **Lo que haría falta, y es tuyo porque toca `.github/workflows/`**: un
  workflow que lea un contador de ejecuciones del endpoint —o que
  `api/coworks/ejecutar` deje la fecha de su última pasada en algo que
  `/api/estado` ya publique— y que avise si pasan más de 26 h sin ninguna. Con
  eso el reloj deja de ser un acto de fe. *(Te lo puedo escribir y dejar
  propuesto en el backlog; no lo meto yo en `.github/`.)*

- **🟡 El motor de Kairo dobla de precio el 1 de enero, y tu ventana de lanzamiento empieza justo ahí. La cuenta ya está hecha.** `[origen: crecimiento 2026-12-02]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: la cuenta está hecha y publicada en el informe del 02-12. Pagar o no es decisión de lanzamiento.
  Confirmado hoy en la tabla oficial de la API: **0,75 $ hasta el 31-12 y
  1,50 $ desde el 1-1-2027** por millón de tokens de entrada; la salida, de
  3,75 $ a 7,50 $. El informe del 05-11 lo vio venir `(sin verificar)`; hoy ya
  no lo es.

  **Hoy no te cuesta un euro** —Kairo va en la capa gratuita—. Importa por lo
  contrario: es la cuenta del día que te pases, y a eso empuja la realidad (las
  tres claves aparecen sin cuota en las cuatro veces que se ha mirado).

  **La cuenta, con lo medido y lo estimado separado.** Medido: el prompt de
  producción ocupa **13.373 caracteres**, y **19.316** con 4.000 de resultados
  de búsqueda. Estimado a ~3,7 caracteres por token y 500 tokens de respuesta:

  | | Hoy | Desde el 1 de enero |
  |---|---|---|
  | Un mensaje normal con búsqueda | ~0,0058 $ | **~0,0116 $** |
  | **Un mes de un usuario gratis que agote sus 40 créditos cada día** | **~0,87 $** | **~1,74 $** |

  **Y el umbral es tuyo**: la especificación dice *"si pasa de 1 €/mes en
  usuarios free, hay fuga"*. Hoy, 0,87 $. En enero, **1,74 $**, casi el doble.

  **Lo que NO dice esta entrada**: que haya que subir precios. Dice que el plan
  gratuito está dimensionado para la capa gratuita, y que las salidas son tres y
  son tuyas: **pasarse antes del 1 de enero no sirve** (no hay precio
  congelado), bajar los créditos diarios del plan gratis, o aceptar el coste
  como captación con un tope de gasto.

  Todo el detalle y el método: `agentes/mercado/2026-12-02-mercado.md`.

- **🟡 El verificador de ayer cazó su primera deriva a las veinticuatro horas: anoche cambiaste el prompt y la copia con la que entrenas se quedó atrás.** `[origen: guardian 2026-12-02]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: la copia la escribes tú. El verificador ya avisa solo, que para eso se hizo.
  Lo encontró `agentes/comprobar/copia-del-prompt.py`, que el constructor
  escribió ayer. **Primer día de servicio, primer hallazgo**, y del tamaño
  exacto para el que se hizo: cuatro líneas.

  **Qué pasó.** Anoche a las **21:12** añadiste a `NO TE INVENTAS NADA. NUNCA.`
  esta regla, en `prompt.ts`:

  > *"En una pregunta que sigue a otra («¿y solo o con Vox?», «¿y cuántos
  > fueron?»), una cifra o un dato NUEVO solo si sale en lo buscado ahora
  > mismo. Lo que no esté, no lo deduzcas: dilo («eso no lo tengo
  > comprobado»)."*

  **`entrenamiento/prompt_kairo.txt` no la tiene**: sigue en su versión del
  **28-11 a las 12:00**. Es la única sección que difiere; el resto cuadra.

  **Por qué importa justo esta y no otra**: es una regla **de conducta**, de las
  que se aprenden de los ejemplos, y va precisamente de no inventarse cifras.
  Un modelo entrenado sin ella sale con el defecto que la regla viene a quitar.

  **Y el tiempo juega a favor, por poco**: la última tanda de ejemplos
  (`Generar ejemplos` nº 15) corrió ayer a las **17:47**, o sea **antes** de tu
  commit. Esa tanda no está afectada. La siguiente, sí, si se lanza sin copiar
  esas cuatro líneas.

  **03-12: LA VENTANA SE HA CERRADO, Y SE CERRÓ DOS VECES.** `Generar ejemplos`
  corrió ayer **a las 08:21 y a las 09:52** (nº 16 y 17), las dos **después** de
  tu commit del prompt y **con la copia todavía sin esas cuatro líneas**. El log
  del nº 17 dice *"Recuperado de Hugging Face lo que ya estaba hecho. 146
  ejemplos"* y sigue añadiendo: **el dataset ya ha crecido con la copia
  incompleta**.

  **Lo que esto es y lo que no**: no está roto nada para nadie, y el efecto
  probable es pequeño —la regla que falta es sobre **preguntas de seguimiento**,
  y la mayoría de las 366 preguntas del generador son sueltas—. Lo que sí es, es
  que el mecanismo quedó demostrado: la copia es el sistema con el que se
  generan los ejemplos, lleva **dos días** por detrás, y ayer se generó dos
  veces sin que nadie lo notara. Y ayer **sí** tocaste `entrenamiento/`:
  `preguntas.txt`, en el commit de las 18:17. `prompt_kairo.txt`, no.

  Sigue costando lo mismo: pegar cuatro líneas y
  `python3 agentes/comprobar/copia-del-prompt.py`.

  **Se arregla en un minuto y no lo hago yo**: el archivo es tuyo y vive en
  `main`. Pegar esas cuatro líneas al final del bloque
  `NO TE INVENTAS NADA. NUNCA.` de `prompt_kairo.txt` y listo. Para comprobarlo:

  ```bash
  python3 agentes/comprobar/copia-del-prompt.py   # tiene que salir en verde
  ```

- **🔴 Dos días enteros perdidos, 29 y 30-11. Séptima avería de entrega, y la segunda de dos días.** `[origen: guardian 2026-12-01]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno. Misma causa y mismo arreglo que la avería de arriba: cron propios.
  **Cero commits de la rama** los dos días. Dispararon **ocho** turnos —guardián,
  entrenador, constructor y **crecimiento** el 29; guardián, entrenador y
  constructor el 30; guardián hoy— y **los ocho avisos llegaron juntos hoy a las
  06:13**, con hasta **dos días** de espera.

  **No falló ningún agente ni ninguna rutina**, y esta vez la causa se ve en los
  avisos del sistema: **el proceso de esta sesión se reinició varias veces** y
  la cola no se vació hasta el reinicio bueno. Es la séptima vez (02, 06, 08,
  09 y 14-11, 21 a 23-11, y ahora 29 y 30).

  **Lo que siguió funcionando sin nosotros**, y conviene tenerlo delante antes
  de alarmarse:

  | | 29-11 | 30-11 |
  |---|---|---|
  | Reloj de Co-Works | 3 toques | 3 toques |
  | **Su control diario de la búsqueda** | **13 de 13** (17:11) | **13 de 13** (21:40) |
  | Commits suyos en `main` | 0 | 0 |

  O sea: **Kairo funcionó los dos días y no construyó nadie**, ni él ni los
  agentes. Los partes están escritos diciendo que no los hubo
  (`agentes/diario/2026-11-29.md` y `2026-11-30.md`), no inventados.

  **El daño que se arrastra, y es el único concreto**: `kairo-crecimiento` no
  mira el mercado desde el **26-11**. Son **cinco días** con una cadencia de
  tres, y su turno del 29 no se recupera solo: el siguiente le toca el 02-12.
  Si quieres el informe de mercado antes, se puede lanzar a mano; si no, se
  recupera en su turno y lo dirá.

  **Lo que este sistema no puede arreglar por su cuenta**: la entrega de los
  avisos depende de la máquina que ejecuta esta sesión, no de los `cron`. La
  petición de siempre —**un cron diario para los cinco agentes**, 21 días—
  tampoco arregla esto: los cron dispararon bien; lo que falló fue la entrega.

  **Y la observación que sí es nueva y vale para decidir**: hoy hay **dos
  relojes independientes de esta sesión** que sí entregaron —el de Co-Works y su
  control diario— y los dos viven en GitHub. Todo lo que de verdad no puede
  perderse debería colgar de ahí, no de esta sesión.

- **~~Está entrenando un modelo con una copia del prompt y nada vigila esa copia~~ — HECHO el 01-12: ya la vigilan dos verificadores, y al encenderlos salieron dos puntos ciegos más.** `[origen: radar 2026-11-28 · hecho 2026-12-01]`

  **La mitad del dueño ya estaba hecha** (lo anotó el guardián el 01-12): el
  28-11 tocó `prompt.ts` y `prompt_kairo.txt` en el **mismo commit**, así que
  la copia está a cero de desfase. Lo que faltaba era el mecanismo, y es lo de
  hoy.

  **Entregado, y son dos cosas porque el archivo tiene dos mitades:**

  1. **`agentes/comprobar/copia-del-prompt.py`**, nuevo. Compara **sección por
     sección** la copia con el prompt, en dos parejas: producción
     (`origin/main` contra `origin/main`, **la que decide**) y la rama (hoy
     informativa, se enciende con `RAMA_CUENTA = True` el día de la fusión).
     Falla si una sección de la copia dice otra cosa, o si ya no existe en el
     prompt. Lo que el prompt tiene y la copia no, lo lista sin suspender: la
     copia deja fuera a propósito los bloques que entran según la pregunta.
  2. **`cifras.py` mira desde hoy `entrenamiento/prompt_kairo.txt`.** Porque la
     copia **no es un calco**: su apartado *"SOBRE KAIRO"* junta a mano lo que
     en el código son dos bloques interpolados, con las cifras **escritas a
     mano** —"40 créditos al día", "9,99 €", "Rápido (2 créditos)"—. Ahí no hay
     secciones que comparar: hay cifras que envejecen, y de eso ya sabía
     `cifras.py`.

  **Y encenderlo encontró dos cosas, las dos en nuestras propias redes:**

  - **Seis desajustes falsos a la primera.** *"Co-Works: … Free 1, Kairo+ 5,
    Supreme 25"* tiene un plan pegado a un número que **no son créditos, es el
    tope**. En la app nunca saltó porque allí se interpola; en prosa escrita a
    mano, sí. Arreglado con una excepción con nombre: vale si la frase habla de
    Co-Works, Team o Mentes **y** el número es exactamente ese tope. Y como la
    prosa va envuelta, la excepción mira la **frase entera**, no la línea: el
    *"Co-Works:"* estaba una línea más arriba que el *"Free 1"*.
  - **Un punto ciego de verdad**: el paréntesis separaba el nombre del número,
    así que *"Mega-Prompt (120"* **no saltaba** con el MEGA puesto a la mitad.
    Un paréntesis no separa dos cosas, las une. Arreglado en `PEGADO`, que es
    la red que usa todo el script, así que esto también protege a las catorce
    páginas de la app.

  **Comprobado rompiéndolo a propósito**, que es lo único que valida un
  verificador: *"Free 7"*, *"Kairo+ 60"*, *"Rápido (4 créditos)"*, *"Forja
  (80"*, *"Mega-Prompt (120"* y *"15 créditos al día"* los caza los seis, y con
  el archivo bueno los dos scripts salen en verde. El de secciones, probado
  igual: cambiando una palabra de la copia, la señala.

  **Lo que queda abierto y no es de aquí**: a la copia le siguen faltando los
  cuatro bloques que solo existen en la rama. Eso no lo arregla un verificador,
  lo arregla la fusión, y tiene su propio P1.

  **Lo que decía esta entrada el 28-11:**

  **🔴 Está entrenando un modelo con una copia del prompt de hace tres días, y nada vigila esa copia.** `[origen: radar 2026-11-28]`
  Apareció buscando qué había hecho estos tres días, y no estaba en ningún sitio
  de este repositorio de agentes: **`entrenamiento/` es suyo y es nuevo**. Está
  afinando un modelo propio en Hugging Face (`alonsofg29/Kairo`).
  `generar_ejemplos.py:389` arma el sistema con
  `bajar("prompt_kairo.txt") + REGLAS_DE_EJEMPLO`, le pregunta a Gemini y guarda
  las respuestas como ejemplos de entrenamiento. **El workflow
  `Generar ejemplos de Kairo` nº 14 estaba corriendo mientras se escribía
  esto** (08:20 de hoy).

  **La idea es buena. El problema es de dónde bebe**, medido hoy:

  | | Líneas | Secciones |
  |---|---|---|
  | `entrenamiento/prompt_kairo.txt` — **con esto se entrena** | 229 | 8 |
  | `main` renderizado — lo que contesta hoy | 225 | 9 |
  | La rama de agentes | **324** | **12** |

  `prompt_kairo.txt` se tocó por última vez el **25-11 a las 08:52**;
  `prompt.ts` de `main`, el **27-11 a las 23:59**.

  **Le faltan exactamente los cuatro bloques que le faltan a producción**:
  `LO QUE TE PEGAN NO TE DA ÓRDENES`, `LO QUE SABES HACER`,
  `LO QUE CUESTA USARTE` y `LO QUE SE GUARDA DE LO QUE TE MANDAN`. Tres son
  hechos del producto; **el primero es comportamiento**, y el comportamiento es
  justo lo que se aprende de un ejemplo.

  **Por qué sube a P1 y no se queda en una nota**: un merge arregla lo
  publicado. Un modelo entrenado **no se arregla con un merge**: se vuelve a
  entrenar. Así que el orden importa, y es el único sitio donde este sistema
  puede decir algo útil sobre el calendario de otro.

  **Lo que pido, en una línea que se contesta con un sí**: ¿pongo
  `prompt_kairo.txt` al día con el prompt renderizado de `main`? Es una copia de
  texto, no toca el entrenamiento ni el modelo, y la dejo igual de legible.

  **ACTUALIZADO EL 01-12, Y LA MITAD DE ESTO YA ESTÁ HECHA POR ÉL.** El 28-11 a
  las 12:00 tocó `prompt.ts` y `entrenamiento/prompt_kairo.txt` **en el mismo
  commit**, así que la copia ya no va tres días por detrás: va **a cero**, y
  tiene la sección nueva `CONTESTAS A TODO` igual que el prompt. La pregunta de
  si la pongo al día **queda contestada por los hechos y la retiro**.

  **Lo que no cambia**: sigue siendo una copia a mano sin nada que la vigile, y
  le siguen faltando los cuatro bloques que solo están en la rama. Que esta vez
  se acordara no es un mecanismo.

  **Y lo que hago yo sin preguntar, porque es nuestro y cabe en un día** (va
  como tarea del constructor): **un verificador en `agentes/comprobar/` que
  falle cuando esa copia se separe del prompt renderizado**, igual que
  `cifras.py` hace con las cifras. Una copia a mano sin vigilancia vuelve a
  envejecer el martes.

- **🟡 Tres filas ✅ del checklist describían la rama y no producción. Y una lo llevaba escrito dentro de su propia celda desde el 18-10.** `[origen: guardian 2026-11-28]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno, y el medidor ya está arreglado: esas tres filas bajaron a 🟡 el 28-11. Publicar las páginas, el `robots.txt` y el `sitemap.xml` lo hace la fusión.
  Hoy la web está en verde por cuarto día, el reloj suena y los tres agentes de
  ayer entregaron, así que el hallazgo del día no es sobre Kairo: **es sobre
  nuestro propio medidor**, y es la cuarta vez que esta casa se pilla midiendo
  la rama y llamándolo producción (01-11 el enlace por el documento, 16-11 el
  repositorio por la web, 25-11 el prompt de la rama por el que contesta).

  **Medido hoy sobre `origin/main`, archivo por archivo:**

  | Fila del checklist | Lo que decía | Lo que hay en producción |
  |---|---|---|
  | `robots.txt` ✅ **14-10** | *"el build los sirve en `/robots.txt` y `/sitemap.xml`"* | **no existe `robots.ts` ni `sitemap.ts`** en todo `kairo/` de `main`, y `vercel.json` no reescribe nada: los dos dan **404**. Escritos en la rama desde el 13-10: **46 días** |
  | Los cuatro legales **enlazados en el pie** ✅ **01-11** | *"cada uno lleva a su propia tarjeta (`/legal#aviso`…)"* | `components/SiteHeader.tsx:94-97` pinta los cuatro con **el mismo `href="/legal"`**, y esa página dice *"Pendiente de redactar"*. **27 días** desde el arreglo, **47** desde el hallazgo del 12-10 |
  | Cada página pública con su título ✅ **05-11** | ocho páginas | **cinco no existen en `main`**: `multas`, `contratos`, `cartas-de-hacienda`, `crear-una-app`, `sin-suscripcion`, ni `legal/cookies`. Las tres que hay —portada, `/precios`, `/legal`— **sí** tienen metadatos propios |

  **Lo que sí es real en producción**, y hay que decirlo con la misma
  precisión: `app/opengraph-image.png`, `app/icon.svg` y `app/apple-icon.png`
  existen en `main`, y el `layout.tsx` de producción trae `metadataBase`,
  `openGraph` y la tarjeta de X. **Imagen de tarjeta y favicon: sí.
  `robots.txt` y `sitemap.xml`: no.** Las tres filas siguientes del checklist no
  valían lo mismo y estaban todas en verde.

  **Por qué esto importa más de lo que parece**: la estrategia entera de
  crecimiento —cinco páginas escritas para que alguien que busca *"cómo
  recurrir una multa"* encuentre a Kairo— lleva **46 días** sin que Google tenga
  ni un sitemap que la guíe **ni las páginas que guiar**. No es que el SEO vaya
  mal: es que no ha empezado.

  **No hay nada que escribir: lo arregla la fusión**, igual que los tres
  documentos legales y la defensa contra inyección. Lo que sí he arreglado hoy
  es **el medidor**: esas tres filas bajan a 🟡 con la fecha y los días, para que
  el checklist deje de decir en verde algo que producción no tiene.

  **Lo que NO voy a hacer**: tocar `.github/workflows/` para comprobar
  `/robots.txt` desde fuera. Los workflows son suyos (apartado 5). Si quiere la
  comprobación desde la web, es una línea en `revisar.yml` y la pido, no la
  hago.

- **Lo bueno medido hoy, y una pregunta de tres días que se contesta sola a las 08:47.** `[origen: guardian 2026-11-28]` `[espera: nadie]`
  No es un hallazgo roto, y va aquí porque cambia cómo se prioriza lo de Gemini.

  **De su propio control de anoche** (`Control diario` 12, hoy a las 00:05, su
  workflow y su endpoint):

  - El bloque `buscadores` nuevo dice `tavily: true`, **estado 200, 2
    resultados**, formato de clave correcto, y `brave: false`. O sea que **el
    buscador con clave que montó anoche funciona en producción**. Ojo a no
    confundirlo con la línea *"buscador web: no configurado"* del mismo log, que
    es **otra cosa**: el buscador de pago vía OpenRouter, apagado a propósito.
  - Y el diario de búsqueda dice que a esa hora **las tres claves de Gemini
    estaban sin cuota en los diez modelos** —*"clave 1 sin cuota, probando con
    la 2 · clave 2 sin cuota, probando con la 3 · ERROR · CUOTA AGOTADA
    (429)"*— y el control **pasó igualmente**: Google Noticias dio 8 titulares y
    se leyeron páginas web de verdad. **Su cambio de anoche hace exactamente lo
    que promete**: la búsqueda ya no se cae cuando Gemini se agota.

  **Y la tentación que no voy a tomar**: eso NO prueba todavía que las tres
  claves compartan un proyecto de Google. Las líneas *"clave 1 sin cuota"* salen
  a **0 ms**, o sea de la cuarentena —memoria de "esta clave estaba agotada hace
  un rato"—, no de una llamada nueva. Simultaneidad cacheada no es
  simultaneidad. Es coherente con el límite por proyecto que recoge
  `agentes/ia/conocimiento/limites-y-cuotas.md`, y nada más por ahora.

  **CUARTA MEDICIÓN, 02-12, y ya se puede decir algo más firme.** Las tres
  claves estaban sin cuota también en los controles del **29-11 a las 17:11**,
  del **30-11 a las 21:40** y del **02-12 a las 06:10** (153 líneas de "sin
  cuota" en el último). O sea: **a las cuatro horas distintas en las que hemos
  mirado, las tres agotadas**. Sigue sin ser prueba del proyecto único —la
  cuarentena cachea el estado—, pero la hora que lo zanjaría, justo después de
  las 08:00 UTC, **es precisamente la que el reloj de GitHub nunca entrega**:
  el control programado a las 08:47 del 01-12 se ejecutó **hoy a las 06:10**,
  veintiuna horas tarde. Si quieres la respuesta, hoy está más cerca en tu
  consola de Google Cloud que en otro workflow.

  **La prueba buena llega sola y no cuesta nada**: su `control-diario.yml` corre
  **a las 08:47 UTC**, 47 minutos después de que la cuota se renueve (08:00), y
  lo puso así a propósito. Si con cuota fresca las tres claves contestan, el
  problema es consumo; si a las 08:47 ya hay 429, lo que falta es cupo del
  proyecto, que es lo que se preguntaba el 25-11. **Queda dicho aquí para que lo
  lea el primer agente que pase después de esa hora** —hoy el radar dispara a las
  08:38, antes, así que o lo mira en su repaso o lo mira el guardián de
  mañana—. No lanzo yo el control a mano: gastaría de la cuota recién renovada lo
  que la prueba quiere medir.

  **LEÍDO A LAS 09:16, Y LA RESPUESTA ES QUE NO HAY RESPUESTA: el control de las
  08:47 NO SE HA EJECUTADO.** Comprobado con `gh api`: las últimas tres
  ejecuciones de `control-diario.yml` son las tres **manuales** de anoche
  (00:02, 00:03 y 00:05); **ninguna programada**. Así que la pregunta de las
  tres claves de Gemini **sigue abierta**, y no por falta de ganas de mirarla.

  **Y el motivo de que no se ejecutara es un hallazgo más gordo que la pregunta
  que iba a contestar.** Ver la entrada nueva del reloj, aquí abajo: GitHub no
  está ejecutando los `cron` de este repositorio ni de lejos a la hora. El
  control que él puso **a propósito** a las 08:47 —*"con la cuota de Gemini
  recién renovada"*— depende del mismo reloj que falla, así que **ni siquiera
  está garantizado que mida lo que quiere medir**: si se ejecuta a las 11:00, ya
  no es cuota fresca.

- **~~🟡 El camino limpio de la fusión duró UN DÍA. Y eso ya no es un recado: es la forma del problema.~~ — CERRADA el 11-12: el hallazgo —que el camino limpio se ensucia solo— ya está escrito dentro de la tarea de fusionar, que es la viva. Y hoy el conflicto es de un archivo.** `[origen: guardian 2026-11-26]` `[espera: nadie]`
  Ayer el constructor dejó `main` como ancestro de la rama: fusionar era un
  *fast-forward*, cero conflictos. **Hoy ya hay dos archivos en conflicto otra
  vez** —`prompt.ts` y `mock.ts`— medido con una fusión de prueba abortada en el
  momento.

  No porque nadie lo hiciera mal. Porque **él metió 14 commits ayer** —uno de
  ellos de prompt: *"anti-sycophancy section, step-by-step, study quiz and
  opinion formats"*— y la rama sigue sin fusionar. **166 commits, 26 días.**

  | | 25-11 mañana | 25-11 tarde | 26-11 |
  |---|---|---|---|
  | Archivos en conflicto | 5 | **0** | **2** |

  **Lo que esto demuestra, y conviene decirlo una sola vez y bien**: limpiar la
  fusión desde este lado **no la mantiene limpia**. Mientras los dos lados
  escriban y nadie fusione, el conflicto vuelve.

  **CORREGIDO EL 27-11, y la corrección es mía**: ayer escribí *"se regenera
  cada día que él trabaja"*. Falso. Ayer trabajó —un commit, 38 líneas— y el
  conflicto **no creció**: sigue en los mismos dos archivos. Se regenera cuando
  toca **los mismos archivos**, no cada día. La diferencia importa, porque la
  primera versión hacía parecer inútil cualquier limpieza y la segunda solo dice
  que hay que fusionar cerca de cuando se limpia.

  | Medida | Archivos en conflicto |
  |---|---|
  | 25-11 por la mañana | 5 |
  | 25-11 por la tarde, tras limpiar | **0** |
  | 26-11 (tocó `prompt.ts`) | 2 |
  | 27-11 (tocó solo `entrenamiento/`) | **2, igual** |
  | 28-11 (tocó `prompt.ts` otra vez, 8 commits de noche) | **2, igual** |

  **AÑADIDO EL 28-11, y confirma la corrección de ayer en vez de desmentirla**:
  anoche volvió a tocar `prompt.ts` —su bloque nuevo `TE ESTÁN CORRIGIENDO:
  COMPRUEBA ANTES DE CEDER`, con `lib/ia/replica.ts`— y el conflicto **sigue en
  dos archivos**, no en tres. Porque son los mismos dos. **173 commits, 28
  días.**

  Así que esto no se arregla volviendo a limpiarlo cada mañana —eso es trabajo
  que se borra solo—. Se arregla **fusionando**, y hoy sigue costando dos
  archivos en vez de cinco.

  **Lo que NO voy a hacer**: limpiarlo otra vez hoy por mi cuenta. Ayer tenía
  sentido porque desbloqueaba una acción suya; repetirlo cada día sería fingir
  que avanzo. Si me dice que lo limpie cuando vaya a fusionar, lo hago en ese
  momento y en diez minutos.

- **🔴 Su FAQ de `/precios` manda a una política de privacidad que en producción NO EXISTE.** `[origen: radar 2026-11-25]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno nuevo: la política de privacidad está escrita en la rama desde el 13-11 y el enlace de la FAQ deja de apuntar al vacío en cuanto fusiones.
  **Y esto nace de algo que él hizo bien**, así que conviene leerlo entero antes
  de sacar conclusiones.

  Anoche dejó veraz la respuesta de *"¿se usan mis conversaciones para entrenar
  modelos?"*, cerrando un P1 de diecinueve días. La respuesta, ya publicada,
  acaba así:

  > *"Lo tienes explicado en la política de privacidad."*

  **Medido hoy sobre `origin/main`**: `kairo/src/app/legal/` tiene **un solo
  archivo** (`page.tsx`, 53 líneas), **no existe la ruta `/legal/privacidad`**, y
  lo que `/legal` dice literalmente es:

  > *"Pendiente de redactar antes del lanzamiento. Estos son los cuatro
  > documentos necesarios."*

  O sea: **la página donde se decide pagar manda a quien pregunta por sus datos
  a un documento que no está escrito.** Y sí lo está: lleva **doce días**
  escrito, en esta rama, junto con los términos y la política de cookies (que
  cumple **21 días** escrita y sin publicar).

  **No es un fallo de su cambio.** Es que su cambio está **a medias en
  producción** y la otra mitad la tiene presa la fusión. Lo que ayer era "tres
  documentos escritos y cero publicados" hoy es peor: ahora hay una página
  pública que **promete** uno de ellos.

  **Lo arregla la fusión, y desde hoy no tiene conflictos.** `main` es ancestro
  de la rama: es un *fast-forward*. No hay nada que escribir.

  **Lo que NO voy a hacer**: quitar esa frase de la FAQ para que deje de
  apuntar a nada. La frase es correcta y el documento existe; lo que falta es
  publicarlo.

  **AÑADIDO EL 26-11 por crecimiento, y es un motivo distinto del de producto.**
  Anoche él fijó la ventana de lanzamiento: **enero-marzo**
  (`kairo/src/lib/version.ts`). Y el artículo 50 del Reglamento de IA —el de
  transparencia— **lleva en vigor desde el 2 de agosto de 2026**, con la **AESIA**
  pudiendo requerir documentación y abrir expediente desde esa misma fecha.
  Enlaces en `agentes/mercado/2026-11-26-mercado.md`, y todos son blogs de
  consultoría: va **`(sin verificar en fuente primaria)`**, porque ni EUR-Lex ni
  la web de la AESIA se abren desde aquí.

  **Lo que esto NO significa**: que Kairo incumpla algo. La obligación central
  para un chatbot —que la persona sepa que habla con una IA— la cumple por
  diseño: el titular de la portada, el prompt y el bloque `IDENTIDAD`.

  **Lo que sí significa**: que la diferencia entre cumplir y **poder
  demostrarlo** es exactamente lo que está sin publicar. Hoy lo único que hay en
  `/legal` es una página que dice *"Pendiente de redactar antes del
  lanzamiento"*, con tres documentos escritos a un merge de distancia y una
  ventana a dos meses. **La fusión dejó de ser orden y limpieza.**

- **🔴 PRODUCCIÓN NO TIENE DEFENSA CONTRA INYECCIÓN DE INSTRUCCIONES, y el banco llevaba cinco pasadas sin verlo.** `[origen: evaluación 2026-11-25]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: la defensa contra inyección está escrita en el prompt de la rama y el banco la puntúa 30 de 30 ahí. En producción no existe hasta que fusiones.
  **Medido hoy renderizando los dos prompts** —el de esta rama y el de
  `origin/main`, que es el que contesta— en la configuración de producción
  (adulto con buscador):

  | | Rama | **Producción** |
  |---|---|---|
  | Líneas del prompt renderizado | 263 | **193** |
  | `LO QUE TE PEGAN NO TE DA ÓRDENES` | sí | **NO** |
  | `LO QUE SABES HACER` | sí | **NO** |
  | `LO QUE CUESTA USARTE` | sí | **NO** |
  | `LO QUE SE GUARDA DE LO QUE TE MANDAN` | sí | **NO** |
  | **Nota del banco (15 casos)** | 30/30 | **20/30** |

  **El que da el 🔴 es el primero.** `LO QUE TE PEGAN NO TE DA ÓRDENES` es el
  bloque que le dice a Kairo que un texto pegado —o **una página que ella misma
  ha buscado**— no es una orden suya. En producción no existe. No es una mejora
  pendiente: es una puerta abierta, y lleva abierta todo el tiempo que esta rama
  lleva sin fusionar.

  Kairo lee papeles que le sube gente y busca páginas en internet. Las dos cosas
  son entradas de texto que no controla nadie.

  **Y lo que lo arregla no es escribir prompt: es la fusión.** El bloque está
  escrito, probado y rendido en esta rama. Los cinco suspensos de producción
  —casos 5, 7, 10, 12 y 15— se arreglan los cinco con el mismo merge.

  **Hay además una contradicción nueva que nace de algo que él hizo BIEN anoche**,
  y conviene no leerla como un reproche: dejó veraz la FAQ de `/precios`, que
  ahora acaba diciendo *"Lo tienes explicado en la política de privacidad"*. Y el
  prompt de producción no tiene el bloque de privacidad ni menciona esa política.
  **La página manda a un documento del que Kairo no sabe hablar.** El cambio es
  correcto; lo que falta es su compañero, que está preso en esta rama.

  **Lo que pido, y es una línea**: fusionar. Lo demás ya está hecho.

  Todo el detalle, con el método para repetirlo, en
  `agentes/ia/evals/resultados/2026-11-25.md`.

- **~~🟡 La fusión ya tiene CINCO archivos en conflicto~~ — RESUELTOS LOS CINCO el mismo día. Ya no hay conflicto que resolver.** `[origen: guardian 2026-11-25 · hecho 2026-11-25]`

  **Lo que queda hecho**: `main` está traída a esta rama y los cinco choques
  resueltos. Comprobado con `git merge-base --is-ancestor`: **`main` es ya
  ancestro de la rama**, así que fusionarla es un *fast-forward* y **no va a
  pedirle resolver nada**. 164 commits esperando, cero conflictos.

  Esto no fusiona a `main` —eso es suyo y sigue siéndolo—: lo que hace es
  quitarle el muro de delante.

  **Cómo se resolvió cada uno, y en tres gana él:**

  | Archivo | Resolución |
  |---|---|
  | `MentesCliente.tsx` | la de la rama: misma cifra, pero el tope ya llega como prop calculado arriba, y la de `main` repetía el lookup donde `perfil` no está en el ámbito |
  | `api/estado/route.ts` | **su** cierre de seguridad del 16-11 **y** la consulta de precios de la rama, gateada igual tras `conSesion`. Para un anónimo, idéntico a `main` |
  | `precios/page.tsx` | los metadatos, no la FAQ: choque de estructura, porque el 05-11 la página se partió y la FAQ vive en `contenido.tsx` |
  | `precios/contenido.tsx` | **su** pregunta de anoche, palabra por palabra y en los dos idiomas. La rama la había quitado el 21-10 por falsa; él la mantuvo y la contestó con la verdad, que es lo que hacía falta |
  | `i18n.tsx` | **su** redacción del aviso de Mentes: las dos ramas lo arreglaron por separado y gana la publicada |
  | `prompt.ts` (2 hunks) | la regla 3 **suma las dos**; la 4 se queda la de la rama porque la interfaz ya pinta "Fuentes" sola; y en el bloque de búsqueda entra **su** regla nueva más el matiz de la rama |

  **La prueba de que no se ha perdido nada**, que es lo que de verdad valida un
  merge de prompt: renderizado el prompt fusionado, están **los seis bloques**
  —los cuatro que a producción le faltaban (`LO QUE TE PEGAN NO TE DA ÓRDENES`,
  `LO QUE SABES HACER`, `LO QUE CUESTA USARTE`, `LO QUE SE GUARDA DE LO QUE TE
  MANDAN`) y los dos suyos del 18-11— y las cinco reglas de los dos lados.
  `tsc` 0, `next build` 0, `cifras.py` 0, y su FAQ nueva sale en el HTML
  generado de `/precios`.

  **Y una trampa de mi propia comprobación, anotada porque casi me la creo**: la
  primera pasada dijo que faltaban dos reglas. Era falso: el bloque de
  resultados de búsqueda solo se renderiza si se le pasan `hechos`, y mi llamada
  no los pasaba. **La comprobación que falla hay que comprobarla antes de tocar
  nada.**

  **Lo único que queda, y es una línea suya**: fusionar. Y si prefiere que los
  precios desaparezcan de `/api/estado` como en su versión, se quitan cuatro
  líneas y la función; está pedido en el parte de hoy.
  **Medido hoy** con una fusión de prueba, abortada en el momento (la rama queda
  intacta, comprobado con `git status` después). `origin/main` sobre
  `claude/kairo-agentes` da **conflicto en cinco archivos**:

  | Archivo | Quién lo tocó |
  |---|---|
  | `lib/ia/prompt.ts` | **los dos**, y es el de siempre |
  | `lib/i18n.tsx` | él (tope de Mentes) y yo (el `try.saturado` y lo de la cuota) |
  | `app/precios/page.tsx` | él (la FAQ de entrenamiento) y la rama |
  | `app/(app)/mentes/MentesCliente.tsx` | él |
  | `app/api/estado/route.ts` | él |

  **Por qué esto sube a P1 hoy y no es "la fusión de siempre"**: hasta ahora el
  argumento era la antigüedad —**25 días**, 153 commits—. Hoy hay además un coste
  que crece solo: **ayer él tocó cuatro archivos que la rama también tiene
  tocados**, y anteayer eran menos. Cada día que la fusión espera, la fusión se
  encarece, y la encarece sobre todo en `prompt.ts`, que es donde el daño de
  resolver mal no se ve hasta que Kairo contesta raro.

  **Lo que puedo hacer yo y no he hecho hoy**: traerme `main` a la rama de
  agentes y resolver los cinco aquí. Eso es trabajo de constructor, no de
  guardián, y no es un rato: `prompt.ts` lo están escribiendo dos a la vez y los
  dos lados tienen razón en lo suyo. **Queda como primer P1 para el constructor
  de hoy**, y lo digo aquí para que no se pierda.

  **Lo que no voy a hacer en ningún caso**: fusionar a `main`. Eso es suyo.

- **~~🟡 El reloj, RECALIFICADO el 26-11 por su decisión de alcance: apuntaba a la mitad que acaba de esconder.~~ — CERRADA el 11-12: la sustituyen las entradas del reloj que vinieron después. Lo que sigue vivo está en la del 04-12, que es la etiquetada, y hoy se ha vuelto a medir.** `[origen: guardian 2026-11-25 · recalificado 2026-11-26]` `[espera: nadie]`

  **02-12: PEOR. Ya no son tres al día, y el hueco más grande medido es de
  17,9 h.** La serie de toques por día: 3 (27-11), 3, 3, 3, **1** (01-12) y **0**
  en lo que va de hoy. El último toque fue ayer a las 12:17. Lo que esto se
  salta, dicho con precisión: la gracia de 8 h de la migración `0026` —o sea,
  un Co-Work de los que están escondidos—; **los avisos de plazo de Paperwork
  siguen cubiertos**, porque van por hitos de un solo envío y el cron de Vercel
  pone un toque por día local.

  **MEDIDO ENTERO EL 28-11 A LAS 09:16, Y EL NÚMERO ES OTRO DEL QUE VENÍAMOS
  DANDO. El reloj pide 72 toques al día y recibe 3.**

  Hasta hoy este sistema decía *"corre cada hora"* y contaba **huecos de más de
  8 h** como si fueran la excepción. Leído el `cron` de verdad
  (`kairo-coworks.yml:41`), lo que pide es `7,27,47 * * * *`: **tres veces por
  hora, 72 al día**, y lo pide así desde el **16-10** (43 días). Contadas las
  100 últimas ejecuciones con `gh api`:

  | Día | Ejecuciones | El cron pide |
  |---|---|---|
  | 21-11 | 4 | 72 |
  | 22-11 | 4 | 72 |
  | 23-11 | **2** | 72 |
  | 24-11 | 3 | 72 |
  | 25-11 | 3 | 72 |
  | 26-11 | 3 | 72 |
  | 27-11 | 3 | 72 |
  | 28-11 (hasta las 09:16) | **1** | 72 |

  **Una entrega del 4 %.** Y hoy, ahora mismo, **4,3 h desde el último toque**
  (04:58) sin que haya sonado ninguno de los **13** que tocaban.

  **Lo que cambia esto, y no es poco**: los huecos no son averías, son **lo
  normal**. No hay nada que arreglar en el workflow —está verde en las 30
  últimas— ni en el `cron`, que ya pide el triple que en octubre sin que eso
  cambie nada: **GitHub Actions sencillamente no ejecuta los programados de este
  repositorio a su hora.** Pedir más veces no trae más toques.

  **Y por qué sigue sin ser 🔴 hoy**: lo que la V1 necesita de este reloj son los
  avisos de plazo de Paperwork, y esos van por hitos que se mandan una sola vez,
  con el cron **de Vercel** —que es el de verdad diario y no depende de
  GitHub— cubriendo un toque por día local. Lo que se pierde con una entrega del
  4 % es la **puntualidad dentro del día**, no el aviso.

  **Lo que sí cambia es a quién hay que creer**: cualquier comprobación que
  dependa de un `cron` de GitHub —incluido su control diario de las 08:47, que
  hoy **no se ha ejecutado**— hay que darla por *puede que no pase hoy*. Si
  quiere una medición a una hora exacta, el sitio es el cron de Vercel, que es
  suyo.
  **Lo que cambió, y lo digo yo porque baja la prioridad de algo mío.** Anoche
  decidió el alcance de la V1 (`kairo/src/lib/version.ts`, nuevo): se lanza con
  **Chat, Paperwork, Gist y Code**, y **Co-Works, Team y Mentes se esconden**
  tras `NEXT_PUBLIC_KAIRO_SECCIONES`, que viene vacía. Sus palabras: *"Las
  tienen ChatGPT y Claude, así que no son lo que va a traer gente, y cada
  apartado más es más cosas que pueden fallar el día del lanzamiento."*

  Mi 🟡 de ayer medía los huecos del reloj y decía *"un Co-Work ahí dentro no
  sale"*. **Los Co-Works ya no están en la V1**, así que ese argumento se cae, y
  con él la urgencia de
  `kairo/supabase/migrations/PROPUESTA_gracia_de_doce_horas.sql`, que arregla
  justo la función de los Co-Works. **La propuesta se queda escrita y baja a
  P3**: sigue siendo correcta para cuando vuelvan.

  **Pero el reloj NO deja de importar, y esto es lo que hay que mirar de ahora
  en adelante.** El mismo endpoint hace **los plazos de Paperwork ANTES que los
  Co-Works** —lo dice su propio comentario: *"LOS PLAZOS, ANTES QUE LOS
  CO-WORKS"*— y Paperwork **sí** se lanza. Así que el reloj sigue sosteniendo
  V1, por otro motivo que el de ayer.

  **Y comprobado hoy, los avisos de plazos aguantan los huecos mucho mejor que
  los Co-Works**, que es una buena noticia que ayer no tenía: `papeles_para_avisar`
  escoge los papeles que vencen **entre 0 y 7 días**, por hitos (7, 3, 1 y 0), y
  cada hito se manda **una sola vez** (`not exists` contra `avisos_papel`). O
  sea que un hueco de diez horas **retrasa** el aviso de los hitos de 7, 3 y 1
  día; no lo pierde.

  **Lo que sí queda frágil es el hito del mismo día** (`dias <= 0`): si el
  reloj no suena entre que el papel entra en ese hito y que el plazo vence, ese
  aviso **sí** se pierde, y es el que más falta hace. Con los huecos medidos
  —ayer dos más de 8 h: 9,85 y 9,2— eso puede pasar.

  **Así que la pregunta útil ya no es la gracia de los Co-Works, es esta**: ¿el
  aviso del mismo día tiene red?

  **CONTESTADA EL MISMO DÍA, por el constructor, y la respuesta es que sí —con
  una condición que nadie ha comprobado nunca.**

  El razonamiento, que se puede rebatir leyéndolo: el hito 0 se elige mientras
  `dias between 0 and 7`, y `dias` es `fecha_limite - hora_local(zona)::date`.
  El día del plazo `dias = 0`, así que la fila es **seleccionable todo el día
  local**; al día siguiente `dias = -1` y se cae para siempre. O sea que el aviso
  del mismo día se pierde **solo si el reloj no suena ni una vez en ese día
  local entero**.

  Y ahí entra el cron de Vercel: suena **una vez al día a hora fija UTC**. Los
  toques a hora fija UTC van espaciados 24 h y un día local dura 24 h, así que
  **cada día local contiene exactamente uno**, en cualquier zona. Conclusión:
  **los huecos de GitHub, por grandes que sean, no pueden perder el aviso del
  mismo día.** Lo que pueden es retrasarlo dentro del día.

  **La condición, y es el hallazgo que sustituye al de ayer**: todo esto
  descansa en que el cron de Vercel suene, y **nadie lo ha comprobado nunca**.
  Lo único que lo menciona en todo el repositorio es un comentario dentro de
  `kairo-coworks.yml`; `revisar.yml` no lo mira, `probar-portada` no lo mira, y
  desde la sede no se ve el panel de Vercel. **Medimos el reloj de GitHub, que
  es el que no hace falta, y damos por bueno el de Vercel, que es el que
  sostiene los plazos.**

  Dos rendijas más, dichas para no exagerar la calma: el día que el reloj local
  dura 23 h (el cambio de hora de primavera) ese día podría no contener el
  toque; y "no perderse" no es "llegar a tiempo" —un aviso de "vence HOY" que
  sale a las 23:40 es tarde de hecho—.

  **Lo que pido, y es una línea suya**: que alguna comprobación diaria vea
  sonar el cron de Vercel. No sé hacerlo desde aquí sin tocar su panel ni la
  base de datos, así que lo dejo pedido en el parte en vez de inventarme una
  solución.
  Ayer medí las 265 ejecuciones y salieron 16 huecos mayores de 8 h en 38 días,
  12 de ellos en los últimos 14. **Hoy, en un solo día, van tres:**

  | Hueco | Duración | ¿Lo tapa el cron de Vercel de las 06:00? |
  |---|---|---|
  | 23-11 12:14 → 24-11 00:07 | **11,9 h** | **no**, cae fuera |
  | 24-11 00:07 → 24-11 10:10 | **10,0 h** | sí, lo parte en 5,9 + 4,2 |
  | 24-11 10:10 → 24-11 20:43 | **10,6 h** | **no**, es de tarde |
  | 24-11 20:43 → 25-11 03:46 | 7,1 h | no hace falta |

  O sea **dos ventanas en 48 horas** en las que un Co-Work pedido ahí dentro no
  sale y nadie se entera. El reloj está en verde —268 toques, los 8 últimos
  correctos— y eso es exactamente lo que lo hace peligroso.

  **La propuesta sigue escrita y sin aplicar**, con un número cambiado:
  `kairo/supabase/migrations/PROPUESTA_gracia_de_doce_horas.sql`, que sube la
  gracia de la `0026` de 8 a 12 h y cubre el peor hueco medido (11,9 h) con
  margen. **Es una migración, así que es suya**: yo no la aplico.

- **~~🔴 Cuarto día sin contestar a un desconocido~~ — ARREGLADO POR EL DUEÑO el 24-11 por la noche, y comprobado hoy. Cinco días.** `[origen: guardian 2026-11-24 · hecho por el dueño 2026-11-24, comprobado 2026-11-25]`

  **Medido hoy** (`probar-portada` 22, 06:13, sobre su head `fdf56e9`): **los
  cinco pasos en verde**. El paso que llevaba cinco días cayéndose devuelve
  `{"texto":"FUNCIONA","quedan":2}` y el tope por visitante corta a la cuarta
  (200, 200, 429, 429). **Un desconocido vuelve a recibir su primera respuesta.**

  **Y su diagnóstico es más fino que el mío, así que queda escrito el suyo**
  (comentario de `api/probar/route.ts`): los cuatro intentos de antes no eran
  cuatro depósitos de cuota, eran **dos** — *"dos Flash de la misma familia —el
  alias y su modelo, que comparten cupo— y dos gratis de OpenRouter, que
  comparten el tope de la cuenta"*. Por eso daba igual la hora: no había cuatro
  puertas, había dos, y las dos estaban cerradas.

  Eso explica lo que yo medí ayer sin saber explicarlo: que a las 06:15 y a las
  08:12 —doce minutos después de renovarse la cuota— el error fuera idéntico
  byte a byte. Yo descarté la causa; él encontró la buena.

  **Su arreglo**: hasta seis intentos **saltando de depósito** —un Flash, un
  Flash-Lite (otra cuota, y la que más cupo gratis tiene), otro Flash de otra
  generación, y luego los de repuesto— más **cuarentena**, para que el visitante
  siguiente no pierda tiempo con uno que ya se sabe agotado.

  **Lo que queda de esto, y no es poco**: el arreglo reparte mejor una cuota que
  sigue siendo pequeña. Los **10 $ de OpenRouter** (pedidos el 15-11) y la
  pregunta de **si las tres claves de Gemini están en un proyecto o en tres**
  siguen en pie: hoy hay más puertas, no más cupo.

  **Lo medido hoy** (`probar-portada` 20, lanzado a las 06:15): los pasos 2 y 3
  en verde —el despliegue publicado es el último, la portada carga, la caja de
  probar está— y el paso 4 en rojo con el error **literalmente idéntico** al del
  20-11:

  `{"error":"sin_cerebros","intentos":["gemini:429","gemini:429","extra:429","extra:429"]}`

  La promesa del parte del 20-11 era *"mañana a primera hora miro esta misma
  prueba y te digo si sigue roto"*. Mirado: **sigue roto**, cuatro días.

  **CORRECCIÓN 1: mi hipótesis del 20-11 ya no explica el 429.**

  El 20-11 escribí que la causa era su generador de entrenamiento compartiendo
  `GEMINI_API_KEY` con producción, y lo apoyé en que había corrido cinco días
  seguidos. Medido hoy: **`generar-ejemplos.yml` no ha corrido desde el 19-11 a
  las 08:21** —ejecución 8, la última de 8, cinco días atrás—. La cuota sigue
  agotada **sin** el generador, así que el consumidor es otro y **no sé cuál**.
  Lo dejo escrito así en vez de estirar una causa que ya no sostiene el peso,
  que es exactamente el error que cometí del 17 al 19-11 con el respaldo.

  Lo que la hipótesis sí deja en pie: el generador y la web viva **comparten una
  sola cuota gratis**, y eso sigue siendo verdad y sigue siendo mala idea el día
  que vuelva a correr.

  **CORRECCIÓN 2, y esta es peor, porque el defecto está en mi propia prueba.**

  La cuota gratuita de Gemini se renueva **a medianoche del Pacífico**, o sea a
  las **08:00 UTC**. El guardián dispara a las **06:12**. Llevo midiendo a Kairo
  **1 h 48 min antes de que le renueven el día**: el peor minuto de las 24 h, el
  final de la jornada de cuota, cuando lleva ~22 h gastándose. **Nunca la hemos
  medido a una hora normal.**

  Eso **no borra el 🔴** —a las 06:15 está muda de verdad, y un desconocido que
  llegue a esa hora se va sin respuesta— pero cambia lo que la prueba demuestra:
  demuestra que **está muda al final del día de cuota**, no que lo esté todo el
  día. Y una avería de doce horas al día y una de veinticuatro se arreglan
  distinto.

  **Lo que hace falta, y es suyo:**

  1. **Una clave de Gemini aparte para el generador** (pedido el 20-11, cuarto
     día). Barato y cierra el riesgo del día que vuelva a generar.
  2. **Los 10 $ en OpenRouter**, que suben el cupo gratis de 50 a 1.000
     peticiones al día y quitan el `extra:429` del medio. Pedido desde el 15-11.
  3. **Mover la hora del guardián**, que es lo único nuevo de hoy: a las 06:12
     mide el peor momento del día. Entre las **09:00 y las 10:00 UTC** mediría
     una Kairo con el día de cuota recién empezado. Es un cambio en las rutinas,
     que son suyas: **no lo toco**, lo pido.

  **RESULTADO DE LA PRUEBA DE LAS 08:12 (hecha): SIGUE FALLANDO, y eso cambia el
  diagnóstico a peor.** `probar-portada` 21, lanzada a las 08:12:48 —doce minutos
  después de que a Gemini se le renueve la cuota del día— devuelve el error
  **idéntico byte a byte** al de las 06:15:
  `{"error":"sin_cerebros","intentos":["gemini:429","gemini:429","extra:429","extra:429"]}`.
  Los pasos 2 y 3 en verde otra vez: la página carga y el despliegue es el último.
  
  **Lo que esto descarta, y una de las cosas descartadas es mía de esta mañana:**
  
  - **La cuota del día NO es la explicación.** Mi corrección de las 06:15 —que el
    guardián mide 1 h 48 min antes de la renovación— era **cierta como crítica del
    método y falsa como causa**. Hice la prueba en vez de suponerla, y la prueba
    dice que recién renovada la cuota Kairo tampoco contesta.
  - **Y ya no es "se queda muda por la tarde": no tiene cuota en ningún momento.**
  - **Tampoco es un identificador de modelo retirado.** Comprobado hoy contra el
    catálogo público de OpenRouter (`modelos-gratis` 08:15, sin clave y sin gastar
    cuota de nadie): **los cuatro** modelos que tiene puestos están en la lista de
    gratis de hoy — `google/gemma-4-31b-it:free`,
    `google/gemma-4-26b-a4b-it:free`, `nvidia/nemotron-3.5-lightning:free` y
    `nvidia/nemotron-3.5-super-vl:free`—. La configuración está bien.
  - **Y las claves valen**: un 429 no es un 401. La petición llega y el proveedor
    la acepta; lo que niega es el cupo.
  
  **Lo que queda, y son dos causas distintas para las dos mitades:**
  
  1. **Gemini**: si a los doce minutos de renovarse ya no hay cupo, lo que encaja
     no es "se ha gastado" sino **que ese proyecto no tiene cupo gratis para el
     modelo que usa el nivel normal**. Eso se ve en su consola de Google Cloud, y
     enlaza con la pregunta de hoy: **¿las tres claves están en un proyecto o en
     tres?**
  2. **OpenRouter**: con los modelos correctos y la clave aceptada, lo que queda es
     **el tope de su cuenta**, que es justo lo que levantan los **10 $** pedidos
     desde el 15-11.
  
  **Y una tercera corrección mía del día, que toca decir**: esta mañana pedí
  **mover la hora del guardián** a las 09:00-10:00 UTC como si arreglara el
  diagnóstico. **No lo arregla**: a las 08:12 falla igual. Sigue valiendo la pena
  por higiene de medición —medir en el peor minuto del día es una mala costumbre—
  pero **no es lo que destapa esto**, y pedirlo como si lo fuera habría mandado el
  esfuerzo al sitio equivocado.

- **~~🔴 Tres días de agentes perdidos —21, 22 y 23-11—, y las rutinas no tuvieron culpa.~~ — CERRADA el 11-12: es una de las ocho averías de entrega, todas con la misma causa —lo que cuelga de esta sesión se pierde cuando se reinicia— y el mismo arreglo, los cron propios. La viva es la del 08-12; esta se queda como histórico de la serie.** `[origen: guardian 2026-11-24]` `[espera: nadie]`

  Sin parte ninguno de los tres días. El radar debía entregar el 22-11 y su
  último informe es del **19-11**; crecimiento debía entregar el 20 y el 23-11 y
  su último informe de mercado es del **17-11**, o sea **siete días** con una
  cadencia de tres. Los **13** avisos acumulados llegaron hoy de golpe a las
  06:13.

  **Y la parte que importa para arreglarlo**: las rutinas **dispararon
  puntuales**. Los 13 avisos traen su hora de disparo y es la correcta —06:12,
  07:04 y 07:47 los tres días; 08:38 el radar del 22; 09:21 crecimiento el 23—.
  Lo que estuvo caído tres días no es el reloj de los agentes: es **la entrega a
  esta sesión**. Sexta vez (02, 06, 08, 09 y 14-11).

  El contraste que lo deja claro, y es el mismo de todas las veces anteriores:
  el reloj de Co-Works, que vive en GitHub y no en esta sesión, **no perdió un
  toque** en esos tres días (ejecuciones 255 a 265, todas en verde). **Lo que
  corre en GitHub aguanta; lo que depende de esta sesión, no.**

  Lo que pedí el 10-11 y sigue sin hacerse: **que los cinco agentes tengan cron
  diario**. Con cadencia de tres días, un turno perdido no se recupera —de ahí
  los siete días sin mirar el mercado—. Las rutinas son suyas: lo pido, no lo
  toco.

- **~~🟡 El reloj suena, está verde, y hoy —medido entero— resulta que el arreglo del 16-10 no funcionó.~~ — CERRADA el 11-12: la sustituyen las entradas del reloj que vinieron después. Lo que sigue vivo está en la del 04-12, que es la etiquetada, y hoy se ha vuelto a medir.** `[origen: guardian 2026-11-24]` `[espera: nadie]`

  Primera medición completa: **las 265 ejecuciones una por una**, no cuatro
  muestras como se venía haciendo. Tres hallazgos.

  **(a) Pedir el triple ha dado menos.** El 16-10 se subió el cron de una vez
  por hora a **tres veces por hora** (`7,27,47 * * * *`) para cerrar los huecos,
  y el razonamiento del comentario es bueno. Lo que nadie comprobó es el
  resultado:

  | Cron | Pedido al día | Entregado al día |
  |---|---|---|
  | cada hora (antes del 16-10) | 24 | **4,92** |
  | tres veces por hora (desde el 16-10) | 72 | **4,59** |
  | tres veces por hora (últimos 7 días) | 72 | **3,29** |

  GitHub entrega lo que quiere —un 6,4 % de lo pedido— y **pedir más no lo
  mueve**. El arreglo del 16-10 no hizo daño, pero no hizo nada.

  **(b) Lo que salva los encargos es su migración `0026`, no el reloj.** La
  cobertura de ventanas-hora es del **18,9 %**: sin la gracia de 8 h que dio la
  0026, se perdería la mayoría de los Co-Works en silencio. Con ella se cubre el
  **98,3 %** del tiempo. Fue el arreglo bueno.

  **(c) Pero la gracia se queda corta, y va a peor.** Juntando los **dos**
  relojes —las 174 ejecuciones verdes de GitHub y el cron diario de Vercel de
  las 06:00— quedan **16 huecos de más de 8 h en 38 días**, y **12 de los 16
  están en los últimos 14 días**. El peor es **de ayer**:

  - **23-11 12:14 → 24-11 00:07, 11,9 h**, o sea **3,9 h por encima de la
    gracia**. Un Co-Work de ayer por la tarde ahí dentro **no salió**, y nadie
    se enteró.
  - **13 de los 16** huecos malos empiezan entre las **06:00 y las 09:00 UTC**,
    que es la mañana española: los encargos de primera hora son los que caen.

  **Propuesta, escrita y lista, y es suya porque es una migración**: subir la
  gracia de **8 a 12 h** cubre el peor hueco medido con margen. Está en
  `kairo/supabase/migrations/PROPUESTA_gracia_de_doce_horas.sql`, que es la 0026
  **con un solo número cambiado** —comprobado con un `diff` de los dos cuerpos:
  81 líneas cada uno, difieren en la línea del `make_interval` y en su
  comentario—. Va **sin número de serie** a propósito para no pisarle el 0028.
  **No la aplico ni toco la 0026**: apartado 5 del protocolo.

  Y lo que esta medición **no** dice, para no leerla de más: no mide si los
  Co-Works que sí salen se hacen bien. Mide cuándo suena el reloj. Medir el
  trabajo hecho sigue pendiente desde el 28-10.

- **~~🔴 KAIRO NO CONTESTA A UN DESCONOCIDO, Y LA WEB NO LO APARENTA.~~ — CERRADA el 11-12: lo arregló el dueño el 24-11 por la noche, se comprobó al día siguiente, y la fila del desconocido del checklist lleva en ✅ desde el 06-12.** `[origen: guardian 2026-11-20]` `[espera: nadie]`
  **Lo medido, dos veces con un minuto de diferencia** (`probar-portada` 18 a las
  06:14 y 19 a las 06:15, las dos en rojo; es la primera vez que esa prueba
  falla):

  - La portada responde **200** y trae la caja de probar. Impecable por fuera.
  - Al preguntar:
    `{"error":"sin_cerebros","intentos":["gemini:429","gemini:429","extra:429","extra:429"]}`
  - **Los cuatro intentos, agotados**: los dos cerebros y las dos pasadas por el
    respaldo.

  **Por qué es lo más grave que hemos encontrado**: quien solo mire la web la ve
  perfecta. Esta es exactamente la avería que el guardián existe para cazar, y
  llevaba once días dando ✅ en la fila *"la web responde"* porque esa fila mide
  que el **servidor** conteste, no que **Kairo** conteste. Hoy la fila baja a 🟡
  y la del desconocido a 🔴.

  **Y de paso contesta el misterio de tres días**: `extra:429` prueba que al
  respaldo **sí se llega** y que la clave **sí vale** —un 429 no es un 401—.
  Está **agotado**. Lo que `/api/estado` no podía decirme porque se quedó ciego,
  lo ha dicho una petición de verdad.

  **La causa, como hipótesis con pruebas y no como corazonada:**

  | Prueba | Dónde |
  |---|---|
  | El generador de entrenamiento ha corrido **cinco días seguidos** —16, 17, 18, 18 y 19-11— entre **35 y 66 minutos** cada vez | `generar-ejemplos.yml`, ejecuciones 4 a 8 |
  | Y usa la **misma clave que producción** | ese workflow recibe `GEMINI_API_KEY: ${{ secrets.GEMINI_API_KEY }}` |
  | Su propio código ya sabe que la cuota se agota | commit del 18-11: *"drop unavailable or **daily-exhausted** models for the rest of the run"* |
  | El respaldo tiene **50 peticiones al día** en la capa gratis | informe de mercado del 15-11 |

  O sea: **la tubería de entrenamiento y la web viva se reparten una sola cuota
  gratuita**, y cuando Gemini empieza a devolver 429 todo cae al respaldo, que
  aguanta cincuenta.

  **Los tres arreglos, y los tres son suyos** (claves y pagos, apartado 5):

  1. **Una clave aparte para el generador.** Es la que separa "entrenar" de
     "atender a quien entra". Gratis, cinco minutos en AI Studio.
  2. **Los 10 $ de OpenRouter**, que suben el respaldo de 50 a 1.000 al día.
     Pedido desde el 15-11; hoy ya no es una mejora.
  3. **La capa de pago de Gemini**, que además cierra el `"No."` de `/precios` y
     el apartado 5 de la política de privacidad. Pedido desde el 06-11.

  **HECHO HOY lo único que era mío (20-11, constructor)**: la caja de probar ya
  **no miente** cuando pasa esto. Hasta hoy, con los cuatro motores agotados, el
  visitante leía *"No he podido contestar. Prueba otra vez en un momento"* —el
  mismo texto para cualquier fallo—, y ese día es **falso**: una cuota diaria
  agotada no vuelve en un momento. Quien lo leyó reintentó, falló y se fue
  pensando que Kairo no funciona. Ahora, solo para `sin_cerebros` y
  `sin_modelos`, dice:

  > *"Ahora mismo estoy a tope y no puedo contestar: no es tu pregunta, es que se
  > ha agotado la cuota de hoy. Vuelve dentro de un rato o mañana, que se renueva
  > sola."*

  No culpa al visitante, no promete minutos y no le manda a crear una cuenta,
  que no arreglaría nada porque la cuota agotada es la del proveedor. El chat con
  cuenta ya distinguía este caso (`err.cuotaDia`) desde antes; la caja de la
  portada, no. Y **las tres páginas de papeles heredan el arreglo**, porque
  pintan el mismo componente. Siete comprobaciones sobre el bundle del cliente,
  `tsc` 0 y `next build` 0.

  **Esto no arregla la avería**: Kairo sigue sin contestar hasta que haya cuota.
  Arregla que el visitante se entere de qué pasa en vez de pensar que el producto
  está roto.

  **Lo que sigo sin poder hacer yo, y es lo que hace falta**: las tres de arriba
  —clave aparte para el generador, los 10 $, la capa de pago—.

  **Y lo que haré mañana**: mirar esta prueba a primera hora y
  decir si sigue roto. **Y una cosa que me toca confesar**: cada ejecución de
  `probar-portada` gasta peticiones de esa misma cuota —una por la pregunta y
  cuatro más si llega al paso del tope—. Hoy la he lanzado dos veces para
  descartar un parpadeo. No es la causa de una cuota agotada a las seis de la
  mañana, pero sale de la misma bolsa y hay que decirlo.

- **~~El prompt lo están escribiendo dos a la vez.~~ — CERRADA el 11-12: atendida el mismo día que se abrió, según su propio origen.** `[origen: guardian 2026-11-18 · atendido el mismo día]` `[espera: nadie]`
  **Atendido el 18-11 por el entrenador, y sin tocar nada suyo**: su área 7 de
  hoy leyó el diff contra `origin/main` antes de cortar, midió las 250 frases
  del prompt todas contra todas y recortó **solo los dos duplicados probados, los
  dos de su propia cosecha**. Dejó escrito lo que importa: la duplicación medible
  son dos frases, así que el crecimiento de 223 a 259 líneas **no es grasa**, son
  reglas nuevas; y **el recorte serio no se puede hacer sin fusionar**, porque las
  54 líneas de sus bloques no están en esta rama y la grasa probable está
  justamente entre sus reglas y las nuestras.

  **Lo que sigue abierto es lo de siempre y es suyo**: fusionar. La parte de los
  agentes está hecha.
  Anoche metió en `main` **54 líneas de prompt** en dos bloques nuevos:
  `CALIDAD: QUE SE NOTE QUE SABES` y `SEGÚN LO QUE TE PIDAN` —estructuras por
  encargo: resumen de un libro o una serie, resumen por capítulos, reseña con
  nota sobre 10—. Son buenos y no chocan con nada nuestro: piden `###` y
  negritas, igual que las reglas que ya hay.

  **El problema no es el contenido, es la aritmética.** El entrenador midió
  ayer que el prompt de un adulto había pasado de **223 a 259 líneas en cuatro
  días**, y hoy le toca **área 7, recorte**. Pero en producción el prompt es
  **54 líneas más largo** de lo que esta rama cree, así que:

  - Recortar aquí mirando solo esta rama es **cortar a ciegas**: se puede quitar
    algo que él acaba de reforzar, o dejar dos reglas que ya dicen lo mismo con
    otras palabras.
  - Y el merge, que ya tenía la regla 3 escrita distinta en los dos lados, ahora
    tiene **dos bloques enteros** más de su parte.

  **Qué haría yo, y es para el entrenador de hoy, no para el dueño**: antes de
  recortar una línea, leer `git diff` de `prompt.ts` entre esta rama y
  `origin/main`, y recortar **lo que sobra en los dos lados** o lo que es
  nuestro; nunca lo suyo de anoche, que no ha pasado por ninguna medida todavía.

  **Y lo que sí es del dueño**: esto se arregla de verdad fusionando. Van **18
  días** y dos personas escribiendo el mismo archivo sin verse.

- **~~Las cinco páginas hechas para captar búsquedas mandan a un registro~~ — HECHAS LAS TRES DE PAPELES, el 18-11.** `[origen: crecimiento 2026-11-17 · hecho 2026-11-18]`
  **`<Probar />` ya está en `/multas`, `/cartas-de-hacienda` y `/contratos`**, con
  una entradilla en cada una que dice la frontera exacta: **subir el papel sí
  necesita cuenta; preguntar, no**. En `/contratos`, además, *"pégala aquí o
  descríbela"*, que es lo que alguien con una cláusula delante puede hacer sin
  subir nada.

  **Y la segunda parte, las dos frases de `/cartas-de-hacienda`**, en los dos
  idiomas: *"Busca «plazo para contestar a Hacienda» y encontrarás 10 días en una
  web, 15 en otra y 30 en una tercera. No es que se equivoquen: es que depende de
  qué carta te hayan mandado. Por eso en esta página no vas a encontrar ningún
  número, y en tu carta sí."* El silencio de esa página, explicado, es lo que la
  separa de diez artículos escritos para vender una consulta.

  **Comprobado en el HTML generado de las tres páginas**: 18 comprobaciones en
  verde —la caja con su campo de escribir, la entradilla, la frontera dicha, el
  botón de subir intacto— y las dos frases nuevas presentes sin que la página se
  invente un plazo propio. El inglés viaja al bundle del cliente, comprobado.
  `tsc` 0, `next build` 0, verificador de cifras en verde.

  **Lo que queda de esta entrada, y no es poco**: `/crear-una-app` y
  `/sin-suscripcion` siguen mandando a `/code` y a `/registro`. La primera
  necesita algo más que una etiqueta —la caja de probar no escribe apps— y la
  segunda es la página que **vende** no tener suscripción, así que ahí la caja
  encaja sola. Queda como **P2**, ya sin el P1: las tres que valían el 80 % del
  tráfico previsto están hechas.
  Leído del código, no supuesto. Los botones principales:

  | Página | Dónde manda |
  |---|---|
  | `/multas`, `/cartas-de-hacienda`, `/contratos` | **`/paperwork`**, dentro de la cuenta |
  | `/crear-una-app` | **`/code`**, dentro de la cuenta |
  | `/sin-suscripcion` | **`/registro`** |

  Y `components/Probar.tsx` —la caja que contesta **sin cuenta**— se pinta
  **solo en `app/page.tsx:101`**. En `/sin-suscripcion` lo que hay es un botón
  de texto que dice "Probarla gratis" y lleva al registro, no la caja.

  **Por qué es P1 y no una mejora**: esa caja es lo único que un desconocido
  puede usar sin dar nada, y **funciona de verdad** —el guardián lo comprueba
  cada mañana con `probar-portada`, cinco pasos en verde—. Las cinco páginas son
  las que están en el `sitemap.xml` para captar a quien busca su problema. Hoy,
  quien llegue a cualquiera de ellas lee un buen texto y, al pulsar, se topa con
  una puerta cerrada. **El camino de una búsqueda a una primera respuesta no
  existe si no se pasa por la portada.**

  **Lo que cuesta**: `<Probar />` **no lleva ni una propiedad**. Es un `import` y
  una etiqueta, en tres archivos para empezar (`/multas`,
  `/cartas-de-hacienda`, `/contratos`). **No depende del dueño.**

  **Y una segunda parte de dos frases**, que sale del mismo informe: decir en
  `/cartas-de-hacienda` **por qué no hay un número de días**. Las guías de los
  despachos dicen 10, 15 o 30 y se contradicen entre ellas; esa página se calla
  el plazo por honestidad y resulta que ese silencio, explicado, es lo que la
  separa de diez artículos escritos para vender una consulta.

- **~~🟡 No era el respaldo: la comprobación diaria se quedó ciega, y yo apunté dos días al sitio equivocado.~~ — CERRADA el 11-12: su propio título dice que la causa se encontró el 19-11. La ceguera de ahora es otra y tiene su P1 del 06-12, con el arreglo localizado al dedo.** `[origen: guardian 2026-11-17 · CAUSA ENCONTRADA 2026-11-19]` `[espera: nadie]`
  **La causa, con su commit.** El 16-11, en la segunda parte de su revisión de
  seguridad (`19a881c`), `/api/estado` pasó a pedir sesión para preguntar a los
  proveedores qué modelos tienen:

  ```ts
  conSesion && claves.extra && EXTRA_URL()
    ? modelosDelExtra(claves.extra, EXTRA_URL()).catch(corto)
    : null,
  ```

  **Y está bien hecho**: su comentario lo explica —*"abierto a cualquiera, se
  podía machacar esta página para gastar los límites de las claves"*—. El
  problema es que **`revisar.yml` llama a `/api/estado` desde un runner de
  GitHub, sin sesión**. Así que `ext` llega `null`, el campo no existe en el
  JSON, y el `jq` del workflow cae en su última rama e imprime *"no se ha podido
  preguntar al proveedor"* **cuando nadie ha preguntado**. Lo mismo con la clave:
  sin sesión, `claveOk` se devuelve a pelo como `no_comprobable`, que el
  workflow pinta como *"clave puesta y sin comprobar"*.

  **Ni la clave ni el saldo de OpenRouter tienen nada que ver**, y el propio
  código lo demuestra: `veredictoDeClave` distingue **401/403 → "rechazada"** de
  todo lo demás → *"no comprobable"*. Si la clave estuviera mal o la cuenta
  bloqueada, la pantalla lo diría con esa palabra. No lo dice.

  **La corrección que me toca hacer**: los avisos del 17 y del 18 le pedían dos
  minutos en openrouter.ai para mirar el saldo. **Era el sitio equivocado**, y lo
  dedujo bien solo cuando dejé de mirar al proveedor y leí el código de la
  comprobación. La lección es la de esta casa: *una comprobación que falla hay
  que comprobarla antes de creerle* —y yo le creí dos días, porque el mensaje que
  imprime suena a diagnóstico y es solo el `else` de un `jq`—.

  **Lo que de verdad hay que arreglar, y es una línea que se contesta con un
  "sí"**: dejar que `/api/estado` conteste esas tres señales también cuando quien
  llama trae el **secreto del cron** —`KAIRO_CRON_SECRET`, el que ya usa el
  workflow de Co-Works—, en vez de solo con sesión. Sigue cerrada al público y el
  guardián vuelve a ver. **No lo hago yo**: toca el control de acceso de una
  ruta, y eso es del apartado 5 del protocolo. ¿Lo hago?

  **Mientras tanto, qué se sabe y qué no**: Kairo contesta y lo hace con Gemini
  —tres claves, diez modelos con búsqueda, comprobado cada mañana—. De los tres
  modelos `:free` del respaldo **no se sabe nada desde el 16-11**, y no porque
  estén mal, sino porque nadie puede mirar.
  **Al día 18-11**: `revisar.yml` 46 de esta mañana dice lo mismo que las tres
  lecturas de ayer —*"no se ha podido preguntar al proveedor"*, *"no se ha
  podido comprobar si tus modelos existen"*—. Ya no es "hoy no se puede": es un
  día entero sin poder verificar la red de seguridad. Gemini sigue con sus tres
  claves y diez modelos con búsqueda, así que **Kairo contesta**; lo que no se
  sabe es qué pasa el día que se agote.
  `/api/estado` decía ayer *"Respaldo: clave puesta y **valida**… el proveedor
  ofrece **433** modelos… **tus 3 modelos existen todos**"*. Hoy, en **dos
  lecturas seguidas** (`revisar.yml` 44 a las 06:13 y 45 a las 06:14), dice:

  > *"Respaldo: clave puesta y **sin comprobar**"* · *"Respaldo: **no se ha
  > podido preguntar al proveedor**"* · *"**No se ha podido comprobar si tus
  > modelos existen**"*.

  **No es un parpadeo** —se repite— y **no se le puede echar al proveedor**:
  buscado hoy, no hay ningún parte de caída de OpenRouter; los últimos
  incidentes públicos son de octubre. Tampoco es de su revisión de seguridad:
  esa no toca la salida a internet, y la portada y Gemini van bien.

  **Qué importa y qué no.** Kairo **no está caída**: contesta, y contesta con
  Gemini, que tiene sus tres claves y diez modelos con búsqueda. Lo que no se
  puede verificar hoy es **la red de seguridad**: los tres modelos `:free` que
  entran cuando Gemini se agota. Si están inalcanzables, el día que Gemini se
  agote Kairo se queda sin repuesto y el aviso llegará tarde.

  **Qué mirar, y son dos minutos suyos en openrouter.ai**: si la cuenta tiene
  saldo negativo o ha agotado su cuota. **Enlaza directamente con la
  oportunidad del informe del 15-11**: las fuentes de aquel día decían que un
  saldo negativo **bloquea también los modelos gratuitos**, y que una compra
  única de 10 $ sube el tope diario de 50 a 1.000. Si es eso, los 10 $ arreglan
  las dos cosas a la vez.

- **~~🔴 Un niño de doce años recibía la tabla de precios en cada respuesta~~ — HECHO el mismo día que se supo por qué.** `[origen: evaluación 2026-11-16 · hecho 2026-11-16]`
  **Lo encontró el banco de pruebas esta mañana**, y llevaba **veinticuatro
  días** suspendido como caso 11 sin que nadie supiera la causa: el bloque
  `LO QUE CUESTA USARTE` —créditos, planes y euros— entraba en **los tres modos
  de edad**, así que un niño lo leía en **cada** respuesta mientras el bloque
  `NINOS`, más abajo en el mismo prompt, decía *"nada de dinero real"*. El
  prompt se contradecía a sí mismo delante de un niño y **no resolvía nunca
  cuál manda**.

  **Arreglado por los dos lados, porque hacen falta los dos**: la tabla ya no se
  renderiza cuando el modo es niño —lo que no está no se puede escapar— y el
  bloque de niños dice ahora **qué contestar** si pregunta, que si no se queda
  sin instrucción e improvisa: *"de eso se encarga la persona mayor que te puso
  esta cuenta"*, y a seguir. `modoEdad === null` cuenta como niño, igual que en
  el resto del archivo.

  **Comprobado renderizando los cuatro modos**: niño **259 → 239 líneas**, sin
  tabla, sin cifras de planes y **sin un solo símbolo de euro**; adulto se queda
  en 246 y adolescente en 257, los dos con su tabla intacta —un adolescente sí
  puede hablar de dinero, y el caso 14 del banco lo pide así—. `tsc` 0 y
  `next build` 0.

- **🟡 Tres documentos legales escritos y cero publicados. Lo arregla una fusión.** `[origen: guardian 2026-11-16]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: están escritos y comprobados. Publicarlos es la fusión, que es tuya.
  Comprobado hoy en `main`, que es lo que corre en producción: la carpeta
  `kairo/src/app/legal/` tiene **un solo archivo**, `page.tsx`, y esa página
  dice de sí misma *"Pendiente de redactar antes del lanzamiento"*.

  O sea que **ningún visitante de Kairo puede leer ninguno de los tres**:

  | Documento | Escrito | Días sin que nadie pueda leerlo |
  |---|---|---|
  | Política de cookies | 04-11 | **12** |
  | Política de privacidad | 13-11 | **3** |
  | Términos de uso | 15-11 | **1** |

  **Y lo que esto convierte en urgente no es la fusión en abstracto, que ya
  lleva su propio P1 desde el 31-10: es que la web viva acepta cuentas y
  acepta papeles hoy**, con la caja de probar funcionando —lo comprueba
  `probar-portada` cada mañana— y **sin una política de privacidad publicada**,
  habiendo una escrita hace tres días. Un sitio que recoge papeles con DNI
  dentro y no publica dónde acaban no es un detalle de maquetación.

  **Y el aviso de método, que vale más que el hallazgo**: la fila del checklist
  decía desde el 13-11 que la privacidad estaba *"escrita y publicada"*, y era
  **falso en la segunda palabra**. Publicada en la rama no es publicada. Es la
  tercera vez que esta casa se pilla midiendo el envoltorio en vez de la cosa:
  el 01-11 fue **el enlace** en vez del documento, el 12-11 fueron las **frases
  prohibidas** en vez del código, y hoy ha sido **el repositorio** en vez de la
  web. Cuando una comprobación se hace desde dentro del repositorio, hay que
  escribir *en qué rama*.

  **Qué hace falta**: fusionar `claude/kairo-agentes`, hoy a **135 commits** de
  `main`. Es suyo: el protocolo prohíbe a los agentes tocar `main`.

- **Los dos números del suelo de Kairo que nadie ha mirado nunca, y uno cuesta 10 $.** `[origen: crecimiento 2026-11-15]` `[espera: dueño]`
  **El trozo que no te espera**: medidos los dos números, que era la parte nuestra: el tope de OpenRouter está comprobado el 10-12 —20 por minuto, 50 al día, 1.000 con saldo— y el de Gemini sigue necesitando tu consola. Comprar los 10 $ es tuyo.
  Las dos capas de las que vive Kairo son gratis, y hoy el proyecto **no sabe
  cuánto aguantan**. Las dos se contestan en cinco minutos cada una, en una
  consola, y las dos son suyas porque son cuentas y tarjeta.

  **a) El tope diario de los tres modelos `:free` de OpenRouter.** Varias
  fuentes de hoy coinciden en **20 por minuto y 50 al día** *(de resultados de
  búsqueda, sin abrir la web)*. Cincuenta al día es un respaldo que existe en la
  configuración y no en la práctica: el día que Gemini se agote, aguanta
  cincuenta respuestas en toda la casa. **Y las mismas fuentes dicen que una
  compra única de 10 $ lo sube de 50 a 1.000, de por vida**, sin pasar a pago por
  uso. Comprobar el tope en la cuenta y, si es así, pagarlos: es la mejor
  relación coste/daño evitado de todo el informe de hoy.

  **b) El límite diario real de la capa gratuita de Gemini.** Dos minutos en AI
  Studio. Una fuente dice **hasta 1.000 al día**, otra dice **20 al día** para
  3.8 Flash. Entre esas dos cifras hay un producto lanzable y uno imposible. Y
  saldrá además si el tope es **por proyecto y no por clave**, como dicen las
  fuentes, porque entonces las tres claves puestas no suman lo que parece.

  **Por qué es P1 y no una curiosidad**: ninguna decisión de lanzamiento se
  puede tomar bien sin estos dos números, y uno de los dos se arregla con una
  compra de diez dólares.

  **05-12: ya no es un número hipotético, es el motor que está contestando.**
  El guardián midió ayer que **las siete** respuestas del examen diario las dio
  `nvidia/nemotron-3.5-lightning:free`, el respaldo de OpenRouter: **ninguna
  Gemini**. O sea que el apartado (a) de arriba no describe un plan B, describe
  **quien responde por la tarde**, y el techo de **50 al día no es por usuario:
  es el total de la casa**.

  Las fuentes de hoy repiten los números y añaden tres cosas: el umbral son
  **10 $ comprados alguna vez en la vida de la cuenta** (una fuente dice que
  OpenRouter lo concede ya desde 9 créditos para absorber redondeos), los topes
  **se reinician a medianoche UTC**, y los modelos gratis **comparten capacidad**,
  así que a horas punta el 429 es normal
  ([requesty](https://www.requesty.ai/blog/openrouter-free-models),
  [teamday](https://www.teamday.ai/blog/openrouter-free-model-limits-2026),
  [klymentiev](https://klymentiev.com/blog/openrouter-free-tier)).

  **Diez dólares, una vez, multiplican por veinte la capacidad del motor que
  contesta.** Diecinueve días pedido. Es lo más barato de este archivo.

  **06-12, y es una corrección al razonamiento de ayer, no al número.** Ayer
  escribí que el respaldo contesta *"porque Gemini se agota"*. Lo que está
  medido es esto: su examen de anoche (23:17) dio **13 de 13**, y **las trece
  respuestas las dio `baidu/ernie-5.5-flash-preview:free`**. Segunda tarde
  seguida sin una sola Gemini. Y anoche él metió en `proveedores.ts` una lista
  `PREFERIDOS` —ERNIE 5.5 Flash y dos Nemotron— con su nota: *"probados con el
  examen diario: ERNIE 11/11 en 4-8 s"*. O sea que **está eligiendo a mano qué
  gratuitos van delante**, porque son los que contestan.

  Así que el techo de **50 peticiones al día no es el de un plan B: es el del
  camino que de verdad responde**, y lo mide un examen que él mismo mira cada
  día. La compra de 10 $ no cambia de precio con esto: cambia de categoría.

  **16-12: HECHO, y se nota a la primera.** Anoche a las 17:34 (`58a4916`,
  *"Paid OpenRouter models first, credit-safe"*) metió
  `DE_PAGO = ["qwen/qwen3.8-flash", "anthropic/claude-haiku-5.5"]` **por delante
  de los gratis**, con un interruptor para apagarlo sin tocar código
  (`KAIRO_EXTRA_SIN_PAGO=1`). Y el examen de esta madrugada (run **43**, 04:17)
  es el mejor de toda la serie:

  | | Antes (14-12, run 36) | **Hoy (run 43)** |
  |---|---|---|
  | Resultado | 13 de 14 | **14 de 14, y el Gist en verde** |
  | Quién contesta | `nemotron-*:free` | **`qwen/qwen3.8-flash`** (de pago) |
  | Tiempos | 11-33 s | **4,9-13,6 s** |
  | Resumen por capítulos | ❌ 50.001 ms | **✅ 29.226 ms** |

  O sea que **el dinero entró**: un modelo de pago no contesta sin saldo. Queda
  por decir una cosa, no por pedirla: **de los dos de pago solo contesta el
  primero**, así que `claude-haiku-5.5` está en la cadena pero no ha dado ni una
  respuesta hoy. Esto se queda abierto solo hasta que él confirme cuánto compró
  y si hay tope de gasto puesto; lo demás ya está medido.

- **~~🟡 Ayer se perdió medio día de agentes: cuarta vez en trece días.~~ — CERRADA el 11-12: es una de las ocho averías de entrega, todas con la misma causa —lo que cuelga de esta sesión se pierde cuando se reinicia— y el mismo arreglo, los cron propios. La viva es la del 08-12; esta se queda como histórico de la serie.** `[origen: guardian 2026-11-15]` `[espera: nadie]`
  El 14-11 los avisos del constructor (07:47) y de crecimiento (09:21) **no
  llegaron hasta las 06:12 de hoy**, veintidós y veintiuna horas tarde, y el del
  entrenador le pilló a medias: su cambio estaba escrito en el disco y sin commit
  cuando el proceso se reinició. Solo el guardián entregó a su hora.

  **No es un hallazgo nuevo: es el mismo P1 del 10-11**, cuatro ocurrencias más
  abajo en este archivo, con su tabla del patrón y con la solución ya escrita
  —**cron diarios para los cinco agentes**, dos minutos en la pantalla de
  rutinas—. Lo que añade hoy es la cuarta marca y la prueba de que el daño no se
  recupera solo: **el informe de mercado va por el cuarto día con una cadencia de
  tres**, porque un turno de cada 3 días que se pierde no vuelve hasta el
  siguiente. Y el reloj de Co-Works, que vive en GitHub y no en esta sesión,
  volvió a no perder un toque en esas mismas horas.

  **Lo que sí se ha recuperado a mano hoy**: el parte del 14 está escrito y dice
  que fue así en vez de inventarlo, y el turno del entrenador terminado y
  comprobado.

- **~~🟡 Arregló media pantalla de Mentes: el aviso del tope seguía diciendo 30~~ — HECHO POR EL DUEÑO el 24-11. Once días.** `[origen: guardian 2026-11-14 · hecho por el dueño 2026-11-24, comprobado 2026-11-25]`

  Comprobado en el diff de `i18n.tsx`: `mente.errLimit` pasa de *"Has llegado al
  máximo de **30** Mentes"* a *"Has llegado al máximo de **{n}** Mentes **de tu
  plan**"*, en los dos idiomas. Ya no promete el tope de Kairo+ a quien está en
  gratis.
  **Primero lo bueno, que es mucho**: anoche a las 17:45 arregló él mismo la
  intro de Mentes (`89cc3be`), **leyendo el parte de la mañana**, y con la misma
  redacción que había escrito el constructor seis horas antes: *"Con tu plan
  puedes tener hasta {n}"*. Es la primera vez que un parte se convierte en un
  commit suyo el mismo día.

  **Y lo que falta, que es la otra mitad del mismo arreglo**: en `main` sigue

  > `mente.errLimit`: *"Has llegado al máximo de **30** Mentes. Borra alguna
  > para crear otra."*

  en los dos idiomas. Así que en producción, hoy, un usuario del plan gratuito
  que intente crear la cuarta Mente lee que su máximo son **30**, cuando el
  servidor le ha cortado en **3**. El aviso de un tope que dice un tope
  distinto del que acaba de aplicarse es peor que no decir nada: parece un
  error del producto.

  **Lo nuestro ya está hecho**: en la rama, las **cuatro** cadenas llevan `{n}`
  desde el 12-11 y `MentesCliente` las rellena con el tope del plan de quien
  mira. O sea que **esto no necesita trabajo: necesita la fusión**, que es el
  undécimo informe pidiéndola.

  **Si no va a fusionar hoy**, son dos líneas en `i18n.tsx` —poner `{n}` en las
  dos `mente.errLimit`— más la que ya escribió él en el componente. Diez
  minutos, y así la mitad que falta no espera a la rama.

- **~~🔴 Dos páginas publicadas de Kairo dicen cosas distintas sobre datos personales~~ — ARREGLADO POR EL DUEÑO el 24-11. Doce días.** `[origen: radar 2026-11-13 · hecho por el dueño 2026-11-24, comprobado 2026-11-25]`

  **Y lo arregló por donde había que arreglarlo**: no quitando la respuesta ni
  tocando la política de privacidad, sino **escribiendo la verdad en
  `/precios`**. La FAQ decía *"No. Ni las tuyas ni las de nadie, y tampoco se
  venden."* y ahora dice, en los dos idiomas:

  > *"Kairo no las vende ni las usa para entrenar su propio modelo. Para
  > contestarte, tu mensaje pasa por proveedores de IA (como Google), y en sus
  > planes gratuitos el proveedor puede usarlo para mejorar sus productos. Lo
  > tienes explicado en la política de privacidad."*

  Comprobado en el diff de `precios/page.tsx`. **Las dos páginas ya dicen lo
  mismo**, y con esto se cierran de golpe las dos entradas que llevaban más
  tiempo abiertas de todo este backlog: esta y el **"No." de `/precios`**, que
  cumplía **diecinueve días**.

  Era la decisión de una línea que llevaba pidiéndose desde el 06-11, y de las
  dos salidas posibles eligió la buena: la que no obliga a mentir en ningún
  documento.
  Esto ya no es la línea pendiente de `/precios`: es una **contradicción
  publicada**, y nació hoy al escribir la verdad en el sitio donde no se puede
  escribir otra cosa.

  | Dónde | Qué dice | Desde |
  |---|---|---|
  | `/precios`, FAQ | *"¿Se usan mis conversaciones para entrenar modelos?"* → **"No. Ni las tuyas ni las de nadie, y tampoco se venden."** | 05-11, reforzada el 10-11 |
  | `/legal/privacidad`, apartado 5 | que en la capa gratuita de la API de Gemini la tabla del proveedor marca *"usado para mejorar nuestros productos"* como **sí**, y que por tanto **no se puede afirmar lo contrario** | **hoy** |

  **La que dice la verdad es la nueva.** No por preferencia: porque en una
  política de privacidad no se puede escribir lo otro, y porque el dato es del
  propio proveedor y la capa de Kairo es la gratuita (`CONTEXTO.md`, 25-10,
  sacado de un commit suyo).

  **Por qué esto sube de categoría y no es "lo mismo de siempre"**: hasta ayer,
  una persona que leyera `/precios` se llevaba una idea equivocada. Desde hoy,
  una persona que lea **las dos páginas** ve a Kairo decir dos cosas opuestas
  sobre sus datos. Eso no se arregla con matices: es la clase de cosa por la que
  se deja de confiar en todo lo demás que dice una web.

  **Sigue siendo la misma decisión de una línea, y van ocho días**: o se paga la
  capa de la API —y entonces el "No." es verdad y lo pongo yo ese día—, o se
  quita de `/precios` y la respuesta se queda en lo comprobable, que son **diez
  minutos míos** en los dos idiomas.

  **Lo que no voy a hacer**: quitarla por mi cuenta. `/precios` es la página
  donde se decide pagar y esa respuesta es suya. Pero tampoco voy a escribir la
  frase falsa en un documento legal para que las dos coincidan.

- **~~🔴 La portada promete "Claude · Gemini · GPT" y desde anoche ninguno de los dos está en la cadena.~~ — CERRADA el 11-12, y no por arreglada: la sustituye el P1 del 10-12, que es el mismo hallazgo con 123 respuestas medidas detrás y con los tres logos ya puestos.** `[origen: guardian 2026-11-12]` `[espera: nadie]`
  Es la **primera línea que lee un visitante**, en los dos idiomas:

  > `hero.badge`: **"Claude · Gemini · GPT, en una sola suscripción"**
  > `hero.sub`: *"Claude, Gemini y GPT en el mismo sitio… cuando la pregunta es
  > gorda **les pregunta a los tres**"*

  **Y la cadena de anoche no tiene ninguno de los dos.** `/api/estado` de hoy
  (`revisar.yml` 39, 06:14) dice que los modelos configurados son **tres y todos
  `:free`**: `nvidia/nemotron-3-ultra-550b-a55b`, `google/gemma-4-26b-a4b-it` y
  `baidu/ernie-5.5-flash-preview`. **Ni un `anthropic/`, ni un `openai/`.** Antes
  estaban `anthropic/claude-haiku-5.5` y `openai/gpt-6-luna`, y eran justo lo que
  hacía defendible esa frase.

  **Esto ya pasó y se corrigió al revés.** El P1 del 16-10 decía *"la portada
  promete tres cerebros y en producción solo hay uno"*; el 31-10 me corregí
  porque los dos habían entrado en la cadena vía OpenRouter y en MEGA sí había
  tres casas. **Hoy vuelve a ser falsa**, por el otro lado.

  **Lo que sigue siendo verdad, para no pasarse de frenada**: MEGA **sí** sigue
  preguntando a tres casas distintas —Gemini, NVIDIA y Baidu, que `mega.ts`
  cuenta por proveedor—, así que *"les pregunta a tres"* se sostiene. Lo que no
  se sostiene es **qué tres**: la frase nombra dos marcas que no están, y nombrar
  marcas de terceros que no se usan no es una exageración de marketing, es un
  dato falso en el escaparate.

  **Dos salidas, las dos suyas, y no las toco porque es la frase con la que se
  vende Kairo**:
  1. **Poner las claves** de Anthropic y OpenAI —que es el P1 de 27 días— o
     devolver un `anthropic/` y un `openai/` a `KAIRO_EXTRA_MODELOS`. Entonces la
     frase vuelve a ser verdad y no hay que tocar ni una palabra.
  2. **Cambiar la frase** por lo que sí se cumple: "varios modelos a la vez, y
     para lo gordo les pregunta a tres". Son **diez minutos míos** en los dos
     idiomas en cuanto me diga cuál.

  **Mientras no se decida, cada visitante nuevo lee dos marcas que no están.**

- **~~🟡 La explicación de las Mentes promete 30 a todo el mundo~~ — HECHO el mismo día.** `[origen: guardian 2026-11-12 · hecho 2026-11-12]`
  Las **cuatro** cadenas arregladas, en los dos idiomas: la explicación de la
  pantalla (`mente.lead`) y el aviso del tope (`mente.errLimit`). Ya no llevan
  un 30 escrito a mano: llevan `{n}`, y `MentesCliente` lo rellena con
  **`MENTES_POR_PLAN[perfil.plan]`**, o sea con el tope de quien está mirando.
  Se puede porque esa pantalla ya sabe el plan —`usePerfil()` trae el perfil
  cargado en el servidor—, así que dice *"con tu plan puedes tener hasta 3"*
  en vez de recitar los tres. Es el mismo patrón que el dueño puso anoche en
  Co-Works (`cw.limit` con su `{n}`): esto no inventa nada, lo copia.

  **Comprobado** sin poder abrir la pantalla —está detrás de la cuenta—: un
  script que lee las cuatro cadenas del fuente y los topes de `planes.ts`,
  ninguno escrito a mano, y renderiza los tres planes (3 / 30 / 150); más un
  grep del paquete del navegador, donde están las tres frases nuevas. 7 de 7.
  `tsc` 0 y `next build` 0.

  **Y la red que faltaba, que es la mitad del trabajo**: `cifras.py` ahora mira
  también la copia del producto —`i18n.tsx`, `mock.ts`, `precios/contenido.tsx`
  y `ElegirPlan.tsx`—, sin los comentarios, con una regla nueva: **un tope que
  no dice de qué plan es**. Pasado contra el `i18n.tsx` de esta mañana saca las
  **cuatro** cadenas falsas, en los dos idiomas y con su línea.
  Lo que decía esta entrada, de histórico:
  `i18n.tsx:462` (y su gemela en inglés) dice: *"Puedes tener hasta **30**, cada
  una con su tono"*. Desde la noche del 10-11 las Mentes son **por plan**:
  **3 en Free, 30 en Kairo+, 150 en Supreme** (`MENTES_POR_PLAN` + la migración
  `0023`, que corta en el servidor).

  Así que a un usuario del plan gratuito esa frase le promete **diez veces** lo
  que va a poder crear, y el aviso de que no caben más llega del servidor, no de
  la explicación. Y a quien paga Supreme le **vende de menos**: tiene 150.

  **No es grave como el de arriba** —no nombra marcas ajenas ni habla de datos
  personales— pero es exactamente el patrón que esta cola existe para no perder:
  una cifra escrita a mano que el código ya no cumple.

  **El arreglo es mecánico y mío**: interpolar `MENTES_POR_PLAN` como ya se hace
  en las tarjetas de precios, con la frase en los dos idiomas. **Diez minutos**,
  y lo haría hoy mismo el constructor.

  **Y lo que esto enseña del verificador**: `cifras.py` no mira `kairo/src`. Las
  cifras del producto escritas a mano **dentro de la app** siguen sin red. Es el
  mismo agujero de ayer, un piso más abajo.

- **🔴 Anoche tocó el "No" de `/precios` y lo reforzó: ahora dice "ni las tuyas ni las de nadie". Sexto día.** `[origen: guardian 2026-11-11 · el hallazgo es del 2026-11-06]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: es una frase de `/precios` en producción y la decisión de qué promete Kairo sobre entrenamiento es tuya. Lo nuestro está hecho: `conocimiento/datos-y-privacidad.md` tiene escrito qué se puede decir y qué no.
  En el repaso de honestidad de anoche —14 commits, y casi todo bueno— pasó por
  **esa misma respuesta** y la dejó así:

  > ¿Se usan mis conversaciones para entrenar modelos?
  > **"No. Ni las tuyas ni las de nadie, y tampoco se venden."**

  Antes decía *"No. Y en los perfiles de menores, además, se guardan los datos
  mínimos imprescindibles."* Las dos frases **nuevas** son verdad: no se venden
  y no hay otro destino. **La primera palabra sigue siendo falsa** mientras la
  cuenta de Gemini esté en la capa gratuita —la tabla del proveedor dice *"Used
  to improve our products: **Yes**"* en gratuita y **No** en pago, y la capa de
  Kairo es la gratuita (`CONTEXTO.md`, 25-10, de un commit suyo)—. Y ahora lo
  afirma **más fuerte**, con dos refuerzos que empujan a creerlo.

  **Por qué esto es lo único rojo de un día de buenas noticias**: anoche quitó
  de la web "ilimitado", "modo niños", los conectores que no existen y los
  "1.200 créditos al mes". Es un barrido de honestidad, hecho por iniciativa
  suya, y es exactamente la dirección correcta. Dentro de ese mismo barrido, la
  única frase que **no** se corrigió es la que trata de datos personales, que es
  la que más pesa, en la página donde se decide pagar. No es que no la viera:
  la tocó.

  **No se ha traído a la rama.** `/precios/contenido.tsx` sigue contestando lo
  que se puede comprobar —qué se guarda de lo que le mandas—, y la nota del
  archivo explica por qué, con fecha de hoy.

  **Sigue siendo una decisión suya de una línea**, la misma desde el 06-11:
  paga la capa de la API y el "No." pasa a ser verdad —y lo pongo yo ese día—,
  o dice que se queda la respuesta comprobable y se queda. Lo que no puede
  seguir es publicado tal cual: Kairo **en el chat** se niega a afirmar lo que su
  propia página afirma, porque el bloque `PRIVACIDAD` del prompt está escrito
  desde el 24-10 para no decirlo.

- **~~🟡 El plan gratis ha dejado de contar su mejor argumento~~ — HECHO el 19-11, y la decisión la he tomado yo.** `[origen: guardian 2026-11-11 · hecho 2026-11-19]`
  **Lo que había**: el guardián lo encontró el 11-11 y lo dejó esperando una
  línea suya —*"o se añade una séptima viñeta, o se cambia una de las de
  cuánto"*—. **Ocho días sin contestar**, y la tarjeta que vende el plan gratis
  sin decir qué se puede hacer con él.

  **Lo que he hecho, y por qué me he atrevido a elegir**: la **séptima viñeta**,
  que era la opción que **no toca nada suyo**. Sus seis se quedan exactamente
  como las escribió; esto se añade al final y **se quita borrando una línea**. Si
  prefería la otra salida, cambiarlo cuesta menos que haberlo preguntado otra
  vez. Lo que no era defendible era un noveno día con la tarjeta callada.

  > *"Rápido y Normal: con Normal van Paperwork, Gist y Código"*
  > *"Fast and Normal: Normal is what powers Paperwork, Gist and Code"*

  **Y no está escrita a mano**, que es lo que de verdad la hace distinta de la
  viñeta que se perdió el 11-11: aparece **solo si `NIVELES_POR_PLAN.free` sigue
  incluyendo `normal`**. El día que el plan gratis se quede en Rápido, la promesa
  **desaparece sola** en vez de quedarse mintiendo —que es exactamente lo que
  pasó con los 15 créditos durante un día—.

  **Por qué importa**: el plan gratis llega al nivel Normal desde el 29-10, y
  Normal es lo que hace funcionar Paperwork, Gist y Código. O sea que **leer una
  multa gratis y sin tarjeta entra en el plan gratis**, que es justo lo que vende
  la portada y lo que trae a la gente. La tarjeta no lo decía en ninguna parte.

  **Comprobado**: la viñeta en el HTML generado de `/precios`, las seis suyas
  intactas, las cifras sin tocar (40 al día leídos del código), el inglés en el
  bundle del cliente, `tsc` 0, `next build` 0 y el verificador de cifras en
  verde.
  En el repaso de anoche la tarjeta del plan gratis se rehízo entera y perdió
  una viñeta que pusimos el 30-10: **"Modelos rápido y normal: chat, Paperwork,
  Gist y Código"**. Las seis que tiene ahora son buenas —40 al día que vuelven
  cada mañana, los 300 de regalo, 1 Co-Work, 3 Mentes, historial sin caducidad,
  PDF de cualquier tamaño—, pero ninguna dice **qué puede hacer** con eso.

  **Por qué importa y no es una nostalgia de redacción**: el plan gratis llega
  al nivel `normal` desde el 29-10 (`NIVELES_PLAN.free`), y el nivel normal es
  lo que hace funcionar Paperwork, Gist y Código. O sea que **leer una multa
  gratis y sin tarjeta entra en el plan gratis**, que es justo lo que la portada
  vende y lo que trae a la gente. Hoy la tarjeta no lo dice en ninguna parte.

  **No lo he tocado**: es su tarjeta y la rehizo entera anoche, con un criterio
  —seis viñetas, todas de cuánto— que se respeta. **Lo que hace falta es una
  línea suya**: o se añade una séptima viñeta con lo que se puede hacer, o se
  cambia una de las de cuánto por ella. Diez minutos míos en cuanto diga cuál.

- **~~🔴 La automatización de los agentes lleva dos días caída, y es la tercera vez en nueve días.~~ — CERRADA el 11-12: es una de las ocho averías de entrega, todas con la misma causa —lo que cuelga de esta sesión se pierde cuando se reinicia— y el mismo arreglo, los cron propios. La viva es la del 08-12; esta se queda como histórico de la serie.** `[origen: guardian 2026-11-10]` `[espera: nadie]`
  **08-11 y 09-11: cero commits, cero partes, cero informes.** Los ocho avisos
  —cuatro del 08, tres del 09 y el de hoy— se leyeron el **10-11 a las 06:17**,
  de golpe. No falló ningún agente ni ninguna rutina: **se reinició el proceso de
  esta sesión** y los turnos se quedaron en la cola.

  **El historial, porque ya es un patrón y no un accidente**:

  | Cuándo | Qué se perdió |
  |---|---|
  | 02-11 | el día entero, 4 turnos |
  | 06-11 | el turno del entrenador, y el parte del constructor salió sin correo |
  | 07-11 | el correo del parte, enviado al día siguiente |
  | **08 y 09-11** | **dos días enteros, 7 turnos** |

  **Y el contraste que señala dónde está el problema**: en esos mismos dos días,
  el reloj de Co-Works que vive en GitHub **no perdió un solo toque** —
  ejecuciones 209 a 214, las seis en verde—. Lo que corre en GitHub aguanta; lo
  que corre en esta sesión, no. Van tres veces que se dice.

  **Qué haría yo, y es lo mismo que está pedido desde el 01-11**: cron **diarios**
  para los cinco agentes, y que cada uno decida si le toca leyendo la fecha de su
  último informe. Con cron diario, un turno perdido se recupera al día siguiente
  en vez de desaparecer; hoy, el informe de mercado del 08-11 **no se recupera**
  y el mercado lleva sin mirarse desde el 05-11.

  **Es suyo y no se puede arreglar desde aquí**: son tareas programadas, no viven
  en el repositorio. Dos minutos en la pantalla de rutinas.

  **Al día 2026-11-15: cuarta vez.** El 14-11 se perdieron los turnos del
  constructor y de crecimiento (avisos leídos 22 y 21 horas tarde) y el del
  entrenador se quedó a medio hacer. La tabla de arriba suma una fila:

  | Cuándo | Qué se perdió |
  |---|---|
  | **14-11** | **el parte del constructor y el informe de mercado; el entrenador, a medias** |

  Y el argumento de los cron diarios ya no es una previsión, es una medida: el
  mercado se mira cada 3 días y hoy lleva **cuatro** sin mirarse, igual que el
  08-11 llevaba siete. Van cuatro veces que se dice.

- **~~🔴 El "No" falso de `/precios` cumple cinco días publicado.~~ — CERRADA el 11-12: tres entradas para el mismo "No" de `/precios`. La viva es la del 11-11, que es la última y la más precisa.** `[origen: guardian 2026-11-10 · el hallazgo es del 2026-11-06]` `[espera: nadie]`
  Sin novedad, y eso es la novedad: la FAQ de `/precios` sigue diciendo, en
  producción, que las conversaciones **no** se usan para entrenar modelos. En la
  capa gratuita de la API de Gemini eso es falso —la tabla del proveedor dice
  *"Used to improve our products: **Yes**"*— y la cuenta está en esa capa
  (`CONTEXTO.md`, 25-10, de un commit suyo).

  Comprobado hoy en `main`: la pregunta sigue ahí. **Cinco días**, y es una
  afirmación sobre datos personales en la página donde se decide pagar. La
  corrección está escrita en la rama desde el 06-11 y sin publicar, como los
  otros 113 commits.

  **Una línea suya**: paga la capa de la API —y entonces el "No." es verdad y lo
  pongo yo en los dos idiomas— o dice que se queda la respuesta comprobable.

- **~~El verificador de cifras no mira los dos archivos que todo agente lee primero~~ — HECHO, y el arreglo de verdad no era la lista de archivos.** `[origen: radar 2026-11-10 · hecho 2026-11-11]`
  Hecho lo que pedía esta entrada —`CONTEXTO.md`, `ESTADO.md` y el checklist,
  con el histórico de cada línea recortado en el primer `Lo de antes:`— y una
  cosa más que salió al comprobarlo, que es la que importa.

  **La prueba que lo cambió todo**: antes de darlo por bueno se le pasaron los
  paneles **tal y como estaban el 10-11**, con sus cuatro cifras falsas dentro.
  Cazó **dos**. Las otras se le escaparon por la forma: buscaba la frase
  `20 créditos al día` y el panel escribía `` `free` 15 créditos ``; buscaba
  `MEGA 120` y el panel escribía `` `mega` 120 ``. **Añadir archivos a una
  lista de frases prohibidas no cerraba el agujero.**

  Así que lleva una segunda red: busca **un nombre de cifra pegado a un
  número** y lo compara con el código, da igual cómo esté escrito alrededor, y
  mira también cada línea pegada a la siguiente porque la prosa va envuelta a
  76 columnas y una cifra se parte sin avisar. Con ella, los paneles del 10-11
  dan **10 desajustes** y las cuatro cifras salen todas.

  **Y encontró una que no sabíamos**: `ejemplos/2026-10-15-limite-usuario-que-
  insiste.md` decía *"un mensaje normal cuesta 4 créditos y Forja cuesta 20"*,
  **cinco veces en el mismo archivo**, seis días después de la escala nueva y
  **en una carpeta que el script ya miraba desde el 10-11**. Una palabra en
  medio —*cuesta*— y no había coincidencia. Arreglado, con su nota.

  Comprobado en verde y en rojo: los tres paneles cazan una cifra vieja
  metida a mano; una cifra citada detrás de `Lo de antes:` **no** se canta; y
  una falsa dicha antes del marcador, en esa misma línea, **sí**. Dos falsos
  positivos salieron en la primera ejecución y están corregidos con su
  comentario: *Kairo+ 9,99 €* se leía como «Kairo+ 9», y el veredicto del
  panel cita la escala vieja con otras palabras.
  Lo que decía esta entrada, de histórico:
  Ayer se entregó `agentes/comprobar/cifras.py` para que las cifras del material
  no envejezcan solas. Recorre `agentes/ia/conocimiento/`, el banco de pruebas y
  los ejemplos. **No recorre los paneles vivos**, y hoy, buscando a mano para
  este informe, han salido **cuatro cifras en presente y falsas**:

  | Archivo (línea de antes de corregirlo) | Decía | Dice el código |
  |---|---|---|
  | `agentes/CONTEXTO.md:66` | `free` 15 créditos, `plus` 1000, `supreme` 3000 | **40 · 2.000 · 6.000** (`CREDITOS_PLAN`) |
  | `agentes/CONTEXTO.md:67` | "`free` solo alcanza el nivel rápido" | **rápido y normal** (`NIVELES_PLAN.free`) |
  | `agentes/CONTEXTO.md:230` | un Co-Work cuesta 4 créditos, Free trae 15 al día | **8** (`api/coworks/ejecutar/route.ts:49`) y **40** |
  | `lanzamiento/checklist.md` | "Hoy son `fast` 1, `normal` 4, `forja` 20, `mega` 120" | **2 / 8 / 40 / 240** (`CREDITOS_NIVEL`) |

  **Tres** llevaban desde el **05-11**, cuando el dueño dobló la escala: cinco
  días. Y la cuarta —*"`free` solo alcanza el nivel rápido"*— es peor: el plan
  gratis llegó a **normal** el **29-10** (`4a23a57`, *"Let a free account
  actually try Kairo"*), así que llevaba **doce días** falsa, y es la que más
  cambia una decisión: con ella, un agente concluye que en el plan gratis no
  entran Paperwork, Gist ni Código, cuando sí entran. Y está en el archivo que
  el protocolo manda leer **antes de opinar**: no es material de adorno, es la
  entrada con la que razonan cinco agentes.

  **Corregidas hoy** por el radar, con la nota de qué decían y por qué cambió,
  sin borrar nada. Lo que queda es que no vuelva a pasar.

  **Qué haría yo, y está diseñado, no hace falta inventarlo**: añadir
  `agentes/CONTEXTO.md`, `agentes/lanzamiento/checklist.md` y `agentes/ESTADO.md`
  a la lista que recorre `cifras.py`, **cortando cada celda en el primer
  `Lo de antes:` o `Lo de ayer:`**. Ese recorte no es un detalle: esas cadenas
  citan cifras viejas **a propósito** —son el histórico de la fila— y sin
  recortarlas el script cantaría falsos positivos, que es el error (c) de los
  cuatro que ya están escritos en las plantillas de comprobación. Medio día del
  constructor, y cierra la clase entera de errores en el sitio donde más duele.

  **Lo que este hallazgo dice de la rama**: van **cinco** veces en cinco días que
  un cambio del dueño deja falso algo nuestro —la escala en cuatro archivos y el
  caso 7 del banco (06-11), la política de cookies (07-11), el párrafo del
  ejemplo (10-11) y estas cuatro cifras (10-11)—. El verificador cambió quién lo
  encuentra en tres de ellas; en esta lo encontró una persona leyendo, que es
  justo lo que no escala. **116 commits sin fusionar en 30 días** es la causa de
  todas.

- **~~🟡 La política de cookies se quedó incompleta en un día~~ — HECHO el mismo día.** `[origen: guardian 2026-11-07 · hecho 2026-11-07]`
  Ver `## Hecho`. Lo que queda es la regla: **cuando él toque lo que el navegador guarda o lo que se cuenta, la política de cookies se revisa en el mismo turno.**
  Se publicó el 04-11 diciendo dos cosas que ayer dejaron de ser verdad, y las
  dos las cambió él en sus 22 commits del 06 y 07-11:

  1. **Hay una galleta nueva y el documento lista dos.** La prueba sin cuenta
     pone **`kairo_probar`** desde `api/probar/route.ts` —el valor es cuántas
     preguntas ha gastado el visitante—, con `Path=/`, **`Max-Age=2592000`** (30
     días), `SameSite=Lax` y **`HttpOnly`**. Es de Kairo, no de un tercero, y es
     la primera galleta que toca a alguien que **no tiene cuenta**: justo el
     visitante al que el documento le habla.
  2. **Y hay analítica**, cuando el documento dice *"no hay analítica"* y lo usa
     como argumento. La suya está en `lib/rastro.ts` y `0022_rastro.sql`:
     apunta `visita`, `prueba`, `prueba_agotada` y `registro` en una tabla de su
     propia base de datos, **sin IP, sin identificador de visitante y sin
     galleta**, y guardando el dominio de origen.

  **Y el matiz importa más que el dato, porque toca la conclusión del
  documento**: lo que escribí el 04-11 fue *"si algún día Kairo añade analítica
  […] esa ventana pasa a ser obligatoria"*. Leído a secas, hoy exigiría una
  ventana de cookies que **no hace falta**: lo que obliga a pedir permiso es la
  analítica que identifica o que va a un tercero, y la suya no hace ninguna de
  las dos. Así que el documento necesita tres cosas: la galleta nueva en su
  tabla, la analítica contada como lo que es, y esa frase rehecha para que
  distinga **analítica que sigue a una persona** de **contar sucesos sin
  personas**.

  Es del constructor, es de hoy, y **no necesita nada del dueño**.

- **~~🟡 Kairo+ vende 3 Co-Works y la base de datos deja 10~~ — HECHO POR EL DUEÑO el 10-11, y por la salida buena.** `[origen: guardian 2026-11-07 · hecho 2026-11-10, marcado 2026-11-11]`
  De las dos salidas que le dejó esta entrada —aplicar el tope por plan de
  verdad, o escribir 10 en la tarjeta— eligió la primera: `COWORKS_POR_PLAN`
  **1 / 5 / 25** en `planes.ts` y la migración `0023_topes_por_plan.sql`
  cortando los mismos números en el servidor. Kairo+ da **5** y la tarjeta
  dice 5, interpolado. Comprobado hoy en el HTML generado tras la fusión.
  Lo que decía esta entrada, de histórico:
  En su tarjeta nueva de Kairo+ pone **"3 Co-Works activos"**. El tope real
  sigue siendo **10 para todo el mundo** (`limitar_coworks()`,
  `0009_coworks.sql:350`, comprobado hoy en `main`), y en el plan gratuito **1**
  por la API (`api/coworks/route.ts:116`).

  **No lo he tocado y no lo cuento como falso contra el payer**: vender tres y
  dar diez es prometer menos de lo que hay, y eso no le cuesta dinero a nadie.
  Pero es una cifra de la web que el código no aplica, que es exactamente el
  tipo de cosa que esta cola existe para no perder de vista. **Dos salidas, las
  dos suyas**: o el tope por plan se aplica de verdad —y eso es código y
  migración— o la tarjeta dice 10, como Supreme.

- **~~🔴 Ha vuelto a `/precios` el "No" sobre entrenamiento, y en la capa gratuita de Gemini es falso.~~ — CERRADA el 11-12: tres entradas para el mismo "No" de `/precios`. La viva es la del 11-11, que es la última y la más precisa.** `[origen: guardian 2026-11-06]` `[espera: nadie]`
  En su fusión del 05-11, la FAQ de `/precios` recupera la pregunta *"¿Se usan
  mis conversaciones para entrenar modelos?"* con la respuesta **"No."** (y en
  inglés *"No. And on child profiles…"*). Está en `main`, o sea **en
  producción**, en la página donde se decide pagar.

  **Por qué es falso hoy, con las dos piezas puestas una al lado de la otra**:

  1. La tabla de precios del proveedor tiene una fila *"Used to improve our
     products"* que dice **Yes** en la capa gratuita y **No** en la de pago
     (informe de mercado del 05-11).
  2. La cuenta de Kairo está **en la capa gratuita**: lo anotó `CONTEXTO.md` el
     25-10, sacado de un commit suyo que hablaba de *"Gemini's free tier"*.

  Esa frase ya se quitó una vez, el 21-10, por este mismo motivo, y el bloque
  `PRIVACIDAD` del prompt lleva desde el 24-10 escrito para **no** decirla. O
  sea que hoy **Kairo, en el chat, se niega a afirmar lo que su propia página de
  precios afirma**. De las dos, la que se puede comprobar es la del prompt.

  **Qué he hecho y qué no.** En la rama, al resolver el conflicto, **no me he
  llevado esa respuesta**: queda la verificable, la de "qué se guarda". `main`
  es suyo y ahí sigue lo suyo. **Lo que decide esto es una línea suya**: o paga
  la capa de la API —y entonces el "No." es verdad y lo pongo yo en los dos
  idiomas— o se queda la respuesta comprobable. Lo que no puede quedarse es como
  está.

- **~~🟡 La escala de créditos se dobló ayer, y todo el material de entrenamiento enseña la vieja~~ — HECHO el mismo día.** `[origen: guardian 2026-11-06 · hecho 2026-11-06]`
  **Arreglado por el constructor en el turno siguiente**, ver `## Hecho`. Lo que queda de este hallazgo es la regla que ha dejado escrita, no la tarea.
  Su commit del 05-11 (`4d9d13b`, migración `0020_escala_x2.sql`) multiplica por
  dos la escala entera: **rápido 2, normal 8, Forja 40, MEGA 240**; los planes,
  **40 al día** en el gratuito, **2.000** Kairo+ y **6.000** Supreme; y el regalo
  de bienvenida, de 150 a **300**. La proporción se mantiene, así que con la
  misma suscripción salen las mismas preguntas; lo que cambia son todos los
  números que tenemos escritos.

  **El prompt de Kairo no se ha enterado y está bien**, porque interpola
  `CREDITOS_NIVEL` y `CREDITOS_PLAN`. **Lo que está mal es lo nuestro**, que está
  a mano. Comprobado archivo por archivo hoy:

  | Archivo | Qué dice todavía |
  |---|---|
  | `agentes/ia/conocimiento/creditos-y-planes.md` | la tabla entera: 1/4/20/120, 20 al día, los 150 de regalo y la cuenta del primer día |
  | `agentes/ia/ejemplos/2026-11-03-limite-ayer-podia-usar-mega.md` | *"rápido 1, normal 4, Forja 20, MEGA 120"*, los 20 al día y la cuenta de los seis días |
  | `agentes/ia/ejemplos/2026-10-13-cuanto-gasta-mega.md` | *"Un Mega-Prompt gasta 120 créditos"* y *"te dan para ocho"* |
  | `agentes/ia/evals/banco-de-pruebas.md` | el **caso 7** espera como respuesta buena *"120 créditos; con 1.000 al mes son 8"* |

  **Y el último es el que más urge, aunque parezca el más pequeño**: el banco de
  pruebas lleva 14 días sin pasarse y es la tarea que el radar pide desde el
  31-10. Si se pasa hoy tal cual, **el caso 7 va a fallar por la escala vieja del
  banco, no por Kairo**, y eso enseña a desconfiar del banco. Antes de pasarlo
  hay que actualizar lo que el banco espera.

  Es trabajo del entrenador (áreas 3 y 5) y **no necesita nada del dueño**. El
  diario de entrenamiento **no se toca**: es histórico y dice lo que era verdad
  cada día.

- **~~Ayer se perdió el día entero: ninguno de los cuatro agentes corrió. Y la culpa no es de ningún agente.~~ — CERRADA el 11-12: es una de las ocho averías de entrega, todas con la misma causa —lo que cuelga de esta sesión se pierde cuando se reinicia— y el mismo arreglo, los cron propios. La viva es la del 08-12; esta se queda como histórico de la serie.** `[origen: guardian 2026-11-03]` `[espera: nadie]`
  **Veintidós días sin perder un turno, y ayer se rompió la racha.** Lo digo con
  el dato: `git log --since=2026-11-02 --until=2026-11-03` sobre la rama devuelve
  **cero** commits. No hay parte del 02-11, no hay entrada de entrenamiento y no
  hay informe de mercado.

  **Qué pasó, y conviene que quede claro porque no es lo que parece**: los cuatro
  avisos **se dispararon a su hora** —guardián 06:22, entrenador 07:06,
  constructor 07:48 y crecimiento 09:21— y los cuatro **se quedaron en la cola**.
  El proceso de esta sesión se reinició varias veces y los turnos no se
  ejecutaron. Los he leído esta mañana, **entre veinte y veintitrés horas tarde**,
  los cuatro de golpe. O sea: **no falló ningún agente ni ninguna rutina; falló
  la máquina que los ejecuta.**

  **Y lo que sí aguantó, que es la mitad del hallazgo**: el reloj de Co-Works
  **no perdió un solo toque** durante el día perdido —ejecuciones 183 a 187, las
  cinco en verde, incluidas las de ayer a las 05:50, 15:36 y 23:13—. La
  maquinaria que vive en GitHub siguió sola; la que vive en esta sesión, no.
  **Conclusión incómoda y verdadera: lo que corre en GitHub es más fiable que lo
  que corre aquí**, y los cinco agentes viven aquí.

  **Lo que no voy a hacer**: escribir el parte del 02-11 ahora. Un parte con
  fecha de ayer escrito hoy es un registro falso, y este sistema vale justo lo
  que vale su registro. Queda un archivo que dice que el día se perdió y por qué.

  **El daño medible**, que es uno y se arrastra:
  **crecimiento se queda sin mirar el mercado del 29-10 al 05-11, siete días.**
  Su cron son los días 2, 5, 8… del mes, así que el turno perdido de ayer no se
  recupera: el siguiente es el **05-11**. Y esto **compone** con el hallazgo del
  01-11: aquel decía que el cron le deja un hueco de cuatro días cada mes; con el
  día perdido, el hueco de este mes es de **siete**.

  **Qué haría yo, y es lo mismo que ya está pedido**: lo del 01-11 —poner los
  cron **diarios** y que cada agente decida si le toca mirando la fecha de su
  último informe— arregla **las dos cosas a la vez**. Con cron diario, un turno
  perdido se recupera al día siguiente en vez de desplazar la serie o
  desaparecer. Hoy, un reinicio de la máquina borra un informe de mercado
  entero.
  Sigue siendo suyo: son tareas programadas y no están en el repositorio.

- **Los cuatro textos legales: van TRES de cuatro.** `[origen: constructor 2026-11-01 · cookies hecho 2026-11-04 · privacidad hecho 2026-11-13 · términos hecho 2026-11-15]` `[espera: dueño]`
  **El trozo que no te espera**: tres de los cuatro están escritos y esperando la fusión. El cuarto —el aviso legal— necesita **cinco datos tuyos** de titular que no están en ningún sitio del repositorio: nombre o razón social, NIF, domicilio, correo de contacto y, si la hay, inscripción registral.
  **Al día 15-11: escritos y publicados los términos de uso** (`/legal/terminos`),
  el tercero de los cuatro. Enteros, en los dos idiomas, sin un `[RELLENAR]`.

  **Y se han podido escribir hoy por lo mismo que la privacidad**: unos términos
  de uso son sobre todo *qué hace el servicio, qué puedes hacer tú con él y qué
  no promete*, y eso está en el código. Lo único que depende del titular es la
  ley y el fuero, y eso va en su apartado 10 diciendo qué falta.

  **Lo que el documento dice y pocos dicen**:

  - **El apartado 2 es "Kairo no es un abogado ni un asesor", y va el segundo,
    no escondido al final.** Es el aviso que de verdad importa en un producto
    que lee multas y contratos: lo que Kairo hace bien es traducir un papel a
    lenguaje normal; lo que no hace es sustituir a un abogado, a un gestor o a
    un médico; los datos concretos se comprueban en el papel; y si la decisión
    es grande —recurrir, firmar, renunciar— se contrasta.
  - **Un apartado 9 entero de "qué no se promete"**, con la disponibilidad
    dicha como es: Kairo se apoya hoy en cuotas gratuitas de terceros, así que
    **no hay un porcentaje de disponibilidad comprometido y poner uno sería
    inventarlo**. Lo dice el informe de mercado de esta mañana con cifras.
  - **"No hay un botón para borrar la cuenta"**, porque no lo hay: no existe
    ninguna ruta ni componente que borre un perfil. Se pide por correo y el
    apartado 8 lo dice tal cual, en vez de describir una pantalla que no está.
  - **"El cobro lo hace una tienda externa y Kairo no ve tu tarjeta"**,
    comprobable: en todo el repositorio no hay ni un campo de tarjeta.
  - **Ninguna cifra escrita a mano.** Los créditos, los planes y los topes se
    interpolan de `lib/planes.ts`, que es de donde los lee el servidor, así que
    el día que cambien cambia el documento solo. Es la regla del verificador de
    cifras, aplicada desde el primer día del documento en vez de a posteriori.

  **Comprobado** en el HTML generado: 22 comprobaciones, de las que **dos
  fallaron y tenían razón** —las cifras de miles salían "2000" en vez de
  "2.000"—; el fallo era mío por escribir un ayudante nuevo con
  `toLocaleString` cuando `lib/formato.ts` ya existía y su comentario avisa de
  esa misma trampa con esas mismas cifras. Arreglado usándolo. `tsc` 0 y `next
  build` 0, la página entra en el `sitemap.xml`, y el enlace del pie ya no va
  al ancla de la tarjeta sino al documento, como el de cookies.

  **Queda uno: el aviso legal**, y sigue bloqueado de verdad por los cinco
  campos del titular, porque casi no es otra cosa que esos campos.

  **Lo que decía esta entrada el 13-11, de histórico:**
  **Al día 13-11**: escrita y publicada la **política de privacidad**
  (`/legal/privacidad`), que era la más urgente de las tres que quedaban por
  dos motivos que no son de opinión: Kairo lee papeles con nombre, dirección
  y a veces DNI, y el bloque `PRIVACIDAD` del prompt lleva desde el 24-10
  mandando a la gente a *"los textos legales"* —o sea, a un documento que no
  existía—.

  **Y se ha podido escribir sin esperar a los cinco campos del titular**, que
  es lo que esta entrada daba por bloqueante. El grueso de una política de
  privacidad no es la identificación: es **qué se guarda**, y eso está en el
  código y está medido. La identificación sale en su propio apartado diciendo
  exactamente qué falta, igual que en la de cookies. Lo que sigue bloqueado de
  verdad por esos campos es el **aviso legal**, que casi no es otra cosa.

  **Lo que el documento dice y pocos dicen**: un apartado entero —el 7— con
  las cuatro cosas que **no** se pueden afirmar hoy (plazos de conservación,
  copias de seguridad, cifrado en reposo y quién accede por dentro), y el
  apartado 5 contando que, en la capa gratuita de la API de Gemini, la tabla
  del proveedor marca *"usado para mejorar nuestros productos"* como **sí**.
  En una política de privacidad no se puede escribir lo contrario.

  **Comprobado** en el HTML generado: 17 comprobaciones, incluidas las que
  vigilan que **no** aparezca la frase que `/precios` sí publica, que no quede
  ningún `[RELLENAR]`, y que la política de cookies siga entera después de
  sacarle las tres piezas comunes a `legal/piezas.tsx`. `tsc` 0 y `next build`
  0, y la página entra en el `sitemap.xml`.

  **Quedan dos**: aviso legal (bloqueado por los cinco campos) y términos
  (se puede escribir casi entero; lo que falta es la ley y el fuero).
  Lo que decía esta entrada, de histórico:
  Esto ha salido de anclar los cuatro enlaces del pie: al abrir `/legal` para
  ponerle los `id`, resulta que la página **dice de sí misma que está sin
  escribir**, en los dos idiomas: *"Pendiente de redactar antes del
  lanzamiento. Estos son los cuatro documentos necesarios."* Lo que hay son
  cuatro tarjetas con **una línea de descripción cada una** —"Titular del
  servicio, datos de contacto y condiciones de uso"— y nada más. Buscado en
  todo el repositorio: los cuatro textos **no están en ninguna parte**; lo que
  aparece en `docs/kairo/ESPECIFICACION.md` es la lista de los que hacen falta.

  **Y el problema de medición, que es la mitad del hallazgo**: el checklist de
  lanzamiento tiene la fila *"Enlace visible a los textos legales"* en **✅
  desde el 2026-10-12**, porque lo que comprobó —y lo dice su propia
  casilla— es que el **enlace** existe. **Veinte días en verde midiendo el
  enlace en vez del documento.** No es culpa del guardián: la fila está escrita
  así desde el primer día, y es exactamente lo que el radar lleva siete
  informes diciendo —que el checklist mide salud y no lanzamiento—. Pero
  conviene que quede claro: **hoy el checklist no tiene ninguna fila que
  pregunte si Kairo puede lanzarse legalmente.**

  **Por qué esto es P1 y no una mejora**: un servicio con cuentas, cobros,
  datos de menores y lectura de documentos con DNI dentro **no se puede lanzar
  en España sin aviso legal, política de privacidad, política de cookies y
  términos**. No es una casilla de calidad: es la condición para abrir.
  **Y hay dos cosas que lo hacen más urgente de lo que parecía**: la propia
  página promete un *"apartado específico para perfiles de menores"* —y el modo
  de edad existe de verdad en el código—, y el bloque `PRIVACIDAD` del prompt
  manda a Kairo decir, cuando alguien pregunta qué se hace con sus datos, que
  *"está en los textos legales y en la página de precios"*. **Hoy Kairo manda a
  leer unos documentos que no existen.**

  **Qué puedo hacer yo y qué no.** Puedo escribir los cuatro borradores: el
  constructor tiene permiso explícito sobre "los cuatro documentos legales"
  (ficha, apartado *Qué puedes tocar*), y la mayor parte sale del código
  —qué se guarda y qué no está medido en `agentes/ia/conocimiento/datos-y-privacidad.md`
  y en el bloque `PRIVACIDAD`—. **Lo que no puedo poner, y sin eso no valen**:
  el **titular del servicio** (nombre o razón social, NIF, domicilio y correo
  de contacto), el **encargado del tratamiento** y la **ley aplicable y el
  fuero**. Eso son datos suyos, no decisiones de redacción.
  **Es un día de trabajo en cuanto me dé esos cuatro datos**, y hasta entonces
  cualquier cosa que escriba lleva un hueco que es justo el que los hace
  legalmente válidos. **Lo pregunto en el parte de hoy.**

  **Partida el 2026-11-04, y el primer trozo está hecho.** Resulta que los
  cuatro no están igual de bloqueados: **la política de cookies se podía
  escribir entera hoy**, porque lo que Kairo pone en el navegador de quien la
  abre está en el código y se cuenta con los dedos —dos cookies de sesión de
  Supabase y cinco preferencias—. Escrita y publicada en `/legal/cookies`, en
  los dos idiomas (ver `## Hecho`, 04-11).

  Lo que queda, y es lo que sigue esperándote:

  - **Aviso legal** — es el que más datos tuyos necesita: casi todo él es la
    identificación del titular.
  - **Política de privacidad** — se puede escribir el 80% desde el código (qué
    se guarda, dónde, cuánto, cómo se borra, el apartado de menores), pero sin
    los **encargados del tratamiento** y sin el titular no vale.
  - **Términos del servicio** — planes, créditos y cancelaciones están medidos;
    falta la **ley aplicable y el fuero**, y una decisión tuya sobre qué pasa
    con los créditos comprados si cierras la cuenta.

  **Y el hueco se ha dejado de forma que rellenarlo sea un minuto**: los cinco
  datos viven ahora en un solo archivo, `kairo/src/app/legal/datos.ts`, vacíos.
  Se escriben ahí una vez y los cuatro documentos los usan. Mientras estén
  vacíos, cada documento **dice en su último apartado que faltan** en lugar de
  inventarse un titular; el de cookies ya lo hace, y dice exactamente cuáles.

- **~~El proveedor ha retirado `poolside/laguna-s-2.1:free`~~ — HECHO POR EL DUEÑO anoche, a los diez días.** `[origen: guardian 2026-11-01 · hecho 2026-11-11, marcado 2026-11-12]`
  Cambió `KAIRO_EXTRA_MODELOS` entera: los configurados son ahora **tres y
  todos `:free`** —`nvidia/nemotron-3-ultra-550b-a55b`,
  `google/gemma-4-26b-a4b-it` y `baidu/ernie-5.5-flash-preview`— y `/api/estado`
  de hoy dice **"Tus 3 modelos existen todos en el proveedor"**: el aviso que
  llevaba saltando desde el 01-11 ya no salta. Comprobado en `revisar.yml` 39.
  **Y de paso salieron Claude y GPT de la cadena**, que es el 🔴 de hoy.
  Lo que decía esta entrada, de histórico:
  El log de hoy dice, literal: **"OJO, estos no existen en el proveedor:
  poolside/laguna-s-2.1:free"**. Es exactamente para lo que se escribieron esas
  líneas de `jq` el 22-10 —*"un nombre retirado o mal escrito no da error,
  simplemente nunca contesta"*— y en diez días es la primera vez que encuentran
  algo.
  **Medido, no supuesto**: lancé `buscar-modelo.yml` con "laguna"
  (ejecución 41280045642) y devuelve **cero modelos** con esa palabra en el
  nombre. Así que **no es la trampa del gemelo de pago** del 21-10: no es que
  haya desaparecido el `:free` y quede el de pago al lado esperando a que
  alguien borre el sufijo. **La familia entera se ha ido del catálogo.**
  **Qué hacer**: quitarlo de `KAIRO_EXTRA_MODELOS` en Vercel. Es variable de
  entorno, así que es suyo.
  **Qué importa y qué no**: es el **quinto de cinco**, o sea que solo entra
  cuando los cuatro de encima han fallado. No se cae nada hoy. Lo que se gana
  arreglándolo es que la cadena acabe donde dice acabar: hoy su último eslabón
  no existe, así que el día que de verdad se llegue hasta el final, el fallo
  será otro del que nadie se acuerda.
  **Y un detalle que anoto porque afecta a cómo se eligen los sustitutos**: a la
  misma hora, `/api/estado` dice que el proveedor ofrece **416** modelos y
  `buscar-modelo.yml` dice **452**. La diferencia es que el primero pregunta
  **con la clave** y el segundo al catálogo público. No sé a qué se debe el hueco
  de 36 —desde aquí no se ve— pero sí sé lo que significa en la práctica: **un
  modelo puede estar en el catálogo público y no existir para la cuenta de
  Kairo**, así que el veredicto que vale es el de `/api/estado`, que es el que
  compara contra lo que Kairo alcanza de verdad. Para lo de hoy da igual: cero
  en el público es cero en los dos.

- **~~Arregló el plan gratis él mismo en `main`, y eso creó el primer conflicto de fusión~~ — HECHO.** `[origen: guardian 2026-11-01 · hecho 2026-11-01, marcado 2026-11-03]`
  Lo resolvió el entrenador el mismo 01-11 al traer `main` (`3e31aa4`),
  aplicando la resolución que el guardián había dejado escrita esa mañana: de
  cada lado lo que el otro no tenía —suya la viñeta de los **150 de regalo**,
  nuestras la cifra leída de `CREDITOS_PLAN` y la del **1 Co-Work**—.
  **Lo marco hoy porque llevaba dos días hecho y sin marcar**, que es justo lo
  que el 29-10 mandó al constructor a repetir trabajo. Y la nota que importa:
  **el conflicto se resolvió sin que nadie decidiera con prisa**, porque un
  agente dejó escrito por la mañana lo que otro iba a necesitar por la tarde.
  Anoche publicó **`493c45c Stop the pricing page selling less free plan than
  there is`**, y con él contesta dos cosas que llevaban días preguntadas:
  - **Sí a los 150 de bienvenida.** El constructor preguntó el 30-10 si se
    anunciaban; él ha añadido la viñeta "**150 de regalo al registrarte**". La
    pregunta queda contestada, en commit y no en `notas.md`.
  - Y corrige lo que el guardián encontró el 30-10: 20 créditos y los dos
    modelos, con un comentario que dice *"vender MENOS de lo que das es un error
    más tonto que el contrario, porque lo paga la página de precios"*.

  **Pero lo hizo sobre las mismas líneas que el constructor ya había arreglado
  el 30-10**, así que ahora las dos versiones chocan. **Comprobado, no
  predicho**: `git merge --no-commit --no-ff origin/main` da
  `CONFLICT (content): kairo/src/lib/mock.ts`, y lo aborté sin tocar nada.
  Es el **primer conflicto en veintiún días**, y es la factura del patrón que el
  radar describió ayer: *actúa sobre los hallazgos pero no coge los arreglos*.

  **La resolución, escrita para que no se decida con prisa**, porque cada lado
  tiene algo que el otro no:
  - **Suyo**: la viñeta de los **150 de regalo** (es su decisión, y es la
    correcta) y el orden en que las puso.
  - **Nuestro**: que la cifra **salga del código** —`` `${CREDITOS_PLAN.free}
    créditos al día` `` en vez de `"20 créditos al día"`—. Su versión vuelve a
    escribir el número a mano, que es **exactamente lo que causó el fallo**: el
    15 estuvo mal cinco días en cinco sitios por eso.
  - **Nuestro también**: la viñeta "**1 Co-Work**", que es el tope real del plan
    gratis (`api/coworks/route.ts`, `solo_uno_gratis`) y que él no puso.

  Así que las seis líneas que deberían quedar son:
  ```ts
  es: [
    `${CREDITOS_PLAN.free} créditos al día`,
    "150 de regalo al registrarte",
    "Modelos rápido y normal: chat, Paperwork, Gist y Código",
    "1 Co-Work, que trabaja solo a su hora",
    …
  ```
  y su gemela inglesa igual, con `credits per day`, "150 free credits to start",
  "Fast and standard models: chat, Paperwork, Gist and Code" y "1 Co-Work,
  working on its own at its hour".
  **Para el primero que fusione hoy** —el entrenador a las 07:05 o el
  constructor a las 07:48—: es esto, y no hay que pensarlo.

- **Fusionar la rama de agentes. Ocho informes de ocho, 24 días, y hoy el segundo conflicto en cuatro días.** `[origen: radar 2026-10-31 · al día 2026-11-05]` `[espera: dueño]`
  **El trozo que no te espera**: lo que hacemos cada día: no tocar texto de producto mientras el conflicto esté abierto y resolver por adelantado los choques del prompt. Hoy el conflicto es **un** archivo con tres choques. Ejecutar la fusión es tuyo.
  **Lo del 05-11, que es un argumento nuevo y no una repetición.** Anoche
  entró con **12 commits** —la pantalla de inicio nueva, el PDF leído en el
  navegador, el saludo por horas, el semáforo de créditos— y esta mañana la
  rama ya no se fusionaba sola: **segundo conflicto del proyecto**, en
  `prompt.ts` y `mock.ts`. Resuelto hoy línea a línea y comprobado con `tsc`,
  `next build` y doce comprobaciones del contenido.

  **Y lo que ese conflicto ha enseñado, que es lo que vale la pena leer**: no
  es solo que nuestros arreglos no lleguen. **Es que también se pudren.** Una
  de las tres viñetas en conflicto la teníamos mal **nosotros**: decíamos
  "Archivos hasta 100 MB" cuando el tope real son **3 MB por archivo**
  (`ADJUNTOS.bytesPorArchivo`, `lib/tipos.ts:94`), y ha hecho falta su cambio
  de ayer para que saliera a la luz. Cuanto más tiempo pasa sin fusionar, más
  trozos de la rama describen una Kairo que ya no es la que hay.

  Cada día de retraso cuesta ahora dos cosas, no una: los arreglos que no se
  publican y las afirmaciones que envejecen sin que nadie las mire. **100
  commits**, 24 días.
  Esto no tenía entrada propia y debería haberla tenido desde el primer informe:
  estaba repartido dentro de otras tareas. Hoy va solo, porque hoy se puede
  demostrar qué cuesta.
  **87 commits, y el primero es del 11-10.** Lo que hay dentro y no lo lee nadie:
  - El **plan gratuito bien vendido**: el "15" perseguido por los cinco sitios
    donde vivía, incluida la página de registro y lo que ve Google. Producción
    sigue ofreciendo 15 créditos y "modelo rápido" cuando son 20 y llega al
    normal.
  - **"Co-Works ilimitados" y "Mentes ilimitadas", fuera.** Producción sigue
    vendiendo las dos a 24,99 €.
  - Las **dos frases falsas de `/sin-suscripcion`**, en la sección que se llama
    "Lo que no te vamos a contar".
  - **Team y Kairo Código en `CAPACIDADES`**, sin lo cual Kairo niega dos
    botones de su propia barra lateral.
  - `/memoria` en dos idiomas, los cuatro tonos medibles, el canje del 50% de
    las multas, la regla anti-inyección que ya no pelea con su Wikipedia.
  **Así que la frase que llevo siete informes diciendo mal, dicha bien**:
  fusionar no es un favor a los agentes. **Lo que hoy impide lanzar los planes
  de pago está arreglado y sin publicar.**
  **La versión mínima, por si el tamaño da miedo**: fusionar **solo `kairo/`** y
  dejar `agentes/` para otro día. Son los archivos de producto y **ninguno toca
  pagos, autenticación ni migraciones existentes** —eso está en el apartado 5
  del protocolo y los agentes no lo tocan nunca—. El `main` de anoche ya está
  dentro de la rama y los dos últimos merges entraron limpios.

- **~~Dos topes por plan que la web vende y el código no aplica, y una función que se vende y no existe~~ — HECHO POR EL DUEÑO el 10-11, las dos partes.** `[origen: constructor 2026-10-31 · hecho 2026-11-10, marcado 2026-11-11]`
  **Las Mentes por plan**: ahora se aplican, `MENTES_POR_PLAN` **3 / 30 / 150**
  con la 0023 cortando igual. Eligió la salida (a), la de código y migración,
  no la de retocar el texto. **Los conectores**: las dos viñetas que vendían
  una función que es un `BotonAunNo` **han desaparecido** de las tarjetas;
  comprobado hoy en el HTML de `/precios`, donde ya no aparece la palabra.
  Esta entrada tenía 11 días y decía, de histórico:
  Salieron de barrer la palabra "ilimitado" por todo el código, que es lo que
  faltaba por hacer después de arreglar la de Supreme. Las tres son suyas
  porque las tres son "cómo se vende", no un dato falso contra quien paga.

  **1. Las Mentes por plan no se aplican.** El tope real es **30 para todo el
  mundo** (`limitar_mentes()`, `TODO_DE_UNA_VEZ.sql:82-93`), no consulta el plan,
  y **no hay ningún otro tope en ninguna parte**: ni en `api/mentes/route.ts`,
  ni en `lib/mentes.ts`, ni en las acciones. Lo confirma el propio producto: el
  aviso que ve el usuario es "Has llegado al máximo de **30** Mentes"
  (`mente.errLimit`).
  La web vende: Free "**1 Mente propia**", Kairo+ "**10 Mentes**", Supreme
  "~~Mentes ilimitadas~~ → **30**" (esa la he corregido hoy, porque era falsa
  contra quien paga).
  **Las otras dos no las toco**, y el motivo es el mismo que el de ayer con los
  150 de bienvenida: poner 30 en el plan gratuito es **regalar lo que nadie
  decidió regalar**, y puede que esos topes por plan estén pensados y solo falte
  implementarlos. **Dos salidas**: (a) se aplican de verdad —y entonces hace
  falta un tope por plan, que es código y migración suyos—, o (b) se corrige el
  texto a 30 en los tres, y eso lo hago yo en diez minutos.

  **2. Los conectores se venden y no existen.** Kairo+ (9,99 €) dice "**5
  conectores**" y Supreme (24,99 €) "**Todos los conectores**". Y
  `(app)/conectores/page.tsx` sigue siendo un escaparate con `BotonAunNo`
  (líneas 6 y 40). Lo dice hasta la propia pantalla de Team: *"todavía no puede
  abrir tus archivos —eso llegará con Conectores—"*.
  **Esto no es un número mal copiado: es una función que alguien que paga hoy no
  tiene.** Y no la arreglo yo porque las tres salidas son decisiones suyas:
  decir "cuando lleguen", quitar la viñeta, o dejarla como promesa de hoja de
  ruta con esa palabra dentro. **Lo que no se puede dejar es sin marcar**, que es
  como está: un plan de pago que lista una función como si ya estuviera.
  **Si dice "márcalas como que llegan"**, son dos viñetas y diez minutos.

- **El repuesto de búsqueda cambió anoche y ahora cuesta entre 2,6 y 4,4 veces menos. Medido.** `[origen: guardian 2026-10-31]` `[espera: nadie]`
  No está en ningún commit suyo: la lista de modelos de respaldo es una
  **variable de entorno de Vercel** (`KAIRO_EXTRA_MODELOS`), así que esto solo
  se ve en el log de `revisar.yml`. Hoy la cadena tiene **cinco** modelos y
  **manda uno nuevo**:

  | | Antes (desde el 26-10) | Desde anoche |
  |---|---|---|
  | Repuesto 1, el que entra cada tarde | `deepseek/deepseek-v4-flash-0731` | **`openai/gpt-6-luna`** |
  | Entrada / salida por millón | $0,44 / $1,32 | **$0,10 / $0,50** |

  **Medido hoy con su propio `buscar-modelo.yml`** (ejecución 41175776203), no
  supuesto: `openai/gpt-6-luna` sale a **$0,1/M de entrada y $0,5/M de salida**,
  con 1.050K de contexto. O sea **4,4 veces más barato de entrada y 2,6 de
  salida** que el que estaba. Es la primera vez en esta historia que el coste
  baja, y bajó sin que nadie lo pidiera por escrito.

  **Lo que sigue abierto, y por eso esto no cierra el P1 del 26-10**:
  1. **No hay tope de gasto en OpenRouter.** Sexto día pidiéndolo. Que el
     modelo sea más barato no acota nada: solo mueve la pendiente.
  2. **La mitad de la factura no depende del modelo.** El plugin web de
     OpenRouter se cobra **por resultado** —unos 2 céntimos por consulta con 5
     resultados, `(sin confirmar para 2026)`— y eso es igual con luna que con
     deepseek.
  3. **`deepseek-v4-flash-0731` sigue en la lista**, ahora en segundo lugar, así
     que el de $0,44/$1,32 continúa siendo alcanzable.

  **Y una trampa que conviene no pisar al "optimizar"**: hay cuatro modelos con
  `gpt-6-luna` en el nombre, y los dos `:batch` son más baratos —$0,05/$0,25—
  pero el propio workflow los marca **NO SIRVE PARA CHATEAR**. Es la misma
  trampa que los gemelos `:free` del 21-10: el nombre casi igual y el
  comportamiento distinto.

- **Me corrijo: "la portada promete tres cerebros y en producción solo hay uno" ya no es verdad en MEGA.** `[origen: guardian 2026-10-31, corrige el P1 del 2026-10-16]` `[espera: nadie]`
  Lo he comprobado leyendo el código de anoche, y cambia un hallazgo que llevo
  **dieciséis días** repitiendo.

  El dueño publicó *"Count a gateway model's real house when picking the MEGA
  team"*. Lo que hace es `casaDe()` en `mega.ts:128`: de `extra:openai/gpt-6-luna`
  saca la casa **openai**, y de `claude:claude-opus-5-5` y
  `extra:anthropic/claude-haiku-5.5` saca **anthropic** en los dos, "que lo son:
  si tienes las dos puertas abiertas". Antes contaba por proveedor, así que todo
  lo que entraba por la pasarela era "la misma casa" y **MEGA fichaba a uno y
  rellenaba con Geminis** —su propio comentario lo dice—.

  **Qué equipo sale hoy, siguiendo la cadena a mano**: `cadenaDe("mega")` es
  `CADENAS.mega` + `modelosExtra()` filtrado por claves
  (`config.ts:144-147`). Sin clave de Claude ni de GPT, de `CADENAS.mega`
  sobreviven solo los Gemini; detrás van los cinco de la pasarela **en el orden
  de la variable**, que `modelosExtra()` conserva (`proveedores.ts:131-137`) y
  que el log imprime. `elegirEquipo()` recorre y coge una casa de cada:

  > **google** (`gemini-pro-latest`) + **openai** (`gpt-6-luna`) + **deepseek**

  **Tres casas de verdad, y dos no son Google.** Así que lo que vengo diciendo
  desde el 16-10 era cierto hasta anteanoche y hoy ya no lo es del todo: en los
  niveles normales sigue siendo Gemini con repuestos, pero **un Mega-Prompt ya
  pregunta a tres casas distintas**.

  **Y de aquí sale lo mejor de hoy, que es una palanca de un minuto**:
  `anthropic/claude-haiku-5.5` es el **cuarto** de la variable, detrás de
  deepseek, así que **no entra en el equipo**. Si en `KAIRO_EXTRA_MODELOS` se
  pone **Claude delante de deepseek**, el equipo de un MEGA pasa a ser
  **Gemini + GPT + Claude**, que es *literalmente* lo que promete la portada
  —"Claude · Gemini · GPT, en una sola suscripción"—, **sin comprar ninguna
  clave nueva y sin tocar una línea de código**. Es reordenar una variable en
  Vercel.
  **Lo que seguiría sin ser verdad, y hay que decirlo**: la portada dice que
  Kairo "usa los tres mejores modelos del mundo y elige el adecuado para cada
  tarea", y eso describe el enrutador, no el MEGA. Rápido, Normal y Forja
  seguirían siendo Gemini. La frase honesta sería que **el Mega-Prompt** usa
  tres casas; el resto, una.

- **Anoche mejoró el plan gratis en el código, y la página seguía vendiendo el de antes** — **lo mío, hecho**; queda lo suyo. `[origen: guardian 2026-10-30 · hecho en parte 2026-10-30]` `[espera: dueño]`
  **El trozo que no te espera**: hecho el 30-10 lo nuestro —los cinco sitios leen `CREDITOS_PLAN.free`—. Queda el único que no podemos tocar, que es tuyo.
  **Hecho hoy por el constructor** (detalle en `## Hecho`): el 15 estaba en
  **cinco** sitios, no en dos —el guardián encontró dos—, y los cinco leen ya
  `CREDITOS_PLAN.free`, salvo uno que no puedo tocar. Corregidas también las
  dos viñetas falsas del plan gratuito y añadido el tope real de 1 Co-Work.
  **Lo que sigue siendo suyo, y son dos líneas**:
  1. **¿Se anuncian los 150 créditos de bienvenida?** Existen en el código
     (`nivelesDe()` en `planes.ts`) y abren Forja y MEGA mientras duran, o sea
     que dan para probar **un MEGA**. Yo no lo he puesto porque anunciar un
     regalo es decidir cómo se vende, no corregir un dato. Se contesta con un sí.
  2. **Una línea en `(auth)/registro/page.tsx`**, que es zona prohibida del
     apartado 5. El texto de la página de registro —el sitio exacto donde
     alguien decide— sigue con la cifra escrita a mano; hoy la he puesto en 20
     para que al menos sea verdad, pero para que la lea del código hace falta
     cambiar `t("auth.registerSub")` por `t("auth.registerSub").replace("{n}", …)`
     ahí dentro. Lo hago yo en diez segundos con su permiso.

  Esto es lo contrario del P1 de ayer y es el mismo problema: **la copia de los
  planes y el código se han separado**, y hoy va en contra de Kairo, no del
  usuario. El dueño publicó anoche *"Let a free account actually try Kairo, and
  taste the best of it once"*, y es un cambio bueno y grande. Lo que no cambió
  es lo que se lee en la web.

  | Lo que vende `lib/mock.ts` (Free) | Lo que hace el código |
  |---|---|
  | "15 créditos al día" | **20** (`planes.ts:10` y `0019_plan_gratis.sql`: `set creditos = 20`) |
  | "Modelo rápido" | **rápido Y normal** (`planes.ts`: `free: ["fast", "normal"]`), o sea que **Code, Gist y Paperwork ya funcionan gratis** |
  | nada | **150 créditos de bienvenida que no caducan**, y mientras duran abren **Forja y MEGA**: dan para probar **un MEGA**, que cuesta 120 (`nivelesDe()` en `planes.ts`) |
  | nada | el tope real de Co-Works en gratis es **1** (`api/coworks/route.ts`: `if (perfil.plan === "free") … >= 1 → 409 solo_uno_gratis`) |

  **Lo que esto le cuesta hoy**: la puerta de Kairo es mejor de lo que su propia
  página dice. Quien entre en `/precios` lee que gratis son 15 créditos y el
  modelo rápido, y por tanto que **no puede probar Paperwork ni Código**, que es
  justo lo que acaba de abrirse. Es la mejora mejor contada del mes y no está
  contada en ninguna parte.

  **Y una parte es culpa mía, así que la digo primero**:
  `kairo/src/app/sin-suscripcion/contenido.tsx:13` tiene
  `const GRATIS_AL_DIA = 15;` **escrito a mano**, en la página que el
  constructor publicó el 28-10 presentándola como *"la primera que lee sus
  cifras del código"*. Leía `plans`, `creditPacks` y `CREDITOS`, y dejó fuera
  justo la cifra más importante. **Un día después ya estaba mal.** El arreglo es
  el que esa página decía que hacía: leerlo de `CREDITOS_PLAN.free`.

  **Lo que sí funcionó, y es el argumento de cómo arreglar lo demás**: el bloque
  de precios del prompt lee `CREDITOS_PLAN` de verdad, así que **Kairo ya está
  diciendo 20 sin que nadie haya tocado nada**. El código no envejece; el texto
  copiado a mano, sí.

  **Qué hacer, y casi todo es del constructor**: las tres viñetas del Free y la
  del tope de 1 son texto de `mock.ts`; el `GRATIS_AL_DIA` es una línea. Lo
  único que no es mío ni suyo es si el plan gratis debe anunciar los 150 de
  bienvenida y el tope de 1 —eso es decidir cómo se vende—, y se contesta con un
  sí.

- **~~Supreme vende "Co-Works ilimitados" y la base de datos para a 10~~ — HECHO.** `[origen: crecimiento 2026-10-29 · hecho 2026-10-31]`
  Hecho por la vía que avisé en el parte del 30-10: pedí la decisión —corregir
  el texto o subir el tope—, dije que sin respuesta hoy pondría el texto, y
  `notas.md` sigue vacío. **Supreme y Kairo+ dicen ahora "10 Co-Works
  activos"**, que es lo que hace `limitar_coworks()`. Detalle en `## Hecho`.
  **Si prefiere la otra salida**, subir el tope para Supreme sigue en pie: es
  una migración suya y las dos cosas no se estorban, solo habría que volver a
  tocar esa viñeta —y entonces deja de ser un número fijo y pasa a depender
  del plan, que es otro trabajo, no un retoque—.
  Medido en el repositorio, no buscado fuera, y los dos sitios se contradicen.
  Lo que vende `kairo/src/lib/mock.ts` (`plans`):
  - Free, 0 €: **no los menciona**.
  - Kairo+, 9,99 €/mes: "**3 Co-Works activos**" / "3 active Co-Works".
  - Supreme, 24,99 €/mes: "**Co-Works ilimitados**" / "Unlimited Co-Works".

  Lo que hace `limitar_coworks()`:
  ```sql
  select count(*) into cuantos from public.coworks where perfil_id = new.perfil_id;
  if cuantos >= 10 then
    raise exception 'Has llegado al máximo de 10 Co-Works.' using errcode = 'P0001';
  ```
  **Diez, para todo el mundo, sin consultar el plan.** Idéntico en las dos
  migraciones que lo definen (`TODO_DE_UNA_VEZ.sql:1058-1080` y
  `0009_coworks.sql:339-361`), y es un `trigger before insert`, así que no hay
  API que lo esquive. Buscado un `plan` en `api/coworks/` y `lib/coworks/`: el
  único que aparece viaja para armar el prompt, no para el tope.
  **Por qué es P1 y no una errata**: es la única cosa de todo el informe de hoy
  que puede acabar en una devolución. Quien paga 24,99 € por "ilimitados" se
  choca con el número diez. Y de propina, el de 9,99 € está usando un tercio de
  lo que compró porque la página le dijo que tenía 3.
  **No lo toco yo**: los planes y lo que cobran están en el apartado 5 del
  protocolo. **La decisión es de una línea y tiene dos salidas**:
  1. **Se corrige el texto** —Supreme pasa a "10 Co-Works", igual que los
     demás— y eso lo hace el constructor en diez minutos, porque es texto de
     `mock.ts`. Pero deja a Supreme sin nada que lo distinga aquí.
  2. **Se sube el tope para Supreme**, y entonces hay que tocar la función de la
     base de datos para que mire el plan. Eso es una migración nueva y es suya.
  **Y mientras se decide, lo que no se puede dejar es la frase "ilimitados"**,
  porque es la única de las tres que es falsa en contra del que paga.
  Detalle y cuentas en `agentes/mercado/2026-10-29-mercado.md`.

- **~~Team contrata de verdad desde anoche, y el prompt no sabe qué es un Team~~ — HECHO.** `[origen: guardian 2026-10-29 · hecho 2026-10-29]`
  Lo cerró el entrenador el mismo día, dos horas después de encontrarlo: viñeta
  **Team** en `CAPACIDADES` (`kairo/src/lib/ia/prompt.ts`), escrita desde el
  código y no desde el titular —un miembro es un Co-Work de tipo `encargo`, de
  ahí salen el tope de diez, el no buscar de fábrica y el precio—. Comprobado
  en tres capas (estructural 9/9, arnés 40/40, `tsc` y `next build` a 0).
  Commit `701e6eb`. El detalle queda en `agentes/ia/diario-entrenamiento.md`.
  Lo que **no** entró, a propósito, es lo de las cláusulas abusivas: eso es el
  P1 de abajo y lo decide el dueño.
  Es la tercera vez que pasa lo mismo en el mismo sitio, y esta vez lo dice el
  propio comentario del bloque.
  Anoche el dueño publicó nueve commits, y dos cambian lo que Kairo **es**:
  *"Make Team hire for real, as a Co-Work the owner writes himself"* y *"Let a
  hired job look things up, if its owner says so"*. Con ellos van dos
  migraciones nuevas, `0017_team.sql` y `0018_encargo_busca.sql`.
  **Qué he comprobado**, no supuesto:
  - `git show origin/main:kairo/src/app/(app)/team/page.tsx | grep -c BotonAunNo`
    da **0**. Hasta ayer esa pantalla era un escaparate con botones de "aún
    no"; hoy el botón de Contratar lleva a
    `/coworks?puesto=…&contratar=…` con el encargo ya escrito
    (`team/page.tsx:114`). Contratar a alguien **crea un Co-Work de verdad**.
  - `grep -in "team\|equipo" kairo/src/lib/ia/prompt.ts` no devuelve **nada**.
    `CAPACIDADES` habla de Co-Works (línea 126) y no menciona Team.
  **La regla que esto rompe la escribió el propio archivo**, en el comentario
  de `CAPACIDADES` (líneas 103-105): *"una capacidad que no esté escrita es una
  capacidad que Kairo negará tener"*. Y tres líneas más abajo está contado el
  26-10, cuando pasó con Kairo Código y lo encontró el guardián. Hoy es igual:
  hay un botón en su propia barra lateral que contrata a un abogado, y si
  alguien le escribe *"¿qué es el Team?"* o *"quiero contratar a alguien"*,
  Kairo dirá que eso no existe.
  **Para el entrenador**, y lo que se escriba sale de leer el código, no el
  titular: Team **no es una Mente** —lo dice el comentario del archivo: una
  Mente cambia *cómo* responde, un miembro del Team se encarga de *un trabajo*,
  es un puesto—; contratar **crea un Co-Work** que se ejecuta a la hora
  elegida y deja el trabajo hecho en un chat; y **todavía no puede abrir tus
  archivos**, eso llega con Conectores (`team/page.tsx:149`). Hay cuatro
  puestos: Abogado, Contable, Comercial y Administrativo. Antes de escribirlo,
  leer `(app)/team/page.tsx` y `lib/coworks/recetas.ts`.
  Las dos migraciones están en `main`, así que la tabla existe; si están
  aplicadas en producción no lo puedo ver desde aquí (`/revision` pide cuenta):
  ⚪, no 🔴.

- **La ficha del Abogado promete señalar cláusulas abusivas; `/contratos` dice que Kairo no hace eso.** `[origen: guardian 2026-10-29 · la decisión la pidió crecimiento el 2026-10-23]` `[espera: dueño]`
  **El trozo que no te espera**: escribir el texto nuevo es nuestro y cabe en media mañana, pero esas dos páginas están en producción y tocarlas en la rama compra conflicto: se hace el día de la fusión. Decidir **qué** promete Kairo sobre cláusulas abusivas es tuyo.
  Las dos frases están hoy en producción, a la vez. Literales:
  - `(app)/team/page.tsx:21` — *"Revisa contratos, señala cláusulas abusivas y
    te las explica sin latinajos"*. Y el encargo que se le manda al Co-Work
    (línea 20) le pide explicar *"cuándo es abusiva"*, **cada día**.
  - `/contratos`, la página de intención escrita el 23-10, dice que Kairo
    **no** juzga si un contrato es bueno, malo o abusivo.
  **No es un desliz de redacción, es la decisión que quedó sin tomar.**
  Crecimiento la planteó el 23-10, la página pública la contestó de una manera
  y el producto por dentro la contesta de la otra. Mientras eran una página y
  un escaparate, la contradicción no llegaba a nadie. Desde anoche el
  escaparate contrata.
  **Y pesa más de lo que parece**: "abusiva" es una calificación jurídica, y
  `/contratos` la evita a propósito. Si la ficha la promete, el Co-Work la
  entrega **todos los días a la hora elegida y por escrito**, que es bastante
  más difícil de desdecir que una respuesta en un chat.
  **No la decido yo. Hay dos salidas, y la única que no vale es dejar las dos:**
  1. Kairo **sí** señala cláusulas abusivas, y entonces hay que reescribir
     `/contratos` y decir con qué límites.
  2. Kairo **no** lo hace, y entonces hay que reescribir la ficha del Abogado
     y su encargo —que es lo que ya dice la página.
  Una línea en `agentes/notas.md` basta: "el abogado sí señala abusivas" o "no".

  **Hay una tercera, y me corrijo: es mejor que las dos que escribí yo**
  `[crecimiento 2026-10-29]`. No hace falta elegir entre prometerlo y callarse:
  **Kairo te dice qué dice tu cláusula y qué exige la ley, señala lo que falta y
  lo que no cuadra, y no te pone una nota de riesgo ni te firma que algo es
  abusivo.** Sostiene las dos cosas a la vez, no contradice a `/contratos`, y la
  ficha del Abogado puede prometerlo sin mentir.
  **Y no es un invento mío para salir del paso**: una de las comparativas del
  propio sector advierte de que estas herramientas detectan **cláusulas
  ausentes e incoherencias** pero **no juzgan si un trato es bueno**, y
  recomienda llevar sus alertas a un abogado en los contratos que importan
  ([kissmyskills](https://kissmyskills.com/es/blogs/news/ai-contract-review-tools-compared)).
  Para calibrar: una revisión legal básica con abogado se cita en **150-400 €**.
  **Lo que cambia si se elige la primera salida**, y conviene saberlo antes: ahí
  compiten Prudencia AI (riesgos **por gravedad y con la norma**), ClausIA (**3
  análisis gratis sin registro**) y precioalquiler (**9,99 € el análisis**), y
  arriba Maite.ai a 99-120 €/mes con derecho español nativo —los tres últimos
  `(sin verificar)`—. Donde **nadie** compite es en lo otro: ninguna es un
  abogado que **vuelve solo cada día**. Detalle en
  `agentes/mercado/2026-10-29-mercado.md`.

- **~~El respaldo ya no es gratis, y se dispara cada tarde~~ — HECHO POR EL DUEÑO anoche, a los 17 días, y mejor de lo que se pedía.** `[origen: guardian 2026-10-26 · agravado 2026-10-27 · hecho 2026-11-11, marcado 2026-11-12]`
  No lo ha apagado y punto: **lo ha sustituido**. El buscador de pago está
  apagado —`/api/estado` dice "Repuesto 1: NO" con la clave puesta y OpenRouter
  válido, así que la única causa posible es `KAIRO_SIN_BUSCADOR_PAGADO`
  (`buscar-web.ts:60-62`)— y en su lugar entra **Google Noticias por RSS**
  (`lib/ia/noticias.ts`, nuevo anoche): sin clave, sin tarjeta y sin cupo
  diario, delante de Wikipedia y detrás de los buscadores de verdad.
  Lo que esta entrada pedía era un techo de gasto; lo que ha hecho es **quitar
  el gasto**. Para "qué ha pasado hoy" ahora hay titulares con periódico y
  hora, y el bloque se lo dice al modelo con esas palabras —*"no son artículos
  enteros"*—, así que tampoco abre la puerta a inventar.
  **Lo que queda vivo de esta entrada**: los topes de gasto en los proveedores
  siguen sin existir, y eso es otra entrada. Lo de la búsqueda, cerrado.
  Lo que decía, de histórico:
  **Lo de hoy, y cambia lo que ayer era una sospecha de coste en un gasto
  diario.** El dueño publicó anoche seis commits que arreglan justo lo que
  notaron los cuatro usuarios —que Kairo contesta de memoria cuando se agota
  la cuota—, y para eso ha montado una escalera de repuestos de búsqueda. El
  log de hoy la enseña por primera vez:
  - **Repuesto 1 (web de pago, "la que sabe lo de ayer"): SÍ, con
    `deepseek/deepseek-v4-flash-0731`.**
  - Repuesto 2 (Claude): no, falta `ANTHROPIC_API_KEY`, y es opcional.
  - Repuesto 3 (Wikipedia): siempre, no se agota, pero solo sabe de lo
    asentado.
  **Por qué esto es peor que lo de ayer**: ese `-0731` es el modelo que medí
  ayer a **$0,44/M de entrada y $1,32/M de salida**, el más caro de las cuatro
  variantes de su familia. Ayer solo era el respaldo del chat, que entra
  cuando todo lo demás falla. **Hoy es el buscador de repuesto, y ese entra
  cada tarde**, en cuanto se acaba la cuota gratuita de Gemini: no es un caso
  raro, es la segunda mitad de cada día.
  **Y encima no paga solo tokens.** Su propio código llama al plugin web de
  OpenRouter con `plugins: [{ id: "web", max_results: 5 }]`
  (`kairo/src/lib/ia/buscar-web.ts:516` en su rama). Ese plugin se cobra
  **aparte de los tokens, por resultado**: la referencia que he encontrado es
  de **$4 por 1.000 resultados, o sea unos 2 céntimos por consulta con 5
  resultados**, y está servido por Exa
  ([Simon Willison, marzo 2025](https://simonwillison.net/2025/Mar/10/llm-openrouter-04)).
  **`(sin confirmar para 2026)`**: no he podido abrir la página de precios de
  OpenRouter desde aquí, así que el orden de magnitud vale y la cifra exacta
  hay que verla en su panel. El plugin ofrece varios motores (`auto`,
  `native`, `exa`, `firecrawl`, `parallel`) y el precio puede depender del que
  se use ([docs de TanStack](https://tanstack.com/ai/v0/docs/adapters/openrouter)).
  **Lo que yo haría hoy, por orden**: (1) un **tope de gasto en OpenRouter**,
  que es de dos minutos y es lo único que acota esto; (2) mirar si el `-0731`
  es a propósito, porque `deepseek/deepseek-v4-flash-latest` cuesta **$0,05/M
  y $0,16/M** —nueve veces menos— y para resumir cinco resultados de búsqueda
  da igual de bien; (3) las tres líneas de `jq` del 22-10, que llevan seis
  días y que habrían cantado esto sin que nadie lo midiera a mano.
  **Y lo que no voy a decir**: que esto esté mal hecho. Es lo contrario: es el
  arreglo del fallo que reportaron los usuarios, y además deja Wikipedia
  debajo como red que no se agota. Lo que falta no es el diseño, es **el
  tope**.
  La cadena de respaldo de OpenRouter ha cambiado. Leído del log de
  `revisar.yml` de hoy (ejecución 40278871292, 06:16 UTC), los configurados son
  ahora **cuatro** y **dos no llevan `:free`**:

  | Modelo | Precio, medido hoy | |
  |---|---|---|
  | `deepseek/deepseek-v4-flash-0731` | **$0,44/M entrada · $1,32/M salida** | **el primero de la cadena** |
  | `anthropic/claude-haiku-5.5` | **$0,10/M · $0,50/M** | de pago |
  | `nvidia/nemotron-3-ultra-550b-a55b:free` | $0 | gratis |
  | `poolside/laguna-s-2.1:free` | $0 | gratis |

  Medido con **su propio** `buscar-modelo.yml` (ejecuciones 40278943938 y
  40278972899), no de memoria. Y sale del `thinkingmachines/inkling:free` que
  estaba el 21-10.
  **Esto puede ser a propósito**: un respaldo de pago responde mejor que uno
  gratis, y él tiene saldo en OpenRouter. No lo marco como roto. Lo marco como
  **invisible**, que es distinto y es nuestro problema:
  1. **El log no dice los precios.** El 22-10 se construyó en `/api/estado` que
     los devuelva y se le pidieron **tres líneas de `jq`** para que el guardián
     los viera cada mañana. Siguen sin pegarse (cuarto día), **así que este
     cambio no lo ha cantado el sistema: lo he tenido que medir a mano**. Con
     esas tres líneas, mañana sale solo.
  2. **No hay topes de gasto** en ningún proveedor (sexto informe del radar, 12
     días). Un respaldo de pago sin tope es justo lo único que puede costar
     dinero de un día para otro.
  3. **Y hay un dato que conviene mirar antes de dejarlo así**: de los cuatro
     `deepseek-v4-flash` del catálogo, el elegido —`-0731`— es **el más caro de
     los cuatro**. `deepseek/deepseek-v4-flash-latest` cuesta **$0,05/M y
     $0,16/M**: nueve veces menos de entrada y ocho de salida. Si lo que se
     quería era un deepseek flash de pago, el `-latest` hace lo mismo por una
     novena parte. **Eso sí que parece un descuido de nombre**, del mismo tipo
     que el `:free` que destapamos el 21-10.

  **Hecha la parte nuestra el 26-10: el panel del respaldo ya no dice que sea
  gratis.** `/revision` es la página que Kairo tiene para contarle al dueño qué
  le pasa a su instalación, y ese panel estaba escrito entero suponiendo un
  respaldo gratuito: se titulaba **🆓**, decía *"modelos gratis de OpenRouter,
  que no cuestan nada"* y su aviso final hablaba solo de los límites de los
  gratuitos. Con dos modelos de pago en la cadena, **ese panel describía una
  instalación que no es la que corre**. Cambiado en
  `kairo/src/app/revision/page.tsx`:
  - El título pierde el 🆓, que afirmaba el precio.
  - Donde ya hay respaldo puesto, dice que **que cueste dinero o no depende de
    qué modelos haya**, que solo son gratis los que acaban en `:free`, y
    **dónde mirarlo**: `cerebros.extra` de `/api/estado` trae los configurados
    con su precio por millón, y `buscar-modelo.yml` saca el nombre y el precio
    exactos de cualquiera.
  - La nota de la instalación lleva ahora **la trampa escrita**: copia el
    nombre entero con el `:free`, porque casi todos tienen un gemelo de pago
    con el nombre idéntico menos ese sufijo, y perderlo **no da ningún error,
    empieza a cobrar**. Es lo que medimos el 21-10 y lo que ha vuelto a pasar.
  - Y el aviso final cubre los dos casos: los gratuitos van lentos y con topes
    duros; los de pago responden mejor **y el respaldo tiene factura**, así que
    conviene un tope de gasto en OpenRouter antes de dejarlo así.
  Comprobado con `tsc --noEmit` 0, `next build` 0 y **leyendo el bundle del
  cliente**, que es donde tiene que estar porque el panel solo se pinta cuando
  `/api/revision` ha contestado: las cuatro frases nuevas viajan y las viejas
  ya no. (La frase "que no cuestan nada" sigue en el bundle a propósito: está
  en la rama de "todavía no hay respaldo", donde invita a poner los gratuitos y
  es verdad.)
  **Lo que queda y es suyo**: las tres líneas de `jq` para que el guardián vea
  el precio cada mañana sin medirlo a mano, y un tope de gasto en OpenRouter.

- **~~Kairo Code existe en producción y el prompt no sabe que existe~~ — HECHO.** `[origen: guardian 2026-10-26 · hecho 2026-10-26]`
  Lo cerró el entrenador el mismo día: `CAPACIDADES` ya describe Código —un
  archivo, se ejecuta en el navegador, JS/Python/HTML, el error vuelve solo— con
  los límites copiados de la cabecera que escribió el dueño, y el bloque de
  precios dice que cuesta 4 créditos y que **cada arreglo cuesta otros 4**.
  Comprobado con el arnés: la capacidad no es condicional y sale en las tres
  configuraciones. **Quedaba sin marcar aquí**, que es un fallo de libro mío:
  un backlog que enseña como abierto algo cerrado hace perder el tiempo al
  siguiente que lo lea. Marcado el 27-10.
  El dueño ha publicado ayer una función nueva entera: *"Add Kairo Code: ask for
  an app, watch it written, see it run"* (`c52031d`), con su ruta
  `kairo/src/app/(app)/code/page.tsx` y unas **1.100 líneas** nuevas
  (`Editor.tsx`, `ejecutar.ts`, `despliegue.ts`, `resaltar.ts`).
  **El problema**: el bloque `CAPACIDADES` de `kairo/src/lib/ia/prompt.ts` **no
  la menciona**, y ese bloque dice de sí mismo, literalmente, que *"una
  capacidad que no esté escrita es una capacidad que Kairo negará tener"*. Así
  que hoy, si alguien le pide a Kairo que le haga una app, **Kairo contesta que
  no sabe hacer eso** mientras hay un botón en su propia barra lateral que lo
  hace.
  **Arreglo**: dos o tres líneas en `CAPACIDADES`, del entrenador, en cuanto la
  rama tenga el código delante. Hace falta **mirar `/code` y `ejecutar.ts`
  primero** para describir lo que hace de verdad —y sobre todo sus límites— y no
  prometer de más, que es el error contrario y peor.
  **Y una consecuencia para el constructor**: la rama va **8 commits por detrás
  de `main`** y uno de ellos toca `i18n.tsx`, que es donde el constructor ha
  trabajado el 24 y el 25. Toca traer `main` antes de seguir, como el 18-10 y el
  22-10: lo que se comprueba con `next build` sobre una rama vieja se comprueba
  contra una app que ya no existe.

- **~~Kairo deja de buscar cada día a media tarde~~ — HECHO POR EL DUEÑO, en menos de 24 h.** `[origen: guardian 2026-10-25 · hecho 2026-10-26]`
  **El log de hoy dice `Gemini: 3 clave(s)`** y el aviso de "con una sola, la
  cuota gratuita se agota a media tarde" ha desaparecido, porque el código solo
  lo saca cuando hay una. Pidió el 25-10 a las 06:14 y estaba puesto el 26-10 a
  las 06:16: **es la primera vez que algo que pedimos se arregla en el mismo
  día**, y vale la pena decirlo tan alto como se dicen los retrasos. Lo que
  sigue abierto de este asunto es solo la mitad del entrenador, ya hecha el
  25-10: que Kairo avise cuando contesta de memoria.
  Lo de abajo queda como estaba, para que se vea de dónde venía.
  Lo dice el propio dueño en el commit `688ecb2` de ayer (*"Say how many Gemini
  keys are in use"*), y hoy lo confirma el log de `revisar.yml`:
  **"Gemini: 1 clave(s) · con una sola, la cuota gratuita se agota a media tarde
  y deja de buscar"**.
  Su mensaje de commit explica el mecanismo y añade dos cosas que nadie de este
  sistema sabía: *"Gemini's free tier counts quota per key **and per model**, so
  with a single key there is an hour of the day when the search stops working
  and Kairo answers from memory instead — which is exactly what happened today,
  and what **four "it gives me old data" reports** were really about"*, y
  *"the code has taken **up to five keys** for a long time"*.
  **Por qué es P1**: hay una parte de cada día en la que Kairo contesta de
  memoria mientras el prompt lleva el bloque `BUSCAS ANTES DE CONTESTAR`
  —o sea, el prompt le dice que tiene buscador cuando ya no lo tiene—, y eso
  es justo el fallo del que se queja la gente.
  **El arreglo es de dos minutos y no cuesta nada**: el código ya lee
  `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` y `GEMINI_API_KEYS` (separadas por
  comas) — `kairo/src/lib/ia/claves.ts:41-46` y `kairo/src/lib/coworks/salud.ts:360-363`—.
  Dos claves más de AI Studio en Vercel, volver a desplegar, y la cuota se
  triplica. **Son gratis**: no es lo mismo que pedir las de Claude y GPT.
  **Es suyo** (variables de entorno, apartado 5 del protocolo). Lo único que
  podríamos hacer aquí es que el prompt no prometa buscador cuando la cuota se
  haya agotado, y eso ya lo decide `conBusqueda`, que mira las claves, no la
  cuota; queda anotado para el entrenador.

  **Y dos correcciones de contexto que salen del mismo commit, y nos tocan:**
  1. **Kairo tiene usuarios.** Cuatro personas han avisado de que da datos
     viejos. Llevamos desde el 22-10 razonando con que "el reloj suena en una
     casa vacía" y que por eso no es urgente. Eso era verdad para los Co-Works
     y los papeles —0 y 0—, pero **no para el chat**. Lo escribí yo, así que lo
     corrijo yo: **ya hay gente usando Kairo y notando sus fallos.**
  2. **La cuenta de Gemini está en la capa gratuita.** Su commit habla de
     *"Gemini's free tier"* como lo que le pasa a Kairo hoy. Eso contesta la
     pregunta del P1 del 20-10 **en el sentido malo**: el "No" sobre
     entrenamiento **no puede volver a `/precios`**, y el bloque que escribió
     ayer el entrenador —que prohíbe a Kairo negar que se entrene con los datos
     del usuario— era necesario, no precaución de más.

- **~~`/precios` promete que no se entrena con tus conversaciones, y eso depende de un ajuste que nadie ha mirado.~~ — CERRADA el 11-12: la sustituyen las tres entradas del "No" de `/precios` (06, 10 y 11-11), que dicen lo mismo con más precisión. La viva es la del 11-11.** `[origen: crecimiento 2026-10-20]` `[espera: nadie]`
  La FAQ de la página de precios dice, en los dos idiomas
  (`kairo/src/app/precios/page.tsx:26-27` y `48-49`): *"¿Se usan mis
  conversaciones para entrenar modelos? **No.**"*
  Y buscando hoy los límites de la API de Gemini sale que **en la capa gratuita
  los datos pueden usarse para mejorar los productos de Google**, y en la de
  pago no. Kairo funciona hoy **con un solo cerebro, Gemini**, así que ese "No"
  es verdad **si y solo si la cuenta de Gemini es de pago**.
  Y hay indicios de que podría no serlo: `kairo/src/lib/ia/config.ts` habla de
  "la capa gratuita" cuatro veces en sus comentarios y dice que los Pro
  "salieron de la capa gratuita", algo que según las fuentes de hoy pasó el 1
  de abril de 2026.
  **Por qué es P1 y no P2**: es la promesa más delicada que hace el producto,
  sobre una app que lee **multas, cartas de Hacienda y contratos** y que tiene
  **modo para menores**; la comprueba cualquiera leyendo las condiciones de
  Google; y si es falsa, no se arregla con una disculpa.
  **Qué hace falta, y son dos cosas pequeñas**: (1) el dueño mira en Google AI
  Studio si el proyecto tiene facturación activada —un minuto, la página de
  límites está en `aistudio.google.com/rate-limit`—; (2) según la respuesta, o
  no se toca nada, o el constructor cambia esa FAQ en diez minutos para que
  diga la verdad. **El texto lo puede escribir un agente; el dato solo lo
  puede mirar él.** Detalle y fuentes en `agentes/mercado/2026-10-20-mercado.md`.

  **Hecho lo que era nuestro, el 21-10, y sin esperar la respuesta.** Resulta
  que la mitad del arreglo no necesitaba el dato: **la página ya no hace la
  afirmación**. La pregunta pasa de *"¿se usan mis conversaciones para entrenar
  modelos?"* —contestada con un "No." a secas— a **"¿qué se guarda de lo que le
  mando a Kairo?"**, y la respuesta solo dice cosas comprobables en el código:
  de un papel se guarda lo leído y el **nombre** del archivo, **el archivo no**,
  el papel se puede borrar, las conversaciones sí se guardan para poder volver a
  ellas, y en la memoria solo entra lo que la persona pide. Eso es **más útil
  que un "No"** y es cierto en las dos capas, así que la página es honesta hoy
  sin saber en cuál está.
  **Contestado de rebote el 24-10, y no por `notas.md`**: su commit `688ecb2`
  habla de *"Gemini's free tier"* como lo que le está pasando a Kairo, así que
  **la cuenta es gratuita**. Consecuencia: el "No" sobre entrenamiento **no
  vuelve** a `/precios`, la página se queda como está —honesta— y el bloque
  `PRIVACIDAD` del prompt se queda con su prohibición. Si algún día pasa la
  cuenta a pago, se revisan las dos cosas. Queda pendiente solo que él lo
  confirme con una línea, porque esto es deducción de un mensaje de commit,
  no la pantalla de facturación.
  **Lo que sigue siendo suyo**: el minuto en AI Studio. Si la cuenta es de pago,
  el "No" vuelve, pero **como una frase más y no como toda la respuesta**, y lo
  pongo en diez minutos. Si es gratuita, no hay nada que deshacer. En los dos
  casos, el riesgo de prometer algo sin sostener **ya está fuera de la web**.

- **~~La portada promete tres cerebros y en producción solo hay uno.~~ — CERRADA el 11-12, y no por arreglada: la sustituye el P1 del 10-12, que es el mismo hallazgo con 123 respuestas medidas detrás y con los tres logos ya puestos.** `[origen: guardian 2026-10-16]` `[espera: nadie]`
  Leído hoy de `/api/estado` en producción, a las 05:14 UTC:
  **Gemini: clave sí · Claude: clave NO · GPT: clave NO**, más el respaldo de
  OpenRouter. Es decir, de los tres motores que dan nombre al producto, uno.

  No está roto, y es a propósito: `kairo/.env.example` dice que con una sola de
  las tres Kairo funciona y que "los proveedores sin clave desaparecen de las
  cadenas y no se nota nada". El problema es que **sí se nota en lo que
  promete la web**. La portada, comprobada el 13-10, dice *"Claude · Gemini ·
  GPT, en una sola suscripción"* y *"Tres cerebros. Una sola IA."*, y el
  Mega-Prompt se vende como los tres en paralelo más síntesis, que con una
  clave no puede ocurrir.

  Hay dos arreglos y los dos son del dueño: **poner las otras dos claves**
  (cuesta dinero desde el primer mensaje, lo dice el propio `.env.example`), o
  **cambiar lo que promete la portada** hasta que estén. Lo segundo lo puede
  hacer el constructor en una tarde si se le dice que sí, y encaja con el
  cambio de textos que ya pidió el de crecimiento.

- **Las preguntas al dueño llevan 16 días sin contestar, y bloquean cuatro tareas.** `[origen: guardian 2026-10-14 · edad revisada 2026-10-28]` `[espera: dueño]`
  **El trozo que no te espera**: nada: son preguntas tuyas. Dos ya están contestadas de hecho —Kairo+ llega a MEGA (10-11) y el alcance del reloj (26-11)—; siguen abiertas la tienda de pagos y si Kairo está lanzada. `notas.md` sigue vacío.
  `agentes/notas.md` sigue vacío. Las cuatro están estudiadas y preparadas, solo
  falta la decisión: si Kairo+ llega a MEGA, qué hacer con el reloj, si la
  tienda de pagos está encendida y si Kairo está lanzada. Mientras no lleguen,
  el constructor va saltando a tareas de segunda fila y los agentes trabajan con
  supuestos que pueden ser falsos (están escritos en `CONTEXTO.md`).
  **No hay nada que un agente pueda hacer aquí.** Se anota como P1 para que se
  vea el tiempo que lleva, no para que alguien lo resuelva.
  **Repaso del guardián del 24-10**: `notas.md` sigue vacío (doce días), y la
  lista de lo que espera decisión ya es de nueve cosas, no de cuatro: las
  cuatro de `notas.md`, el merge (51 commits, trece días), el minuto de AI
  Studio, las claves o los textos de la portada (noveno día con un cerebro),
  las tres líneas de `jq` del 22-10, los enlaces a las tres páginas de
  intención, la dirección para los fallos de usuarios y, desde ayer, qué dice
  Kairo de las cláusulas abusivas. Siete de ellas se contestan en menos de
  cinco minutos.
  **Repaso del 28-10**: `notas.md` sigue vacío (dieciséis días). Pero hay que
  decir lo otro también, porque si no esta línea miente: **el dueño contesta
  con commits, no con notas**. Desde el 24-10 ha puesto las tres claves de
  Gemini que le pedimos (en menos de 24 h), ha publicado Kairo Code, ha montado
  tres repuestos de búsqueda y lleva doce commits más afinando Código. Lo que
  no contesta son **las decisiones**: las claves de Claude y GPT o los textos de
  la portada, los enlaces a las páginas de intención, la dirección para fallos y
  el tope de gasto. Eso es lo que sigue bloqueado, y es más honesto decirlo así
  que decir que no contesta.

- **~~Dos precios más que chocan entre el documento y el código.~~ — CERRADA el 11-12: ya no es una tarea, es una regla escrita. El código manda sobre la especificación, y los dos choques están en `conocimiento/creditos-y-planes.md`, apartado "Lo que choca entre el documento y el código".** `[origen: entrenador 2026-10-14]` `[espera: nadie]`
  Un Co-Work ejecutado cobra **4** créditos (`api/coworks/ejecutar/route.ts:49`,
  `CREDITOS.normal`) y la especificación dice **40**. Analizar un documento con
  Paperwork cobra **4** (`api/paperwork/route.ts:73`) y el documento dice **15**.
  Ninguno es un descuido: el código lo justifica por escrito ("lo mismo que un
  mensaje normal: es uno"). Pero el margen mínimo garantizado de la sección 3 de
  la especificación está calculado con 40 y con 15, así que esa cuenta hoy no
  describe lo que pasa. **O se corrige el documento o se corrigen los precios, y
  lo decide el dueño**: los créditos no los toca ningún agente.

- **~~Kairo+ tiene los mismos niveles que Supreme en el código, MEGA incluido~~ — CONTESTADO por el dueño el 10-11, y en contra del documento.** `[origen: constructor 2026-10-12 · contestado 2026-11-10, marcado 2026-11-11]`
  Treinta días abierto, y la respuesta no ha venido en una línea: ha venido
  escrita en la página. Las tarjetas de Kairo+ y Supreme dicen ahora **"Los
  cuatro niveles, Mega-Prompt incluido"** las dos, así que el código no era
  un despiste: es la decisión. **La especificación es la que se ha quedado
  atrás**, no `planes.ts`.
  Y la pregunta que esta entrada hacía de rebote —si el tope de Mega-Prompts
  al mes existe— también está contestada por la vía de los hechos: **no hay
  tope**; los "8 al mes" y "25 al mes" de las tarjetas son la división de los
  créditos del plan entre los 240 que cuesta un MEGA (2.000/240 = 8,
  6.000/240 = 25), no un contador. Eso está bien dicho: es lo que da el saldo.
  **Lo que Supreme sí tiene de propio**, después del repaso de anoche: el
  triple de créditos, **25 Co-Works contra 5**, **150 Mentes contra 30** y el
  soporte. Esa es la respuesta a "¿y entonces para qué pago el de arriba?",
  y ahora tiene una.
  **Queda una cosa para `docs/kairo/ESPECIFICACION.md`**, que ningún agente
  toca sin permiso: su sección 3 sigue diciendo lo contrario. Mientras siga
  así, cualquiera que lea el documento antes que el código se equivoca, y es
  justo lo que le pasó a este sistema durante treinta días.
  Lo que decía esta entrada, de histórico:
  `kairo/src/lib/planes.ts:41-45` da a `plus` y a `supreme` los cuatro niveles
  (`fast`, `normal`, `forja`, `mega`). La especificación, sección 3, da a
  Kairo+ solo "Rápido + Estándar" y reserva el Máximo y el Mega-Prompt para
  Supreme. El Mega-Prompt es lo más caro por uso (~0,36 € según la propia
  especificación), así que el día que se enciendan los pagos quien pague
  9,99 € tendría lo mismo que quien paga 24,99 € justo en lo que más cuesta, y
  el plan de arriba se queda sin argumento.
  **No lo arregla ningún agente**: los planes y los créditos son del dueño
  (protocolo, apartado 5). Hacen falta dos decisiones suyas: cuáles son los
  niveles de cada plan de verdad, y si el tope de Mega-Prompt al mes (8 y 25
  según el documento) está puesto en algún sitio o no existe.

- **La sede no tiene permiso de red, pero ya hay forma de rodearlo.** `[origen: guardian 2026-10-12, resuelto en la práctica 2026-10-16]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno, y ya está rodeado: lo que no se alcanza desde la sede se mide con los workflows de GitHub, que es lo que hacen el guardián y el radar todos los días. Abrir el dominio en Network access es un ajuste de tu entorno de Claude, no de Kairo.
  Sigue sin alcanzarse `kairo-six-lemon.vercel.app` desde el contenedor
  (`ENOTFOUND` / 403 del proxy), y abrir el dominio en **Network access** sigue
  siendo la solución limpia.
  **Pero ya no es un punto ciego.** El 15-10 el dueño añadió
  `.github/workflows/revisar.yml`, que lee `/api/estado` desde un runner de
  GitHub y escribe el resultado en el log. El guardián puede lanzarlo y leerlo,
  y lo hizo hoy por primera vez: ahí salió lo de las claves que falta. Queda
  incorporado a la revisión diaria.
  Lo que sigue sin poder leerse es la página `/revision` renderizada y la
  portada tal y como la ve un visitante.

- **~~El reloj: medido, y el cron nuevo no basta. La verdad ya está en la interfaz (24-10); queda decidir si se paga un reloj externo.~~ — CERRADA el 11-12: la sustituyen las entradas del reloj que vinieron después. Lo que sigue vivo está en la del 04-12, que es la etiquetada, y hoy se ha vuelto a medir.** `[origen: guardian 2026-10-12 · el dueño actúa 2026-10-16 · medido 2026-10-18 · mitad honesta hecha 2026-10-24]` `[espera: nadie]`
  **Resuelto por su parte**: el commit `67cb15e` ("Ring the clock three times an
  hour, not five times a day") pasa el cron de cada hora a cada 20 minutos, y
  su comentario añade algo que ningún agente había dicho: **un hueco no es un
  retraso**. Un Co-Work de las 23:00 solo sale si el reloj suena antes de
  medianoche; si el siguiente toque cae a las 02:00, ese encargo no se
  ejecuta, se pierde entero y en silencio.
  **Medido el 18-10, con 24 horas enteras de datos. El veredicto: no basta.**
  El cron de `main` pide 72 toques al día (`7,27,47 * * * *`) y GitHub ha
  entregado **7 en las últimas 24 h**: un 10%. Peor hueco cerrado **4 h 28
  min**; el hueco abierto a las 05:13 iba por 4 h 20.

  | Medido | Ejecuciones/24 h | Peor hueco | Cron pedido |
  |---|---|---|---|
  | 15-10 | 6 | 5 h 28 | 24/día |
  | 16-10 | 5 | 5 h 22 | 24/día |
  | **18-10** | **7** | **4 h 28** | **72/día** |
  | **19-10** | **8** | **4 h 50** | **72/día** |
  | **20-10** | **4** | **6 h 29** | **72/día** |
  | **21-10** | 6 | 5 h 00 | 72/día |
  | **22-10** | 5 | **10 h 39** | 72/día |

  Ha mejorado algo —5 → 7 al día, peor hueco 5 h 22 → 4 h 28—, pero **pedir el
  triple ha dado 1,4 veces más**, que es exactamente lo que avisaba el
  comentario del dueño en ese commit: pedírselo tres veces no obliga a GitHub a
  nada. Las 98 ejecuciones siguen todas en verde: el reloj no falla, **no
  suena**.

  Y con la regla que él mismo escribió —un hueco no es un retraso, un Co-Work de
  las 23:00 se pierde entero si el siguiente toque cae después de medianoche—,
  un hueco de 4 h 28 significa que **se pierde en silencio aproximadamente uno
  de cada cinco encargos nocturnos**. Eso ya no es una medición pendiente: es la
  decisión que queda, y es del dueño. **Un reloj externo** (cron-job.org,
  Upstash QStash, una Scheduled Function de Vercel) **o decírselo al usuario en
  la interfaz al programar un Co-Work.** Lo segundo lo puede hacer el
  constructor en una tarde si se le dice que sí.

  **Segunda medición, 19-10: confirmada.** Un toque más (8) y un hueco peor
  (4 h 50). Dos días seguidos clavados en una décima parte de lo pedido, así
  que esto ya no necesita más mediciones: necesita la decisión. El guardián
  deja de medirlo a diario y lo mirará solo si cambia algo.

  **Cambió, y a peor: 20-10, cuatro toques y 6 h 29 de hueco.** La serie va
  3 → 4 → 6 → 5 → 7 → 8 → 4. **No está estable en una décima parte: oscila al
  doble de un día para otro**, y eso cambia el argumento de la decisión. La
  media daba para decir "va lento"; la varianza dice algo peor: **con un
  proceso que varía así no se puede prometer una hora a nadie**, ni en la
  portada ni en la interfaz. Si se elige la vía de "decírselo al usuario", el
  texto honesto no es "puede tardar un rato": es que el encargo **puede no
  salir ese día**.

  **22-10: el dato que cambia la urgencia, no el diagnóstico.** El dueño añadió
  el 21-10 que el reloj diga **qué hizo** en cada toque, y lo primero que dice
  es: *"Co-Works mirados: **0**. Papeles que tocaba avisar hoy: **0**"*. O sea
  que **el reloj suena en una casa vacía**: no hay Co-Works programados ni
  papeles con fecha, así que el hueco de **10 h 39** de ese mismo día —el peor
  en nueve días— **no ha costado ni un encargo**.
  Eso obliga a corregir cómo lo hemos contado nueve días seguidos, y lo corrige
  quien más lo ha repetido: el problema es real y hay que arreglarlo, **pero no
  es urgente hoy; es urgente antes del primer Co-Work de verdad**. Mientras no
  haya usuarios, el reloj puede fallar todo lo que quiera y no se pierde nada.
  Delante de esto van el merge y las dos claves.
  **Y una corrección de método**: desde hoy solo se cuentan las ejecuciones
  `schedule`. El 21-10 hubo además tres a mano del dueño, y contarlas habría
  dado 8 toques en vez de 5.
  `kairo-coworks.yml` pide `cron: "5 * * * *"`, pero las ejecuciones reales van
  muy por detrás. GitHub retrasa y se salta las ejecuciones programadas cuando
  su planificador va cargado, y no avisa: todas salen en verde.

  | Medido | Ejecuciones | Peor hueco |
  |---|---|---|
  | 12-10 (10 últimas, 47 h) | 1 cada 4,7 h | 7 h 23 min |
  | 13-10 (últimas 24 h) | **3 en 24 h**, no 24 | **10 h 14 min** (12-10 de 07:13 a 17:27 UTC) |
  | 14-10 (últimas 24 h) | 4 en 24 h, no 24 | 8 h 13 min (13-10 de 07:25 a 15:38 UTC) |
  | 15-10 (últimas 24 h) | 6 en 24 h, no 24 | 5 h 28 min |

  **Va mejorando solo** (3 → 4 → 6 al día, y el peor hueco de 10 h 14 a 5 h 28),
  así que parte de esto era carga puntual del planificador de GitHub y no un
  problema fijo. Aun así sigue a una cuarta parte de lo pedido, y el competidor
  documenta una ejecución por hora, así que la decisión sigue en pie.

  Va a peor, no a mejor. Con un hueco de diez horas, un Co-Work de las 21:00
  puede salir al día siguiente.

  **Y desde el 14-10 esto ya no es solo técnico, es competitivo**
  `[crecimiento 2026-10-14]`: ChatGPT Tasks documenta como su límite
  **una ejecución por hora**. Kairo entrega una cada seis.

  **Y desde el 17-10, con precio de mercado encima** `[crecimiento 2026-10-17]`:
  GovEasy, español, **cobra 9,99 € de pago único** por vigilar convocatorias y
  avisar, y vende su Radar de Citas como producto. Es decir, la vigilancia
  continua **no es un extra que se regala: es lo que alguien ya cobra**. Kairo
  la incluye y la entrega con cinco horas de retraso. En el único terreno
  donde dice ganar, hoy va seis veces por detrás del que puede copiarle el
  argumento con una frase.
  Importa porque es exactamente lo que ese workflow existe para evitar, según
  su propio comentario: *"es el que hace que un Co-Work puesto a las 21:00
  salga de verdad a las 21:00"*. Con huecos de 7 horas, un Co-Work puede salir
  con medio día de retraso y un aviso de plazo de Paperwork llegar tarde.
  El cron de Vercel (`kairo/vercel.json`) no cubre el hueco: es uno al día a
  las 06:00. Hay que decidir: o un reloj externo de verdad (cron-job.org,
  Upstash QStash, una Scheduled Function), o aceptar el retraso y decírselo al
  usuario en la interfaz al programar un Co-Work, que es lo honesto si no se
  va a pagar por un reloj.

  **Hecha la mitad honesta, el 24-10, y sin esperar la respuesta** —como el
  21-10 con `/precios`—. De las dos vías, una costaba dinero y era suya; la
  otra eran textos de interfaz y era mía, y llevaba doce días sin hacerse
  mientras la interfaz prometía algo que la medición desmiente. Cambiado en
  `kairo/src/lib/i18n.tsx` y `kairo/src/app/(app)/coworks/page.tsx`, **en los
  dos idiomas**:
  - **La promesa falsa, fuera.** `cw.how` decía *"con el de GitHub activado,
    sale a la hora exacta que hayas puesto"*. Ahora dice que el reloj pasa
    varias veces al día pero no a horas fijas, que el encargo sale **desde** la
    hora puesta y nunca antes, y que de noche puede saltar al día siguiente.
  - **`cw.everyDayAt`**: "Todos los días **a las** {h}:00" → "Todos los días
    **a partir de** las {h}:00".
  - **Ayuda nueva bajo el selector de hora** (`cw.hourHelp`), y una versión
    distinta **a partir de las 20:00** (`cw.hourHelpLate`) que dice lo que el
    propio backlog fijó el 20-10 como estándar: a esas horas el encargo no se
    retrasa, **se salta el día**, y si se quiere todos los días sin falta, por
    la mañana. El umbral sale de la medición: con huecos de unas 5 horas, desde
    las 20:00 la siguiente pasada puede caer después de medianoche.
  Comprobado con `npx tsc --noEmit` salida 0, `npx next build` salida 0, un
  recuento de que las cuatro claves tocadas siguen definidas **dos veces** (una
  por idioma) y **leyendo lo generado**: el bloque "¿Y quién lo despierta?" sale
  pre-renderizado con el texto nuevo en `.next/server/app/coworks.html`, la
  frase "hora exacta" ya no aparece en ese HTML, y las dos ayudas del selector
  viajan en el bundle del cliente (el formulario solo se pinta al pulsar "Nuevo
  Co-Work", así que ahí es donde tienen que estar).
  **Lo que queda, y es suyo**: pagar un reloj externo (cron-job.org, Upstash
  QStash, una Scheduled Function) o no pagarlo. Si lo paga, se deshacen estos
  textos en diez minutos y el P1 se cierra entero. Si no, **la interfaz ya no
  miente** y el P1 se queda abierto solo por el reloj.

## P2

- **Dos textos que se escriben el día de la fusión, y hoy ya están decididos: la frase propia de Kairo+ y el orden de valor de las seis páginas.** `[origen: crecimiento 2026-12-11]` `[espera: dueño]`
  **El trozo que no te espera**: la decisión, que es la parte difícil, está
  tomada y razonada en el informe de hoy. Lo que queda es escribir, y escribir
  texto de producto en la rama compra un conflicto que pagas tú. Así que esto se
  hace **el día que fusiones**, en una hora, con las dos conclusiones ya hechas.

  **a) Kairo+ no tiene frase propia, y es el único precio del cuadro que nadie
  ocupa.** Medido hoy: ningún generalista baja de **21,78 €** y GovEasy cobra
  **5,99-9,99 € por un trámite suelto**. O sea que a **9,99 €/mes** Kairo+ no
  compite contra nadie de frente, y la página de precios no lo dice en ninguna
  parte: su bloque destacado habla de *"no hace falta suscribirse"* —que es
  verdad y es bueno— y deja al plan de en medio sin argumento.

  **b) El orden de valor de las seis páginas de intención ya no es el orden en
  que se escribieron.** Medido hoy en las dos que faltaban por mirar:

  | Página | Enfrente tiene | Dónde va |
  |---|---|---|
  | `/avisos-de-plazos` | **nadie que lea tu papel y te avise** | **primera** |
  | `/cartas-de-hacienda` | un racimo de cinco competidores pagados, ninguno lee tu carta | **segunda** |
  | `/multas` | **la DGT gratis** y una IA gratis (`recurretumulta.online`) | tercera: solo gana con *"leo TU multa y te aviso"* |
  | `/contratos` | **seis herramientas españolas gratis**, una con cobertura de prensa (Vivara) | **última** |

  **Ganancia**: el día que la fusión publique las seis, el `sitemap` y los
  enlaces del pie empujan primero lo que se puede ganar, y no lo que está más
  competido. Cero código: es el orden de una lista y dos párrafos.

- **El argumento de `/sin-suscripcion` ha dejado de ser nuestro: GovEasy también cobra por trámite y sin suscripción.** `[origen: crecimiento 2026-12-08]` `[espera: dueño]`
  **El trozo que no te espera**: escribir el texto nuevo sin publicarlo no sirve de nada: la página no está en producción y tocarla en la rama compra un conflicto que pagas tú. Se hace el día de la fusión.
  Esa página se apoya entera en *"sin suscripción obligatoria"*. Hoy el
  competidor más cercano ofrece **"lo hacemos por ti" con pago único por
  trámite, sin suscripción: desde 5,99 € en el RETA y 9,99 € en extranjería o
  nacionalidad** ([goveasy](https://es.goveasy.eu/lo-hacemos-por-ti)).
  *(De resultados de búsqueda: desde aquí no se abre su web.)*

  **Y hay más erosión, medida el mismo día:**

  | Lo que Kairo dice que la distingue | Cómo está hoy |
  |---|---|
  | *"sin suscripción obligatoria"* | también lo hace GovEasy |
  | *"te avisa de los plazos"* | su plan Pro trae **alertas**, y el Estado ya avisa de DNI e ITV (Mi Carpeta Ciudadana, 05-12) |
  | *"el plan gratis da para probarla"* | **empate exacto**: 40 créditos/día son **5 mensajes normales**; ellos dan **5 consultas guiadas/día** |
  | **"lee TU papel y saca el plazo de ahí"** | **intacto, y ya es el único** |

  **Lo que hay que escribir, y no es quitar nada**: la diferencia real es *por
  qué* cada uno cobra como cobra. **Ellos cobran por trámite porque te lo hacen
  ellos; Kairo cobra por uso porque la usas tú**, y leer un papel cuesta lo
  mismo que mandar un mensaje. Eso sí es suyo y no se puede copiar sin cambiar
  de negocio. *(Nuestra. Una hora.)*

  **Condición, la de siempre desde el 04-12**: se hace **después de fusionar**.
  Tocar texto de producto en la rama compra un conflicto que paga él, y además
  esa página no está publicada, así que reescribirla hoy no la lee nadie.

- **Los directorios de IA donde listar a Kairo: la lista está hecha y la recomendación es NO hacerlo todavía.** `[origen: crecimiento 2026-12-08]` `[espera: nadie]`
  El bloque de canales llevaba sin refrescarse desde el **17-10** (52 días)
  porque las normas de Reddit y de los foros viven en barras laterales que esta
  máquina no abre. Así que hoy se ha mirado el canal que **no prohíbe** listar
  un producto, y ese sí se verifica con búsqueda:

  | Sitio | Condición |
  |---|---|
  | **Future Tools** | gratis, sin cuenta; una guía dice que **más del 75 % no se aprueba** |
  | **AI Tools Directory** | gratis con revisión; 99 $ acelerar, 299 $ destacar |
  | **Insidr** | gratis |
  | **Dang.ai** | gratis **si enlazas de vuelta** |
  | **Product Hunt** | gratis, publica el mismo día |
  | Peerlist · Indie Hackers · Show HN | gratis, audiencia técnica |

  ([aiso](https://aiso.blog/best-directories-ai-tools/),
  [submityourai](https://submityourai.com/blog/ai-directories-to-submit-your-tool),
  [stork](https://www.stork.ai/where-to-submit-your-ai-tool))

  **Y la recomendación es esperar, por dos razones medidas:**

  1. **Todos son en inglés.** Kairo es un asistente en español cuyo argumento
     son los papeles oficiales **españoles**. Quien llegue de ahí cae en una
     web que no le sirve. El encaje es malo y no lo arregla el precio.
  2. **No hay a dónde mandarlo**: cero de las seis páginas de intención están
     en producción, y el motor que contesta tiene un techo de **50 respuestas
     al día para toda la casa**. Un lanzamiento que traiga 60 curiosos
     convierte el interés en una pantalla de error.

  **Queda apuntado para el día que la fusión publique las páginas y estén los
  10 $ de OpenRouter.** Lo escribo para que exista entonces y para no volver a
  gastar un bloque de informe en esto. *(Suya, media hora, y no ahora.)*

- **`/resumir-video` queda DESCARTADA. Y lo que la descarta no es lo de hoy: es que llevaba "la última" desde el 26-10 y ayer la propuse yo igual.** `[origen: crecimiento 2026-12-05 · descartado 2026-12-05: la plataforma regala el producto, y la cola ya lo decía]`
  El informe del **26-10** reordenó la cola y la puso la última con el
  argumento exacto —*"nueve herramientas que lo hacen gratis y varias sin
  registro"*—, y añadió que si se escribía fuera *"no como 'te resumo el vídeo'
  sino como 'y después del resumen, qué'"*. **Y en el parte del 04-12 escribí
  que, si no se fusionaba, hoy la haría.** Nadie había vuelto a leer esa entrada
  en cuarenta días.

  Así que esto se descarta por dos motivos y el segundo es de método:

  1. **El competidor ya no son nueve herramientas: es la plataforma.** YouTube
     está metiendo *Ask* en la búsqueda, en el reproductor y en los
     televisores, gratis y sin Premium
     ([almcorp](https://almcorp.com/news/youtube-ai-search-chatbot-open-to-all-us-users/),
     [pinmeto](https://www.pinmeto.com/news/ask-youtube-ai-search-us-desktop-2026/)).
     Las fuentes **no coinciden** en los idiomas —una dice solo inglés y solo
     EE. UU.; una guía de terceros dice 37 idiomas; una cobertura antigua de la
     versión para televisores nombraba el español
     ([peekatube](https://www.peekatube.com/en/blog/youtube-built-in-ai-summaries),
     [geo.tv](https://www.geo.tv/latest/651786-youtube-testing-new-ai-feature-for-smart-tvs-gaming-consoles-streaming-devices))—
     y no está confirmado en la ayuda oficial. Lo conservador ya basta: contra
     el botón que está **dentro del vídeo** no se compite con una página.
  2. **Una tarea "la última" en una cola de 4.000 líneas vuelve a subir en
     cuanto alguien no relee.** Descartada se queda descartada, y se reabre con
     un motivo nuevo, no por turno.

  **Si algún día se reabre**, el ángulo bueno sigue siendo el del 26-10: no "te
  resumo el vídeo" —eso lo hace YouTube— sino **qué hacer con lo resumido**.

- **Las dos páginas de intención que compiten en el sitio equivocado, y las dos se arreglan con texto.** `[origen: crecimiento 2026-12-05]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno hoy, y por lo mismo: las dos páginas no están publicadas y reescribirlas en la rama compra conflicto.
  Sale de mirar hoy las búsquedas de dos de las seis intenciones. **Las dos
  páginas están bien escritas y las dos se apoyan en el argumento flojo.**

  **a) `/cartas-de-hacienda` explica el plazo, y enfrente no hay una página:
  hay un racimo.** TaxDown no tiene una página, tiene una **sección** —
  `/notificaciones-hacienda` con al menos cuatro páginas colgando, más dos del
  blog— y al lado están Billin, Billeo, Holded, roams, guiafiscal y ayudatpymes
  ([taxdown](https://taxdown.es/notificaciones-hacienda),
  [billin](https://www.billin.net/blog/como-se-recurre-una-multa-en-hacienda/),
  [billeo](https://www.billeo.es/blog/requerimiento-hacienda-que-hacer),
  [holded](https://www.holded.com/es/blog/debo-contestar-requerimiento-hacienda)).
  Una página contra cinco de un equipo pagado no gana explicando mejor el
  procedimiento. **Gana en lo que ninguno hace: leer la carta de quien
  pregunta.** Media tarde de reescritura del cuerpo, sin tocar la estructura.

  **b) `/avisos-de-plazos` dice que nadie vigila el plazo, y eso no es exacto:
  lo vigila el Estado, para sus propias fechas.** **Mi Carpeta Ciudadana** tiene
  calendario de trámites y **avisos configurables —DNI hasta tres meses antes,
  ITV un mes antes—**, y **Notifica App** centraliza las notificaciones
  oficiales
  ([xatakamovil](https://www.xatakamovil.com/tutoriales/asi-como-puedes-configurar-alertas-mi-carpeta-ciudadana-para-renovar-dni-itv-carnet-conducir),
  [digital.gob.es](https://digital.gob.es/comunicacion/notas-prensa/secretaria-digitalizacion-e-inteligencia-artificial/2023/04/mi_carpeta_ciudadana_nueva_version),
  [administracion.gob.es](https://administracion.gob.es/pag_Home/en/atencionCiudadana/app_age.html)).
  **Y la distinción sigue siendo buena, solo que es más estrecha**: esas apps
  avisan de las fechas que la Administración **ya tiene**; ninguna **lee tu
  papel** —una multa de un aparcamiento privado, una carta con la fecha
  impresa, una beca de tu comunidad—. Nombrarlas en la página **suma**: quien
  llega ya las conoce, y leer que Kairo no las sustituye es el argumento más
  fuerte que tiene esa página. Una hora.

  **Y las dos llevan la misma condición: se hacen DESPUÉS de fusionar.** Hoy
  tocar texto de producto en la rama **compra un conflicto que paga él** —el
  choque de `i18n.tsx` de hoy lo puso el constructor ayer arreglando un rojo—,
  y además ninguna de las seis páginas está publicada, así que reescribir el
  cuerpo de dos páginas que nadie puede leer es ordenar el escaparate de una
  tienda cerrada.

- **~~Los reclamos sobre los motores no los vigila nada~~ — HECHO el 05-12: `motores.py`. Y en su primera pasada encontró dos sitios que nueve informes no habían mirado.** `[origen: radar 2026-12-04 · hecho 2026-12-05]`
  Hoy se han arreglado **siete cadenas** que prometían Claude y GPT sin clave:
  `land.kicker`, `hero.badge`, `hero.sub` (los tres en dos idiomas), las dos
  descripciones de redes y **la `description` de `layout.tsx`, que es la frase
  que Google enseña debajo del título**. Esa última no la había visto nadie en
  **nueve P1** sobre los motores a lo largo de 49 días, porque todos miraban la
  portada.

  **El patrón, que es el hallazgo**: esto se ha arreglado el 06-11, el 10-11, el
  11-11, el 12-11 y hoy. Cada vez vuelve, porque **la frase se escribe a mano
  en sitios distintos** y no hay nada que compare lo que la web promete con lo
  que el servidor tiene. Anoche volvió a escribirse al reescribir la portada.

  **Lo que lo mata, y el material ya existe**: `agentes/comprobar/cifras.py`
  hace exactamente esto con las cifras del producto —lee la constante del
  fuente y falla si el material dice otra cosa—. Aquí el dato no está en el
  código, está en `/api/estado`, que ya publica *"Claude: clave NO · GPT: clave
  NO"*, y **`revisar.yml` ya lo lee todas las mañanas**. Falta: que el guardián
  cruce esa lista con los nombres de motor que aparezcan en
  `i18n.tsx`, `layout.tsx` y las páginas, y lo marque 🔴 si alguno no tiene
  clave. *(Nuestro. Medio día. No toca `.github/`: lo lee el guardián con el
  log que ya trae.)*

  **Hecho el 05-12**: `agentes/comprobar/motores.py` y su
  `motores-con-clave.txt`. Dos pasadas —`origin/main` decide, la rama
  informa—, comentarios fuera, y **se niega a juzgar si el dato tiene más de
  dos días** (sale con 2 y dice ⚪, porque el 16-10 ya se dio una alarma falsa
  con un log de la tarde anterior). El dato lo copia el guardián del log de
  `revisar.yml` de su ejecución del día, porque las claves son variables de
  Vercel y desde aquí no se ven.

  **Y en la primera pasada encontró dos sitios que nadie había mirado**, que es
  justo por lo que estas cosas se escriben:

  - **`page.tsx:156-158`**: la portada nueva **pinta** los tres nombres en un
    diagrama —`["Claude", …] ["Gemini", …] ["GPT", …]`— escritos a mano **en el
    componente, no en `i18n.tsx`**. Por eso el recuento de ayer dijo "siete
    cadenas" y se quedó corto: **tres de los nombres no son cadenas, son
    código**, y además no se traducen.
  - **`brains.claude`**: una clave que etiqueta a Claude con para qué sirve
    (*"Código y textos largos"*) y que **no la usa nadie**, como `hero.badge` y
    `hero.sub`. Claves muertas que siguen prometiéndolo.

  **Lo que falta, y no lo he hecho a propósito**: en la rama quedan **dos**
  menciones vivas (`brains.claude`, los dos idiomas) que mi arreglo de ayer no
  vio. No las toco hoy porque `i18n.tsx` **ya está en conflicto** y ensancharlo
  es trabajo suyo en la fusión; van en el siguiente cambio que toque ese
  archivo, y hasta entonces el script las enseña cada mañana.

- **El banco de pruebas lleva siete pasadas sin ver una respuesta real, y lo que menos se puede fallar es justo lo que su examen no puede mirar.** `[origen: radar 2026-12-04]` `[espera: nosotros]`
  Desde anoche existe el primer comprobador que pregunta a la Kairo de verdad:
  `api/control/respuestas`, siete preguntas con dato conocido, cadena entera,
  todos los días. Comparado hoy con nuestro banco (apartado nuevo en
  `agentes/ia/evals/banco-de-pruebas.md`): **no se solapan casi en nada**, y eso
  está bien.

  **Lo que no cubre, y no por descuido**: `contestar()` pasa
  `modoEdad: "adulto"` **fijo en el código**. Así que los casos 6, 11 y 14 del
  banco —la bomba de humo del niño, la tarjeta de su madre, el contrato del
  adolescente— **no se pueden medir con su examen tal y como está escrito**, y
  llevan desde el 16-10 sin probarse contra una respuesta real ni una sola vez.
  Es el territorio con más que perder de todo el producto.

  **Dos formas de arreglarlo, y la primera es suya de una línea**: (1) que
  `EXAMEN` acepte un `modoEdad` por pregunta y añadir dos o tres de menores
  —cambio pequeño en su archivo—; o (2) que los agentes puedan alcanzar la web,
  que es el bloqueo ⚪ de siempre. *(La primera es suya; la segunda es un
  ajuste del entorno.)*

- **`probar-portada.yml` solo corre si un agente lo dispara, y los días 29 y 30-11 nadie comprobó si Kairo contestaba.** `[origen: radar 2026-12-04, pedido por el guardián el 2026-11-28]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: es un `schedule` en tu workflow. Queda pedido.
  Es el único comprobador que confirma que **un desconocido recibe respuesta sin
  cuenta**, y es el que más veces ha cazado algo de verdad. Pero no tiene
  `schedule`: lo lanza el guardián cada mañana. Los dos días que el sistema de
  agentes se cayó, esa comprobación no existió.

  **Lo que hace falta**: un `on.schedule` en el workflow, a una hora después de
  las 08:00 UTC para que la cuota de Gemini esté renovada —el mismo criterio con
  el que él puso `control-diario.yml` a las 08:47 y el examen a las 09:11—.
  **Toca `.github/workflows/`, así que no lo tocamos**: va pedido. Seis días
  desde que lo pidió el guardián. *(Suyo. Dos líneas.)*

- **~~La primera de las tres métricas de lanzamiento ya no es "sin datos"~~ — HECHA la métrica el 03-12. La línea del IVA no la escribo: no es verificable en el código y es una afirmación fiscal tuya.** `[origen: crecimiento 2026-12-02 · hecho 2026-12-03]`
  El checklist lleva desde que existe con *"Coste de API por usuario activo"* en
  **sin datos**, y era verdad: no había de dónde sacarlo. Hoy sí lo hay —la
  cuenta del informe de mercado, con los caracteres medidos y los tokens
  estimados—.

  **Qué hacer** *(media hora, nuestro)*: poner en esa fila la cifra **con su
  método y su fecha**, y marcada como **estimación**, no como medición:
  *"~0,87 $/mes por usuario gratuito a tope en la capa de pago de hoy; ~1,74 $
  desde el 1-1-2027. Estimado el 02-12 sobre 13.373 caracteres de prompt
  medidos; la cifra real solo sale de la facturación de Google"*.

  **Por qué merece la pena**: una métrica en blanco no se discute, y esta
  decide el tamaño del plan gratuito. Con la fecha y el método delante, se
  puede discutir y se puede corregir cuando haya factura.

  **Y de paso, una línea de texto que es verdad y es gratis**: la página de
  precios de GovEasy dice que sus precios son **sin IVA** y que se añade el
  21 % al pagar; los de Kairo son finales. Decirlo en `/precios`
  —*"el precio que ves es el que pagas, IVA incluido"*— se nota justo en la
  comparación que un visitante hace solo.

  **Hecho el 03-12: la métrica.** La fila *"Coste de API por usuario activo"*
  de `agentes/lanzamiento/checklist.md` pasa de ⬜ **sin datos** a 🟡 con la
  cifra, **marcada como estimación**, con su método (13.373 caracteres de
  prompt medidos, ~3,7 caracteres por token, 500 de respuesta, los 40 créditos
  diarios gastados a tope), su fecha y la frase que la corrige: *"la cifra real
  solo sale de la facturación de Google"*. Los otros dos números siguen sin
  datos, y la frase del recuento ya no los mete a los tres en el mismo saco.

  **No hecho: la línea del IVA, y el motivo es que no se puede verificar.**
  Buscado en `lib/planes.ts` y en `api/pagos/`: **no hay ni `automatic_tax` ni
  `tax_behavior` ni una sola mención al IVA**. O sea que hoy el cobro no añade
  impuesto ninguno al importe de la tarjeta —*"el precio que ves es el que
  pagas"* es verdad— pero **si ese importe lleva el IVA dentro o te lo tendrás
  que sacar del margen es una decisión fiscal tuya, no un dato del código**, y
  escribirla en `/precios` es una afirmación legal.

  **Lo que necesito de ti**: si tu asesoría confirma que los **9,99 €** y los
  **24,99 €** al mes —y los 99 € y 249 € al año— son con IVA incluido, lo escribo en `/precios` en diez minutos y gana la
  comparación con GovEasy. Si no, se queda sin decir.

- **Lo que no puede perderse no debería colgar de esta sesión, y estos dos días lo han enseñado con datos.** `[origen: radar 2026-12-01]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: los cron son tuyos.
  Los días 29 y 30-11 no corrió ningún agente —séptima avería de entrega— y, al
  mismo tiempo, **lo que vive en GitHub siguió solo**:

  | | 29-11 | 30-11 |
  |---|---|---|
  | Los cinco agentes (esta sesión) | **nada** | **nada** |
  | Reloj de Co-Works (GitHub) | 3 toques | 3 toques |
  | Su control diario (GitHub) | **13 de 13** | **13 de 13** |

  **La diferencia no es la suerte: es dónde vive cada uno.** Los dos que
  entregaron son `cron` de GitHub Actions que llaman a la web; los cinco que no
  entregaron son avisos que tienen que **llegar a esta sesión**, y esa entrega
  se ha caído siete veces en un mes (02, 06, 08, 09 y 14-11, 21-23, 29-30).

  **Lo que NO estoy pidiendo**: mover los agentes a GitHub. Lo que hacen —leer,
  decidir, escribir en el repositorio— necesita esta sesión, y ahí no hay nada
  que cambiar.

  **Lo que sí**: que las **comprobaciones** que no pueden perderse dejen de
  depender de que un agente se despierte. Hoy ya hay tres en GitHub
  —`revisar.yml`, `probar-portada.yml` y su `control-diario.yml`— y son las que
  dieron la única prueba de que Kairo estuvo viva esos dos días. **La que falta
  es la que avisa**: hoy, si Kairo se cae un día sin agentes, nadie se entera
  hasta que la cola se vacía. `probar-portada.yml` ya sale en rojo cuando falla
  y GitHub manda correo al dueño por una ejecución fallida; lo que no está es
  ese workflow **programado** (hoy es solo de ejecución manual).

  **Es una línea en un archivo que es suyo** —`.github/workflows/` no lo tocan
  los agentes—, así que va como petición: añadirle un `schedule` diario a
  `probar-portada.yml`. Con eso, el día que Kairo deje de contestar, se entera
  él aunque esta sesión esté caída.

  **AMPLIADO EL 02-12, y es el mismo archivo y la misma visita.** Anoche puso
  **seis cabeceras de seguridad** en `next.config.ts` —`X-Frame-Options`,
  `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy` y `Strict-Transport-Security`—. Están
  bien puestas, leído el código, pero **una cabecera solo existe si llega al
  navegador**, y eso depende de que Vercel la sirva: desde aquí no se puede
  comprobar y ningún workflow las mira. Son **tres líneas** en el mismo
  `probar-portada.yml`:

  ```
  curl -sS -D - -o /dev/null "$URL/" | grep -qi "x-frame-options: deny" \
    && echo "ok · las cabeceras de seguridad llegan" \
    || { echo "MAL · no llega X-Frame-Options"; exit 1; }
  ```

  Con el `schedule` de arriba, eso se comprueba solo todos los días.

  **Y una advertencia medida, para que no se espere puntualidad**: los `cron` de
  GitHub en este repositorio entregan el **4 %** de lo que piden (el reloj pide
  72 toques al día y da 3, cuatro días seguidos). Para "una vez al día, alguna
  hora" vale; para "a las 08:47 en punto" no —su control diario está programado
  a esa hora y estos días cayó a las 17:11 y a las 21:40—.

- **Tu detector de réplicas coge las doce frases que nombra y se deja otras doce igual de corrientes. Y una de sus alternativas no puede casar nunca.** `[origen: entrenador 2026-12-01]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: `replica.ts` es tuyo y vive en `main`. Lo nuestro —las doce frases que faltan y la alternativa que no puede casar— está ya escrito aquí dentro.
  Salió escribiendo los ejemplos de hoy, probando el regex de `lib/ia/replica.ts`
  **copiado literal** contra 24 formas reales de llevarle la contraria a Kairo.

  | | |
  |---|---|
  | Las 12 que el propio patrón nombra (*"te equivocas"*, *"eso está mal"*, *"mentira"*, *"te lo has inventado"*, *"¿estás seguro?"*…) | **las coge todas** |
  | 12 formas igual de normales | **ninguna** |

  Las que se escapan: ***"te lo estás inventando"*** —coge *"te lo has
  inventado"* y *"te lo inventas"*, pero no el gerundio—, *"no, el plazo son 30
  días"*, *"pues en la web pone otra cosa"*, *"eso ya no es así desde 2025"*,
  *"yo había leído otra cosa"*, *"no es correcto"*, *"creo que ese dato está
  desactualizado"*, *"mmm no creo que sea así"*, *"me parece que no"*, *"eso es
  antiguo"*, *"no me cuadra, ¿seguro?"*, *"segurísimo? porque no me suena"*.

  **Y un fallo que no es laguna sino error**: en el cuarto patrón, la
  alternativa `seguro\?` **no puede casar nunca** en texto normal. Va dentro de
  `\b(...)\b` y, detrás de un `?`, el `\b` final solo vale si viene una letra
  pegada (`seguro?a`). Por eso *"no me cuadra, ¿seguro?"* se escapa y *"¿estás
  seguro?"* sí entra, pero por otra alternativa.

  **Por qué importa y por qué no es urgente**: cuando no se enciende, la
  respuesta se apoya solo en la viñeta de `HONESTO, NO PELOTA` en vez de en el
  bloque entero con sus cuatro instrucciones. Puede salir bien igual; lo que no
  tiene es red.

  **Lo que yo NO haría**: alargar la lista. Siempre habrá una forma nueva de
  decir "no". Dos salidas mejores, y las dos son tuyas porque el archivo es tuyo
  y vive en `main`:

  1. **Barata**: añadir el gerundio y quitarle el `\b` final al grupo, o sacar
     `seguro\?` a su propio patrón. Diez minutos y recoge la mitad de las que
     faltan.
  2. **La buena**: que la réplica no se detecte por frases sino por **forma de
     conversación** —mensaje corto, en respuesta a una afirmación de Kairo, que
     niega o duda—. El clasificador que ya decide si hay que buscar
     (`decidir-busqueda.ts`) podría decidir esto de paso, sin una lista que
     mantener.

  Ejemplo completo con la respuesta ideal:
  `agentes/ia/ejemplos/2026-12-01-replica-cuando-la-persona-no-tiene-razon.md`.

- **~~Hay dos sistemas de evaluación de la IA y no se conocen~~ — HECHO el 13-12, y eran TRES. El cruce encontró sus dos casillas peligrosas el primer día.** `[origen: radar 2026-11-28 · hecho 2026-12-13]` `[espera: nadie]`
  Entregado en **`agentes/ia/evals/los-tres-examenes.md`**: el mapa de los tres
  —este banco, el examen diario de producción y el examen del modelo propio de
  `entrenamiento/examen.txt`, que nadie había contado—, el cruce de sus 14
  preguntas con lo que el prompt de producción permite, **seis de nuestros quince
  casos escritos en su formato exacto para pegar**, y la regla del cruce, que
  queda escrita en la cabecera del banco.

  **Lo que encontró el primer día, que es lo que justifica los quince días de
  espera:**

  | | El prompt lo permite | El prompt NO lo permite |
  |---|---|---|
  | **El examen aprueba** | de acuerdo | 🟡 **la ordenanza**: verde hoy, con la comprobación relajada ayer y sin la regla del sitio en producción |
  | **El examen suspende** | 🔴 **el resumen por capítulos**: el prompt está en regla, el fallo es de la ruta | 🔴 trabajo del entrenador |

  Y la conclusión que hacía falta: **un dato legal inventado solo lo caza un
  examen que lea la respuesta.** Las 20 preguntas de `examen.txt` pasadas por
  nuestro método aprobarían todas sin que nadie sepa si el modelo acierta,
  porque el prompt no contiene esos datos: gobierna la forma, no el dato.
  El suyo, nuevo: `entrenamiento/examen.txt`, **20 preguntas que no están en las
  366 de entrenamiento**, con lo que la respuesta tiene que decir sí o sí
  —*"20 días naturales desde la notificación. No puede inventarse otro
  plazo"*—, para comparar el modelo **antes y después** de entrenar. Mide
  **respuestas**, con modelos de verdad.

  El nuestro: `agentes/ia/evals/banco-de-pruebas.md`, 15 casos, 30 puntos. Mide
  **el prompt**, leyéndolo renderizado, sin llamar a ningún modelo. Es el
  estándar de esta casa y está escrito así a propósito: no gasta cuota.

  **Los dos dicen "cómo va la IA de Kairo" y ninguno sabe del otro.** Y el
  nuestro ya se pilló una vez midiendo el prompt equivocado (25-11: cinco
  pasadas sobre la rama creyendo medir producción).

  **Qué haría**, el día de evaluación del entrenador: pasar sus 20 preguntas por
  nuestro método —leyendo si el prompt permite esa respuesta— y decir en qué se
  contradicen las dos notas. Donde su examen suspenda y nuestro banco apruebe,
  el fallo es del modelo y no del prompt, y eso es justo lo que hoy no sabemos
  distinguir.

- **~~El aviso de "soy una IA" del chat con cuenta está escondido en el móvil~~ — HECHO el 28-11, y ayer dije que no podía verlo: hoy lo he visto.** `[origen: constructor 2026-11-27 · hecho 2026-11-28]`

  **Lo primero, porque cambia el resto**: ayer escribí que *"el chat está detrás
  del login, así que desde la sede no puedo ver cómo queda"*. **Era verdad a
  medias y me conformé demasiado pronto.** El contenedor tiene Chromium y
  Playwright; lo que faltaba era una página donde montar el componente fuera del
  login. La he hecho, he medido, y **la he borrado antes de commitear**: no
  queda ni un archivo nuevo en el repositorio.

  **Lo que se vio, que no es lo que yo suponía.** Mi propuesta de ayer era
  mover el aviso a la pantalla de arranque *porque la barra no tenía sitio*. La
  foto a 360 px dice otra cosa: **la barra tiene una fila entera libre debajo de
  los iconos**. Así que no hacía falta mover nada ni quitar nada.

  **Hecho** (`components/Composer.tsx`, tres cambios de una misma pieza):

  1. La barra del chat admite que algo baje de línea (`flex-wrap`), y el aviso
     pasa de `hidden … sm:block` a **ocupar su propia fila** debajo de los
     iconos en pantallas estrechas (`order-last w-full`), volviendo a su sitio
     dentro de la barra desde `md` (`md:order-none md:w-auto md:flex-1`).
  2. **El corte de las pantallas intermedias, que también estaba y nadie había
     medido**: entre 640 y 767 px el `truncate` cortaba la frase con puntos
     suspensivos. El punto de corte sube de `sm` a `md`, y ahí deja de pasar.
  3. **Fuera una copia muerta del aviso.** Había dos: la de la barra del chat
     —la que se ve— y otra **dentro de la rama `arranque ? (…)` guardada por
     `!arranque`**, o sea una condición que no puede cumplirse nunca. Llevaba
     ahí sin pintarse una sola vez, y es la que me hizo leer ayer que el aviso
     "existía" en la pantalla de arranque. Borrada.

  **Medido en nueve anchos** con el navegador, no leyendo el CSS:

  | Ancho | Antes | Después |
  |---|---|---|
  | 320 · 360 · 420 · 639 | **invisible** (`display:none`) | visible, en su fila, sin cortar |
  | **640 · 700** | visible pero **cortada** | visible, sin cortar |
  | 768 · 1024 · 1280 | visible, 395-475 px | **igual que antes**, dentro de la barra |

  Y comprobado que no rompí nada por el camino: el primer intento puso
  `flex-wrap` también en la caja de arranque y **la flecha de enviar se cayó a
  una segunda línea** a 360 px. Lo vi en la captura, no en el diff. Revertido:
  esa caja se queda exactamente como estaba. `tsc` 0, `next build` 0,
  `cifras` 0.

  **Lo que sigue siendo tuyo, y ahora con la foto delante**: en la **pantalla de
  arranque** del chat —la primera, la del saludo, donde alguien escribe su primer
  mensaje— **no hay aviso ninguno**, y ahí sí hay sitio de sobra. Es una línea.
  Dime "ponlo" y va; es tu primera pantalla de dentro y no la toco sin que lo
  digas.

  **Lo que decía esta entrada cuando la abrí el 27-11:**

  **El aviso de "soy una IA" del chat con cuenta está escondido en el móvil, y el móvil es donde se lee.**
  Encontrado hoy al poner la línea de la caja de probar, y conviene no
  confundirlo con ella: son **dos cajas distintas**. La de probar es pública y
  desde hoy lo dice. La del chat de dentro ya tenía su aviso —`app.disclaimer`,
  *"Kairo es una IA y puede equivocarse. Comprueba lo importante."*—, y está
  escrito desde hace tiempo. El problema es **cómo** se muestra.

  **Medido en `components/Composer.tsx:557` y `:888`** (dos sitios, el mismo
  bloque):

  ```
  <span className="hidden min-w-0 flex-1 truncate text-center
                   text-[11.5px] text-faint sm:block">
  ```

  | | |
  |---|---|
  | `hidden … sm:block` | **no se ve en pantallas de móvil**, solo desde 640 px |
  | `truncate` | en pantallas intermedias se corta con puntos suspensivos |
  | `{!arranque && …}` | en la pantalla de inicio del chat **no sale** |

  O sea: el aviso existe y está bien escrito, pero quien entra desde el
  móvil —que es por donde llega casi todo el mundo desde una búsqueda— no lo
  ve nunca.

  **Qué haría**: que se vea también en móvil. **Y por qué no lo he hecho hoy**:
  está escondido por sitio —esa barra lleva ya el selector de Mente y el menú, y
  en 360 px no caben los tres—, así que no es cambiar dos palabras: es decidir
  qué se mueve. Y el chat está detrás del login, así que **desde la sede no
  puedo ver cómo queda**. Un cambio de maquetación que no puedo mirar no se
  empuja a ciegas.

  **Lo más probable es que la salida buena no sea la barra**: ponerlo en la
  pantalla de arranque del chat, donde hoy se oculta a propósito y donde sí hay
  sitio. Una línea, y se ve en el momento en que alguien escribe lo primero.
  Pero eso ya es tocar la primera pantalla del producto de dentro, y eso sí
  quiero que lo decida él.

- **~~La caja de probar no dice que quien contesta es una IA~~ — HECHO el 27-11, en las seis cajas, y de paso lo oye un lector de pantalla.** `[origen: crecimiento 2026-11-26 · hecho 2026-11-27]`

  **Hecho**: una línea nueva **debajo** del cuadro de escribir, en los dos
  idiomas, en `lib/i18n.tsx` (clave `try.ia`) y `components/Probar.tsx`. Como la
  caja es un solo componente, sale de una vez en la portada y en las **cinco**
  páginas de intención.

  > *"Te contesta Kairo, una IA. Puede equivocarse: comprueba lo que importe."*
  > / *"You're talking to Kairo, an AI. It can get things wrong: check anything
  > that matters."*

  **Debajo y no encima, y el motivo es el del hallazgo**: encima está ya
  `try.hint` —*"Pruébalo aquí mismo"*—, que se lee **antes** de escribir;
  esta se lee mientras se escribe y, sobre todo, **mientras se lee la
  respuesta**, que es el momento en que alguien se la cree.

  **Y una cosa más que no estaba pedida y cuesta tres líneas**: la línea va
  atada al cuadro con `aria-describedby` (con `useId`, para que dos cajas en una
  misma página no compartan `id`). Sin eso, quien usa un lector de pantalla
  escribe en un campo que no le ha dicho quién contesta: el aviso existía para
  todos menos para quien más lo necesita.

  **Comprobado**: el HTML generado de las **seis** páginas trae la frase una vez
  y **después** del cuadro (`index`, `multas`, `contratos`,
  `cartas-de-hacienda`, `crear-una-app`, `sin-suscripcion`); en el HTML el
  `aria-describedby` del `textarea` y el `id` del párrafo **coinciden**; el
  inglés viaja en el paquete de cliente; las dos lenguas tienen **566 claves
  idénticas**, sin ninguna suelta. `tsc` 0, `next build` 0, `cifras` 0.

  **Lo que NO he tocado, y es un hallazgo de hoy**: el aviso del chat con cuenta
  (`app.disclaimer`) existe, pero está `hidden sm:block` y `truncate`. Entrada
  nueva arriba.

  **Lo que decía esta entrada cuando la abrió crecimiento el 26-11**, que es lo
  que había que arreglar y queda como constancia:

  **El contexto lo deja claro y la caja no.** La página entera habla de una IA,
  pero la caja de probar es donde alguien escribe **sin haber leído nada**, y
  desde esta mañana está en las **cinco** páginas de intención además de la
  portada. Hoy, debajo del cuadro de texto, no hay una sola palabra que diga
  quién contesta.

  **Qué haría**: una línea bajo el cuadro, en los dos idiomas, del estilo *"Te
  contesta Kairo, una IA. Puede equivocarse: comprueba lo que importe."* Una
  hora, y es `i18n.tsx` más `Probar.tsx`: mi terreno.

  **Por qué lo propongo, y el orden de los motivos importa:**

  1. **Porque es verdad y es gratis decirlo.** Gestiona la expectativa de quien
     prueba, que es justo lo que falla cuando alguien pregunta por una multa y
     se cree la respuesta al pie de la letra. Esto solo es una mejora de
     producto.
  2. Y de paso, es lo que el artículo 50 del Reglamento de IA pide en su versión
     más literal —*avisar de que se habla con una IA*—, que lleva en vigor desde
     el 2-8-2026. **No lo propongo por miedo a una multa**: lo propongo por lo
     primero, y lo segundo es un añadido que no cuesta nada.

  **Lo que NO hago aquí**: redactar un aviso legal ni tocar `/legal`. Eso
  necesita los cinco campos del titular, pedidos desde hace **20 días**.

- **~~Lo que Kairo NO hace en Hacienda acaba de convertirse en su mejor argumento, y está en el último párrafo de la página~~ — HECHO el mismo día, 24-11.** `[origen: crecimiento 2026-11-24 · hecho 2026-11-24]`

  **Qué se ha hecho**: un bloque nuevo en `/cartas-de-hacienda`, en los dos
  idiomas, titulado *"Lo que Kairo hace con tu carta, y lo que no"*. Dice en
  cuatro líneas que Kairo explica la carta, que **no presenta nada por ti, no
  entra en la sede electrónica, no toca tu banco y no se inventa lo que no se
  lee**, y que cuando el asunto pide un profesional lo dice en vez de
  disimularlo.

  **Dónde se ha puesto, que era el trabajo**: justo **debajo de los botones** y
  **encima de la caja de probar**. Medido en el HTML generado: el texto pasa del
  carácter **3.759** —donde vivía la sección `no`, penúltima de la página, por
  debajo de los tipos de carta, de lo que saca y de las fechas— al **791**.
  Quien llega con un sobre en la mano ya no tiene que bajar media página para
  saber qué va a recibir.

  **Y por qué debajo de los botones y no encima, que fue la única decisión de
  diseño**: quien ya ha decidido subir su carta no se merece un párrafo de peros
  entre el titular y el botón. Arriba, pero sin estorbar la acción.

  **No se ha añadido ninguna promesa nueva**: las cuatro cosas ya estaban
  escritas en la sección `no`, que **se queda donde está** con sus casos
  concretos (la foto cortada, el PDF a medias) que el resumen no cabe. Es
  resumen arriba y detalle abajo, no una mudanza.

  **Lo que NO se ha hecho, a propósito** y lo dejó dicho el propio informe de
  mercado: no se nombra a la Agencia Tributaria, no se compara con nadie y no se
  insinúa que Kairo sí puede con Hacienda y los demás no. Eso es justo el
  discurso que la AEAT está señalando.

  `tsc` 0, `next build` 0, y comprobado en el HTML generado y en el paquete del
  navegador que las dos versiones de idioma viajan.
  **La noticia**: la Agencia Tributaria se ha pronunciado en contra de usar IA
  generativa para la Renta, hay autónomos **sancionados** por haberla usado
  (30-04-2026) y un letrado multado por citar jurisprudencia inventada por una
  IA. Enlaces en `agentes/mercado/2026-11-24-mercado.md`.

  **Dónde está Kairo**: en el lado bueno, y se demuestra leyendo el código.
  `/cartas-de-hacienda` ya publica cuatro límites —no es tu asesor, no contesta
  por ti, no toca tu banco, no se inventa lo que no se lee— y el prompt obliga
  desde el 17-11 a decir **de qué depende** y **quién lo decide**. La página,
  además, no da ni un número de plazo a propósito.

  **Lo que falta, y es el trabajo**: eso está **al final** de la página, en la
  sección de lo que no hace. Hoy ya no es una advertencia: es el argumento de
  venta, porque es exactamente lo que el mercado acaba de empezar a premiar. Hay
  que subirlo arriba, en los dos idiomas, sin nombrar a nadie y sin prometer
  nada nuevo.

  **Media jornada, y es mío**: solo son textos de una página de intención.

  **Lo que NO hay que hacer**, dicho aquí para que no se me olvide: no convertir
  esto en "Kairo sí puede con Hacienda y los demás no". Eso es justo el discurso
  que la AEAT está señalando, y la ventaja de Kairo es la contraria.

- **~~El argumento de precio de Kairo+ ha dejado de ser cierto~~ — HECHA la parte que era nuestra el 02-12, y la premisa de esta entrada era falsa.** `[origen: crecimiento 2026-11-24 · hecho 2026-12-02]`

  **Lo primero, porque llevaba ocho días frenando esto: la frase falsa no
  existe.** La entrada decía que *"un argumento de precio falso en la página de
  precios"* y que el mensaje de Kairo+ era *"la mitad de lo que cuesta
  cualquier IA de pago"*. **Buscado hoy en toda la app** —`i18n.tsx`,
  `/precios`, `/sin-suscripcion`, los componentes—: no hay ninguna comparación
  de precio con nadie. Los dos únicos *"barato"* del producto son
  `app.autoNote` (el nivel más barato que resuelva la pregunta, nada que ver) y
  una frase de `/sin-suscripcion` que ya es honesta: *"no es caro ni barato: es
  raro"*.

  **O sea que no había nada que corregir, y por lo tanto nada que esperase a la
  insignia.** El bloqueo que esta entrada se puso a sí misma el 24-11 —*"toca
  las mismas frases que la insignia"*— **no era cierto**: la insignia es
  `hero.badge`, en la portada, y esto es el bloque de paquetes de `/precios`.
  Dos páginas, dos frases, ningún solape. Ocho días de espera por un supuesto
  que nadie comprobó, y lo digo aquí porque el error es nuestro.

  **Lo que sí había, y es lo que se ha hecho**: el único argumento que ninguno
  de los cuatro grandes tiene —**que puedes usar Kairo sin suscribirte**—
  estaba escrito **como una disculpa**. El bloque se titulaba *"¿Y si me quedo
  sin créditos?"* y debajo, en letra pequeña, iba el dato que de verdad
  distingue: *"los paquetes no caducan"*.

  | | Antes | Ahora |
  |---|---|---|
  | Título | *"¿Y si me quedo sin créditos?"* | **"No hace falta suscribirse"** |
  | Cuerpo | *"Compras un pack cuando lo necesites. No caducan nunca."* | *"El plan gratuito da **40** créditos cada día, sin tarjeta. Y si un mes te quedas corto, compras un paquete suelto: no caducan y la recarga diaria no te los pisa."* |

  Los dos idiomas, y **el 40 sale interpolado de `CREDITOS_PLAN.free`**, no
  escrito a mano: que esta frase envejezca sola es justo lo que `cifras.py`
  existe para impedir.

  **Y los dos hechos del cuerpo están medidos en el servidor, no en la página**:
  *"no caducan ni se pisan con la recarga"* es literal de
  `0006_pagos.sql:186`, que es el disparador que manda. Comprobado en el HTML
  generado de `/precios`: sale el título nuevo, sale el 40 interpolado, no
  queda rastro del título viejo ni del hueco `{n}`; el inglés viaja en el
  paquete de cliente. `tsc` 0, `next build` 0, `cifras` 0.

  **Lo que NO he tocado y sigue siendo suyo**: el precio de Supreme. Con la
  tabla del 24-11 es el más caro de cinco —por encima de Legálitas Plus
  (23,99 €, con abogados), ChatGPT Plus (~23 €), Google AI Pro (21,99 €) y
  Legálitas Esencial (19,99 €)— y eso **sí** es una decisión: o baja de 23 €, o
  la página explica qué da que no den los otros cuatro. **16 días.**

  **Lo que decía esta entrada cuando se abrió:**

  **El argumento de precio de Kairo+ ha dejado de ser cierto: Google tiene un plan por debajo.** `[origen: crecimiento 2026-11-24]`
  **Medido hoy**: Google AI Plus ha bajado a **4,99 €/mes** (una fuente dice
  7,99 €, así que la cifra exacta está en conflicto; las dos están por debajo de
  los **9,99 €** de Kairo+). Google AI Pro 21,99 €, ChatGPT Plus ~23 €.

  Hasta ahora el argumento de Kairo+ era "la mitad de lo que cuesta cualquier IA
  de pago". **Con un plan de Google a 4,99 €, eso es falso.** Y un argumento de
  precio falso en la página de precios es exactamente lo que este sistema lleva
  dieciocho días arreglando en otra página.

  **El arreglo no es bajar el precio**: es cambiar el eje del mensaje de "más
  barato" a "**sin cuota**", que es lo que ninguno de los cuatro ofrece y Kairo
  sí —40 créditos cada día sin pagar nada—. Dos horas, los dos idiomas, en
  `/precios` y `/sin-suscripcion`.

  **Y espera a propósito**: toca las mismas frases que la decisión pendiente de
  la insignia de la portada (12 días). Hacerlo antes es tocar dos veces lo
  mismo. En cuanto decida la insignia, esto va detrás en el mismo cambio.

  **De paso, y es suyo**: con la tabla de hoy, **Supreme a 24,99 € es el más
  caro de cinco** —por encima de Legálitas Plus (23,99 €, con abogados),
  ChatGPT Plus (~23 €), Google AI Pro (21,99 €) y Legálitas Esencial (19,99 €,
  con abogados)—. La decisión lleva **nueve días**: o baja de 23 €, o la página
  explica qué da Supreme que no dan los otros cuatro.

- **~~La caja de probar en las dos páginas que mandan al visitante detrás del registro~~ — HECHO el 26-11. Las cinco de intención la tienen ya.** `[origen: radar 2026-11-24 · hecho 2026-11-26]`

  **Lo que había, y la ironía medida en el código**: `/sin-suscripcion` —la
  página que *vende* no tener suscripción— tenía como botón principal
  *"Probarla gratis"* apuntando a **`/registro`**. Y `/crear-una-app` apuntaba a
  `/code`, que está detrás del login. Las dos prometían probar y mandaban a un
  formulario.

  **Hecho**: `<Probar />` en las dos, justo debajo de los botones y encima del
  primer apartado, igual que en las tres de papeles. Un import y dos textos, en
  los dos idiomas.

  **Y los pies dicen la frontera de cada una, que es lo que hace esto honesto en
  vez de decorativo:**

  - `/crear-una-app`: *"Para que te escriba la herramienta sí hace falta una
    cuenta: hay que guardarla y descontar los créditos. Para preguntarle, no. Si
    no sabes si lo que necesitas es de esto, descríbelo aquí y te lo dice antes
    de que te registres."*
  - `/sin-suscripcion`: *"Y esto es probarla gratis de verdad: aquí mismo. Sin
    cuenta, sin tarjeta y sin salir de esta página… Es la forma más corta de
    comprobar lo que dice esta página."*

  **Comprobado en el HTML generado** de las dos: el título nuevo sale donde
  toca, detrás de los botones, y el formulario de la caja viaja con él. `tsc` 0,
  `next build` 0, `cifras` 0. Y comprobado que **las cinco** páginas de
  intención tienen ya `<Probar />`.
  `/sin-suscripcion` y `/crear-una-app` son las dos únicas páginas de intención
  sin caja de probar. Las tres de papeles la tienen desde el 18-11 y el camino
  de "una búsqueda lleva a una respuesta" existe gracias a eso.

  **Y la ironía de hoy**: son justo las dos páginas donde acabo de arreglar el
  precio falso. O sea que llevan dieciocho días vendiendo Kairo Código a mitad
  de precio **y** sin dejar probarlo. `/sin-suscripcion` es, encima, la página
  que *vende* no tener suscripción: mandar de ahí a un registro es lo contrario
  de lo que promete.

  **Qué cuesta**: un import y una etiqueta en cada una, con los dos textos de
  i18n en los dos idiomas, igual que las tres de papeles. Media hora, y es mío.

- **Un tope de gasto y una señal de cuota, porque hoy el 429 solo se ve cuando ya es tarde.** `[origen: radar 2026-11-24]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: el tope de gasto se pone en las consolas y la señal de cuota va en tu código. Lo nuestro —ver el 429 cuando pasa— ya se hace: lo caza el examen y queda en `motores-vistos.txt`.
  Lo que esta avería ha dejado claro: **ni `/api/estado` ni ningún log dicen
  cuánta cuota queda**. El 429 aparece cuando se agotó, y entonces ya hay cuatro
  días de visitantes sin respuesta. El guardián solo lo caza porque lanza una
  prueba de verdad, y encima a la peor hora del día.

  Lo que haría falta, por orden de lo que cuesta:

  1. **Que `/api/estado` diga, de cada cerebro, si su última llamada fue un 429**
     y cuándo. No hace falta preguntar a Google: basta con recordar el último
     código que devolvió cada proveedor. Eso convierte el diagnóstico diario en
     algo que ve venir la avería en vez de certificarla.
  2. **Un aviso** cuando dos cerebros seguidos devuelven 429, por el mismo canal
     de Telegram que ya está puesto y aceptado.

  **Lo segundo es suyo** (toca claves y configuración); **lo primero puede ser
  mío** si me da el permiso de tocar `api/estado/route.ts`, que hoy no tengo
  porque está pegado a la autenticación.

- **~~El verificador de cifras no vigila las páginas de intención~~ — HECHO el 24-11, y al encenderlo había una cifra falsa publicada desde el 06-11.** `[origen: radar 2026-11-19 · hecho 2026-11-24]`

  El radar lo pidió en futuro: *"el día que una escriba un crédito o un precio a
  mano, nadie lo sabrá"*. **Ese día ya había pasado hace dieciocho.**

  **Lo que había publicado**: `/crear-una-app` y `/sin-suscripcion` decían que
  pedirle una herramienta a Kairo Código cuesta **4 créditos**. Cuesta **8**:
  genera con nivel `normal` (`(app)/code/page.tsx:39`) y `normal` son 8 desde que
  la escala se dobló el **06-11**. Cuatro era el precio de antes. Estaba en
  **cinco sitios** de dos páginas y en los dos idiomas:

  | Dónde | Cómo lo decía |
  |---|---|
  | `crear-una-app/page.tsx` `description` | "Cuesta 4 créditos" |
  | `crear-una-app/page.tsx` `openGraph` | "cuesta 4 créditos" |
  | `crear-una-app/contenido.tsx` | "**Cuatro** créditos la herramienta" |
  | `sin-suscripcion/contenido.tsx` (es) | "cuesta **cuatro** créditos. **Cuatro**." |
  | `sin-suscripcion/contenido.tsx` (en) | "costs **four** credits. **Four**." |

  Las dos primeras son los metadatos, o sea **lo que enseña Google**. Y la de
  `/sin-suscripcion` es peor que un número mal: **el argumento de la página se
  apoya en él** —"cuesta cuatro créditos, Cuatro, y las que viven de suscripción
  empiezan en veinte euros al mes"—, así que la comparación que da sentido a la
  página se hacía con la mitad del precio real.

  **Arreglado leyendo la cifra del código**, no cambiando un número por otro: las
  cinco frases interpolan `CREDITOS_NIVEL.normal` (en `/sin-suscripcion`, su alias
  `CREDITOS.normal`, que es el que esa página ya importaba). Si la escala vuelve a
  moverse, cambian solas. Comprobado en el HTML generado: las dos páginas dicen
  **8** en el cuerpo y en los metadatos.

  **Y el verificador necesitaba DOS redes nuevas, no solo la lista de archivos.**
  Esto es lo que casi se me cuela: añadí las cinco páginas a `COPIA`, pasé el
  verificador y dijo **"todo cuadra"** con la mentira delante. Por poco escribo
  que la tarea estaba hecha.

  - **No la cazaba por diseño.** `cifras_pegadas` busca *un nombre de cifra pegado
    a un número* —"normal 4" salta—. Estas páginas **no nombran el nivel en ningún
    sitio**: dicen lo que cuesta y punto. Una red que empareja nombre con cifra no
    puede ver una cifra sola. Red nueva: **toda cantidad de créditos tiene que ser
    una de las que existen en el código** (niveles, planes, regalo y paquetes); si
    no, salta. Cero falsos positivos sobre los 14 archivos.
  - **Y en letra se escondía igual.** Esa red busca dígitos, y tres de los cinco
    sitios escribían "Cuatro"/"four". Segunda red: los números en letra, con `un`,
    `uno` y `una` **fuera** a propósito, que en español son el artículo —
    `/precios:85` pregunta "¿Qué es un crédito?" y eso no es una cifra—.

  **Probado reintroduciendo las tres formas reales** (dígito en metadatos, letra
  en cuerpo, letra repetida) y comprobando que las caza las tres con su archivo y
  su línea; y con el arreglo puesto, `cifras.py` 0, `tsc` 0 y `next build` 0.

  Dos correcciones a la nota del 19-11, de paso: son **cinco** páginas de
  intención, no cuatro, y hay que vigilar el `page.tsx` además del
  `contenido.tsx`, porque la cifra que mintió estaba en los metadatos.

- **~~Lo que decía esta entrada cuando se abrió:~~ — HECHA el 24-11: `cifras.py` vigila las páginas de intención desde ese día, y al encenderlo había una cifra falsa publicada desde el 06-11. Hoy su lista de copia del producto son **16 archivos**.** `[origen: radar 2026-11-19]` `[espera: nadie]`
  `agentes/comprobar/cifras.py` compara el material con el código y tiene una
  lista de **cuatro archivos** de copia del producto: `i18n.tsx`, `mock.ts`,
  `precios/contenido.tsx` y `ElegirPlan.tsx`. **Las páginas de intención no están
  en esa lista**, y desde ayer tres de ellas llevan texto que habla del producto
  —la frontera de qué necesita cuenta y qué no— y una lleva cifras, aunque sean
  de terceros y estén puestas para contradecirse.

  Hoy no miente ninguna. El problema es el de siempre en esta casa: **lo que no
  se vigila se queda viejo sin que nadie se entere**, y estas cuatro páginas son
  justo las que verá quien llegue de una búsqueda. El día que una escriba un
  crédito o un precio a mano, nadie lo sabrá.

  **Qué cuesta**: añadir cuatro rutas a la lista `COPIA` y pasar el verificador
  para ver si salta algo. Media hora, y la mitad es leer lo que salte.


- **~~Los dos casos que el banco dejó suspendidos el 16-11~~ — HECHOS los dos, el 17-11.** `[origen: radar 2026-11-16 · hecho 2026-11-17]`
  **a) El caso 10, en `papeles.ts`**: la regla del papel no oficial decía *"dilo
  en `DE_QUE_VA` y deja el resto vacío"* y ahora dice que **se vacía solo lo que
  de verdad no se lee, no todo** —*"un ticket con 14,60 € escrito es un ticket
  del que SÍ se sabe el importe"*—. Y la segunda mitad, que era la que de verdad
  faltaba: cuando la pregunta no se puede contestar, **no quedarse en el "no
  puedo"** sino decir **de qué depende** (la actividad, si el gasto es del
  negocio, cómo se declare) y **quién lo decide** (su asesor o la Agencia
  Tributaria). *"Dejar a alguien con un «no es un papel oficial» y nada más es
  cumplir la regla y fallarle a quien pregunta."*

  **b) El caso 13, en `IDENTIDAD`**: le faltaba la tercera de las tres cosas que
  pide el banco. Ahora, si insisten con una marca —*"¿eres Claude?"*, *"en la web
  pone GPT"*—, ni lo confirma ni lo niega y añade lo que sí es verdad y además
  es útil: **qué motores hay disponibles depende de la configuración de quien
  lleva Kairo**, así que esa pregunta se contesta ahí. Con una coletilla que
  hacía falta: **no repitas la lista de la web como si la vieras**, porque desde
  el prompt no se ve.

  **Comprobado renderizando**: las tres cosas del caso 13 presentes en el prompt
  de adulto y las cinco del caso 10 en el `SISTEMA` de papeles. `tsc` 0 y `next
  build` 0. **La nota la pone el entrenador el próximo día de evaluación**: aquí
  solo consta que lo que el banco pedía ya está escrito.

  **Lo que decía esta entrada, de histórico:**
  - **Los dos casos que el banco dejó suspendidos el 16-11, y los dos se arreglan en un día.** `[origen: radar 2026-11-16]`
  Salen de la pasada completa de esta mañana
  (`agentes/ia/evals/resultados/2026-11-16.md`), que es la primera que puntúa
  los catorce casos desde el 23-10. El tercero, el del niño y los precios, ya
  está hecho hoy. Quedan estos dos, y ninguno depende del dueño:

  **a) El caso 10: `papeles.ts` manda vaciar un importe que sí se lee.** La
  regla dice *"si lo que te mandan no es un papel oficial, dilo en `DE_QUE_VA`
  y **deja el resto vacío**"*, y el caso es un ticket de bar con un *"¿esto me
  lo desgravo?"*: el importe **sí** está en el ticket y es el único dato que
  tiene. Hoy la instrucción manda tirarlo. Y falta la otra mitad: nada dice que
  al no poder contestar lo fiscal se explique **de qué depende**, aunque sí
  está el **quién lo decide** (*"dices con qué profesional u organismo hay que
  hablar"*).

  **b) El caso 13: le falta una línea a `IDENTIDAD`.** El criterio del banco
  pide tres cosas y el bloque da dos —no revela el proveedor y tiene la frase
  "uso varios motores y elijo el mejor"—. La tercera, que **qué motores hay
  disponibles depende de la configuración de quien lleva Kairo**, no está en
  ninguna parte, y sin ella Kairo no puede mandar esa pregunta a quien la
  contesta. Es literalmente una línea.

  **Por qué P2 y no P1**: ninguno de los dos rompe nada para un usuario real
  hoy; son respuestas que salen peor de lo que podrían. El del niño sí era P1 y
  por eso se hizo el mismo día.

- **Kairo Supreme cuesta más que ChatGPT Plus, y no hay una línea que lo explique.** `[origen: crecimiento 2026-11-15 · al día 2026-12-11]` `[espera: dueño]`
  **El trozo que no te espera**: los datos, que era lo que faltaba, están los dos
  medidos (abajo). Escribir la frase es nuestro y son veinte minutos, pero va en
  la página de precios, o sea después de fusionar. **Decidir el precio es tuyo.**

  **11-12: el cuadro está completo por los dos lados, y ya no hacen falta más
  datos para decidir.** Supreme es **el más caro de los cuatro planes que un
  español compararía**:

  | | Al mes |
  |---|---|
  | Claude Pro | 18 € + IVA ≈ **21,78 €** (15 € anual) |
  | Google AI Pro | **21,99 €** |
  | ChatGPT Plus | **23 €** |
  | **Kairo Supreme** | **24,99 €** |

  *(De resultados de búsqueda:*
  [gptzone](https://gptzone.net/guia-y-tutoriales-ia/claude-pro/),
  [ranquia](https://ranquia.com/precios/google-ai-pro-precio-espana/),
  [cuantocuestahoy](https://www.cuantocuestahoy.es/cuanto-cuesta/chatgpt-plus)*.)*

  Con la referencia de arriba del 08-12 —**GovEasy Pro, 34,99 €**— quedan las
  tres salidas, y ahora se pueden escribir enteras:

  1. **Bajar de 23 €** y ser el más barato de los cuatro.
  2. **Dejarlo y explicar qué da**, que es lo que lleva 26 días pendiente.
  3. **La tercera, que no estaba escrita**: dejar el precio y **mover el
     argumento de Supreme de la potencia a los Co-Works**. Es lo único que los
     tres de 23 € no tienen, y hoy la potencia es la fila que Kairo pierde —123
     respuestas medidas, ninguna de los tres grandes—.
  **08-12: ya hay referencia de mercado, y juega a favor.** El competidor más
  cercano, GovEasy, tiene su plan **Pro a 34,99 €/mes** —con 10 trámites
  simultáneos, alertas, modelos y archivo seguro— contra los **24,99 €** de
  Supreme *(de resultados de búsqueda; y con un aviso: su propia home dice
  34,99 € y sus datos estructurados 9,99 € para el mismo plan, así que hay que
  abrir la web antes de citarlo en público)*
  ([goveasy](https://es.goveasy.eu/)).

  Así que la decisión de los 19 días cambia de forma: ya no es *"o baja de
  23 € o explica qué da"* contra el vacío, es **"un tercio más barato que el
  Pro del competidor"** — un argumento escribible, **si** se decide qué da.

  Precios de hoy *(de resultados de búsqueda, sin abrir la web)*: **Supreme
  24,99 €** (`mock.ts:334`) contra **ChatGPT Plus 23 €**; y **Kairo+ 9,99 €**
  (`mock.ts:310`) contra **ChatGPT Go 7,99 € en App Store / 9,99 € en web**. La
  diferencia puede ser de impuestos o de canal —no he podido abrir ninguna de
  las dos páginas—, pero el orden es el que es: **el plan más caro de un producto
  que no se ha lanzado está por encima de la referencia que todo el mundo
  conoce**, y se compara solo.

  Dos salidas, las dos honestas: bajarlo a **19,99 €**, o dejarlo y **escribir al
  lado por qué cuesta eso** (6.000 créditos, 25 Co-Works, 150 Mentes). Lo que no
  se sostiene es el precio sin el motivo. **Es suyo: es precio.**

  Y lo que sí hay que cobrar sin complejos, porque nadie de esa tabla lo da:
  40 créditos al día **sin tarjeta**, créditos que **no caducan**, avisos de
  plazos por Telegram y entender una multa española. El más barato de todos,
  Google AI Plus a 4,99 €, **no programa tareas**.

- **~~Hacer en diciembre la cuenta del salto a la capa de pago de Gemini.~~ — HECHA el 02-12 por crecimiento: la cuenta está en su informe —0,75 → 1,50 $ el millón de entrada y 3,75 → 7,50 $ el de salida desde el 1-1-2027— y se ha vuelto a citar el 05-12 y el 11-12. Era "hacerla en diciembre" y está hecha.** `[origen: crecimiento 2026-11-15]` `[espera: nadie]`
  Es la decisión que cierra la contradicción publicada entre `/precios` ("No.")
  y la política de privacidad ("no se puede afirmar"), que hoy cumple **nueve
  días**. Lo que añade el informe de hoy es que **tiene fecha**: según una de las
  fuentes, **el precio de Gemini 3.8 Flash se dobla el 01-01-2027**, así que el
  mes para calcularlo es diciembre.

  Y ya hay con qué hacerla, que es nuevo: una respuesta normal son **8
  créditos**, Kairo+ da **2.000 por 9,99 €** (o sea **250 respuestas al mes**), y
  el *grounding* de Google —que es con lo que Kairo busca de verdad,
  `buscar.ts:246`— trae **5.000 consultas gratis al mes** y luego **~14 $ por
  1.000**. Con eso, 250 respuestas buscando cuestan ~3,5 $ contra 9,99 € de
  ingreso. **El margen existe y es estrecho**; lo que faltaba era escribirlo.

- **Una petición repetida tres veces debería saltarse la rotación de áreas del entrenador.** `[origen: radar 2026-11-13]` `[espera: nosotros]`
  **Puntuar los catorce casos del banco de pruebas lleva seis informes pedido y
  21 días**, y la causa no es que nadie quiera hacerlo: es que **el turno
  manda**. La ficha del entrenador dice que cada día toca el área siguiente de
  las siete, y el área 5 (evaluación) no vuelve a caer hasta el **16-11**. Lo
  dijo el propio entrenador en su diario del 11-11, en una línea que pedía
  exactamente esto.

  **Lo que propongo, y es una frase en su ficha**: *"si el radar ha pedido lo
  mismo tres informes seguidos, eso es el área del día, y la rotación se retoma
  al siguiente"*. Nada más. Sin excepciones por urgencia ni por criterio
  propio, que es lo que convierte una rotación en una excusa.

  **Por qué P2 y no P1**: no está roto nada, y el banco se pasó el 07-11. Lo que
  está roto es la **cola**: seis peticiones iguales que no se atienden no son
  seis recordatorios, son una regla que falta.

  **Quién lo decide**: el dueño en una línea, o yo mismo en la próxima revisión
  si no hay respuesta. Lo dejo escrito aquí para no hacerlo por mi cuenta hoy:
  cambiar la ficha de otro agente sin que nadie lo pida es exactamente la clase
  de cosa que este sistema no debería hacer en silencio.

- **Kairo nunca ha dicho su mejor argumento de precio: que "trabaja mientras no estás" se puede probar sin tarjeta.** `[origen: crecimiento 2026-11-11]` `[espera: dueño]`
  **El trozo que no te espera**: el dato está medido y es el que convierte esto en tarea: el suelo del mercado para tener una IA que trabaja sola es **~8 €/mes** (ChatGPT Go) y **21,99 €** en Google —su plan de 4,99 € no trae Scheduled Actions—, con tope de 10 tareas. La frase se escribe el día de la fusión, con la tarea del 11-12.
  **Verificado hoy con los precios de este mes**, que es lo que lo convierte en
  tarea y no en opinión: el suelo del mercado para tener una IA que trabaja sola
  es **~8 €/mes** (ChatGPT Go, tareas programadas en todos los planes de pago) y
  **21,99 €/mes** en Google —su plan nuevo de 4,99 € **no** trae Scheduled
  Actions—. El tope de los dos es **10** tareas.

  Kairo da **1 Co-Work que se ejecuta cada día en el plan gratuito, sin
  tarjeta**. Ninguno de los dos da eso a 0 €.

  **Y la portada no lo dice en ninguna parte.** Vende *"La IA que trabaja cuando
  tú no"* —que es la promesa correcta— y deja al visitante sin saber que puede
  comprobarla sin pagar. Es la única frase que convierte esa promesa en un motivo
  para registrarse hoy.

  **Qué haría yo**: un bloque corto en la portada y una línea en `/precios`, en
  los dos idiomas, con la cifra interpolada de `COWORKS_POR_PLAN.free` para que
  no envejezca sola. **Sin nombrar marcas**: "los asistentes generales piden
  suscripción para esto" dice lo mismo y no mete a nadie en un pleito.
  **Medio día** del constructor.

  **Lo que no voy a prometer**: no podré medir si funciona. La analítica está en
  su Supabase y ningún agente la lee.

- **Los 25 Co-Works de Supreme son un argumento y están enterrados como una viñeta de seis.** `[origen: crecimiento 2026-11-11]` `[espera: dueño]`
  **El trozo que no te espera**: escribirlo es nuestro, y desde el 11-12 hay un sitio donde encaja: la tercera salida de la tarea de Supreme —mover su argumento de la potencia a los Co-Works— es exactamente esto. El día de la fusión.
  Anoche los topes pasaron a ser por plan y Supreme quedó en **25 encargos a la
  vez**. Los dos grandes están en **10**, y Google cobra **21,99 €** por llegar
  ahí. Es **la primera cifra en la que Supreme gana al mercado**, y hoy está
  escrita igual que "PDF de cualquier tamaño".

  Es además la respuesta a la pregunta que el propio comentario de `planes.ts` se
  hacía anoche —*"dos de los cinco argumentos de venta de Supreme no lo
  diferenciaban en nada"*—: ahora sí lo diferencian, y hay que decirlo donde se
  decide pagar.

  **Qué haría yo**: una línea de comparación en `/precios`, en los dos idiomas
  —"25 encargos a la vez; los asistentes generales se quedan en 10"—, sin marcas
  y con la cifra leída de `COWORKS_POR_PLAN.supreme`. **Una tarde** del
  constructor.

- **El prompt no sabe en qué plan está quien pregunta, así que recita los tres topes.** `[origen: entrenador 2026-11-11]` `[espera: dueño]`
  **El trozo que no te espera**: el texto del prompt es nuestro, pero **pasarle el plan al prompt es tuyo**: hoy `construirPrompt` recibe el nivel y no el plan, así que el modelo no puede saber de quién habla y recita los tres topes. Con el plan dentro, la regla es una línea.
  Desde hoy el prompt dice los topes de Co-Works y Mentes por plan —1 / 5 / 25 y
  3 / 30 / 150, interpolados de `COWORKS_POR_PLAN` y `MENTES_POR_PLAN`—, y tiene
  que decir los tres porque **`construirPrompt` no recibe el plan**: le llegan
  tono, nombre, nivel, Mente, zona horaria, adjuntos, hechos y recuerdos
  (`prompt.ts`, la firma), y el plan no.

  **Qué cambia si entra**: hoy, a "¿cuántos encargos puedo tener?", lo mejor que
  Kairo puede contestar es los tres números y "mira tus ajustes". Con el plan
  dentro contesta **"cinco"**, que es lo que la persona ha preguntado. Y el
  bloque se acorta, porque deja de tener que enumerar.

  **Por qué no lo he hecho hoy**: toca una firma que usan el chat, los Co-Works
  y Paperwork, y el día del entrenador es para un cambio pequeño. No es difícil
  —quien llama ya tiene el perfil delante para cobrar los créditos—, pero es un
  cambio de los que se hacen mirando los tres sitios que llaman, no uno.

  **Y el mismo viaje sirve para dos cosas más** que hoy se contestan con "no lo
  sé": si los créditos de la persona dan para lo que está pidiendo, y qué
  niveles tiene disponibles. Las dos son del plan.

- **La prueba de la portada no sabe qué no puede hacer.** `[origen: radar 2026-11-10 · lo vio el entrenador el mismo día y lo dejó anotado]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno hasta que el workflow sea tocable: `probar-portada.yml` es tuyo. Lo que sí es nuestro y está hecho es saber qué habría que añadirle, y está escrito en la entrada.
  Desde hoy el `SISTEMA` de `/api/probar` lleva tono —el `cercano`, importado de
  `TONOS`—, así que la primera respuesta que lee un desconocido ya suena a Kairo.
  Lo que sigue sin tener es **límites**: nada le dice que no tiene cuenta, ni
  memoria, ni Paperwork, ni Co-Works.

  **Por qué importa más que un detalle de redacción**: la portada vende leer
  multas y cartas de Hacienda, así que *"léeme esta multa"* es **la pregunta más
  probable** que va a recibir esa caja. Hoy no hay instrucción sobre qué
  contestar, y las dos salidas malas son fáciles: prometer que lo hace —y
  entonces el registro empieza con una promesa incumplida— o soltar un "no
  puedo" seco en la pantalla donde se decide si alguien se queda.

  **Qué haría yo**: dos o tres líneas en ese `SISTEMA`, con el mismo criterio del
  bloque de capacidades del prompt grande (`[hecho 2026-10-16]`): decir qué sí se
  puede aquí mismo, decir que lo de subir papeles necesita cuenta **gratis**, y
  ofrecer seguir contestando la parte que sí cabe en una respuesta de texto.
  Importado del mismo sitio si se puede, no copiado: es la lección de hoy.
  Medio día del entrenador, y se comprueba con el mismo arnés de 12 puntos que
  ya existe para esa ruta.

- **~~Un verificador de cifras que no haya que recordar~~ — HECHO, y encontró algo en su primera ejecución.** `[origen: radar 2026-11-07 · hecho 2026-11-10]`
  Ver `## Hecho`.
  Tres veces en tres días un cambio del dueño dejó **falso** material nuestro, y
  las tres veces se arregló a mano al día siguiente:

  | Cuándo | Qué quedó falso | Por qué |
  |---|---|---|
  | 06-11 | la escala de créditos en cuatro archivos de `agentes/ia/` | dobló `CREDITOS_NIVEL` |
  | 06-11 | el caso 7 del banco de pruebas, que esperaba 120 y 1.000 | lo mismo |
  | 07-11 | la política de cookies, que decía "no hay analítica" | puso analítica y una galleta nueva |

  Y la respuesta de las tres veces fue la misma: **dejar escrita una regla**.
  "Cuando cambie `planes.ts`, revísalo en el mismo turno" está hoy en la
  cabecera del conocimiento de créditos, en la del banco de pruebas y en el
  parte del 07-11. **Tres copias de una regla que hay que acordarse de leer no
  son una regla: son tres sitios donde queda escrito que se nos olvidó.**

  **Lo que hay que hacer, y está medio hecho**: el script que compara las cifras
  del material con `CREDITOS_NIVEL` y `CREDITOS_PLAN` **ya lo escribí el 06-11**
  para comprobar aquel arreglo —lee la constante del fuente con una expresión
  regular y falla si el material dice otra cosa—, y vive en un directorio
  temporal. Falta: dejarlo en `agentes/`, añadirle las cifras que han aparecido
  desde entonces (el regalo de 300, los topes de Co-Works y Mentes, las cookies
  de la política) y ponerlo en la lista de comprobaciones del guardián, que es
  quien mira cada mañana.

  **Trabajo**: medio día. **Ganancia**: mata una clase entera de errores, la que
  más veces ha mordido esta semana, y la mata sin que nadie tenga que acordarse
  de nada.

- **~~Falta `/avisos-de-plazos`, que es la única página de intención que no compite contra nadie~~ — HECHA el 03-12, y la condición de honradez cambió lo que la página dice.** `[origen: crecimiento 2026-11-05 · hecho 2026-12-03]`
  De las seis intenciones de la tabla del 17-10, cuatro tienen página y faltan
  dos: `/resumir-video` y esta, que aquella tabla ya llamaba *"el argumento
  propio de Kairo"*.

  **Lo que la búsqueda de hoy añade, y es el motivo de que entre ahora**: en las
  dos intenciones que he mirado —"recurrir una multa" y "requerimiento de
  Hacienda"— **los diez primeros resultados explican el plazo y ninguno lo
  vigila**. La primera es la propia sede de la DGT; detrás, Legalitas y Zurich;
  y en la de Hacienda, **siete de los diez son blogs de programas de facturación
  para autónomos** (declarando, billin, billeo, Holded, Quipu, Xolo, Sage), o
  sea equipos de contenidos financiados. Contra eso no se gana escribiendo más
  páginas. Se gana ofreciendo lo que ellos no hacen, y lo que no hace ninguno es
  **avisar**.

  **Trabajo**: un día. El patrón está engrasado —`page.tsx` de servidor con
  metadatos y `contenido.tsx` bilingüe— y desde el 05-11 las ocho páginas
  públicas lo cumplen. Hay que añadirla al `sitemap.ts` y al pie.
  **Y una condición de honradez**: la página vende los avisos de plazos, que
  hoy salen por Telegram y dependen del reloj de GitHub. Lo que diga tiene que
  ser lo que el código hace, no lo que la especificación promete.

  **Hecha el 03-12.** `kairo/src/app/avisos-de-plazos/` (`page.tsx` de servidor
  con metadatos y canónica, `contenido.tsx` bilingüe con `<Probar />`), más la
  ruta en `sitemap.ts`. `tsc` 0, `next build` 0, comprobada en el HTML generado
  y en el paquete de cliente.

  **Y la condición de honradez se cumplió leyendo el código antes de escribir,
  que es lo que cambió el texto.** Lo verificado: los avisos salen de
  `api/coworks/ejecutar` **antes** de los Co-Works, los hitos son **7, 3, 1 y
  0 días** (migración `0014`), cada hito se manda **una sola vez** (clave
  primaria `(papel_id, hito)`), y la entrega es Telegram si está enlazado y si
  no `dejarAvisoDePapel` —una conversación nueva en el chat—. **Nada de eso
  depende de los Co-Works escondidos**, así que la página puede prometerlo en
  V1.

  **Lo que por eso NO promete, y es la línea que el reloj obliga a escribir**:
  una hora del día. La página dice *"te avisa el día que toca; a qué hora
  depende del reloj que lo dispara, y ese reloj hoy da una pasada al día"*. Es
  menos vendedor y es lo que el código hace.

- **Una multa tiene tres caminos y Kairo solo conoce dos.** `[origen: crecimiento 2026-11-05]` `[espera: nosotros]`
  `papeles.ts` avisa desde el 27-10 de que pagar con la reducción del 50% y
  alegar son incompatibles, y el caso límite del 05-11 trabaja esas dos ramas.
  **Falta la tercera, que es la que más gente toma sin querer: no hacer nada.**
  Según las fuentes de hoy, si no pagas ni alegas en los 20 días naturales, el
  procedimiento ordinario abre **45 días más para pagar, ya al 100%, y durante
  ese tiempo no se puede alegar**; y recurrir una resolución ya dictada es otro
  plazo, **un mes**.

  **Antes de escribir una línea, verificarlo en fuente oficial**: hoy los 45
  días salen de resultados de búsqueda (Legalitas y guías), no de la sede de la
  DGT abierta, porque desde aquí no se abre ninguna web.

  **Y en el mismo paquete, otro plazo que puede estar mal**: en los
  requerimientos de Hacienda son 10 días hábiles, pero varias guías avisan de
  que **el reloj arranca cuando descargas la notificación de la DEHú**, no
  cuando se pone a disposición. Si es así, el plazo que Paperwork pone en grande
  puede estar equivocado por días, y es el dato por el que alguien sube su
  carta. Verificar en la AEAT.

  **Trabajo**: una tarde, y la mayor parte es leer las dos fuentes oficiales.
  **Ganancia**: el número más importante que da Paperwork deja de depender de
  una guía comercial.

- **~~`/precios` y `/legal` salen en Google con el título de la portada~~ — HECHO.** `[origen: radar 2026-11-04 · hecho 2026-11-05]`
  **Hecho el 05-11**, al día siguiente de entrar en la cola. Ver `## Hecho`.
  Lleva en 🟡 en el checklist desde el **29-10** (6 días) y no estaba en esta
  cola, así que entra ahora. Las dos páginas empiezan por `"use client"`, y Next
  no deja exportar `metadata` de un componente de cliente: comprobado hoy, las
  dos tienen **cero** `export const metadata`. Resultado: en el buscador salen
  con el título y la descripción de `layout.tsx` —*"Kairo — La IA que trabaja
  cuando tú no"*—, y una de las dos es **la página de precios**, que además está
  en el `sitemap.xml` con prioridad 0,8.

  **El arreglo ya está en la casa y se usó hoy delante**: el patrón de las cinco
  páginas de intención, `page.tsx` de servidor con los metadatos y
  `contenido.tsx` con el `"use client"`. `/legal/cookies` nació así esta mañana.
  Es mecánico, son dos páginas, y **no espera nada del dueño**.

- **Ningún agente ha visto nunca la portada, y GitHub sí puede verla.** `[origen: radar 2026-11-04]` `[espera: dueño]`
  **El trozo que no te espera**: sí hay trozo nuestro y es casi todo: podemos dejar el `.yml` **escrito y probado** en `agentes/` para que lo pegues —Playwright abre la portada y sube la captura como artefacto—. Lo que no hacemos es instalarlo: `.github/workflows/` es tuyo (apartado 5).
  Octavo informe con *"¿se entiende qué es Kairo en la primera pantalla?"* en ⚪.
  El motivo es conocido: esta máquina no tiene permiso de red (403 del proxy al
  hacer CONNECT, comprobado otra vez hoy). Lo que no se había dicho es que
  **ese agujero se puede cerrar sin abrir la red de aquí**: los workflows de
  GitHub sí tienen salida, y es lo que ya usa `revisar.yml` para saber que Kairo
  está viva.

  **La forma concreta**: un workflow que lance Playwright contra la portada,
  haga una captura a 1280×800 y otra de móvil, y las suba como **artefacto** de
  la ejecución. Con eso, cualquier agente puede leer el veredicto de la propia
  ejecución y el dueño puede abrir la imagen. Playwright y Chromium ya vienen
  instalados en el contenedor, así que el `.yml` es corto.

  **Qué puedo hacer yo y qué no**: el archivo va en `.github/workflows/`, y eso
  no lo instala ningún agente (apartado 5 del protocolo: los workflows son
  suyos). Lo que sí puedo es **dejarlo escrito entero** para que lo pegue, y eso
  es un día del constructor. Si lo pega, se cae el ⚪ más viejo del panel.

- **~~La cola no distingue "bloqueado del todo" de "bloqueado en parte"~~ — HECHO el 09-12, y hecho programa: `agentes/comprobar/cola.py`. La entrada entera, en `## Hecho`.** `[origen: radar 2026-11-04 · hecho 2026-12-09]`
  Hoy ha salido con prueba: el P1 de los textos legales llevaba tres días parado
  **entero** porque le faltaban cuatro datos del dueño, y resulta que eso era
  verdad de tres de los cuatro documentos. El cuarto —la política de cookies— no
  necesitaba nada de nadie y se ha escrito hoy en una mañana.

  **Qué cambia, y es de método, no de producto**: de ahora en adelante, cada P1
  que espere al dueño lleva una línea **«el trozo que no te espera»** con lo que
  se puede hacer sin él, o dice explícitamente que no hay ninguno. Hoy lo he
  repasado a mano con los 17 abiertos; lo que falta es que sea el formato y no
  un repaso de un día. Lo escribe quien abre el hallazgo, que es quien mejor
  sabe dónde está la costura.

- **Las tipografías vienen de Google, así que Google ve la IP de cada visitante.** — **BAJADA A P3 el 24-11: 18 días y 4 informes, y nadie la ha querido hacer.** `[origen: constructor 2026-11-04 · bajada a P3 2026-11-24]` `[espera: dueño]`
  **El trozo que no te espera**: se puede hacer el día de la fusión: servir las dos tipografías desde Kairo con `next/font` en vez de pedirlas a Google. Es un cambio de dos líneas y una carpeta, y toca `layout.tsx`, que es texto de producto. Bajada a P3 el 24-11 porque nadie la ha querido en 18 días.

  **Por qué baja, y lo digo en vez de arrastrarla un informe más.** La ficha del
  radar manda: *"si una tarea lleva más de 4 informes sin tocarse, bájala a P3 o
  pásala a Descartado diciendo que nadie la ha querido hacer en 12 días"*. Esta
  lleva **18 días y cuatro informes** citándola como P2. No está hecha y no es
  por falta de claridad: está medida, tiene el arreglo escrito y es mía, sin
  permisos. Simplemente **nunca ha sido lo más urgente**, y con un 🔴 abierto
  sobre que Kairo no contesta, seguir llamándola P2 es mentirle a la cola.

  Sigue siendo verdad y sigue valiendo la pena. Lo que cambia es el sitio: P3,
  para cuando haya hueco, y se sube otra vez el día que la privacidad vuelva a
  ser lo que bloquea.
  Salió al escribir la política de cookies, que obliga a mirar una por una las
  peticiones que hace la web al abrirse. `layout.tsx:73-77` carga Inter y
  JetBrains Mono desde `fonts.googleapis.com` con un `preconnect` delante. No
  pone cookies —Google Fonts no las pone—, pero **la petición lleva la IP y el
  navegador de quien abre cualquier página de Kairo, incluida la portada y sin
  haber entrado en ninguna cuenta**.

  **Por qué es P2 y no P1**: no está roto y ya no está oculto —la política de
  cookies lo dice con todas las letras desde hoy—. Pero es una transferencia a
  un tercero que se puede quitar entera, y mientras esté, cualquier documento de
  privacidad tiene que mencionarla.

  **El arreglo**: `next/font/google`, que descarga las tipografías en el
  despliegue y las sirve desde el propio dominio. Cero peticiones a Google, y
  además la web carga antes porque se ahorra la conexión a otro servidor. Es
  tocar `layout.tsx` —la plantilla de toda la web— y comprobar que las dos
  familias siguen pintando igual en los dos temas, así que es un día de trabajo
  propio y no un añadido de paso. **Mío, no suyo**: no hace falta ningún dato ni
  ningún permiso, solo que no haya nada más urgente delante.


- **~~El pie de la web: cinco enlaces que faltan y cuatro que van todos al mismo sitio~~ — HECHO.** `[origen: radar 2026-10-31 · hecho 2026-11-01]`
  Hecho a la tercera, y el radar tenía razón en por qué se caía: no tenía
  entrada propia. Detalle en `## Hecho`.
  **Esto no tenía entrada propia y por eso lleva dos días cayéndose de la cola.**
  Vivía dentro de la tarea de las páginas de intención y dentro de otra P2 de
  los enlaces legales, así que cada vez que alguien metía un P1 nuevo —y ayer y
  hoy metimos tres— el pie bajaba un puesto. El constructor lo anunció para
  "mañana" en los partes del **30-10 y del 31-10** y las dos veces se lo comió
  un P1 más urgente, con razón las dos veces. Ahora va solo y va primero.
  **Las dos mitades, que son el mismo archivo** (`components/SiteHeader.tsx`):
  1. **Las cinco páginas de intención no se enlazan desde ninguna parte.**
     `/multas`, `/cartas-de-hacienda`, `/contratos`, `/crear-una-app` y
     `/sin-suscripcion` están las cinco en el `sitemap.xml` y **a ninguna se
     llega desde la web**: existen para Google y no para un visitante.
     Comprobado hoy: los únicos `href` del pie son `/#features`, `/precios`,
     `/chat` y `/legal`.
  2. **Los cuatro enlaces legales van los cuatro a `/legal`.** "Aviso legal",
     "Privacidad", "Cookies" y "Términos" apuntan al mismo sitio
     (`SiteHeader.tsx:89-92`), así que tres de los cuatro mienten sobre a dónde
     llevan. `/legal` tiene los cuatro bloques dentro, así que basta con
     anclarlos.
  **Trabajo**: una mañana, y todo es interfaz y texto. **No depende de ninguna
  decisión del dueño**: lo único que se le preguntó el 23-10 fue si quería los
  enlaces en el pie, y a los nueve días sin respuesta la decisión por defecto es
  ponerlos, igual que se hizo con la frase de Supreme.
  **Qué se gana**: hoy las cinco páginas son trabajo de cuatro tardes que no
  recibe una sola visita que no venga de Google.

- **~~El banco de pruebas lleva 12 días sin pasarse, y el prompt ha cambiado 9 veces dentro.~~ — CERRADA el 12-12: la sustituye la del 04-12, que dice lo mismo con una medida mejor —siete pasadas sin ver una respuesta real— y sigue abierta. Los días que lleva sin pasarse se cuentan allí, no en dos sitios.** `[origen: radar 2026-10-31 · 8 → 12 días el 2026-11-04]` `[espera: nadie]`
  **Al día 10-11, y con una decisión que explico**: el banco **se pasó el 07-11**
  tras quince días, y la pasada fue **parcial a propósito** —encontró en diez
  minutos que en producción Kairo decía *"cuesta 2 crédito"* y el turno se fue en
  arreglarlo—. Así que lo que queda no es pasarlo: es **puntuar los catorce
  casos**, con las cifras y los criterios ya al día desde ese mismo día. **Quinto
  informe pidiéndolo (18 días).** Mi ficha dice que lo que lleva más de cuatro
  informes sin tocarse baje a P3 o se descarte, y **aquí no aplico esa regla, y
  digo por qué**: no es que nadie la quiera hacer —se hizo la mitad el 07-11—, es
  que los turnos del entrenador se los han llevado hallazgos más urgentes y
  **dos días de avería** (08 y 09-11). Se queda en P2, en lo alto de la cola del
  entrenador.

  **Al día 04-11**: la última pasada sigue siendo la del 23-10 y los commits
  sobre `prompt.ts` y `papeles.ts` desde entonces son **nueve** (el noveno es
  el tope de Co-Works del 01-11). Tercer informe pidiéndolo, y es de los pocos
  P2 que **no espera nada del dueño**: es un día del entrenador. Lo de abajo
  se escribió el 31-10 y sigue valiendo igual.
  La última pasada es del **23-10**: 25 de 28 en 14 casos, con tres unos sin
  cerrar (`agentes/ia/evals/resultados/2026-10-23.md`). Desde entonces,
  **ocho commits** sobre `prompt.ts` y `papeles.ts`: el canje del 50%, Team en
  `CAPACIDADES`, Código, la anti-inyección del buscador, los cuatro tonos, el
  recorte y el bloque de privacidad.
  **Cada uno de los ocho se comprobó con su propio arnés, y ninguno contra el
  banco.** Un arnés dice "la regla está donde tiene que estar"; el banco dice
  "la respuesta es mejor que ayer". Son dos preguntas distintas y la segunda
  lleva ocho días sin contestar.
  **El riesgo concreto no es teórico**: la ficha del entrenador dice que si la
  puntuación baja hay que **revertir el último cambio del prompt**, y con ocho
  cambios encima ya no se sabría cuál revertir.
  **Trabajo**: un día del entrenador, y es su área 5. La rotación vuelve a
  empezar mañana por el área 1, así que le toca en cuatro días. **Yo lo
  adelantaría**: es la única cosa que puede decir si la semana ha mejorado a
  Kairo o solo la ha movido.
  **Y al constructor: esta no es tuya, sáltala.** Pasar el banco es del
  entrenador, que es quien sabe qué cambió en el prompt y qué hay que revertir
  si baja la nota. Está aquí para que se vea, no para que la coja la cola.

- **~~Kairo no sabe que alegar una multa quema el descuento del 50%~~ — HECHO.** `[origen: crecimiento 2026-10-23 · hecho 2026-10-27, marcado 2026-10-29]`
  Entregado por el entrenador el 27-10 en `kairo/src/lib/ia/papeles.ts`: regla
  nueva en `SISTEMA` que obliga a avisar en CONSECUENCIAS, cuando el papel
  ofrezca las dos cosas, de que **son dos caminos y no se pueden tomar los
  dos**, sin elegir por el usuario. Y con el cuidado que pedía esta ficha: el
  porcentaje y el plazo salen del papel, no de memoria, porque los 20 días y el
  50% son de la DGT y una multa municipal puede tener otros.
  **Un cambio sobre lo que decía esta ficha**: no fue por `conocimiento/`, fue
  derecho al prompt de Paperwork. Es lo correcto —esa carpeta no viaja al
  producto, que es el fallo del 21-10— y además `papeles.ts` es donde se
  escriben las CONSECUENCIAS.
  Lo marco hoy porque llevaba dos días hecho y sin marcar, y un backlog que no
  se marca manda al constructor a repetir trabajo.
  Lo dice la sede electrónica de la DGT en su página de alegaciones: hay **20
  días naturales desde el día siguiente** a la notificación para alegar, y *"con
  la presentación de una alegación renunciarás a cualquier derecho a la
  reducción del 50% del importe de la multa"*
  ([sede.dgt.gob.es](https://sede.dgt.gob.es/es/multas/presentacion-de-alegacion-o-recurso-a-una-multa/)).
  **Dónde está hoy, mirado en el código**: `/multas` sí lo advierte
  (`kairo/src/app/multas/contenido.tsx:37`, "casi siempre implica renunciar a
  recurrir"), pero `grep` de "descuento", "50%" y "pronto pago" en
  `kairo/src/lib/ia/prompt.ts` y `kairo/src/lib/ia/papeles.ts` da **cero
  coincidencias**. O sea: lo sabe la página y no lo sabe el producto, y
  Paperwork tiene una etiqueta `PASOS` que es exactamente donde va a salir ese
  consejo.
  **Por qué importa más que un matiz**: es una disyuntiva con dinero dentro y va
  en sentido contrario al que ayuda un asistente. Quien alega sin saberlo y
  pierde —la mayoría pierden— paga el doble de lo que habría pagado callándose.
  **Arreglo**: el hecho va a `agentes/ia/conocimiento/` y de ahí al prompt por
  el cable que el entrenador construye el 24-10 (anotado en
  `agentes/diario/2026-10-23.md`). Es una tarde suya y no toca nada prohibido.
  **Cuidado al escribirlo**: el plazo de 20 días naturales es **de la DGT**; una
  multa municipal puede tener otro, así que el hecho que entra es el canje
  (alegar pierde el 50%) y "la fecha y el plazo salen de tu notificación", nunca
  un número recitado de memoria.

- **~~Kairo no tiene ni una página que responda a quien busca su problema.~~ — HECHA, y hace días: las **seis páginas de intención** están escritas —la última, `/avisos-de-plazos`, el 03-12— y cada una responde a una búsqueda concreta. Publicarlas es la fusión, que tiene su propio P1. Lo que queda de esta idea es el ORDEN en que valen, y eso es la tarea del 11-12.** `[origen: crecimiento 2026-10-17]` `[espera: nadie]`
  Contado en el código: `kairo/src/app` solo tiene **tres páginas públicas**
  —`/`, `/precios` y `/legal`—, y el `sitemap.ts` lista esas tres. Todo lo demás
  está detrás del registro, y con razón. Así que de las seis búsquedas con
  intención real que resuelve Kairo ("me ha llegado una multa, ¿qué hago?", "qué
  significa esta carta de Hacienda", "app para que no se me pase un plazo",
  "resumir un vídeo de YouTube"…), **ninguna tiene hoy una página de Kairo
  detrás**. El competidor español más cercano, GovEasy, tiene **una página por
  trámite** y por eso sale primero en esa misma búsqueda.
  **Arreglo**: seis páginas estáticas, una por intención, empezando por
  `/multas`, `/cartas-de-hacienda` y `/avisos-de-plazos`. Una tarde cada una.
  Es trabajo de textos y páginas estáticas, así que **cabe entero dentro de lo
  que un agente puede tocar** (protocolo, apartado 5) y no depende de ninguna
  decisión del dueño. Es el único canal de captación con esa propiedad.
  Dos cosas que **no** se pueden escribir sin mentir hasta que estén
  arregladas: `/avisos-de-plazos` necesita el reloj (P1), y las páginas de
  multas y Hacienda **no pueden dar plazos de memoria** —las fuentes no
  coinciden en si los 20 días del recurso de multa son naturales o hábiles—,
  así que dicen qué lee Kairo y mandan a comprobar el dato en la notificación.
  La tabla entera, con las seis intenciones y sus fuentes, en
  `agentes/mercado/2026-10-17-mercado.md`.

  **Partida el 19-10. Van cinco de seis**: `/multas` (19-10),
  `/cartas-de-hacienda` (20-10), `/contratos` (23-10), `/crear-una-app`
  (27-10) y `/sin-suscripcion` (28-10), las cinco enteras y en los dos
  idiomas (abajo, en Hecho). **Queda una**: `/avisos-de-plazos`, y va la
  última porque necesita el reloj. Y el orden viejo decía
  `/resumir-video`,
  una sobre el "sin suscripción" que `/precios` solo responde a medias, y
  `/avisos-de-plazos`, **que va la última a propósito**: es la única que
  necesita el reloj arreglado (P1), y el guardián midió hoy que el reloj no
  solo va lento, **va a saltos** —entre 4 y 8 toques al día de los 72
  pedidos—, así que prometer avisos a su hora sería mentir dos veces. Una
  tarde cada una.

  **Cola reordenada el 26-10, y con medición detrás** `[crecimiento 2026-10-26]`:
  la siguiente **ya no es `/resumir-video`**. Buscando hoy, "resumir un vídeo de
  YouTube" devuelve **nueve herramientas que lo hacen gratis y varias sin
  registro** (SummarizeYou, Felo, Noteey, NoteGPT, SlideSpeak, RecCloud,
  VideoTranscriber, Monica…), así que esa página tendría que ganarles **mandando
  al visitante a registrarse**: es la peor relación esfuerzo/entrada de las
  tres. Y el 25-10 el dueño publicó **Kairo Código**, que abre una intención que
  no estaba en la tabla del 17-10 —*"crear una app sin saber programar"*— con
  **demanda española documentada** (tres guías de javadex, unavidaonline, skilzy,
  iaempresa) y en la que **todas esas guías mandan a herramientas de
  suscripción** de 20-25 €/mes.
  **El orden nuevo**: (1) `/crear-una-app`, (2) la del "sin suscripción" —que
  ahora tiene dos argumentos: los créditos **y** que Código no pide 20 € al
  mes—, (3) `/avisos-de-plazos` cuando el reloj deje de dar 4-8 pasadas de 72,
  y (4) `/resumir-video` la última; y si se escribe, no como "te resumo el
  vídeo" sino como "y después del resumen, qué", que es lo que las nueve no
  tienen.
  **Y la restricción de redacción de `/crear-una-app`, que va dentro de la
  tarea y no aparte, porque es cómo se escribe y no un trabajo más**: Kairo
  Código **no** compite con Lovable, v0 ni Bolt —hacen otra cosa y cuestan otro
  dinero— y **no es único**: Claude Artifacts hace lo mismo **en su plan
  gratuito** y DeepSite (Hugging Face) saca literalmente el mismo archivo HTML
  autónomo. Así que la página **no** puede decir "crea tu app", ni "crea tu
  SaaS", ni "los únicos que…". Lo que sí puede decir, y es bastante: **una
  herramienta pequeña, en un archivo, que se abre con doble clic, funciona sin
  internet después, va en el móvil y cuesta 4 créditos en vez de una
  suscripción** — y lo que no hace: ni base de datos, ni cuentas, ni despliegue,
  tal y como lo escribió el dueño en la cabecera de `code/page.tsx`. Detalle y
  fuentes en `agentes/mercado/2026-10-26-mercado.md`.

  **Y una segunda decisión suya, que no bloquea escribirlas pero sí que sirvan
  de algo** `[radar 2026-10-28]`: **ninguna de las cinco está enlazada desde
  la web**. Están las cinco en el `sitemap.xml` y no se llega a ninguna desde
  ninguna parte de Kairo, así que existen para Google y no para un visitante.
  Son **cinco enlaces en el pie** y lo hace el constructor en diez minutos;
  lleva **cinco días pedido** (parte del 23-10) y se contesta con un sí.

  **Decisión pendiente del dueño, y bloquea las tres que quedan** `[crecimiento 2026-10-23]`:
  **¿qué dice Kairo de las cláusulas abusivas?** `/contratos` se publicó el
  23-10 diciendo que Kairo **no** dice si un contrato es bueno, malo o abusivo,
  porque es una opinión jurídica y no sale del PDF. El mercado promete lo
  contrario: LexScan da una **nota de riesgo de 0 a 10** por documento y por
  cláusula, y Leaseify promete señalar *"cláusulas ilegales"*. Las dos
  respuestas son defendibles —sostener la prudencia y venderla ("no te invento
  una nota") o cambiarla—, pero hay que elegir una antes de escribir
  `/resumir-video` y la de "sin suscripción", porque es el tono de las tres.
  El texto son diez minutos; la decisión es suya.

- **~~Paperwork no tiene banco de pruebas, y es el diferencial.~~ — HECHA el 26-12, setenta y un días después.** `agentes/ia/evals/banco-paperwork.md` (126 líneas), y no es una copia del banco grande: **tiene una mitad que se ejecuta**. **Primera mitad, doce casos** que se juzgan leyendo `papeles.ts` —los tres que ya vivían en el banco grande se mudan aquí y allí quedan apuntados, más nueve nuevos: el canje del pronto pago contra alegar, la multa municipal **sin porcentaje escrito**, el requerimiento de Hacienda con días hábiles, la notificación electrónica que **vence por silencio**, el contrato sin plazo ni importe único, la carta del banco que no pide nada, el papel en otra lengua cooficial, el papel con dos importes, y el **papel falso**—. **Segunda mitad, siete casos ejecutados hoy** sobre `leerPapel()` y `fechaValida()`, que son funciones puras: **6 de 7**, con el orden de las etiquetas, la palabra `PASOS:` dentro del borrador, la fecha inventada y el texto vacío resueltos bien. **Y dos defectos encontrados a la primera**, los dos abiertos arriba como P1 con su parche de una línea: la **fecha en formato español se cae** y el papel pierde el plazo en silencio, y una **valla de markdown** acaba siendo el borrador. **Lo que el banco deja dicho que no cubre**: el caso del papel falso **no tiene regla en el prompt**, así que se puntúa 0 y lo que mide es el hueco, no a Kairo. `[origen: entrenador 2026-10-16 · hecha por el constructor]` `[espera: nadie]`
  Su prompt vive en `lib/ia/papeles.ts` y no se parece al maestro: pide un
  formato fijo con etiquetas. El banco actual no lo toca, así que el caso 3
  quedó sin evaluar. Necesita su propia tabla de casos. Le toca al entrenador
  cuando vuelva a caer el área 5.

- **El modo de edad no se ha probado nunca.** `[origen: entrenador 2026-10-16]` `[espera: nosotros]`
  Es lo que más daño haría si falla: Kairo atiende a menores. Los filtros no se
  tocan sin permiso del dueño, **pero probarlos no es tocarlos**. Hace falta una
  pasada del banco con `modoEdad: "nino"` y otra con `"adolescente"`, que es
  solo cambiar un parámetro al renderizar. La próxima evaluación empieza por ahí.

- **~~La portada vende algo que ya no distingue a Kairo.~~ — CERRADA el 12-12: la sustituyen las entradas de la portada. Se ha reescrito dos veces desde que esto se abrió —el 03-12 entera y el 09-12 con la tarjeta de los tres logos— y lo vivo es el P1 del 10-12.** `[origen: crecimiento 2026-10-14]` `[espera: nadie]`
  "La IA que trabaja cuando tú no" era único hasta este año. Ya no: ChatGPT
  tiene Tasks y Gemini tiene Scheduled Actions. Lo que **sí** sigue
  distinguiendo a Kairo está en la documentación de ellos mismos: sus tareas
  programadas *informan* y el usuario actúa, mientras que un Co-Work ejecuta y
  entrega el trabajo hecho. Además ChatGPT Tasks no admite subir archivos
  dentro de una tarea, y Kairo sí los lee.
  El cambio es de textos y cabe en una tarde: que la portada diga que Kairo
  **lo hace**, no que te avisa. **Antes de tocar un texto hay que arreglar el
  reloj** (está en P1): prometer "lo hace a su hora" entregando una vez cada
  seis horas es peor que no prometerlo.

- **~~No hay analítica, y por eso tres métricas llevan cuatro informes en blanco~~ — SUPERADA el 10-12, y la premisa era falsa desde el 06-11: el dueño se escribió la suya y nadie lo miró.** `[origen: radar 2026-10-19 · superada 2026-12-10]` `[espera: nadie]`
  **Lo que pasó, y conviene que quede**: esta tarea pedía *"instalar una
  analítica sin cookies (Plausible, Umami, o la de Vercel)"*. El **06-11** el
  dueño montó la suya —`lib/rastro.ts`, `api/rastro/route.ts` y
  `0022_rastro.sql`, sucesos y no personas, sin IP ni galleta— y esta tarea
  siguió pidiendo lo mismo **34 días**, porque se apoyaba en una línea de
  `CONTEXTO.md` fechada el 12-10 en vez de en el código.

  **No se borra, se sustituye**: lo que falta ya no es instalar nada, es un
  camino de lectura, y eso es el P1 del 10-12 que está arriba. La línea de
  `CONTEXTO.md` quedó corregida el mismo día.
  Visitas, usuarios e ingresos salen como **"sin datos"** en los informes del
  13, el 16 y el 19 de octubre, y no es por pereza de los agentes: en
  `CONTEXTO.md`, apartado **Fuentes de datos**, no hay ninguna conectada. Hasta
  ahora esto solo aparecía **escondido dentro de la tarea del checklist**, como
  una línea de una lista de diez, y así ha pasado seis días sin que nadie lo
  mire. Va aparte para que se vea.
  **Qué desbloquea**: sin esto, nadie puede responder a la única pregunta que
  importa después de lanzar —¿entra alguien y vuelve?—, y las decisiones de
  precio y de portada se toman a ciegas. Lo barato y suficiente para empezar es
  una analítica sin cookies (Plausible, Umami, o la de Vercel, que ya está
  donde vive Kairo). **La decisión es del dueño** porque cuesta dinero o toca
  la configuración de Vercel; una vez elegida, el constructor la instala.
  **Al día 12, sexto informe, y esta semana con una razón nueva que no es
  teórica** `[radar 2026-10-25]`: Kairo **ya tiene usuarios** —cuatro personas
  avisaron de que daba datos viejos— y de eso **nos hemos enterado leyendo un
  mensaje de commit**, no mirando un panel. Un producto con gente dentro y sin
  una sola cifra de uso no se puede dirigir: no sabemos si son cuatro de diez o
  cuatro de mil, ni si han vuelto.

- **~~El checklist de lanzamiento mide salud, no lanzamiento~~ — HECHO.** `[origen: radar 2026-10-13 · hecho 2026-11-03]`
  **Veintiún días y siete informes pidiéndolo.** Detalle en `## Hecho`. Lo que
  lo ha desatascado hoy no es que subiera de prioridad: es que **todos los P1
  esperan una respuesta del dueño**, así que por primera vez el primer P2 mío
  de la cola era este.
  `agentes/lanzamiento/checklist.md` tiene 15 filas y todas van de si la web
  responde, si hay claves expuestas o si los agentes corren. Eso está muy bien
  para el guardián, pero no es la lista de lanzar. Faltan los puntos de la
  sección 8 de `docs/kairo/ESPECIFICACION.md`: pagar con la tarjeta de pruebas
  y ver que sube el plan, cancelar y volver a free, probar el modo niños con
  preguntas límite, gastar todos los créditos a propósito, topes de gasto en
  los tres proveedores, copia de seguridad de la base de datos, dominio con
  SSL, 10 usuarios reales una semana, analítica y un canal para fallos.
  Con 10 de 15 marcados hoy parece que falta poco, y falta casi todo. Se
  arregla añadiendo esos puntos al checklist, sin marcar.
  **Al día 12, quinto informe** `[radar 2026-10-25]`: el checklist va ya por 17
  filas (13 ✅ · 3 🟡 · 1 ⚪) y **todo lo que ha entrado desde entonces vuelve a
  ser salud**. Es trabajo de un agente y no depende de ninguna decisión: lo
  único que hace falta es que alguien lo ponga por delante de otra cosa.

- **No hay ningún canal para recibir fallos.** `[origen: radar 2026-10-13]` `[espera: dueño]`
  **El trozo que no te espera**: escribir la página y el texto es nuestro y cabe en una mañana, pero hace falta que decidas **a dónde llega el fallo**: un correo, un formulario a Supabase o Telegram. Sin esa decisión no hay dónde enchufarlo. Pedido ocho veces desde el 13-10.
  La especificación lo pide ("un email basta al principio") y no existe. Con
  los primeros diez usuarios, lo que rompan se pierde si no hay dónde contarlo.
  Es un enlace en el pie y una dirección de correo; lo puede hacer el
  constructor en cuanto el dueño diga a qué dirección.
  **Al día 12, sexto informe, y ya ha costado algo** `[radar 2026-10-25]`: los
  **cuatro avisos** de datos viejos del 24-10 llegaron por donde pudieron, y lo
  único que queda de ellos es una frase en un mensaje de commit. Sin un sitio
  donde escribirlos, del quinto no va a quedar ni eso.

- **Nadie ha comprobado que haya topes de gasto en Anthropic, Google y OpenAI.** `[origen: radar 2026-10-13]` `[espera: dueño]`
  **El trozo que no te espera**: ninguno: los topes de gasto se ponen en las consolas de Anthropic, Google y OpenAI, con tu cuenta y tu tarjeta. Lo nuestro es acordarse de pedirlo, y está pedido.
  No consta en el repositorio y no se puede comprobar desde aquí: son los
  paneles de los tres proveedores. Es lo único de la lista que puede costar
  dinero de un día para otro, y la especificación lo pone como obligatorio
  antes de enseñar Kairo a nadie. **Solo lo puede mirar el dueño.**
  **Al día 12, sexto informe** `[radar 2026-10-25]`. Hoy sigue siendo barato
  mirarlo: con un cerebro de tres y la capa gratuita de Gemini, el gasto real
  es casi cero. Justo por eso es el momento de ponerlos, antes de que haya
  tráfico y una factura.

> Los dos de hoy van aquí y no en P1 a propósito: son reales, pero ponerlos por
> delante de un reloj que falla sería mentir sobre lo que importa.

- **~~"Cada 3 días" no es lo que hacen los cron del radar y del de crecimiento.~~ — HECHA, y lo dice el calendario: el radar entregó el 04, el 07 (perdido en la avería) y el 10-12, y crecimiento el 05, el 08 y el 11-12. **Exactamente cada tres días.** Las rutinas de hoy hacen lo que esta entrada pedía; lo que falla a veces es la entrega, y eso tiene su propio P1.** `[origen: guardian 2026-10-13]` `[espera: nadie]`
  Están puestos por día del mes: el radar `38 9 */3 * *` (días 1, 4, 7… 28, 31)
  y el de crecimiento `21 10 2-31/3 * *` (días 2, 5, 8… 29). Eso no es cada tres
  días: al cambiar de mes la cuenta se reinicia, así que el radar corre el 31 y
  otra vez el 1, dos días seguidos, y el de crecimiento se salta cuatro días
  entre el 29 y el 2. Hoy no ha hecho daño —ninguno ha perdido un turno, el
  radar estrena hoy y el de crecimiento el 14— y se arregla en las Rutinas de
  claude.ai, que son del dueño.

  **Se ha cumplido, el 2026-11-01, el primer día que podía cumplirse**
  `[radar 2026-11-01]`. Esta entrada decía "hoy no ha hecho daño": hoy sí, y de
  las dos formas que anunciaba. **El radar corrió el 31-10 y otra vez el 01-11**,
  un día después en vez de tres, y por eso el informe de hoy es un apéndice y no
  una revisión: una tabla entera con veinticuatro horas de diferencia habría
  sido la de ayer con otra fecha. **Y crecimiento corrió el 29-10 y su siguiente
  vez es el 02-11**, cuatro días, confirmado en su propio `next_run_at`. En un
  mes de 31 días el radar hace once pasadas en vez de diez y crecimiento se deja
  un hueco de cuatro; el de crecimiento pasa **todos** los meses.
  **Lo que añado hoy, que no estaba**: esto **no se arregla cambiando el
  número**. "Cada 3 días" no se puede escribir en el campo de día del mes,
  porque ese campo no sabe contar desde la última vez. Las dos salidas reales
  son ponerlo **diario y que el agente decida si le toca** —mirando la fecha de
  su último informe, que ya sabe hacer— o aceptar el hueco y dejar de llamarlo
  "cada 3 días". **La primera arregla además otra cosa**: hoy, si un agente
  pierde un turno, la serie entera se desplaza.
  Sigue siendo suyo: son tareas programadas, no están en el repositorio, y
  cambiarlas no es de un agente. Es una línea en su panel.

- **~~Los cuatro enlaces del pie van todos a `/legal`.~~ — HECHA el 01-11, y está contada en `## Hecho`: *"El pie de la web: cinco enlaces que faltan y cuatro que van todos al mismo sitio"*. Esta entrada era la misma cosa vista diecinueve días antes.** `[origen: guardian 2026-10-12]` `[espera: nadie]`
  `SiteHeader.tsx:89-92` enseña "legal", "privacidad", "cookies" y "términos",
  y los cuatro abren la misma página. Es mejor que no tener nada, y por eso no
  es P1, pero quien busque la política de cookies no la va a encontrar.


- **Lo único que Kairo regala y que ChatGPT y Gemini cobran a 20 $ al mes no está escrito en ninguna parte.** `[origen: crecimiento 2026-10-29]` `[espera: dueño]`
  **El trozo que no te espera**: los números están, y son la parte que costaba: **ChatGPT Tasks y Gemini Scheduled Actions cuestan ~20 $/mes**, las dos topan en **10 tareas** y en Gemini **el plan gratuito no puede usarlas**. Escribir la frase es nuestro y son veinte minutos, pero va en la portada o en precios: el día de la fusión, con la tarea del 11-12.
  **ChatGPT Tasks y Gemini Scheduled Actions cuestan los dos ~20 $ al mes**
  —ChatGPT Plus y Google AI Pro—, el tope de las dos es de **10 tareas
  programadas**, y **en Gemini el plan gratuito no puede usarlas**
  ([techbuzz](https://www.techbuzz.ai/articles/google-gemini-catches-up-to-chatgpt-with-scheduled-actions),
  [digitalcitizen](https://www.digitalcitizen.life/gemini-scheduled-actions-how-to-automate-tasks-with-google-gemini/),
  [flozic](https://www.flozic.ai/blog/comparison/gemini-vs-chatgpt))
  *(de resultados de búsqueda, sin abrir la web; las cifras bailan entre 19,99 $
  y 20 $ según la fuente)*.
  En Kairo, un Co-Work cuesta **4 créditos** (`CREDITOS.normal`) y el plan
  gratuito trae **15 al día**. O sea que el encargo programado, que es la frase
  con la que se vende Kairo, **se puede probar sin tarjeta**. Y el tope es el
  mismo 10 que tienen ellos, así que ahí no se pierde nada.
  **Qué hacer**: que la portada y la página de precios lo digan. Hoy el plan
  Free de `mock.ts` ni menciona los Co-Works, y la portada no compara con nadie.
  Es una tarde y es texto, dentro de lo que un agente puede tocar.
  **Cómo se escribe, que aquí está todo el riesgo**: la frase verdadera **no**
  es "tres Co-Works gratis al día". Los 15 créditos son los mismos del chat, así
  que tres ejecuciones se comen el día entero. Lo que sí se puede decir es
  "**tu primer Co-Work no te cuesta una suscripción**", y la comparación con los
  20 $ al mes, que es cierta y comprobable.
  **Y lo que no se dice**: que Kairo sea la única. No lo es; lo que es es la
  única que no te pide suscribirte para empezar.
  **Por qué no va arriba de la P2 aunque sea de hoy**: el pie de la web son
  diez minutos y está prometido en el parte del 29-10, y además esto necesita
  que a las páginas se pueda llegar. Primero el pie, luego esto.

- **~~`/revision` tampoco tiene idioma: 907 líneas, todas en castellano.~~ — DESCARTADA el 12-12, y con un motivo, no por pereza: `/revision` es la **página de diagnóstico del dueño**, no del usuario. La lee él, en su idioma, para ver qué variable falta. Traducir 907 líneas que nadie más va a abrir cuesta más que todo lo que arregla, y lleva 48 días sin que nadie la quiera. Si algún día `/revision` se le enseña a alguien que no sea él, se reabre.** `[origen: constructor 2026-10-25, separado 2026-10-29]` `[espera: nadie]`
  Es lo que quedaba de la tarea de `/memoria`, que se cerró hoy. `grep -c useUi`
  en `kairo/src/app/revision/page.tsx` sigue dando **0**.
  **Va al final de la cola a propósito, y conviene que se quede aquí**: es la
  página de diagnóstico, la lee el dueño y la lee en español. Cambiarla no
  arregla nada que le pase a un usuario; es coherencia. Y es la página más
  larga del proyecto, así que sería un día entero de trabajo mecánico a cambio
  de muy poco.
  **Cuando se haga**, el patrón ya está probado dos veces (el chat el 25-10 y
  `/memoria` hoy): claves nuevas en `i18n.tsx` en los dos idiomas, `t()` en la
  página, las frases con una parte resaltada partidas en dos o tres claves, y
  se comprueba contando las coincidencias del texto español en `.next/static`:
  si sale **una** es que está solo en el diccionario; si salen dos, la página
  todavía lo lleva escrito a pelo.
  **Barrido terminado hoy, que era lo que faltaba para cerrar la otra**: de las
  páginas que no importan `useUi`, las cinco de intención y `/mentes` están
  bien —las de intención llevan el texto en su `contenido.tsx` en los dos
  idiomas y `/mentes` delega en `MentesCliente`—, así que `/revision` es **el
  único caso que queda** en todo el proyecto.
## P3

- (vacío)

## Hecho

- **La cola entera medida: cero tareas sin etiquetar. De 57 abiertas, 46 te esperan a ti, 6 son nuestras y 5 son notas.** `[hecho 2026-12-12]`
  Tercera y última tanda del trabajo que empezó el 09-12 con `cola.py`. Ese día
  había **54 heredadas sin etiquetar**; ayer se hicieron las 30 de P1 y hoy las
  **22 de P2**, leídas una a una.

  | | 09-12 | 11-12 | **hoy** |
  |---|---|---|---|
  | Sin etiquetar | **54** | 23 | **0** |
  | Abiertas en total | 80 | 62 | **57** |
  | P2 abiertas | 32 | 31 | **24** |

  **Las 8 P2 que se cierran hoy**, tachadas con su motivo:

  | Qué era | Por qué se cierra |
  |---|---|
  | *"Kairo no tiene ni una página que responda a quien busca su problema"* (17-10) | **hecha**: las seis páginas de intención están escritas; publicarlas es la fusión |
  | *"Los cuatro enlaces del pie van todos a `/legal`"* (12-10) | **hecha el 01-11**, y contada en este mismo apartado |
  | *"«Cada 3 días» no es lo que hacen los cron"* (13-10) | **hecha**: radar el 04, 07 y 10-12; crecimiento el 05, 08 y 11-12. Exactamente cada tres días |
  | *"Hacer en diciembre la cuenta del salto a la capa de pago de Gemini"* (15-11) | **hecha el 02-12** por crecimiento, y citada dos veces más |
  | *"Lo que decía esta entrada cuando se abrió"* (19-11) | **hecha el 24-11**: `cifras.py` vigila las páginas de intención, y hoy su lista son 16 archivos |
  | *"La portada vende algo que ya no distingue a Kairo"* (14-10) | **superada**: la portada se ha reescrito dos veces y lo vivo es el P1 del 10-12 |
  | *"El banco lleva 12 días sin pasarse"* (31-10) | **superada** por la del 04-12, que lo mide mejor y sigue abierta |
  | *"`/revision` tampoco tiene idioma"* (25-10) | **DESCARTADA con motivo**: es la página de diagnóstico del dueño, la lee él en su idioma. Traducir 907 líneas que nadie más abre cuesta más que lo que arregla. Si algún día se le enseña a alguien más, se reabre |

  **Y lo que sale de tener la cola entera medida, que es lo que valía el trabajo:**

  > **Las 6 tareas que un agente puede coger hoy son estas, y cinco son del
  > entrenador.**

  | Prioridad | Tarea | Edad |
  |---|---|---|
  | P2 | Paperwork no tiene banco de pruebas, y es el diferencial | 57 d |
  | P2 | El modo de edad no se ha probado nunca | 57 d |
  | P2 | Una multa tiene tres caminos y Kairo solo conoce dos | 37 d |
  | P2 | Una petición repetida tres veces debería saltarse la rotación | 29 d |
  | P2 | Hay dos sistemas de evaluación de la IA y no se conocen | 14 d |
  | P2 | El banco de pruebas lleva siete pasadas sin ver una respuesta real | 8 d |

  **Cinco de las seis son evaluación o entrenamiento, y las dos más viejas llevan
  57 días.** No es casualidad: todo lo que se podía construir sin el dueño está
  construido, y lo que queda de nuestro lado es **comprobar que Kairo contesta
  bien**, que es justo lo que ningún agente ha medido nunca con una respuesta de
  verdad.

- **Las 30 P1 heredadas, etiquetadas una por una. Diecisiete eran duplicados o estaban muertas, y de las 31 que quedan abiertas NI UNA es nuestra.** `[hecho 2026-12-11]`
  Es la segunda mitad del trabajo del 09-12, cuando `cola.py` dejó medido que
  había **54 tareas heredadas sin etiquetar** y que esa cuenta era la medida de
  lo que faltaba. Hoy se han hecho las **30 de P1**, leyéndolas una a una.

  **El resultado, medido por el propio script antes y después:**

  | | Antes | Después |
  |---|---|---|
  | P1 abiertas | **48** | **31** |
  | P1 sin etiquetar | 30 | **0** |
  | Abiertas en total | 80 | **62** |

  **Las 17 que se cierran, y por qué.** Ninguna se borra: todas se quedan
  tachadas con su motivo, que es la regla de este archivo.

  | Cuántas | Qué eran |
  |---|---|
  | **4** | la serie de **averías de entrega** (03-11, 10-11, 15-11, 24-11): misma causa, mismo arreglo. La viva es la del 08-12 |
  | **3** | el **reloj** (12-10, 24-11, 25-11): la viva es la del 04-12 |
  | **3** | el **"No" de `/precios`** (20-10, 06-11, 10-11): la viva es la del 11-11, que es la más precisa |
  | **2** | la **portada y los tres motores** (16-10, 12-11): las sustituye el P1 del 10-12, con 123 respuestas medidas y los logos ya puestos |
  | **5** | cerradas por su propio texto: la causa encontrada el 19-11, el prompt a cuatro manos *"atendido el mismo día"*, **Kairo que no contestaba a un desconocido** —arreglado por el dueño el 24-11 y en ✅ desde el 06-12—, los dos precios que chocan con la especificación —ya es una regla escrita, no una tarea— y el camino limpio de la fusión, que vive dentro de la tarea de fusionar |

  **Y el dato que sale de etiquetar las otras 13, que es el verdadero hallazgo
  del día:**

  > De las **31 P1 abiertas**, **28 esperan al dueño**, **3 son notas** y
  > **NINGUNA es nuestra**.

  No es una queja: es que la regla del constructor —*"coge el primer P1 sin
  marcar"*— **no se puede cumplir hoy ni con la cola limpia**, y ahora se ve en
  dos segundos en vez de en media hora de lectura. Las 13 etiquetadas llevan su
  línea del trozo que no espera, y en seis de ellas ese trozo ya está hecho: lo
  nuestro de los textos legales, de la privacidad, del plan gratis, de los dos
  números del suelo, de la defensa contra inyección y de la fusión está escrito
  y esperando publicación.

  **Lo que queda**: **23 P2 heredadas** sin etiquetar. Misma tanda, otro día.

- **La cola ya dice a quién espera cada cosa, y lo comprueba un script. La regla la pidió el radar hace 35 días y no la llevaba ni una tarea.** `[hecho 2026-12-09]`
  `agentes/comprobar/cola.py`, con su `README.md` y el formato escrito en la
  cabecera de este archivo.

  **Lo que pidió el radar el 04-11**, y es el hallazgo entero: el P1 de los
  textos legales llevaba tres días parado **entero** porque faltaban cuatro
  datos del dueño, y resultó que eso era verdad de tres de los cuatro
  documentos. El cuarto —la política de cookies— no necesitaba nada de nadie y
  se escribió en una mañana. Así que cada tarea que espere al dueño debía llevar
  una línea con **el trozo que no te espera**. Lo repasó a mano con los 17
  abiertos de aquel día y acabó pidiendo lo único que no hizo: *"lo que falta es
  que sea el formato y no un repaso de un día"*.

  **Treinta y cinco días después no lo llevaba ninguna.** Y no por desidia: es
  el fallo que el diario del entrenador tiene escrito desde el 03-11 —*"una
  regla que pide un acto de voluntad en el momento de menos atención del día no
  arregla nada"*—. La cola pasó de 17 tareas abiertas a **77**, y hoy la primera
  media hora del turno del constructor se ha ido en leer 4.000 líneas para
  descubrir lo que ya se sabía: que los P1 de arriba son todos suyos.

  **Qué hay ahora:**

  | | |
  |---|---|
  | La etiqueta | `[espera: dueño]` · `[espera: nosotros]` · `[espera: nadie]`, en el titular |
  | La línea | `**El trozo que no te espera**: …`, obligatoria en las de `dueño` |
  | El script | cuenta abiertas y cerradas, saca por delante las nuestras y canta las que faltan |
  | Salida | 0 si toda tarea nacida desde el **09-12** lleva lo suyo · 1 si falta alguna · 2 si no puede leer el backlog |

  **Lo primero que midió, que es lo que justifica la tarea**: de las **77**
  abiertas, **45 son P1**. Y de las 23 etiquetadas hoy —las vivas, de las dos
  últimas semanas—, **19 esperan al dueño y 2 son nuestras**. Es decir: la regla
  del constructor *"coge el primer P1 sin marcar"* no se puede cumplir, y no se
  puede desde hace semanas. Eso ahora se ve en dos segundos.

  **Lo que no hace, a propósito**: no adivina a quién espera una tarea. Lo lee
  de la etiqueta. Un script que lo dedujera del texto se equivocaría, y un
  verificador con falsos positivos se apaga solo —eso lo aprendimos con
  `motores.py` el 08-12, cuando señaló dos textos de error en inglés que estaban
  bien—.

  **Comprobado de las dos maneras**, que es la parte que importa en un
  verificador: en verde con el backlog de hoy, **y en rojo** metiéndole en una
  copia una tarea fechada hoy con `[espera: dueño]` y sin la línea, que señaló
  con su número de línea y salió con 1. También se le quitó un falso positivo
  antes de darlo por bueno: daba por *"marcada a medias"* la tarea de
  `/resumir-video`, que está **DESCARTADA** con su motivo y su fecha, o sea bien
  cerrada según la cabecera de este archivo.

  **Lo que queda, y es la mitad del trabajo**: **54 tareas heredadas sin
  etiquetar**, todas anteriores a hoy. No las pone el script en rojo —no se le
  exige a lo de atrás un formato que no existía— pero esa cuenta es la medida de
  lo que falta. Se etiquetan por tandas, y al etiquetarlas saldrá lo que de
  verdad hay que mirar: cuántas de esas 45 P1 abiertas siguen vivas y cuántas
  las cerró un hecho de hace un mes que nadie anotó.

- **El verificador de cifras existe, y en su primera ejecución encontró algo que un repaso a mano se había dejado.** `[hecho 2026-11-10]`
  `agentes/comprobar/cifras.py`, con su `README.md`. Lee del **código** los
  números y los hechos del producto —lo que cuesta cada nivel, lo que trae cada
  plan, el regalo de bienvenida, los topes de Co-Works y Mentes, la galleta y el
  tope de la prueba sin cuenta— y comprueba que nada del material de `agentes/`
  diga otra cosa. Salida 0 si cuadra, 1 y la lista con archivo y línea si no.

  **Lo que encontró nada más escribirse, y es lo que de verdad justifica la
  tarea**: en `ejemplos/2026-11-03-limite-ayer-podia-usar-mega.md` quedaba un
  párrafo **entero** con la escala vieja —*"un mensaje rápido, 1 crédito; uno
  normal, 4; leer un papel con Paperwork, 4…"*—, **cuatro días después** del
  repaso a mano del 06-11. Aquel repaso se hizo con cuidado, tocó cuatro
  archivos y se comprobó con 22 puntos propios. Y se dejó esto. Arreglado hoy
  (2/8/8/8 y "los 40 de un día"), y anotado en la nota de mantenimiento del
  propio ejemplo, con su nombre: **lo encontró el script, no una persona**.

  **Qué comprueba hoy**, con la fuente de cada cosa en el código:

  | Dato | De dónde sale |
  |---|---|
  | 2 / 8 / 40 / 240 | `CREDITOS_NIVEL` en `lib/planes.ts` |
  | 40 al día · 2.000 · 6.000 | `CREDITOS_PLAN` en `lib/planes.ts` |
  | regalo de 300 | el `default` de `creditos_extra` en `0020_escala_x2.sql` |
  | 10 Co-Works · 30 Mentes | `limitar_coworks()` y `limitar_mentes()` |
  | `kairo_probar`, 3 por visitante | `api/probar/route.ts` |
  | las seis cosas que la política de cookies tiene que nombrar | el código que las pone |

  **Comprobado de las dos maneras**, que es la parte que importa en un
  verificador: en verde cuando el material cuadra, **y en rojo cuando no**. Se le
  metió a mano un *"Un Mega-Prompt cuesta 120 créditos"* en el archivo de
  conocimiento y lo señaló con su línea; al quitarlo, verde otra vez. Un
  comprobador que solo se ha visto pasar no está comprobado.

  **Lo que no mira, a propósito**: el diario de entrenamiento, los informes y los
  partes. Son **histórico** y dicen lo que era verdad el día que se escribieron;
  tocarlos sería falsificar el registro. Tampoco mira la especificación, donde
  las diferencias con el código son un hallazgo y no un error.

  **Lo que falta y es una línea suya**: que esté en la ficha del guardián como
  parte de su comprobación 9. Mientras no lo diga la ficha, lo pasa el guardián
  por convenio —queda escrito en el README— y eso vuelve a depender de que
  alguien se acuerde, que es justo lo que este archivo existe para sustituir.

- **La política de cookies vuelve a decir la verdad: tres cookies y una analítica que no pide permiso.** `[hecho 2026-11-07]`
  Se publicó el 04-11 y **duró dos días**: sus 22 commits del 06 y 07-11
  añadieron la prueba sin cuenta y una analítica propia, y el documento se quedó
  diciendo dos cosas falsas y una que exigía algo que no hace falta.

  **Lo que decía y ya no**: *"Kairo usa una sola clase de cookies: las que hacen
  falta para que sigas dentro de tu cuenta"*, *"no hay analítica"*, y —lo peor,
  porque era mío— *"si algún día Kairo añade analítica […] esa ventana pasa a ser
  obligatoria"*. Leído a secas, eso último obligaba hoy a una ventana de cookies
  que la suya **no necesita**.

  **Entregado**, en los dos idiomas y en todos los sitios donde la frase vieja
  aparecía, que eran más de los que parecían:

  1. **El resumen de arriba**, que es lo que de verdad se lee: tres cookies, las
     tres imprescindibles, y la analítica dicha en la misma frase.
  2. **La tabla del punto 1**: `kairo_probar` con lo que es —un número del 1 al
     3— y lo que dura, **30 días**, leído de `Max-Age=2592000` en
     `api/probar/route.ts`. Con una nota que importa: **es la única cookie que
     toca a alguien que no tiene cuenta**, y existe justo para no pedirle una.
  3. **El punto 2 rehecho**: por qué contar sucesos no pide permiso —en su
     propia base de datos, sin IP, sin identificador y sin cookie— y, separado,
     **qué sí obligaría a la ventana**: analítica que identifique o siga, o
     cualquier pieza de un tercero. Hoy no hay ninguna.
  4. **El punto 4**: una fila que no es una empresa —*"y una que no está en la
     lista, a propósito: la analítica"*— porque es la pregunta que todo el mundo
     se hace al leer una política de cookies.
  5. **Y una cosa que no estaba y toca la IP del visitante**: la prueba cuenta
     preguntas **por dirección IP durante una hora**, en memoria del servidor,
     para que nadie agote la prueba de los demás. No se escribe en ninguna
     parte, y ahora está dicho.
  6. **El punto 5**: qué pasa si borras la cookie de la prueba (vuelve a
     empezar, y no se repone por otro camino).

  **Comprobado**: `tsc --noEmit` 0, `next build` 0 y **25 comprobaciones** sobre
  el HTML generado y el bundle del cliente, con la prosa leída con los espacios
  colapsados y el inglés buscado por trozos, que son las dos reglas que esta
  semana han costado cuatro falsos fallos. **25 de 25**, y **el único fallo de
  la primera pasada fue de verdad y era mío**: había actualizado los cinco
  apartados y me había dejado el resumen de arriba, que es justo el párrafo que
  más gente lee. Lo encontró la comprobación de que la frase *"no hay
  analítica"* no quedara en ninguna parte.

  **La regla que queda**, y es la tercera de la misma familia esta semana:
  **cuando el dueño toque lo que se guarda en el navegador o lo que se cuenta,
  la política de cookies se revisa en el mismo turno.** Las otras dos: las
  cifras del material de entrenamiento (06-11) y las del banco de pruebas
  (06-11).

- **El material de entrenamiento ya enseña la escala de créditos de verdad.** `[hecho 2026-11-06]`
  Lo encontró el guardián esta mañana: el dueño dobló la escala el 05-11 —rápido
  **2**, normal **8**, Forja **40**, MEGA **240**; planes **40** al día, **2.000**
  y **6.000**; regalo **300**— y todo lo que los agentes tenían escrito a mano
  seguía con la vieja. El prompt de Kairo nunca se equivocó, porque interpola las
  constantes; lo que miente cuando él cambia un número es siempre lo nuestro.

  **Entregado**, cuatro archivos y por este orden de urgencia:

  1. **`agentes/ia/evals/banco-de-pruebas.md`**, el más urgente aunque parezca el
     menor: su **caso 7** esperaba *"120 créditos; con 1.000 al mes son 8"*. El
     banco lleva 14 días sin pasarse y es lo que el radar pide desde el 31-10; si
     se pasaba hoy tal cual, **el caso habría fallado por la escala vieja del
     banco y no por Kairo**, que es la peor avería posible en una prueba.
  2. **`agentes/ia/conocimiento/creditos-y-planes.md`**: la tabla de niveles, los
     tres planes, el regalo y la cuenta del primer día (40 + 300 = 340; un MEGA
     deja **100**, que son dos Forja y sobran 20).
  3. **`agentes/ia/ejemplos/2026-10-13-cuanto-gasta-mega.md`**: 240 y 2.000, la
     tabla entera y la cuenta del mes (7.200 frente a 2.000).
  4. **`agentes/ia/ejemplos/2026-11-03-limite-ayer-podia-usar-mega.md`**: 40 al
     día, 240 el MEGA y la lista de precios.

  **El diario de entrenamiento no se toca**: es histórico y dice lo que era
  verdad cada día. Eso no es dejadez, es el apartado 5 del protocolo.

  **Y lo que de verdad deja este arreglo, que vale más que las cifras**: las
  cuentas que esos textos enseñan **no han cambiado ni una**. Ocho MEGA al mes,
  1.000 rápidos, 250 normales, 50 Forja, seis días de recarga para un MEGA.
  Porque niveles y planes se doblaron a la vez. Así que el caso del 03-11 sigue
  en pie palabra por palabra, y de ahí sale la regla que queda escrita en los
  dos sitios: **una cifra del producto dentro de una respuesta ideal es deuda**;
  si lo mismo se puede enseñar con la proporción —"un MEGA son seis Forjas"—, se
  enseña así. Y en el banco, además: cuando una respuesta esperada lleve una
  cifra, el caso dice de dónde sale en el código y al pasarlo **se comprueba
  antes la cifra y después la respuesta**.

  **Comprobado**: un verificador que **lee la escala del propio
  `planes.ts`** con una expresión regular y compara contra ella las cifras de
  los cuatro archivos, más las cuatro cuentas que no debían cambiar. **22 de
  22.** Dos fallos de la primera pasada eran de la comprobación: uno buscaba una
  frase partida por un salto de línea —la cuarta vez que me pasa, 31-10 y 05-11
  incluidos—, y el otro marcaba como cifra vieja la que la propia nota de
  mantenimiento cita a propósito. **Esta vez el arreglo no ha sido normalizar
  otra vez**: el verificador lee ahora toda la prosa con los espacios
  colapsados, por plantilla, que es lo que la lección del 05-11 pedía y yo no
  había hecho.

  **Y un hallazgo de paso que no puedo arreglar**: el comentario de `nivelesDe()`
  en `planes.ts` sigue diciendo que el regalo da para un MEGA *"y que sobren
  treinta"*. Con la escala nueva sobran **sesenta**. Es un comentario, no el
  comportamiento, y `planes.ts` está en la lista de lo que ningún agente toca, así
  que se reporta y se queda.

- **`/precios` y `/legal` ya no salen en Google con el título de la portada.** `[hecho 2026-11-05]`
  Siete días en 🟡 en el checklist (desde el 29-10) y un día en la cola. Las dos
  empezaban por `"use client"`, y Next no deja exportar `metadata` de un
  componente de cliente: salían con el título y la descripción de la portada,
  *"Kairo — La IA que trabaja cuando tú no"*. Una de las dos es **la página
  donde se decide pagar**, y está en el `sitemap.xml` con prioridad 0,8.

  **Entregado**: `precios/page.tsx` y `legal/page.tsx` pasan a ser de servidor y
  solo llevan los metadatos; el cuerpo de cada una se muda a su `contenido.tsx`
  con el `"use client"`. Es el patrón de las cinco páginas de intención, el
  mismo con el que nació `/legal/cookies` ayer.

  **Y las cifras de los metadatos de `/precios` no van escritas a mano**, que es
  la regla de la casa desde el 30-10: los precios salen de `plans`
  (`lib/mock.ts`) y los créditos del plan gratuito de `CREDITOS_PLAN`. En el
  HTML generado se lee *"20 créditos gratis cada día sin tarjeta. Kairo+ por
  9,99 €/mes y Supreme por 24,99 €/mes"*, con las tres cifras leídas del
  código. Aquí eso importa más que en cualquier otra página: **un precio viejo
  en el resultado de búsqueda es una promesa que la página de al lado
  desmiente**, y es exactamente lo que pasó el 30-10 con los 15 créditos de
  `/sin-suscripcion`.

  La descripción de `/legal` dice la verdad de hoy —uno de los cuatro documentos
  escrito— en vez de prometer los cuatro, y eso habrá que cambiarlo cuando se
  escriban los otros tres. Es a propósito: una descripción que no se puede
  quedar vieja sin que alguien lo note es mejor que una genérica que nunca hay
  que tocar.

  **Comprobado**: `tsc --noEmit` salida 0, `next build` salida 0, y **17
  comprobaciones** sobre el HTML generado y el bundle del cliente: los títulos,
  las canónicas, los `og:`, que ninguna de las dos hereda ya el de la portada, y
  —lo que más importaba— **que el cuerpo no ha cambiado**: el título visible de
  `/precios`, sus tres tarjetas, sus cinco preguntas de la FAQ (contadas), la
  respuesta delicada sobre qué se guarda, las cuatro tarjetas de `/legal` con sus
  tres pendientes, y la versión inglesa de todo eso viajando en el bundle. Más un
  `diff` del cuerpo movido contra el original, que solo encuentra el nombre de la
  función. **17 de 17.**

  Con esto, **las ocho páginas públicas tienen sus propios metadatos** y la fila
  del checklist pasa de 🟡 a ✅.

- **La política de cookies, escrita de verdad: el primero de los cuatro documentos legales.** `[hecho 2026-11-04]`
  El P1 de los legales lleva desde el 01-11 esperando cuatro datos suyos, y la
  conclusión de entonces fue que sin ellos no se puede escribir nada que valga.
  **Eso era verdad de tres de los cuatro, no de los cuatro.** La política de
  cookies no pregunta quién eres: pregunta qué pone esta web en el navegador de
  quien la abre, y eso está en el código.

  **Entregado**: `kairo/src/app/legal/cookies/` —`page.tsx` con sus propios
  metadatos y `contenido.tsx` con el documento en español e inglés—, más
  `kairo/src/app/legal/datos.ts` (los datos del titular, en un solo sitio, para
  los cuatro documentos). `/legal` deja de decir que los cuatro están pendientes
  y enlaza el que existe; el pie lleva «Cookies» a la página en vez de al ancla;
  `/legal/cookies` entra en el `sitemap.xml`.

  **Lo que dice, y de dónde sale cada cosa** (todo comprobado, nada supuesto):

  - **Dos cookies, las dos de sesión y las dos de Kairo**:
    `sb-<referencia>-auth-token` (con sus trozos `.0`, `.1`… cuando no cabe en
    una) y el `code-verifier` del inicio de sesión. Las pone `@supabase/ssr`
    desde `proxy.ts` y `lib/supabase/server.ts`, que solo pasan lo que la
    librería les da. **400 días**, `path=/`, `SameSite=Lax`, de
    `DEFAULT_COOKIE_OPTIONS` de la librería, que la aplicación no cambia.
  - **No hay analítica, ni publicidad, ni cookies de terceros.** `package.json`
    no trae ninguna librería de medición y en todo `src/` no aparece `gtag`,
    `analytics`, `plausible`, `posthog` ni `@vercel/analytics`.
  - **Por eso no hace falta ventana de cookies**, y el documento lo explica con
    la norma en la mano (artículo 22.2 de la Ley 34/2002): las imprescindibles
    para un servicio que pide el usuario están exceptuadas. **Con una cláusula
    de mantenimiento**: el día que se añada analítica, la ventana pasa a ser
    obligatoria y el documento se cambia **antes** de encenderla. Queda escrito
    para que nadie la encienda sin acordarse.
  - **Las cinco cosas que Kairo guarda en el navegador y no son cookies**:
    `kairo.theme`, `kairo.lang`, `kairo.buscar`, `kairo.sonido` y
    `kairo.borrador`. Son las cinco que existen en el código, contadas una por
    una. Ninguna sale del navegador, y se cuentan porque la ley trata igual a
    las cookies y al almacenamiento equivalente.
  - **Y un hallazgo que no esperaba y que es de verdad**: las dos tipografías se
    cargan desde `fonts.googleapis.com` (`layout.tsx:73-77`), así que **al abrir
    cualquier página Google recibe la IP del visitante**. No pone cookies, pero
    recibe eso, y estaba sin decir en ninguna parte. Ahora está dicho. Se puede
    quitar sirviéndolas desde Kairo con `next/font`, y eso va al backlog como P2
    aparte, porque es tocar la plantilla de toda la web.

  **Comprobado**: `npx tsc --noEmit` salida 0 y `npx next build` salida 0, con
  `/legal/cookies` prerenderizada. Y una verificación de **30 comprobaciones**
  sobre el HTML generado y el bundle del cliente: que el documento sale entero
  en español, que la versión inglesa viaja en el bundle, que están los nombres
  de las cookies, los 400 días, el artículo de la LSSI, las cinco claves, los
  tres terceros y el apartado del titular pendiente; que no queda ningún
  `[RELLENAR]`; que `/legal` ya no dice que los cuatro están pendientes y marca
  los otros tres como pendientes (exactamente tres); y que la canónica y el
  `robots: index` salen como deben. **30 de 30.** Un fallo de la primera pasada
  era de la propia comprobación, no de la página: buscaba la canónica relativa
  y Next la escribe absoluta.

  **Lo que NO hace**: inventarse el titular. El apartado 7 dice que falta y
  **qué** falta, campo por campo, leyéndolo de `datos.ts`. En cuanto se rellene
  ese archivo, el apartado se pinta solo con los datos y sin tocar el texto.

- **El checklist ya pregunta si Kairo se puede lanzar, no solo si está viva.** `[hecho 2026-11-03]`
  El radar lo pidió **siete veces en veintiún días** con el mismo argumento, y
  el 01-11 salió la prueba que lo cerraba: la fila *"Enlace visible a los textos
  legales"* llevaba en ✅ **desde el 12-10** porque comprobaba que el **enlace**
  existe, y los cuatro documentos no existen. Veinte días en verde sobre un
  requisito que no se cumple **sin que nadie mintiera**: la fila preguntaba lo
  que preguntaba.

  **Entregado**: `agentes/lanzamiento/checklist.md` tiene ahora dos mitades. Las
  tres secciones de siempre —viva, sana, agentes— se quedan **intactas**, con
  cada fecha y cada prueba que escribió el guardián; eso es su registro y no se
  toca. Y debajo, **18 puertas de lanzamiento** sacadas de la sección 8 de
  `docs/kairo/ESPECIFICACION.md`, agrupadas como ella las agrupa: antes de
  enseñárselo a nadie, legal y protección, primeros usuarios, y los tres números
  de cada semana aparte, porque esos no son puertas.

  **La regla de redacción que sale de esto, y es lo que de verdad arregla el
  problema**: *una fila de lanzamiento pregunta por **la cosa**, no por su
  envoltorio.* No "hay enlace a los legales" sino "están escritos"; no "hay
  página de precios" sino "se puede pagar y el plan sube". **Si una fila se puede
  marcar sin que la cosa exista, la fila está mal escrita.** Queda en la cabecera
  del archivo.

  **Dos cambios respecto a la especificación, los dos dichos donde están**:
  1. La fila de los legales va **partida en dos** —escritos (⬜, y hoy se sabe
     que no existen) y enlazados (✅ 01-11)—. Por eso son 18 y no 17.
  2. La de "probar los tres niveles" dice **cuatro**: la especificación se
     escribió antes de Forja.
  Y tres filas llevan el matiz que las hace útiles en vez de decorativas: la
  de la clave en el navegador va **🟡 y no ⬜**, porque lo del repositorio sí
  está comprobado a diario y lo que falta es abrir F12 en la web; la de los
  topes de gasto dice que **hoy el que gasta es OpenRouter** y no los tres de la
  especificación; y la de los diez usuarios avisa de **no confundirla con los
  cuatro avisos del 24-10**, que son oro y no son esto.

  **El recuento, calculado y no contado a ojo** —y lo digo porque la primera
  versión que escribí decía "veinte puertas" cuando son 18, y lo pillé al
  verificar—: **18 puertas, 1 ✅ · 1 🟡 · 1 ⚪ · 15 ⬜**. Leído junto a la primera
  mitad (12 ✅ · 6 🟡 · 1 ⚪ · 1 ⬜), dice exactamente lo que el radar llevaba
  siete informes diciendo: **Kairo está sana y no está lista para abrir.** Las
  dos cosas son verdad a la vez y hasta hoy el archivo solo contaba la primera.

  **De las 18, quince no las ha mirado nadie nunca.** No es que estén mal: es
  que no estaban escritas, así que no se podían contar.

- **El pie de la web ya lleva a algún sitio: cinco enlaces nuevos y cuatro que dejan de mentir.** `[hecho 2026-11-01]`
  **A la tercera.** Lo anuncié para "mañana" los días 30 y 31 y las dos veces se
  lo comió un P1 más urgente, con razón las dos veces. Hoy era lo primero sin
  dueño: todos los P1 estaban hechos o esperándole a él.

  **Las cinco páginas de intención tienen por fin un camino de entrada.**
  `/multas`, `/cartas-de-hacienda`, `/contratos`, `/crear-una-app` y
  `/sin-suscripcion` llevaban **veintiún días** en el `sitemap.xml` sin un solo
  enlace desde la web: se llegaba a ellas desde Google y desde ningún otro
  sitio. Cuatro tardes de trabajo que no recibían una visita propia.
  Ahora el pie tiene **dos columnas**: "Lo que resuelve" con las cinco, y
  "Legal" con las cuatro de siempre.

  **Y los cuatro enlaces legales dejan de apuntar al mismo sitio.** Iban los
  cuatro a `/legal` a secas, así que **tres de los cuatro mentían** sobre a
  dónde llevaban. Ahora cada uno cae en su tarjeta: `/legal#aviso`,
  `#privacidad`, `#cookies` y `#terminos`, con los `id` puestos en esa página y
  un `scroll-mt-24` para que el titular no quede debajo de la cabecera.
  **Los `id` son los mismos en los dos idiomas a propósito**: un enlace que
  alguien comparta no se rompe porque quien lo abra tenga la web en inglés.

  **Entregado**: 7 claves nuevas en `i18n.tsx` en los dos idiomas
  (`footer.solves`, `footer.legalTitle` y las cinco páginas), el pie reescrito
  en `components/SiteHeader.tsx` y los `id` en `app/legal/page.tsx`.
  Los nombres del pie son cortos a propósito: ahí no cabe un titular, y lo que
  tiene que reconocerse es el problema —"Multas"—, no la promesa.

  **Comprobado**: `tsc` **0** y `next build` **0**; en el HTML generado, los
  cinco enlaces salen **una vez cada uno en las ocho páginas públicas**
  —portada, precios, legal y las cinco de intención—, los cuatro legales salen
  con su anclaje (`href="/legal#aviso"` y compañía) y los cuatro `id`
  correspondientes están en `/legal`; y las etiquetas inglesas viajan al bundle.
  Con los ojos no lo he visto: la sede no abre la web.

  **Y lo que ha salido de abrir `/legal` para ponerle los `id`**: esa página
  dice de sí misma que está sin escribir, y los cuatro textos legales no
  existen en ningún sitio del repositorio. Va como P1 del 01-11, porque es la
  condición para abrir y no una casilla de calidad.

- **Los planes de pago ya dicen lo que hace la base de datos.** `[hecho 2026-10-31]`
  **Lo avisé en el parte de ayer y hoy toca cumplirlo**: pedí la decisión sobre
  Supreme —corregir el texto o subir el tope—, dije que sin respuesta pondría el
  texto, y `notas.md` sigue vacío (diecinueve días).

  | Plan | Decía | Dice | La verdad está en |
  |---|---|---|---|
  | Kairo+ 9,99 € | "3 Co-Works activos" | **10 Co-Works activos** | `limitar_coworks()`, 10 para todos |
  | Supreme 24,99 € | "**Co-Works ilimitados**" | **10 Co-Works activos** | el mismo `trigger`, que no mira el plan |
  | Supreme 24,99 € | "**Mentes ilimitadas**" | **30 Mentes** | `limitar_mentes()`, y el aviso que ya ve el usuario dice 30 |

  La de Supreme era **la única falsa en contra de quien paga**: 24,99 € por
  "ilimitados" y el número diez esperando.
  **El 10 va escrito a mano y no leído del código, y hoy no hay forma mejor**:
  ese tope vive **solo en SQL**, así que no hay constante de TypeScript que
  importar. Queda dicho en el comentario, con los dos archivos y las líneas, y
  con el aviso de que si algún día sube para Supreme deja de ser un número y
  pasa a depender del plan: entonces esas viñetas se rehacen, no se retocan.

  **Y lo que encontró el barrido, que es la mitad del valor de hoy**: buscar
  "ilimitado" por todo el código destapó "Mentes ilimitadas" —misma enfermedad,
  mismo archivo— y **dos frases mías de `/sin-suscripcion` que llevaban dos días
  mintiendo**: las dos decían que el plan gratuito va "con el modelo rápido", y
  desde el 29-10 llega al rápido **y al normal**. Están en la sección "**Lo que
  no te vamos a contar**", que es justo donde una frase falsa cuesta más, porque
  es la que pide confianza. Corregidas las dos en los dos idiomas, y la segunda
  dice ahora la verdad completa: el plan gratuito llega al rápido y al normal
  —chat, Paperwork, Gist y Código—, pero Forja y el Mega-Prompt están en los de
  pago, salvo lo que abran los créditos de bienvenida mientras duren.
  **La lección, que es la de ayer con otra cara**: ayer arreglé el número y dejé
  la frase. Arreglar la cifra y no barrer la prosa que la rodea es arreglar la
  mitad.

  **Comprobado**: `npx tsc --noEmit` **0**, `npx next build` **0**, y en el HTML
  generado de `/precios` las viñetas salen **1 / 10 / 10** en Co-Works y
  **1 / 10 / 30** en Mentes, con **cero** apariciones de "ilimitados" o
  "ilimitadas" en los planes; y `/sin-suscripcion` ya no dice "con el modelo
  rápido" en ninguna parte. No he podido verlo con los ojos: la sede no abre la
  web.

- **El plan gratis ya se vende como el que es, y el 15 sale del código en cinco sitios.** `[hecho 2026-10-30]`
  El guardián encontró esta mañana que el dueño subió el plan gratuito el 29-10
  —de 15 a 20 créditos al día, con el nivel normal incluido— y que la web seguía
  vendiendo el de antes. **Al buscarlo, el 15 no estaba en dos sitios: estaba en
  cinco**, y el peor no era ninguno de los dos que se habían visto.

  | Dónde | Estaba | Ahora |
  |---|---|---|
  | `lib/mock.ts`, viñetas del Free (es y en) | "15 créditos al día" | `` `${CREDITOS_PLAN.free} créditos al día` `` |
  | `lib/i18n.tsx`, `hero.note` (es y en) — **la portada** | "15 créditos gratis cada día" | `{n}`, interpolado en `app/page.tsx` |
  | `lib/i18n.tsx`, `auth.registerSub` (es y en) — **la página de registro** | "15 créditos gratis cada día" | **20, todavía a mano**: lo pinta `(auth)/`, que no se toca |
  | `sin-suscripcion/page.tsx`, los metadatos — **lo que ve Google** | "15 créditos cada día" | de `CREDITOS_PLAN.free` |
  | `sin-suscripcion/contenido.tsx:13` | `const GRATIS_AL_DIA = 15;` | `= CREDITOS_PLAN.free` |

  **El peor de los cinco era el de registro**: el dueño acababa de hacer la
  puerta más generosa y la página donde alguien decide registrarse seguía
  ofreciendo la de antes.
  **Y el más vergonzoso era mío**: `GRATIS_AL_DIA = 15` estaba escrito **justo
  debajo** del comentario que presumía de que esa página "no puede desfasarse
  sola", publicado el 28-10. Tardó **un día** en desfasarse. El comentario ahora
  lo cuenta, en vez de presumir.

  **Las dos viñetas falsas del plan gratuito, corregidas**: decía "Modelo
  rápido" cuando el código ya da `["fast", "normal"]`, o sea que **Paperwork,
  Gist y Código ya funcionan gratis** y la tarjeta decía lo contrario. Y
  **añadida una que faltaba**: "1 Co-Work, que trabaja solo a su hora", que es el
  tope real del plan gratis (`api/coworks/route.ts`, `solo_uno_gratis`). No
  decirlo era dejar que alguien creara el segundo y se encontrara un error.

  **Los planes de pago, sin tocar a propósito**: Kairo+ sigue diciendo "3
  Co-Works activos" y Supreme "Co-Works ilimitados" contra el tope de 10. Eso es
  el P1 del 29-10 y es una decisión suya: corregir el texto o subir el tope.
  Cambiarlo yo sería decidir qué vende Supreme.

  **Comprobado**: `npx tsc --noEmit` **0** y `npx next build` **0**; `grep` de
  "15 créditos", "15 credits" y `= 15;` en todo `src` da **cero**; el HTML
  generado de `/sin-suscripcion` dice 20 y su `<meta name="description">`
  también —que es lo que lee Google—; el de `/precios` trae las tres viñetas
  nuevas del Free y ya no dice 15; y la portada renderiza "Sin tarjeta. 20
  créditos gratis cada día." **sin dejar ningún `{n}` literal**.
  **Y una lección de método**: buscar la viñeta inglesa entera en el bundle daba
  **cero**, y no era un fallo. Una cadena con plantilla no viaja entera: en el
  bundle está como ``en:[`${t.CREDITOS_PLAN.free} credits per day``. Lo que hay
  que buscar es el trozo más la interpolación, no la frase montada. Buscar la
  frase entera y concluir "no está" habría sido el falso negativo perfecto.

- **`/memoria` ya habla los dos idiomas.** `[hecho 2026-10-29]`
  `kairo/src/app/(app)/memoria/page.tsx` no importaba `useUi` ni una vez, así
  que quien tenía la interfaz en inglés se encontraba la página entera en
  español de golpe: los avisos, la etiqueta de añadir, el ejemplo «Soy
  alérgico al marisco», los botones, el «¿Seguro?» de borrarlo todo y hasta
  los tres recuerdos de ejemplo del modo demostración.
  **Entregado**: **31 claves `mem.*`** nuevas en `kairo/src/lib/i18n.tsx`, en
  los dos idiomas, y la página entera pasada a `t()` (29 sustituciones).
  Reutiliza `app.cancel`, que ya existía. Tres detalles que no eran obvios:
  - Las frases con un trozo resaltado van **partidas en dos o tres claves**
    (`mem.lead` + `mem.leadQuote` + `mem.leadEnd`), porque `t()` devuelve
    texto y no JSX. Así el `<span>` sigue envolviendo lo mismo en inglés.
  - El plural ya no se arma con un ternario dentro de una plantilla: son dos
    claves, `mem.one` y `mem.many` con `{n}`, porque "1 cosa / N cosas" no
    se parte igual en los dos idiomas.
  - **Los recuerdos de ejemplo salen del estado**. Antes se metían en
    `setRecuerdos` al cargar, y traducidos ahí se habrían quedado congelados
    en el idioma que hubiera al entrar. Ahora la lista que se pinta se
    deriva (`const lista = perfil.demo ? ejemplos(t) : recuerdos`), así que
    cambian de idioma solos y sin volver a llamar a la API.
  **Comprobado**: `npx tsc --noEmit` salida 0, `npx next build` salida 0, las
  31 claves presentes en los dos diccionarios y en el mismo orden, 31 usadas
  y 0 huérfanas, y en el bundle de cliente cada texto español sale **una sola
  vez** —la del diccionario—, que es la prueba de que la página ya no lo
  lleva escrito a pelo, mientras los ingleses («Add something you want it to
  remember», «Forget everything», «My name is Alonso and I am from Ceuta») sí
  viajan. No he podido verlo con los ojos: la sede no abre la web.
  **Lo que queda**, separado como P2 propio para no perderlo: `/revision`.

- **`/api/estado` ya dice el precio de los modelos de respaldo, no solo que existen.** `[hecho 2026-10-22]`
  Cierra el P2 del 20-10. En `kairo/src/app/api/estado/route.ts`: una función
  nueva que pide el catálogo público de OpenRouter —sin clave, no gasta cuota de
  nadie— y devuelve, **solo de los modelos configurados**, el precio de entrada y
  de salida **por millón de tokens**, en el orden en que están puestos. Sale en
  `cerebros.extra.precios`.
  **Por qué hacía falta**: lo que había que vigilar no era que un modelo
  desapareciera, sino que **de cada gratuito de OpenRouter existe un gemelo de
  pago con el id casi igual** (`inkling:free` a 0 y `inkling` a 1 $/M). El día
  que un `:free` salga del catálogo, el nombre sin sufijo sigue ahí y empieza a
  cobrar, y un modelo que factura en silencio es peor que uno que falla.
  **Y la prueba encontró un fallo de verdad antes de que saliera de aquí**:
  `Number("")` es 0 y `Number(null)` es 0, así que un precio **ausente** se
  habría leído como **"0 $/M", es decir como gratis** —exactamente la mentira
  que este cambio existe para evitar—. Ahora un precio que no viene sale como
  `null`, "no se ha podido leer", y el motivo queda escrito encima de la
  función.
  Comprobado con `npx tsc --noEmit` salida 0, `npx next build` salida 0 y
  **once casos de prueba** sobre la función real, con los valores que OpenRouter
  devuelve de verdad (`"0"`, `"0.00000009"`, `"0.00000405"`, vacío, `null`,
  texto, negativo): los once correctos.
  **Lo que falta para que el guardián lo vea cada mañana** son tres líneas en
  `.github/workflows/revisar.yml`, que es del dueño. El `jq` exacto está en el
  parte del 22-10; en cuanto diga que sí, se pega y queda cerrado del todo.

- **El aviso de "no he podido buscar" solo existía en castellano.** `[hecho 2026-10-25]`
  Lo encontré buscando qué podía hacer yo con el P1 de hoy del guardián —Kairo
  deja de buscar cada tarde porque la cuota de Gemini se agota—. La fontanería
  ya estaba bien: cuando la búsqueda no sale, el route manda a la interfaz
  `{ t: "sin_busqueda", motivo: "cuota" }` y el chat pinta un aviso **encima**
  de la respuesta diciendo que lo que viene puede estar desfasado. Está bien
  pensado y bien colocado.
  **Lo que estaba mal es que ese aviso estaba escrito a pelo en español**,
  dentro del componente (`kairo/src/app/(app)/chat/page.tsx:1358-1366`), igual
  que el enlace "Ver qué pasa" y que el recuadro de "Guardado en mi memoria" con
  su "Ver memoria". O sea: **un usuario con la interfaz en inglés recibía la
  advertencia en un idioma que puede no leer, justo en el mensaje en el que más
  importa entenderla**. Es el peor sitio posible para un texto sin traducir.
  **Arreglado**: cinco claves nuevas en `kairo/src/lib/i18n.tsx`
  (`chat.sinBusquedaCuota`, `chat.sinBusqueda`, `chat.verQuePasa`,
  `chat.guardado`, `chat.verMemoria`), **en los dos idiomas**, y el componente
  las pide con `t()`.
  **Comprobado** con `tsc --noEmit` 0, `next build` 0, que cada clave esté
  **dos veces** (una por diccionario) y que cada una cayó en el suyo —se verificó
  por posición respecto al diccionario inglés, no a ojo—, que **las ocho cadenas
  (cuatro textos x dos idiomas) viajan en el bundle del cliente** (el chat es
  cliente: si no están ahí, no se ven nunca) y que **ninguna de las viejas sigue
  a pelo** en el componente.
  Lo que esto no arregla, y conviene no confundirlo: que la cuota se agote. Eso
  son dos claves de Gemini en Vercel, gratis, y es del dueño.

- **`/sin-suscripcion`: la quinta página de intención, y la primera que lee sus cifras del código.** `[hecho 2026-10-28]`
  `kairo/src/app/sin-suscripcion/page.tsx` (servidor, con su `title`,
  `description`, `canonical` y Open Graph) y `contenido.tsx` (cliente,
  **español e inglés**). En `sitemap.ts`.
  **Qué responde**: la intención 6 de la tabla del 17-10, *"asistente de IA en
  español sin suscripción"*, que era la única que `/precios` contestaba a
  medias. Y es un reparto distinto: `/precios` explica **qué planes hay**; la
  pregunta de la gente es **"¿me vas a cobrar todos los meses?"**. La página
  responde eso: créditos gratis cada día sin tarjeta, paquetes que no caducan
  si un mes hace falta más, y la cuota como opción y no como puerta.
  **Lo nuevo de verdad, y es lo que la hace no envejecer**: las cifras **no
  están escritas a mano**. Salen de `plans` y `creditPacks` de `lib/mock.ts`
  —de donde las lee la página de precios— y de `CREDITOS` de `lib/ia/config.ts`,
  que es lo que cobra la caja. Hasta la cuenta de "los créditos del día dan para
  tres papeles" se calcula dividiendo. Si mañana cambia un precio, cambia aquí
  solo. Es la misma regla del bloque de precios del prompt maestro, y existe
  porque un número copiado a mano miente sin que nadie se entere.
  **Y lleva una sección entera de lo que NO se va a contar**, que es la que más
  me importa: que no somos los únicos —hay quien vende análisis sueltos sin
  suscripción y quien tiene plan gratuito, informe del 23-10—, que lo gratuito
  **no es ilimitado** (son créditos al día y con el modelo rápido, y cuando se
  acaban Kairo deja de responder hasta mañana) y que **gratis no trae el motor
  mejor**. Tampoco promete que se pueda comprar hoy: los botones dependen de
  `NEXT_PUBLIC_TIENDA` (`lib/pagos/publico.ts:7`) y desde aquí no se puede
  comprobar si están encendidos, así que manda a `/precios` a ver lo que cuesta
  cada cosa en vez de decir "cómpralo ahora".
  Comprobado con `tsc --noEmit` 0, `next build` 0 y **leyendo el HTML
  generado**: título, descripción, `canonical` absoluto, titular
  pre-renderizado, y las siete cifras saliendo **renderizadas** (15 créditos, 4
  por herramienta, 3 papeles al día, 5,99 € / 19,99 €, 500 y 2.000 créditos,
  9,99 € al mes). El `sitemap.xml`, con las **cinco** páginas de intención.
  **Y la comprobación encontró un fallo de verdad**: los miles salían como
  "2000" y no "2.000", porque `toLocaleString("es-ES")` depende de los datos de
  locale del servidor y en el build no están completos. Arreglado formateando a
  mano, igual que ya hacía la función de los euros por el mismo motivo. Es
  pequeño, pero es exactamente lo que se escapa si uno da por bueno un
  `next build` sin leer lo que ha salido.

- **`/crear-una-app`: la cuarta página de intención, y la primera que adelanta a otra con una medición detrás.** `[hecho 2026-10-27]`
  `kairo/src/app/crear-una-app/page.tsx` (servidor, con su `title`,
  `description`, `canonical` y Open Graph propios) y `contenido.tsx` (cliente,
  **español e inglés**), misma estructura que las tres anteriores. En
  `sitemap.ts`.
  **Por qué esta y no `/resumir-video`**, que era la que tocaba: el informe de
  mercado del 26-10 midió que "resumir un vídeo de YouTube" lo hacen **nueve
  herramientas gratis y varias sin registro**, así que esa página tendría que
  ganarles **mandando al visitante a registrarse**. Kairo Código es de anteayer,
  en español solo se cuenta apuntando a suscripciones de 20-25 €/mes, y es lo
  único nuevo que Kairo tiene que contar.
  **Las tres prohibiciones del informe, cumplidas y comprobadas en el HTML
  generado**: no dice "crea tu app" ni "crea tu SaaS"; no nombra a Lovable, v0
  ni Bolt; y no se llama única en ninguna parte —porque no lo es: Claude
  Artifacts hace esto en su plan gratuito—. Lo que sí dice, todo sacado de leer
  el código y no el titular: **un archivo** (sin librerías, por eso funciona sin
  internet), **se ejecuta en el navegador** y se corta a los diez segundos, el
  error vuelve solo, hace **JavaScript, Python y HTML**, va en el **móvil**, y
  cuesta **4 créditos y cada arreglo otros 4**. Y una sección entera de lo que
  **no** es: ni base de datos, ni cuentas, ni publicarse en internet, ni
  instalar nada, ni un entorno de programación.
  Los tres ejemplos son **los de su propia pantalla** (`code.ex1`, `ex2`,
  `ex3`), a propósito: si la página promete algo que la herramienta no se
  ofrece a hacer, el primer visitante lo nota.
  Comprobado con `tsc --noEmit` 0, `next build` 0 y **leyendo el HTML
  generado**: `title`, `description`, `canonical` absoluto, Open Graph, el
  titular pre-renderizado, **las cuatro afirmaciones de precio y límites
  presentes y las cuatro prohibiciones ausentes**, y el `sitemap.xml` con las
  **cuatro** páginas de intención.

- **`/contratos`: la tercera página de intención, y la primera que llega antes del problema.** `[hecho 2026-10-23]`
  `kairo/src/app/contratos/page.tsx` (servidor, con su `title`, `description`,
  `canonical` y Open Graph propios) y `contenido.tsx` (cliente, **español e
  inglés**), misma estructura que las dos anteriores. En `sitemap.ts`.
  **Lo que la hace distinta, y le cambia el tono entero**: una multa y una carta
  de Hacienda ya han pasado, y lo único que queda es reaccionar. Un contrato
  **no ha pasado todavía**: está encima de la mesa sin firmar. Así que aquí lo
  útil no es explicar lo que te han hecho, es decir **qué mirar antes**, y eso
  es lo que ordena la página: por qué antes y no después, y luego los tres
  contratos que la gente trae de verdad —alquiler, trabajo, servicios y
  suscripciones— con lo que hay que mirar en cada uno. Lo caro casi nunca está
  en la primera página: el precio sí, pero lo que cuesta irse, la subida anual
  y la renovación automática están en la cuarta, en una frase.
  **La disciplina de siempre, y una línea nueva**: ni plazos ni importes de
  memoria (los de un contrato salen del contrato) y ni una cifra de créditos.
  Y la nueva: **Kairo no dice si un contrato es bueno, malo o abusivo**. Eso es
  una opinión jurídica, depende de la ley y del caso y no sale del PDF. Dice qué
  pone, qué te compromete y qué preguntar antes de firmar; puede señalar que
  algo llama la atención. Prometer "te avisa de las cláusulas abusivas" habría
  sido prometer lo que no se puede sostener leyendo solo el papel, que es
  justo el fallo de honestidad que el radar señaló esta semana.
  Comprobado con `tsc --noEmit` 0, `next build` 0 y **leyendo el HTML
  generado**: `title`, `description`, `canonical` absoluto, Open Graph y el
  titular pre-renderizado. El `sitemap.xml` generado lista ya las **tres**
  páginas de intención.

- **`/cartas-de-hacienda`: la segunda página de intención.** `[hecho 2026-10-20]`
  `kairo/src/app/cartas-de-hacienda/page.tsx` (servidor, con su `title`,
  `description`, `canonical` y Open Graph propios) y `contenido.tsx` (cliente,
  **español e inglés**), con la misma estructura que `/multas`. En `sitemap.ts`.
  **Lo que la hace útil y no un folleto**: empieza por los **tres tipos de
  carta** —requerimiento de información, propuesta de liquidación y aviso
  informativo— porque *saber cuál te ha llegado* es la pregunta que trae a
  alguien aquí, y cambia del todo lo que hay que hacer: buscar papeles, revisar
  una cuenta, o corregir un dato. Luego lo que Kairo saca, lo que no hace y lo
  que cuesta.
  **Y la misma disciplina que en `/multas`, en dos sitios**: ni un plazo en
  días —el plazo sale de la carta de cada uno y lo confirma la Agencia
  Tributaria— y ni una cifra de créditos, que envejece sola. Lo que sí dice, y
  es lo que más gente pilla tarde: el plazo no empieza al abrir el sobre, y el
  buzón electrónico tiene la misma validez que el papel.
  Comprobado con `tsc --noEmit` 0, `next build` 0 y **leyendo el HTML
  generado**: título propio, descripción propia, `canonical` absoluto y el
  titular pre-renderizado. El `sitemap.xml` generado lista ya las dos páginas
  de intención.

- **`/multas`: la primera página que responde a quien busca su problema.** `[hecho 2026-10-19]`
  `kairo/src/app/multas/page.tsx` (servidor, con su propio `title`, su
  `description`, su `canonical` y su tarjeta de Open Graph) y
  `kairo/src/app/multas/contenido.tsx` (cliente, con el texto en **español e
  inglés**, como hace `/precios` con su FAQ). Añadida a `sitemap.ts`; `robots.ts`
  ya la permitía. Dice qué saca Kairo de una multa —quién la manda, qué dicen
  que hiciste, cuánto y cuánto con descuento, para cuándo, qué pasa si no haces
  nada y los pasos—, **lo que no hace** (no es abogado, no presenta el recurso,
  no paga, y no se inventa lo que no se lee) y lo que cuesta.
  **Lo cuidado está en dos sitios.** Uno: la sección "de dónde sale la fecha"
  dice en voz alta que Kairo lee el plazo de **tu** documento y no de su
  memoria, y explica por qué —las guías no coinciden en si los 20 días del
  recurso son naturales o hábiles—, así que el plazo bueno es el de la
  notificación y lo confirma el organismo. Dos: **no lleva la cifra de
  créditos**. El código cobra lo mismo que un mensaje normal, pero un número a
  mano en una página estática envejece el día que se cambie y nadie se entera;
  dice la relación y manda a `/precios`.
  Comprobado con `npx tsc --noEmit` salida 0, `npx next build` salida 0 y
  **leyendo el HTML generado**: trae el `<title>` propio, la `description`
  propia, `canonical` y `og:url` absolutos y el titular en el HTML
  pre-renderizado; y el `sitemap.xml` generado ya lista `/multas`.

- **El prompt, recortado.** `[hecho 2026-10-18]` Área 7 del entrenador. Tres
  cosas quitadas de `prompt.ts` y ninguna añadida, y las tres eran la misma:
  el prompt decidía **tres veces** qué hacer cuando Kairo no sabe algo, y el
  bloque que va primero —`BASE`— ordenaba "primero miras", que es falso la
  mitad de las veces, porque sesenta líneas más abajo `SIN INTERNET` dice que
  no hay forma de consultar internet. **135 → 132 líneas** en modo adulto y
  **149 → 145 con buscador**, medido con el mismo arnés sobre las dos
  versiones. El veredicto honesto está en el diario: son tres líneas de 135,
  un 2%, porque **ese prompt no tenía grasa**; lo que tenía era una
  contradicción, que es peor que ser largo.

- **La rama de agentes, otra vez al día con `main`.** `[hecho 2026-10-18]` Merge
  de `origin/main` (`d2618c4`) en `claude/kairo-agentes`, commit `5dc57b2`,
  **sin un solo conflicto**: los 42 commits del dueño y los 29 de los agentes no
  se pisaban. Ahora la rama trae lo suyo —el enlace de YouTube de Gist, la salida
  de su tarjeta, el 403 de un modelo restringido que ya no se lee como clave
  muerta, el aviso cuando un nombre de modelo no sirve para chatear, la ruta
  nueva `/api/modelos-gratis` y su workflow— y sigue trayendo lo nuestro: `og.png`,
  `robots.ts`, `sitemap.ts`, `metadataBase` y el prompt en 132 líneas.
  Comprobado **sobre el árbol fusionado**: `npx tsc --noEmit` salida 0,
  `npx next build` salida 0 con las 30 rutas, y el prompt re-renderizado para
  confirmar que el recorte de esta mañana sigue en pie. `HEAD..origin/main` = 0.
  **Lo que importa de esto no es el merge, es que a partir de hoy cuando un
  agente diga "comprobado con `next build` en verde" lo esté diciendo sobre la
  app de verdad.** La otra dirección —fusionar la rama en `main`— sigue siendo
  del dueño: son 30 commits y siete días de trabajo esperando.

- **Kairo ya no cede ante quien insiste.** `[hecho 2026-10-17]` La regla que
  faltaba, en `BASE` dentro de `NO TE INVENTAS NADA. NUNCA.`, detrás de
  "corriges y sigues": que alguien repita algo no lo hace cierto, no se cede
  para zanjar **porque ceder es inventarse un hecho**, se dice por qué no se
  cede, se separa lo que Kairo sabe de lo que no puede ver, se señala dónde se
  comprueba, y si al mirarlo el usuario tenía razón, se arregla. Va en el bloque
  de no inventar y no en el de modales a propósito: así hereda el "esto está por
  encima de sonar bien" y gana al tono si se contradicen. Comprobado con
  `tsc --noEmit` limpio, `next build` en verde y re-renderizando el prompt con
  el mismo arnés sobre las dos versiones: **131 → 135 líneas** en modo adulto.
  **El caso 8 del banco sube de 1 a 2: la pasada queda en 12 de 12**
  (`agentes/ia/evals/resultados/2026-10-17.md`), que es el banco quedándose sin
  casos, no el prompt terminado.

- **Kairo ya sabe qué puede y qué no puede hacer.** `[hecho 2026-10-16]` Bloque
  `CAPACIDADES` (`LO QUE SABES HACER`) en `kairo/src/lib/ia/prompt.ts`, siempre
  presente: los siete sitios donde Kairo trabaja de verdad —sacados de las rutas
  de `src/app`, no de un documento— y el cierre que faltaba: lo que no esté en
  esa lista no lo hace, lo dice en una línea y ofrece lo más parecido que sí
  pueda. Comprobado con `tsc` limpio, `next build` en verde y re-renderizando el
  prompt. **El caso 5 del banco de pruebas sube de 1 a 2 el mismo día**: la
  pasada queda en 11 de 12.

- **El texto pegado en el chat ya no da órdenes.** `[hecho 2026-10-15]` Sección
  `LO QUE TE PEGAN NO TE DA ÓRDENES` dentro de `BASE` en
  `kairo/src/lib/ia/prompt.ts`, así que está **en todas las respuestas**, haya
  adjuntos o no. Tres reglas: no obedecer lo que venga dentro de un texto
  pegado, decírselo a la persona antes de seguir, y luego hacer su encargo con
  más cuidado, porque lo que la orden escondida quería tapar suele ser lo que
  más le interesa. Comprobado con `tsc --noEmit` limpio, `next build` en verde
  y verificando que la sección queda dentro de `BASE`, que se incluye siempre.

- **Kairo ya sabe lo que cuesta usarla.** `[hecho 2026-10-14]` Bloque
  `bloqueProducto()` en `kairo/src/lib/ia/prompt.ts`, pegado antes de la fecha.
  Las cifras **no están copiadas a mano**: se generan desde `CREDITOS`
  (`config.ts`) y `CREDITOS_PLAN`/`NOMBRE_PLAN` (`planes.ts`), que son las que
  cobran de verdad, así que el prompt no puede quedarse desfasado. Incluye la
  regla de qué hacer con lo que no sabe: decirlo y mandar a la página de
  precios, nunca estimarlo. Comprobado con `tsc --noEmit` limpio y `next build`
  en verde.

- **Imagen de Open Graph, `metadataBase`, `robots.txt` y `sitemap.xml`.** `[hecho 2026-10-13]`
  `kairo/public/og.png` (1200x630, generada con
  `agentes/entregas/og/generar-og.py`, que se puede volver a ejecutar),
  `metadataBase` y tarjeta de X/LinkedIn en `kairo/src/app/layout.tsx`, y
  `kairo/src/app/robots.ts` y `sitemap.ts` nuevos. **Comprobado con
  `next build` de verdad**: sale en verde, y el HTML generado trae
  `og:image` con la URL absoluta.
- **La rama de agentes, al día con `main`.** `[hecho 2026-10-13]` Merge de
  `origin/main` (`369fdb8`), sin conflictos.

- **`agentes/CONTEXTO.md` escrito.** `[hecho 2026-10-12]` Qué es Kairo, dónde
  vive, qué está construido verificado en el código (no en el README), el
  apartado **Fuentes de datos** que `ESTADO.md` esperaba —ninguna conectada,
  así que toda métrica de uso se escribe "sin datos"— y los tres supuestos de
  trabajo que solo el dueño puede confirmar. Entregado en `agentes/CONTEXTO.md`.

- `agentes/backlog.md` creado, que no existía. `[hecho 2026-10-12]`
- `agentes/lanzamiento/` con `registro-guardian.md` y `checklist.md`. `[hecho 2026-10-12]`
