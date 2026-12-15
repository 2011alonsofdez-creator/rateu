import type { NextConfig } from "next";

/* Cabeceras de seguridad (1-12): que nadie meta Kairo dentro de otra
   web para engañar con clics, que el navegador no adivine tipos de
   archivo y que no se filtre la dirección completa al salir. */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // El service worker siempre fresco (15-12), para que una versión vieja no se quede pegada.
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          /* Sin plugins (object), sin cambiar la base de los enlaces y sin
             formularios que manden datos a webs raras (6-12). */
          {
            key: "Content-Security-Policy",
            value: "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self' https:",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(self), microphone=(self)" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
