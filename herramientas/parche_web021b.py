"""0.21b: conecta el equipo visible con el motor, la escena y las pantallas. Se aplica despues de parche_web021a.py. No cambia reglas ni partidas guardadas."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ("  function grupo(s) {\n", '''  /* Equipo visible: la rareza sale del nombre de la pieza, asi sirve con partidas viejas. Las iniciales [o "[Comun]"] son 0.
   * Devuelve 4 cifras [arma, casco, pechera, botas]; con "prueba" dice como te verias con otra pieza */
  const NIVEL_VISIBLE = { Comun: 1, Raro: 2, Epico: 3, Legendario: 4 };
  const nivelVisible = (it) => { const m = / (Comun|Raro|Epico|Legendario)( |$)/.exec((it && it.nombre) || ""); return m ? NIVEL_VISIBLE[m[1]] : 0; };
  const aspecto = (h, prueba = {}) => ["arma", "casco", "pechera", "botas"].map((k) => nivelVisible(prueba[k] || h[k])).join("");
  function grupo(s) {
'''),
 ("      return { i, nom: h.nom, clase: h.clase, control:", "      return { i, nom: h.nom, clase: h.clase, traje: aspecto(h), control:"),
 ("    cancelarListo, como: conHeroe,", "    aspecto, nivelVisible, cancelarListo, como: conHeroe,"),
])
parche("js/escena.js", [
 ("heroes: g.map((h) => ({ clase: h.clase, caido: h.caido, atu:", "heroes: g.map((h) => ({ clase: h.clase, look: `${h.clase}|${h.traje}`, caido: h.caido, atu:"),
 ("const p = figura(o, o.clase, \"\"); if (o.caido || o.velo) cx.restore();", "const p = figura(o, o.look || o.clase, \"\"); if (o.caido || o.velo) cx.restore(); if (!o.caido && !quieto && /\\|4/.test(o.look) && Math.random() < 0.05) parts.push({ x: p[0] + azar(-7, 7), y: p[1] + azar(-7, 7), vx: azar(-4, 4), vy: azar(-16, -4), v: 600, c: Math.random() < 0.5 ? \"#ffe48a\" : \"#ffffff\" });"),
 (": [s]).map((h) => actor({ clase: h.clase, caido: h.caido }));", ": [{ clase: s.clase, caido: s.caido, traje: M.aspecto(s) }]).map((h) => actor({ clase: h.clase, look: `${h.clase}|${h.traje}`, caido: h.caido }));"),
 ("    if (pas && pas.k === k) {", '''    if (pas && pas.k === k) {
      /* te pusiste lo que salio del cofre: se ve al momento */
      if (heroes.length === 1) { const l = `${s.clase}|${M.aspecto(s)}`, h = heroes[0]; if (h.look !== l) { h.look = l; h.flash = 160; if (!quieto) { ef("onda", h.x, h.y - 28, 480, { c: ["#ffe48a", "#ffffff"], r: 34, p: 1 }); sube_(h, ["#ffe48a", "#ffffff", "#9fd4ff"], 26); } } }
     '''),
 ("const c = document.createElement(\"canvas\"); c.width = 70; c.height = 76; h.replaceChildren(c); return [c, h.dataset.retrato, i]; });", "const c = document.createElement(\"canvas\"), am = h.classList.contains(\"amplio\"); c.width = am ? 92 : 70; c.height = am ? 90 : 76; h.replaceChildren(c); return [c, h.dataset.retrato, i, am ? 36 : 28]; });"),
])
s = open("js/escena.js", encoding="utf-8").read()
i = s.index("    const pintar = (k) => lista.forEach(([c, q, i])"); j = s.index("\n", i)
s = s[:i] + '''    const pintar = (k) => lista.forEach(([c, q, i, ox]) => { const x = c.getContext("2d"), v = A.sprite(q, "quieto", k + i, est), pie = c.height - 3; x.clearRect(0, 0, c.width, c.height); x.fillStyle = "rgba(8,8,14,.4)"; [[-13, -1, 30], [-16, 0, 36], [-13, 1, 30]].forEach(([a, b, w]) => x.fillRect(ox + a, pie + b, w, 1)); x.drawImage(v, ox - v.ex, pie - v.ey); });''' + s[j:]
open("js/escena.js", "w", encoding="utf-8").write(s)

parche("js/ui.js", [
 ("Versión web 0.20", "Versión web 0.21"),
 ("  function hojaEquipo(base,", '''  /* nombre de una pieza con el color de su rareza [la palabra ya esta en el nombre: el color solo ayuda] */
  const nomPieza = (it) => `<span class="rz rz-${M.nivelVisible(it)}">${esc(it.nombre)}</span>`;
  const traje = (s, prueba) => `${s.clase}|${M.aspecto(s, prueba)}`;

  function hojaEquipo(base,'''),
 ("      <p class=\"cifra\">Nivel ${s.nivel} | ${s.xp} / ${s.xpSig} XP</p>\n", "      ${retrato(traje(s), \"grande amplio\")}\n      <p class=\"cifra\">Nivel ${s.nivel} | ${s.xp} / ${s.xpSig} XP</p>\n"),
 ("<tr><td>${esc(s.arma.nombre)}${lineaRuna(s.arma.runa)}", "<tr><td>${nomPieza(s.arma)}${lineaRuna(s.arma.runa)}"),
 ("<tr><td>${esc(s.casco.nombre)}", "<tr><td>${nomPieza(s.casco)}"), ("<tr><td>${esc(s.pechera.nombre)}", "<tr><td>${nomPieza(s.pechera)}"), ("<tr><td>${esc(s.botas.nombre)}", "<tr><td>${nomPieza(s.botas)}"),
 ("<div class=\"nuevo\"><span class=\"etiqueta\">Encontraste [${esc(it.rz.nombre)}]</span><p>${esc(it.item.nombre)}</p><p class=\"${dif > 0", "<div class=\"nuevo\"><span class=\"etiqueta\">Encontraste [${esc(it.rz.nombre)}]</span>${retrato(traje(s, { [it.pieza]: it.item }), \"amplio\")}<p>${nomPieza(it.item)}</p><p class=\"${dif > 0"),
 ("<div><span class=\"etiqueta\">Llevas</span><p>${esc(actual.nombre)}</p><p>+${vA} ${u}</p>", "<div><span class=\"etiqueta\">Llevas</span>${retrato(traje(s), \"amplio\")}<p>${nomPieza(actual)}</p><p>+${vA} ${u}</p>"),
])
s = open("css/estilos.css", encoding="utf-8").read()
s += '''
/* ---------------------------------------------------------------- 0.21: equipo visible */
.retrato.amplio { display: grid; justify-items: center; }
.retrato.amplio canvas { width: 138px; height: 135px; max-width: 100%; object-fit: contain; }
.retrato.grande.amplio canvas { width: 184px; height: 180px; }
.rz-2 { color: #8fc4ff; }
.rz-3 { color: #d3a2ff; }
.rz-4 { color: #ffc966; }
'''
open("css/estilos.css", "w", encoding="utf-8").write(s)
parche("index.html", [("  <script src=\"js/arte_heroes.js\"></script>\n", "  <script src=\"js/arte_equipo.js\"></script>\n  <script src=\"js/arte_heroes.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.20", "mazmorra-web-0.21"), ("  \"js/arte_heroes.js\",\n", "  \"js/arte_equipo.js\",\n  \"js/arte_heroes.js\",\n")])
