/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - TABLA DE AMIGOS [0.32]
 * Un grupo de amigos comparte un codigo de 6 letras y ve los puntajes oficiales del desafio del dia.
 * En Firebase: tablas/<codigo>/creada, miembros/<id> = nombre, dias/<fecha>/<id> = { nom, p, piso, clase, gano, hora }, honor/<id> = numero [0.45], medallas/<id> = una cifra por jefe [0.48],
 *   jefes/<semana>/<id> = { nom, p, clase, rondas, vida, gano, hora } [0.56]: el unico puntaje que se puede mejorar.
 * Solo lee quien esta en la tabla, cada uno escribe lo suyo y un puntaje no se puede cambiar [lo cuidan las reglas].
 * Este archivo no toca la pantalla: avisa con alCambiar() y app.js dibuja. */
(function () {
  "use strict";
  const CLAVE = "md_tabla_v1", LETRAS = "ACDEFHJKLMNPRTUVWXY3479"; // { cod, nom, desde, enviados: { fecha: 1 } }
  let red = null, uid = "", dep = null, enCurso = null;
  const est = { fase: "nada", error: "", dias: {}, miembros: {}, honor: {}, sinHonor: false, medallas: {}, sinMedallas: false, jefe: [], sinJefe: false }; // nada | cargando | lista | error
  const leerMem = () => { try { const m = JSON.parse(localStorage.getItem(CLAVE) || "null"); return m && /^[A-Z0-9]{6}$/.test(m.cod) ? m : null; } catch (e) { return null; } };
  const ponerMem = (m) => { try { if (m) localStorage.setItem(CLAVE, JSON.stringify(m)); else localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } };
  const avisa = (o) => { Object.assign(est, o); if (dep) dep.alCambiar(); };
  const conTiempo = (p, ms = 12000) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error("tiempo")), ms))]);
  const sinPermiso = (e) => /permission.denied/i.test(((e && e.code) || "") + ((e && e.message) || ""));
  const porque = (e) => (e && e.propio ? e.message : sinPermiso(e) ? "Firebase no dio permiso. Si acabas de actualizar el juego, falta publicar las reglas nuevas." : "No se pudo conectar. Revisa tu internet; tu puntaje se envía la próxima vez.");
  const propio = (t) => Object.assign(new Error(t), { propio: true });
  const ruta = (cod, r) => `tablas/${cod}/${r}`;
  async function conectar() { if (uid) return; red = window.MD_RED.crear(); if (!red) throw propio("Falta configurar Firebase."); uid = await conTiempo(red.iniciar(), 20000); }
  /* de lunes a hoy */
  function semana(hoy) { const [a, m, d] = hoy.split("-").map(Number), x = new Date(a, m - 1, d), n = (x.getDay() + 6) % 7; return Array.from({ length: n + 1 }, (_, i) => dep.fecha(new Date(a, m - 1, d - n + i))); }

  /* manda los desafios oficiales terminados desde que entraste a la tabla. Un dia ya enviado no se repite */
  async function enviar(m) {
    const dias = dep.dias();
    for (const f of Object.keys(dias).filter((k) => k >= m.desde && !m.enviados[k] && !dias[k].sigue).sort().slice(-7)) {
      const d = dias[f];
      try { await conTiempo(red.escribir(ruta(m.cod, `dias/${f}/${uid}`), { nom: m.nom, p: d.p, piso: d.piso, clase: d.clase, gano: d.gano ? 1 : 0, hora: red.ahora ? red.ahora() : Date.now() })); }
      catch (e) { if (!sinPermiso(e)) throw e; const ya = await conTiempo(red.leer(ruta(m.cod, `dias/${f}/${uid}`))); if (!ya) throw e; } /* ya estaba enviado */
      m.enviados[f] = 1; ponerMem(m);
    }
  }
  /* 0.45: tu Honor total y el de los demas. Si las reglas nuevas no estan publicadas, la tabla sigue igual y solo falta el Honor */
  async function traerHonor(m) {
    try {
      const n = Math.max(0, Math.min(1000000, Math.floor(+dep.honor() || 0))); if (m.honor !== n || m.honorDe !== uid) { await conTiempo(red.escribir(ruta(m.cod, `honor/${uid}`), n)); m.honor = n; m.honorDe = uid; ponerMem(m); }
      const r = (await conTiempo(red.leer(ruta(m.cod, "honor")))) || {}; est.honor = Object.fromEntries(Object.entries(r).filter(([, v]) => typeof v === "number" && v >= 0).map(([u, v]) => [u, Math.floor(v)])); est.sinHonor = false;
    } catch (e) { if (!sinPermiso(e)) throw e; est.honor = {}; est.sinHonor = true; }
  }
  /* 0.48: lo mismo con las medallas. Va aparte: si solo estan las reglas de la 0.45, el Honor sigue funcionando */
  async function traerMedallas(m) {
    try {
      const v = String(dep.medallas()); if (/^[0-3]{1,30}$/.test(v) && (m.medallas !== v || m.medallasDe !== uid)) { await conTiempo(red.escribir(ruta(m.cod, `medallas/${uid}`), v)); m.medallas = v; m.medallasDe = uid; ponerMem(m); }
      const r = (await conTiempo(red.leer(ruta(m.cod, "medallas")))) || {}; est.medallas = Object.fromEntries(Object.entries(r).filter(([, x]) => /^[0-3]{1,30}$/.test(String(x))).map(([u, x]) => [u, String(x)])); est.sinMedallas = false;
    } catch (e) { if (!sinPermiso(e)) throw e; est.medallas = {}; est.sinMedallas = true; }
  }
  /* 0.56: el jefe de la semana. Primero se lee: solo se manda si aqui hay un puntaje mejor que el que ya esta */
  async function traerJefe(m) {
    const w = dep.jefe(); if (!w) return; const r0 = ruta(m.cod, `jefes/${w.n}`);
    try {
      let r = (await conTiempo(red.leer(r0))) || {}; const x = w.marca, ya = r[uid];
      if (x && (!ya || x.p > ya.p)) { await conTiempo(red.escribir(`${r0}/${uid}`, { nom: m.nom, p: x.p, clase: x.clase, rondas: x.rondas, vida: x.vida, gano: x.gano ? 1 : 0, hora: red.ahora ? red.ahora() : Date.now() })); r = (await conTiempo(red.leer(r0))) || {}; }
      est.jefe = unicos(limpia(r).map((q) => ({ ...q, rondas: Math.round(+(r[q.uid] || {}).rondas || 1), yo: q.yo || llave(q.nom) === llave(m.nom) }))); est.sinJefe = false;
    } catch (e) { if (!sinPermiso(e)) throw e; est.jefe = []; est.sinJefe = true; }
  }
  /* un nombre = una persona: si alguien entra con Google, su identidad en Firebase cambia pero sigue siendo la misma fila */
  const llave = (n) => String(n || "?").slice(0, 12).trim().toLowerCase();
  function unicos(l) { const q = {}; l.forEach((x) => { const k = llave(x.nom); if (!q[k] || x.p > q[k].p) q[k] = { ...x, yo: x.yo || !!(q[k] && q[k].yo) }; else if (x.yo) q[k].yo = true; }); return Object.values(q); }
  const limpia = (x) => (x && typeof x === "object" ? Object.entries(x).filter(([, v]) => v && typeof v.p === "number").map(([u, v]) => ({ uid: u, yo: u === uid, nom: String(v.nom || "?").slice(0, 12), p: Math.max(0, Math.round(v.p)), piso: Math.round(+v.piso || 1), clase: String(v.clase || ""), gano: !!v.gano, hora: +v.hora || 0 })) : []);
  async function traer(m) {
    /* si entraste con Google o cambiaste de equipo, tu identidad es otra: se vuelve a anotar tu nombre */
    let mi = null; try { mi = await conTiempo(red.leer(ruta(m.cod, "miembros"))); } catch (e) { if (!sinPermiso(e)) throw e; }
    if (!mi || !mi[uid]) { await conTiempo(red.escribir(ruta(m.cod, `miembros/${uid}`), m.nom)); mi = await conTiempo(red.leer(ruta(m.cod, "miembros"))); }
    await enviar(m); const fs = semana(dep.hoy()), r = await Promise.all(fs.map((f) => conTiempo(red.leer(ruta(m.cod, `dias/${f}`))))), dias = {}; fs.forEach((f, i) => { dias[f] = unicos(limpia(r[i]).map((x) => ({ ...x, yo: x.yo || llave(x.nom) === llave(m.nom) }))); });
    await traerHonor(m); await traerMedallas(m); await traerJefe(m); est.dias = dias; est.miembros = Object.fromEntries(Object.entries(mi || {}).map(([u, n]) => [u, String(n).slice(0, 12)]));
  }
  function refrescar() {
    const m = leerMem(); if (!m) return Promise.resolve(); if (enCurso) return enCurso; avisa({ fase: "cargando", error: "" });
    enCurso = (async () => { try { await conectar(); await traer(m); avisa({ fase: "lista" }); } catch (e) { avisa({ fase: "error", error: porque(e) }); } finally { enCurso = null; } })(); return enCurso;
  }
  const nombreDe = (n) => { n = String(n || "").trim().slice(0, 12); if (!n) throw propio("Escribe tu nombre: es el que verán tus amigos."); return n; };
  async function entrar(cod, nom, nueva) {
    try {
      nom = nombreDe(nom); if (!nueva) { cod = String(cod || "").trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(cod)) throw propio("El código tiene 6 letras o números."); }
      avisa({ fase: "cargando", error: "" }); await conectar();
      if (nueva) { cod = ""; for (let i = 0; i < 6 && !cod; i++) { const c = Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(""); if (await conTiempo(red.reclamar(ruta(c, "creada"), Date.now()))) cod = c; } if (!cod) throw propio("No se pudo crear la tabla. Intenta otra vez."); }
      else if (!(await conTiempo(red.leer(ruta(cod, "creada"))))) throw propio("No existe una tabla con ese código.");
      const m = { cod, nom, desde: dep.hoy(), enviados: {} }; await conTiempo(red.escribir(ruta(cod, `miembros/${uid}`), nom)); const mi = (await conTiempo(red.leer(ruta(cod, "miembros")))) || {};
      if (Object.entries(mi).some(([u, n]) => u !== uid && llave(n) === llave(nom))) { await conTiempo(red.borrar(ruta(cod, `miembros/${uid}`))); throw propio("Ese nombre ya está en la tabla. Escribe otro."); }
      ponerMem(m); await traer(m); avisa({ fase: "lista" });
    } catch (e) { avisa({ fase: leerMem() ? "error" : "nada", error: porque(e) }); }
  }
  /* al salir se borran tu nombre y tus puntajes de esta semana */
  async function salir() {
    const m = leerMem(); if (!m) return; avisa({ fase: "cargando", error: "" });
    try { await conectar(); for (const f of semana(dep.hoy())) if ((est.dias[f] || []).some((x) => x.yo)) await conTiempo(red.borrar(ruta(m.cod, `dias/${f}/${uid}`))); for (const q of ["honor", "medallas", `jefes/${(dep.jefe() || {}).n}`]) try { await conTiempo(red.borrar(ruta(m.cod, `${q}/${uid}`))); } catch (e) { if (!sinPermiso(e)) throw e; } await conTiempo(red.borrar(ruta(m.cod, `miembros/${uid}`))); ponerMem(null); avisa({ fase: "nada", dias: {}, miembros: {}, honor: {}, medallas: {}, jefe: [] }); }
    catch (e) { avisa({ fase: "error", error: porque(e) }); }
  }
  const orden = (l) => l.sort((a, b) => b.p - a.p || a.hora - b.hora);
  function datos() {
    const m = leerMem(), h = dep.hoy(), hoy = orden((est.dias[h] || []).slice()), t = {};
    Object.values(est.dias).forEach((l) => l.forEach((x) => { const q = t[llave(x.nom)] || (t[llave(x.nom)] = { uid: x.uid, yo: x.yo, nom: x.nom, p: 0, dias: 0, hora: x.hora }); q.p += x.p; q.dias++; q.yo = q.yo || x.yo; }));
    const h2 = {}; Object.entries(est.miembros).forEach(([u, n]) => { const k = llave(n), v = est.honor[u] || 0, q = h2[k] || (h2[k] = { nom: n, honor: 0, med: [], yo: false }); q.honor = Math.max(q.honor, v); [...(est.medallas[u] || "")].forEach((c, i) => { q.med[i] = Math.max(q.med[i] || 0, +c); }); q.yo = q.yo || u === uid || !!(m && k === llave(m.nom)); });
    /* el heroe de cada uno sale de lo ultimo que jugo; el tuyo, de lo que elegiste. Si no se sabe, el podio lo muestra en sombra */
    const usa = {}; Object.keys(est.dias).sort().forEach((f) => est.dias[f].forEach((x) => { if (x.clase) usa[llave(x.nom)] = x.clase; })); est.jefe.forEach((x) => { if (x.clase && !usa[llave(x.nom)]) usa[llave(x.nom)] = x.clase; });
    const viste = (l) => l.map((x) => ({ ...x, clase: x.clase || usa[llave(x.nom)] || (x.yo && dep.clase ? dep.clase() : "") }));
    const con = (l) => l.map((x) => ({ ...x, honor: (h2[llave(x.nom)] || {}).honor || 0 }));
    /* gana quien tiene mas medallas; si empatan, quien tiene mas oros */
    const suma = (x) => x.med.reduce((a, b) => a + b, 0), oros = (x) => x.med.filter((c) => c === 3).length, medallas = Object.values(h2).map((x) => ({ nom: x.nom, yo: x.yo, med: x.med, total: suma(x), oros: oros(x) })).sort((a, b) => b.total - a.total || b.oros - a.oros || (a.nom < b.nom ? -1 : 1));
    return { jefe: orden(est.jefe.slice()), sinJefe: est.sinJefe, medallas: viste(medallas), sinMedallas: est.sinMedallas, honor: viste(Object.values(h2).sort((a, b) => b.honor - a.honor || (a.nom < b.nom ? -1 : 1))), sinHonor: est.sinHonor, cod: m ? m.cod : "", nom: m ? m.nom : "", fase: est.fase, error: est.error, hoy: con(hoy), semana: viste(con(orden(Object.values(t)))), faltan: [...new Map(Object.values(est.miembros).map((n) => [llave(n), n])).entries()].filter(([k]) => !hoy.some((x) => llave(x.nom) === k)).map(([k, n]) => (m && k === llave(m.nom) ? "tú" : n)) };
  }
  window.MD_TABLA = { usar(d) { dep = d; }, crear: (nom) => entrar("", nom, true), entrar: (cod, nom) => entrar(cod, nom, false), salir, refrescar, datos, activa: () => !!leerMem() };
})();
