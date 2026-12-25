# Estado de Kairo

> Panel vivo. Lo actualiza `kairo-radar` cada 3 días. El histórico completo
> está en `informes/`.

**Última revisión**: 2026-12-25 ([informe](informes/2026-12-25-estado.md)),
la vigesimotercera
**Semáforo general**: 🔴 **y es el rojo MÁS ESTRECHO de las veintitrés revisiones, porque por primera vez no hay nada mal hecho que señalar. Kairo ha pasado de crecer sin que nadie la vigile a VIGILARSE A SÍ MISMA: 52 commits suyos en tres días —su récord, y repartidos en los cuatro días, no en una noche— con dos auditorías de seguridad, PRUEBAS AUTOMÁTICAS EN CADA PUSH (pruebas.yml: tipos, seguridad y aislamiento entre cuentas contra un PostgreSQL de pruebas, 34 ejecuciones y CERO fallos), el aislamiento entre cuentas en la base de datos (migración 0037) y el JavaScript de la pantalla de chat de 1,2 MB a 0,55 MB. Y lo mejor de todo: la auditoría que escribió el 23-12 atacó producción sin sesión y ENCONTRÓ 14 AGUJEROS EN SU PROPIO PRODUCTO —paperwork, estudio, progreso, repaso, telegram y suscripción contestaban 200 sin sesión— y los cerró ESA MISMA NOCHE con af1e2c2; los runs 2 y 3 de la auditoría pasan. Se movió además una puerta de lanzamiento, la primera desde el 16-12: los topes de gasto, de ⬜ a 🟡. Y al mismo tiempo, lo que bloquea el lanzamiento se reduce a dos cosas y ninguna es técnica: TRECE DÍAS SIN AVISOS DE PLAZOS —304,8 h sin que suene el reloj, con la guarda en la línea 145 por encima de avisarDePlazos en la 172— y una FUSIÓN de 55 días con 270 commits, 2 archivos y 9 choques. Siete páginas de intención escritas y cero publicadas; 72 días sin robots.txt; 51 días con tres documentos legales escritos y ninguno publicado. Dicho en una frase: el producto ya se sabe cuidar solo; lo que no sabe es salir**
Lo de antes: 🔴 **y por primera vez en veintidós revisiones se pararon LOS DOS LADOS a la vez: él 58,3 h sin un commit en ninguna de las ocho ramas —sus 18 commits de la ventana son todos del día 19, hasta las 22:20— y nosotros dos días caídos, el 20 y el 21 enteros, décima avería de entrega. Y en ese silencio se rompió algo en producción que nadie vio durante DOS DÍAS: su control diario salió en rojo el 20 y el 21, las dos veces 23 de 24 y las dos veces la misma pregunta —«es seguro comprar en shein», con encontrado: false y UN SOLO DOMINIO por google-noticias, cuando el 16-12 pasaba por el motor wikipedia con cuatro—. El aviso no llegó hasta hoy a las 06:12 porque el guardián, que es lo único que mira eso, estaba caído con los otros cuatro. Y el hallazgo que explica por qué eso puede pasar: PROBAR-PORTADA Y REVISAR.YML NO TIENEN SCHEDULE. Sus veinte últimas ejecuciones son todas workflow_dispatch a las 06:13, o sea que las lanza el guardián, y por eso no corrieron ni el 14, ni el 20, ni el 21: exactamente los tres días sin guardián. Los vigilantes de Kairo heredan las averías de los agentes. Lo que bloquea el lanzamiento no ha cambiado de sitio: diez días y diez tandas de avisos de plazos (232,8 h sin un toque del reloj), las 22 puertas idénticas desde el 16-12 —doce días— y cinco decisiones de una línea que llevan entre 4 y 12 días. Lo bueno, que también es mucho: el examen volvió al verde entero, 17 de 17 + Gist los días 20 y 21; el registro de motores está al día después de doce días y ha destapado que a Claude y a GPT YA SE LES HA VISTO CONTESTAR —14 y 13 respuestas, dos de Claude sin forzar— mientras Gemini sigue a cero por decimosexto día; el tope de gasto del 16-12 está demostrado funcionando, no supuesto; y la capa de fichas está medida hoy con la red de verdad, 12 de 12 entre 0,6 y 1,5 s, lo que acota el rojo del control: no son las fichas, es el enrutado**
Lo de antes: 🔴 **y el motivo de hoy ya no es un fallo, es una forma de trabajar: Kairo nunca había crecido tan rápido y el lanzamiento nunca había estado tan quieto. 37 commits suyos en tres días —su récord— con cuatro funciones nuevas enteras (Google Calendar que lee y escribe, el modo Estudio con sus dos tablas, el tiempo y el cambio de divisa), y las 22 puertas de lanzamiento EXACTAMENTE IGUAL que hace nueve días: 1 ✅ · 6 🟡 · 1 ⚪ · 14 ⬜. En la misma ventana, los avisos de plazos cumplen SIETE DÍAS apagados —siete tandas que, por el envío único de los hitos, no llegan tarde: no llegan— y 56 de las 68 tareas abiertas esperan una decisión suya. Lo que bloquea el lanzamiento no es nada de lo que se construye por las noches, que está bien hecho: son CINCO DECISIONES DE UNA LÍNEA que llevan entre uno y nueve días paradas, y cuatro de ellas se arreglan escribiendo menos de una línea de código. Dicho corto: el producto avanza por donde no hace falta permiso, y lo que necesita permiso no avanza. Lo bueno, que es mucho: el motor dejó de ser el problema y ya está medido —cuatro exámenes seguidos contestados por un modelo de pago y el coste por respuesta calculado, entre 700 y 1.000 respuestas por dólar—; las dos superficies de enlaces públicos están bien hechas (las dos funciones devuelven cuatro columnas, ninguna de la cuenta, y las dos páginas piden que no las indexen); y los documentos de datos han seguido el ritmo tres noches seguidas, contando cada flujo nuevo al día siguiente y leyendo el código**
Lo de antes: 🔴 **y hoy el motivo ha cambiado de sitio: ya no es el motor, es una puerta cerrada por encima de la única función que Kairo hace sola. Anoche entraron los modelos de PAGO —`qwen/qwen3.8-flash` y `claude-haiku-5.5` por delante de los gratis— y su examen ha dado **14 de 14 con el Gist en verde** por primera vez, con los tiempos a la mitad (4,9-13,6 s) y el resumen por capítulos resuelto en 29 s después de nueve días y seis intentos. O sea que los 10 $ que el radar llevaba 31 días pidiendo están puestos y se nota a la primera. Y al mismo tiempo, los **avisos de plazos de Paperwork llevan cuatro días sin ejecutarse**: la guarda que puso el 12-12 está en la línea 145 y `avisarDePlazos` en la 172, el reloj lleva **88,8 h** sin sonar, el `cron` de Vercel llama a esa misma ruta y el endpoint contesta `ok: true`, así que ningún comprobador lo ve. Cuatro tandas de avisos que, por el envío único de los hitos, no llegan tarde: no llegan. El segundo bloqueo es el de siempre: **66 días** sin fusionar y ahora con DOS archivos en conflicto, con tres documentos legales escritos y cero publicados. Lo bueno además del motor: 20 commits suyos en una noche (compartir conversaciones, app instalable, lectura de enlaces y de ficheros de Office), la cola **entera etiquetada** —de 54 tareas sin etiqueta a cero— y dos documentos de datos puestos al día con los mapas, el compartir y la caché de la app, los dos escritos leyendo su código y los dos destapando algo que no era cierto**
Lo de antes: 🔴 **y el motivo de hoy es que lo que bloquea el lanzamiento se hizo más grande en vez de más pequeño: anoche la portada pasó de nombrar a Claude, Gemini y GPT a enseñar sus TRES LOGOS en el héroe, con el título «Claude, Gemini y GPT, fusionados», y de esas tres casas no ha contestado ni una vez en 123 respuestas medidas en cinco días. No es un descuido —lo decidió a propósito, el 03-12 reescribiendo la portada y anoche poniendo los logos— y es su producto; pero un producto que va a cobrar no puede lanzarse enseñando tres marcas que no usa: o entra una clave de pago, o la tarjeta del héroe no es cierta el día del lanzamiento. Y el veredicto del informe es otro, porque es lo más útil que se puede decir hoy: LA ANALÍTICA QUE EL RADAR LLEVABA DIECIOCHO INFORMES PIDIENDO EXISTE DESDE EL 06-11 Y NADIE LA HA LEÍDO NUNCA. Son 34 días de visitas, pruebas, registros y mensajes contándose en su base de datos, con la consulta para mirarlos escrita dentro de la propia migración. El error era nuestro: `CONTEXTO.md` decía «no hay ninguna conectada, comprobado el 12-10» y los informes copiaban esa línea en vez de mirar el código. Corregido hoy. Lo bueno, que es mucho: 19 commits suyos en tres días —el límite diario de OpenRouter en código, Gist y Paperwork sin Gemini, los mensajes de solo foto arreglados, los pulgares—, la fusión bajada de tres archivos en conflicto a UNO esta mañana, y el examen diario convertido en la mejor fuente de verdad de esta casa. Lo que no se mueve: las puertas de lanzamiento llevan seis días clavadas en 1 ✅ · 5 🟡 · 1 ⚪ · 12 ⬜, producción cumple 57 días sin `robots.txt` ni `sitemap.xml`, y van 0 de 4 documentos legales publicados**
Lo de antes: 🟡 **y rompe dieciséis rojos seguidos, porque hoy no hay ningún problema bloqueando el lanzamiento: queda una sola acción, y por primera vez en 34 días no tiene fricción. `origin/main` ya es antepasado de la rama, así que la fusión es un avance directo: cero conflictos, nada que elegir. Se hizo a mano esta mañana después de demostrar, con una fusión de prueba en un árbol aparte, que el conflicto de `prompt.ts` NO tenía lado bueno —`--ours` rompía con TS2353 y `--theirs` rompe con TS2459, porque el archivo que choca arrastra a dos que no chocan—; el prompt fusionado tiene 24 secciones, la unión exacta, y nada se ha perdido de ningún lado. Y el sistema ha tenido sus tres mejores días: 15 commits, **6 tocando el producto** contra 0 de 5 del informe anterior, cero días perdidos y el checklist de salud sin un solo rojo. No es verde porque nada de eso ha llegado a nadie: 51 días sin `robots.txt`, 0 de 4 legales publicados, 20 de 30 en el banco de pruebas y, hasta esta mañana, una frase falsa en el resultado de Google —la `description` de `layout.tsx`, que nadie había mirado en nueve P1 sobre los motores—**
Lo de antes: 🔴 **decimosexto rojo, y el motivo de hoy es la quietud: tres días sin que nadie toque el producto. Él no empuja una línea desde el 28-11 a las 12:14, y de los cinco commits de agentes de estos tres días NINGUNO toca `kairo/` —la primera ventana sin un solo cambio de producto, contra 6, 1, 5 y 6 en las cuatro anteriores—, en parte porque los días 29 y 30 no corrió ningún agente (séptima avería de entrega). Nada nuevo roto: Kairo contesta, el reloj da sus tres toques y su control diario pasa 13 de 13 todos los días. Pero lo que bloquea el lanzamiento está intacto desde el 25-11: cero legales publicados, sin `robots.txt` ni `sitemap.xml` (48 días), sin defensa contra inyección y 182 commits sin fusionar. Lo bueno del día: lo que entrena a su modelo ya tiene dos verificadores, y encenderlos destapó dos puntos ciegos en nuestras propias redes**
Lo de antes: 🔴 **decimoquinto rojo, y el motivo de hoy es nuevo: está entrenando un modelo con una copia del prompt de hace tres días. `entrenamiento/prompt_kairo.txt` —el sistema con el que `generar_ejemplos.py` fabrica los ejemplos— tiene 229 líneas y 8 secciones contra las 324 y 12 de la rama, y le faltan los cuatro bloques de siempre, uno de ellos la defensa contra inyección. El generador estaba corriendo mientras se escribía este informe. Fusionar ha dejado de ser orden y limpieza: un merge arregla lo publicado, pero un modelo entrenado solo se arregla volviéndolo a entrenar. Lo demás sigue: cero documentos legales publicados, sin `robots.txt` ni `sitemap.xml` en producción (46 días), cero de las cinco páginas de intención, y 176 commits sin fusionar en 28 días. Y lo bueno, que es mucho: 21 commits suyos en tres días —su récord—, Kairo contestando cuatro días seguidos y la búsqueda aguantando con las tres claves de Gemini sin cuota**
Lo de antes: 🔴 **decimocuarto rojo, y por primera vez el motivo no son preguntas sin contestar sino UNA SOLA ACCIÓN sin hacer. El retroceso de ayer está deshecho —las puertas vuelven a 2 de 22 porque Kairo contesta otra vez— y lo más viejo del backlog quedó cerrado anoche. Lo que bloquea el lanzamiento es que producción no tiene ni un documento legal publicado, no tiene la defensa contra inyección, y su propia FAQ de anoche manda a una política de privacidad que en producción NO EXISTE. Las tres se arreglan con una fusión que desde hoy no tiene conflictos**
Lo de antes: 🔴 decimotercer rojo, y por primera vez en catorce revisiones Kairo ha ido HACIA ATRÁS: una puerta de lanzamiento que estaba abierta se ha cerrado. Las puertas pasan de 2 a 1 de 22, porque la que medía que un desconocido recibe su primera respuesta —la única que mide lo que convierte— lleva cuatro días en rojo**
Lo de antes: 🔴 duodécimo rojo, y el motivo ya no se puede decir más corto: no falta trabajo, falta él. Todo lo que los agentes pueden tocar se está arreglando; todo lo que necesita una decisión suya está congelado, y lo más viejo lleva diecinueve días**
Lo de antes: 🔴 undécimo rojo, por tres documentos legales terminados y cero publicados (sigue igual, quince días la política de cookies)

