import type { Resultado } from "./web-libre";

/* FICHAS DE LIBROS (19-12).
 *
 * "mala luna libro" contestó que era de Elvira Sastre y se inventó el
 * argumento: los buscadores no trajeron nada y el modelo rellenó de
 * memoria. Es de Rosa Huertas. Para libros hay bases de datos abiertas
 * que dicen autor, editorial, año y sinopsis sin inventarse nada:
 *   - Google Books (sin clave, o con GOOGLE_BOOKS_KEY si un día hace falta)
 *   - Open Library (de Internet Archive, sin clave)
 * Se piden las dos a la vez; si hay varios libros con el mismo título
 * (pasa: hay dos "Mala luna"), se dan todos y el modelo lo dice. */

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** ¿El título es el buscado? Todas las palabras clave del título buscado tienen que estar. */
const casa = (titulo: string, clave: string[]) => {
  const t = norm(titulo);
  const hacen = Math.min(2, clave.length);
  return clave.filter((w) => t.includes(norm(w))).length >= hacen;
};

type Libro = { titulo: string; autores: string[]; editorial?: string; anio?: string; paginas?: number; sinopsis?: string; temas?: string[]; url: string; dominio: string };

async function googleBooks(tema: string, plazo: number): Promise<Libro[]> {
  const clave = process.env.GOOGLE_BOOKS_KEY?.trim();
  const q = new URLSearchParams({ q: tema, maxResults: "8", printType: "books", ...(clave ? { key: clave } : {}) });
  const r = await fetch(`https://www.googleapis.com/books/v1/volumes?${q}`, { signal: AbortSignal.timeout(plazo), cache: "no-store" });
  if (!r.ok) return [];
  const j = (await r.json()) as {
    items?: {
      volumeInfo?: {
        title?: string;
        subtitle?: string;
        authors?: string[];
        publisher?: string;
        publishedDate?: string;
        description?: string;
        pageCount?: number;
        categories?: string[];
        infoLink?: string;
        language?: string;
      };
    }[];
  };
  return (j.items ?? []).flatMap((i) => {
    const v = i.volumeInfo;
    if (!v?.title) return [];
    return [{
      titulo: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
      autores: v.authors ?? [],
      editorial: v.publisher,
      anio: v.publishedDate?.slice(0, 4),
      paginas: v.pageCount,
      sinopsis: v.description?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
      temas: v.categories,
      url: v.infoLink ?? "https://books.google.com",
      dominio: "books.google.com",
    }];
  });
}

async function openLibrary(tema: string, plazo: number): Promise<Libro[]> {
  const q = new URLSearchParams({
    q: tema,
    limit: "6",
    fields: "key,title,subtitle,author_name,first_publish_year,publisher,number_of_pages_median,subject",
  });
  const ua = { "user-agent": "Kairo/1.0 (+https://github.com/2011alonsofdez-creator/rateu)" };
  const r = await fetch(`https://openlibrary.org/search.json?${q}`, { signal: AbortSignal.timeout(plazo), headers: ua, cache: "no-store" });
  if (!r.ok) return [];
  const j = (await r.json()) as {
    docs?: { key?: string; title?: string; subtitle?: string; author_name?: string[]; first_publish_year?: number; publisher?: string[]; number_of_pages_median?: number; subject?: string[] }[];
  };
  return (j.docs ?? []).flatMap((d) =>
    d.title && d.key
      ? [{
          titulo: d.subtitle ? `${d.title}: ${d.subtitle}` : d.title,
          autores: d.author_name ?? [],
          editorial: d.publisher?.[0],
          anio: d.first_publish_year ? String(d.first_publish_year) : undefined,
          paginas: d.number_of_pages_median,
          temas: d.subject?.slice(0, 6),
          url: `https://openlibrary.org${d.key}`,
          dominio: "openlibrary.org",
        }]
      : [],
  );
}

/** Las fichas de los libros que casan con el título buscado. Nunca lanza. */
export async function librosDe(tema: string, clave: string[], plazo: number): Promise<Resultado[]> {
  if (!tema.trim() || !clave.length) return [];
  const [g, o] = await Promise.all([googleBooks(tema, plazo).catch(() => []), openLibrary(tema, plazo).catch(() => [])]);
  // Uno por autor y título: Google repite ediciones del mismo libro.
  const vistos = new Map<string, Libro>();
  for (const l of [...g, ...o]) {
    if (!casa(l.titulo, clave)) continue;
    const llave = `${norm(l.titulo)}|${norm(l.autores[0] ?? "")}`;
    const ya = vistos.get(llave);
    // Se queda la ficha con más datos (la que trae sinopsis gana).
    if (!ya || (!ya.sinopsis && l.sinopsis)) vistos.set(llave, { ...ya, ...l, sinopsis: l.sinopsis ?? ya?.sinopsis });
  }
  return [...vistos.values()].slice(0, 4).map((l) => ({
    titulo: `«${l.titulo}»${l.autores.length ? ` de ${l.autores.join(", ")}` : ""} · ficha del libro`,
    url: l.url,
    dominio: l.dominio,
    texto: [
      `Libro «${l.titulo}»`,
      l.autores.length ? `autor/a: ${l.autores.join(", ")}` : "",
      l.editorial ? `editorial: ${l.editorial}` : "",
      l.anio ? `año: ${l.anio}` : "",
      l.paginas ? `${l.paginas} páginas` : "",
      l.temas?.length ? `temas: ${l.temas.join(", ")}` : "",
      l.sinopsis ? `\nSinopsis: ${l.sinopsis.slice(0, 1200)}` : "",
    ]
      .filter(Boolean)
      .join(" · "),
    fecha: null,
    leida: true,
  }));
}
