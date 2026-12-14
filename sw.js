/* Service worker: guarda el juego en el celular para que funcione sin internet.
 * Al publicar una version nueva, cambia CACHE para que los celulares la descarguen. */
const CACHE = "mazmorra-web-0.5.0";
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/estilos.css",
  "js/datos.js",
  "js/motor.js",
  "js/ui.js",
  "js/app.js",
  "fuentes/grenze-gotisch-latin-600-normal.woff2",
  "fuentes/ibm-plex-mono-latin-400-normal.woff2",
  "fuentes/ibm-plex-mono-latin-600-normal.woff2",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la copia guardada [rapido y sin conexion]; si no esta, la red.
self.addEventListener("fetch", (ev) => {
  if (ev.request.method !== "GET") return;
  ev.respondWith(caches.match(ev.request).then((r) => r || fetch(ev.request)));
});
