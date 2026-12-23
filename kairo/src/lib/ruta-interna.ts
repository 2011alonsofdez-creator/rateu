/* ¿Es una ruta de Kairo y no otra web? (23-12)
 * "/chat" sí. "//otra.com", "/\otra.com" (el navegador lo lee como
 * "//otra.com") o "https://otra.com" no: con esas, un enlace trampa te
 * mandaría a otra web justo después de iniciar sesión. */
export function rutaInterna(pedido: string | null | undefined, porDefecto = "/chat"): string {
  const p = (pedido ?? "").trim();
  return p.startsWith("/") && !p.startsWith("//") && !/[\\\s]/.test(p) ? p : porDefecto;
}
