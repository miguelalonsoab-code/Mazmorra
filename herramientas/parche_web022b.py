"""0.22b: sonidos y musica [js/sonido.js] enganchados a la escena, los botones y los ajustes. Se aplica una vez, despues de 022a. No cambia reglas."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b, *n in cambios:
        assert s.count(a) == (n[0] if n else 1), (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/escena.js", [
 ("  const ef = (k, x, y, dur, extra) => efs.push({ k, x, y, t: -((extra && extra.tras) || 0), dur, ...extra });", '''  /* 0.22: cada dibujo trae su sonido. sonido.js decide si suena [ajustes] y no deja que se amontonen */
  const son = (que, o) => { if (que && window.MD_SONIDO) window.MD_SONIDO.sonar(que, o); };
  const SON_EF = { tajo: "tajo", pilar: "luz", humo: "humo", glifo: "glifo", nota: "nota", hielo: "hielo", rayo: "rayo", escudo: "escudo", arco: "arco" };
  const SON_VUELA = { fuego: "fuego", hielo: "hielo", virote: "virote", frasco: "vuela", flecha: "virote", ardiente: "virote", espiritu: "oscuro", brasa: "fuego", moneda: "moneda", gota: "gota", sangre: "sangra", runa: "glifo", trampa: "vuela" };
  const SON_TIPO = { veneno: "veneno", fuego: "fuego", sangrado: "sangra", luz: "luz", reaccion: "cristal", trampa: "pesado", estado: "oscuro", espectro: "oscuro" };
  const SON_HORDA = { cura: "apoyo", apunta: "apunta", revive: "almas", roba: "roba", huye: "pasos", pecho: "pesado", grito: "grito", refuerzo: "grito", silencia: "silencio", cola: "vuela", furia: "rugido", inhala: "inhala", aliento: "aliento", esquivado: "aliento", envenena: "veneno" };
  const SON_RUNA = { llama: "fuego", nieve: "hielo", chispa: "rayo", gota: "sangra", hilo: "chupa", orbita: "glifo", luz: "luz", humo: "oscuro", estela: "vuela", nota: "nota", destello: "moneda", esquirla: "escudo" };
  const ef = (k, x, y, dur, extra) => { son(SON_EF[k], extra); return efs.push({ k, x, y, t: -((extra && extra.tras) || 0), dur, ...extra }); };'''),
 ("  const grito = (o, c) => {", "  const grito = (o, c) => { son(GRANDE.D.grito === c ? \"rugido\" : \"grito\");"),
 ("    await Promise.all(blancos.map(async (d, k) => { if (k) await espera(n, k * escalon);", "    await Promise.all(blancos.map(async (d, k) => { if (k) await espera(n, k * escalon); son(SON_VUELA[que]);"),
 ("ms, h = 22, c) { const p =", "ms, h = 22, c) { son(SON_VUELA[que]); const p ="),
 ("    const visto = {}; let fuerte = false;\n", "    const visto = {}; let fuerte = false; const tipo = golpes[0] && golpes[0].t; son(golpes.some((g) => g.t === \"crit\") ? \"crit\" : SON_TIPO[tipo] || \"golpe\");\n"),
 ("    runasDe(h).forEach(([a, b, como]) => { const x", "    runasDe(h).forEach(([a, b, como]) => { son(SON_RUNA[como], { tras: 60 }); const x"),
 ("  async function caeDragon(n, e) {\n", "  async function caeDragon(n, e) {\n    son(\"rugido\"); son(\"derrumbe\", { tras: 640 });\n"),
 ("  function polvo(e) {\n", "  function polvo(e) {\n    son(GRANDE[e.spr] ? \"derrumbe\" : \"muere\");\n"),
 ("dado.add(j); const d = deltas[j]; if (!(d < 0)) return;", "dado.add(j); const d = deltas[j]; if (!(d < 0)) return; son(\"dano\");"),
 ("const e = enemigos[v.de]; if (!e || !e.ver) return;\n", "const e = enemigos[v.de]; if (!e || !e.ver) return; son(SON_HORDA[v.t]);\n"),
 ("tiembla = 6; ef(\"onda\", h.x + 8, h.y - 28, 300,", "tiembla = 6; son(\"escudo\"); ef(\"onda\", h.x + 8, h.y - 28, 300,"),
 ("tiembla = 10; ef(\"onda\", h.x, SUELO + 5, 420,", "tiembla = 10; son(\"pesado\"); ef(\"onda\", h.x, SUELO + 5, 420,"),
 ("tiembla = 8; ef(\"onda\", gx, SUELO + 6, 400,", "tiembla = 8; son(\"pesado\"); ef(\"onda\", gx, SUELO + 6, 400,"),
 ("tiembla = 9; ef(\"onda\", gx, SUELO + 6, 420,", "tiembla = 9; son(\"pesado\"); ef(\"onda\", gx, SUELO + 6, 420,"),
 ("bomba = null; e.pose = \"quieto\"; chispas(", "bomba = null; son(\"bomba\"); e.pose = \"quieto\"; chispas("),
 ("e.apunta = false; const p = {", "e.apunta = false; son(virote || flecha ? \"virote\" : hueso ? \"oscuro\" : \"fuego\"); const p = {"),
 ("    const nig = o.clase === \"Nigromante\" && primero && h === yo, propio", "    if (accion === \"definitiva\") son(\"definitiva\"); if (o.clase === \"Nigromante\" && /^hab/.test(accion)) son(/^hab2/.test(accion) ? \"chupa\" : \"almas\");\n    const nig = o.clase === \"Nigromante\" && primero && h === yo, propio"),
 ("      o.pose = \"invoca\"; const [ax, ay] = lugarAlma(", "      son(\"almas\"); o.pose = \"invoca\"; const [ax, ay] = lugarAlma("),
 ("    if (acc === \"esquivar\") { mover(", "    if (acc === \"esquivar\") { son(\"esquiva\"); mover("),
 ("    o.pose = \"invoca\";\n    if (f) await f(n, o, op || \"\");", "    o.pose = \"invoca\"; son(f ? (acc === \"definitiva\" ? \"definitiva\" : \"apoyo\") : /^(atacar|hab|definitiva)/.test(acc) ? \"humo\" : \"pocion\");\n    if (f) await f(n, o, op || \"\");"),
 ("    e.fig = \"COFRE\"; for (let k = 0; k < 6; k++) {", "    son(\"mimico\"); e.fig = \"COFRE\"; for (let k = 0; k < 6; k++) {"),
 ("  const camina = (n, o, desde, ms) => { o.dx = desde;", "  const camina = (n, o, desde, ms) => { son(\"pasos\"); o.dx = desde;"),
 ("      c.pose = \"bebe\"; h.pose = \"herido\";", "      son(\"chupa\"); son(\"oscuro\", { tras: 900 }); c.pose = \"bebe\"; h.pose = \"herido\";"),
 ("c.fig = agua(ev); tiembla = ev.malo ? 6 : 2;", "c.fig = agua(ev); son(ev.malo ? \"veneno\" : \"pocion\"); tiembla = ev.malo ? 6 : 2;"),
 ("    if (tipo === \"descanso\" && dv > 0) {", "    if (tipo === \"descanso\" && dv > 0) { son(\"pocion\");"),
])

parche("js/app.js", [
 ("  function dibujar(golpeado = false, golpeados = []) {\n", '''  /* 0.22: la musica sigue a la pantalla; cada piso tiene su tema y sube de fuerza en pelea y con los jefes */
  const SON = window.MD_SONIDO, suena = (que, o) => SON.sonar(que, o);
  let veia = "", tocaba = -1;
  const ponerSonido = () => { const a = M.coleccion().ajustes; SON.ajustar({ efectos: a.efectos !== false, musica: a.musica !== false, volumen: a.volumen || "medio", silencio: !!a.silencio }); };
  function ambientar() {
    if (pantalla !== "juego" || !s) { veia = ""; tocaba = -1; SON.ambiente("portada"); return; }
    const e = M.escenaDe(s), pelea = e === "combate" && s.combate, jefe = pelea && s.combate.enemigos.some((x) => ["D", "RO", "W"].includes(x.spr));
    if (e === "tienda") SON.ambiente("tienda"); else if (e === "derrota") SON.ambiente(""); else if (e === "victoria_final") SON.ambiente("portada"); else SON.ambiente("zona" + M.tipoPiso(s), jefe ? 2 : pelea ? 1 : 0);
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

  function dibujar(golpeado = false, golpeados = []) {
'''),
 ("    app.innerHTML = html + UI.avisos(avisosVisibles);\n", "    app.innerHTML = UI.altavoz() + html + UI.avisos(avisosVisibles);\n    ambientar();\n"),
 ("    if (col.recientes.length) { avisos", "    if (col.recientes.some((x) => x.tipo === \"logro\") && window.MD_SONIDO) window.MD_SONIDO.sonar(\"logro\", { tras: 700 });\n    if (col.recientes.length) { avisos"),
 ("    vibrar(critico, antes.vida - s.vida);\n", "    vibrar(critico, antes.vida - s.vida);\n    if (!conEscena || quieto) { /* sin escena animada, los golpes suenan igual */\n      if ((s.fx || []).some((f) => f.i >= 0)) suena(critico ? \"crit\" : \"golpe\"); if (s.combate && s.combate.enemigos.some((e, i) => e.hp <= 0 && antes.hp[i] > 0)) suena(\"muere\", { tras: 160 });\n      if (s.vida < antes.vida) suena(\"dano\", { tras: 260 }); else if (s.vida > antes.vida) suena(\"pocion\");\n    }\n"),
 ("    if (fin === \"victoria\" || fin === \"victoria_final\" || fin === \"derrota\") {\n", "    if (fin === \"victoria\" || fin === \"victoria_final\" || fin === \"derrota\") {\n      suena({ victoria: \"triunfo\", victoria_final: \"victoria\", derrota: \"derrota\" }[fin]);\n"),
 ("    toque(v) { M.coleccion().ajustes.toque = v === \"si\"; guardarColeccion(); },\n", '''    toque(v) { M.coleccion().ajustes.toque = v === "si"; guardarColeccion(); },
    /* sonido: el altavoz de arriba calla todo; en Ajustes se apagan por separado */
    altavoz() { const a = M.coleccion().ajustes, no = a.efectos === false && a.musica === false; if (a.silencio || no) { a.silencio = false; if (no) a.efectos = a.musica = true; } else a.silencio = true; guardarColeccion(); ponerSonido(); },
    efectos(v) { const a = M.coleccion().ajustes; if (v === "si" && a.silencio) { a.silencio = false; a.musica = false; } a.efectos = v === "si"; guardarColeccion(); ponerSonido(); },
    musica(v) { const a = M.coleccion().ajustes; if (v === "si" && a.silencio) { a.silencio = false; a.efectos = false; } a.musica = v === "si"; guardarColeccion(); ponerSonido(); },
    volumen(v) { const a = M.coleccion().ajustes; a.volumen = v; a.silencio = false; guardarColeccion(); ponerSonido(); },
'''),
 ("    const yaDibujo = fn(el.dataset.valor);\n    if (!yaDibujo) dibujar();\n", '''    const que = el.dataset.accion, oro = s ? s.oro : 0;
    const yaDibujo = fn(el.dataset.valor);
    sonarBoton(que, el.dataset.valor, oro);
    if (!yaDibujo) dibujar();
'''),
 ("  app.addEventListener(\"click\", (ev) => {\n    const el = ev.target.closest(\"[data-accion]\");", '''  /* el sonido de cada boton: comprar suena a moneda si te alcanzo y a error si no; forjar, a yunque */
  const MUDOS = ["atacar", "esquivar", "usar", "usar_hab", "ia_turno"];
  function sonarBoton(que, v, oro) {
    if (MUDOS.includes(que)) return;
    const pago = s && s.oro !== oro;
    if (que === "cerrar" || que === "volver") suena("cerrar");
    else if (que === "cofre") suena(v === "equipar" ? "equipa" : v === "seguir" ? "toque" : "moneda");
    else if (que === "comprar") suena(!pago ? "error" : v === "forja" ? "yunque" : v === "descanso" ? "pocion" : "moneda");
    else if (["forjar", "grabar", "desarmar"].includes(que)) suena(/^Tobías/.test(mensajeTaller) ? "yunque" : "error");
    else if (["pieza", "vender", "fragmento"].includes(que)) suena(pago ? "moneda" : "error");
    else if (que === "punto") suena("apoyo"); else if (que === "talento") suena("luz"); else if (que === "ver" || que === "cerrar_pagina") suena("pagina");
    else suena("toque");
  }
  app.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-accion]");'''),
 ("  cargarColeccion();\n", "  cargarColeccion();\n  { const a = M.coleccion().ajustes; window.MD_SONIDO.ajustar({ efectos: a.efectos !== false, musica: a.musica !== false, volumen: a.volumen || \"medio\", silencio: !!a.silencio }); }\n"),
])

parche("js/ui.js", [
 ("  function logros(volver) {\n", '''  /* 0.22: altavoz en la esquina de todas las pantallas y ajustes de sonido */
  const callado = () => { const a = M.coleccion().ajustes; return !!a.silencio || (a.efectos === false && a.musica === false); };
  const altavoz = () => `<button class="altavoz${callado() ? " mudo" : ""}" data-accion="altavoz" aria-label="${callado() ? "Activar el sonido" : "Silenciar el juego"}"><svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 6h3v4H1zM4 5h1v6H4zM5 4h1v8H5zM6 3h1v10H6zM7 2h1v12H7z"/>${callado() ? '<path d="M10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v2h-1zM11 9h1v1h-1zM10 10h1v1h-1zM13 6h1v1h-1zM14 5h1v1h-1zM13 9h1v1h-1zM14 10h1v1h-1z"/>' : '<path d="M10 5h1v6h-1zM12 3h1v1h-1zM13 4h1v8h-1zM12 12h1v1h-1z"/>'}</svg></button>`;
  function sonidoHTML() {
    const a = M.coleccion().ajustes, ef = a.efectos !== false && !a.silencio, mu = a.musica !== false && !a.silencio, vol = a.volumen || "medio", sig = { bajo: "medio", medio: "alto", alto: "bajo" }[vol];
    return `${boton("efectos", `Efectos de sonido: ${ef ? "activados" : "apagados"}`, "Golpes, magia, monedas y botones", "", false, ef ? "no" : "si")}
      ${boton("musica", `Música: ${mu ? "activada" : "apagada"}`, "Cada piso tiene su tema; sube con los jefes", "", false, mu ? "no" : "si")}
      ${boton("volumen", `Volumen: ${vol}`, `Toca para pasarlo a ${sig}`, "", false, sig)}`;
  }
  function logros(volver) {
'''),
 ("      <h3>Ajustes</h3>\n", "      <h3>Sonido</h3>\n      ${sonidoHTML()}\n      <h3>Ajustes</h3>\n"),
 ("      ${mio ? `<h3>Colecciones</h3>\n", "      ${mio ? `<h3>Sonido</h3>\n      ${sonidoHTML()}\n      <h3>Colecciones</h3>\n"),
 ("    portada, elegirClase, elegirDificultad,", "    altavoz, portada, elegirClase, elegirDificultad,"),
 ("Versión web 0.21", "Versión web 0.22"),
])
parche("index.html", [("  <script src=\"js/escena.js\"></script>\n", "  <script src=\"js/sonido.js\"></script>\n  <script src=\"js/escena.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.21", "mazmorra-web-0.22"), ("  \"js/escena.js\",\n", "  \"js/sonido.js\",\n  \"js/escena.js\",\n")])
s = open("css/estilos.css", encoding="utf-8").read()
s += """#app { position: relative; }
.altavoz { position: absolute; z-index: 2; top: max(var(--s2), env(safe-area-inset-top)); right: var(--s2); width: 44px; height: 44px; display: grid; place-items: center; padding: 0; background: none; border: 0; color: var(--hueso); cursor: pointer; }
.altavoz.mudo { color: var(--hueso-tenue); }
.altavoz:focus-visible { outline: 2px solid var(--oro); }
.barra-piso, .relato > h2:first-child { padding-right: 44px; }
.hoja > * { flex-shrink: 0; } /* con mucho contenido los botones se aplastaban */
"""
open("css/estilos.css", "w", encoding="utf-8").write(s)
