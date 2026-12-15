/* WORD, EXCEL Y POWERPOINT, LEÍDOS AQUÍ EN EL NAVEGADOR (15-12).
 *
 * Un .docx, un .xlsx o un .pptx son un .zip con XML dentro. Se abren
 * aquí, se saca el texto y viajan como texto normal: el servidor y los
 * modelos no tienen que saber nada de Office, y un Excel de 10 MB se
 * queda en unas pocas decenas de KB de letras.
 *
 * Lo que se pierde son las imágenes y el formato (colores, negritas).
 * Lo que importa —el texto, las tablas, las diapositivas en orden y las
 * celdas de cada hoja— llega entero. Los formatos viejos (.doc, .xls,
 * .ppt) son binarios y no se pueden leer así: se rechazan con un aviso.
 *
 * La librería del zip (fflate) se carga solo cuando hace falta. */

export const TIPOS_OFFICE = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  odt: "application/vnd.oasis.opendocument.text",
} as const;

export const esOffice = (tipo: string) => (Object.values(TIPOS_OFFICE) as string[]).includes(tipo);

/** Un zip con miles de archivos o que descomprime a gigas no es un documento. */
const MAX_DESCOMPRIMIDO = 60 * 1024 * 1024;
const MAX_LETRAS = 400_000;

async function abrirZip(archivo: File): Promise<Record<string, Uint8Array>> {
  const { unzip } = await import("fflate");
  const bytes = new Uint8Array(await archivo.arrayBuffer());
  let total = 0;
  return new Promise((ok, mal) =>
    unzip(
      bytes,
      {
        // Solo los XML que hacen falta: las fotos de dentro, ni se tocan.
        filter: (f) => {
          if (!/\.xml$/i.test(f.name)) return false;
          total += f.originalSize;
          return total <= MAX_DESCOMPRIMIDO;
        },
      },
      (err, datos) => (err ? mal(err) : ok(datos)),
    ),
  );
}

function xml(datos: Uint8Array | undefined): Document | null {
  if (!datos) return null;
  const doc = new DOMParser().parseFromString(new TextDecoder().decode(datos), "application/xml");
  return doc.getElementsByTagName("parsererror").length ? null : doc;
}

/** Las etiquetas con prefijo (w:p, a:t…) se buscan por su nombre local. */
const todas = (raiz: Document | Element, nombre: string) =>
  [...raiz.getElementsByTagName("*")].filter((e) => e.localName === nombre);

const numero = (ruta: string) => Number(ruta.match(/(\d+)\.xml$/)?.[1] ?? 0);

function textoParrafo(p: Element): string {
  let linea = "";
  for (const n of [...p.getElementsByTagName("*")]) {
    if (n.localName === "t") linea += n.textContent ?? "";
    else if (n.localName === "tab") linea += "\t";
    else if (n.localName === "br") linea += "\n";
  }
  return linea;
}