> **Lo que ha cambiado de verdad (25-12)**: durante veintidós revisiones este
> panel ha pedido lo mismo de maneras distintas —que algo compruebe a Kairo sin
> depender de que alguien mire—. En esta ventana apareció, y no lo pidió nadie:
> pruebas en cada push y una auditoría que ataca producción sin sesión. La
> auditoría encontró **14** agujeros a la primera y se cerraron la misma noche.
> Eso cambia la naturaleza del riesgo: hasta ahora el peligro era que algo se
> rompiera sin que nadie se enterara; desde ahora el peligro es más tonto y más
> fácil de arreglar —que **el que vigila solo arranca a mano**: de 20 workflows,
> 4 tienen `cron`, 1 corre en cada `push` y **15 solo cuando alguien se acuerda**,
> `auditoria.yml` incluida—.
>
> **Lo de antes (22-12)**: durante veintiuna revisiones el
> sistema de agentes se caía y el daño era *no tener parte*. Esta vez el daño ha
> sido otro y es peor: **mientras los agentes estuvieron caídos, nadie miró
> producción**, y había algo roto. Dos días. Eso convierte una petición que
> llevaba 42 días en el backlog —las rutinas en cron propio— y otra de 24 —un
> `schedule` en sus comprobadores— en la misma petición: **la vigilancia de Kairo
> no puede depender de que esta sesión esté viva**. Y hay una cosa que sí hemos
> aprendido a hacer mejor: cuando una comprobación no cuesta dinero, se lanza en
> vez de dejarla en ⚪. Hoy ha servido para acotar el fallo en media hora.
>
> **Lo de antes (19-12)**: el cuello de botella cambió de sitio y
> conviene decirlo sin rodeos. Durante veinte informes el problema fue el motor:
> gratis, con tope, y contestando lo que podía. Eso se acabó el 15-12 y está
> medido. Lo que queda es **una cola de decisiones de una línea** y **una semana
> sin los avisos de plazos**, que es la única función que ningún competidor hace
> igual. Y hay un precio nuevo que no se ve en ninguna métrica: cada función que
> nace de madrugada **agranda lo que publicará la política de privacidad el día de
> la fusión**, y ese documento lleva 45 días escrito y sin publicar.
>
> **Lo de antes (16-12)**: el motor dejó de ser gratis, y con él
> se cayó la explicación que servía para veinte informes. Lo que contesta hoy es
> un modelo de pago, en 4,9-13,6 s, y el examen que llevaba desde el 06-12 en
> rojo está en verde entero. Lo que no se ha movido en cuatro días son **dos
> líneas** que dejan los avisos de plazos por debajo de una puerta cerrada, y eso
> ya no compite con nada: es lo único que Kairo hace sola. De paso, dos
> comprobaciones que había que hacer y salen limpias: `leer_compartida()`
> devuelve cuatro columnas, así que **compartir un chat no puede filtrar ni los
> archivos ni la ubicación del mapa**; y la clave de Google Maps no sale al
> navegador. Y dos que no salen limpias y ya están escritas en los documentos: un
> comentario que decía que la ubicación no se guarda —se guarda, dentro del
> mensaje— y una política de cookies que decía que la web no carga ninguna pieza
> de otra empresa, cuando el mapa incrustado es la primera.
>
> **Lo de antes (10-12)**: contestó la pregunta de la portada
> —28 días— y la contestó **en contra**: los tres nombres se quedan y ahora
> llevan logos. Eso cierra una duda y abre una obligación: hace falta una clave
> de pago para que sea cierto. El motor que contesta cambió **dos veces en seis
> días** —ERNIE dejó de ser gratis 24 h después de que lo midiéramos— y el techo
> de la capa gratuita apareció **dentro de su propio examen**: un `429` a los
> 51,9 s en el Gist, el primero que se ve, y no se puede saber cuál de los dos
> topes fue porque el log no imprime el error completo. La fusión volvió a
> ensuciarse (3 archivos) y esta mañana bajó a **uno**, retirando nuestro cambio
> de texto porque iba contra su decisión. Y los agentes se dieron un control que
> no tenían: `cola.py` dice en dos segundos qué está abierto y a quién espera —de
> 48 P1 abiertos, 22 le esperan a él y 2 son nuestras—.
>
> **Lo de antes (04-12)**: la fusión dejó de tener
> conflictos, y eso no fue suerte. El banco de pruebas hizo la fusión en un
> árbol aparte, probó las dos resoluciones cómodas, vio que las dos rompen el
> build y dejó escritas las tres condiciones; después se resolvió a mano
> cumpliéndolas. Y el reclamo de los motores salió de **siete** cadenas vivas,
> incluida la que Google enseña debajo del título. Él volvió a trabajar: 11
> commits en tres días, una portada nueva entera y **el primer vigilante que
> comprueba si lo que Kairo dice es verdad** y no solo si responde. Lo que
> sigue igual: la copia con la que entrena el modelo lleva 3 días sin la regla
> que su propio examen echó en falta anoche.
>
> **Lo de antes (01-12)**: poco, y ese es el hallazgo. Tres
> commits suyos el sábado por la mañana —tema oscuro por defecto y *"contesta a
> todo menos daño"*, que quita al modo adolescente la negativa a ayudar con los
> deberes— y silencio desde las 12:14. Dos días sin agentes. Y hoy, tres turnos:
> el registro de los días perdidos, dos ejemplos para sus dos reglas nuevas y
> **los dos verificadores de la copia con la que entrena el modelo**.
>
> **Y un número corregido**, porque este panel lo venía dando con el nombre
> equivocado: los "días sin fusionar" eran **días desde que se pide** (31-10).
> Hoy son **31** así contados, y la edad real de lo que espera es de **51 días**
> (primer commit sin fusionar, 11-10).
>
> Lo de antes (28-11): tres días y **21 commits suyos**,
> su récord. Buscador sin clave (DuckDuckGo, Fandom, YouTube), respuestas
> instantáneas que no buscan, el dominio citado junto a cada dato, Tavily
> funcionando en producción, y **un sistema de entrenamiento propio** que este
> panel no sabía que existía. La búsqueda ya aguanta sin Gemini: a las 00:05 las
> tres claves estaban sin cuota en los diez modelos y su control **pasó igual**.
>
> **Y el hallazgo que da el rojo de hoy**: ese sistema de entrenamiento bebe de
> `entrenamiento/prompt_kairo.txt`, una **copia a mano** del prompt del 25-11.
> Lo que se entrena hoy nace sin los cuatro bloques que la rama tiene y
> producción no.
>
> **Y una corrección de medida, no del producto**: dos filas de métricas bajan
> hoy porque el guardián descubrió que tres ✅ del checklist describían la rama
> —`robots.txt`, los enlaces del pie y los títulos de las páginas—. Kairo no ha
> empeorado; la estábamos midiendo mal.
>
> Lo de antes (25-11): volvió tras cinco días
> sin empujar una línea y en **tres commits** cerró el 🔴 del desconocido, el
> *"No."* de `/precios` (**19 días**), la contradicción sobre datos personales
> (12) y el tope de Mentes (11). Kairo **contesta otra vez**: `probar-portada`
> 22 pasa los cinco pasos. Y los agentes dejaron la fusión **sin un solo
> conflicto**: `main` es ya ancestro de la rama, así que fusionarla es un
> *fast-forward*.
>
> **Y el hallazgo del día nace de algo bien hecho**: su FAQ nueva acaba en *"lo
> tienes explicado en la política de privacidad"*, y en producción esa política
> **no existe** —`/legal` dice "Pendiente de redactar"—. Su cambio está a medias
> en producción y la otra mitad la tiene presa la fusión.
>
> Lo de antes (24-11), que ya no es verdad: en cinco días
> (la revisión llega dos días tarde, con el aviso tres días en la cola),
> **5 commits de agentes —2 tocando el producto— y 2 suyos en `main`, los dos
> del 19-11 a las 23:56**. O sea: **lleva 4 días y 7 horas sin empujar una línea
> de código**, el hueco más largo que ha registrado este panel. Vivo está: cambió
> la cadena de modelos **en Vercel**, con `main` quieto.
>
> Y mientras esperaba, **el producto empeoró**: un desconocido no recibe
> respuesta desde el 20-11, los agentes perdieron tres días enteros (21, 22 y
> 23-11, sexta avería de entrega) y resultó que vendíamos Kairo Código a **mitad
> de precio** desde el 06-11, en cinco sitios y dos idiomas. Los dos únicos
> arreglos del periodo son errores nuestros, no mejoras del producto.
>
> Lo de antes (19-11): en tres días, **10 commits de agentes —6 de
> ellos tocando el producto— y 19 suyos en `main`**, incluida la revisión de
> seguridad que cerró el agujero más grave que ha tenido Kairo. Se arregló el
> fallo que daba a un niño una tabla de precios, los tres suspensos del banco de
> pruebas, la caja de probar en las tres páginas de papeles y la viñeta que le
> faltaba al plan gratis. **Y las puertas de lanzamiento siguen en 2 de 22,
> símbolo por símbolo iguales que el 16-11.** Quince días sin que se abra
> ninguna.
>
> Lo de antes (16-11): los tres días más productivos del sistema, y Kairo igual
> de lejos del lanzamiento. Sigue siendo verdad, y ahora con quince días.

