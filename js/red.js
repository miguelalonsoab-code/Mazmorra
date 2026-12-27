/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon - conexion para el cooperativo online.
 * Dos transportes con la misma forma de uso:
 *  - Firebase Realtime Database [el real]: se carga solo al entrar al modo online.
 *  - Local [pruebas]: dos pestanas del mismo navegador comparten las salas por BroadcastChannel.
 * Las rutas son como "salas/K7QD/estado". Cada funcion devuelve una promesa o una forma de dejar de escuchar.
 */
(function () {
  "use strict";
  const SDK = ["vendor/firebase/firebase-app-compat.js", "vendor/firebase/firebase-auth-compat.js",
    "vendor/firebase/firebase-database-compat.js"];

  function cargarScript(src) {
    return new Promise((ok, mal) => {
      if (document.querySelector(`script[data-sdk="${src}"]`)) return ok();
      const el = document.createElement("script");
      el.src = src;
      el.dataset.sdk = src;
      el.onload = ok;
      el.onerror = () => mal(new Error("No se pudo cargar " + src));
      document.head.appendChild(el);
    });
  }

  /* ------------------------------------------------------------ FIREBASE */
  function transporteFirebase(config) {
    let db = null;
    const cuenta = () => window.firebase.auth();
    const quien = (u) => (u && !u.isAnonymous ? { uid: u.uid, nombre: String(u.displayName || "").split(" ")[0].slice(0, 20) } : null);
    /* 0.26: espera a saber si ya habia una sesion [Firebase la lee del disco]. Entrar como anonimo antes de eso cerraria la de Google */
    async function cargar() {
      for (const src of SDK) await cargarScript(src);
      const fb = window.firebase;
      if (!fb.apps.length) { fb.initializeApp(config); cuenta().languageCode = "es"; }
      db = fb.database();
      await new Promise((ok) => { const fin = cuenta().onAuthStateChanged(() => { setTimeout(() => fin(), 0); ok(); }, ok); });
    }
    return {
      tipo: "firebase",
      cargar,
      async iniciar() {
        await cargar();
        const cred = cuenta().currentUser ? { user: cuenta().currentUser } : await cuenta().signInAnonymously();
        return cred.user.uid;
      },
      /* cuenta de Google [para la nube]; la sala usa la misma si esta abierta */
      usuario: () => quien(cuenta().currentUser),
      entrarGoogle() {
        const g = new window.firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" });
        return cuenta().signInWithPopup(g).then((r) => quien(r.user));
      },
      salir: () => cuenta().signOut(),
      ahora: () => window.firebase.database.ServerValue.TIMESTAMP,
      /* fn recibe lo que hay y devuelve lo nuevo, o undefined para no tocar nada */
      transaccion: (ruta, fn) => db.ref(ruta).transaction(fn, undefined, false).then((r) => ({ hecho: r.committed, valor: r.snapshot.val() })),
      leer: (ruta) => db.ref(ruta).get().then((snap) => snap.val()),
      escribir: (ruta, valor) => db.ref(ruta).set(valor),
      borrar: (ruta) => db.ref(ruta).remove(),
      escuchar(ruta, cb) {
        const ref = db.ref(ruta);
        const h = (snap) => cb(snap.val());
        ref.on("value", h);
        return () => ref.off("value", h);
      },
      /* Escribe solo si la ruta esta vacia [para reclamar una sala o el puesto de invitado] */
      reclamar: (ruta, valor) => db.ref(ruta).transaction((actual) => (actual === null ? valor : undefined))
        .then((r) => r.committed),
      alDesconectar: (ruta, valor) => (valor === null ? db.ref(ruta).onDisconnect().remove() : db.ref(ruta).onDisconnect().set(valor)),
      conexion(cb) {
        const ref = db.ref(".info/connected");
        const h = (snap) => cb(!!snap.val());
        ref.on("value", h);
        return () => ref.off("value", h);
      },
    };
  }

  /* ------------------------------------------------------------ LOCAL [pruebas en el mismo navegador] */
  function transporteLocal() {
    const CLAVE = "md_red_local";
    const canal = "BroadcastChannel" in window ? new BroadcastChannel("md_red") : null;
    const oyentes = [];
    const alSalir = [];
    const uid = "local-" + Math.random().toString(36).slice(2, 10);
    const arbol = () => { try { return JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { return {}; } };
    const partes = (ruta) => ruta.split("/").filter(Boolean);
    function obtener(t, ruta) {
      return partes(ruta).reduce((n, p) => (n && typeof n === "object" && p in n ? n[p] : null), t);
    }
    function poner(ruta, valor) {
      const t = arbol();
      const ps = partes(ruta);
      let n = t;
      ps.slice(0, -1).forEach((p) => { if (!n[p] || typeof n[p] !== "object") n[p] = {}; n = n[p]; });
      if (valor === null) delete n[ps[ps.length - 1]];
      else n[ps[ps.length - 1]] = JSON.parse(JSON.stringify(valor));
      localStorage.setItem(CLAVE, JSON.stringify(t));
      avisar();
    }
    function avisar() {
      if (canal) canal.postMessage("cambio");
      setTimeout(revisar, 0);
    }
    function revisar() {
      const t = arbol();
      oyentes.forEach((o) => {
        const v = obtener(t, o.ruta);
        const txt = JSON.stringify(v);
        if (txt !== o.ultimo) { o.ultimo = txt; o.cb(v === undefined ? null : v); }
      });
    }
    if (canal) canal.onmessage = revisar;
    window.addEventListener("storage", (ev) => { if (ev.key === CLAVE) revisar(); });
    window.addEventListener("pagehide", () => { alSalir.forEach(([ruta, valor]) => poner(ruta, valor)); });
    return {
      tipo: "local",
      iniciar: async () => uid,
      leer: async (ruta) => obtener(arbol(), ruta),
      escribir: async (ruta, valor) => poner(ruta, valor),
      borrar: async (ruta) => poner(ruta, null),
      escuchar(ruta, cb) {
        const o = { ruta, cb, ultimo: undefined };
        oyentes.push(o);
        setTimeout(revisar, 0);
        return () => { const i = oyentes.indexOf(o); if (i >= 0) oyentes.splice(i, 1); };
      },
      async reclamar(ruta, valor) {
        if (obtener(arbol(), ruta) !== null) return false;
        poner(ruta, valor);
        return true;
      },
      alDesconectar: async (ruta, valor) => { alSalir.push([ruta, valor]); },
      conexion(cb) { setTimeout(() => cb(true), 0); return () => {}; },
    };
  }

  /* Firebase si hay configuracion; el local solo si la direccion lleva ?red=local */
  function crear() {
    const cfg = window.MD_FIREBASE_CONFIG;
    if (/[?&]red=local\b/.test(location.search)) return transporteLocal();
    if (cfg && cfg.apiKey && cfg.databaseURL) return transporteFirebase(cfg);
    return null;
  }

  window.MD_RED = { crear, transporteLocal };
})();
