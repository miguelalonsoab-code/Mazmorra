"""0.22a: la runa del arma se ve [filo encendido, halo, particulas e impacto]. Se aplica una vez sobre la 0.21. No cambia reglas."""
import re
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/arte_equipo.js", [("  return { ARMAS, casco, pechera, bota, arnes };", '''  /* runas de arma: [color del filo, brillo, como se mueven sus particulas] */
  const RUNAS = {
    IGNEO: ["#ff6a24", "#ffe08a", "llama"], ESCAR: ["#5fc4ff", "#f0fbff", "nieve"], TRUENO: ["#ffe04a", "#ffffff", "chispa"], SANG: ["#e0303c", "#ff9a9a", "gota"], VIDA: ["#ff6a8a", "#ffe0e6", "hilo"], VAMP: ["#b8184a", "#ff7a9a", "hilo"],
    ARCANO: ["#9a6aff", "#e6d8ff", "orbita"], LETAL: ["#dfe8f0", "#ffffff", "destello"], CODICIA: ["#f0b820", "#fff3b0", "destello"], CONSAG: ["#ffe9a0", "#ffffff", "luz"], EJECUT: ["#8a2438", "#ff5a4a", "humo"], ROMPE: ["#d08a4a", "#ffe0b0", "esquirla"],
    DESARMA: ["#8fa8c0", "#ffffff", "esquirla"], MUDEZ: ["#b07be8", "#5a2a86", "humo"], PRISA: ["#3fdcb8", "#e0fff6", "estela"],
    LEG_Guerrero: ["#ff5a3a", "#ffd0a0", "luz"], LEG_Mago: ["#ff4ad0", "#8ff0ff", "orbita"], LEG_Picaro: ["#6a55a8", "#c8baff", "humo"], LEG_Paladin: ["#fff0a0", "#ffffff", "luz"], LEG_Berserker: ["#ff2a2a", "#ffb04a", "llama"],
    LEG_Alquimista: ["#5aff96", "#ffe04a", "orbita"], LEG_Nigromante: ["#7a8cff", "#e0e6ff", "luz"], LEG_Cazadora: ["#ff6a4a", "#fff0d0", "gota"], LEG_Runista: ["#4fe6f0", "#ffffff", "orbita"], LEG_Cantor: ["#f0a0ff", "#ffffff", "nota"]
  };
  return { ARMAS, RUNAS, casco, pechera, bota, arnes };''')])

parche("js/arte.js", [
 ("modo = \"\", luz = 1, capa = \"\", aura = \"\", n = 0) {", "modo = \"\", luz = 1, capa = \"\", aura = \"\", n = 0, runas = null) {"),
 ("    const brilla = \"yzY90@\";\n", '''    const brilla = "yzY90@";
    /* runa del arma: se enciende el contorno del filo [no el mango] y deja un halo alrededor */
    const R = runas && g.q && g.eq[0] && modo !== "golpe" && modo !== "espectro" ? runas.map((r) => [hex(r[0]), hex(r[1])]) : null, filo = [], borde = new Set(), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const esFilo = (i, j) => i >= 0 && j >= 0 && i < g.w && j < g.h && g.q[j * g.w + i] === 1 && !".#uvwx".includes(g.get(i, j));
    if (R) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { if (esFilo(i, j)) { if ((i * 7 + j * 3) % 5 === 0) filo.push([i - g.ex, j - g.ey]); } else if (g.get(i, j) === "#" && V4.some(([a, b]) => esFilo(i + a, j + b))) borde.add(j * g.w + i); }