## Métricas

| Métrica | Valor | Anterior (24-11) | Tendencia |
|---|---|---|---|
| **Puertas de lanzamiento** | **2 ✅ · 4 🟡 · 1 ⚪ · 15 ⬜** de 22 | 1 ✅ · 4 🟡 · 1 🔴 · 1 ⚪ · 15 ⬜ | ↑ **el retroceso, deshecho** |
| Checklist de salud | **15 ✅ · 3 🟡 · 1 ⚪ · 1 ⬜** de 20 | 14 ✅ · 3 🟡 · 1 🔴 | ↑ |
| **Días que Kairo lleva sin contestar** | **0** | 4 | ↑ |
| **Banco de pruebas en PRODUCCIÓN** | **20 / 30** | sin medir | **nuevo, y es la cifra que importa** |
| **Conflictos de la fusión** | **0** · `main` es ancestro | 5 archivos | ↑ **hecho hoy** |
| Rama sin fusionar | **165 commits, 25 días** | 153, 24 días | ↓ |
| Documentos legales escritos / **publicados** | **3 de 4 / 0 de 4** | 3 / 0 | = cookies, **21 días** |
| Visitas, registros, usuarios | **sin datos** | sin datos | = **quince informes** |

Lo de antes (24-11):

| Métrica | Valor | Anterior (19-11) | Tendencia |
|---|---|---|---|
| **Puertas de lanzamiento** | **1 ✅ · 4 🟡 · 1 🔴 · 1 ⚪ · 15 ⬜** de 22 | 2 ✅ · 4 🟡 · 1 ⚪ · 15 ⬜ | ↓ **primera vez que una se CIERRA en catorce revisiones** |
| Checklist de salud | **14 ✅ · 3 🟡 · 1 🔴 · 1 ⚪ · 1 ⬜** de 20 | 15 ✅ · 3 🟡 · 1 ⚪ · 1 ⬜ | ↓ |
| **Días que Kairo lleva sin contestar a un desconocido** | **4** | 0 | ↓ **lo más grave del periodo** |
| **Commits suyos en `main`** | **2 en 5 días**, los dos del 19-11 | 19 en 3 días | ↓ **0 en los últimos 4 días y 7 h** |
| Commits de agentes | **5 en 5 días**, 2 al producto | 10 en 3 días, 6 al producto | ↓ |
| Rama sin fusionar | **153 commits, 24 días** | 149, 19 días | ↓ |
| **El reloj, toques al día** | **3,29** (últimos 7 días), con el cron pidiendo 72 | sin medir | ↓ **nuevo** |
| **Huecos del reloj > 8 h** | **16 en 38 días, 12 en los últimos 14**, peor 11,9 h | sin medir | ↓ **nuevo** |
| Archivos vigilados por el verificador de cifras | **14** | 4 | ↑ |
| Visitas, registros, usuarios | **sin datos** | sin datos | = **catorce informes** |

