"""0.14: escena en pixel art. Se aplica una vez sobre la 0.13 [motor, ui, app, css, index, sw]."""
import re
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:100]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ("    s.fx = [];\n    s.fxCrit = 0;\n", "    if (!fxSigue) s.fx = [];\n    s.fxCrit = 0;\n"),
 ("  function accionJugador(s, accion, idx) {\n", "  /* 0.14: s.fx junta los golpes de varios heroes seguidos para que la escena los repita en orden */\n  let fxSigue = false;\n  const fxSeguir = (si) => { fxSigue = !!si; };\n  const fxHorda = (s, t, e, a) => { if (s.fx) s.fx.push({ i: -1, t, de: s.combate.enemigos.indexOf(e), a }); };\n  function accionJugador(s, accion, idx) {\n"),
 ("        blancosHorda(s).forEach((b) => {\n          if (b === \"sen\")", "        blancosHorda(s).forEach((b) => {\n          fxHorda(s, \"ataca\", e, b);\n          if (b === \"sen\")"),
 ("      const j = blancoHorda(s, false);\n      if (c.senuelo)", "      const j = blancoHorda(s, false);\n      fxHorda(s, \"bomba\", vivos(s).find((e) => e.tipo === \"B\"), c.senuelo ? \"sen\" : j);\n      if (c.senuelo)"),
 ("        vivos(s).forEach((e) => { e.hp = Math.min(e.max, e.hp + cura); });\n", "        vivos(s).forEach((e) => { e.hp = Math.min(e.max, e.hp + cura); });\n        fxHorda(s, \"cura\", vivos(s).find((e) => e.tipo === \"C\"), -1);\n"),
])
s = open("js/motor.js", encoding="utf-8").read()
m = re.search(r"\n(\s*)accionJugador,", s) or re.search(r"[ ,]accionJugador,", s)
assert m, "exportacion"
s = s[:m.end()] + " fxSeguir," + s[m.end():]
s = s.replace("ajustes: { vibrar: true }, recientes", "ajustes: { vibrar: true, graficos: \"clasico\" }, recientes")
open("js/motor.js", "w", encoding="utf-8").write(s)

