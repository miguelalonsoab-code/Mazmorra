/* Service worker: guarda el juego en el celular para que funcione sin internet.
 * Al publicar una version nueva, cambia CACHE para que los celulares la descarguen. */
const CACHE = "mazmorra-web-0.31";
// los cantos pesan: se guardan la primera vez que suenan y no se borran al cambiar de version
const VOCES = "mazmorra-voces-1";
const ARCHIVOS = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "css/estilos.css",
  "js/datos.js",
  "js/firebase-config.js",
  "js/red.js",
  "js/motor.js",
  "js/arte_equipo.js",
  "js/arte_heroes.js",
  "js/arte_salones.js",
  "js/arte_ciudadela.js",
  "js/arte_ashkar.js",
  "js/arte_puerta.js",
  "js/arte_pasillo.js",
  "js/arte.js",
  "js/arte_iconos.js",
  "js/letras.js",
  "js/musica.js",
  "js/sonido.js",
  "js/escena.js",
  "js/nube.js",
  "js/tutorial.js",
  "js/ui.js",
  "js/app.js",
  "fuentes/grenze-gotisch-latin-600-normal.woff2",
  "fuentes/atkinson-hyperlegible-latin-400-normal.woff2",
  "fuentes/atkinson-hyperlegible-latin-700-normal.woff2",
  "fuentes/ibm-plex-mono-latin-400-normal.woff2",
  "fuentes/ibm-plex-mono-latin-600-normal.woff2",
  "iconos/icono-192.png",
  "iconos/icono-512.png",
  "vendor/firebase/firebase-app-compat.js",
  "vendor/firebase/firebase-auth-compat.js",
  "vendor/firebase/firebase-database-compat.js",
];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches.keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE && k !== VOCES).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la copia guardada [rapido y sin conexion]; si no esta, la red.
// Firebase y cualquier otro sitio no pasan por aqui. La configuracion de Firebase va primero por la red,
// para que al pegarla y subirla los celulares la reciban sin esperar a una version nueva.
self.addEventListener("fetch", (ev) => {
  if (ev.request.method !== "GET") return;
  const url = new URL(ev.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/js/firebase-config.js")) {
    ev.respondWith(fetch(ev.request).then((r) => {
      const copia = r.clone();
      caches.open(CACHE).then((c) => c.put(ev.request, copia));
      return r;
    }).catch(() => caches.match(ev.request)));
    return;
  }
  if (url.pathname.includes("/voces/")) {
    ev.respondWith(caches.match(ev.request).then((r) => r || fetch(ev.request).then((n) => {
      if (n.ok) { const copia = n.clone(); caches.open(VOCES).then((c) => c.put(ev.request, copia)); }
      return n;
    })));
    return;
  }
  ev.respondWith(caches.match(ev.request).then((r) => r || fetch(ev.request)));
});