'''),
 ("      const c = g.get(i, j); if (c === \".\") continue;\n      const k = (j * g.w + i) * 4, pz", '''      const c = g.get(i, j);
      if (c === ".") { if (R) { const d = V4.some(([a, b]) => borde.has((j + b) * g.w + i + a)) ? 105 : V4.some(([a, b]) => borde.has((j + 2 * b) * g.w + i + 2 * a)) ? 42 : 0; if (d) { const k = (j * g.w + i) * 4, q = R[0][0]; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = d + (n % 2) * 18; } } continue; }
      const k = (j * g.w + i) * 4, pz'''),
 ("      if (pal === \"brasas\" && !brilla.includes(c)) {", "      const enc = R && borde.has(j * g.w + i); if (R && pz === 1 && c === \"@\") col = R[R.length - 1][1];\n      if (pal === \"brasas\" && !brilla.includes(c)) {"),
 ("      if (aura && c === \"#\" && modo !== \"golpe\") col = hex(aura);", "      if (enc) { const u = (i + j + n * 3) % 12, q = R[u < 6 ? 0 : R.length - 1]; col = mez(q[0], q[1], u % 6 < 2 ? 0.75 : 0.1); }\n      if (aura && c === \"#\" && modo !== \"golpe\") col = hex(aura);"),
 ("orbe: g.orbe, saco: g.saco });", "orbe: g.orbe, filo });"),
 ("    const [base, traje] = quien.split(\"|\"),", "    const [base, traje, runa] = quien.split(\"|\"),"),
 ("; n = ((n % F.length) + F.length) % F.length;\n", "; n = ((n % F.length) + F.length) % F.length; if (runa && eq && !eq[0]) eq[0] = 1; /* un arma con runa siempre deja ver el filo */\n"),
 ("estilo, modo, luz, mat || \"\", aura, n));", "estilo, modo, luz, mat || \"\", aura, n, runa ? runa.split(\"+\").map((r) => window.MD_ARTE_EQUIPO.RUNAS[r]).filter(Boolean) : null));"),
])
s = open("js/arte.js", encoding="utf-8").read(); s = s.replace("const R = runas && g.q", "const R = runas && runas.length && g.q"); open("js/arte.js", "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ("nivelVisible(prueba[k] || h[k])).join(\"\");", "nivelVisible(prueba[k] || h[k])).join(\"\") + runasVisibles(prueba.arma || h.arma);"),
 ("  const aspecto = (h, prueba = {}) =>", "  /* y, si el arma tiene runas, \"|IGNEO\" o \"|LEG_Mago+ESCAR\" */\n  const runasVisibles = (a) => { const r = [a.runa, a.runa2].filter((x) => x && x.cod !== \"NADA\").map((x) => x.cod); return r.length ? \"|\" + r.join(\"+\") : \"\"; };\n  const aspecto = (h, prueba = {}) =>"),
])

parche("js/escena.js", [
 ("    cx.drawImage(v, 0, 0, v.width, al, a, y - v.ey + v.height - al, v.width, al); cx.restore();\n", "    cx.drawImage(v, 0, 0, v.width, al, a, y - v.ey + v.height - al, v.width, al); cx.restore(); filo = v.filo;\n"),
 ("  function figura(o, quien, md, aura) {", '''  /* 0.22: runas del arma. filo = puntos de la hoja en la ultima figura dibujada, contados desde los pies */
  let filo = null;
  const runasDe = (o) => ((o && o.look && o.look.split("|")[2]) || "").split("+").map((r) => window.MD_ARTE_EQUIPO.RUNAS[r]).filter(Boolean);
  function brillaRuna(o) {
    const rs = runasDe(o); if (!rs.length || !filo || !filo.length) return;
    rs.forEach(([a, b, como], k) => {
      const [fx, fy] = filo[Math.floor(Math.random() * filo.length)], x = Math.round(o.x + o.dx) + fx, y = Math.round(o.y + o.dy) + fy, u = Math.random(), c = u < 0.6 ? a : b, p = (q) => parts.push({ x, y, vx: 0, vy: 0, v: 500, c, n: 1, ...q });
      if (como === "orbita") { const m = filo.reduce((q, f) => [q[0] + f[0], q[1] + f[1]], [0, 0]).map((q) => q / filo.length); for (const s of [0, 3.14]) { const q = t / 420 + s + k; px(o.x + o.dx + m[0] + Math.cos(q) * 13, o.y + o.dy + m[1] + Math.sin(q) * 7, "#14121c", 4, 4); px(o.x + o.dx + m[0] + Math.cos(q) * 13 + 1, o.y + o.dy + m[1] + Math.sin(q) * 7 + 1, s ? a : b, 2, 2); } if (Math.random() < 0.05) p({ vy: -10 }); return; }
      const r = Math.random();
      if (como === "llama" && r < 0.3) p({ vx: azar(-5, 5), vy: azar(-36, -16), v: azar(260, 520), n: u < 0.5 ? 2 : 1 });
      else if (como === "nieve" && r < 0.12) p({ vx: azar(-6, 3), vy: azar(8, 18), v: 1100, c: u < 0.4 ? a : b, n: 1 + (u < 0.3) });
      else if (como === "chispa" && r < 0.05) { let q = x, w = y; for (let i = 0; i < 5; i++) { parts.push({ x: q, y: w, vx: 0, vy: 0, v: 110, c: i % 2 ? a : b, n: 2 }); q += azar(-5, 6); w += azar(-5, 5); } }
      else if (como === "gota" && r < 0.07) p({ vy: 4, g: 170, v: 700, c: a, n: 2 });
      else if (como === "hilo" && r < 0.1) p({ vx: (o.x - x) * 1.5, vy: (o.y - 26 - y) * 1.5, v: 640, n: 2 });
      else if (como === "destello" && r < 0.05) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) parts.push({ x: x + i, y: y + j, vx: 0, vy: 0, v: 170, c: i || j ? a : "#ffffff", n: 1 });
      else if (como === "luz" && r < 0.12) p({ vx: azar(-3, 3), vy: azar(-16, -6), v: 900, n: 1 + (u < 0.3) });
      else if (como === "humo" && r < 0.12) p({ vx: azar(-8, 2), vy: azar(-16, -6), v: 750, c: u < 0.75 ? a : b, n: u < 0.5 ? 3 : 2 });
      else if (como === "esquirla" && r < 0.06) p({ vx: azar(-20, 20), vy: azar(-34, -10), g: 180, v: 480, n: 2 });
      else if (como === "estela" && r < 0.16) p({ vx: azar(-70, -35), v: 240, n: 2 });
      else if (como === "nota" && r < 0.02) ef("nota", x, y, 800, { c: a });
    });
  }
  /* al pegar, el golpe suelta el color de la runa; las que roban vida la traen de vuelta */
  function impactoRuna(h, e) {
    runasDe(h).forEach(([a, b, como]) => { const x = e.x - (GRANDE[e.spr] ? 18 : 6), y = e.y - (GRANDE[e.spr] ? 44 : 20); chispas(x, y, [a, b], 9, 60, como === "llama" ? 90 : 40); if (como === "hilo") for (let i = 0; i < 7; i++) parts.push({ x: x + azar(-6, 6), y: y + azar(-8, 8), vx: (h.x - x) * 1.7, vy: (h.y - 28 - y) * 1.7, v: 560, c: i % 2 ? a : b, n: 2 }); });
  }
  function figura(o, quien, md, aura) {'''),
 (" if (i === yo) orbe = p; if (!o.caido) malestar(o); }", " if (!o.caido && !quieto) brillaRuna(o); if (i === yo) orbe = p; if (!o.caido) malestar(o); }"),
 ("    const visto = {}; let fuerte = false;\n    golpes.forEach((g) => { const e = enemigos[g.i]; if (!e) return; const k = (visto[g.i] = (visto[g.i] || 0) + 1) - 1;", "    const visto = {}; let fuerte = false;\n    golpes.forEach((g) => { const e = enemigos[g.i]; if (!e) return; const k = (visto[g.i] = (visto[g.i] || 0) + 1) - 1; if (k === 0 && !quieto && (g.t === \"golpe\" || g.t === \"crit\") && heroes[g.h]) impactoRuna(heroes[g.h], e);"),
])
parche("js/ui.js", [
 ("? `<span class=\"cifra runa\" style=\"display:block\">${esc(M.textoRuna(r))}</span>`", "? `<span class=\"cifra runa\" style=\"display:block\">${MD_ARTE_EQUIPO.RUNAS[r.cod] ? `<i class=\"gema\" style=\"--g:${MD_ARTE_EQUIPO.RUNAS[r.cod][0]}\" aria-hidden=\"true\"></i>` : \"\"}${esc(M.textoRuna(r))}</span>`"),
])
s = open("css/estilos.css", encoding="utf-8").read()
s += "/* 0.22: color de la runa, el mismo del filo */\n.gema { display: inline-block; width: 8px; height: 8px; margin-right: 6px; background: var(--g); transform: rotate(45deg); box-shadow: 0 0 6px var(--g); }\n"
open("css/estilos.css", "w", encoding="utf-8").write(s)
