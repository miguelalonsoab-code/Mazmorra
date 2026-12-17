"""app.js 0.6 -> 0.7: salas del cooperativo online.
El anfitrion corre el motor y publica la partida completa en salas/<codigo>/estado.
El invitado la dibuja y, en su turno de cada pelea, escribe su accion en salas/<codigo>/accion."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


a = abrir("js/app.js")

a = rep(a, '''  let difElegida = 1;''', '''  let difElegida = 1;

  /* ------------------------------------------------------------ COOPERATIVO ONLINE [estado de la sesion] */
  const VERSION_RED = "0.7";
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
  let ultimoPublicado = "";''')

# ---------------------------------------------------------------- empezar partida: en una sala, sin pantalla de modo
a = rep(a, '''    dificultad(v) { difElegida = +v; pantalla = "modo"; },''', '''    dificultad(v) {
      difElegida = +v;
      if (creandoSala) { crearSala(); return true; }
      pantalla = "modo";
    },''')

# ---------------------------------------------------------------- dibujar: pantallas online y publicar
a = rep(a, '''    else if (pantalla === "compa") html = UI.elegirCompa(claseElegida);''', '''    else if (pantalla === "compa") html = UI.elegirCompa(claseElegida);
    else if (pantalla === "online") html = UI.online({ nombre: campos.nombre, mensaje: mensajeOnline, conectando, sinRed: !window.MD_RED.crear(), local: /red=local/.test(location.search) });
    else if (pantalla === "unirse") html = UI.unirse({ codigo: campos.codigo, nombre: campos.nombre, clase: claseInv, mensaje: mensajeOnline, conectando });
    else if (pantalla === "sala_anf") html = UI.salaAnfitrion(sala);
    else if (pantalla === "sala_inv") html = UI.salaInvitado(sala);
    else if (pantalla === "juego_inv") html = UI.vistaInvitado(estadoInv, { codigo: sala.codigo, anfitrion: sala.anfitrion, anfitrionPresente: sala.anfitrionPresente,
      historial: historialInv, objetivo: objetivoInv, enviado });''')
a = rep(a, '''    app.innerHTML = html + UI.avisos(avisosVisibles);''', '''    app.innerHTML = html + UI.avisos(avisosVisibles);
    publicar();''')

# ---------------------------------------------------------------- jugar: compartido con las acciones del companero
a = rep(a, '''  function jugar(accion) {
    const vidaAntes = s.vida;
    const compaAntes = s.compa ? s.compa.vida : 0;
    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];
    historial = historial.concat(nuevas);
    const r = M.accionJugador(s, accion, objetivo);''', '''  function jugar(accion) { procesar(() => M.accionJugador(s, accion, objetivo)); }
  /* Accion del companero humano [llega por la red] o de la IA si el anfitrion lo pide */
  function jugarCompa(tipo, valor) { procesar(() => M.accionCompa(s, tipo, valor)); }

  function procesar(hacer) {
    const vidaAntes = s.vida;
    const compaAntes = s.compa ? s.compa.vida : 0;
    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];
    historial = historial.concat(nuevas);
    const r = hacer();''')

# ---------------------------------------------------------------- acciones nuevas
a = rep(a, '''    portada() { pantalla = "portada"; s = null; },''', '''    portada() {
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
    compa_pocion() { enviarAccion("pocion", 0); return true; },''')
a = rep(a, '''    objetivo(v) { objetivo = +v; },''', '''    objetivo(v) { if (pantalla === "juego_inv") objetivoInv = +v; else objetivo = +v; },''')
a = rep(a, '''    continuar() {
      s = leerGuardado();
      if (!s) return;
      M.migrar(s);''', '''    continuar() {
      s = leerGuardado();
      if (!s) return;
      M.migrar(s);
      // Partida online guardada: sigue con la IA [la sala se cerro al salir]
      if (s.compa && s.compa.humano) {
        s.compa.humano = false;
        if (s.combate) s.combate.esperaCompa = false;
        avisosVisibles = [{ tipo: "logro", txt: `${s.compa.nom} sigue contigo, ahora controlado por la IA.` }];
      }''')

# ---------------------------------------------------------------- inputs: guardar lo que se escribe antes de redibujar
a = rep(a, '''  document.addEventListener("keydown", (ev) => {''', '''  app.addEventListener("input", (ev) => {
    const c = ev.target.dataset && ev.target.dataset.campo;
    if (!c) return;
    campos[c] = c === "codigo" ? ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "") : ev.target.value;
  });

  document.addEventListener("keydown", (ev) => {''')

# ---------------------------------------------------------------- logica de salas
a = rep(a, '''  /* ------------------------------------------------------------ PWA */''', '''  /* ------------------------------------------------------------ COOPERATIVO ONLINE */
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
      uid = await red.iniciar();
      return true;
    } catch (e) {
      red = null;
      mensajeOnline = "No se pudo conectar. Revisa tu internet y que el inicio de sesión anónimo esté activado en Firebase.";
      return false;
    } finally { conectando = false; }
  }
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
      try { if (await red.reclamar(`salas/${c}/anfitrion`, uid)) codigo = c; } catch (e) { /* probar otro */ }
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
        avisosVisibles = [{ tipo: "bestiario", txt: `${s.compa.nom} se desconectó: la IA juega por él hasta que vuelva.` }];
        if (s.combate && s.combate.esperaCompa) { jugarCompa("ia"); return; }
      } else if (!antes && presente) {
        s.compa.humano = true;
        avisosVisibles = [{ tipo: "logro", txt: `${s.compa.nom} volvió a la partida.` }];
      }
    }
    dibujar();
  }
  function empezarOnline() {
    if (!sala || !sala.unido) return;
    const u = sala.unido;
    s = M.nuevaPartida(sala.clase, sala.dif, false, sinVentajas, u.clase);
    s.compa.humano = true;
    s.compa.nom = String(u.nombre || s.compa.nom).slice(0, 12);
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
    const info = await red.leer(`salas/${codigo}/info`).catch(() => null);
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

  /* ------------------------------------------------------------ PWA */''')

# publicar tambien cuando se borra el guardado [derrota] o se guarda
a = rep(a, '''  function guardar() {
    try { if (s && s.escena !== "derrota") localStorage.setItem(CLAVE, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
  }''', '''  function guardar() {
    try { if (s && s.escena !== "derrota") localStorage.setItem(CLAVE, JSON.stringify(s)); } catch (e) { /* sin almacenamiento */ }
  }
  // Pruebas automaticas: estado de la sala sin tocar la pantalla
  window.MD_APP_DEBUG = () => ({ pantalla, sala: sala && { codigo: sala.codigo, rol: sala.rol }, escena: s && s.escena,
    espera: !!(s && s.combate && s.combate.esperaCompa), inv: estadoInv && estadoInv.escena });''')
open("js/app.js", "w", encoding="utf-8").write(a)

# ---------------------------------------------------------------- index y service worker
i = abrir("index.html")
i = rep(i, '<script src="js/datos.js"></script>', '<script src="js/datos.js"></script>\n  <script src="js/firebase-config.js"></script>\n  <script src="js/red.js"></script>')
open("index.html", "w", encoding="utf-8").write(i)
print("app 0.7 ok")
