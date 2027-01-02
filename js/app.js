/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon - arranque, guardado y control de pantallas.
 * 0.12: el grupo tiene de 1 a 5 heroes completos. Esta pantalla siempre muestra a "tu" heroe
 * [indice yo: 0 en solitario y para quien crea la sala]. Quien crea la sala es el que manda:
 * tiene la partida, juega a los companeros IA y la publica; los invitados le mandan sus acciones.
 */
(function () {
  "use strict";
  const M = window.MD_MOTOR;
  const UI = window.MD_UI;
  const app = document.getElementById("app");
  const ED = window.MD_EDICION; /* 0.39: web completa o version de la app */
  M.usarEdicion(ED.app);
  const CLAVE = ED.clave("md_partida_v1"); // se mantiene: las partidas viejas se convierten con M.migrar
  const CLAVE_DIA = ED.clave("md_diario_v1"); // 0.30: el desafio del dia se guarda aparte y no pisa tu partida
  const CLAVE_RETO = ED.clave("md_reto_v1"); // 0.56: la pelea con el jefe de la semana, aparte de todo lo demas
  const CLAVE_APARTE = ED.clave("md_sala_partida_v1"); // 0.34: partida de una sala que me toco seguir teniendo ya otra guardada: no la pisa
  const CLAVE_SALA = ED.clave("md_sala_v1"); // 0.34: la ultima sala en la que jugue, para volver desde el menu
  const claveDe = (p) => (p && p.reto ? CLAVE_RETO : p && p.diario ? CLAVE_DIA : p && p.aparte ? CLAVE_APARTE : CLAVE);
  const CLAVE_COL = ED.clave("md_coleccion_v1"); // Codice, Cronicas, logros, records y ajustes: duran entre partidas

  let piezaDesc = null; // 0.11: habilidad cuya descripcion se esta mostrando
  let suprimirClic = false; // despues de mantener presionado no se usa la habilidad
  let brebDest = "yo"; // v8.1: para quien es el proximo Brebaje del Alquimista [yo o el indice de un aliado]
  let s = null;                 // estado de la partida [lo que se guarda]; el invitado tiene una copia
  let yo = 0;                   // tu heroe dentro del grupo
  let pantalla = "portada";     // portada | clase | dificultad | modo | compa | online | unirse | sala_anf | sala_inv | juego
  let claseElegida = null;
  /* 0.51: a quien se mira en la pantalla de elegir heroe. Al entrar, el ultimo con el que se bajo */
  let claseVista = "", habVista = "", saludaClase = false;
  let nodoVisto = "", logroTab = ""; /* 0.55: el cruce tocado en el mapa y la pestana de Logros */
  let compaVista = "", piezaVista = "", itemTaller = "", bajaTaller = false; /* 0.54: la cara, la pieza y el renglon tocados */
  let difVista = 0, aspAbierto = false, elegido = {}; /* 0.53: la dificultad que se mira, la hoja de aspecto, y el punto o talento tocado antes de confirmar */
  const difDe = () => (M.completo() ? difVista || M.coleccion().ajustes.dif || 1 : difVista || 1);
  const claseInicial = () => { const c = M.coleccion().ajustes.clase; return M.abierta(c) && M.CLASES.includes(c) ? c : M.CLASES.find(M.abierta); };
  const ARMA = { Guerrero: "espada", Mago: "baston", Picaro: "daga", Paladin: "martillo", Berserker: "hacha", Alquimista: "corcho", Nigromante: "guadana", Cazadora: "arcoTensa", Runista: "cincel", Cantor: "cuerno" };
  let historial = [];           // cronica del combate actual
  let nuevas = [];
  let objetivo = 0;
  let hoja = null;              // objetos | equipo | frasco | brebaje | almas | desc
  let seccionEquipo = "equipo";  // pestana de la hoja de equipo
  let verHeroe = null;          // hoja de equipo: de quien
  let mensajeTienda = "";
  let vista = "puesto";         // puesto | taller [dentro de la tienda]
  let seccionTaller = "recetas";
  let mensajeTaller = "";
  let mensajePasillo = "";
  let instalador = null;        // evento beforeinstallprompt
  let canta = null, siguiendo = 0; // 0.29: cancion abierta en el Cancionero
  let coleccionVista = null;    // cronicas | codice | logros [encima de la portada o de la partida]
  let volverA = "portada";
  let categoria = "Guerrero", capitulo = "jefes"; /* 0.47: capitulo abierto del Compendio */
  let avisosVisibles = [];
  let relojAvisos = null;
  let sinVentajas = false;
  let caminoSel = -1;           // 0.36: camino tocado en el mapa, todavia sin confirmar
  let juras = [];               // 0.35: juramentos elegidos para la proxima partida
  let difElegida = 1;
  let compas = [];              // companeros IA elegidos para una partida sin conexion

  /* ------------------------------------------------------------ COOPERATIVO ONLINE [estado de la sesion] */
  const VERSION_RED = "0.49"; /* 0.49: hordas mas duras en Dificil y Pesadilla */
  let red = null;               // transporte [MD_RED]
  let uid = null;
  let sala = null;              // { codigo, rol: anfitrion | invitado, ... }
  let quitar = [];              // funciones para dejar de escuchar
  let campos = { nombre: "", codigo: "" };
  let mensajeOnline = "";
  let conectando = false;
  let claseInv = "Mago", pantallaVista = "";
  let heroeVisto = "", comprando = false, mensajeCompra = "", alVolver = []; /* 0.39: alVolver = de donde se vino a la compra o a un heroe */
  const aHeroes = () => { alVolver = []; pantalla = "heroes"; };
  const irA = (p) => { if (pantalla !== p) alVolver.push(pantalla); pantalla = p; };
  let creandoSala = false;      // el anfitrion esta eligiendo clase y dificultad para su sala
  let enviado = false;          // invitado: ya mando su accion de este turno [idTurno]
  let ultimoPublicado = "";
  let idAccion = Date.now();
  const ultimas = {};           // anfitrion: ultima accion procesada de cada invitado

  const esInvitado = () => !!sala && sala.rol === "invitado";
  const esIA = (h) => h.control === "ia" || (h.control === "remoto" && !!h.ausente);
  /* 0.34: si quien manda no vuelve en unos segundos, cualquiera del grupo puede tomar el mando */
  const ESPERA_MANDO = 10000;
  const sinMando = () => esInvitado() && sala.anfitrionPresente === false && sala.estadoSala === "jugando";
  let relojMando = null;
  function vigilarMando() {
    if (!sala) return;
    const presente = !!(sala.presencias || {})[sala.anfitrionUid];
    if (presente) { sala.seFue = 0; clearTimeout(relojMando); }
    else if (!sala.seFue) { sala.seFue = Date.now(); clearTimeout(relojMando); relojMando = setTimeout(() => { if (sinMando()) dibujar(); }, ESPERA_MANDO + 100); }
    sala.anfitrionPresente = presente;
  }
  function avisoMando() {
    if (!sinMando()) return "";
    const puede = sala.seFue && Date.now() - sala.seFue >= ESPERA_MANDO, quien = UI.t(sala.anfitrion || "Quien manda en la sala");
    return `<div class="aviso malo sin-mando" role="status"><span>${quien} se desconectó. ${puede ? "Puedes esperarlo o seguir sin él." : "Si vuelve, la partida sigue donde quedó."}</span>${puede ? '<button class="mini" data-accion="tomar_mando">Tomar el mando</button>' : ""}</div>`;
  }
  function ctx() {
    return {
      yo, mando: !esInvitado(), online: !!sala, codigo: sala && sala.codigo, enviado: !!enviado,
      anfitrion: esInvitado() ? sala.anfitrion : "",
      banner: avisoMando(),
    };
  }

  function empezarPartida(lista) {
    s = M.nuevaPartida(claseElegida, difElegida, false, sinVentajas, (lista || []).map((k) => ({ clase: k, control: "ia" })), "", juras);
    yo = 0;
    M.entrarPiso(s);
    pantalla = "juego";
    guardar();
  }

  /* ------------------------------------------------------------ coleccion */
  function cargarColeccion() {
    let c = null;
    try { c = JSON.parse(localStorage.getItem(CLAVE_COL) || "null"); } catch (e) { c = null; }
    M.usarColeccion(c);
    const a = M.coleccion().ajustes; if (a.tutorial === undefined) a.tutorial = c ? 99 : 0; /* 0.25: el tutorial sale solo a quien juega por primera vez */
  }
  /* Aviso pequeno arriba que se va solo [Codice, logros, desconexiones] */
  let avisosEnEspera = [];
  function avisar(tipo, txt) {
    avisosVisibles = avisosVisibles.concat([{ tipo, txt }]).slice(-3);
    clearTimeout(relojAvisos);
    relojAvisos = setTimeout(() => { avisosVisibles = []; const el = document.querySelector(".avisos"); if (el) el.remove(); }, 4000);
  }
  /* 0.50: la medalla recien ganada aparece un momento sobre todo lo demas; se cierra sola o con un toque */
  const premios = []; let premioVisto = null;
  function premiar() {
    if (premioVisto || !premios.length) return; const [k, n] = premios.shift(), el = document.createElement("div"); el.className = "z-velo-premio"; el.setAttribute("role", "status"); el.innerHTML = UI.medallaGanada(k, n); premioVisto = el;
    setTimeout(() => { document.body.append(el); window.MD_SONIDO.sonar("medalla", { v: n, tras: 120 }); MD_ESCENA.retrato(el.querySelector("[data-retrato]"), UI.graficos()); const cerrar = () => { if (premioVisto !== el) return; premioVisto = null; el.remove(); premiar(); }; el.addEventListener("click", cerrar); setTimeout(cerrar, 3600); }, 500);
  }
  let colGuardada = "";
  function guardarColeccion() {
    const col = M.coleccion();
    const peleando = pantalla === "juego" && s && s.escena === "combate";
    if (col.recientes.some((x) => x.tipo === "logro" && !(x.med && UI.piedra())) && window.MD_SONIDO) window.MD_SONIDO.sonar("logro", { tras: 700 });
    if (col.recientes.length) { avisosEnEspera = avisosEnEspera.concat(col.recientes); col.recientes = []; }
    const deColeccion = (x) => x.tipo === "codice" || x.tipo === "bestiario";
    if (peleando && avisosVisibles.some(deColeccion)) {
      avisosEnEspera = avisosVisibles.filter(deColeccion).concat(avisosEnEspera);
      avisosVisibles = avisosVisibles.filter((x) => !deColeccion(x));
    }
    if (!peleando && UI.piedra()) { avisosEnEspera.filter((x) => x.med).forEach((x) => premios.push(x.med)); avisosEnEspera = avisosEnEspera.filter((x) => !x.med); premiar(); }
    if (avisosEnEspera.length && !peleando) {
      avisosVisibles = avisosVisibles.concat(avisosEnEspera).slice(-6);
      avisosEnEspera = [];
      clearTimeout(relojAvisos);
      relojAvisos = setTimeout(() => { avisosVisibles = []; const el = document.querySelector(".avisos"); if (el) el.remove(); }, 3200);
    }
    try {
      const { recientes, ...resto } = col, t = JSON.stringify(resto);
      if (t !== colGuardada) { colGuardada = t; localStorage.setItem(CLAVE_COL, t); window.MD_NUBE.cambio(); }
    } catch (e) { /* sin almacenamiento */ }
  }
  cargarColeccion();
  if (!ED.app && M.coleccion().records.length) M.coleccion().fundador = 1; /* quien ya jugo en la web completa tendra todos los heroes en la app */
  { const a = M.coleccion().ajustes; window.MD_SONIDO.ajustar({ estilo: a.estilo || "mazmorra", efectos: a.efectos !== false, musica: a.musica !== false, volumen: a.volumen || "medio", silencio: !!a.silencio }); }

  /* ------------------------------------------------------------ guardado */
  /* 0.32: lo que gane como invitado se cobra una vez, aunque la sala se cierre y vuelva a entrar */
  let paginaMia = 0;
  function cobrar() {
    const K = ED.clave("md_premios_v1"), id = (s.online || {}).id + "/" + yo; let m = null; try { m = JSON.parse(localStorage.getItem(K) || "null"); } catch (e) { /* sin almacenamiento */ }
    if (!cobrar.m || cobrar.m.id !== id) cobrar.m = m && m.id === id ? m : { id, n: 0 };
    const r = M.cobrarPremios(s, yo, cobrar.m.n); if (r.pagina) paginaMia = r.pagina; s.paginaNueva = paginaMia;
    if (r.n !== cobrar.m.n) { cobrar.m.n = r.n; try { localStorage.setItem(K, JSON.stringify(cobrar.m)); } catch (e) { /* sin almacenamiento */ } }
  }
  function guardar() {
    if (esInvitado()) return; // la partida es de quien creo la sala
    if (s && s.escena === "reto_fin") { borrarGuardado(); return; }
    try { if (s && s.escena !== "derrota") localStorage.setItem(claveDe(s), JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
    if (claveDe(s) === CLAVE) window.MD_NUBE.cambio();
  }
  // Pruebas automaticas: estado de la sala sin tocar la pantalla
  window.MD_APP_DEBUG = () => ({ pantalla, partida: s, sala: sala && { codigo: sala.codigo, rol: sala.rol }, escena: s && s.escena, yo,
    turno: s && s.combate ? s.combate.turnoDe : null, grupo: s ? M.nGrupo(s) : 0, piso: s && s.piso,
    miEscena: s && pantalla === "juego" ? M.escenaDe(s) : null, espera: !!(s && s.combate && M.enGrupo(s) && s.combate.turnoDe !== yo) });
  function borrarGuardado() { const k = claveDe(s); try { localStorage.removeItem(k); } catch (e) { /* nada */ } if (k === CLAVE) window.MD_NUBE.cambio(1500); }
  /* solo vale el de hoy: el de ayer ya cerro */
  function leerDia() { try { const g = JSON.parse(localStorage.getItem(CLAVE_DIA) || "null"); return g && g.diario && g.diario.fecha === M.hoy() ? g : null; } catch (e) { return null; } }
  /* la pelea de la semana a medias. La de otra semana ya no vale */
  function leerReto() { try { const g = JSON.parse(localStorage.getItem(CLAVE_RETO) || "null"); return g && g.reto && g.combate && g.reto.n === M.jefeSemana().n ? g : null; } catch (e) { return null; } }
  const claseReto = () => { const c = retoClase || M.coleccion().ajustes.clase; return c && M.abierta(c) ? c : M.CLASES.find(M.abierta); };
  const verTabla = () => ((hayNube || redLocal) && !ED.prueba ? window.MD_TABLA.datos() : null);
  function leerGuardado() {
    try { const t = localStorage.getItem(CLAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function leerAparte() { try { return JSON.parse(localStorage.getItem(CLAVE_APARTE) || "null"); } catch (e) { return null; } }
  function textoGuardado() { return textoDe(leerGuardado()); }
  /* 0.34: la sala a la que puedo volver. En las pruebas cada pestana es una persona: ahi va en sessionStorage */
  const cajaSala = () => (/[?&]red=local\b/.test(location.search) ? sessionStorage : localStorage);
  const DURA_SALA = 12 * 3600 * 1000;
  function leerSala() {
    try { const m = JSON.parse(cajaSala().getItem(CLAVE_SALA) || "null"); return m && /^[A-Z0-9]{4}$/.test(m.codigo) && Date.now() - m.hora < DURA_SALA ? m : null; } catch (e) { return null; }
  }
  function recordarSala() {
    if (!sala || !s || ["derrota", "epilogo"].includes(s.escena)) return;
    try { cajaSala().setItem(CLAVE_SALA, JSON.stringify({ codigo: sala.codigo, nombre: campos.nombre, clase: M.como(s, yo, () => s.clase), hora: Date.now() })); } catch (e) { /* sin almacenamiento */ }
  }
  function olvidarSala() { try { cajaSala().removeItem(CLAVE_SALA); } catch (e) { /* nada */ } }
  /* lo que muestra el menu: la sala abierta y, si no es la misma, la partida de sala guardada aparte */
  function datosSalas() {
    const v = leerSala(), a = leerAparte();
    const g = leerGuardado();
    return { cara: g && g.clase, volver: v && v.codigo, aparte: a && (!v || (a.online || {}).codigo !== v.codigo) ? textoDe(a) : "" };
  }
  function textoDe(g) {
    if (!g) return "";
    const nombres = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker", Alquimista: "Alquimista", Nigromante: "Nigromante",
      Cazadora: "Cazadora", Runista: "Runista", Cantor: "Cantor de Guerra" };
    const n = g.grupo ? g.grupo.length : g.compa ? 2 : 1;
    const d = g.dueno || 0, clase = (g.activo || 0) === d ? g.clase : g.grupo[d].clase;
    return `${nombres[clase]} de nivel ${g.nivel}, piso ${g.piso}${n > 1 ? ` | grupo de ${n}` : ""}`;
  }

  /* ------------------------------------------------------------ dibujar */
  /* 0.22: la musica sigue a la pantalla; cada piso tiene su tema y sube de fuerza en pelea y con los jefes */
  const SON = window.MD_SONIDO, suena = (que, o) => SON.sonar(que, o);
  let veia = "", tocaba = -1;
  const quieto = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* enciende el verso que se esta cantando, sin volver a dibujar la pantalla */
  let versoVisto = "";
  function seguir() {
    const v = SON.verso(), k = v ? v.join("-") : "", n = document.querySelector(".letra"); if (!n) return; if (k === versoVisto && n.querySelector(".suena")) return; versoVisto = k;
    n.querySelectorAll(".suena").forEach((x) => x.classList.remove("suena")); const x = k && n.querySelector(`[data-v="${k}"]`); if (x) { x.classList.add("suena"); const r = x.getBoundingClientRect(); if (r.top < 60 || r.bottom > window.innerHeight - 60) x.scrollIntoView({ block: "center", behavior: quieto() ? "auto" : "smooth" }); }
    const e = document.querySelector(".cargando-voz"); if (e) { e.hidden = !!v; const m = M.coleccion().ajustes.silencio ? "El juego está en silencio. Toca el altavoz para escuchar." : SON.falla() ? "No se pudo cargar la canción. Revisa tu internet y vuelve a tocarla." : "Cargando la canción..."; if (e.textContent !== m) e.textContent = m; }
  }
  const enlaceWeb = () => (/^https:$/.test(location.protocol) && !/claude/.test(location.hostname) ? location.origin + location.pathname : "");
  /* 0.38: el enlace de la sala. Va tras el #, asi que no llega a ningun servidor y funciona con la copia guardada del juego */
  const enlaceSala = (cod) => (/^https?:$/.test(location.protocol) && !/claude/.test(location.hostname) ? location.origin + location.pathname + (((l) => (l.length ? "?" + l.join("&") : ""))(["red=local", "edicion=app"].filter((x) => location.search.slice(1).split("&").includes(x)))) + "#sala=" + cod : "");
  const codigoDelEnlace = () => ((/^#sala=([A-Za-z0-9]{4})$/.exec(location.hash) || [])[1] || "").toUpperCase();
  let invita = null; /* { codigo, fase: buscando | lista | mal, nombre, dif, libres, jura, vieja } */
  function quitarInvitacion() { invita = null; if (location.hash.startsWith("#sala=")) history.replaceState(null, "", location.pathname + location.search); }
  async function abrirInvitacion() {
    const codigo = codigoDelEnlace(); if (!codigo) return;
    if (sala) { const misma = sala.codigo === codigo; quitarInvitacion(); if (!misma) avisar("", "Ya estás en una sala. Sal de ella y vuelve a tocar el enlace."); dibujar(); return; }
    if (pantalla === "juego" && s) { guardar(); pantalla = "portada"; s = null; yo = 0; }
    coleccionVista = null; hoja = null; creandoSala = false; mensajeOnline = "";
    campos.codigo = codigo; campos.nombre = campos.nombre || M.coleccion().ajustes.nombre || "";
    if ((leerSala() || {}).codigo === codigo) { quitarInvitacion(); volverASala(); return; } /* ya jugaba ahi: vuelve a su heroe */
    const esta = invita = { codigo, fase: "buscando" }; pantalla = "unirse"; dibujar();
    const mal = (m, mas) => { if (invita !== esta) return; Object.assign(esta, { fase: "mal" }, mas); mensajeOnline = m; dibujar(); };
    if (!(await conectar())) { mal(mensajeOnline); return; }
    let i = null, p = null;
    try { i = await conTiempo(red.leer(`salas/${codigo}/info`)); p = await red.leer(`salas/${codigo}/puestos`).catch(() => null); } catch (e) { mal(ERROR_BASE); return; }
    if (invita !== esta) return;
    if (!i || i.estado === "cerrada") { mal("Esta sala ya se cerró. Pide un enlace nuevo a tu amigo."); return; }
    if (i.version !== VERSION_RED) { mal("Tu amigo juega con otra versión. Actualiza el juego y, si sigue igual, pídele que lo actualice él.", { vieja: true }); return; }
    const mio = Object.values(p || {}).includes(uid), libres = M.MAX_GRUPO - 1 - Object.values(p || {}).filter(Boolean).length - (i.ia || []).length;
    if (!mio && i.estado !== "esperando") { mal(`${i.nombre} ya empezó la partida. Pídele que te invite a la siguiente.`); return; }
    if (!mio && libres < 1) { mal("La sala está llena."); return; }
    Object.assign(esta, { fase: "lista", nombre: String(i.nombre || "").slice(0, 12), dif: M.DIFICULTAD[i.dif] ? i.dif : 1, libres, jura: M.limpiarJura(i.jura) }); dibujar();
  }
  function mandar(texto, copiado = "Resumen copiado. Pégalo donde quieras.") {
    const copiar = () => { const ok = () => { avisar("", copiado); dibujar(); }, no = () => { avisar("", texto); dibujar(); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, no); else no(); };
    if (navigator.share) navigator.share({ text: texto }).catch((e) => { if (e.name !== "AbortError") copiar(); }); else copiar();
  }
  const ponerSonido = () => { const a = M.coleccion().ajustes; SON.ajustar({ estilo: a.estilo || "mazmorra", efectos: a.efectos !== false, musica: a.musica !== false, volumen: a.volumen || "medio", silencio: !!a.silencio }); };
  function ambientar() {
    if (pantalla !== "juego" || !s) { veia = ""; tocaba = -1; SON.ambiente("portada"); return; }
    const e = M.escenaDe(s), pelea = e === "combate" && s.combate, jefe = pelea && s.combate.enemigos.some((x) => ["D", "RO", "CO", "TE", "W", "RC", "GR", "Q"].includes(x.spr));
    if (e === "tienda") SON.ambiente("tienda"); else if (e === "derrota" || (e === "reto_fin" && !s.reto.fin.gano)) SON.ambiente(""); else if (e === "reto_fin") SON.ambiente("portada"); else if (e === "victoria_final" || e === "epilogo" || e === "puerta_final") SON.ambiente("portada"); else SON.ambiente(s.piso > 5 && M.tipoPiso(s) < 5 ? (s.piso % 2 ? "abismo2" : "abismo") : "zona" + M.tipoPiso(s), jefe ? 2 : pelea ? 1 : 0);
    /* lo que aparece en pantalla por primera vez se oye una vez */
    const it = e === "cofre" && s.cofre && s.cofre.cola[0], ve = [e, e === "cofre" ? s.cofre.cola.length : "", s.piso, !pelea && M.talentoPendiente(s) ? "T" : !pelea && s.puntosPendientes > 0 ? "N" + s.puntosPendientes : !pelea && s.paginaNueva ? "P" : ""].join();
    if (ve !== veia) {
      const [antes, , , hojaAntes] = veia.split(","), nueva = ve.split(",")[3];
      if (nueva && nueva !== hojaAntes) suena(nueva === "T" ? "talento" : nueva === "P" ? "pagina" : !hojaAntes || hojaAntes[0] !== "N" ? "nivel" : "toque");
      else if (it) suena("cofre", { v: it.item && it.clase === "equipo" ? M.nivelVisible(it.item) : 2 });
      else if (e === "cofre" && antes !== "cofre") suena("cofre", { v: 1 });
      else if (e === "intro_piso" && antes !== e) suena("derrumbe"); else if (e === "contrato" && antes !== e) suena("pagina");
      veia = ve;
    }
    const t = pelea && sala ? s.combate.turnoDe : -1; if (t === yo && tocaba !== yo) suena("turno"); tocaba = t;
  }

  /* ------------------------------------------------------------ NUBE [0.26]: js/nube.js decide, aqui se le presta la partida y se dibuja */
  let borrarNube = false, esperoNube = false, avisoChoque = false;
  const hayNube = !ED.prueba && !/claude/.test(location.hostname) && !/[?&]red=local\b/.test(location.search) && !!window.MD_RED.crear(); // en la vista de claude.ai no hay salida a Firebase
  function datosNube() {
    if (!hayNube) return null; const n = window.MD_NUBE.estado();
    if (n.choque) n.choque = { nube: n.choque.nube || {}, aqui: textoGuardado() || "Sin partida" };
    return n;
  }
  /* 0.32: tabla de amigos del desafio del dia */
  const redLocal = /[?&]red=local\b/.test(location.search); let tablaVer = "hoy", tablaSale = false, retoClase = "";
  window.MD_TABLA.usar({ dias: () => M.diasDiario(), hoy: () => M.hoy(), fecha: (d) => M.hoy(d), honor: () => M.honor().total || 0, medallas: () => M.codigoMedallas(), jefe: () => { const w = M.jefeSemana(); return { n: w.n, marca: M.marcaSemana(w.n) }; }, clase: () => M.coleccion().ajustes.clase || "", alCambiar() { if ((/^(diario|tabla|reto)$/.test(pantalla) || (pantalla === "juego" && s && s.escena === "reto_fin" && !cerrando)) && !coleccionVista) { const a = document.activeElement, k = a && a.dataset && a.dataset.campo; dibujar(); if (k) { const n = document.querySelector(`[data-campo="${k}"]`); if (n) n.focus(); } } } });
  const conTabla = () => (hayNube || redLocal) && !ED.prueba && window.MD_TABLA.activa();
  function iniciarNube() {
    if (!hayNube) return;
    window.MD_NUBE.usar({
      partida: () => { try { return localStorage.getItem(CLAVE) || ""; } catch (e) { return ""; } },
      ponerPartida(t) { try { if (t) localStorage.setItem(CLAVE, t); else localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } },
      coleccion: () => M.coleccion(),
      ponerColeccion(c) { const col = M.coleccion(); ["vistos", "paginas", "logros", "records", "marcas", "hazanas", "diario", "carceleros", "honor", "paso", "fundador", "jugadas", "trofeos", "medallas", "jefeSem"].forEach((k) => { if (c[k]) col[k] = c[k]; }); },
      jugando: () => pantalla === "juego" && !!s && !s.diario && !s.reto && !s.aparte && !esInvitado(),
      resumen: (t) => { try { return textoDe(JSON.parse(t)); } catch (e) { return ""; } },
      alCambiar() {
        const n = window.MD_NUBE.estado();
        if (n.fase !== "choque") avisoChoque = false;
        else if (pantalla === "juego" && !avisoChoque) { avisoChoque = true; avisar("nube", "Seguiste esta partida en otro equipo. En Inicio, Nube, eliges cuál conservar."); dibujar(); }
        if ((pantalla === "portada" || pantalla === "nube") && !coleccionVista) dibujar();
      },
    });
  }

  /* 0.25: el globo del tutorial, solo en tu turno y sin hojas abiertas */
  let relojTutor = null, cerrando = false;
  function tutor() {
    const T = window.MD_TUTORIAL, a = M.coleccion().ajustes; clearTimeout(relojTutor);
    const toca = () => pantalla === "juego" && !coleccionVista && s && s.escena === "combate" && s.combate && !hoja && !cerrando && !s.caido && (!M.enGrupo(s) || s.combate.turnoDe === yo) && a.tutorial < T.total && s.combate.enemigos.some((e) => e.hp > 0);
    if (!toca()) { T.quitar(); return; }
    relojTutor = setTimeout(() => { if (toca()) T.mostrar({ paso: a.tutorial, enemigos: s.combate.enemigos.filter((e) => e.hp > 0).length, recurso: s.clase === "Berserker" ? "ira" : "energía" }); }, document.querySelector(".tutor") ? 0 : 700);
  }
  function pasoTutor(accion) { const a = M.coleccion().ajustes, n = window.MD_TUTORIAL.avanza(a.tutorial, accion); if (n !== a.tutorial) { a.tutorial = n; window.MD_TUTORIAL.quitar(); guardarColeccion(); } }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest && ev.target.closest("[data-tutor]"); if (!b) return; const a = M.coleccion().ajustes;
    a.tutorial = b.dataset.tutor === "saltar" ? 99 : a.tutorial + 1; suena("toque"); window.MD_TUTORIAL.quitar(); guardarColeccion(); tutor();
  });
  /* las marcas personales se comparan una sola vez, al llegar a la pantalla final */
  let marca = null;
  function marcas() { if (!marca) { marca = M.marcarHazanas(s, yo); guardarColeccion(); if (s.diario && conTabla()) window.MD_TABLA.refrescar(); } return marca; }

  /* 0.33: salir de la partida. En la derrota y el epilogo no hace falta: ya tienen su boton de Inicio */
  const sePuedeSalir = () => pantalla === "juego" && !coleccionVista && !!s && !["derrota", "epilogo", "reto_fin"].includes(s.escena);
  const comoSale = () => ({ modo: sala ? sala.rol : s.reto ? "reto" : s.diario ? "diario" : "sola", codigo: sala && sala.codigo, grupo: M.enGrupo(s), heredero: (heredero() || {}).nom });
  const opTabla = () => ({ nom: campos.tabla_nom === undefined ? M.coleccion().ajustes.nombre || "" : campos.tabla_nom, cod: campos.tabla_cod || "", ver: tablaVer, sale: tablaSale });
  function dibujar(golpeado = false, golpeados = []) {
    let html = "";
    guardarColeccion();
    if (s && pantalla === "juego") M.activar(s, yo);
    const cx = ctx();
    const verMed = coleccionVista === "compendio" && capitulo === "jefes";
    if (coleccionVista === "cronicas") html = UI.cronicas(volverA);
    else if (coleccionVista === "compendio") html = UI.compendio(capitulo, categoria, volverA);
    else if (coleccionVista === "logros") html = UI.logros(volverA, logroTab);
    else if (coleccionVista === "muro") html = UI.muro(volverA);
    else if (coleccionVista === "canciones") html = UI.canciones(canta, volverA);
    else if (pantalla === "portada") html = UI.portada(textoGuardado(), !!instalador, datosNube(), leerDia(), datosSalas());
    else if (pantalla === "diario") html = UI.diario(leerDia(), verTabla(), opTabla());
    else if (pantalla === "tabla") html = UI.tabla(verTabla(), opTabla());
    else if (pantalla === "reto") html = UI.reto({ clase: claseReto(), guardado: leerReto(), T: verTabla() });
    else if (pantalla === "nube") html = UI.nube(datosNube(true) || window.MD_NUBE.estado(), borrarNube);
    else if (pantalla === "clase") html = UI.elegirClase({ ver: claseVista || (claseVista = claseInicial()), hab: habVista });
    else if (pantalla === "compra") html = UI.compra({ precio: ED.precio, prueba: ED.prueba, comprando, mensaje: mensajeCompra });
    else if (pantalla === "regalo") html = UI.regalo(heroeVisto);
    else if (pantalla === "regalo_asp") html = UI.regaloAspecto(heroeVisto);
    else if (pantalla === "heroes") html = UI.heroes({ prueba: ED.prueba, partida: textoGuardado() });
    else if (pantalla === "heroe") html = UI.heroe(heroeVisto, ED.prueba);
    else if (pantalla === "fin_gratis") html = UI.finGratis(s);
    else if (pantalla === "dificultad") html = UI.elegirDificultad(claseElegida, sinVentajas, juras, { ver: difDe(), aspecto: aspAbierto, sala: creandoSala });
    else if (pantalla === "juramentos") html = UI.juramentos(juras);
    else if (pantalla === "modo") html = UI.elegirModo(claseElegida);
    else if (pantalla === "compa") html = UI.elegirCompa(claseElegida, compas, { ver: compaVista });
    else if (pantalla === "online") html = UI.online({ nombre: campos.nombre, mensaje: mensajeOnline, conectando, sinRed: !window.MD_RED.crear(), local: /red=local/.test(location.search), volver: (leerSala() || {}).codigo });
    else if (pantalla === "unirse") html = UI.unirse({ codigo: campos.codigo, nombre: campos.nombre, clase: claseInv, mensaje: mensajeOnline, conectando, invita });
    else if (pantalla === "sala_anf") html = UI.salaAnfitrion(datosSala());
    else if (pantalla === "sala_inv") html = UI.salaInvitado(datosSala());
    else {
      if (s.escena !== "entre_hordas") caminoSel = -1; /* 0.37: el camino tocado no pasa a la horda siguiente */
      switch (M.escenaDe(s)) {
        case "intro_piso": html = UI.introPiso(s, cx, { nodo: nodoVisto }); break;
        case "contrato": html = UI.contrato(s, cx); break;
        case "guardian": html = UI.guardian(s, cx); break;
        case "evento": html = UI.evento(s, mensajePasillo); break;
        case "combate": html = UI.combate(s, historial, nuevas, objetivo, golpeado, cx, golpeados); break;
        case "entre_hordas": if (M.tramoPendiente(s) < 0) caminoSel = -1; html = UI.entreHordas(s, historial, mensajePasillo, cx, caminoSel); break;
        case "cofre": html = UI.cofre(s); break;
        case "espera": html = UI.espera(s, cx); break;
        case "tienda": html = vista === "taller" ? UI.taller(s, seccionTaller, mensajeTaller, { item: itemTaller }) : UI.tienda(s, mensajeTienda, cx); break;
        case "reto_fin": html = UI.retoFin(s, verTabla()); break;
        case "derrota": html = UI.derrota(s, cx, marcas()); break;
        case "victoria_final": html = UI.victoriaFinal(s, cx, marcas()); break;
        case "puerta": html = UI.puerta(s, cx); break;
        case "puerta_final": html = UI.puertaFinal(s, campos.nombre || M.coleccion().ajustes.nombre || "", cx); break;
        case "epilogo": html = UI.epilogo(s, cx, marcas()); break;
        default: html = UI.espera(s, cx);
      }
      if (s.escena !== "combate") html = cx.banner + html; /* 0.34: fuera de la pelea tambien se avisa que falta quien manda */
      if (!["derrota", "victoria_final", "epilogo"].includes(s.escena)) marca = null;
      const fueraDeCombate = s.escena !== "combate" && s.escena !== "derrota";
      const tacN = s.escena === "combate" && s.combate && !cerrando ? UI.tacticaNueva(s, M.coleccion().ajustes.tacVistas) : ""; /* 0.57: cada tactica se explica la primera vez que sale */
      if (hoja === "salir" && sePuedeSalir()) html += UI.hojaSalir(comoSale());
      else if (tacN) html += UI.hojaTactica(s, tacN);
      else if (fueraDeCombate && M.talentoPendiente(s)) html += UI.hojaTalento(s, elegido);
      else if (fueraDeCombate && s.puntosPendientes > 0) html += UI.hojaNivel(s, elegido);
      else if (fueraDeCombate && s.paginaNueva) html += UI.hojaPagina(s);
      else if (hoja === "objetos" && s.combate) html += UI.hojaObjetos(s);
      else if (hoja === "estados" && s.combate) html += UI.hojaEstados(s);
      else if (hoja === "frasco" && s.combate) html += UI.hojaFrasco(s);
      else if (hoja === "brebaje" && s.combate) html += UI.hojaBrebaje(s, brebDest);
      else if (hoja === "almas" && s.combate) html += UI.hojaAlmas(s);
      else if (hoja === "trampas" && s.combate) html += UI.hojaTrampas(s);
      else if (hoja === "runas" && s.combate) html += UI.hojaRunas(s);
      else if (hoja === "circulo" && s.combate) html += UI.hojaCirculo(s);
      else if (hoja === "canciones" && s.combate) html += UI.hojaCanciones(s);
      else if (hoja === "desc" && s.combate) html += UI.hojaDescripcion(s, piezaDesc, usarConToque());
      else if (hoja === "equipo") html += UI.hojaEquipo(s, cx, verHeroe, seccionEquipo, { pieza: piezaVista });
    }
    if (pantalla !== pantallaVista) { if (pantallaVista) window.scrollTo(0, 0); pantallaVista = pantalla; } /* 0.38: cada pantalla nueva se abre desde arriba */
    document.body.classList.toggle("piedra", UI.piedra()); { const m = pantalla === "juego" && !coleccionVista ? UI.marcoDe(s) : ""; if (m) document.body.dataset.marco = m; else delete document.body.dataset.marco; }
    /* 0.54: al tocar algo dentro de una hoja larga, la hoja no vuelve arriba */
    const hojaClave = () => { const v = app.querySelector(".velo.z-niv"); return v ? [v.className, v.querySelector("h2, h3").textContent, seccionEquipo].join() : ""; }, subida = app.querySelector(".velo.z-niv") ? app.querySelector(".velo.z-niv").scrollTop : 0, claveAntes = app.dataset.hoja, abierta = !!app.querySelector(".z-eq details[open]");
    app.innerHTML = UI.altavoz() + (sePuedeSalir() ? UI.puertaSalir() : "") + html + UI.avisos(avisosVisibles);
    app.classList.toggle("en-partida", sePuedeSalir()); app.dataset.hoja = hojaClave(); if (app.dataset.hoja && app.dataset.hoja === claveAntes) { const q = app.querySelector(".z-eq details"); if (q && abierta) q.open = true; if (subida) app.querySelector(".velo.z-niv").scrollTop = subida; }
    if (bajaTaller) { bajaTaller = false; const q = app.querySelector(".t-lis [aria-pressed=true]"); if (q) q.scrollIntoView({ block: "nearest" }); }
    app.classList.toggle("peleando", !!app.querySelector("[data-escena=combate]")); /* 0.23: la pelea ocupa justo la pantalla */
    ambientar();
    montarEscena();
    if (hud && s && hud.k === hudClave() && s.combate && app.querySelector(".peleando, .enemigo")) hudPinta(true); /* abriste una hoja a mitad del golpe */
    if (verMed && UI.piedra()) { const a = M.coleccion().ajustes, v = {}; Object.keys(M.JEFES).forEach((k) => { v[k] = M.medalla(k); }); a.medVistas = v; } /* ya brillaron */
    tutor();
    ponerZona();
    publicar();
    app.classList.toggle("lee-cronica", app.classList.contains("lee-cronica") && !!app.querySelector(".z-cron")); pasarRenglon();
    const cr = document.getElementById("cronica");
    if (cr) cr.scrollTop = cr.scrollHeight;
    const foco = app.querySelector(".hoja .boton:not([disabled])") || null;
    if (foco && hoja) foco.focus({ preventScroll: true });
  }

  /* 0.50: el renglon va diciendo lo que paso, linea por linea, al ritmo de la pelea. Un aviso urgente no se mueve */
  let relojRenglon = null, renglonVisto = null;
  function pasarRenglon() {
    clearInterval(relojRenglon); const d = app.querySelector(".z-cron:not(.avisa) .dice"), l = [...app.querySelectorAll("#cronica .linea.nueva")].map((x) => x.textContent); if (app.querySelector(".z-cron")) { const b = app.querySelector(".z-cron"); b.setAttribute("aria-expanded", app.classList.contains("lee-cronica")); }
    if (!d || l.length < 2 || quietoYa() || renglonVisto === nuevas) return; renglonVisto = nuevas; let i = 0; d.textContent = l[0];
    relojRenglon = setInterval(() => { i++; if (!d.isConnected || i >= l.length) return clearInterval(relojRenglon); d.textContent = l[i]; }, Math.max(420, Math.min(900, 4200 / l.length)));
  }
  /* 0.14: la escena en pixel art cuelga su lienzo en el hueco que deja la pantalla */
  function montarEscena() {
    MD_ESCENA.retratos(app, UI.graficos());
    { const q = app.querySelector("[data-cuadro]"); MD_CUADROS.montar(app, q && UI.datosCuadro(q.dataset.cuadro, s, { ver: claseVista, nuevo: saludaClase, yo, dif: difDe(), clase: claseElegida, compas, sala: /^sala_/.test(pantalla) && sala ? datosSala() : null, reto: claseReto(), pestana: tablaVer, tabla: pantalla === "tabla" ? verTabla() : null })); saludaClase = false; }
    const hueco = app.querySelector("[data-escena]");
    if (!hueco) { if (!s || !s.combate) MD_ESCENA.olvidar(); return; }
    if (hueco.dataset.escena === "tienda") MD_ESCENA.tienda(hueco, UI.graficos());
    else if (hueco.dataset.escena === "pasillo") MD_ESCENA.pasillo(hueco, s, M, { graficos: UI.graficos(), tipo: hueco.dataset.tipo, luz: hueco.dataset.luz, origen: hueco.dataset.origen });
    else MD_ESCENA.montar(hueco, s, M, { objetivo, graficos: UI.graficos(), elegir: (i) => { const b = app.querySelectorAll(".enemigo")[i]; if (b) b.click(); } });
  }

  let relojTam = null; /* girar el celular o abrir el teclado: la escena se vuelve a medir */
  addEventListener("resize", () => { clearTimeout(relojTam); relojTam = setTimeout(() => { if ((app.classList.contains("peleando") && MD_ESCENA.activa()) || app.querySelector("[data-cuadro]")) montarEscena(); }, 150); });

  /* El fondo cambia con la profundidad: cada piso tiene su luz y el Abismo su niebla */
  function ponerZona() {
    const base = pantalla === "juego" ? s : null;
    const b = document.body;
    if (base && base.piso) {
      b.dataset.zona = String(M.tipoPiso(base));
      b.dataset.abismo = base.piso > 5 ? "1" : "0";
    } else { delete b.dataset.zona; delete b.dataset.abismo; }
  }

  /* ------------------------------------------------------------ combate */
  function empezar(log) {
    historial = [];
    nuevas = log || [];
    const r = correrIA();
    if (r.log.length) nuevas = nuevas.concat(r.log);
    if (s.combate) objetivo = primerVivo();
    guardar();
  }
  function primerVivo() {
    const i = s.combate.enemigos.findIndex((e) => e.hp > 0);
    return i < 0 ? 0 : i;
  }

  /* Los companeros IA [y los invitados desconectados] hacen lo suyo: sus turnos de pelea y,
     fuera de la pelea, cofres, eventos, puntos y compras. Solo en la partida de quien manda. */
  function correrIA() {
    const log = [];
    let fin = null;
    if (!s || esInvitado()) return { log, fin };
    for (let k = 0; k < 8; k++) {
      if (s.combate && s.escena === "combate") {
        const r = M.jugarIA(s, esIA);
        log.push(...r.log);
        if (r.fin) fin = r.fin;
      }
      if (!(s.combate && s.escena === "combate")) {
        const l = M.iaGrupoFuera(s, esIA);
        if (l) { log.push(...l); historial = []; continue; }
      }
      break;
    }
    M.activar(s, yo);
    return { log, fin };
  }

  /* Foto antes de una accion: para los numeros que flotan */
  function foto() {
    if (!s) return null;
    M.activar(s, yo);
    return {
      vida: s.vida, energia: s.energia, objetivo,
      hp: s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [],
      max: s.combate ? s.combate.enemigos.map((e) => e.max) : [],
      grupo: M.grupo(s).map((h) => h.vida),
      n: s.combate ? s.combate.enemigos.length : 0,
    };
  }

  /* Numeros que flotan sobre cada enemigo, sobre tu heroe y sobre tu grupo */
  /* ------------------------------------------------------------ BARRAS AL RITMO DE LOS GOLPES [0.27]
   * La partida ya se resolvio, pero la pantalla vuelve al "antes" y cada barra cambia cuando la escena avisa que el golpe llego. */
  let hud = null;
  const quietoYa = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function barra(med, v, max, seco) {
    if (!med) return; const b = med.querySelector("span"); if (seco) b.style.transition = "none";
    b.style.width = `${Math.max(0, Math.min(100, (v / max) * 100))}%`; med.setAttribute("aria-valuenow", Math.max(0, v)); if (seco) { void b.offsetWidth; b.style.transition = ""; }
  }
  function pintaEnemigo(i, seco) {
    const t = app.querySelectorAll(".enemigo")[i]; if (!t || hud.hp[i] === undefined) return; const v = Math.max(0, hud.hp[i]), m = hud.max[i] || 1;
    barra(t.querySelector(".medidor"), v, m, seco); const c = t.querySelector(".pila > .cifra"); if (c) c.textContent = "corta" in t.dataset ? v : `${v} / ${m}`; t.classList.toggle("caido", v <= 0);
    if (t.classList.contains("mayor")) { t.classList.toggle("g1", v / m <= 0.5 && v / m > 0.25); t.classList.toggle("g2", v / m <= 0.25); } /* 0.50: la losa del jefe se agrieta */
  }
  function pintaHeroe(i, seco) {
    const v = Math.max(0, hud.vida[i]), h = M.grupo(s)[i], m = h ? h.vidaMax : 1;
    if (i === yo) { const c = app.querySelectorAll(".heroe .barras > div"); if (c[0]) { barra(c[0].querySelector(".medidor"), v, m, seco); c[0].querySelector(".cifra").textContent = `Vida ${v} / ${m}`; } }
    const f = app.querySelector(`.ficha[data-heroe="${i}"]`); if (f) { barra(f.querySelector(".barra-vida .medidor"), v, m, seco); const c = f.querySelector(".cifra"); if (c) c.textContent = "corta" in f.dataset ? v : `${v}/${m}`; f.classList.toggle("poca", v / m < 0.3); }
  }
  function pintaEnergia(seco) { const c = app.querySelectorAll(".heroe .barras > div")[1]; if (c) { barra(c.querySelector(".medidor"), hud.energia, s.energiaMax, seco); c.querySelector(".cifra").textContent = `${s.clase === "Berserker" ? "Ira" : "Energía"} ${hud.energia} / ${s.energiaMax}`; } }
  const apunta = (i) => app.querySelectorAll(".enemigo").forEach((t, k) => t.classList.toggle("objetivo", k === i));
  function hudPinta(seco) { hud.hp.forEach((_, i) => pintaEnemigo(i, seco)); hud.vida.forEach((_, i) => pintaHeroe(i, seco)); pintaEnergia(seco); apunta(hud.ojo); }
  const hudClave = () => (s && s.combate ? [s.piso, s.horda].join() : "");
  function hudArranca(antes) {
    hud = { hp: antes.hp.slice(), max: antes.max.slice(), vida: antes.grupo.slice(), energia: antes.energia, ojo: antes.objetivo, k: hudClave() }; const mio = hud; hudPinta(true); setTimeout(() => hudFin(mio), 9000);
    return (que, i, d, g) => {
      if (hud !== mio || !s) return;
      if (que === "empieza") { if (s.energia < hud.energia) { hud.energia = s.energia; pintaEnergia(); } return; } /* el costo se paga al empezar */
      if (que === "enemigo") {
        const v = hud.hp[i]; if (v === undefined) return; hud.hp[i] = Math.max(0, v + d); hud.ojo = i; apunta(i); pintaEnemigo(i); const t = app.querySelectorAll(".enemigo")[i]; if (t && v > hud.hp[i]) rastro(t.querySelector(".medidor"), v, hud.hp[i], hud.max[i] || 1);
        if (g && g.h === yo && hud.energia !== s.energia) { hud.energia = s.energia; pintaEnergia(); } if (g && g.t === "crit" && g.h === yo) vibrar(true, 0);
      } else if (que === "heroe") {
        const v = hud.vida[i]; if (v === undefined) return; const h = M.grupo(s)[i]; hud.vida[i] = Math.min(h ? h.vidaMax : v + d, v + d); pintaHeroe(i); const f = app.querySelector(`.ficha[data-heroe="${i}"]`), el = i === yo ? app.querySelector(".heroe") : f;
        if (d < 0) { const m = h ? h.vidaMax : 1; if (i === yo) rastro(app.querySelector(".heroe .barras .medidor"), v, hud.vida[i], m); if (el) { el.classList.remove("golpeado"); void el.offsetWidth; el.classList.add("golpeado"); } }
        if (f) flotar(f, d); if (i === yo) vibrar(false, -d);
      }
    };
  }
  /* al terminar [o si tocas otra cosa antes], todo queda en el valor real */
  function hudFin(mio) {
    if (hud !== mio || !hud) return; if (s && s.combate && hud.k === hudClave() && app.querySelector(".enemigo")) { hud.hp = s.combate.enemigos.map((e) => Math.max(0, e.hp)); hud.max = s.combate.enemigos.map((e) => e.max); hud.vida = M.grupo(s).map((h) => h.vida); hud.energia = s.energia; hud.ojo = objetivo; hudPinta(false); } hud = null;
  }

  function mostrarNumeros(antes, critico) {
    if (!antes || !s) return;
    const tarjetas = app.querySelectorAll(".enemigo");
    const conEscena = MD_ESCENA.activa(); // la escena ya muestra los golpes y sus numeros
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (conEscena && !quieto) return; // 0.27: con escena, cada golpe mueve su barra al llegar [hudArranca]
    const porEnemigo = {};
    (s.fx || []).forEach((f) => { if (f.i >= 0) (porEnemigo[f.i] = porEnemigo[f.i] || []).push(f); });
    antes.hp.forEach((hp, i) => {
      const e = s.combate && s.combate.enemigos[i];
      const ahora = e ? Math.max(0, e.hp) : 0;
      const t = tarjetas[i];
      if (!t) return;
      const golpes = porEnemigo[i];
      if (conEscena) { /* los numeros salen en la escena */ }
      else if (golpes && golpes.length) golpes.slice(0, 5).forEach((f, k) => flotar(t, -f.d, f.t, k));
      else if (ahora !== hp) flotar(t, ahora - hp);
      if (ahora < hp) {
        rastro(t.querySelector(".medidor"), hp, ahora, (e && e.max) || antes.max[i] || 1);
        if (!quieto && !conEscena) { t.classList.remove("golpeado", "reaccion"); void t.offsetWidth; t.classList.add("golpeado"); }
        if (!quieto && golpes && golpes.some((f) => f.t === "reaccion")) t.classList.add("reaccion");
        if (ahora === 0 && hp > 0 && !quieto && !conEscena) desarmar(t.querySelector(".sprite"));
      }
    });
    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== antes.vida && !conEscena) flotar(heroe, s.vida - antes.vida);
    if (heroe && s.vida < antes.vida) rastro(heroe.querySelector(".medidor"), antes.vida, Math.max(0, s.vida), s.vidaMax);
    M.grupo(s).forEach((h) => {
      const f = app.querySelector(`.ficha[data-heroe="${h.i}"]`);
      if (f && antes.grupo[h.i] !== undefined && h.vida !== antes.grupo[h.i]) flotar(f, h.vida - antes.grupo[h.i]);
    });
    vibrar(critico, antes.vida - s.vida);
    if (!conEscena || quieto) { /* sin escena animada, los golpes suenan igual */
      if ((s.fx || []).some((f) => f.i >= 0)) suena(critico ? "crit" : "golpe"); if (s.combate && s.combate.enemigos.some((e, i) => e.hp <= 0 && antes.hp[i] > 0)) suena("muere", { tras: 160 });
      if (s.vida < antes.vida) suena("dano", { tras: 260 }); else if (s.vida > antes.vida) suena("pocion");
    }
    if (critico && !quieto && !conEscena) {
      app.classList.remove("sacude");
      void app.offsetWidth;
      app.classList.add("sacude");
    }
  }
  /* Solo en celulares que la soportan; un golpe fuerte es el que quita mas del 20% de tu vida */
  function vibrar(critico, perdida) {
    if (!navigator.vibrate || !M.coleccion().ajustes.vibrar) return;
    if (perdida > s.vidaMax * 0.2) navigator.vibrate([90, 50, 140]);
    else if (critico) navigator.vibrate(35);
  }
  /* La barra baja de golpe y deja una franja clara que se vacia despues */
  function rastro(medidor, antes, ahora, max) {
    if (!medidor) return;
    const r = document.createElement("i");
    r.className = "rastro";
    r.style.width = `${Math.max(0, Math.min(100, (antes / max) * 100))}%`;
    medidor.prepend(r);
    requestAnimationFrame(() => requestAnimationFrame(() => { r.style.width = `${Math.max(0, (ahora / max) * 100)}%`; }));
    setTimeout(() => r.remove(), 1400);
  }
  /* Al morir, los caracteres del sprite se caen */
  function desarmar(pre) {
    if (!pre) return;
    const txt = pre.textContent;
    pre.textContent = "";
    let k = 0;
    for (const ch of txt) {
      if (ch === "\n" || ch === " ") { pre.append(ch); continue; }
      const sp = document.createElement("span");
      sp.className = "cae";
      sp.style.setProperty("--k", String(k++ % 9));
      sp.textContent = ch;
      pre.append(sp);
    }
  }
  function flotar(el, n, tipo = "", orden = 0) {
    const f = document.createElement("span");
    f.className = "flota " + (n < 0 ? "pierde" : "gana") + (tipo ? ` fx-${tipo}` : "");
    if (orden) { f.style.setProperty("--orden", String(orden)); }
    f.textContent = n < 0 ? String(n) : "+" + n;
    f.setAttribute("aria-hidden", "true");
    el.appendChild(f);
    setTimeout(() => f.remove(), 1100 + orden * 140);
  }

  /* 0.11: tocar una habilidad muestra que hace [salvo con "usar con un toque" y si se puede usar] */
  const usarConToque = () => !!M.coleccion().ajustes.toque;
  function mostrarDescripcion(pieza) {
    const h = M.habilidades(s).find((x) => x.accion === pieza);
    const puede = h && h.ok && s.combate && !s.combate.pjAturdido;
    if (usarConToque() && puede) return false;
    piezaDesc = pieza; pasoTutor("leer");
    hoja = "desc";
    return true;
  }
  let temporizador = null;
  app.addEventListener("pointerdown", (ev) => {
    const el = ev.target.closest("[data-habil]");
    if (!el || pantalla !== "juego" || !s || !s.combate) return;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      suprimirClic = true;
      piezaDesc = el.dataset.accion;
      hoja = "desc";
      if (navigator.vibrate && M.coleccion().ajustes.vibrar) navigator.vibrate(15);
      dibujar();
    }, 450);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((t) => app.addEventListener(t, () => clearTimeout(temporizador)));
  app.addEventListener("contextmenu", (ev) => { if (ev.target.closest("[data-habil]")) ev.preventDefault(); });

  /* Tu accion de pelea. El invitado se la manda a quien creo la sala. */
  function jugar(accion) {
    pasoTutor(accion);
    if (esInvitado()) { enviarAccion(accion); return; }
    accionEscena = accion;
    conjuroEscena = s.clase === "Runista" && accion === "hab2" ? (s.tablilla || []).slice(0, 2).join("") : "";
    almaEscena = s.clase === "Nigromante" && /^habilidad/.test(accion) ? s.almas[+accion.split(":")[1]] || "ESQ" : "";
    procesar(() => M.como(s, yo, () => M.accionJugador(s, accion, objetivo)));
  }

  let accionEscena = "", almaEscena = "", conjuroEscena = "";
  function procesar(hacer) {
    const antes = foto();
    historial = historial.concat(nuevas);
    const r = hacer();
    let log = r.log;
    let fin = r.fin;
    if (!r.sinTurno) {
      M.fxSeguir(true);
      const ia = correrIA();
      M.fxSeguir(false);
      if (ia.log.length) log = log.concat(ia.log);
      fin = fin || ia.fin;
    }
    nuevas = log;
    if (hoja !== "salir") hoja = null; /* si estabas saliendo y juega otro, la pregunta sigue ahi */
    M.activar(s, yo);
    if (s.combate && (!s.combate.enemigos[objetivo] || s.combate.enemigos[objetivo].hp <= 0)) objetivo = primerVivo();
    if (fin === "derrota" && s.escena === "derrota") borrarGuardado();
    else guardar();
    if (fin && s.escena === "reto_fin") { guardarColeccion(); if (conTabla()) window.MD_TABLA.refrescar(); }
    mostrarTras(antes, log, fin);
  }
  /* Dibuja con los golpes de la ultima accion; despues de una victoria deja leer la cronica */
  function mostrarTras(antes, log, fin) {
    const accion = accionEscena;
    accionEscena = "";
    if (MD_ESCENA.activa() && antes) {
      const deltas = M.grupo(s).map((h) => (antes.grupo[h.i] === undefined ? 0 : h.vida - antes.grupo[h.i]));
      if (fin) { // el ultimo golpe se ve antes de cambiar de pantalla
        app.querySelectorAll(".velo").forEach((v) => v.remove());
        bloquear(true);
        let listo = false;
        const seguir = () => { if (listo) return; listo = true; hud = null; mostrarFinal(antes, log, fin); };
        MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena, conjuro: conjuroEscena, hud: quietoYa() ? null : hudArranca(antes) }).then(seguir);
        setTimeout(seguir, (s.piso - 1) % 5 === 4 ? 8000 : 5200); // la caida del dragon dura mas
        return;
      }
      hud = null; mostrarFinal(antes, log, fin);
      if (MD_ESCENA.activa()) { const paso = quietoYa() ? null : hudArranca(antes), mio = hud; MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena, conjuro: conjuroEscena, hud: paso }).then(() => hudFin(mio)); }
      return;
    }
    mostrarFinal(antes, log, fin);
  }
  function mostrarFinal(antes, log, fin) {
    if (!s || pantalla !== "juego") return; // la sala se cerro mientras se veia el ultimo golpe
    const golpeados = antes ? M.grupo(s).filter((h) => antes.grupo[h.i] !== undefined && h.vida < antes.grupo[h.i]).map((h) => h.i) : [];
    const seco = MD_ESCENA.activa() && !quietoYa(); // el temblor de la ficha llega con el golpe
    dibujar(!seco && !!antes && s.vida < antes.vida, seco ? [] : golpeados);
    if (s.combate || fin) mostrarNumeros(antes, log.some((l) => l.t === "crit" && (l.h === undefined || l.h === yo)));
    if (fin === "victoria" && s.escena === "puerta_final") fin = "victoria_final";
    if (fin === "victoria" || fin === "victoria_final" || fin === "derrota") {
      suena({ victoria: "triunfo", victoria_final: "victoria", derrota: "derrota" }[fin]);
      bloquear(true); cerrando = true; window.MD_TUTORIAL.quitar();
      setTimeout(() => { bloquear(false); cerrando = false; historial = []; nuevas = []; dibujar(); }, 1400);
    }
  }

  function bloquear(si) { app.querySelectorAll("button").forEach((b) => { b.disabled = si || b.disabled; }); }

  /* ------------------------------------------------------------ OPERACIONES DE TU HEROE
   * Las mismas para el anfitrion y para el invitado [que las manda por la red]. */
  const OPS = {
    punto: (v) => M.elegirPunto(s, v),
    talento: (n, k) => M.elegirTalento(s, n, k),
    cofre: (eq) => M.resolverCofre(s, eq),
    comprar: (v) => M.comprar(s, v),
    fragmento: () => M.comprarFragmento(s),
    forjar: (k) => M.forjarReceta(s, k),
    pieza: (c) => M.comprarComponente(s, c),
    vender: (i) => M.venderObjeto(s, i),
    desarmar: (i) => M.desarmarObjeto(s, i),
    grabar: (p) => M.grabarRuna(s, p),
    listo: () => M.avanzarPiso(s),
    no_listo: () => M.cancelarListo(s),
    pocion_pasillo: () => M.pocionPasillo(s),
    evento: (v) => M.resolverEvento(s, v),
    nell: (v) => M.comprarNell(s, v),
    cerrar_evento: () => M.cerrarEvento(s),
    votar_camino: (c) => M.votarCamino(s, +c),
    aspecto: (si) => M.vestirHeroe(s, si),
  };
  // Estas tiran dados o pueden empezar una pelea: el invitado espera la respuesta en vez de adelantarse
  const SIN_ADELANTO = ["evento", "votar_camino"];
  function hacer(op, ...args) {
    if (esInvitado()) {
      const r = SIN_ADELANTO.includes(op) ? undefined : M.como(s, yo, () => OPS[op](...args));
      enviarOp(op, args);
      return r;
    }
    const pisoAntes = s.piso;
    const r = M.como(s, yo, () => OPS[op](...args));
    if (Array.isArray(r)) { empezar(r); return r; } // un Mimic
    const ia = correrIA();
    if (ia.log.length && s.combate) { historial = []; nuevas = ia.log; objetivo = primerVivo(); }
    if (s.piso !== pisoAntes) { vista = "puesto"; mensajeTienda = ""; mensajeTaller = ""; }
    guardar();
    return r;
  }

  /* ------------------------------------------------------------ acciones de los botones */
  const acciones = {
    portada() {
      quitarInvitacion(); alVolver = [];
      const cierra = sala && sala.rol === "anfitrion" && !!s && !sala.cedida;
      if (cierra) red.escribir(`salas/${sala.codigo}/info/estado`, "cerrada");
      if (cierra || (sala && s && ["derrota", "epilogo"].includes(s.escena))) olvidarSala();
      salirDeSala();
      pantalla = "portada"; s = null; yo = 0; creandoSala = false;
      revisarSala();
    },
    salir() { hoja = "salir"; },
    salir_partida() {
      if (!sePuedeSalir()) return;
      if (esInvitado()) campos.codigo = sala.codigo; else guardar(); /* el codigo queda escrito por si quiere volver */
      cederMando();
      clearTimeout(temporizador); hoja = null; verHeroe = null; hud = null; paginaMia = 0; vista = "puesto"; mensajeTienda = mensajeTaller = mensajePasillo = ""; historial = []; nuevas = [];
      MD_ESCENA.olvidar(); acciones.portada(); window.scrollTo(0, 0);
    },
    online() {
      mensajeOnline = ""; quitarInvitacion();
      campos.nombre = campos.nombre || M.coleccion().ajustes.nombre || "";
      pantalla = "online";
    },
    invitar() { if (sala) mandar(UI.textoInvitar(sala.codigo, enlaceSala(sala.codigo)), "Invitación copiada. Pégala en el chat de tus amigos."); return true; },
    reintentar_invita() { abrirInvitacion(); return true; },
    /* baja la version nueva y vuelve a abrir el mismo enlace */
    actualizar_juego() {
      const ir = () => location.reload(), sw = navigator.serviceWorker; setTimeout(ir, 5000); if (!sw) { ir(); return true; }
      sw.addEventListener("controllerchange", ir); sw.getRegistration().then((r) => r && r.update()).catch(() => {}); avisar("", "Buscando la versión nueva..."); return undefined;
    },
    ir_unirse() { mensajeOnline = ""; quitarInvitacion(); pantalla = "unirse"; },
    clase_inv(v) { if (M.abierta(v)) claseInv = v; },
    crear_sala() {
      if (!M.completo()) { acciones.compra(); return; }
      if (!nombreValido()) return;
      creandoSala = true;
      pantalla = "clase";
    },
    unirse() { unirseASala(); return true; },
    empezar_online() { empezarOnline(); },
    abrir_ia() { eligeIA = !eligeIA; },
    sumar_ia(v) { eligeIA = false; if (sala && sala.rol === "anfitrion" && 1 + sala.jugadores.length + sala.ia.length < M.MAX_GRUPO) { sala.ia.push(v); escribirInfo(); } },
    quitar_ia(v) { if (sala && sala.rol === "anfitrion") { sala.ia.splice(+v, 1); escribirInfo(); } },
    cerrar_sala() {
      if (sala) red.escribir(`salas/${sala.codigo}/info/estado`, "cerrada");
      salirDeSala();
      pantalla = "online";
    },
    salir_sala() { salirDeSala(); s = null; yo = 0; pantalla = "online"; },
    tomar_mando() { pedirMando(); return true; },
    volver_sala() { volverASala(); return true; },
    continuar_aparte() { const g = leerAparte(); if (g) acciones.continuar(g); },
    ia_turno() {
      if (esInvitado() || !s || !s.combate) return true;
      const i = s.combate.turnoDe;
      procesar(() => M.como(s, i, () => M.accionJugador(s, M.iaAccion(s), 0)));
      return true;
    },
    nueva() { pantalla = "clase"; },
    /* ---- 0.39: la version de la app */
    atras() { pantalla = alVolver.pop() || "portada"; if (pantalla === "portada") acciones.portada(); },
    compra() { mensajeCompra = ""; irA("compra"); },
    heroes() { irA("heroes"); },
    heroe(v) { heroeVisto = v; irA("heroe"); },
    comprar_juego() {
      if (comprando) return true; comprando = true; mensajeCompra = "";
      ED.comprar().then((bien) => { comprando = false; if (!bien) mensajeCompra = "La compra no se completó. No se cobró nada."; else { M.comprado(); suena("logro"); heroeVisto = ""; pantalla = M.coleccion().fundador ? "heroes" : "regalo"; } dibujar(); },
        () => { comprando = false; mensajeCompra = "No se pudo conectar con la tienda. No se cobró nada."; dibujar(); });
      return undefined;
    },
    regalo_ver(v) { heroeVisto = v; },
    regalo_elegir() { if (M.regalar(heroeVisto)) { avisar("logro", "Tu héroe nuevo ya está listo para bajar."); heroeVisto = ""; if (M.paso().asp) aHeroes(); else pantalla = "regalo_asp"; } },
    regalo_heroe() { heroeVisto = ""; irA("regalo"); },
    regalo_asp() { heroeVisto = ""; irA("regalo_asp"); },
    regalo_asp_elegir() { if (M.regalarAspecto(heroeVisto)) { avisar("logro", `${M.ASPECTOS[heroeVisto].nombre}: ya lo llevas puesto.`); aHeroes(); } },
    /* 0.41: "Clase:1" se lo pone, "Clase:0" se lo quita. En partida cambia ahi mismo; en la sala de espera se avisa a quien manda */
    aspecto(v) {
      const [k, si] = String(v).split(":"); if (!M.ASPECTOS[k]) return true; if (!M.tieneAspecto(k)) { if (!M.completo() && !sala) { hoja = null; acciones.compra(); } return undefined; }
      if (esInvitado() && s && pantalla === "juego" && enviado) return true; /* espera a que llegue su jugada: solo viaja una cosa a la vez */
      M.ponerAspecto(k, +si); guardarColeccion();
      if (s && pantalla === "juego" && s.clase === k) { hacer("aspecto", +si); if (esInvitado()) M.vestirHeroe(s, si); }
      else if (pantalla === "sala_inv" && sala && sala.ficha && sala.ficha.clase === k) { sala.ficha = { ...sala.ficha, asp: +si }; red.escribir(ruta(`jugadores/${uid}`), sala.ficha).catch(() => {}); }
      return undefined;
    },
    buscar(v) { if (M.buscar(v)) { alVolver = []; pantalla = "heroes"; } },
    liberar(v) { if (M.liberar(v)) { suena("logro"); avisar("logro", "¡Se une a ti! Ya puedes jugar con este héroe."); alVolver = []; pantalla = "heroes"; } },
    seguir_partida() { const p = s && pantalla !== "juego" && s.escena === "tienda" && !sala; if (p) { pantalla = "juego"; return undefined; } return acciones.continuar(); },
    /* solo con ?edicion=app: para ver cada pantalla sin jugar 95 partidas */
    prueba(v) { if (!ED.prueba) return; const p = M.paso(); if (v === "esq") p.gana += 100; else if (v === "reto" && M.RETOS[p.busca]) p.av[p.busca] = M.RETOS[p.busca].meta; else if (v === "cero") { Object.keys(localStorage).filter((k) => k.startsWith("prueba_")).forEach((k) => localStorage.removeItem(k)); cargarColeccion(); alVolver = []; acciones.portada(); } },
    diario() { pantalla = "diario"; tablaSale = false; window.scrollTo(0, 0); if (conTabla()) window.MD_TABLA.refrescar(); },
    /* 0.56: la tabla tiene su propia pantalla. v = la pestana con la que se abre */
    tabla(v) { tablaVer = v || "hoy"; tablaSale = false; irA("tabla"); if (conTabla()) window.MD_TABLA.refrescar(); },
    reto() { pantalla = "reto"; s = null; yo = 0; tablaSale = false; window.scrollTo(0, 0); if (conTabla()) window.MD_TABLA.refrescar(); },
    reto_clase(v) { if (!M.abierta(v)) { if (!M.completo()) acciones.compra(); return; } retoClase = v; },
    reto_empezar() { const c = claseReto(); if (!M.abierta(c)) return; s = M.nuevoReto(c); yo = 0; historial = []; pantalla = "juego"; hoja = null; objetivo = 0; const l = s.reto.log; delete s.reto.log; empezar(l); window.scrollTo(0, 0); },
    reto_otra() { retoClase = s && s.reto ? s.clase : retoClase; MD_ESCENA.olvidar(); acciones.reto_empezar(); },
    reto_seguir() { const g = leerReto(); if (g) acciones.continuar(g); },
    reto_dejar() { try { localStorage.removeItem(CLAVE_RETO); } catch (e) { /* sin almacenamiento */ } },
    tabla_crear() { M.coleccion().ajustes.nombre = String(campos.tabla_nom || M.coleccion().ajustes.nombre || "").trim().slice(0, 12); window.MD_TABLA.crear(M.coleccion().ajustes.nombre); },
    tabla_entrar() { M.coleccion().ajustes.nombre = String(campos.tabla_nom || M.coleccion().ajustes.nombre || "").trim().slice(0, 12); window.MD_TABLA.entrar(campos.tabla_cod, M.coleccion().ajustes.nombre); },
    tabla_ver(v) { tablaVer = v; }, tabla_otra() { window.MD_TABLA.refrescar(); },
    tabla_salir(v) { if (v !== "si") { tablaSale = v !== "no"; return; } tablaSale = false; window.MD_TABLA.salir(); },
    tabla_compartir() { const e = enlaceWeb(); mandar(`Juguemos el desafío del día y el jefe de la semana en La Mazmorra del Dragón. Entra a Desafío del día, toca Tabla de amigos y pon este código: ${window.MD_TABLA.datos().cod}${e ? " " + e : ""}`); },
    diario_empezar() { if (!M.completo()) { acciones.compra(); return; } s = M.nuevoDiario(); yo = 0; historial = []; nuevas = []; M.entrarPiso(s); pantalla = "juego"; guardar(); guardarColeccion(); },
    diario_seguir() { const g = leerDia(); if (g) acciones.continuar(g); },
    compartir_dia() { const f = M.hoy(), v = M.diasDiario()[f]; if (v) mandar(UI.textoDiario(f, v, enlaceWeb())); return true; },
    titulo(v) { M.coleccion().ajustes.titulo = v; guardarColeccion(); },
    ver_clase(v) { if (!M.CLASES.includes(v)) return; claseVista = v; habVista = ""; saludaClase = true; if (M.abierta(v)) suena(ARMA[v], { tras: 120 }); },
    ver_hab(v) { habVista = habVista === v ? "" : v; },
    clase(v) { if (!M.abierta(v)) return; M.coleccion().ajustes.clase = v; habVista = ""; claseElegida = v; pantalla = "dificultad"; },
    sin_ventajas(v) { sinVentajas = v === "si"; },
    juramentos() { pantalla = "juramentos"; window.scrollTo(0, 0); },
    juramento(v) { juras = juras.includes(v) ? juras.filter((k) => k !== v) : M.limpiarJura(juras.concat(v)); },
    juras_listo(v) { if (v === "no") juras = []; pantalla = "dificultad"; window.scrollTo(0, 0); },
    ver_dif(v) { difVista = +v; },
    abrir_asp() { aspAbierto = !aspAbierto; },
    ver_punto(v) { elegido = { punto: v }; },
    ver_talento(v) { elegido = { talento: +v }; },
    dificultad(v) {
      aspAbierto = false;
      if (+v > 1 && !M.completo()) { acciones.compra(); return; }
      difElegida = +v; difVista = 0; if (M.coleccion().ajustes.dif !== +v) { M.coleccion().ajustes.dif = +v; guardarColeccion(); }
      if (creandoSala) { crearSala(); return true; }
      if (UI.piedra()) { compas = []; compaVista = ""; pantalla = "compa"; } else pantalla = "modo"; /* 0.54: solo o acompanado se decide en la misma pantalla */
    },
    volver_dificultad() { pantalla = "dificultad"; },
    modo(v) { if (v === "coop") { compas = []; pantalla = "compa"; } else empezarPartida(null); },
    modo_volver() { pantalla = "modo"; },
    compa(v) { /* con el diseno de piedra, tocar a quien ya va lo quita */
      compaVista = v; const i = UI.piedra() ? compas.lastIndexOf(v) : -1; if (i >= 0) compas.splice(i, 1); else if (compas.length < M.MAX_GRUPO - 1) compas.push(v);
    },
    otra_compa(v) { compaVista = v; if (compas.length < M.MAX_GRUPO - 1) compas.push(v); },
    ver_pieza(v) { piezaVista = v; },
    ver_taller(v) { itemTaller = v; bajaTaller = true; mensajeTaller = ""; },
    quitar_compa(v) { compas.splice(+v, 1); },
    empezar_grupo() { if (compas.length) empezarPartida(compas); },
    nube() { pantalla = "nube"; borrarNube = false; if (!window.MD_NUBE.activa()) window.MD_NUBE.alistar(); },
    nube_entrar() { window.MD_NUBE.entrar(); return true; },
    nube_ya() { window.MD_NUBE.sincronizar(); return true; },
    nube_salir() { window.MD_NUBE.salir(); return true; },
    nube_borrar(v) { if (v !== "si") { borrarNube = true; return; } borrarNube = false; window.MD_NUBE.borrarTodo(); return true; },
    nube_elegir(v) { window.MD_NUBE.elegir(v); return true; },
    continuar(dia = null) {
      const dada = dia && (dia.diario || dia.aparte || dia.reto) ? dia : null;
      if (!dada) {
      /* si justo se esta buscando en la nube, espera un momento: quizas hay una partida mas nueva */
      const p = esperoNube ? null : window.MD_NUBE.espera();
      if (p) { esperoNube = true; p.then(() => { if (pantalla === "portada") acciones.continuar(); esperoNube = false; dibujar(); }); return true; }
      if (window.MD_NUBE.estado().choque) { pantalla = "nube"; return; }
      }
      s = dada || leerGuardado();
      if (!s) return;
      M.migrar(s);
      yo = M.duenoDe(s);
      // Partida online guardada: sigue con la IA [la sala se cerro al salir]
      let vuelven = 0;
      for (let i = 0; i < M.nGrupo(s); i++) if (i !== yo) M.como(s, i, () => { if (s.control === "remoto") { s.control = "ia"; s.ausente = false; vuelven++; } });
      if (vuelven) delete s.online; /* desde aqui es una partida tuya, distinta de la que siga en la sala */
      if (vuelven) avisar("vuelve", "Tus compañeros de la sala siguen contigo, ahora controlados por la IA.");
      pantalla = "juego";
      historial = [];
      nuevas = s.combate ? [{ t: "info", m: "Retomas la pelea donde la dejaste." }] : [];
      objetivo = s.combate ? primerVivo() : 0;
      const ia = correrIA();
      if (ia.log.length) nuevas = nuevas.concat(ia.log);
    },
    async instalar() {
      if (!instalador) return;
      instalador.prompt();
      await instalador.userChoice;
      instalador = null;
    },
    ver_nodo(v) { nodoVisto = v; },
    ver_logros(v) { logroTab = v; window.scrollTo(0, 0); },
    camino(v) { if (!esInvitado() || M.seVota(s)) caminoSel = +v; },
    /* 0.37: tu voto. Cuando estan todos, el motor cuenta y el grupo sigue */
    votar() { if (caminoSel < 0) return; mensajePasillo = ""; hacer("votar_camino", caminoSel); },
    cerrar_voto() { if (esInvitado()) return; empezar(M.contarVotos(s, true)); },
    ir_camino() {
      if (esInvitado()) return;
      const l = M.elegirCamino(s, caminoSel); if (l === false) return;
      caminoSel = -1; mensajePasillo = ""; empezar(l); window.scrollTo(0, 0);
    },
    pelear() { if (esInvitado() || M.tramoPendiente(s) >= 0) return; empezar(M.nuevaHorda(s)); mensajePasillo = ""; },
    salir_intro() { nodoVisto = ""; if (esInvitado()) return; empezar(M.salirIntro(s)); },
    contrato(v) { if (esInvitado()) return; empezar(M.decidirContrato(s, v === "si")); },
    guardian(v) { if (esInvitado()) return; empezar(M.decidirGuardian(s, v === "si")); },
    evento(v) { mensajePasillo = ""; hacer("evento", v); },
    nell(v) { mensajePasillo = hacer("nell", v) || ""; },
    cerrar_evento() { hacer("cerrar_evento"); mensajePasillo = ""; },
    pocion_pasillo() { const c = hacer("pocion_pasillo"); mensajePasillo = c ? `Bebes una Poción: recuperas ${c} HP.` : ""; },
    ver(v) { logroTab = ""; volverA = coleccionVista ? volverA : (pantalla === "juego" ? "juego" : "portada"); coleccionVista = v; hoja = null; window.scrollTo(0, 0); },
    volver() { coleccionVista = null; canta = null; SON.cantar(null); clearInterval(siguiendo); window.scrollTo(0, 0); },
    cantar(id) { const abre = canta !== id; canta = abre ? id : null; if (abre) { const a = M.coleccion().ajustes; if (a.silencio) { a.silencio = false; ponerSonido(); } } SON.cantar(canta); clearInterval(siguiendo); if (canta) siguiendo = setInterval(seguir, 150); setTimeout(() => { const n = document.querySelector(".canto-fila.abierta"); if (n) n.scrollIntoView({ block: "start", behavior: quieto() ? "auto" : "smooth" }); }, 30); },
    categoria(v) { categoria = v; },
    capitulo(v) { capitulo = v; },
    arsenal(v) { capitulo = "objetos"; categoria = v; window.scrollTo(0, 0); },
    marco(v) { M.coleccion().ajustes.marco = v === "si"; guardarColeccion(); if (s && pantalla === "juego" && !esInvitado() && M.activoDe(s) === M.duenoDe(s)) { if (M.llevaMarco()) s.marco = 1; else delete s.marco; } },
    vibracion(v) {
      M.coleccion().ajustes.vibrar = v === "si";
      if (v === "si" && navigator.vibrate) navigator.vibrate(40);
    },
    tactica_ok(k) { const a = M.coleccion().ajustes; if (M.TACTICAS[k]) a.tacVistas = { ...(a.tacVistas || {}), [k]: 1 }; },
    cerrar_pagina() { paginaMia = 0; s.paginaNueva = 0; guardar(); },
    abismo() { if (esInvitado()) return; M.descenderAbismo(s); empezar([]); },
    /* 0.31: la ultima puerta. En grupo decide quien creo la sala */
    cruzar() { if (esInvitado()) return; M.cruzarPuerta(s); guardar(); window.scrollTo(0, 0); },
    puerta_volver() { if (esInvitado()) return; M.volverPuerta(s); guardar(); },
    puerta_entrar() { if (esInvitado()) return; empezar(M.entrarPuerta(s)); },
    final(v) { if (esInvitado()) return; const n = (campos.nombre || M.coleccion().ajustes.nombre || "").trim(); M.elegirFinal(s, v, n); guardarColeccion(); empezar([]); window.scrollTo(0, 0); },
    fin_puerta() { if (esInvitado()) return; borrarGuardado(); acciones.portada(); },
    terminar() { if (esInvitado()) return; M.terminarPartida(s); borrarGuardado(); acciones.portada(); },
    talento(v) { elegido = {}; const [n, k] = v.split(":").map(Number); hacer("talento", n, k); },
    fragmento() {
      mensajeTienda = hacer("fragmento") || "Tobías te entrega un Fragmento de Runa. Al tocarlo, se funde con tu arma.";
    },
    objetivo(v) { objetivo = +v; },
    cronica() { const b = app.querySelector(".z-cron"), si = app.classList.toggle("lee-cronica"); if (b) b.setAttribute("aria-expanded", si); const c = document.getElementById("cronica"); if (c) c.scrollTop = c.scrollHeight; return true; },
    diseno(v) { M.coleccion().ajustes.diseno = v; guardarColeccion(); window.scrollTo(0, 0); },
    atacar() { jugar("atacar"); return true; },
    habilidad(v, directo) {
      if (!directo && mostrarDescripcion("habilidad")) return;
      if (s.clase === "Alquimista") { hoja = "frasco"; return; }
      const h1 = { Nigromante: "almas", Cazadora: "trampas", Runista: "runas", Cantor: "canciones" }[s.clase];
      if (h1) { hoja = h1; return; }
      jugar("habilidad"); return true;
    },
    hab2(v, directo) {
      if (!directo && mostrarDescripcion("hab2")) return;
      if (s.clase === "Alquimista") { hoja = "brebaje"; return; }
      jugar("hab2"); return true;
    },
    hab3(v, directo) {
      if (!directo && mostrarDescripcion("hab3")) return;
      if (s.clase === "Runista") { hoja = "circulo"; return; }
      jugar("hab3"); return true;
    },
    definitiva(v, directo) { if (!directo && mostrarDescripcion("definitiva")) return; jugar("definitiva"); return true; },
    usar_hab(v) { hoja = null; return acciones[v](null, true); },
    graficos(v) { M.coleccion().ajustes.graficos = v; guardarColeccion(); },
    tutorial() { M.coleccion().ajustes.tutorial = 0; hoja = null; guardarColeccion(); },
    compartir() {
      mandar(UI.textoCompartir(s, yo, enlaceWeb()));
      return true;
    },
    toque(v) { M.coleccion().ajustes.toque = v === "si"; guardarColeccion(); },
    /* sonido: el altavoz de arriba calla todo; en Ajustes se apagan por separado */
    altavoz() { const a = M.coleccion().ajustes, no = a.efectos === false && a.musica === false; if (a.silencio || no) { a.silencio = false; if (no) a.efectos = a.musica = true; } else a.silencio = true; guardarColeccion(); ponerSonido(); },
    efectos(v) { const a = M.coleccion().ajustes; if (v === "si" && a.silencio) { a.silencio = false; a.musica = false; } a.efectos = v === "si"; guardarColeccion(); ponerSonido(); },
    musica(v) { const a = M.coleccion().ajustes; if (v === "si" && a.silencio) { a.silencio = false; a.efectos = false; } a.musica = v === "si"; guardarColeccion(); ponerSonido(); },
    estilo(v) { const a = M.coleccion().ajustes; if (a.silencio) { a.silencio = false; a.efectos = false; } a.estilo = v; a.musica = true; guardarColeccion(); ponerSonido(); },
    volumen(v) { const a = M.coleccion().ajustes; a.volumen = v; a.silencio = false; guardarColeccion(); ponerSonido(); },
    kit() { hoja = "equipo"; seccionEquipo = "kit"; verHeroe = null; },
    ver_seccion(v) { seccionEquipo = v; },
    breb_dest(v) { brebDest = v; },
    esquivar() { jugar("esquivar"); return true; },
    usar(v) { jugar(v); return true; },
    objetos() { hoja = "objetos"; },
    estados() { hoja = "estados"; },
    equipo() { hoja = "equipo"; seccionEquipo = "equipo"; verHeroe = null; piezaVista = ""; },
    ver_heroe(v) { verHeroe = +v; },
    ficha(v) { hoja = "equipo"; seccionEquipo = "equipo"; verHeroe = +v; },
    cerrar() { hoja = null; verHeroe = null; },
    punto(v) { elegido = {}; hacer("punto", v); },
    cofre(v) { hacer("cofre", v === "equipar"); mensajeTienda = ""; vista = "puesto"; },
    taller() { vista = "taller"; mensajeTaller = ""; itemTaller = ""; window.scrollTo(0, 0); },
    tienda() { vista = "puesto"; mensajeTienda = ""; },
    seccion(v) { seccionTaller = v; mensajeTaller = ""; itemTaller = ""; window.scrollTo(0, 0); },
    forjar(v) {
      const k = +v;
      const nombre = M.objetoReceta(s, M.recetas()[k].res).nombre; // la Corona no es un objeto de mochila
      mensajeTaller = hacer("forjar", k) || `Tobías martilla durante horas. Forjaste ${nombre}.`;
    },
    pieza(v) { mensajeTaller = hacer("pieza", v) || `Compras ${M.objeto(v).nombre}.`; },
    vender(v) { itemTaller = ""; const r = hacer("vender", +v); mensajeTaller = r ? `Vendes ${r.nombre} por ${r.oro} de oro.` : ""; },
    desarmar(v) { itemTaller = ""; mensajeTaller = hacer("desarmar", +v) || "Tobías separa el combinado y te devuelve sus dos piezas."; },
    grabar(v) { const r = hacer("grabar", v); mensajeTaller = r || `Tobías repasa la runa con su cincel: ${M.textoRuna(s[v].runa)}.`; },
    comprar(v) {
      const error = hacer("comprar", v);
      const nombres = { pocion: "Compras una Poción.", elixir: "Compras un Elixir.", antidoto: "Compras un Antídoto.",
        forja: "Tobías martilla tu arma: +4 de ataque.", descanso: "Descansas junto al fuego de Tobías." };
      mensajeTienda = error || nombres[v];
    },
    avanzar() {
      if (!M.completo() && s.piso === M.PISOS_GRATIS && !s.online) { guardar(); irA("fin_gratis"); return; } /* 0.39: hasta aqui la parte gratis */
      mensajeTienda = ""; hacer("listo"); },
    no_listo() { hacer("no_listo"); },
  };

  /* el sonido de cada boton: comprar suena a moneda si te alcanzo y a error si no; forjar, a yunque */
  const MUDOS = ["atacar", "esquivar", "usar", "usar_hab", "ia_turno"];
  function sonarBoton(que, v, oro) {
    if (MUDOS.includes(que)) return;
    const pago = s && s.oro !== oro;
    if (que === "ver_clase") { /* ya suena su arma */ } else if (que === "cerrar" || que === "volver" || que === "salir_partida") suena("cerrar");
    else if (que === "cofre") suena(v === "equipar" ? "equipa" : v === "seguir" ? "toque" : "moneda");
    else if (que === "comprar") suena(!pago ? "error" : v === "forja" ? "yunque" : v === "descanso" ? "pocion" : "moneda");
    else if (["forjar", "grabar", "desarmar"].includes(que)) suena(/^Tobías/.test(mensajeTaller) ? "yunque" : "error");
    else if (["pieza", "vender", "fragmento"].includes(que)) suena(pago ? "moneda" : "error");
    else if (que === "punto") suena("apoyo"); else if (que === "talento") suena("luz"); else if (que === "ver" || que === "cerrar_pagina") suena("pagina");
    else suena("toque");
  }
  app.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-accion]");
    if (!el || el.disabled) return;
    // Tocar el velo cierra la hoja; tocar dentro de la hoja no
    if (el.classList.contains("velo") && ev.target !== el) return;
    const fn = acciones[el.dataset.accion];
    if (!fn) return;
    if (suprimirClic) { suprimirClic = false; return; }
    const que = el.dataset.accion, oro = s ? s.oro : 0;
    const yaDibujo = fn(el.dataset.valor);
    sonarBoton(que, el.dataset.valor, oro);
    if (!yaDibujo) dibujar();
  });

  app.addEventListener("input", (ev) => {
    const c = ev.target.dataset && ev.target.dataset.campo;
    if (!c) return;
    campos[c] = c === "codigo" || c === "tabla_cod" ? ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : ev.target.value;
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && hoja) { hoja = null; dibujar(); }
  });

  /* ------------------------------------------------------------ COOPERATIVO ONLINE
   * salas/COD/anfitrion  uid de quien manda: quien la creo o, desde la 0.34, quien tomo el mando despues
   * salas/COD/info       nombre, clase, dificultad, estado, version y companeros IA
   * salas/COD/puestos/N  uid de cada invitado [1 a 4]
   * salas/COD/jugadores/UID  nombre, clase y puesto de cada invitado
   * salas/COD/estado     la partida [la escribe solo el anfitrion]
   * salas/COD/acciones/UID   la ultima accion de cada invitado
   * salas/COD/presencia/UID  quien esta conectado */
  const LETRAS = "ACDEFHJKLMNPRTUVWXY3479"; // sin letras que se confunden [O/0, I/1, B/8, S/5, G/6]
  const ruta = (r) => `salas/${sala.codigo}/${r}`;

  function nombreValido() {
    campos.nombre = (campos.nombre || "").trim().slice(0, 12);
    if (!campos.nombre) { mensajeOnline = "Escribe tu nombre: es el que verá tu grupo."; return false; }
    M.coleccion().ajustes.nombre = campos.nombre;
    return true;
  }
  async function conectar() {
    if (red && uid) return true;
    red = window.MD_RED.crear();
    if (!red) { mensajeOnline = "Falta configurar Firebase."; return false; }
    conectando = true; dibujar();
    try {
      uid = await conTiempo(red.iniciar(), 20000);
      return true;
    } catch (e) {
      red = null;
      mensajeOnline = "No se pudo conectar. Revisa tu internet y que el inicio de sesión anónimo esté activado en Firebase.";
      return false;
    } finally { conectando = false; }
  }
  /* Si la base de datos no responde [no existe, databaseURL equivocada, reglas sin publicar], no esperar para siempre */
  function conTiempo(promesa, ms = 12000) {
    return Promise.race([promesa, new Promise((_, mal) => setTimeout(() => mal(new Error("tiempo")), ms))]);
  }
  const ERROR_BASE = "La base de datos no responde. Revisa que la Realtime Database esté creada, que databaseURL en js/firebase-config.js sea la que muestra Firebase y que publicaste las reglas.";
  function escuchar(r, cb) { quitar.push(red.escuchar(ruta(r), cb)); }
  function dejarDeOir() {
    quitar.forEach((f) => { try { f(); } catch (e) { /* nada */ } });
    quitar = [];
  }
  function salirDeSala() {
    dejarDeOir(); clearTimeout(relojMando);
    if (sala && red && uid) {
      red.borrar(ruta(`presencia/${uid}`)).catch(() => {});
      if (sala.rol === "invitado" && sala.estadoSala !== "jugando") {
        red.borrar(ruta(`jugadores/${uid}`)).catch(() => {});
        if (sala.puesto) red.borrar(ruta(`puestos/${sala.puesto}`)).catch(() => {});
      }
    }
    sala = null;
    enviado = false;
  }
  function presenciaPropia() {
    const r = ruta(`presencia/${uid}`);
    red.escribir(r, true);
    red.alDesconectar(r, null);
    // si se corta y vuelve internet, Firebase borra la presencia: volver a marcarla
    quitar.push(red.conexion((ok) => { if (ok && sala) { red.escribir(r, true); red.alDesconectar(r, null); } }));
  }
  /* Lo que muestran las pantallas de la sala */
  let eligeIA = false; /* 0.52: la hoja para sumar un companero IA */
  function datosSala() {
    const p = sala.presencias || {};
    const jugadores = Object.entries(sala.jugadoresRaw || {})
      .map(([u, j]) => ({ uid: u, nombre: String(j.nombre || "").slice(0, 12), clase: M.CLASES.includes(j.clase) ? j.clase : "Guerrero", puesto: +j.puesto || 9, presente: !!p[u], asp: j.asp ? 1 : 0 }))
      .sort((a, b) => a.puesto - b.puesto).slice(0, M.MAX_GRUPO - 1);
    sala.jugadores = jugadores;
    return { uid, eligeIA, codigo: sala.codigo, rol: sala.rol, anfitrion: sala.rol === "anfitrion" ? campos.nombre : sala.anfitrion,
      clase: sala.rol === "anfitrion" ? sala.clase : (sala.info || {}).clase || sala.clase, miClase: sala.clase, dif: sala.dif, jugadores, ia: sala.ia || [], anfitrionPresente: sala.anfitrionPresente, jugando: sala.estadoSala === "jugando", jura: sala.rol === "anfitrion" ? juras : M.limpiarJura((sala.info || {}).jura) };
  }
  function escribirInfo() {
    red.escribir(ruta("info"), { nombre: campos.nombre, clase: sala.clase, dif: sala.dif, sinVentajas, jura: juras, ia: sala.ia,
      estado: sala.estadoSala || "esperando", version: VERSION_RED, creada: sala.creada });
  }

  /* Anfitrion: reclama un codigo libre y espera a los demas */
  async function crearSala() {
    creandoSala = false;
    pantalla = "online";
    if (!(await conectar())) { dibujar(); return; }
    let codigo = null;
    for (let i = 0; i < 8 && !codigo; i++) {
      const c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join("");
      try { if (await conTiempo(red.reclamar(`salas/${c}/anfitrion`, uid))) codigo = c; } catch (e) {
        if (e.message === "tiempo") { mensajeOnline = ERROR_BASE; dibujar(); return; }
        if (/permission/i.test(e.message || e.code || "")) { mensajeOnline = "Firebase rechazó crear la sala: publica las reglas de firebase-reglas.json."; dibujar(); return; }
      }
    }
    if (!codigo) { mensajeOnline = "No se pudo crear la sala. Revisa las reglas de la base de datos."; dibujar(); return; }
    sala = { codigo, rol: "anfitrion", clase: claseElegida, dif: difElegida, ia: [], jugadores: [], jugadoresRaw: {}, presencias: {}, creada: Date.now(), estadoSala: "esperando" };
    escribirInfo();
    presenciaPropia();
    escuchar("jugadores", (v) => { if (sala) { sala.jugadoresRaw = v || {}; alCambiarPresencia(); } });
    escuchar("presencia", (v) => { if (sala) { sala.presencias = v || {}; alCambiarPresencia(); } });
    pantalla = "sala_anf";
    dibujar();
  }
  /* Alguien entra o se va. En la partida, la IA juega por quien se desconecta hasta que vuelva. */
  function alCambiarPresencia() {
    if (!sala) return;
    const p = sala.presencias || {};
    if (s && pantalla === "juego" && sala.rol === "anfitrion") {
      let cambio = false;
      for (let i = 0; i < M.nGrupo(s); i++) {
        if (i !== yo) M.como(s, i, () => {
          if (s.control !== "remoto") return;
          const presente = !!p[s.uid];
          if (s.ausente && presente) { s.ausente = false; cambio = true; avisar("vuelve", `${s.nom} volvió a la partida.`); }
          else if (!s.ausente && !presente) { s.ausente = true; cambio = true; avisar("red", `${s.nom} se desconectó: la IA juega por él hasta que vuelva.`); }
        });
      }
      if (cambio) {
        const ia = correrIA();
        if (ia.log.length) { historial = historial.concat(nuevas); nuevas = ia.log; }
        const voto = M.contarVotos(s); if (voto) empezar(voto); /* 0.37: el que faltaba votar se fue */
        if (s.escena === "derrota") borrarGuardado(); else guardar();
      }
    }
    dibujar();
  }
  function empezarOnline() {
    if (!sala) return;
    const d = datosSala();
    if (1 + d.jugadores.length + d.ia.length < 2 || !d.jugadores.every((j) => j.presente)) return;
    const comp = d.jugadores.map((j) => ({ clase: j.clase, nom: j.nombre, control: "remoto", uid: j.uid, logros: (sala.jugadoresRaw[j.uid] || {}).logros || {}, asp: (sala.jugadoresRaw[j.uid] || {}).asp ? 1 : 0, marco: (sala.jugadoresRaw[j.uid] || {}).marco ? 1 : 0 }))
      .concat(d.ia.map((c) => ({ clase: c, control: "ia" }))).slice(0, M.MAX_GRUPO - 1);
    s = M.nuevaPartida(sala.clase, sala.dif, false, sinVentajas, comp, campos.nombre, juras);
    yo = 0;
    s.online = { codigo: sala.codigo, id: `${sala.codigo}-${Date.now().toString(36)}` };
    s.uid = uid; /* 0.34: si otro toma el mando, asi se reconoce este heroe cuando vuelva */
    M.entrarPiso(s);
    historial = []; nuevas = [];
    pantalla = "juego";
    sala.estadoSala = "jugando";
    escribirInfo();
    escuchar("acciones", alRecibirAcciones);
    escuchar("anfitrion", alCambiarMando);
    recordarSala();
    guardar();
  }
  /* Lo que manda cada invitado: solo cuenta la ultima accion nueva de cada uno */
  const OPS_INVITADO = Object.keys(OPS).concat(["accion"]);
  function alRecibirAcciones(v) {
    if (!v || !s || !sala || sala.rol !== "anfitrion") return;
    Object.entries(v).forEach(([quien, a]) => {
      if (!a || typeof a.id !== "number" || (ultimas[quien] || 0) >= a.id) return;
      ultimas[quien] = a.id;
      const i = M.indiceDe(s, quien);
      if (i < 0 || i === yo || !OPS_INVITADO.includes(a.op)) return;
      const args = Array.isArray(a.args) ? a.args.slice(0, 3) : [];
      if (a.op === "accion") {
        if (!s.combate || s.combate.turnoDe !== i || typeof args[0] !== "string") { publicar(); return; }
        procesar(() => M.como(s, i, () => M.accionJugador(s, args[0], +args[1] || 0)));
        return;
      }
      const pisoAntes = s.piso;
      const r = M.como(s, i, () => OPS[a.op](...args));
      if (Array.isArray(r)) { empezar(r); dibujar(); return; } // un Mimic
      const ia = correrIA();
      if (ia.log.length && s.combate) { historial = []; nuevas = ia.log; objetivo = primerVivo(); }
      if (s.piso !== pisoAntes) { vista = "puesto"; mensajeTienda = ""; }
      guardar();
      dibujar();
    });
  }
  /* El anfitrion publica la partida cada vez que se dibuja algo nuevo */
  function publicar() {
    if (!sala || sala.rol !== "anfitrion" || !s || pantalla !== "juego") return;
    const txt = JSON.stringify(s);
    const lineas = historial.concat(nuevas).slice(-30);
    const log = JSON.stringify(lineas);
    const ack = JSON.stringify(ultimas);
    if (txt + log + ack === ultimoPublicado) return;
    ultimoPublicado = txt + log + ack;
    red.escribir(ruta("estado"), { s: txt, log, n: Math.min(nuevas.length, lineas.length), ack, anfitrion: campos.nombre || "Anfitrión", hora: Date.now() }).catch(() => {});
  }

  /* Invitado: entra con el codigo, elige clase y juega con su heroe */
  async function unirseASala() {
    mensajeOnline = "";
    const codigo = (campos.codigo || "").toUpperCase();
    if (!/^[A-Z0-9]{4}$/.test(codigo)) { mensajeOnline = "El código tiene 4 letras o números."; dibujar(); return; }
    if (!nombreValido()) { dibujar(); return; }
    if (!(await conectar())) { dibujar(); return; }
    let info = null;
    try { info = await conTiempo(red.leer(`salas/${codigo}/info`)); } catch (e) {
      mensajeOnline = e.message === "tiempo" ? ERROR_BASE : "No se pudo leer la sala: revisa las reglas de la base de datos."; dibujar(); return;
    }
    if (!info) { mensajeOnline = "No existe una sala con ese código."; dibujar(); return; }
    if (info.version !== VERSION_RED) { mensajeOnline = `La sala es de otra versión del juego [${info.version}]. Actualicen todos.`; dibujar(); return; }
    if (info.estado === "cerrada") { olvidarSala(); mensajeOnline = "Esa sala ya se cerró."; dibujar(); return; }
    const manda = await red.leer(`salas/${codigo}/anfitrion`).catch(() => null), esMia = manda === uid;
    if (esMia && info.estado !== "jugando") { mensajeOnline = "Esa sala es tuya, pero la partida no llegó a empezar. Crea otra."; dibujar(); return; }
    const puestos = (await red.leer(`salas/${codigo}/puestos`).catch(() => null)) || {};
    let puesto = +(Object.keys(puestos).find((k) => puestos[k] === uid) || 0);
    if (!puesto && !esMia) {
      if (info.estado !== "esperando") { if ((leerSala() || {}).codigo === codigo) olvidarSala(); mensajeOnline = "Esa partida ya empezó."; dibujar(); return; }
      const ocupados = Object.values(puestos).filter(Boolean).length + (info.ia || []).length;
      if (ocupados >= M.MAX_GRUPO - 1) { mensajeOnline = "Esa sala está llena."; dibujar(); return; }
      for (let k = 1; k < M.MAX_GRUPO && !puesto; k++) {
        if (puestos[k]) continue;
        if (await red.reclamar(`salas/${codigo}/puestos/${k}`, uid).catch(() => false)) puesto = k;
      }
      if (!puesto) { mensajeOnline = "Esa sala está llena."; dibujar(); return; }
    }
    sala = { codigo, rol: "invitado", clase: claseInv, puesto, anfitrion: info.nombre, anfitrionUid: manda, anfitrionPresente: true,
      dif: info.dif, ia: info.ia || [], info, jugadoresRaw: {}, presencias: {}, estadoSala: info.estado };
    const L = M.coleccion().logros || {};
    sala.ficha = { nombre: campos.nombre, clase: claseInv, puesto, asp: M.llevaAspecto(claseInv) ? 1 : 0, marco: M.llevaMarco() ? 1 : 0,
      logros: { horda: !!L.horda, legendario: !!L.legendario, nivel: !!L.nivel, dragon: !!L.dragon, codice: !!L.codice } };
    if (!esMia) await red.escribir(ruta(`jugadores/${uid}`), sala.ficha);
    quitarInvitacion();
    pantalla = "sala_inv";
    oirComoInvitado();
    dibujar();
  }
  function oirComoInvitado() {
    presenciaPropia();
    escuchar("presencia", (p) => { if (!sala) return; sala.presencias = p || {}; vigilarMando(); dibujar(); });
    escuchar("jugadores", (v) => { if (sala) { sala.jugadoresRaw = v || {}; if (pantalla === "sala_inv") dibujar(); } });
    escuchar("info", (v) => {
      if (!sala || !v) return;
      sala.ia = v.ia || []; sala.info = v;
      sala.estadoSala = v.estado;
      if (v.estado === "cerrada") { olvidarSala(); mensajeOnline = `${sala.anfitrion} cerró la sala.`; salirDeSala(); s = null; pantalla = "online"; }
      dibujar();
    });
    escuchar("estado", alRecibirEstado);
    escuchar("anfitrion", alCambiarMando); /* despues de "estado": al tomar el mando ya se tiene la ultima partida */
  }

  /* ------------------------------------------------------------ 0.34: EL MANDO PASA DE UNO A OTRO
   * Todos tienen una copia de la partida [llega en "estado"]. Quien toma el mando sigue desde su copia:
   * corre el motor, juega a la IA y publica. El que se fue queda como un invitado mas y puede volver. */
  /* A quien le toca si sale quien manda: el primero del grupo que este conectado */
  function heredero() {
    if (!sala || sala.rol !== "anfitrion" || !s) return null;
    const p = sala.presencias || {};
    for (let i = 0; i < M.nGrupo(s); i++) {
      const h = i === yo ? null : M.como(s, i, () => ({ uid: s.uid, nom: s.nom, control: s.control }));
      if (h && h.control === "remoto" && p[h.uid]) return h;
    }
    return null;
  }
  /* Quien manda sale por el boton: entrega el mando antes de irse. Si la base no lo permite, la sala se cierra como antes */
  function cederMando() {
    const h = heredero();
    if (!h) return;
    const r = red, base = `salas/${sala.codigo}`;
    recordarSala(); sala.cedida = true;
    conTiempo(r.escribir(`${base}/anfitrion`, h.uid)).catch((e) => {
      r.escribir(`${base}/info/estado`, "cerrada"); olvidarSala();
      avisar("red", /permission/i.test(e.message || e.code || "") ? "No se pudo pasar el mando y la sala se cerró: falta publicar las reglas nuevas de Firebase." : "No se pudo pasar el mando y la sala se cerró. Tu partida está guardada.");
      if (pantalla === "portada") dibujar();
    });
  }
  /* Quien manda se desconecto: un invitado lo reemplaza. Si dos lo piden a la vez, solo entra el primero */
  async function pedirMando() {
    if (!sinMando()) return;
    const viejo = sala.anfitrionUid;
    try {
      const r = await conTiempo(red.transaccion(ruta("anfitrion"), (a) => (a === viejo || a === null ? uid : undefined)));
      if (!r.hecho) avisar("red", "Otra persona ya tomó el mando.");
    } catch (e) {
      avisar("red", /permission/i.test(e.message || e.code || "") ? "No se pudo tomar el mando. Quizá ya volvió; si no, falta publicar las reglas nuevas de Firebase." : "No se pudo tomar el mando. Revisa tu internet.");
    }
    dibujar();
  }
  function alCambiarMando(v) {
    if (!sala || !v || sala.cedida) return;
    const cambio = sala.anfitrionUid !== v; sala.anfitrionUid = v;
    if (sala.rol === "anfitrion") { if (v !== uid) perderMando(); return; }
    if (v === uid) { recibirMando(); return; }
    if (cambio) { sala.seFue = 0; vigilarMando(); dibujar(); }
  }
  /* Ahora manda este celular: sigue desde la ultima partida que recibio */
  function recibirMando() {
    if (!esInvitado() || !s || pantalla !== "juego" || M.indiceDe(s, uid) < 0) return; /* sin partida todavia: se repite cuando llegue */
    dejarDeOir(); clearTimeout(relojMando);
    yo = M.indiceDe(s, uid); M.activar(s, yo);
    const p = sala.presencias || {}, antes = M.tomarMando(s, yo, (u) => !!p[u]), g = leerGuardado();
    if (g && (g.online || {}).id !== (s.online || {}).id) s.aparte = 1; else delete s.aparte;
    sala.rol = "anfitrion"; sala.estadoSala = "jugando"; enviado = false; ultimoPublicado = ""; campos.nombre = s.nom || campos.nombre;
    Object.keys(ultimas).forEach((k) => delete ultimas[k]); Object.assign(ultimas, sala.ack || {});
    red.escribir(ruta("info"), { ...sala.info, nombre: campos.nombre, clase: s.clase, estado: "jugando" });
    if (antes && antes.uid && sala.puesto) { /* el que salio se queda con mi puesto: asi puede volver */
      red.escribir(ruta(`puestos/${sala.puesto}`), antes.uid);
      red.escribir(ruta(`jugadores/${antes.uid}`), { nombre: String(antes.nom || "").slice(0, 12), clase: antes.clase, puesto: sala.puesto });
      sala.puesto = 0;
    }
    presenciaPropia();
    escuchar("jugadores", (v) => { if (sala) sala.jugadoresRaw = v || {}; });
    escuchar("presencia", (v) => { if (sala) { sala.presencias = v || {}; alCambiarPresencia(); } });
    escuchar("acciones", alRecibirAcciones);
    escuchar("anfitrion", alCambiarMando);
    avisar("vuelve", antes ? `${antes.nom || "Quien mandaba"} salió. Ahora mandas tú: decides cuándo seguir entre peleas.` : "Volviste a la sala.");
    const ia = correrIA();
    if (ia.log.length) { historial = historial.concat(nuevas); nuevas = ia.log; }
    if (s.combate) { if (!s.combate.enemigos[objetivo] || s.combate.enemigos[objetivo].hp <= 0) objetivo = primerVivo(); }
    if (s.escena === "derrota") borrarGuardado(); else guardar();
    recordarSala(); dibujar();
  }
  /* Volvio el internet y otro ya habia tomado el mando: este celular pasa a ser invitado */
  function perderMando() {
    const nuevo = sala.anfitrionUid;
    dejarDeOir(); sala.rol = "invitado"; sala.puesto = 0; sala.seFue = 0; sala.anfitrionPresente = true; enviado = false; hoja = null;
    const i = s ? M.indiceDe(s, nuevo) : -1; if (i >= 0) sala.anfitrion = M.como(s, i, () => s.nom);
    avisar("red", `Te desconectaste y ${sala.anfitrion || "otro jugador"} tomó el mando. Sigues con tu héroe.`);
    oirComoInvitado(); dibujar();
  }
  function volverASala() {
    const m = leerSala();
    if (!m) { dibujar(); return; }
    campos.codigo = m.codigo; campos.nombre = m.nombre || campos.nombre || M.coleccion().ajustes.nombre || ""; claseInv = m.clase;
    mensajeOnline = ""; pantalla = "online";
    unirseASala();
  }
  /* En el menu, sin molestar: si la sala ya se cerro, el boton se va */
  async function revisarSala() {
    const m = leerSala();
    if (!m || sala) return;
    try {
      if (!red || !uid) { const r = window.MD_RED.crear(); if (!r) return; const u = await conTiempo(r.iniciar(), 20000); if (!uid) { red = r; uid = u; } }
      const i = await conTiempo(red.leer(`salas/${m.codigo}/info`));
      if (sala || (leerSala() || {}).codigo !== m.codigo) return;
      if (!i || i.estado !== "jugando" || i.version !== VERSION_RED) { olvidarSala(); if (pantalla === "portada" && !coleccionVista) dibujar(); }
    } catch (e) { /* sin internet: el boton se queda */ }
  }
  function alRecibirEstado(v) {
    if (!v || !sala || sala.rol !== "invitado") return;
    let nuevo, lineas;
    try { nuevo = JSON.parse(v.s); lineas = JSON.parse(v.log || "[]"); } catch (e) { return; }
    const i = M.indiceDe(nuevo, uid);
    if (i < 0) return;
    const antes = s && pantalla === "juego" ? foto() : null;
    const mismoCombate = !!(antes && s.combate && nuevo.combate && s.piso === nuevo.piso && s.horda === nuevo.horda
      && s.combate.extra === nuevo.combate.extra && antes.n <= nuevo.combate.enemigos.length);
    s = nuevo;
    yo = i;
    M.activar(s, yo);
    if (s.online && s.online.id) cobrar(); else s.paginaNueva = 0;
    sala.anfitrion = v.anfitrion || sala.anfitrion;
    recordarSala();
    const n = Math.max(0, Math.min(+v.n || 0, lineas.length));
    historial = lineas.slice(0, lineas.length - n);
    nuevas = lineas.slice(lineas.length - n);
    const c = s.combate;
    let ack = {};
    try { ack = JSON.parse(v.ack || "{}"); } catch (e) { ack = {}; }
    sala.ack = ack;
    if (!c || c.turnoDe !== yo || c.idTurno !== enviado || (ack[uid] || 0) >= idAccion) enviado = false;
    if (c && (!c.enemigos[objetivo] || c.enemigos[objetivo].hp <= 0)) objetivo = primerVivo();
    if (!c && hoja !== "equipo" && hoja !== "salir") hoja = null;
    pantalla = "juego";
    if (sala.anfitrionUid === uid) { recibirMando(); return; } /* vuelve quien mandaba y nadie lo reemplazo */
    if (mismoCombate) mostrarTras(antes, nuevas, null);
    else dibujar();
  }
  function enviarOp(op, args) {
    idAccion = Math.max(idAccion + 1, Date.now());
    red.escribir(ruta(`acciones/${uid}`), { id: idAccion, op, args: args.map((x) => (x === undefined ? 0 : x)) }).catch(() => {});
  }
  function enviarAccion(accion) {
    const c = s && s.combate;
    if (!c || c.turnoDe !== yo || enviado) return;
    enviado = c.idTurno || 1;
    enviarOp("accion", [accion, objetivo]);
    hoja = null;
    // si el anfitrion no la acepto [por ejemplo, sin energia], volver a dejar elegir
    const id = enviado;
    setTimeout(() => { if (enviado === id && s && s.combate && s.combate.idTurno === id) { enviado = false; dibujar(); } }, 6000);
    dibujar();
  }

  /* ------------------------------------------------------------ PWA */
  window.addEventListener("beforeinstallprompt", (ev) => {
    ev.preventDefault();
    instalador = ev;
    if (pantalla === "portada") dibujar();
  });
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => { /* sin modo sin conexion: el juego funciona igual */ });
    });
  }

  dibujar();
  iniciarNube();
  window.addEventListener("hashchange", abrirInvitacion);
  if (codigoDelEnlace()) abrirInvitacion(); else revisarSala();
})();