function deWord(zip: Record<string, Uint8Array>): string {
  const doc = xml(zip["word/document.xml"]);
  const cuerpo = doc ? todas(doc, "body")[0] : null;
  if (!cuerpo) return "";
  const lineas: string[] = [];
  for (const hijo of [...cuerpo.children]) {
    if (hijo.localName === "p") lineas.push(textoParrafo(hijo));
    else if (hijo.localName === "tbl") {
      // Cada fila de la tabla en una línea: "celda | celda | celda".
      for (const fila of todas(hijo, "tr")) {
        const celdas = [...fila.children]
          .filter((c) => c.localName === "tc")
          .map((c) => todas(c, "p").map(textoParrafo).join(" ").trim());
        lineas.push(`| ${celdas.join(" | ")} |`);
      }
      lineas.push("");
    }
  }
  return lineas.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

function dePowerPoint(zip: Record<string, Uint8Array>): string {
  const diapositivas = Object.keys(zip)
    .filter((r) => /^ppt\/slides\/slide\d+\.xml$/i.test(r))
    .sort((a, b) => numero(a) - numero(b));
  const partes: string[] = [];
  diapositivas.forEach((ruta, i) => {
    const doc = xml(zip[ruta]);
    if (!doc) return;
    const parrafos = todas(doc, "p")
      .map((p) => todas(p, "t").map((t) => t.textContent ?? "").join(""))
      .filter((l) => l.trim());
    // Las notas del orador, si las hay, también cuentan.
    const notas = xml(zip[`ppt/notesSlides/notesSlide${numero(ruta)}.xml`]);
    const deNotas = notas
      ? todas(notas, "p")
          .map((p) => todas(p, "t").map((t) => t.textContent ?? "").join(""))
          .filter((l) => l.trim() && !/^\d+$/.test(l.trim()))
      : [];
    partes.push(
      `--- Diapositiva ${i + 1} ---\n${parrafos.join("\n")}${deNotas.length ? `\n(Notas: ${deNotas.join(" ")})` : ""}`,
    );
  });
  return partes.join("\n\n").trim();
}

function columna(ref: string): number {
  const letras = ref.match(/^[A-Z]+/i)?.[0].toUpperCase() ?? "A";
  let n = 0;
  for (const c of letras) n = n * 26 + (c.charCodeAt(0) - 64);
  return n - 1;
}

function deExcel(zip: Record<string, Uint8Array>): string {
  const compartidas = xml(zip["xl/sharedStrings.xml"]);
  const textos = compartidas
    ? todas(compartidas, "si").map((si) => todas(si, "t").map((t) => t.textContent ?? "").join(""))
    : [];

  // Los nombres de las hojas, en su orden, desde el libro.
  const libro = xml(zip["xl/workbook.xml"]);
  const nombres = libro ? todas(libro, "sheet").map((s) => s.getAttribute("name") ?? "") : [];

  const hojas = Object.keys(zip)
    .filter((r) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(r))
    .sort((a, b) => numero(a) - numero(b));

  const partes: string[] = [];
  hojas.forEach((ruta, i) => {
    const doc = xml(zip[ruta]);
    if (!doc) return;
    const filas: string[] = [];
    for (const fila of todas(doc, "row")) {
      const celdas: string[] = [];
      for (const c of todas(fila, "c")) {
        const col = columna(c.getAttribute("r") ?? "A");
        const tipo = c.getAttribute("t");
        const v = todas(c, "v")[0]?.textContent ?? "";
        let valor = v;
        if (tipo === "s") valor = textos[Number(v)] ?? "";
        else if (tipo === "inlineStr") valor = todas(c, "t").map((t) => t.textContent ?? "").join("");
        else if (tipo === "b") valor = v === "1" ? "VERDADERO" : "FALSO";
        while (celdas.length < col) celdas.push("");
        celdas[col] = /[;"\n]/.test(valor) ? `"${valor.replace(/"/g, '""')}"` : valor;
      }
      if (celdas.some((x) => x !== "")) filas.push(celdas.join(";"));
      if (filas.length >= 5000) {
        filas.push("[…la hoja sigue: solo se han leído las primeras 5.000 filas]");
        break;
      }
    }
    partes.push(`--- Hoja «${nombres[i] || `Hoja ${i + 1}`}» (columnas separadas por ;) ---\n${filas.join("\n")}`);
  });
  return partes.join("\n\n").trim();
}

function deOdt(zip: Record<string, Uint8Array>): string {
  const doc = xml(zip["content.xml"]);
  if (!doc) return "";
  return todas(doc, "p")
    .concat(todas(doc, "h"))
    .map((p) => p.textContent ?? "")
    .join("\n")
    .trim();
}

/** El texto de un Word, Excel, PowerPoint u ODT, o null si no se puede. */
export async function textoDeOffice(archivo: File, tipo: string): Promise<string | null> {
  try {
    const zip = await abrirZip(archivo);
    const texto =
      tipo === TIPOS_OFFICE.docx
        ? deWord(zip)
        : tipo === TIPOS_OFFICE.xlsx
          ? deExcel(zip)
          : tipo === TIPOS_OFFICE.pptx
            ? dePowerPoint(zip)
            : deOdt(zip);
    if (!texto.trim()) return null;
    return texto.length > MAX_LETRAS ? `${texto.slice(0, MAX_LETRAS)}\n[…el documento sigue, pero se ha cortado aquí por tamaño]` : texto;
  } catch {
    return null;
  }
}
