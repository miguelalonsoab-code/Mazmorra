"""Pantallas web 0.5: elegir modo [solo o cooperativo] y companero, panel del companero en combate,
pocion para el companero, su ficha en Equipo y su vida en el pasillo."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


u = abrir("js/ui.js")
u = rep(u, '    pocion: "poción", Rapidas: "Rápidas",', '''    pocion: "poción", Rapidas: "Rápidas", baculo: "báculo", senala: "señala", haceis: "hacéis", Os: "Os", os: "os",
    Tunel: "Túnel", Companero: "Compañero", companero: "compañero", Seraphine: "Seraphine",''')

# ---------------------------------------------------------------- modo y companero
u = rep(u, '''  /* ------------------------------------------------------------ PISO */''', '''  /* ------------------------------------------------------------ MODO Y COMPANERO */
  function elegirModo(clase) {
    return `<section class="relato">
      <h2>¿Solo o acompañado?</h2>
      <div class="pila">
        ${boton("modo", "Solo", "La aventura de siempre", "principal", false, "solo")}
        ${boton("modo", "Cooperativo", "Un compañero que controla el juego lucha a tu lado. Los enemigos tienen +60% de vida y +40% de ataque, y atacan a cualquiera de los dos", "", false, "coop")}
        ${boton("volver_dificultad", "Volver")}
      </div>
    </section>`;
  }

  function elegirCompa(clase) {
    const tarjetas = M.CLASES.map((k) => {
      const info = M.COMPANEROS[k];
      const nom = window.MD_DATOS.tablas["compa_nom_" + k];
      return `<button class="boton clase compa" data-accion="compa" data-valor="${k}">
        <h3>${esc(nom)} <span class="tenue">| ${NOMBRE_CLASE[k]}</span></h3>
        <span class="rol">${esc(info.quien)}</span>
        <span class="detalle"><span class="oro">${esc(info.hab)}:</span> ${esc(info.habTxt)}</span>
        <span class="detalle"><span class="oro">${esc(info.def)}:</span> ${esc(info.defTxt)}</span>
      </button>`;
    }).join("");
    return `<section class="relato">
      <h2>Elige a tu compañero</h2>
      <p class="cuerpo">Sube de nivel contigo y su equipo mejora con cada piso: no necesita que le compres nada.</p>
      <div class="pila">${tarjetas}</div>
      ${boton("modo_volver", "Volver")}
    </section>`;
  }

  function compaHTML(s, golpeado) {
    const k = s.compa;
    if (!k) return "";
    const est = [];
    if (k.caido) est.push("Caído: dale una Poción desde Objetos");
    if (k.provoca > 0) est.push(`Provocando ${k.provoca}`);
    if (k.escudo > 0) est.push(`Escudo Arcano ${k.escudo}`);
    if (k.marcaT > 0 && s.combate && s.combate.enemigos[k.marca]) est.push(`Marca: ${s.combate.enemigos[k.marca].nombre} ${k.marcaT}`);
    if (k.furia > 0) est.push(`Furia ${k.furia}`);
    if (!k.caido && k.defCd <= 0 && k.en >= window.MD_DATOS.tablas.cfg_coop_costo_def) est.push("Definitiva lista");
    return `<section class="compa-panel${k.caido ? " caido" : ""}${golpeado ? " golpeado" : ""}" aria-label="Tu compañero">
      <span class="nombre">${esc(k.nom)}</span>
      <span class="medidor-compa">${medidor(k.vida, k.vidaMax)}</span>
      <span class="cifra">${k.vida}/${k.vidaMax}</span>
      <span class="estados">${esc(est.join(" | "))}</span>
    </section>`;
  }

  /* ------------------------------------------------------------ PISO */''')

# ---------------------------------------------------------------- combate
u = rep(u, '''      <div class="mando">
      ${heroeHTML(s, golpeado)}''', '''      <div class="mando">
      ${compaHTML(s)}
      ${heroeHTML(s, golpeado)}''')
u = rep(u, '''      ${boton("usar", `Antídoto ×${s.antidotos}`, "Quita el veneno. Gasta tu turno.", "", s.antidotos <= 0 || !s.combate.venenoPj, "antidoto")}
      ${activosHTML(s)}''', '''      ${boton("usar", `Antídoto ×${s.antidotos}`, "Quita el veneno. Gasta tu turno.", "", s.antidotos <= 0 || !s.combate.venenoPj, "antidoto")}
      ${s.compa ? boton("usar", `Poción para ${esc(s.compa.nom)}`, s.compa.caido ? "Lo levanta con 40% de vida. Gasta tu turno." : `Le cura la mitad de su vida [${s.compa.vida}/${s.compa.vidaMax}]. Gasta tu turno.`,
        s.compa.caido ? "lista" : "", s.pociones <= 0 || (!s.compa.caido && s.compa.vida >= s.compa.vidaMax), "pocion_compa") : ""}
      ${activosHTML(s)}''')

# ---------------------------------------------------------------- equipo: ficha del companero
u = rep(u, '''      <h3>Talentos</h3>''', '''      ${s.compa ? `<h3>Compañero</h3>
      <p class="cifra">${esc(s.compa.nom)}, ${NOMBRE_CLASE[s.compa.clase]} | Vida ${s.compa.vida}/${s.compa.vidaMax} | Ataque ${s.compa.atk} | Defensa ${s.compa.def} | Crítico ${s.compa.crit}%</p>
      <p class="cifra"><span class="oro">${esc(M.COMPANEROS[s.compa.clase].hab)}:</span> ${esc(M.COMPANEROS[s.compa.clase].habTxt)}</p>
      <p class="cifra"><span class="oro">${esc(M.COMPANEROS[s.compa.clase].def)}:</span> ${esc(M.COMPANEROS[s.compa.clase].defTxt)}</p>
      <p class="cifra">Te levanta con 25% de vida una vez por pelea si caes y él sigue en pie.</p>` : ""}
      <h3>Talentos</h3>''')

# ---------------------------------------------------------------- pasillo y piso
u = rep(u, '''      ${estadoPiso(s)}
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      ${boton("pelear", `Seguir: horda''', '''      ${s.compa ? `<p class="cifra">${esc(s.compa.nom)}: ${s.compa.vida}/${s.compa.vidaMax} de vida. Se recupera un 20% después de cada pelea; descansando con Tobías, todo.</p>` : ""}
      ${estadoPiso(s)}
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      ${boton("pelear", `Seguir: horda''')
u = rep(u, '''      ${s.sinVentajas ? '<p class="cifra">★ Partida sin ventajas</p>' : ""}''', '''      ${s.sinVentajas ? '<p class="cifra">★ Partida sin ventajas</p>' : ""}
      ${s.compa ? `<p class="cifra">Cooperativo con ${esc(s.compa.nom)}: los enemigos tienen +60% de vida y +40% de ataque.</p>` : ""}''')
u = rep(u, '''    hojaPagina, cronicas, codice, logros, avisos,''', '''    hojaPagina, cronicas, codice, logros, avisos, elegirModo, elegirCompa,''')
u = rep(u, '<p class="version">Versión web 0.4.1 |', '<p class="version">Versión web 0.5 |')
open("js/ui.js", "w", encoding="utf-8").write(u)

# ================================================================ app.js
a = abrir("js/app.js")
a = rep(a, """    dificultad(v) {
      s = M.nuevaPartida(claseElegida, +v, false, sinVentajas);
      M.entrarPiso(s);
      pantalla = "juego";
      guardar();
    },""", """    dificultad(v) { difElegida = +v; pantalla = "modo"; },
    volver_dificultad() { pantalla = "dificultad"; },
    modo(v) { if (v === "coop") pantalla = "compa"; else empezarPartida(null); },
    modo_volver() { pantalla = "modo"; },
    compa(v) { empezarPartida(v); },""")
a = rep(a, """  let sinVentajas = false;""", """  let sinVentajas = false;
  let difElegida = 1;
  function empezarPartida(compa) {
    s = M.nuevaPartida(claseElegida, difElegida, false, sinVentajas, compa);
    M.entrarPiso(s);
    pantalla = "juego";
    guardar();
  }""")
a = rep(a, """UI.elegirDificultad(claseElegida, sinVentajas)""", """UI.elegirDificultad(claseElegida, sinVentajas)""")
# pantallas nuevas en dibujar
import re
m = re.search(r'\n( *)else if \(pantalla === "dificultad"\)[^\n]*\n', a)
if not m:
    sys.exit("No encuentro la rama de la pantalla de dificultad en dibujar()")
ind = m.group(1)
a = a[:m.end()] + f'{ind}else if (pantalla === "modo") html = UI.elegirModo(claseElegida);\n{ind}else if (pantalla === "compa") html = UI.elegirCompa(claseElegida);\n' + a[m.end():]
# numero flotante sobre el companero
a = rep(a, """    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);""", """    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);
    const panel = app.querySelector(".compa-panel");
    if (panel && s.compa && s.compa.vida !== compaAntes) flotar(panel, s.compa.vida - compaAntes);""")
a = rep(a, """  function mostrarNumeros(antes, vidaAntes, critico) {""", """  function mostrarNumeros(antes, vidaAntes, critico, compaAntes) {""")
a = rep(a, """    const vidaAntes = s.vida;
    const hpAntes""", """    const vidaAntes = s.vida;
    const compaAntes = s.compa ? s.compa.vida : 0;
    const hpAntes""")
a = rep(a, """mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"));""", """mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"), compaAntes);""")
open("js/app.js", "w", encoding="utf-8").write(a)

# ================================================================ estilos
c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.5: cooperativo */
.cronica .t-compa { color: #9fc3e6; }
.compa-panel {
  position: relative;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: var(--s2) var(--s3);
  padding: var(--s2) var(--s3);
  border: 1px solid var(--veta);
  border-left: 3px solid #9fc3e6;
  border-radius: 3px;
  background: var(--piedra);
  font-size: 0.85rem;
}
.compa-panel .nombre { color: #9fc3e6; font-weight: 600; }
.compa-panel .estados { grid-column: 1 / -1; font-size: 0.72rem; color: var(--oro); }
.compa-panel .estados:empty { display: none; }
.compa-panel.caido { opacity: 0.6; border-left-color: var(--granate); }
.compa-panel.caido .estados { color: #ff8f93; }
.compa-panel .flota { top: -6px; right: 30%; }
.boton.clase.compa h3 { color: #9fc3e6; }
"""
open("css/estilos.css", "w", encoding="utf-8").write(c)
print("ui 0.5 ok")
