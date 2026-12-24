import type { MetadataRoute } from "next";

/* Las páginas públicas de Kairo, para el buscador.
 *
 * Solo las que se pueden ver sin cuenta. Meter aquí las de dentro
 * sería contradecir a robots.ts, y un sitemap que apunta a páginas que
 * no se pueden abrir resta en vez de sumar. */
export default function sitemap(): MetadataRoute.Sitemap {
  const sitio = "https://kairo-six-lemon.vercel.app";
  const hoy = new Date();

  return [
    { url: `${sitio}/`, lastModified: hoy, changeFrequency: "weekly", priority: 1 },
    { url: `${sitio}/precios`, lastModified: hoy, changeFrequency: "monthly", priority: 0.8 },
    /* Páginas de intención: una por problema que resuelve Kairo. No son
       de producto, son la respuesta a lo que alguien escribe en Google
       cuando le acaba de pasar. Se añaden aquí a medida que existan. */
    { url: `${sitio}/multas`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/cartas-de-hacienda`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/contratos`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/crear-una-app`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/sin-suscripcion`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/avisos-de-plazos`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    /* La séptima, del 24-12: la primera de una función de esta misma
       semana. Ver app/estudio-con-ia/page.tsx. */
    { url: `${sitio}/estudio-con-ia`, lastModified: hoy, changeFrequency: "monthly", priority: 0.9 },
    { url: `${sitio}/legal`, lastModified: hoy, changeFrequency: "yearly", priority: 0.3 },
    /* Los documentos legales, uno por página, a medida que se escriben.
       El primero es el de cookies (04-11): es el único de los cuatro que
       se puede redactar entero leyendo el código. */
    { url: `${sitio}/legal/cookies`, lastModified: hoy, changeFrequency: "yearly", priority: 0.3 },
    { url: `${sitio}/legal/privacidad`, lastModified: hoy, changeFrequency: "yearly", priority: 0.3 },
    { url: `${sitio}/legal/terminos`, lastModified: hoy, changeFrequency: "yearly", priority: 0.3 },
  ];
}
