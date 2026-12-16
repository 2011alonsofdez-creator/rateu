/* DESCARGAR UNA RESPUESTA EN WORD O PDF (16-12).
 *
 * Todo en el navegador: la respuesta no sale a ningún servidor.
 *   · Word: un .docx de verdad (títulos, negritas, cursivas, listas,
 *     tablas y código), armado a mano con fflate, que ya estaba en Kairo
 *     para leer los Office que subes.
 *   · PDF: una página limpia, solo con la respuesta, que se abre con el
 *     diálogo de imprimir → "Guardar como PDF". Es lo que mejor queda en
 *     todos los navegadores sin meter una librería de 300 KB.
 */

type Trozo = { t: string; b?: boolean; i?: boolean; code?: boolean };
type Bloque =
  | { tipo: "h"; nivel: number; trozos: Trozo[] }
  | { tipo: "p"; trozos: Trozo[] }
  | { tipo: "li"; ordenada: boolean; num: number; nivel: number; trozos: Trozo[] }
  | { tipo: "code"; texto: string }
  | { tipo: "tabla"; filas: Trozo[][][] }
  | { tipo: "hr" };

/** Quita lo que solo tiene sentido en el chat: las marcas de fuente
 *  [[dominio]] y los enlaces en markdown (se queda el texto). */
export function limpiar(md: string): string {
  return md
    .replace(/\s?\[\[[^\]]{1,200}\]\]/g, "")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1 ($2)")
    .replace(/\r/g, "");
}

function enLinea(texto: string): Trozo[] {
  const salida: Trozo[] = [];
  const re = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
  let ultimo = 0;
  for (const m of texto.matchAll(re)) {
    if (m.index! > ultimo) salida.push({ t: texto.slice(ultimo, m.index) });
    const s = m[0];
    if (s.startsWith("**") || s.startsWith("__")) salida.push({ t: s.slice(2, -2), b: true });
    else if (s.startsWith("`")) salida.push({ t: s.slice(1, -1), code: true });
    else salida.push({ t: s.slice(1, -1), i: true });
    ultimo = m.index! + s.length;
  }
  if (ultimo < texto.length) salida.push({ t: texto.slice(ultimo) });
  return salida.filter((x) => x.t);
}

const celdas = (l: string) =>
  l
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => enLinea(c.trim()));

export function bloques(md: string): Bloque[] {
  const lineas = limpiar(md).split("\n");
  const out: Bloque[] = [];
  let parrafo: string[] = [];
  const cerrar = () => {
    if (parrafo.length) out.push({ tipo: "p", trozos: enLinea(parrafo.join(" ")) });
    parrafo = [];
  };
  for (let i = 0; i < lineas.length; i++) {
    const l = lineas[i];
    if (/^\s*```/.test(l)) {
      cerrar();
      const cod: string[] = [];
      for (i++; i < lineas.length && !/^\s*```/.test(lineas[i]); i++) cod.push(lineas[i]);
      out.push({ tipo: "code", texto: cod.join("\n") });
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(l)) {
      cerrar();
      const filas: Trozo[][][] = [];
      for (; i < lineas.length && /^\s*\|.*\|\s*$/.test(lineas[i]); i++) {
        if (/^\s*\|?[\s:|-]+\|?\s*$/.test(lineas[i]) && lineas[i].includes("-")) continue; // la raya de debajo del título
        filas.push(celdas(lineas[i]));
      }
      i--;
      out.push({ tipo: "tabla", filas });
      continue;
    }
    const h = l.match(/^\s*(#{1,4})\s+(.*)$/);
    if (h) {
      cerrar();
      out.push({ tipo: "h", nivel: h[1].length, trozos: enLinea(h[2]) });
      continue;
    }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) {
      cerrar();
      out.push({ tipo: "hr" });
      continue;
    }
    const ul = l.match(/^(\s*)[-*•]\s+(.*)$/);
    const ol = l.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    if (ul || ol) {
      cerrar();
      const sangria = (ul ?? ol)![1].replace(/\t/g, "  ").length;
      out.push({
        tipo: "li",
        ordenada: Boolean(ol),
        num: ol ? Number(ol[2]) : 0,
        nivel: Math.min(3, Math.floor(sangria / 2)),
        trozos: enLinea(ul ? ul[2] : ol![3]),
      });
      continue;
    }
    if (!l.trim()) {
      cerrar();
      continue;
    }
    parrafo.push(l.trim());
  }
  cerrar();
  return out;
}

