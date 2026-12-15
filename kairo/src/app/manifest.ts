import type { MetadataRoute } from "next";

/* KAIRO COMO APP (15-12). Con esto el navegador ofrece "Instalar Kairo"
   y se queda con su icono en el móvil o el ordenador, a pantalla
   completa, sin la barra del navegador. Abre directamente el chat. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/chat",
    name: "Kairo — Tu asistente, hecho en España",
    short_name: "Kairo",
    description: "Tu asistente de IA hecho en España: pregunta, sube fotos y PDF, pega enlaces y resuelve papeles.",
    start_url: "/chat",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    orientation: "any",
    background_color: "#090a0d",
    theme_color: "#090a0d",
    lang: "es-ES",
    dir: "ltr",
    categories: ["productivity", "education", "utilities"],
    icons: [
      { src: "/app/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app/icono-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Nuevo chat", short_name: "Chat", url: "/chat", icons: [{ src: "/app/icono-192.png", sizes: "192x192" }] },
      { name: "Paperwork", short_name: "Papeles", url: "/paperwork", icons: [{ src: "/app/icono-192.png", sizes: "192x192" }] },
    ],
  };
}
