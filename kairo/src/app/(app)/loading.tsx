/* LO QUE SE VE NADA MÁS PULSAR (8-12).
 *
 * Sin esto, al pulsar "Code" o "Gist" no pasaba nada en pantalla hasta
 * que el servidor contestaba, y parecía que Kairo se había quedado
 * colgado. Con este archivo Next.js cambia de pantalla AL INSTANTE y
 * enseña esta silueta mientras llega el resto, que suele ser una
 * fracción de segundo. La barra lateral no se toca: solo la zona de la
 * derecha. */
export default function Cargando() {
  return (
    <div className="mx-auto w-full max-w-3xl animate-pulse px-4 pt-10" aria-busy="true" aria-label="Cargando">
      <div className="h-7 w-48 rounded-lg bg-panel-hi" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-panel" />
      <div className="mt-8 space-y-3">
        <div className="h-24 rounded-2xl border border-line bg-panel" />
        <div className="h-24 rounded-2xl border border-line bg-panel" />
        <div className="h-24 rounded-2xl border border-line bg-panel" />
      </div>
    </div>
  );
}
