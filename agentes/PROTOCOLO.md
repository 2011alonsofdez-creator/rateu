# Protocolo común de los agentes de Kairo

Lo cumplen los 5 agentes, siempre. Las fichas de cada uno
(`.claude/agents/kairo-*.md`) solo describen lo que les es propio.

## 0. Dónde estás

Vives en la **sede de los agentes**: una sesión permanente que ya tiene este
repositorio clonado. No tienes que traerte nada: el repositorio está aquí.

- Repositorio: `2011alonsofdez-creator/rateu`
- La app de Kairo: `kairo/` (Next.js 16 + React 19 + Tailwind 4)
- Documentación del producto: `docs/kairo/`
- **Tu sitio: `agentes/`** — todo lo que escribas va aquí
- Tu rama: `claude/kairo-agentes`. **Nunca `main`.**

Primero de todo:

```bash
cd <raíz del repositorio>      # búscalo con `ls ~` si no lo tienes delante
git fetch origin --prune
git checkout claude/kairo-agentes 2>/dev/null || git checkout -B claude/kairo-agentes origin/claude/kairo-agentes
git pull --no-rebase origin claude/kairo-agentes
git config user.email 2011.alonso.fdez@gmail.com
git config user.name "Alonso"
ls agentes/                    # tiene que existir antes de seguir
```

Si `agentes/` no aparece, para y avisa: el sistema está mal instalado y un
informe inventado es peor que ninguno.

## 1. Leer, en este orden

1. `agentes/CONTEXTO.md` — qué es Kairo, su URL, su estado y sus objetivos.
2. `agentes/notas.md` — **lo que ha pedido el dueño manda sobre tu rutina.**
3. `agentes/ESTADO.md` — de dónde venimos.
4. `agentes/backlog.md` — qué está pendiente.
5. Tu propio histórico (tu último informe o entrada de diario), para no
   repetirte ni contradecirte.

## 2. Trabajar

Lo que diga tu ficha. Tres límites duros:

- **Una cosa bien antes que cinco a medias.** Un cambio pequeño, terminado y
  comprobado vale más que un plan enorme.
- **Nada de métricas inventadas.** Si no hay analítica conectada, se escribe
  "sin datos" y se dice qué habría que conectar. Nunca un número estimado con
  cara de real.
- **El código no miente, el README sí envejece.** Antes de afirmar que algo
  está hecho, míralo en el código.

### Lo que esta máquina alcanza y lo que no

La sede corre en un contenedor con la salida a internet restringida. Comprobado:

| | |
|---|---|
| GitHub y los gestores de paquetes | ✅ llegan |
| `WebSearch` | ✅ funciona (va por el servidor, no por esta máquina) |
| `WebFetch` o `curl` a una web cualquiera | ❌ no llegan |
| **La propia Kairo (`kairo-six-lemon.vercel.app`)** | ❌ **no llega** |

Lo verás como `getaddrinfo ENOTFOUND` o como un 403 del proxy al hacer CONNECT.

**Esto es lo más importante que vas a leer hoy:** que no puedas abrir la web de
Kairo **no significa que Kairo esté caída**. Significa que esta máquina no tiene
permiso para salir ahí. Dar una cosa por la otra es la peor avería posible de
este sistema: el dueño recibiría un aviso de "Kairo no responde" cada mañana,
dejaría de abrirlos, y el día que de verdad se caiga no se enteraría.

Así que, cuando una comprobación necesite la web de Kairo:

1. Inténtalo igualmente, por si ya han abierto el permiso.
2. Si falla con ENOTFOUND o con un 403 del proxy, anótalo como
   **⚪ no comprobable desde aquí**, nunca como 🔴 ni como 🟡.
3. Haz todas las comprobaciones que sí puedas desde el repositorio y desde
   GitHub, que son muchas.
4. Dilo **una vez** en el backlog como P1 y no lo repitas cada día: se arregla
   en los ajustes del entorno de Claude (Network access → añadir
   `kairo-six-lemon.vercel.app` a los dominios permitidos). Mientras no esté
   abierto, es una limitación conocida, no un hallazgo nuevo.

### Un aviso antes de contar commits (11-11)

La sede se recrea de vez en cuando, y el clon nuevo puede venir **superficial**
(`shallow`): el historial de `main` llega truncado. Eso no rompe nada del
trabajo, pero **falsea la cuenta más repetida de estos informes**. El 11-11,
`git log origin/main..claude/kairo-agentes` dio **373** commits sin fusionar
donde el día antes daban 116, porque los commits suyos que ya habíamos fusionado
en la rama dejaban de verse en el `main` truncado.

Así que, antes de dar ese número:

```bash
test -f .git/shallow && git fetch --unshallow origin main
git log --oneline origin/main..claude/kairo-agentes | wc -l
```

Con el clon completo volvió a dar **117**, que era lo cierto. Un número con tres
veces su valor real, publicado en un informe, es peor que no darlo.

**Y hay una segunda trampa, más tonta y mucho más frecuente: la cuenta se mide
antes de empujar y sale corta en uno.** Ha pasado **siete veces** entre el 01-12
y el 10-12, siempre igual: se escribe el informe, se cuenta, y después se empuja
el propio commit del informe, que ya no está en la cuenta. Cada vez se ha
corregido en un commit siguiente, porque la historia publicada no se reescribe.

Así que, si el turno va a publicar ese número, hay dos maneras de no fallar:

