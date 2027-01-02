/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - GUARDADO EN LA NUBE [0.26]
 * Entra con Google y guarda la partida, el Codice, los logros y los records en Firebase, en nube/<tu id>.
 * Reglas del juego limpio entre celulares:
 *   - Cada subida lleva un numero [rev] que crece de uno en uno. Si la nube ya no tiene el numero que este celular
 *     conocia, alguien [tu, en otro celular] guardo antes: no se pisa nada y se te pregunta cual conservar.
 *   - La coleccion nunca se pregunta: se juntan las dos [lo descubierto en cualquiera de los celulares queda].
 * Este archivo no toca la pantalla: avisa con alCambiar() y app.js dibuja. */
(function () {
  "use strict";
  const CLAVE = "md_nube_v1"; // { uid, nombre, rev, huella, colHuella, fecha }
  let red = null, listo = false, dep = null, reloj = null, enCurso = null, subiendo = false;
  const est = { fase: "apagada", nombre: "", error: "", fecha: 0, choque: null }; // apagada | preparando | lista | buscando | subiendo | aldia | sinred | choque

  /* huella corta del texto, para saber si algo cambio sin guardar dos copias */
  function huella(t) { if (!t) return ""; let a = 0x811c9dc5, b = 5381; for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 16777619); b = (Math.imul(b, 33) + c) | 0; } return t.length + "." + (a >>> 0).toString(36) + (b >>> 0).toString(36); }
  let mem = null;
  const leerMem = () => { if (!mem) try { mem = JSON.parse(localStorage.getItem(CLAVE) || "null"); } catch (e) { mem = null; } return mem; };
  const ponerMem = (m) => { mem = m; try { if (m) localStorage.setItem(CLAVE, JSON.stringify(m)); else localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } };
  function fase(f, extra = {}) { Object.assign(est, { fase: f, error: "" }, extra); if (dep) dep.alCambiar(); }

  const CAUSA = {
    "auth/popup-blocked": "El navegador bloqueó la ventana de Google. Permite las ventanas emergentes de esta página y toca otra vez.",
    "auth/popup-closed-by-user": "Cerraste la ventana de Google antes de terminar. No cambió nada.",
    "auth/cancelled-popup-request": "Ya había una ventana de Google abierta.",
    "auth/operation-not-allowed": "Falta activar Google en Firebase: Authentication, Método de acceso, Google.",
    "auth/unauthorized-domain": "Falta autorizar esta página en Firebase: Authentication, Configuración, Dominios autorizados.",
    "auth/operation-not-supported-in-this-environment": "Aquí no se puede abrir Google. Abre el juego en Chrome o Safari.",
    "auth/web-storage-unsupported": "Este navegador no deja guardar la sesión. Sal del modo privado.",
    "auth/network-request-failed": "No hay conexión con Google. Revisa tu internet.",
  };
  function porque(e) {
    const c = (e && e.code) || "", t = String((e && e.message) || e || "");
    if (CAUSA[c]) return CAUSA[c];
    if (/permission.denied/i.test(c + t)) return "La base de datos no dio permiso: faltan publicar las reglas nuevas en Firebase.";
    if (/tiempo/.test(t)) return "Firebase no respondió. Revisa tu internet o la dirección de la base de datos.";
    return "No se pudo conectar con la nube. Tu partida sigue guardada en este celular.";
  }
  const conTiempo = (p, ms = 12000) => Promise.race([p, new Promise((_, mal) => setTimeout(() => mal(new Error("tiempo")), ms))]);

  /* junta dos colecciones sin perder nada; los ajustes son de cada celular */
  function unir(mia, otra) {
    if (!otra) return mia; const r = { ...mia };
    ["vistos", "paginas", "logros"].forEach((k) => { r[k] = { ...(otra[k] || {}), ...(mia[k] || {}) }; });
    const ya = new Set(); r.records = [...(mia.records || []), ...(otra.records || [])].filter((x) => { const k = x.piso + "|" + x.txt; if (ya.has(k)) return false; ya.add(k); return true; }).sort((a, b) => b.piso - a.piso).filter((x) => { if (!x.id) return true; if (ya.has(x.id)) return false; ya.add(x.id); return true; }).slice(0, 5); /* de una misma sala queda lo mas hondo */
    if (mia.marcas || otra.marcas) { const a = mia.marcas || {}, b = otra.marcas || {}; r.marcas = { dano: Math.max(a.dano || 0, b.dano || 0), mejor: Math.max(a.mejor || 0, b.mejor || 0) }; }
    if (mia.honor || otra.honor) { const a = mia.honor || {}, b = otra.honor || {}; r.honor = { total: Math.max(a.total || 0, b.total || 0), cumplidos: { ...(b.cumplidos || {}), ...(a.cumplidos || {}) }, ...(a.semanas || b.semanas ? { semanas: { ...(b.semanas || {}), ...(a.semanas || {}) } } : {}) }; } /* 0.35 */
    if (mia.jugadas || otra.jugadas) { r.jugadas = { ...(otra.jugadas || {}) }; Object.entries(mia.jugadas || {}).forEach(([k, n]) => { r.jugadas[k] = Math.max(r.jugadas[k] || 0, n); }); } /* 0.40 */
    if (mia.trofeos || otra.trofeos) { r.trofeos = { ...(otra.trofeos || {}) }; Object.entries(mia.trofeos || {}).forEach(([k, n]) => { r.trofeos[k] = Math.max(r.trofeos[k] || 0, n); }); } /* 0.46 */
    if (mia.medallas || otra.medallas) { const a = mia.medallas || {}, b = otra.medallas || {}; r.medallas = {}; /* 0.47: la medalla mas alta, la victoria mas rapida y la cuenta mayor de cada heroe */
      new Set([...Object.keys(a), ...Object.keys(b)]).forEach((k) => { const x = a[k] || {}, y = b[k] || {}, h = { ...(y.h || {}) }; Object.entries(x.h || {}).forEach(([c, n]) => { h[c] = Math.max(h[c] || 0, n); }); r.medallas[k] = { m: Math.max(x.m || 0, y.m || 0), r: Math.min(x.r || 999, y.r || 999) % 999, h }; }); }
    if (mia.jefeSem || otra.jefeSem) { const a = mia.jefeSem || {}, b = otra.jefeSem || {}; r.jefeSem = {}; new Set([...Object.keys(a), ...Object.keys(b)]).forEach((n) => { const x = a[n], y = b[n], m = !y || (x && x.p >= y.p) ? x : y; r.jefeSem[n] = { ...m, veces: Math.max((x || {}).veces || 0, (y || {}).veces || 0) }; }); } /* 0.56: de cada semana, el mejor puntaje */
    if (mia.fundador || otra.fundador) r.fundador = 1;
    if (mia.paso || otra.paso) { const v = { abiertos: {}, av: {} }, a = { ...v, ...mia.paso }, b = { ...v, ...otra.paso }, av = { ...b.av }; Object.keys(a.av).forEach((k) => { av[k] = Math.max(av[k] || 0, a.av[k]); });
      r.paso = { pago: a.pago || b.pago ? 1 : 0, regalo: b.regalo || a.regalo || "", asp: b.asp || a.asp || "", busca: a.busca || b.busca || "", abiertos: { ...b.abiertos, ...a.abiertos }, gana: Math.max(a.gana || 0, b.gana || 0), av, dia: (a.dia || "") > (b.dia || "") ? a.dia : b.dia || "" }; } /* 0.39 */
    r.hazanas = { ...(otra.hazanas || {}), ...(mia.hazanas || {}) }; r.diario = { ...(otra.diario || {}) };
    Object.entries(mia.diario || {}).forEach(([f, d]) => { const o = r.diario[f]; if (!o || (o.sigue && !d.sigue) || (!!o.sigue === !!d.sigue && d.p >= o.p)) r.diario[f] = d; }); /* de cada dia queda el terminado, o el mejor */
    const visto = new Set(); r.carceleros = [...(otra.carceleros || []), ...(mia.carceleros || [])].filter((x) => { const k = [x.nom, x.clase, x.nivel, x.dif, x.fecha].join("|"); if (visto.has(k)) return false; visto.add(k); return true; }).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0)).slice(-60); if (!r.carceleros.length) delete r.carceleros;
    return r;
  }
  /* solo lo que viaja: sin ajustes, y con las claves en orden para poder comparar */
  function viaje(c) { const o = (x) => Object.fromEntries(Object.entries(x || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1))); return JSON.stringify({ vistos: o(c.vistos), paginas: o(c.paginas), logros: o(c.logros), records: c.records || [], hazanas: o(c.hazanas), diario: o(c.diario), ...(c.carceleros && c.carceleros.length ? { carceleros: c.carceleros } : {}), ...(c.honor && c.honor.total ? { honor: { total: c.honor.total, cumplidos: o(c.honor.cumplidos) } } : {}), ...(c.jugadas ? { jugadas: o(c.jugadas) } : {}), ...(c.trofeos ? { trofeos: o(c.trofeos) } : {}), ...(c.medallas ? { medallas: Object.fromEntries(Object.entries(o(c.medallas)).map(([k, x]) => [k, { m: x.m, r: x.r, h: o(x.h) }])) } : {}), ...(c.jefeSem ? { jefeSem: Object.fromEntries(Object.entries(o(c.jefeSem)).map(([k, x]) => [k, o(x)])) } : {}), ...(c.fundador ? { fundador: 1 } : {}), ...(c.paso ? { paso: { ...c.paso, abiertos: o(c.paso.abiertos), av: o(c.paso.av) } } : {}), marcas: c.marcas ? { dano: c.marcas.dano, mejor: c.marcas.mejor } : null }); }
  const abrir = (t) => { try { return t ? JSON.parse(t) : null; } catch (e) { return null; } };

  /* que hacer con la partida. base = lo ultimo que este celular vio en la nube */
  function decidir(local, nube, base) {
    const rev = nube ? nube.rev : 0, datos = nube ? nube.datos : "", cambioAqui = huella(local) !== (base.huella || ""), cambioAlla = rev !== (base.rev || 0);
    if (local === datos) return "igual";
    if (!cambioAlla) return cambioAqui ? "subir" : "bajar";
    if (!cambioAqui) return "bajar";
    if (!datos) return "subir"; if (!local) return "bajar";
    return "choque";
  }

  const ruta = (k) => `nube/${leerMem().uid}/${k}`;
  async function subirPartida(texto, revBase) {
    const r = await conTiempo(red.transaccion(ruta("partida"), (a) => (a === null || a.rev === revBase ? { rev: (a ? a.rev : revBase) + 1, datos: texto, fecha: red.ahora(), que: dep.resumen(texto), donde: aparato() } : undefined)));
    if (!r.hecho) return false; ponerMem({ ...leerMem(), rev: r.valor.rev, huella: huella(texto), fecha: Date.now() }); return true;
  }
  async function subirColeccion() {
    const m = leerMem(); let junta = null;
    const r = await conTiempo(red.transaccion(ruta("coleccion"), (a) => { junta = unir(dep.coleccion(), abrir(a && a.datos)); const t = viaje(junta); return a && a.datos === t ? a : { datos: t, fecha: red.ahora() }; }));
    if (r.hecho && junta) { dep.ponerColeccion(junta); ponerMem({ ...m, ...leerMem(), colHuella: huella(viaje(junta)) }); }
  }
  function aparato() { const u = navigator.userAgent; return /iPhone|iPad/.test(u) ? "iPhone" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "PC con Windows" : /Mac/.test(u) ? "Mac" : "otro equipo"; }

  /* compara y deja los dos lados iguales. Si estas jugando no baja nada encima de tu partida */
  function sincronizar() {
    if (!leerMem()) return Promise.resolve(); if (enCurso) return enCurso; clearTimeout(reloj); fase("buscando");
    enCurso = (async () => {
      try {
        await preparar(); if (!leerMem()) return;
        const u = red.usuario(); if (!u || u.uid !== leerMem().uid) { ponerMem(null); fase("lista", { nombre: "", error: "Tu sesión de Google se cerró. Entra otra vez." }); return; }
        await subirColeccion();
        const nube = await conTiempo(red.leer(ruta("partida"))), local = dep.partida(), que = decidir(local, nube, leerMem());
        if (que === "choque") { fase("choque", { choque: { nube, local } }); return; }
        if (que === "subir" && !(await subirPartida(local, nube ? nube.rev : 0))) { enCurso = null; return sincronizar(); }
        if (que === "bajar" && dep.jugando()) { fase("choque", { choque: { nube, local } }); return; }
        if (que === "bajar") { dep.ponerPartida(nube ? nube.datos : ""); ponerMem({ ...leerMem(), rev: nube ? nube.rev : 0, huella: huella(nube ? nube.datos : ""), fecha: Date.now() }); }
        if (que === "igual") ponerMem({ ...leerMem(), rev: nube ? nube.rev : 0, huella: huella(local), fecha: Date.now() });
        fase("aldia", { choque: null });
      } catch (e) { fase("sinred"); est.error = porque(e); dep.alCambiar(); } finally { enCurso = null; }
    })();
    return enCurso;
  }
  /* tras cada guardado: espera unos segundos de calma y sube. Si otro celular guardo antes, se detiene y pregunta */
  async function subirYa() {
    clearTimeout(reloj); const m = leerMem(); if (!m || est.fase === "choque" || enCurso) return; if (subiendo) { cambio(1500); return; } if (!listo || est.fase === "sinred") return sincronizar();
    const local = dep.partida(), cp = huella(local) !== (m.huella || ""), cc = huella(viaje(dep.coleccion())) !== (m.colHuella || ""); if (!cp && !cc) return;
    subiendo = true;
    try {
      est.fase = "subiendo"; if (cc) await subirColeccion();
      if (cp && !(await subirPartida(local, m.rev || 0))) { await sincronizar(); return; }
      fase("aldia");
    } catch (e) { fase("sinred"); est.error = porque(e); dep.alCambiar(); } finally { subiendo = false; }
  }
  function cambio(ms = 4000) { if (!leerMem() || est.fase === "choque") return; clearTimeout(reloj); reloj = setTimeout(subirYa, ms); }

  /* carga Firebase antes de que toques el boton: la ventana de Google solo abre si responde a tu toque */
  let preparando = null;
  function preparar() {
    if (listo) return Promise.resolve();
    if (!preparando) preparando = (async () => { red = window.MD_RED.crear(); if (!red || !red.entrarGoogle) throw new Error("sin red"); await conTiempo(red.cargar(), 15000); listo = true; })().catch((e) => { preparando = null; throw e; });
    return preparando;
  }
  async function alistar() { if (leerMem()) return sincronizar(); fase("preparando"); try { await preparar(); fase("lista"); } catch (e) { fase("apagada"); est.error = porque(e); dep.alCambiar(); } }
  async function entrar() {
    if (!listo) return alistar();
    try { const p = red.entrarGoogle(); fase("buscando"); const u = await p; const m = leerMem(); ponerMem(m && m.uid === u.uid ? { ...m, nombre: u.nombre } : { uid: u.uid, nombre: u.nombre, rev: 0, huella: "" }); est.nombre = u.nombre; await sincronizar(); }
    catch (e) { fase("lista"); est.error = porque(e); dep.alCambiar(); }
  }
  async function salir() { clearTimeout(reloj); ponerMem(null); est.choque = null; try { if (red && red.salir) await red.salir(); } catch (e) { /* ya estaba fuera */ } fase("lista", { nombre: "" }); }
  async function borrarTodo() { try { fase("subiendo"); await preparar(); await conTiempo(red.borrar(`nube/${leerMem().uid}`)); await salir(); } catch (e) { fase("sinred"); est.error = porque(e); dep.alCambiar(); } }
  /* resolver el choque: "aqui" sube la de este celular, "nube" baja la otra */
  async function elegir(cual) {
    const c = est.choque; if (!c) return; est.choque = null;
    try {
      if (cual === "nube") { dep.ponerPartida(c.nube.datos); ponerMem({ ...leerMem(), rev: c.nube.rev, huella: huella(c.nube.datos), fecha: Date.now() }); fase("aldia"); }
      else { fase("subiendo"); if (await subirPartida(dep.partida(), c.nube.rev)) fase("aldia"); else await sincronizar(); }
    } catch (e) { fase("sinred"); est.error = porque(e); dep.alCambiar(); }
  }
  function usar(d) {
    dep = d; const m = leerMem(); if (m) { est.nombre = m.nombre; est.fecha = m.fecha || 0; setTimeout(sincronizar, 300); }
    document.addEventListener("visibilitychange", () => { if (!leerMem()) return; if (document.hidden) subirYa(); else if (!dep.jugando() && est.fase !== "choque") sincronizar(); });
    addEventListener("online", () => { if (leerMem() && est.fase === "sinred") subirYa(); });
  }
  window.MD_NUBE = { usar, alistar, entrar, salir, borrarTodo, sincronizar, elegir, cambio, decidir, unir, huella, activa: () => !!leerMem(), espera: () => (est.fase === "buscando" && enCurso ? Promise.race([enCurso, new Promise((ok) => setTimeout(ok, 3500))]) : null), estado: () => ({ ...est, activa: !!leerMem(), nombre: (leerMem() || {}).nombre || est.nombre, fecha: (leerMem() || {}).fecha || 0 }) };
})();
