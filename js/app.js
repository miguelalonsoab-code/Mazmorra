/* La Mazmorra del Dragon - arranque, guardado y control de pantallas. */
(function () {
  "use strict";
  const M = window.MD_MOTOR;
  const UI = window.MD_UI;
  const app = document.getElementById("app");
  const CLAVE = "md_partida_v1"; // se mantiene: las partidas de la 0.1 se convierten con M.migrar
  const CLAVE_COL = "md_coleccion_v1"; // Codice, Cronicas, logros, records y ajustes: duran entre partidas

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
  function guardarColeccion() {
    const col = M.coleccion();
    if (col.recientes.length) {
      avisosVisibles = avisosVisibles.concat(col.recientes).slice(-3);
      col.recientes = [];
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
  function borrarGuardado() { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } }
  function leerGuardado() {
    try { const t = localStorage.getItem(CLAVE); return t ? JSON.parse(t) : null; } catch (e) { return null; }
  }
  function textoGuardado() {
    const g = leerGuardado();
    if (!g) return "";
    const nombres = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker" };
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
      else if (hoja === "equipo") html += UI.hojaEquipo(s);
    }
    app.innerHTML = html + UI.avisos(avisosVisibles);
    const cr = document.getElementById("cronica");
    if (cr) cr.scrollTop = cr.scrollHeight;
    const foco = app.querySelector(".hoja .boton:not([disabled])") || null;
    if (foco && hoja) foco.focus({ preventScroll: true });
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
  function mostrarNumeros(antes, vidaAntes, critico, compaAntes) {
    const tarjetas = app.querySelectorAll(".enemigo");
    antes.forEach((hp, i) => {
      const e = s.combate && s.combate.enemigos[i];
      const ahora = e ? Math.max(0, e.hp) : 0;
      const dif = ahora - hp;
      if (dif && tarjetas[i]) flotar(tarjetas[i], dif);
    });
    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);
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
  function flotar(el, n) {
    const f = document.createElement("span");
    f.className = "flota " + (n < 0 ? "pierde" : "gana");
    f.textContent = n < 0 ? String(n) : "+" + n;
    f.setAttribute("aria-hidden", "true");
    el.appendChild(f);
    setTimeout(() => f.remove(), 1100);
  }

  function jugar(accion) {
    const vidaAntes = s.vida;
    const compaAntes = s.compa ? s.compa.vida : 0;
    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];
    historial = historial.concat(nuevas);
    const r = M.accionJugador(s, accion, objetivo);
    nuevas = r.log;
    hoja = null;
    if (s.combate && (!s.combate.enemigos[objetivo] || s.combate.enemigos[objetivo].hp <= 0)) objetivo = primerVivo();
    if (r.fin === "derrota" && s.escena === "derrota") borrarGuardado();
    else guardar();
    dibujar(s.vida < vidaAntes);
    if (s.combate || r.fin) mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"), compaAntes);
    if (r.fin === "victoria" || r.fin === "victoria_final" || r.fin === "derrota") {
      // Se deja leer la cronica un momento antes de cambiar de pantalla
      bloquear(true);
      setTimeout(() => { bloquear(false); historial = []; nuevas = []; dibujar(); }, 1400);
    }
  }

  function bloquear(si) { app.querySelectorAll("button").forEach((b) => { b.disabled = si || b.disabled; }); }

  /* ------------------------------------------------------------ acciones de los botones */
  const acciones = {
    portada() { pantalla = "portada"; s = null; },
    nueva() { pantalla = "clase"; },
    clase(v) { claseElegida = v; pantalla = "dificultad"; },
    sin_ventajas(v) { sinVentajas = v === "si"; },
    dificultad(v) { difElegida = +v; pantalla = "modo"; },
    volver_dificultad() { pantalla = "dificultad"; },
    modo(v) { if (v === "coop") pantalla = "compa"; else empezarPartida(null); },
    modo_volver() { pantalla = "modo"; },
    compa(v) { empezarPartida(v); },
    continuar() {
      s = leerGuardado();
      if (!s) return;
      M.migrar(s);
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
    objetivo(v) { objetivo = +v; },
    atacar() { jugar("atacar"); return true; },
    habilidad() { jugar("habilidad"); return true; },
    definitiva() { jugar("definitiva"); return true; },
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
    const yaDibujo = fn(el.dataset.valor);
    if (!yaDibujo) dibujar();
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && hoja) { hoja = null; dibujar(); }
  });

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