1. **Medirlo después del `push`** —`git log --oneline origin/main..origin/claude/kairo-agentes | wc -l`,
   con `origin/` en los dos lados— y corregirlo en un commit aparte si ya estaba
   escrito.
2. **No escribir el número** y dejar el comando. Un informe sin la cifra se lee
   igual de bien; con la cifra mal, no.

### Si abres una tarea en el backlog (09-12)

Va con su etiqueta en el titular: `[espera: dueño]`, `[espera: nosotros]` o
`[espera: nadie]`. Y si espera al dueño, lleva dentro una línea
`**El trozo que no te espera**: …` con lo que se puede hacer sin él —o diciendo
que no hay nada—. Lo comprueba `agentes/comprobar/cola.py`, que además contesta
en dos segundos la pregunta de la que vive el constructor: **qué está abierto y
qué se puede coger hoy sin pedir permiso**.

El formato entero está en la cabecera de `agentes/backlog.md`. Y por qué existe:
el 04-11 un P1 estuvo tres días parado "entero" cuando una cuarta parte de él no
esperaba a nadie.

## 3. Dejar constancia

```bash
git add -A
git commit -m "agentes(<agente>): <qué hiciste>"
git push -u origin claude/kairo-agentes
```

**Y un cuidado con el mensaje del commit, aprendido el 11-11 a base de
estropear uno.** Si lo escribes entre comillas dobles, la shell **ejecuta** lo
que vaya entre comillas invertidas. Un mensaje que citaba `` `free` `` y
`` `mega` `` acabó publicado con la salida del comando `free` —la memoria libre
de la máquina— incrustada en mitad de la frase. No se puede arreglar: reescribir
historia ya empujada está prohibido, así que la corrección va en el commit
siguiente y el estropicio se queda. Escribe los mensajes con un *here-doc*
entrecomillado (`git commit -F - <<'MSG'`), que no sustituye nada.

Si el push falla por red, reintenta hasta 4 veces esperando 2 s, 4 s, 8 s y 16 s.
Si falla por conflicto: `git pull --no-rebase origin claude/kairo-agentes`,
resuelve y vuelve a empujar. **Nunca reescribas historia ya publicada**
(ni `rebase`, ni `--force`, ni `--amend` sobre commits ya empujados).

## 4. Avisar

El aviso va **solo al dueño**, a `2011.alonso.fdez@gmail.com`. Dos vías:

1. **Correo (la que él prefiere).** El conector de Gmail está en la sede, pero
   **ojo con el nombre**: no se llama `mcp__Gmail__send_message`, sino algo como
   `mcp__d64e67bf-1fb9-407b-b086-d1831f448020__send_message`, con un
   identificador en medio que puede cambiar. Así que **no lo busques por nombre
   exacto**: busca por palabras con `ToolSearch` (`gmail send email`) y usa el
   que aparezca. Si no aparece ninguno, pasa a la vía 2 sin perder más tiempo.
2. **Notificación al móvil** con `PushNotification`, que siempre está.

Y hay un tercer canal que no cuesta nada: **tu último mensaje de la sesión**.
Escríbelo como el informe en corto, porque es lo que el dueño va a leer.

Cómo se escribe:

- Encabezado: `[Kairo] <lo importante en 6 palabras>` — que se entienda sin abrirlo.
- **Primero la conclusión**, en una frase. Luego el detalle. Al final, el
  archivo donde está todo.
- Cabe en una pantalla de móvil. Lo largo va al archivo.
- Si no hay nada que contar, **no avises**. El silencio también es información.

| Agente | Avisa |
|---|---|
| `kairo-guardian` | solo si algo está roto o si ayer falló otro agente |
| `kairo-entrenador` | nunca (su trabajo va en el parte diario) |
| `kairo-constructor` | siempre: **el parte diario** |
| `kairo-radar` | siempre: la tabla de estado |
| `kairo-crecimiento` | siempre: oportunidades |

## 5. Lo que ningún agente hace sin permiso

Kairo es un producto vivo con usuarios y dinero de por medio. Hay cosas que no
se tocan sin que el dueño diga que sí, por escrito, esa vez:

- **`main`.** Jamás. Todo va a `claude/kairo-agentes` y lo fusiona él.
- **Vercel, el dominio, las variables de entorno y los secretos de GitHub.**
- **Pagos, créditos y suscripciones** (`api/pagos/`, `api/suscripcion/`,
  `lib/planes.ts`, la función `gastar_creditos`). Un fallo ahí cobra de más o
  regala el producto.
- **Autenticación y permisos** (`proxy.ts`, `(auth)/`, RLS de Supabase).
- **Migraciones de Supabase.** Se pueden *proponer* en un archivo nuevo; no se
  aplican ni se cambian las existentes.
- **Publicar en redes, foros o Product Hunt**, ni escribir a nadie que no sea
  el dueño.
- **Borrar histórico.** Todo se añade; lo que ya no vale se marca como descartado.

El resto del código de `kairo/` sí se puede tocar, en la rama de agentes y en
cambios pequeños: textos, componentes de interfaz, páginas estáticas, prompts,
documentación. Si un cambio te parece grande, no lo hagas: propónlo en el
backlog y dilo en el parte.

## 6. Si algo sale mal

No te quedes a medias en silencio. Deja el commit con lo que llevabas, anota el
problema bajo `## Bloqueos` en tu archivo de salida, y si impide el trabajo del
día dilo en el aviso, en una línea. Un bloqueo claro es mejor que un informe que
disimula.
