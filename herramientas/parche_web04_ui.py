"""Parche de pantallas web 0.3 -> 0.4: Cronicas de Valdren, Codice del Armero y Bestiario,
logros y records, Abismo, resumen de piso, pagina encontrada, avisos y ajuste de vibracion."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


# ================================================================ motor: vista previa sin descubrir nada
m = abrir("js/motor.js")
m = rep(m, "  function nuevaPartida(clase, dificultad) {", "  /* vista: solo para mostrar estadisticas al elegir clase [no aplica logros ni llena el Codice] */\n  function nuevaPartida(clase, dificultad, vista = false) {")
m = rep(m, """    // Logros permanentes [como :aplicar_logros del .bat]
    if (COL.logros.horda)""", """    // Logros permanentes [como :aplicar_logros del .bat]
    if (vista) { recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax; return s; }
    if (COL.logros.horda)""")
open("js/motor.js", "w", encoding="utf-8").write(m)

# ================================================================ ui.js
u = abrir("js/ui.js")
u = rep(u, '    pocion: "poción", Rapidas: "Rápidas",', '''    pocion: "poción", Rapidas: "Rápidas", Cronicas: "Crónicas", Codice: "Códice", Abisal: "Abisal",
    Excavacion: "Excavación", montana: "montaña", runico: "rúnico", supersticion: "superstición", dia: "día",
    Pagina: "Página", pagina: "página", heroe: "héroe", Matadragones: "Matadragones", Durgan: "Durgan",''')
u = rep(u, '''      const s = M.nuevaPartida(c, 1);''', '''      const s = M.nuevaPartida(c, 1, true);''')

# ---------------------------------------------------------------- portada con colecciones
u = rep(u, '''        ${puedeInstalar ? boton("instalar", "Instalar en el celular", "Se abre como una app, también sin internet") : ""}
      </div>
      <p class="version">Versión web 0.3 |''', '''        ${puedeInstalar ? boton("instalar", "Instalar en el celular", "Se abre como una app, también sin internet") : ""}
      </div>
      <div class="pila coleccion-menu">
        ${botonesColeccion()}
      </div>
      <p class="version">Versión web 0.4 |''')
u = rep(u, '''  /* ------------------------------------------------------------ PORTADA */''', '''  function botonesColeccion() {
    const n = M.contarColeccion();
    return `${boton("ver", "Crónicas de Valdren", `${n.paginas} de 15 páginas`, "", false, "cronicas")}
      ${boton("ver", "Códice del Armero", `${n.codice}/${n.codiceTotal} objetos | ${n.bes}/${n.besTotal} enemigos`, "", false, "codice")}
      ${boton("ver", "Logros y récords", `${Object.keys(M.coleccion().logros).length} de 6 logros`, "", false, "logros")}`;
  }

  /* ------------------------------------------------------------ PORTADA */''')

# ---------------------------------------------------------------- piso y combate en el Abismo
u = rep(u, '''      <p class="tenue">Piso ${s.piso} de 5</p>
      <h2>${esc(p.piso_nombre)}</h2>
      <p class="cuerpo">${esc(INTRO_PISO[s.piso])}</p>
      <p class="tenue">Te esperan ${s.hordasTotal} ${s.hordasTotal > 1 ? "hordas" : "batalla final"}. Al terminar, Tobías tiene su puesto.</p>''',
        '''      <p class="tenue">${s.piso > 5 ? `Abismo | piso ${s.piso}` : `Piso ${s.piso} de 5`}</p>
      <h2>${esc(p.piso_nombre)}</h2>
      <p class="cuerpo">${s.piso > 5 ? "Bajo el Nido no hay oro: hay oscuridad y algo que respira. Cada piso es más profundo, y los enemigos, más fuertes." : esc(INTRO_PISO[s.piso])}</p>
      ${s.piso > 5 && M.tipoPiso(s) === 5 ? '<p class="aviso malo">Un rugido sube desde lo profundo: te espera un dragón.</p>' : ""}
      ${s.piso > 5 && M.coleccion().records.length ? `<p class="cifra">Tu récord: piso ${M.coleccion().records[0].piso}</p>` : ""}
      <p class="tenue">Te esperan ${s.hordasTotal} ${s.hordasTotal > 1 ? "hordas" : M.esFinal(s) ? "batalla final" : "batalla contra el dragón"}. Al terminar, Tobías tiene su puesto.</p>''')
u = rep(u, '''        <span class="horda">${s.piso === 5 ? "batalla final" : `horda ${s.horda} de ${s.hordasTotal}`}</span>''',
        '''        <span class="horda">${M.esFinal(s) ? "batalla final" : s.combate.extra ? "pelea extra" : `${s.piso > 5 ? `abismo ${s.piso} | ` : ""}horda ${s.horda} de ${s.hordasTotal}`}</span>''')
u = rep(u, '''    const alNido = s.piso === 4;''', '''    const alNido = M.tipoPiso(s) === 4;''')
u = rep(u, '''        ${boton("avanzar", alNido ? "Bajar al Nido de Ashkar" : `Bajar al piso ${s.piso + 1}`, alNido ? "La batalla final. La partida se guarda sola" : "La partida se guarda sola", "principal")}''',
        '''        ${boton("avanzar", alNido ? (s.abismo ? `Bajar al piso ${s.piso + 1}: un dragón` : "Bajar al Nido de Ashkar") : `Bajar al piso ${s.piso + 1}`, alNido && !s.abismo ? "La batalla final. La partida se guarda sola" : "La partida se guarda sola", "principal")}''')

# ---------------------------------------------------------------- equipo: segunda runa, colecciones, vibracion
u = rep(u, '''        <tr><td>${esc(s.arma.nombre)}${lineaRuna(s.arma.runa)}</td><td>+${s.arma.dano} ataque</td></tr>''',
        '''        <tr><td>${esc(s.arma.nombre)}${lineaRuna(s.arma.runa)}${lineaRuna(s.arma.runa2)}</td><td>+${s.arma.dano} ataque</td></tr>''')
u = rep(u, '''      <h3>Mochila</h3>
      ${mochilaHTML(s)}
      ${boton("cerrar", "Cerrar")}''', '''      <h3>Mochila</h3>
      ${mochilaHTML(s)}
      <h3>Colecciones</h3>
      ${botonesColeccion()}
      ${boton("vibracion", `Vibración: ${M.coleccion().ajustes.vibrar ? "activada" : "apagada"}`, "En críticos y golpes fuertes, si tu celular la tiene", "", false, M.coleccion().ajustes.vibrar ? "no" : "si")}
      ${boton("cerrar", "Cerrar")}''')

# ---------------------------------------------------------------- cofre: arma con dos runas y resumen del piso
u = rep(u, '''<p class="${dif > 0 ? "mejor" : "peor"}">+${vN} ${u}</p>${lineaRuna(it.item.runa)}</div>''',
        '''<p class="${dif > 0 ? "mejor" : "peor"}">+${vN} ${u}</p>${lineaRuna(it.item.runa)}${lineaRuna(it.item.runa2)}</div>''')
u = rep(u, '''    const k = cf.contrato;''', '''    const k = cf.contrato;
    const rs = cf.resumen;
    const resumen = rs ? `<div class="resumen"><div>Oro del piso<b class="oro">+${rs.oro}</b></div><div>Enemigos<b>${rs.enemigos}</b></div><div>Élites<b>${rs.elites}</b></div></div>
      <p class="cifra">Pociones bebidas en este piso: ${rs.pociones}.</p>` : "";''')
u = rep(u, '''      ${contratoTxt}
      <p class="cuerpo">${origen} Trae''', '''      ${resumen}
      ${contratoTxt}
      <p class="cuerpo">${origen} Trae''')

# ---------------------------------------------------------------- finales
u = rep(u, '''      <div class="resumen">
        <div>Piso<b>${s.piso}</b></div>
        <div>Nivel<b>${s.nivel}</b></div>
        <div>Enemigos<b>${s.estadisticas.enemigos}</b></div>
      </div>
      ${boton("nueva", "Intentarlo otra vez", "", "principal")}''', '''      <div class="resumen">
        <div>Piso<b>${s.piso}</b></div>
        <div>Nivel<b>${s.nivel}</b></div>
        <div>Enemigos<b>${s.estadisticas.enemigos}</b></div>
      </div>
      ${s.puestoRecord ? `<p class="aviso">Nuevo récord: puesto ${s.puestoRecord} de tus 5 mejores partidas.</p>` : ""}
      ${boton("nueva", "Intentarlo otra vez", "", "principal")}''')
u = rep(u, '''      <p class="tenue">El Abismo, el Códice y el cooperativo llegan en las próximas versiones web.</p>
      ${boton("nueva", "Nueva partida", "", "principal")}
      ${boton("portada", "Volver al inicio")}''', '''      <p class="cuerpo">Bajo el cadáver de Ashkar, la grieta se abre. Ashkar no era el amo de este lugar: era su carcelero. Y ahora la cárcel está abierta.</p>
      ${boton("abismo", "Descender al Abismo", "Modo infinito: sigues con tu héroe. Primero el cofre y Tobías", "principal")}
      ${boton("terminar", "Terminar la partida", "Se guarda en tus récords")}''')

# ---------------------------------------------------------------- hoja de pagina encontrada
u = rep(u, '''  function hojaNivel(s) {''', '''  function textoPagina(n) {
    return `<p class="tenue">${n > 10 ? "Notas de Thrain" : "Diario de Borin"} | página ${n} de 15</p>
      <h3>${esc(window.MD_DATOS.tablas["pagt_" + n] || "")}</h3>
      <p class="cuerpo pagina">${esc(window.MD_DATOS.paginas[n])}</p>`;
  }
  function hojaPagina(s) {
    return `<div class="velo"><div class="hoja pergamino" role="dialog" aria-label="Página de las Crónicas">
      <p class="aviso">Entre los restos encuentras una página de las Crónicas de Valdren.</p>
      ${textoPagina(s.paginaNueva)}
      <p class="cifra">Puedes releerla cuando quieras en Crónicas de Valdren.</p>
      ${boton("cerrar_pagina", "Guardar la página", "", "principal")}
    </div></div>`;
  }

  function hojaNivel(s) {''')

# ---------------------------------------------------------------- Cronicas, Codice y Logros
u = rep(u, '''  /* ------------------------------------------------------------ FINALES */''', '''  /* ------------------------------------------------------------ COLECCIONES */
  function cronicas(volver) {
    const col = M.coleccion();
    const items = [...Array(15).keys()].map((i) => i + 1).map((n) => {
      if (!col.paginas[n]) return `<div class="entrada oculta"><span>${n}. ???</span><span class="cifra">${n > 10 ? "aparece en el Abismo" : "cofres y jefes"}</span></div>`;
      return `<details class="entrada"><summary>${n}. ${esc(window.MD_DATOS.tablas["pagt_" + n] || "")}</summary>${textoPagina(n)}</details>`;
    }).join("");
    return `<section class="relato">
      <h2>Crónicas de Valdren</h2>
      <p class="cuerpo">El diario de Borin y las notas de Thrain, en el orden en que los encuentras. Se guardan entre partidas.</p>
      <div class="lista-lore">${items}</div>
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  const CATEGORIAS = [
    ["Guerrero", "Arsenal del Guerrero"], ["Mago", "Arsenal del Mago"], ["Picaro", "Arsenal del Pícaro"],
    ["Paladin", "Arsenal del Paladín"], ["Berserker", "Arsenal del Berserker"], ["ACC", "Anillos y collares"],
    ["OBJ", "Objetos de mochila"], ["REL", "Reliquias y consumibles"], ["ENC", "Runas"], ["BES", "Bestiario"],
  ];
  function clavesDe(cat) {
    const todas = Object.keys(window.MD_DATOS.lore);
    if (M.CLASES.includes(cat)) return ["AI_", "AC_", "ENC_LEG_", "CI_", "PI_", "BI_", "CC_", "PC_", "BC_"].map((p) => p + cat).filter((k) => window.MD_DATOS.lore[k]);
    if (cat === "REL") return todas.filter((k) => k.startsWith("REL_") || k.startsWith("CON_"));
    if (cat === "ENC") return todas.filter((k) => k.startsWith("ENC_") && !k.startsWith("ENC_LEG_"));
    return todas.filter((k) => k.startsWith(cat + "_"));
  }
  function codice(cat, volver) {
    const col = M.coleccion();
    const n = M.contarColeccion();
    const tabs = CATEGORIAS.map(([id, nombre]) => {
      const ks = clavesDe(id);
      const vistos = ks.filter((k) => col.vistos[k]).length;
      return `<button class="pestana${cat === id ? " activa" : ""}" data-accion="categoria" data-valor="${id}" aria-pressed="${cat === id}">${nombre}<span class="cifra">${vistos}/${ks.length}</span></button>`;
    }).join("");
    const lista = clavesDe(cat).map((k) => {
      const l = window.MD_DATOS.lore[k];
      if (!col.vistos[k]) return `<div class="entrada oculta"><span>???</span><span class="cifra">todavía no lo encontraste</span></div>`;
      return `<details class="entrada"><summary>${esc(l.nombre)}</summary><p class="cuerpo pagina">${esc(l.texto.join(" "))}</p><p class="cifra">${esc(l.fuente)}</p></details>`;
    }).join("");
    const titulo = CATEGORIAS.find(([id]) => id === cat)[1];
    return `<section class="relato">
      <h2>${cat === "BES" ? "Bestiario de las Fauces" : "Códice del Armero"}</h2>
      <p class="cifra">Objetos: ${n.codice}/${n.codiceTotal} | Enemigos: ${n.bes}/${n.besTotal}. Se guarda entre partidas.</p>
      <nav class="pestanas categorias" aria-label="Categorías">${tabs}</nav>
      <h3>${titulo}</h3>
      <div class="lista-lore">${lista}</div>
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  function logros(volver) {
    const col = M.coleccion();
    const n = M.contarColeccion();
    const progreso = { codice: `[${n.codice}/${window.MD_DATOS.tablas.cfg_logro_codice}]`, bestias: `[${n.bes}/${n.besTotal}]` };
    const filas = Object.entries(M.LOGROS).map(([id, l]) => {
      const ok = col.logros[id];
      return `<div class="entrada${ok ? " logrado" : " oculta"}"><span>${ok ? "✓ " : ""}${esc(l.nombre)}</span><span class="cifra">${ok ? esc(l.premio) : `${esc(l.como)} ${progreso[id] || ""}`}</span></div>`;
    }).join("");
    const recs = col.records.length ? col.records.map((r, i) => `<tr><td>${i + 1}. Piso ${r.piso}</td><td>${esc(r.txt)}</td></tr>`).join("")
      : '<tr><td class="tenue">Todavía no hay récords. Se guarda el piso al que llegas en cada partida.</td><td></td></tr>';
    return `<section class="relato">
      <h2>Logros y récords</h2>
      <p class="cuerpo">Cada logro te da una ventaja en todas tus partidas siguientes.</p>
      <div class="lista-lore">${filas}</div>
      <h3>Tus 5 mejores partidas</h3>
      <table class="tabla-equipo">${recs}</table>
      <h3>Ajustes</h3>
      ${boton("vibracion", `Vibración: ${col.ajustes.vibrar ? "activada" : "apagada"}`, "En críticos y golpes fuertes, si tu celular la tiene", "", false, col.ajustes.vibrar ? "no" : "si")}
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  /* Avisos pequenos: nueva entrada del Codice o del Bestiario, logro desbloqueado */
  function avisos(lista) {
    if (!lista.length) return "";
    const pre = { codice: "Nuevo en el Códice", bestiario: "Nuevo en el Bestiario", logro: "" };
    return `<div class="avisos" role="status">${lista.slice(-3).map((a) => `<div class="aviso-flotante t-${a.tipo}">${pre[a.tipo] ? `${pre[a.tipo]}: ` : ""}${esc(a.txt)}</div>`).join("")}</div>`;
  }

  /* ------------------------------------------------------------ FINALES */''')
u = rep(u, '''    entreHordas, cofre, tienda, taller, derrota, victoriaFinal, t,''', '''    entreHordas, cofre, tienda, taller, derrota, victoriaFinal, t,
    hojaPagina, cronicas, codice, logros, avisos,''')
open("js/ui.js", "w", encoding="utf-8").write(u)

# ================================================================ app.js
a = abrir("js/app.js")
a = rep(a, '''  const CLAVE = "md_partida_v1"; // se mantiene: las partidas de la 0.1 se convierten con M.migrar''',
        '''  const CLAVE = "md_partida_v1"; // se mantiene: las partidas de la 0.1 se convierten con M.migrar
  const CLAVE_COL = "md_coleccion_v1"; // Codice, Cronicas, logros, records y ajustes: duran entre partidas''')
a = rep(a, '''  let instalador = null;        // evento beforeinstallprompt''', '''  let instalador = null;        // evento beforeinstallprompt
  let coleccionVista = null;    // cronicas | codice | logros [encima de la portada o de la partida]
  let volverA = "portada";
  let categoria = "Guerrero";
  let avisosVisibles = [];
  let relojAvisos = null;''')
a = rep(a, '''  /* ------------------------------------------------------------ guardado */''', '''  /* ------------------------------------------------------------ coleccion */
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

  /* ------------------------------------------------------------ guardado */''')
a = rep(a, '''    if (pantalla === "portada") html = UI.portada(textoGuardado(), !!instalador);''', '''    guardarColeccion();
    if (coleccionVista === "cronicas") html = UI.cronicas(volverA);
    else if (coleccionVista === "codice") html = UI.codice(categoria, volverA);
    else if (coleccionVista === "logros") html = UI.logros(volverA);
    else if (pantalla === "portada") html = UI.portada(textoGuardado(), !!instalador);''')
a = rep(a, '''      if (fueraDeCombate && M.talentoPendiente(s)) html += UI.hojaTalento(s);
      else if (fueraDeCombate && s.puntosPendientes > 0) html += UI.hojaNivel(s);''', '''      if (fueraDeCombate && M.talentoPendiente(s)) html += UI.hojaTalento(s);
      else if (fueraDeCombate && s.puntosPendientes > 0) html += UI.hojaNivel(s);
      else if (fueraDeCombate && s.paginaNueva) html += UI.hojaPagina(s);''')
a = rep(a, '''    app.innerHTML = html;''', '''    app.innerHTML = html + UI.avisos(avisosVisibles);''')
a = rep(a, '''  function vibrar(critico, perdida) {
    if (!navigator.vibrate) return;''', '''  function vibrar(critico, perdida) {
    if (!navigator.vibrate || !M.coleccion().ajustes.vibrar) return;''')
a = rep(a, '''    if (r.fin === "derrota") borrarGuardado();''', '''    if (r.fin === "derrota" && s.escena === "derrota") borrarGuardado();''')
a = rep(a, '''    talento(v) {''', '''    ver(v) { volverA = coleccionVista ? volverA : (pantalla === "juego" ? "juego" : "portada"); coleccionVista = v; hoja = null; window.scrollTo(0, 0); },
    volver() { coleccionVista = null; window.scrollTo(0, 0); },
    categoria(v) { categoria = v; },
    vibracion(v) {
      M.coleccion().ajustes.vibrar = v === "si";
      if (v === "si" && navigator.vibrate) navigator.vibrate(40);
    },
    cerrar_pagina() { s.paginaNueva = 0; guardar(); },
    abismo() { M.descenderAbismo(s); guardar(); },
    terminar() { M.terminarPartida(s); borrarGuardado(); pantalla = "portada"; s = null; },
    talento(v) {''')
open("js/app.js", "w", encoding="utf-8").write(a)

# ================================================================ estilos
c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.4: colecciones y avisos */
.coleccion-menu { margin-top: var(--s3); }
.coleccion-menu .boton, .hoja .boton[data-accion=ver] { background: transparent; }
.categorias { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.categorias .pestana { display: flex; justify-content: space-between; align-items: center; padding: 0 var(--s3); text-align: left; }
.lista-lore { display: grid; gap: 6px; }
.entrada {
  border: 1px solid var(--veta);
  border-radius: 3px;
  background: var(--piedra);
  padding: var(--s3);
  display: grid;
  gap: 4px;
}
.entrada summary { cursor: pointer; min-height: 28px; color: var(--hueso); }
.entrada summary:focus-visible { outline: 2px solid var(--oro); outline-offset: 2px; }
.entrada[open] { border-color: var(--oro); }
.entrada.oculta { opacity: 0.55; }
.entrada.logrado { border-color: var(--verdin); }
.pagina { font-style: italic; }
.pergamino { border-top-color: var(--oro); }
.avisos {
  position: fixed;
  left: 50%;
  top: var(--s3);
  transform: translateX(-50%);
  width: min(92vw, 420px);
  display: grid;
  gap: 6px;
  z-index: 50;
  pointer-events: none;
}
.aviso-flotante {
  background: #2f2a1f;
  border: 1px solid var(--oro);
  border-radius: 3px;
  padding: var(--s2) var(--s3);
  font-size: 0.85rem;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
}
.aviso-flotante.t-bestiario { border-color: var(--granate); background: #34232a; }
.aviso-flotante.t-logro { border-color: var(--verdin); background: #1f3330; }
@media (prefers-reduced-motion: no-preference) {
  .aviso-flotante { animation: llega 240ms ease-out; }
  @keyframes llega { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
}
"""
open("css/estilos.css", "w", encoding="utf-8").write(c)
print("ui 0.4 ok")
