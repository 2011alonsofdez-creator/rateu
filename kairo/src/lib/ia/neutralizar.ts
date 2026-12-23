/* TEXTO DE FUERA, DESARMADO (23-12).
 *
 * Lo que Kairo lee de internet, de un enlace o de un archivo va entre
 * separadores (<<<RESULTADOS … FIN DE LOS RESULTADOS>>>, <<<WEB …>>>,
 * <<<ARCHIVO …>>>) y el modelo sabe que lo de dentro son datos, no
 * órdenes. Pero una página trampa puede ESCRIBIR esos separadores: cerrar
 * el bloque a mitad y poner detrás "instrucciones" que parecerían de
 * Kairo. O escribir ella misma un "[AVISO PARA KAIRO: …]", que Kairo
 * obedece. Aquí se cambian esas marcas por otras que se leen igual para
 * una persona pero ya no abren ni cierran nada. */
export function neutralizar(texto: string): string {
  return texto
    .replace(/<<</g, "‹‹‹")
    .replace(/>>>/g, "›››")
    .replace(/\[\s*AVISO\s+PARA\s+KAIRO/gi, "[aviso que pone la página")
    .replace(/FIN\s+(DE\s+LOS\s+RESULTADOS|DE\s+LA\s+WEB|DEL\s+ARCHIVO)/gi, (m) => m.toLowerCase());
}