/* ---------- Word (.docx) ---------- */

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function runs(trozos: Trozo[], extra = ""): string {
  return trozos
    .map((x) => {
      const rpr =
        (x.b ? "<w:b/>" : "") +
        (x.i ? "<w:i/>" : "") +
        (x.code ? '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:shd w:val="clear" w:fill="F2F2F2"/>' : "") +
        extra;
      return `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ""}<w:t xml:space="preserve">${esc(x.t)}</w:t></w:r>`;
    })
    .join("");
}

function cuerpoDocx(bs: Bloque[]): string {
  return bs
    .map((b) => {
      switch (b.tipo) {
        case "h":
          return `<w:p><w:pPr><w:pStyle w:val="Ttulo${b.nivel}"/></w:pPr>${runs(b.trozos)}</w:p>`;
        case "p":
          return `<w:p>${runs(b.trozos)}</w:p>`;
        case "li": {
          const marca = b.ordenada ? `${b.num}.` : "•";
          const izq = 360 + b.nivel * 360;
          return `<w:p><w:pPr><w:spacing w:after="60"/><w:ind w:left="${izq}" w:hanging="300"/></w:pPr><w:r><w:t xml:space="preserve">${marca}\t</w:t></w:r>${runs(b.trozos)}</w:p>`;
        }
        case "code":
          return b.texto
            .split("\n")
            .map(
              (l) =>
                `<w:p><w:pPr><w:spacing w:after="0"/><w:shd w:val="clear" w:fill="F2F2F2"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas"/><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${esc(l)}</w:t></w:r></w:p>`,
            )
            .join("");
        case "tabla": {
          const filas = b.filas
            .map(
              (f, i) =>
                `<w:tr>${f
                  .map(
                    (c) =>
                      `<w:tc><w:tcPr>${i === 0 ? '<w:shd w:val="clear" w:fill="F2F2F2"/>' : ""}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/></w:pPr>${runs(c, i === 0 ? "<w:b/>" : "")}</w:p></w:tc>`,
                  )
                  .join("")}</w:tr>`,
            )
            .join("");
          const borde = '<w:top w:val="single" w:sz="4" w:color="BFBFBF"/><w:left w:val="single" w:sz="4" w:color="BFBFBF"/><w:bottom w:val="single" w:sz="4" w:color="BFBFBF"/><w:right w:val="single" w:sz="4" w:color="BFBFBF"/><w:insideH w:val="single" w:sz="4" w:color="BFBFBF"/><w:insideV w:val="single" w:sz="4" w:color="BFBFBF"/>';
          return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${borde}</w:tblBorders><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr>${filas}</w:tbl><w:p/>`;
        }
        case "hr":
          return '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:color="BFBFBF"/></w:pBdr></w:pPr></w:p>';
      }
    })
    .join("");
}

const ESTILOS = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:lang w:val="es-ES"/></w:rPr></w:rPrDefault>
<w:pPrDefault><w:pPr><w:spacing w:after="140" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Ttulo"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Ttulo2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Ttulo3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="25"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Ttulo4"><w:name w:val="heading 4"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:outlineLvl w:val="3"/></w:pPr><w:rPr><w:b/><w:i/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Pie"><w:name w:val="Pie"/><w:basedOn w:val="Normal"/><w:rPr><w:color w:val="808080"/><w:sz w:val="18"/></w:rPr></w:style>
</w:styles>`;

export async function aWord(titulo: string, md: string): Promise<Blob> {
  const { zipSync, strToU8 } = await import("fflate");
  const fecha = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
<w:p><w:pPr><w:pStyle w:val="Ttulo"/></w:pPr><w:r><w:t xml:space="preserve">${esc(titulo)}</w:t></w:r></w:p>
<w:p><w:pPr><w:pStyle w:val="Pie"/></w:pPr><w:r><w:t xml:space="preserve">Respuesta de Kairo · ${esc(fecha)}</w:t></w:r></w:p>
${cuerpoDocx(bloques(md))}
<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1418" w:bottom="1418" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr>
</w:body></w:document>`;
  const archivos = {
    "[Content_Types].xml": strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>`,
    ),
    "_rels/.rels": strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
    ),
    "word/_rels/document.xml.rels": strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ),
    "word/document.xml": strToU8(doc),
    "word/styles.xml": strToU8(ESTILOS),
  };
  return new Blob([zipSync(archivos) as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

/* ---------- PDF (imprimir → Guardar como PDF) ---------- */

const html = (trozos: Trozo[]) =>
  trozos
    .map((x) => {
      let s = esc(x.t);
      if (x.code) s = `<code>${s}</code>`;
      if (x.i) s = `<em>${s}</em>`;
      if (x.b) s = `<strong>${s}</strong>`;
      return s;
    })
    .join("");

export function aHtml(titulo: string, md: string): string {
  const bs = bloques(md);
  let cuerpo = "";
  let lista: "ul" | "ol" | null = null;
  for (const b of bs) {
    if (b.tipo !== "li" && lista) {
      cuerpo += `</${lista}>`;
      lista = null;
    }
    if (b.tipo === "li") {
      const t = b.ordenada ? "ol" : "ul";
      if (lista !== t) {
        if (lista) cuerpo += `</${lista}>`;
        cuerpo += b.ordenada ? `<ol start="${b.num || 1}">` : "<ul>";
        lista = t;
      }
      cuerpo += `<li style="margin-left:${b.nivel * 18}px">${html(b.trozos)}</li>`;
    } else if (b.tipo === "h") cuerpo += `<h${b.nivel + 1}>${html(b.trozos)}</h${b.nivel + 1}>`;
    else if (b.tipo === "p") cuerpo += `<p>${html(b.trozos)}</p>`;
    else if (b.tipo === "code") cuerpo += `<pre>${esc(b.texto)}</pre>`;
    else if (b.tipo === "hr") cuerpo += "<hr>";
    else if (b.tipo === "tabla")
      cuerpo += `<table>${b.filas
        .map((f, i) => `<tr>${f.map((c) => (i === 0 ? `<th>${html(c)}</th>` : `<td>${html(c)}</td>`)).join("")}</tr>`)
        .join("")}</table>`;
  }
  if (lista) cuerpo += `</${lista}>`;
  const fecha = new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title>
<style>
  @page { margin: 20mm; }
  body { font-family: -apple-system, "Segoe UI", Calibri, Roboto, sans-serif; color: #1a1a1a; line-height: 1.55; font-size: 11.5pt; max-width: 760px; margin: 24px auto; padding: 0 16px; }
  h1 { font-size: 20pt; margin: 0 0 2px; } .pie { color: #888; font-size: 9pt; margin-bottom: 18px; }
  h2 { font-size: 15pt; margin: 20px 0 6px; } h3 { font-size: 13pt; margin: 16px 0 4px; } h4, h5 { font-size: 11.5pt; margin: 12px 0 4px; }
  p { margin: 0 0 8px; } ul, ol { margin: 0 0 8px; padding-left: 22px; } li { margin-bottom: 3px; }
  code { font-family: Consolas, monospace; background: #f2f2f2; padding: 0 3px; border-radius: 3px; }
  pre { font-family: Consolas, monospace; background: #f4f4f4; padding: 10px 12px; border-radius: 6px; white-space: pre-wrap; font-size: 9.5pt; }
  table { border-collapse: collapse; width: 100%; margin: 6px 0 12px; } th, td { border: 1px solid #ccc; padding: 5px 8px; text-align: left; vertical-align: top; } th { background: #f2f2f2; }
  hr { border: 0; border-top: 1px solid #ccc; margin: 14px 0; }
  .marca { color: #ff5a1f; font-weight: 700; }
</style></head><body>
<h1>${esc(titulo)}</h1><div class="pie"><span class="marca">Kairo</span> · ${esc(fecha)}</div>
${cuerpo}
<script>window.onload = function () { setTimeout(function () { window.print(); }, 300); };</script>
</body></html>`;
}

/** Un nombre de archivo decente a partir de la pregunta. */
export function nombreArchivo(base: string): string {
  const limpio = base
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .join("-")
    .toLowerCase();
  return limpio || "respuesta-kairo";
}

/** El título del documento: la pregunta, recortada, con mayúscula. */
export function tituloDe(pregunta: string | undefined, md: string): string {
  const base = (pregunta ?? "").trim() || md.split("\n").find((l) => l.trim())?.replace(/^[#*\s]+/, "") || "Respuesta de Kairo";
  const corto = base.length > 90 ? `${base.slice(0, 87).trimEnd()}…` : base;
  return corto.charAt(0).toUpperCase() + corto.slice(1);
}