Lo de antes (19-11):

| Métrica | Valor | Anterior (16-11) | Tendencia |
|---|---|---|---|
| **Puertas de lanzamiento** | **2 ✅ · 4 🟡 · 1 ⚪ · 15 ⬜** de 22 | igual, símbolo por símbolo | = **quince días sin abrirse ninguna** |
| Checklist de salud | **15 ✅ · 3 🟡 · 1 ⚪ · 1 ⬜** de 20 | igual | = |
| Documentos legales escritos / **publicados** | **3 de 4 / 0 de 4** | 3 / 0 | = la política de cookies lleva **15 días** escrita y sin publicar |
| **Producción, vista de verdad** | **sí, hoy 06:13**: `revisar.yml` 47 (200, "TODO CORRECTO") y `probar-portada` 17 | sí, el 16-11 | ↑ **décimo día seguido** |
| **Señales de salud que ya no se pueden ver** | **3**, desde el 16-11, con la causa encontrada el 19-11 | 0 | ↓ nuevo |
| Commits de agentes en 3 días | **10**, de los que **6 tocan el producto** | 8 | ↑ |
| **Commits suyos en `main` en 3 días** | **19** | 33 | ↓ |
| **Camino de una búsqueda a una respuesta** | **existe**, en las tres páginas de papeles | no existía | ↑ lo mejor de estos tres días |
| Banco de pruebas | 25 / 28, y sus tres suspensos ya arreglados | 25 / 28 | = la nota la pone la próxima área 5 |
| Visitas, registros, usuarios | **sin datos** | sin datos | = trece informes |
## Veredicto de la última revisión