parche("js/ui.js", [
 # tarjetas compactas debajo de la escena
 ("  function enemigoHTML(s, e, i, objetivo) {", "  function enemigoHTML(s, e, i, objetivo, conEscena = false) {"),
 ("      ${pre(spriteDe(e), !caido)}\n      <div class=\"pila\" style=\"gap:4px\">", "      ${conEscena ? \"\" : pre(spriteDe(e), !caido)}\n      <div class=\"pila\" style=\"gap:4px\">"),
 ("      ${i === objetivo && !caido ? '<span class=\"marca-objetivo\">objetivo</span>' : \"\"}", "      ${i === objetivo && !caido && !conEscena ? '<span class=\"marca-objetivo\">objetivo</span>' : \"\"}"),
 ("  function espectrosHTML(s) {", "  function espectrosHTML(s, conEscena = false) {"),
 ("    return c.espectros.map((x) => `<section class=\"espectro\" aria-label=\"${esc(x.nom)}\">\n      ${pre(M.sprite(SPR_ALMA[x.alma] || \"S\"))}", "    return c.espectros.map((x) => `<section class=\"espectro${conEscena ? \" sin-sprite\" : \"\"}\" aria-label=\"${esc(x.nom)}\">\n      ${conEscena ? \"\" : pre(M.sprite(SPR_ALMA[x.alma] || \"S\"))}"),
 ("    const miTurno = !grupo || (c.turnoDe === ctx.yo && !s.caido);\n", "    const miTurno = !grupo || (c.turnoDe === ctx.yo && !s.caido);\n    const conEscena = MD_ESCENA.puede(s, graficos());\n"),
 ("      <section class=\"horda-lista\" aria-label=\"Enemigos\">${c.enemigos.map((e, k) => enemigoHTML(s, e, k, objetivo)).join(\"\")}</section>", "      ${conEscena ? '<div class=\"escena\" data-escena=\"combate\"></div>' : \"\"}\n      <section class=\"horda-lista${conEscena ? \" con-escena\" : \"\"}\" aria-label=\"Enemigos\">${c.enemigos.map((e, k) => enemigoHTML(s, e, k, objetivo, conEscena)).join(\"\")}</section>"),
 ("      ${espectrosHTML(s)}\n", "      ${espectrosHTML(s, conEscena)}\n"),
 ("      <h2>El puesto de Tobías</h2>\n", "      ${graficos() === \"texto\" ? \"\" : '<div class=\"escena\" data-escena=\"tienda\" role=\"img\" aria-label=\"Tobías, tuerto y barbudo, detrás de su mostrador\"></div>'}\n      <h2>El puesto de Tobías</h2>\n"),
 ("  /* ------------------------------------------------------------ COMBATE */\n", "  /* 0.14: como se dibuja el juego [ajuste de este celular] */\n  const GRAFICOS = [[\"clasico\", \"Clásico\", \"pixel art a color\"], [\"oscuro\", \"Oscuro\", \"en sombra, con luz de antorcha\"], [\"texto\", \"Texto\", \"los dibujos del CMD\"]];\n  const graficos = () => { const g = M.coleccion().ajustes.graficos; return GRAFICOS.some((x) => x[0] === g) ? g : \"clasico\"; };\n  const graficosHTML = () => `<div class=\"graficos\" role=\"group\" aria-label=\"Gráficos\">${GRAFICOS.map(([id, nom, d]) => `<button class=\"pestana${graficos() === id ? \" activa\" : \"\"}\" data-accion=\"graficos\" data-valor=\"${id}\" aria-pressed=\"${graficos() === id}\">${nom}<span class=\"cifra\">${d}</span></button>`).join(\"\")}</div>`;\n\n  /* ------------------------------------------------------------ COMBATE */\n"),
 ("      <h3>Ajustes</h3>\n", "      <h3>Gráficos</h3>\n      ${graficosHTML()}\n      <p class=\"cifra\">Por ahora el pixel art está en el piso 1 y en el puesto de Tobías. Lo demás sigue con los dibujos de texto.</p>\n      <h3>Ajustes</h3>\n"),
 ("Versión web 0.13", "Versión web 0.14"),
])
s = open("js/ui.js", encoding="utf-8").read()
s, n = re.subn(r"(\n\s*online, unirse, salaAnfitrion,)", r"\1 graficos,", s); assert n == 1
open("js/ui.js", "w", encoding="utf-8").write(s)

