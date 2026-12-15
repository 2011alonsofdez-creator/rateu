/* Kairo como app (15-12). Este service worker NO guarda la web en caché
   (las respuestas y tu sesión siempre van frescas al servidor). Solo hace
   una cosa: si abres Kairo sin internet, en vez de la pantalla del
   dinosaurio sale un aviso de Kairo diciendo que no hay conexión. */
const VERSION = "kairo-sw-1";
const SIN_RED = "/sin-conexion.html";

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll([SIN_RED, "/app/icono-192.png"])).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  // Solo las navegaciones (abrir una pantalla). Las API, imágenes y lo demás, ni se tocan.
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(() => caches.match(SIN_RED)));
});
