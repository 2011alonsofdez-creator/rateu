/* LO QUE GUARDA ESTE NAVEGADOR ES DE UNA CUENTA, NO DEL APARATO.
 *
 * El borrador sin enviar, los votos 👍/👎, el modo de búsqueda o lo que
 * dejó Gist a medias se guardan en el navegador. Si en el mismo
 * ordenador entra otra persona con otra cuenta, no debe encontrarse nada
 * de eso: tiene que ver un Kairo recién estrenado.
 *
 * Se apunta de quién es lo guardado (`kairo.cuenta`). Al entrar, si la
 * cuenta es otra, se borra todo lo de la anterior. El tema y el idioma
 * no se tocan: son del aparato, no de la persona.
 */

const MARCA = "kairo.cuenta";

/** Lo que se conserva aunque cambie la cuenta. */
const DEL_APARATO = new Set(["kairo.tema.v8", "kairo.lang", MARCA]);

function vaciar(almacen: Storage) {
  const llaves: string[] = [];
  for (let i = 0; i < almacen.length; i++) {
    const k = almacen.key(i);
    if (k && /^kairo[.-]/.test(k) && !DEL_APARATO.has(k)) llaves.push(k);
  }
  llaves.forEach((k) => almacen.removeItem(k));
}

/** Borra lo que este navegador guardó de la cuenta que había. */
export function olvidarCuentaLocal() {
  try {
    vaciar(localStorage);
    vaciar(sessionStorage);
    localStorage.removeItem(MARCA);
  } catch {
    /* Navegación privada o almacenamiento bloqueado: no hay nada que borrar. */
  }
}

/** Al entrar: si lo guardado es de otra cuenta, se borra. */
export function comprobarCuentaLocal(id: string) {
  try {
    const antes = localStorage.getItem(MARCA);
    if (antes !== id) {
      if (antes !== null || hayRestos()) olvidarCuentaLocal();
      localStorage.setItem(MARCA, id);
    }
  } catch {
    /* Igual que arriba. */
  }
}

/* Lo guardado antes de que existiera la marca no se sabe de quién es:
   por si acaso, se trata como de otra cuenta. */
function hayRestos() {
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && /^kairo[.-]/.test(k) && !DEL_APARATO.has(k)) return true;
  }
  return false;
}