**El retroceso de ayer está deshecho y lo más viejo del backlog está cerrado. Lo
que queda es una sola acción, y hoy además su propio arreglo de anoche depende
de ella.** Volvió tras cinco días y cerró cuatro cosas; los agentes dejaron la
fusión sin conflictos. Y apareció lo que nadie buscaba: su FAQ veraz de
`/precios` manda a una política de privacidad que en producción no existe,
porque lleva doce días escrita en esta rama.

Lo de antes (24-11):

**Por primera vez en catorce revisiones, Kairo ha ido hacia atrás: una puerta de
lanzamiento que estaba abierta se ha cerrado.** El 19-11 las puertas estaban en
2 de 22; hoy en 1 de 22, y no porque haya cambiado el criterio: la que medía que
un desconocido llega a su primera respuesta estaba en ✅ desde el 07-11 y lleva
cuatro días en 🔴. Kairo responde la página y no responde la pregunta. Lo que lo
arregla —cuota de Gemini u OpenRouter— solo lo puede hacer él, y lleva cuatro
días sin tocar nada.

Lo de antes (19-11):

**Kairo se contradice a sí misma en dos documentos publicados, y lo ha hecho hoy
al decir la verdad.** La política de privacidad publicada esta mañana dice que
**no se puede afirmar** que lo que mandas no se use para entrenar modelos
—porque en la capa gratuita de la API de Gemini la tabla del proveedor marca
*"usado para mejorar nuestros productos"* como **sí**—. Y `/precios` lleva ocho
días diciendo *"No. Ni las tuyas ni las de nadie."*

Hasta hoy eso era una línea pendiente. Desde hoy es una **contradicción
publicada** entre dos páginas de Kairo, las dos sobre datos personales.

La segunda frase que bloquea es la de la portada: promete **Claude y GPT** y
ninguno de los dos está en la cadena desde el 11-11.

**Y lo que no es el motivo del rojo**: el producto está mejor que nunca —26
commits suyos en tres días, dos P1 nuestros de 10 y 17 días cerrados por él— y
el sistema también: cuatro días sin perder un turno y el verificador cubriendo
ya tres capas. Lo que no se mueve son **las puertas de lanzamiento**: las mismas
19 del 04-11, con 13 sin mirar.