parche("js/app.js", [
 ("    app.innerHTML = html + UI.avisos(avisosVisibles);\n", "    app.innerHTML = html + UI.avisos(avisosVisibles);\n    montarEscena();\n"),
 ("  /* El fondo cambia con la profundidad", "  /* 0.14: la escena en pixel art cuelga su lienzo en el hueco que deja la pantalla */\n  function montarEscena() {\n    const hueco = app.querySelector(\"[data-escena]\");\n    if (!hueco) { if (!s || !s.combate) MD_ESCENA.olvidar(); return; }\n    if (hueco.dataset.escena === \"tienda\") MD_ESCENA.tienda(hueco, UI.graficos());\n    else MD_ESCENA.montar(hueco, s, M, { objetivo, graficos: UI.graficos(), elegir: (i) => { const b = app.querySelectorAll(\".enemigo\")[i]; if (b) b.click(); } });\n  }\n\n  /* El fondo cambia con la profundidad"),
 ("    const tarjetas = app.querySelectorAll(\".enemigo\");\n", "    const tarjetas = app.querySelectorAll(\".enemigo\");\n    const conEscena = MD_ESCENA.activa(); // la escena ya muestra los golpes y sus numeros\n"),
 ("      if (golpes && golpes.length) golpes.slice", "      if (conEscena) { /* los numeros salen en la escena */ }\n      else if (golpes && golpes.length) golpes.slice"),
 ("        if (!quieto) { t.classList.remove(\"golpeado\", \"reaccion\")", "        if (!quieto && !conEscena) { t.classList.remove(\"golpeado\", \"reaccion\")"),
 ("        if (ahora === 0 && hp > 0 && !quieto) desarmar", "        if (ahora === 0 && hp > 0 && !quieto && !conEscena) desarmar"),
 ("    if (heroe && s.vida !== antes.vida) flotar(heroe, s.vida - antes.vida);", "    if (heroe && s.vida !== antes.vida && !conEscena) flotar(heroe, s.vida - antes.vida);"),
 ("    if (critico && !quieto) {\n", "    if (critico && !quieto && !conEscena) {\n"),
 ("    if (esInvitado()) { enviarAccion(accion); return; }\n    procesar(", "    if (esInvitado()) { enviarAccion(accion); return; }\n    accionEscena = accion;\n    procesar("),
 ("  function procesar(hacer) {\n", "  let accionEscena = \"\";\n  function procesar(hacer) {\n"),
 ("      const ia = correrIA();\n      if (ia.log.length) log = log.concat(ia.log);\n      fin = fin || ia.fin;\n", "      M.fxSeguir(true);\n      const ia = correrIA();\n      M.fxSeguir(false);\n      if (ia.log.length) log = log.concat(ia.log);\n      fin = fin || ia.fin;\n"),
 ("  function mostrarTras(antes, log, fin) {\n", "  function mostrarTras(antes, log, fin) {\n    const accion = accionEscena;\n    accionEscena = \"\";\n    if (MD_ESCENA.activa() && antes) {\n      const deltas = M.grupo(s).map((h) => (antes.grupo[h.i] === undefined ? 0 : h.vida - antes.grupo[h.i]));\n      if (fin) { // el ultimo golpe se ve antes de cambiar de pantalla\n        bloquear(true);\n        let listo = false;\n        const seguir = () => { if (listo) return; listo = true; mostrarFinal(antes, log, fin); };\n        MD_ESCENA.animar(s, M, { accion, deltas }).then(seguir);\n        setTimeout(seguir, 3200);\n        return;\n      }\n      mostrarFinal(antes, log, fin);\n      if (MD_ESCENA.activa()) MD_ESCENA.animar(s, M, { accion, deltas });\n      return;\n    }\n    mostrarFinal(antes, log, fin);\n  }\n  function mostrarFinal(antes, log, fin) {\n"),
 ("    toque(v) {", "    graficos(v) { M.coleccion().ajustes.graficos = v; guardarColeccion(); },\n    toque(v) {"),
])
parche("index.html", [("  <script src=\"js/ui.js\"></script>\n", "  <script src=\"js/arte.js\"></script>\n  <script src=\"js/escena.js\"></script>\n  <script src=\"js/ui.js\"></script>\n"), ("Eliges una de cinco clases", "Eliges una de diez clases"), ("Pantallas de piedra oscura con sprites ASCII dorados", "Combates en pixel art y pantallas de piedra oscura")])
parche("sw.js", [("mazmorra-web-0.13", "mazmorra-web-0.14"), ("  \"js/ui.js\",\n", "  \"js/arte.js\",\n  \"js/escena.js\",\n  \"js/ui.js\",\n")])
open("css/estilos.css", "a", encoding="utf-8").write('''
/* ---------------------------------------------------------------- 0.14: escena en pixel art */
.escena { position: relative; margin: 0 calc(-1 * var(--s4)); overflow: hidden; background: #0c0e14; border-block: 1px solid #0c0e14; }
.escena[data-escena=combate] { min-height: 252px; }
.escena[data-escena=tienda] { min-height: 184px; }
.escena .lienzo { display: block; image-rendering: pixelated; cursor: pointer; touch-action: manipulation; }
.escena[data-escena=tienda] .lienzo { cursor: default; }
.horda-lista.con-escena { grid-template-columns: repeat(auto-fit, minmax(0, 1fr)); grid-auto-flow: column; }
.con-escena .enemigo { grid-template-columns: minmax(0, 1fr); align-items: start; padding: 6px 10px 8px; clip-path: none; }
.con-escena .enemigo .nombre { font-size: 0.9rem; line-height: 1.2; }
.con-escena .enemigo .etiquetas, .con-escena .enemigo .chip { font-size: 0.8rem; line-height: 1.25; }
.con-escena .enemigo.caido { opacity: 0.4; }
.espectro.sin-sprite { grid-template-columns: minmax(0, 1fr); }
.graficos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--s2); }
.graficos .pestana { display: grid; gap: 2px; align-content: start; padding: var(--s2); text-align: left; min-height: 72px; }
.graficos .pestana .cifra { font-size: 0.8rem; line-height: 1.25; }
''')
