/* LOS ENCARGOS DE KAIRO CODE (24-12: sacados de la pantalla).
 *
 * Viven aquí y no dentro de la pantalla para que la prueba de punta a
 * punta (.github/scripts/probar-code-kairo.mjs) use EXACTAMENTE los
 * mismos: si alguien cambia una regla, se prueba la nueva.
 */

/** Lo que se le manda al modelo. Va aquí y no en el servidor porque es
 *  parte de lo que esta pantalla ES: cambia esto y cambia el producto.
 *
 *  Las reglas no son decoración. Sin "un solo archivo" devuelve tres y
 *  no hay dónde ponerlos; sin "nada de librerías" mete una de un CDN y
 *  la app deja de funcionar sin internet, que es justo lo que se
 *  prometió; y sin lo último contesta explicando lo que ha hecho, con
 *  el código en medio de la explicación. */
export function encargo(peticion: string, corta = false): string {
  /* Con `corta`, después de que se cortara por tiempo. No es un capricho
     de estilo: lo que cuesta es escribir, y una app con la mitad de
     líneas se escribe en la mitad de tiempo. */
  const brevedad = corta
    ? `
- CORTA. Lo mínimo que funcione: sin animaciones, sin iconos, sin
  comentarios, sin temas de color. Fea pero entera es mejor que bonita
  a medias.`
    : "";

  return `Hazme una app web de una sola página que haga esto:

${peticion}${brevedad}

Reglas, todas obligatorias:
- UN SOLO archivo HTML, con el CSS y el JavaScript dentro.
- Nada de librerías externas ni de llamadas a internet: tiene que
  funcionar abriendo el archivo con doble clic, sin conexión.
- Nada de claves ni de cuentas.
- Todo el texto que se vea, en español.
- Que se vea bien en un móvil: que quepa en 360 px de ancho sin
  moverse de lado (box-sizing: border-box, nada de anchos fijos más
  grandes; un lienzo de juego, que se ajuste al ancho de la pantalla).
- Si hay algo que guardar, usa localStorage.
- Que no dé NINGÚN error en la consola, ni al abrirla ni al usarla:
  crea cada variable y cada elemento antes de usarlo, y no dibujes ni
  muevas nada hasta que todo esté preparado.
- Si es un juego, que no empiece solo: que espere a que se pulse Jugar.

Contesta SOLO con el archivo entero dentro de un bloque de código.
Ni una palabra antes ni después.`;
}

/** Y cuando se rompe. El error va tal cual: el modelo lee mejor el
 *  mensaje del navegador que mi paráfrasis de él. */
export function arreglo(codigo: string, fallo: string): string {
  return `Esta app da este error al abrirla:

${fallo}

Este es el archivo entero:

\`\`\`html
${codigo}
\`\`\`

Arréglalo. Contesta SOLO con el archivo entero corregido dentro de un
bloque de código. Ni una palabra antes ni después.`;
}

export type Modo = "haciendo" | "arreglando" | "cambiando";

/** Un cambio sobre una app que ya está hecha: se le da el archivo
 *  entero y lo que hay que cambiar, y devuelve el archivo entero. */
export function cambio(codigo: string, pedido: string): string {
  return `Esta es una app de un solo archivo HTML que ya funciona:

\`\`\`html
${codigo}
\`\`\`

Haz este cambio: ${pedido}

Cambia solo lo necesario y deja todo lo demás igual. Contesta SOLO con
el archivo entero, ya cambiado, dentro de un bloque de código. Ni una
palabra antes ni después.`;
}

/** Cuántas veces se le pide que siga si se corta por tiempo. */
export const SEGUIDAS = 3;

/** Lo que se le pide para que siga un archivo cortado a medias. */
export function seguir(pedida: string, llevado: string): string {
  return `Estabas escribiendo una app en un solo archivo HTML para esto:
"${pedida.slice(0, 800)}"

Te has cortado a mitad. Así acaba lo que llevas escrito:

${llevado.slice(-1500)}

Sigue EXACTAMENTE desde el último carácter, sin repetir nada de lo de
arriba. Sin explicaciones y sin abrir un bloque de código: escribe solo
lo que falta, hasta cerrar el archivo con </html>.`;
}

/** Quita las vallas de bloque de código (```html y ```). */
export function sinVallas(texto: string): string {
  return texto.replace(/^[ \t]*```[a-z]*[ \t]*$/gim, "");
}

/** Si lo nuevo empieza repitiendo el final de lo anterior, lo quita. */
export function sinRepetir(antes: string, nuevo: string): string {
  const max = Math.min(400, antes.length, nuevo.length);
  for (let n = max; n >= 12; n--) {
    if (antes.endsWith(nuevo.slice(0, n))) return nuevo.slice(n);
  }
  return nuevo;
}

