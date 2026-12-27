/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* Service worker: guarda el juego en el celular para que funcione sin internet.
 * Al publicar una version nueva, cambia CACHE para que los celulares la descarguen. */
const CACHE = "mazmorra-web-0.32.4";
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
  "js/arte_ocho.js",
  "js/arte.js",
  "js/arte_iconos.js",
  "js/letras.js",
  "js/musica.js",
  "js/sonido.js",
  "js/escena.js",
  "js/nube.js",
  "js/tabla.js",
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
  /* 0.32: las canciones grabadas se guardan enteras, y al reproductor se le da el trozo que pide [el iPhone lo exige] */
  if (url.pathname.includes("/canciones/")) {
    ev.respondWith((async () => {
      const c = await caches.open(VOCES); let r = await c.match(url.pathname);
      if (!r) { r = await fetch(url.pathname); if (!r.ok || r.status !== 200) return r; await c.put(url.pathname, r.clone()); }
      const m = /bytes=(\d+)-(\d*)/.exec(ev.request.headers.get("range") || ""); if (!m) return r;
      const b = await r.blob(), a = +m[1], z = m[2] ? Math.min(+m[2], b.size - 1) : b.size - 1;
      return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${a}-${z}/${b.size}`, "Content-Length": String(z - a + 1), "Accept-Ranges": "bytes" } });
    })());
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
