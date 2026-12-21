/* La Mazmorra del Dragon - arranque, guardado y control de pantallas. */
(function () {
  "use strict";
  const M = window.MD_MOTOR;
  const UI = window.MD_UI;
  const app = document.getElementById("app");
  const CLAVE = "md_partida_v1"; // se mantiene: las partidas de la 0.1 se convierten con M.migrar
  const CLAVE_COL = "md_coleccion_v1"; // Codice, Cronicas, logros, records y ajustes: duran entre partidas

  let piezaDesc = null; // 0.11: habilidad cuya descripcion se esta mostrando
  let suprimirClic = false; // despues de mantener presionado no se usa la habilidad
  let brebDest = "yo"; // v8.1: para quien es el proximo Brebaje del Alquimista
  let s = null;                 // estado de la partida [lo que se guarda]
  let pantalla = "portada";     // portada | clase | dificultad | juego
  let claseElegida = null;
  let historial = [];           // cronica del combate actual
  let nuevas = [];
  let objetivo = 0;
  let hoja = null;              // objetos | equipo
  let mensajeTienda = "";
  let vista = "puesto";         // puesto | taller [dentro de la tienda]
  let seccionTaller = "recetas";
  let mensajeTaller = "";
  let mensajePasillo = "";
  let instalador = null;        // evento beforeinstallprompt
  let coleccionVista = null;    // cronicas | codice | logros [encima de la portada o de la partida]
  let volverA = "portada";
  let categoria = "Guerrero";
  let avisosVisibles = [];
  let relojAvisos = null;
  let sinVentajas = false;
  let difElegida = 1;

  /* ------------------------------------------------------------ COOPERATIVO ONLINE [estado de la sesion] */
  const VERSION_RED = "0.11";
  let red = null;               // transporte [MD_RED]
  let uid = null;
  let sala = null;              // { codigo, rol: anfitrion | invitado, ... }
  let quitar = [];              // funciones para dejar de escuchar
  let campos = { nombre: "", codigo: "" };
  let mensajeOnline = "";
  let conectando = false;
  let claseInv = "Mago";
  let creandoSala = false;      // el anfitrion esta eligiendo clase y dificultad para su sala
  let estadoInv = null;         // invitado: la partida que publica el anfitrion
  let historialInv = [];
  let objetivoInv = 0;
  let enviado = false;          // invitado: ya mando su accion de este turno
  let ultimoPublicado = "";
  function empezarPartida(compa) {
    s = M.nuevaPartida(claseElegida, difElegida, false, sinVentajas, compa);
    M.entrarPiso(s);
    pantalla = "juego";
    guardar();
  }

  /* ------------------------------------------------------------ coleccion */
  function cargarColeccion() {
    let c = null;
    try { c = JSON.parse(localStorage.getItem(CLAVE_COL) || "null"); } catch (e) { c = null; }
    M.usarColeccion(c);
  }
  /* Aviso pequeno arriba que se va solo [Codice, logros, desconexiones] */
  let avisosEnEspera = [];
  function avisar(tipo, txt) {
    avisosVisibles = avisosVisibles.concat([{ tipo, txt }]).slice(-3);
    clearTimeout(relojAvisos);
    relojAvisos = setTimeout(() => { avisosVisibles = []; const el = document.querySelector(".avisos"); if (el) el.remove(); }, 4000);
  }
  function guardarColeccion() {
    const col = M.coleccion();
    const peleando = pantalla === "juego" && s && s.escena === "combate";
    if (col.recientes.length) { avisosEnEspera = avisosEnEspera.concat(col.recientes); col.recientes = []; }
    const deColeccion = (x) => x.tipo === "codice" || x.tipo === "bestiario";
    if (peleando && avisosVisibles.some(deColeccion)) {
      avisosEnEspera = avisosVisibles.filter(deColeccion).concat(avisosEnEspera);
      avisosVisibles = avisosVisibles.filter((x) => !deColeccion(x));
    }
    if (avisosEnEspera.length && !peleando) {
      avisosVisibles = avisosVisibles.concat(avisosEnEspera).slice(-6);
      avisosEnEspera = [];
      clearTimeout(relojAvisos);
      relojAvisos = setTimeout(() => { avisosVisibles = []; const el = document.querySelector(".avisos"); if (el) el.remove(); }, 3200);
    }
    try {
      const { recientes, ...resto } = col;
      localStorage.setItem(CLAVE_COL, JSON.stringify(resto));
    } catch (e) { /* sin almacenamiento */ }
  }
  cargarColeccion();

  /* ------------------------------------------------------------ guardado */
  function guardar() {
    try { if (s && s.escena !== "derrota") localStorage.setItem(CLAVE, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
  }
  // Pruebas automaticas: estado de la sala sin tocar la pantalla
  window.MD_APP_DEBUG = () => ({ pantalla, sala: sala && { codigo: sala.codigo, rol: sala.rol }, escena: s && s.escena,
    espera: !!(s && s.combate && s.combate.esperaCompa), inv: estadoInv && estadoInv.escena });
  function borrarGuardado() { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } }
  function leerGuardado() {
    try { const t = localStorage.getItem(CLAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function textoGuardado() {
    const g = leerGuardado();
    if (!g) return "";
    const nombres = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker", Alquimista: "Alquimista", Nigromante: "Nigromante" };
    return `${nombres[g.clase]} de nivel ${g.nivel}, piso ${g.piso}`;
  }

  /* ------------------------------------------------------------ dibujar */
  function dibujar(golpeado = false) {
    let html = "";
    guardarColeccion();
    if (coleccionVista === "cronicas") html = UI.cronicas(volverA);
    else if (coleccionVista === "codice") html = UI.codice(categoria, volverA);
    else if (coleccionVista === "logros") html = UI.logros(volverA);
    else if (pantalla === "portada") html = UI.portada(textoGuardado(), !!instalador);
    else if (pantalla === "clase") html = UI.elegirClase();
    else if (pantalla === "dificultad") html = UI.elegirDificultad(claseElegida, sinVentajas);
    else if (pantalla === "modo") html = UI.elegirModo(claseElegida);
    else if (pantalla === "compa") html = UI.elegirCompa(claseElegida);
    else if (pantalla === "online") html = UI.online({ nombre: campos.nombre, mensaje: mensajeOnline, conectando, sinRed: !window.MD_RED.crear(), local: /red=local/.test(location.search) });
    else if (pantalla === "unirse") html = UI.unirse({ codigo: campos.codigo, nombre: campos.nombre, clase: claseInv, mensaje: mensajeOnline, conectando });
    else if (pantalla === "sala_anf") html = UI.salaAnfitrion(sala);
    else if (pantalla === "sala_inv") html = UI.salaInvitado(sala);
    else if (pantalla === "juego_inv") html = UI.vistaInvitado(estadoInv, { codigo: sala.codigo, anfitrion: sala.anfitrion, anfitrionPresente: sala.anfitrionPresente,
      historial: historialInv, objetivo: objetivoInv, enviado });
    else {
      switch (s.escena) {
        case "intro_piso": html = UI.introPiso(s); break;
        case "contrato": html = UI.contrato(s); break;
        case "guardian": html = UI.guardian(s); break;
        case "evento": html = UI.evento(s, mensajePasillo); break;
        case "combate": html = UI.combate(s, historial, nuevas, objetivo, golpeado); break;
        case "entre_hordas": html = UI.entreHordas(s, historial, mensajePasillo); break;
        case "cofre": html = UI.cofre(s); break;
        case "tienda": html = vista === "taller" ? UI.taller(s, seccionTaller, mensajeTaller) : UI.tienda(s, mensajeTienda); break;
        case "derrota": html = UI.derrota(s); break;
        case "victoria_final": html = UI.victoriaFinal(s); break;
      }
      const fueraDeCombate = s.escena !== "combate" && s.escena !== "derrota";
      if (fueraDeCombate && M.talentoPendiente(s)) html += UI.hojaTalento(s);
      else if (fueraDeCombate && s.puntosPendientes > 0) html += UI.hojaNivel(s);
      else if (fueraDeCombate && s.paginaNueva) html += UI.hojaPagina(s);
      else if (hoja === "objetos" && s.combate) html += UI.hojaObjetos(s);
      else if (hoja === "frasco" && s.combate) html += UI.hojaFrasco(s);
      else if (hoja === "brebaje" && s.combate) html += UI.hojaBrebaje(s, brebDest);
      else if (hoja === "almas" && s.combate) html += UI.hojaAlmas(s);
      else if (hoja === "desc" && s.combate) html += UI.hojaDescripcion(s, piezaDesc, usarConToque());
      else if (hoja === "equipo") html += UI.hojaEquipo(s);
    }
    app.innerHTML = html + UI.avisos(avisosVisibles);
    ponerZona();
    publicar();
    const cr = document.getElementById("cronica");
    if (cr) cr.scrollTop = cr.scrollHeight;
    const foco = app.querySelector(".hoja .boton:not([disabled])") || null;
    if (foco && hoja) foco.focus({ preventScroll: true });
  }

  /* El fondo cambia con la profundidad: cada piso tiene su luz y el Abismo su niebla */
  function ponerZona() {
    const base = pantalla === "juego_inv" ? estadoInv : pantalla === "juego" ? s : null;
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
    if (s.combate) objetivo = primerVivo();
    guardar();
  }
  function primerVivo() {
    const i = s.combate.enemigos.findIndex((e) => e.hp > 0);
    return i < 0 ? 0 : i;
  }

  /* Numeros que flotan sobre cada enemigo y sobre tu heroe: responden a tu accion */
  function mostrarNumeros(antes, vidaAntes, critico, compaAntes, maxAntes) {
    const tarjetas = app.querySelectorAll(".enemigo");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const porEnemigo = {};
    (s.fx || []).forEach((f) => { if (f.i >= 0) (porEnemigo[f.i] = porEnemigo[f.i] || []).push(f); });
    antes.forEach((hp, i) => {
      const e = s.combate && s.combate.enemigos[i];
      const ahora = e ? Math.max(0, e.hp) : 0;
      const t = tarjetas[i];
      if (!t) return;
      const golpes = porEnemigo[i];
      if (golpes && golpes.length) golpes.slice(0, 5).forEach((f, k) => flotar(t, -f.d, f.t, k));
      else if (ahora !== hp) flotar(t, ahora - hp);
      if (ahora < hp) {
        rastro(t.querySelector(".medidor"), hp, ahora, (e && e.max) || maxAntes[i] || 1);
        if (!quieto) { t.classList.remove("golpeado", "reaccion"); void t.offsetWidth; t.classList.add("golpeado"); }
        if (!quieto && golpes && golpes.some((f) => f.t === "reaccion")) t.classList.add("reaccion");
        if (ahora === 0 && hp > 0 && !quieto) desarmar(t.querySelector(".sprite"));
      }
    });
    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);
    if (heroe && s.vida < vidaAntes) rastro(heroe.querySelector(".medidor"), vidaAntes, Math.max(0, s.vida), s.vidaMax);
    const panel = app.querySelector(".compa-panel");
    if (panel && s.compa && s.compa.vida !== compaAntes) flotar(panel, s.compa.vida - compaAntes);
    vibrar(critico, vidaAntes - s.vida);
    if (critico && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    piezaDesc = pieza;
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

  function jugar(accion) { procesar(() => M.accionJugador(s, accion, objetivo)); }
  /* Accion del companero humano [llega por la red] o de la IA si el anfitrion lo pide */
  function jugarCompa(tipo, valor) { procesar(() => M.accionCompa(s, tipo, valor)); }

  function procesar(hacer) {
    const vidaAntes = s.vida;
    const compaAntes = s.compa ? s.compa.vida : 0;
    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];
    const maxAntes = s.combate ? s.combate.enemigos.map((e) => e.max) : [];
    historial = historial.concat(nuevas);
    const r = hacer();
    nuevas = r.log;
    hoja = null;
    if (s.combate && (!s.combate.enemigos[objetivo] || s.combate.enemigos[objetivo].hp <= 0)) objetivo = primerVivo();
    if (r.fin === "derrota" && s.escena === "derrota") borrarGuardado();
    else guardar();
    dibujar(s.vida < vidaAntes);
    if (s.combate || r.fin) mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"), compaAntes, maxAntes);
    if (r.fin === "victoria" || r.fin === "victoria_final" || r.fin === "derrota") {
      // Se deja leer la cronica un momento antes de cambiar de pantalla
      bloquear(true);
      setTimeout(() => { bloquear(false); historial = []; nuevas = []; dibujar(); }, 1400);
    }
  }

  function bloquear(si) { app.querySelectorAll("button").forEach((b) => { b.disabled = si || b.disabled; }); }

  /* ------------------------------------------------------------ acciones de los botones */
  const acciones = {
    portada() {
      if (sala && sala.rol === "anfitrion" && s) red.escribir(`salas/${sala.codigo}/info/estado`, "cerrada");
      salirDeSala();
      pantalla = "portada"; s = null; creandoSala = false;
    },
    online() {
      mensajeOnline = "";
      campos.nombre = campos.nombre || M.coleccion().ajustes.nombre || "";
      pantalla = "online";
    },
    ir_unirse() { mensajeOnline = ""; pantalla = "unirse"; },
    clase_inv(v) { claseInv = v; },
    crear_sala() {
      if (!nombreValido()) return;
      creandoSala = true;
      pantalla = "clase";
    },
    unirse() { unirseASala(); return true; },
    empezar_online() { empezarOnline(); },
    cerrar_sala() {
      if (sala) red.escribir(`salas/${sala.codigo}/info/estado`, "cerrada");
      salirDeSala();
      pantalla = "online";
    },
    salir_sala() { salirDeSala(); estadoInv = null; pantalla = "online"; },
    ia_compa() { if (s && s.combate && s.combate.esperaCompa) jugarCompa("ia"); return true; },
    compa_atacar() { enviarAccion("atacar", objetivoInv); return true; },
    compa_hab(v) { enviarAccion("habilidad", v || objetivoInv); return true; },
    compa_def() { enviarAccion("definitiva", objetivoInv); return true; },
    compa_pocion() { enviarAccion("pocion", 0); return true; },
    nueva() { pantalla = "clase"; },
    clase(v) { claseElegida = v; pantalla = "dificultad"; },
    sin_ventajas(v) { sinVentajas = v === "si"; },
    dificultad(v) {
      difElegida = +v;
      if (creandoSala) { crearSala(); return true; }
      pantalla = "modo";
    },
    volver_dificultad() { pantalla = "dificultad"; },
    modo(v) { if (v === "coop") pantalla = "compa"; else empezarPartida(null); },
    modo_volver() { pantalla = "modo"; },
    compa(v) { empezarPartida(v); },
    continuar() {
      s = leerGuardado();
      if (!s) return;
      M.migrar(s);
      // Partida online guardada: sigue con la IA [la sala se cerro al salir]
      if (s.compa && s.compa.humano) {
        s.compa.humano = false;
        if (s.combate) s.combate.esperaCompa = false;
        avisar("vuelve", `${s.compa.nom} sigue contigo, ahora controlado por la IA.`);
      }
      pantalla = "juego";
      historial = [];
      nuevas = s.combate ? [{ t: "info", m: "Retomas la pelea donde la dejaste." }] : [];
      objetivo = s.combate ? primerVivo() : 0;
    },
    async instalar() {
      if (!instalador) return;
      instalador.prompt();
      await instalador.userChoice;
      instalador = null;
    },
    pelear() { empezar(M.nuevaHorda(s)); mensajePasillo = ""; },
    salir_intro() { empezar(M.salirIntro(s)); },
    contrato(v) { empezar(M.decidirContrato(s, v === "si")); },
    guardian(v) { empezar(M.decidirGuardian(s, v === "si")); },
    evento(v) { const log = M.resolverEvento(s, v); mensajePasillo = ""; if (log) empezar(log); else guardar(); },
    nell(v) { mensajePasillo = M.comprarNell(s, v) || ""; guardar(); },
    cerrar_evento() { M.cerrarEvento(s); mensajePasillo = ""; guardar(); },
    pocion_pasillo() { const c = M.pocionPasillo(s); mensajePasillo = c ? `Bebes una Poción: recuperas ${c} HP.` : ""; guardar(); },
    ver(v) { volverA = coleccionVista ? volverA : (pantalla === "juego" ? "juego" : "portada"); coleccionVista = v; hoja = null; window.scrollTo(0, 0); },
    volver() { coleccionVista = null; window.scrollTo(0, 0); },
    categoria(v) { categoria = v; },
    vibracion(v) {
      M.coleccion().ajustes.vibrar = v === "si";
      if (v === "si" && navigator.vibrate) navigator.vibrate(40);
    },
    cerrar_pagina() { s.paginaNueva = 0; guardar(); },
    abismo() { M.descenderAbismo(s); guardar(); },
    terminar() { M.terminarPartida(s); borrarGuardado(); pantalla = "portada"; s = null; },
    talento(v) { const [n, k] = v.split(":").map(Number); M.elegirTalento(s, n, k); guardar(); },
    fragmento() {
      mensajeTienda = M.comprarFragmento(s) || "Tobías te entrega un Fragmento de Runa. Al tocarlo, se funde con tu arma.";
      guardar();
    },
    objetivo(v) { if (pantalla === "juego_inv") objetivoInv = +v; else objetivo = +v; },
    atacar() { jugar("atacar"); return true; },
    habilidad(v, directo) {
      if (!directo && mostrarDescripcion("habilidad")) return;
      if (s.clase === "Alquimista") { hoja = "frasco"; return; }
      if (s.clase === "Nigromante") { hoja = "almas"; return; }
      jugar("habilidad"); return true;
    },
    hab2(v, directo) {
      if (!directo && mostrarDescripcion("hab2")) return;
      if (s.clase === "Alquimista") { hoja = "brebaje"; return; }
      jugar("hab2"); return true;
    },
    hab3(v, directo) { if (!directo && mostrarDescripcion("hab3")) return; jugar("hab3"); return true; },
    definitiva(v, directo) { if (!directo && mostrarDescripcion("definitiva")) return; jugar("definitiva"); return true; },
    usar_hab(v) { hoja = null; return acciones[v](null, true); },
    toque(v) { M.coleccion().ajustes.toque = v === "si"; guardarColeccion(); },
    kit() { hoja = "equipo"; },
    breb_dest(v) { brebDest = v; },
    esquivar() { jugar("esquivar"); return true; },
    usar(v) { jugar(v); return true; },
    objetos() { hoja = "objetos"; },
    equipo() { hoja = "equipo"; },
    cerrar() { hoja = null; },
    punto(v) { M.elegirPunto(s, v); guardar(); },
    cofre(v) { M.resolverCofre(s, v === "equipar"); mensajeTienda = ""; vista = "puesto"; guardar(); },
    taller() { vista = "taller"; mensajeTaller = ""; },
    tienda() { vista = "puesto"; mensajeTienda = ""; },
    seccion(v) { seccionTaller = v; mensajeTaller = ""; },
    forjar(v) {
      const k = +v;
      const nombre = M.objetoReceta(s, M.recetas()[k].res).nombre; // la Corona no es un objeto de mochila
      mensajeTaller = M.forjarReceta(s, k) || `Tobías martilla durante horas. Forjaste ${nombre}.`;
      guardar();
    },
    pieza(v) { mensajeTaller = M.comprarComponente(s, v) || `Compras ${M.objeto(v).nombre}.`; guardar(); },
    vender(v) { const r = M.venderObjeto(s, +v); mensajeTaller = r ? `Vendes ${r.nombre} por ${r.oro} de oro.` : ""; guardar(); },
    desarmar(v) { mensajeTaller = M.desarmarObjeto(s, +v) || "Tobías separa el combinado y te devuelve sus dos piezas."; guardar(); },
    dar_compa(v) { mensajeTaller = M.darObjCompa(s, +v) || `${s.compa.nom} se guarda el objeto.`; guardar(); },
    quitar_compa(v) { mensajeTaller = M.quitarObjCompa(s, +v) || "Recuperas el objeto: vuelve a tu mochila."; guardar(); },
    grabar(v) { mensajeTaller = M.grabarRuna(s, v) || `Tobías repasa la runa con su cincel: ${M.textoRuna(s[v].runa)}.`; guardar(); },
    comprar(v) {
      const error = M.comprar(s, v);
      const nombres = { pocion: "Compras una Poción.", elixir: "Compras un Elixir.", antidoto: "Compras un Antídoto.",
        forja: "Tobías martilla tu arma: +4 de ataque.", descanso: "Descansas junto al fuego de Tobías." };
      mensajeTienda = error || nombres[v];
      guardar();
    },
    avanzar() { M.avanzarPiso(s); mensajeTienda = ""; vista = "puesto"; guardar(); },
  };

  app.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-accion]");
    if (!el || el.disabled) return;
    // Tocar el velo cierra la hoja; tocar dentro de la hoja no
    if (el.classList.contains("velo") && ev.target !== el) return;
    const fn = acciones[el.dataset.accion];
    if (!fn) return;
    if (suprimirClic) { suprimirClic = false; return; }
    const yaDibujo = fn(el.dataset.valor);
    if (!yaDibujo) dibujar();
  });

  app.addEventListener("input", (ev) => {
    const c = ev.target.dataset && ev.target.dataset.campo;
    if (!c) return;
    campos[c] = c === "codigo" ? ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : ev.target.value;
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && hoja) { hoja = null; dibujar(); }
  });

  /* ------------------------------------------------------------ COOPERATIVO ONLINE */
  const LETRAS = "ACDEFHJKLMNPRTUVWXY3479"; // sin letras que se confunden [O/0, I/1, B/8, S/5, G/6]
  const ruta = (r) => `salas/${sala.codigo}/${r}`;

  function nombreValido() {
    campos.nombre = (campos.nombre || "").trim().slice(0, 12);
    if (!campos.nombre) { mensajeOnline = "Escribe tu nombre: es el que verá tu compañero."; return false; }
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
  function salirDeSala() {
    quitar.forEach((f) => { try { f(); } catch (e) { /* nada */ } });
    quitar = [];
    if (sala && red && uid) red.borrar(ruta(`presencia/${uid}`)).catch(() => {});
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

  /* Anfitrion: reclama un codigo libre y espera al invitado */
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
    sala = { codigo, rol: "anfitrion", clase: claseElegida, dif: difElegida, unido: null, invitado: null, invitadoPresente: false };
    await red.escribir(ruta("info"), { nombre: campos.nombre, clase: claseElegida, dif: difElegida, sinVentajas,
      estado: "esperando", version: VERSION_RED, creada: Date.now() });
    presenciaPropia();
    escuchar("unido", (v) => { if (sala) { sala.unido = v; dibujar(); } });
    escuchar("invitado", (v) => { if (sala) { sala.invitado = v; alCambiarPresencia(); } });
    escuchar("presencia", (v) => { if (sala) { sala.presencias = v || {}; alCambiarPresencia(); } });
    pantalla = "sala_anf";
    dibujar();
  }
  function alCambiarPresencia() {
    if (!sala) return;
    const p = sala.presencias || {};
    const presente = !!(sala.invitado && p[sala.invitado]);
    const antes = sala.invitadoPresente;
    sala.invitadoPresente = presente;
    if (s && s.compa && pantalla === "juego") {
      if (antes && !presente) {
        // el invitado se fue: la IA juega por el hasta que vuelva
        s.compa.humano = false;
        avisar("red", `${s.compa.nom} se desconectó: la IA juega por él hasta que vuelva.`);
        if (s.combate && s.combate.esperaCompa) { jugarCompa("ia"); return; }
      } else if (!antes && presente) {
        s.compa.humano = true;
        avisar("vuelve", `${s.compa.nom} volvió a la partida.`);
      }
    }
    dibujar();
  }
  function empezarOnline() {
    if (!sala || !sala.unido) return;
    const u = sala.unido;
    s = M.nuevaPartida(sala.clase, sala.dif, false, sinVentajas, u.clase);
    s.compa.humano = true;
    const viejo = s.compa.nom;
    s.compa.nom = String(u.nombre || s.compa.nom).slice(0, 12);
    ["arma", "casco", "pechera", "botas"].forEach((p) => { s.compa[p].nombre = s.compa[p].nombre.replace(` de ${viejo}`, ` de ${s.compa.nom}`); });
    s.online = { codigo: sala.codigo };
    M.entrarPiso(s);
    historial = []; nuevas = [];
    pantalla = "juego";
    red.escribir(ruta("info/estado"), "jugando");
    escuchar("accion", alRecibirAccion);
    guardar();
  }
  function alRecibirAccion(v) {
    if (!v || !s || !sala) return;
    red.borrar(ruta("accion"));
    if (!s.combate || !s.combate.esperaCompa || v.id !== s.combate.idTurno) return; // accion vieja o fuera de turno
    if (!["atacar", "habilidad", "definitiva", "pocion"].includes(v.tipo)) return;
    jugarCompa(v.tipo, v.valor);
  }
  /* El anfitrion publica la partida cada vez que se dibuja algo nuevo */
  function publicar() {
    if (!sala || sala.rol !== "anfitrion" || !s || pantalla !== "juego") return;
    const txt = JSON.stringify(s);
    const log = JSON.stringify(historial.concat(nuevas).slice(-25));
    if (txt + log === ultimoPublicado) return;
    ultimoPublicado = txt + log;
    red.escribir(ruta("estado"), { s: txt, log, anfitrion: campos.nombre || "Anfitrión", hora: Date.now() }).catch(() => {});
  }

  /* Invitado: entra con el codigo, elige clase y sigue la partida */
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
    if (info.version !== VERSION_RED) { mensajeOnline = `La sala es de otra versión del juego [${info.version}]. Actualicen los dos.`; dibujar(); return; }
    if (info.estado === "cerrada") { mensajeOnline = "Esa sala ya se cerró."; dibujar(); return; }
    const yo = await red.leer(`salas/${codigo}/invitado`).catch(() => null);
    if (yo !== uid) {
      if (info.estado !== "esperando") { mensajeOnline = "Esa partida ya empezó con otro compañero."; dibujar(); return; }
      const ok = await red.reclamar(`salas/${codigo}/invitado`, uid).catch(() => false);
      if (!ok) { mensajeOnline = "Esa sala ya tiene compañero."; dibujar(); return; }
    }
    sala = { codigo, rol: "invitado", clase: claseInv, anfitrion: info.nombre, anfitrionUid: null, anfitrionPresente: true };
    sala.anfitrionUid = await red.leer(`salas/${codigo}/anfitrion`).catch(() => null);
    await red.escribir(ruta("unido"), { nombre: campos.nombre, clase: claseInv });
    presenciaPropia();
    escuchar("presencia", (p) => { if (!sala) return; sala.anfitrionPresente = !!(p && p[sala.anfitrionUid]); dibujar(); });
    escuchar("info", (v) => { if (sala && v && v.estado === "cerrada") { mensajeOnline = `${sala.anfitrion} cerró la sala.`; salirDeSala(); estadoInv = null; pantalla = "online"; dibujar(); } });
    escuchar("estado", alRecibirEstado);
    pantalla = "sala_inv";
    dibujar();
  }
  function alRecibirEstado(v) {
    if (!v || !sala) return;
    try {
      estadoInv = JSON.parse(v.s);
      historialInv = JSON.parse(v.log || "[]");
    } catch (e) { return; }
    sala.anfitrion = v.anfitrion || sala.anfitrion;
    const c = estadoInv.combate;
    if (!c || !c.esperaCompa || c.idTurno !== enviado) enviado = false;
    if (c && (!c.enemigos[objetivoInv] || c.enemigos[objetivoInv].hp <= 0)) {
      const i = c.enemigos.findIndex((e) => e.hp > 0);
      objetivoInv = i < 0 ? 0 : i;
    }
    if (pantalla === "sala_inv" || pantalla === "juego_inv") pantalla = "juego_inv";
    dibujar();
    const cr = document.getElementById("cronica");
    if (cr) cr.scrollTop = cr.scrollHeight;
  }
  function enviarAccion(tipo, valor) {
    const c = estadoInv && estadoInv.combate;
    if (!c || !c.esperaCompa || enviado) return;
    enviado = c.idTurno;
    red.escribir(ruta("accion"), { id: c.idTurno, tipo, valor: valor === undefined ? 0 : valor });
    // si el anfitrion no la acepto [por ejemplo, sin energia], volver a dejar elegir
    const id = c.idTurno;
    setTimeout(() => {
      const c2 = estadoInv && estadoInv.combate;
      if (enviado === id && c2 && c2.esperaCompa && c2.idTurno === id) { enviado = false; dibujar(); }
    }, 6000);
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
})();
