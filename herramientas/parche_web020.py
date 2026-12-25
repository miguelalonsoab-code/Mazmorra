"""0.20: Nell y el pasillo en pixel art, y los companeros IA esquivan el aliento tambien en el Abismo. Se aplica una vez sobre la 0.19
[los dibujos estan en js/arte_pasillo.js; arte.js los registra en FIG]."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

if "pd(s) === 5 && s.combate.cargando) a =" not in open("js/motor.js", encoding="utf-8").read():
    parche("js/motor.js", [("    if (s.piso === 5 && s.combate.cargando) a = \"esquivar\";", "    if (pd(s) === 5 && s.combate.cargando) a = \"esquivar\"; // 0.20: tambien los dragones del Abismo [pisos 10, 15...]")])

parche("js/motor.js", [("resolverEvento,", "crearEvento, resolverEvento,")]) # para las pruebas

parche("js/escena.js", [
 ("  let W = 195,", "  const ALTO_CORTO = 94; // pasillo sin decision: se recorta el techo\n  let cosas = [], pas = null, sube = 0; // lo que hay en el pasillo\n  let W = 195,"),
 ("Math.round(azar(-q, q) * 0.6)); if (!fondo) return;", "Math.round(azar(-q, q) * 0.6) - sube); if (!fondo) return;"),
 ("cx.fillStyle = \"rgba(9,10,18,.5)\"; cx.fillRect(-6, -6, W + 12, cv.height + 12); }", "cx.fillStyle = \"rgba(9,10,18,.5)\"; cx.fillRect(-6, -6, W + 12, ALTO + 12); }"),
 ("* 0.36})`; cx.fillRect(-6, -6, W + 12, cv.height + 12); }", "* 0.36})`; cx.fillRect(-6, -6, W + 12, ALTO + 12); }"),
 ("      suelo();\n", "      if (modo === \"pasillo\") penumbra(); suelo();\n"),
 ("...enemigos.map((o, i) => [\"e\", o, i])].sort(", "...enemigos.map((o, i) => [\"e\", o, i]), ...cosas.map((o, i) => [\"c\", o, i])].sort("),
 ("        o.flash -= dt; if (o.corte < 0.5) sombra(", "        if (k === \"c\") { if (o.dibuja) o.dibuja(o); else { o.flash -= dt; if (o.sombra) sombra(o.x + o.dx, o.y, o.sombra); figura({ ...o, dx: o.dx + (o.inquieto && !quieto && t % 2600 < 240 ? Math.round(Math.sin(t / 18)) : 0) }, o.fig, \"\"); } continue; }\n        o.flash -= dt; if (o.corte < 0.5) sombra("),
 ("if (k === \"h\") { if (o.caido) { cx.save(); cx.globalAlpha = 0.45; o.pose = \"herido\"; } const p = figura(o, o.clase, \"\"); if (o.caido) cx.restore();", "if (k === \"h\") { if (o.caido || o.velo) { cx.save(); cx.globalAlpha = o.velo || 0.45; if (o.caido) o.pose = \"herido\"; } const p = figura(o, o.clase, \"\"); if (o.caido || o.velo) cx.restore();"),
 ("if (fondo.niebla && modo === \"combate\") niebla();", "if (fondo.niebla && modo !== \"tienda\") niebla();"),
 ("if (fondo.ceniza && modo === \"combate\" && !quieto", "if (fondo.ceniza && modo !== \"tienda\" && !quieto"),
 ("h = md === \"tienda\" ? ALTO_TIENDA : ALTO, k =", "h = md === \"tienda\" ? ALTO_TIENDA : corto ? ALTO_CORTO : ALTO, k ="),
 ("abismo, zona = 1, jefe = false) {", "abismo, zona = 1, jefe = false, corto = false) {\n    sube = corto && md === \"pasillo\" ? ALTO - ALTO_CORTO : 0; if (md !== \"pasillo\") { cosas = []; pas = null; }"),
 ("FONDO[zona](w, h, abismo, jefe); fondo.k = k; }", "FONDO[zona](w, ALTO, abismo, jefe); fondo.k = k; }"),
 # el Mimico no llega caminando: ya estaba ahi
 ("enemigos.forEach((e, i) => { if (e.spr === \"D\") { despierta(n, e); return; }", "enemigos.forEach((e, i) => { if (e.spr === \"D\") { despierta(n, e); return; } if (e.spr === \"M\") { muerde(n, e); return; }"),
 ("  async function despierta(n, e) {", r'''  async function muerde(n, e) {
    e.fig = "COFRE"; for (let k = 0; k < 6; k++) { e.dx = k % 2 ? 1 : -1; if (!(await espera(n, k < 3 ? 90 : 55))) return; } e.dx = 0; e.pose = "entreabre"; if (!(await espera(n, 260))) return;
    e.fig = "M"; e.pose = "golpe"; tiembla = 9; chispas(e.x - 6, e.y - 26, ["#775540", "#dfe2da", "#ffd76a"], 26, 110, 200); ef("onda", e.x - 4, e.y - 24, 420, { c: ["#ff5a4a", "#ffd76a"], r: 34, p: 0.9 }); await mover(n, 260, (q) => { e.dx = -16 * Math.sin(q * 3.14); e.dy = -10 * Math.sin(q * 3.14); }); e.dx = e.dy = 0; e.pose = "quieto";
  }
  /* ---------- el pasillo entre hordas: Nell, altar, fuente, cofre, runa y descanso ---------- */
  const RUNAS_P = { DOBLE: ["#ff6a3a", "#ffd0a0", "#8a2414", "255,110,60"], REGEN: ["#6fdc6a", "#e0ffd0", "#1f6a34", "110,230,110"], INVIS: ["#b07bf0", "#f0e0ff", "#4a1f7a", "170,120,255"], ORO: ["#ffc83a", "#fff3c0", "#8a5a14", "255,200,80"] };
  const luzDe = () => (!pas ? null : pas.tipo === "nell" ? [cosas[0].x - 16, 66, "255,190,90", 1] : pas.tipo === "altar" ? [cosas[0].x, 62, "255,60,60", 0.8 + Math.sin(t / 300) * 0.25] : pas.tipo === "fuente" ? [cosas[0].x, 70, { FTB: "255,215,110", FTC: "95,224,232", FTP: "150,170,60" }[cosas[0].fig] || "90,170,230", 0.8] : pas.tipo === "runa" ? [pas.rx, 74, RUNAS_P[pas.cod][3], pas.gastada ? 0.25 : 1] : pas.tipo === "descanso" ? [pas.fx, 84, "255,150,60", 0.9 + Math.sin(t / 130) * 0.12] : pas.abierto ? [cosas[0].x, 74, pas.luz, 1] : [cosas[0] ? cosas[0].x : W / 2, 74, "200,190,160", 0.35]);
  /* oscurece el fondo y deja un circulo de luz donde pasa algo */
  function penumbra() {
    cx.fillStyle = "rgba(8,8,16,.42)"; cx.fillRect(-6, -6, W + 12, ALTO + 12); const l = luzDe(); if (!l) return;
    cx.globalCompositeOperation = "lighter"; for (const [r, a] of [[62, 0.05], [48, 0.06], [34, 0.07], [20, 0.08]]) { cx.fillStyle = `rgba(${l[2]},${a * l[3]})`; for (let j = -r; j < r; j += 4) { const w = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; cx.fillRect(Math.round(l[0]) - w, Math.round(l[1]) + j, w * 2, 4); } } cx.globalCompositeOperation = "source-over";
  }
  const GLIFO = { DOBLE: ["1...1", "11.11", ".111.", ".111.", "11.11", "1...1", "1...1"], REGEN: ["..1..", "..1..", "11111", "11111", "..1..", "..1..", "....."], INVIS: [".....", ".111.", "1...1", "1.1.1", "1...1", ".111.", "....."], ORO: [".111.", "1.1.1", "111..", ".111.", "..111", "1.1.1", ".111."] };
  /* runa enana: circulo tallado en el suelo y una tablilla que flota encima */
  function runaSuelo(o) {
    const c = RUNAS_P[pas.cod], g = pas.gastada, q = quieto ? 0.5 : 0.5 + Math.sin(t / 380) * 0.5; for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283; px(o.x + Math.cos(a) * 25, o.y + 3 + Math.sin(a) * 7, g ? "#3a3844" : i % 4 ? c[2] : c[0], 2); if (i % 2) px(o.x + Math.cos(a) * 17, o.y + 3 + Math.sin(a) * 4.6, g ? "#34323e" : c[2], 2); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + (quieto || g ? 0 : t / 1400); px(o.x + Math.cos(a) * 21, o.y + 2 + Math.sin(a) * 5.8, g ? "#4a4854" : c[1], 2, 2); } if (g) { if (pas.aura && pas.cod !== "ORO" && !quieto && Math.random() < 0.2) parts.push({ x: o.x + azar(-16, 16), y: o.y - azar(0, 46), vx: 0, vy: azar(-26, -10), v: 700, c: c[Math.random() < 0.6 ? 0 : 1], n: 1 + (Math.random() < 0.3) }); return; }
    const y = Math.round(o.y - 78 - q * 4), x = Math.round(o.x); [[-7, 18], [-9, 14], [-9, 10]].forEach(([a], i) => px(x + a + i, y - 11 + i, "#14121c", 15 + (2 - i) * -1 + 3, 22 - i * 2)); px(x - 6, y - 10, "#3d4250", 13, 20); px(x - 7, y - 7, "#3d4250", 15, 14); px(x - 6, y - 10, "#666d7d", 13, 1); px(x - 7, y - 7, "#575e6e", 1, 14); GLIFO[pas.cod].forEach((f, j) => [...f].forEach((k, i) => { if (k === "1") { px(x - 5 + i * 2, y - 7 + j * 2, c[0], 2, 2); if (q > 0.6) px(x - 5 + i * 2, y - 7 + j * 2, c[1]); } }));
    if (!quieto && Math.random() < 0.25) parts.push({ x: o.x + azar(-22, 22), y: o.y + azar(-2, 6), vx: 0, vy: azar(-34, -14), v: azar(500, 1000), c: c[Math.random() < 0.5 ? 0 : 1], n: 1 });
  }
  function fogata(o) {
    const x = Math.round(o.x), y = o.y, f = quieto ? 0 : Math.floor(t / 100) % 3; for (const a of [-12, -7, -1, 5, 10]) { px(x + a - 1, y - 1, "#14121c", 6, 5); px(x + a, y, a % 2 ? "#5d5a62" : "#4a4751", 4, 3); px(x + a, y, "#77737c", 3); }
    px(x - 9, y - 4, "#14121c", 19, 4); px(x - 8, y - 4, "#543a30", 17, 2); px(x - 5, y - 6, "#775540", 11, 2); px(x - 8, y - 4, "#9a7453", 2, 2);
    for (const [a, b, w, h, c] of [[-7, -13, 14, 9, "#c8361f"], [-5, -19 - f, 5, 8, "#c8361f"], [1, -22 + f * 2, 5, 11, "#c8361f"], [-5, -12, 11, 8, "#f0702a"], [-1, -19 + f, 4, 9, "#f0702a"], [-3, -10, 7, 6, "#ffd76a"], [-1, -14 + f, 3, 6, "#ffd76a"], [-1, -8, 3, 4, "#fff3c0"]]) px(x + a, y + b, c, w, h);
    if (!quieto && Math.random() < 0.14) parts.push({ x: x + azar(-5, 5), y: y - 16, vx: azar(-8, 8), vy: azar(-40, -18), v: 900, c: Math.random() < 0.6 ? "#ff9a4a" : "#6b6570" });
  }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join();
  const vidaDe = (s) => ({ vida: s.vida, en: s.energia, poc: s.pociones, eli: s.elixires, ant: s.antidotos });
  /* un objeto vuela en arco de un punto a otro */
  async function lanza(n, que, [x0, y0], [x1, y1], ms, h = 22, c) { const p = { k: "vuela", x: x0, y: y0, t: 0, dur: 1e9, que, c }; efs.push(p); await mover(n, ms, (q) => { p.x = x0 + (x1 - x0) * q; p.y = y0 + (y1 - y0) * q - Math.sin(q * 3.14) * h; }); p.dur = 0; return true; }
  const sube_ = (h, cols, k = 18) => { for (let i = 0; i < k; i++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 40), vx: azar(-4, 4), vy: azar(-52, -18), v: azar(400, 1000), c: cols[i % cols.length], n: 1 + (i % 2) }); };
  const camina = (n, o, desde, ms) => { o.dx = desde; return mover(n, ms, (q) => { o.dx = desde * (1 - q); o.dy = -Math.abs(Math.sin(q * ms / 90)) * 2; }).then(() => { o.dx = o.dy = 0; }); };
  /* op.tipo: altar, fuente, nell, cofre, runa, descanso o abierto [cofre ya abierto] */
  function pasillo(nodo, s, M, op) {
    const corto = op.tipo === "descanso" || op.tipo === "abierto", ev = s.evento || {}; preparar(nodo, "pasillo", op.graficos, s.piso > 5, ((s.piso - 1) % 5) + 1, false, corto); clave = ""; animando = false; ultimo = null; estado = {}; enemigos = []; espectros = []; trampas = []; runa = null; almas = 0; objetivo = -1; elegir = null; yo = 0;
    const k = [op.tipo, s.piso, s.horda, s.activo || 0, op.tipo === "abierto" ? op.origen : ""].join(), cx0 = Math.round(W * 0.68), va = vidaDe(s);
    if (pas && pas.k === k) { const antes = pas.va, hecho = pas.hecho, st = pas.stock; pas.va = va; pas.hecho = !!ev.hecho; pas.stock = ev.stock; cambio(op.tipo, ev, antes, va, hecho, st); return; }
    ficha++; const n = ficha; parts = []; nums = []; efs = []; tinte = 0; pas = { k, tipo: op.tipo, va, hecho: !!ev.hecho, stock: ev.stock, fx: cx0, rx: Math.round(W * 0.5), cod: ev.runa || "ORO", luz: op.luz || "255,215,106" };
    heroes = (op.tipo === "descanso" ? M.grupo(s) : [s]).map((h) => actor({ clase: h.clase, caido: h.caido })); colocar(); heroes.forEach((h) => { h.y = Math.min(h.y, SUELO + 6); }); if (heroes.length === 1) heroes[0].x = Math.round(W * (op.tipo === "runa" ? 0.5 : op.tipo === "nell" ? 0.26 : 0.3));
    const cosa = (fig, x, extra) => actor({ fig, x, y: SUELO + 4, sombra: 0, ...extra });
    cosas = { altar: () => [cosa("ALTAR", cx0)], fuente: () => [cosa(ev.hecho ? agua(ev) : "FTE", cx0)], nell: () => [cosa("NELL" + Math.min(3, ev.stock), cx0 + 2, { sombra: 22 })], cofre: () => [cosa("COFRE", cx0, { sombra: 18, inquieto: true })], abierto: () => [cosa("COFRE", cx0, { sombra: 18 })], runa: () => [{ x: pas.rx, y: SUELO - 12, dibuja: () => runaSuelo({ x: pas.rx, y: SUELO + 4 }) }], descanso: () => [{ x: cx0, y: SUELO + 6, dibuja: () => fogata({ x: cx0, y: SUELO + 6 }) }] }[op.tipo]();
    if (quieto) { if (op.tipo === "abierto") { cosas[0].pose = "abierto"; pas.abierto = true; } if (op.tipo === "runa") pas.gastada = true; return; }
    llegada(n, op, ev);
  }
  const agua = (ev) => (ev.malo ? "FTP" : /arcana/i.test(ev.resultado || "") ? "FTC" : "FTB");
  async function llegada(n, op, ev) {
    const h = heroes[0], c = cosas[0]; if (op.tipo === "abierto") {
      if (!(await espera(n, 200))) return; for (let k = 0; k < 4; k++) { c.dx = k % 2 ? 1 : -1; await espera(n, 60); } c.dx = 0; c.pose = "entreabre"; await espera(n, 200); c.pose = "abierto"; pas.abierto = true; tiembla = 4; const col = `rgb(${pas.luz})`;
      ef("onda", c.x - 6, c.y - 24, 520, { c: [col, "#ffffff"], r: 40, p: 0.7 }); chispas(c.x - 6, c.y - 26, [col, "#ffd76a", "#ffffff"], 34, 100, 120); for (let i = 0; i < 6; i++) sube_({ x: c.x - 6, y: c.y - 18 }, [col, "#ffffff"], 5), await espera(n, 110); return;
    }
    await Promise.all(heroes.map((x, i) => camina(n, x, -70 - i * 6, 620 + i * 60)));
    if (op.tipo === "nell") { c.pose = "saluda"; for (let i = 0; i < 3; i++) { if (!(await espera(n, 330))) return; } c.pose = "habla"; await espera(n, 700); c.pose = ev.stock > 0 ? "quieto" : "triste"; }
    if (op.tipo === "runa") {
      const q = RUNAS_P[pas.cod]; if (!(await espera(n, 520))) return; h.pose = "invoca"; tiembla = 5; for (const tr of [0, 130, 260]) ef("onda", h.x, h.y - 4, 620, { c: [q[0], q[1]], r: 40, p: 0.28, tras: tr }); sube_(h, q.slice(0, 2), 40); destello(n, q[3], 0.9, 600); if (!(await espera(n, 420))) return; pas.gastada = true;
      if (pas.cod === "ORO") for (let i = 0; i < 8; i++) lanza(n, "moneda", [h.x + azar(-26, 26), h.y - azar(48, 70)], [h.x, h.y - 22], 320 + i * 60, 14);
      await espera(n, 520); h.pose = "quieto"; pas.aura = q; if (pas.cod === "INVIS") h.velo = 0.42;
    }
  }
  /* algo cambio desde el ultimo dibujo: aceptaste el evento, compraste o bebiste */
  async function cambio(tipo, ev, a, b, hecho, st) {
    if (quieto) { if (tipo === "fuente" && ev.hecho) cosas[0].fig = agua(ev); if (tipo === "nell") cosas[0].fig = "NELL" + Math.min(3, ev.stock); return; }
    const h = heroes[0], c = cosas[0], dv = b.vida - a.vida;
    if (tipo === "altar" && ev.hecho && !hecho) {
      ficha++; const n = ficha; h.dx = h.dy = 0; if (ev.malo) { h.pose = "herido"; await camina(n, h, 6, 260); h.pose = "quieto"; return; }
      c.pose = "bebe"; h.pose = "herido"; h.flash = 90; cartel(h, -dv, "#ff9a8a", 58); tiembla = 4; for (let i = 0; i < 9; i++) lanza(n, "sangre", [h.x + azar(-6, 8), h.y - azar(20, 40)], [c.x + azar(-12, 12), c.y - 34], 300 + i * 70, 26); if (!(await espera(n, 900))) return;
      tiembla = 8; ef("onda", c.x, c.y - 44, 520, { c: ["#ff4a4a", "#ffd0c0"], r: 40, p: 0.8 }); destello(n, "255,40,40", 0.8, 600); await espera(n, 260);
      const q = /Ataque/.test(ev.resultado) ? ["#ff8a3a", "#ffe0a0"] : /Defensa/.test(ev.resultado) ? ["#7fb8ff", "#ffffff"] : ["#7fe07a", "#e8ffd8"], m = (ev.resultado.match(/Recibes (\+\d+)/) || [])[1]; h.pose = "invoca"; ef("pilar", h.x, h.y, 620, { c: rgb(q[0]) }); sube_(h, q, 30); if (m) cartel(h, m, q[0], 60, 0, 3); await espera(n, 700); h.pose = "quieto"; c.pose = "quieto"; return;
    }
    if (tipo === "fuente" && ev.hecho && !hecho) {
      ficha++; const n = ficha; h.dy = 0; const l = c.x - h.x - 40; await mover(n, 340, (q) => { h.dx = l * q; h.dy = -Math.abs(Math.sin(q * 6.3)) * 2; }); h.pose = "invoca"; for (let i = 0; i < 4; i++) await lanza(n, "gota", [c.x - 6, c.y - 18], [h.x + l + 4, h.y - 36], 120, 6); c.fig = agua(ev); tiembla = ev.malo ? 6 : 2;
      const q = ev.malo ? ["#9ab040", "#4a5a1a", "#d8e070"] : c.fig === "FTC" ? ["#5fe0e8", "#ffffff", "#2a8fb8"] : ["#ffd76a", "#ffffff", "#9be08a"]; if (ev.malo) { h.pose = "herido"; h.flash = 120; } else { ef("pilar", h.x + l, h.y, 620, { c: rgb(q[0]) }); ef("onda", h.x + l, h.y - 26, 520, { c: q, r: 30, p: 1 }); }
      sube_({ x: h.x + l, y: h.y }, q, 34); if (dv) cartel(h, dv > 0 ? "+" + dv : -dv, dv > 0 ? "#9be08a" : "#ff9a8a", 58, 0, 3); if (!(await espera(n, 760))) return; h.pose = "quieto"; await mover(n, 320, (q) => { h.dx = l * (1 - q); }); h.dx = 0; return;
    }
    if (tipo === "nell" && ev.stock < st) {
      ficha++; const n = ficha; h.dx = h.dy = c.dx = 0; efs = efs.filter((e) => e.k !== "vuela"); const q = b.poc > a.poc ? ["P", "#d8404a"] : b.eli > a.eli ? ["E", "#58b8e8"] : ["A", "#6fbf5a"]; h.pose = "invoca"; for (let i = 0; i < 3; i++) lanza(n, "moneda", [h.x + 8, h.y - 28], [c.x - 22, c.y - 26], 260 + i * 80, 18); if (!(await espera(n, 440))) return;
      c.fig = "NELL" + Math.min(3, ev.stock); c.pose = "da" + q[0]; h.pose = "quieto"; if (!(await espera(n, 260))) return; c.pose = "habla"; await lanza(n, "frasco", [c.x - 28, c.y - 32], [h.x + 6, h.y - 28], 380, 30, [q[1], "#ffffff"]); chispas(h.x + 6, h.y - 28, [q[1], "#ffffff"], 12, 50, 60); if (!(await espera(n, 700))) return; c.pose = ev.stock > 0 ? "quieto" : "triste"; return;
    }
    if (tipo === "descanso" && dv > 0) { const g = heroes[Math.min(heroes.length - 1, pas.yo || 0)]; sube_(g, ["#d8404a", "#9be08a", "#ffffff"], 22); cartel(g, "+" + dv, "#9be08a", 58, 0, 3); }
  }
  /* tocar a Nell: te devuelve el saludo */
  async function saludo() { if (!pas || pas.tipo !== "nell" || quieto) return; const n = ficha, c = cosas[0]; if (c.pose !== "quieto" && c.pose !== "triste") return; const p = c.pose; c.pose = "saluda"; await espera(n, 900); c.pose = p; }
  async function despierta(n, e) {'''),
 ("    moneda(x, y) {", '''    sangre(x, y) { px(x - 2, y - 2, "#5a0f18", 5, 5); px(x - 1, y - 1, "#d8303c", 3, 3); px(x - 1, y - 1, "#ff8a8a"); },
    gota(x, y) { px(x - 1, y - 2, "#8fdcf8", 3, 4); px(x, y - 1, "#ffffff"); },
    moneda(x, y) {'''),
 ("  return { retratos, puede, montar, animar, tienda,", "  return { retratos, puede, montar, animar, tienda, pasillo,"),
])
s = open("js/escena.js", encoding="utf-8").read()
a = '  cv.addEventListener("click", (ev) => {'; assert s.count(a) == 1
s = s.replace(a, a + '\n    if (modo === "pasillo") { saludo(); return; }'); open("js/escena.js", "w", encoding="utf-8").write(s)

parche("js/app.js", [
 ("    if (hueco.dataset.escena === \"tienda\") MD_ESCENA.tienda(hueco, UI.graficos());\n", '''    if (hueco.dataset.escena === "tienda") MD_ESCENA.tienda(hueco, UI.graficos());
    else if (hueco.dataset.escena === "pasillo") MD_ESCENA.pasillo(hueco, s, M, { graficos: UI.graficos(), tipo: hueco.dataset.tipo, luz: hueco.dataset.luz, origen: hueco.dataset.origen });
'''),
])
parche("js/ui.js", [
 ("Versión web 0.19", "Versión web 0.20"), ("Los 5 pisos, el puesto de Tobías y las 10 clases ya están en pixel art.", "Los 5 pisos, el pasillo, el puesto de Tobías y las 10 clases ya están en pixel art."),
 ("  function entreHordas(s, historial,", '''  /* 0.20: el pasillo en pixel art; en modo texto no aparece */
  const VISTA_PASILLO = { altar: "Un altar de obsidiana con un corazón que late", fuente: "Una cara enana tallada en la roca de la que brota agua", nell: "Nell, con trenzas, gafas en la frente y una mochila enorme", cofre: "Un cofre cerrado en medio del pasillo", runa: "Tu héroe sobre un círculo de runas encendido", descanso: "Tu grupo descansa junto a una fogata", abierto: "Un cofre que se abre" };
  const escenaPasillo = (tipo, extra = "") => (graficos() === "texto" ? "" : `<div class="escena" data-escena="pasillo" data-tipo="${tipo}"${extra} role="img" aria-label="${VISTA_PASILLO[tipo]}"></div>`);
  const LUZ_RAREZA = { "Raro": "110,170,255", "Epico": "190,120,255", "Legendario": "255,170,60" };

  function entreHordas(s, historial,'''),
 ("    return `<section class=\"relato\">\n      <h2>${guardian ? \"La Escama del Guardián\"", "    return `<section class=\"relato\">\n      ${escenaPasillo(\"descanso\")}\n      <h2>${guardian ? \"La Escama del Guardián\""),
 ("    return `<section class=\"relato\">\n      <p class=\"tenue\">Evento del pasillo</p>", "    return `<section class=\"relato\">\n      ${escenaPasillo(ev.tipo)}\n      <p class=\"tenue\">Evento del pasillo</p>"),
 ("${ev.tipo === \"cofre\" && !ev.hecho ? pre(", "${ev.tipo === \"cofre\" && !ev.hecho && graficos() === \"texto\" ? pre("),
 ("    return `<section class=\"relato\">\n      <h2>${cf.origen === \"mimic\"", "    return `<section class=\"relato\">\n      ${escenaPasillo(\"abierto\", ` data-origen=\"${cf.origen || \"piso\"}\" data-luz=\"${cf.cola.map((x) => LUZ_RAREZA[x.rz && x.rz.nombre]).filter(Boolean).sort().pop() || \"255,215,106\"}\"`)}\n      <h2>${cf.origen === \"mimic\""),
])
s = open("css/estilos.css", encoding="utf-8").read()
s = s.replace(".escena[data-escena=tienda] { min-height: 184px; }", ".escena[data-escena=tienda] { min-height: 184px; }\n.escena[data-escena=pasillo] { min-height: 252px; }\n.escena[data-tipo=descanso], .escena[data-tipo=abierto] { min-height: 188px; }\n.escena[data-escena=pasillo] .lienzo { cursor: default; }\n.escena[data-tipo=nell] .lienzo { cursor: pointer; }")
open("css/estilos.css", "w", encoding="utf-8").write(s)
parche("index.html", [("  <script src=\"js/arte.js\"></script>\n", "  <script src=\"js/arte_pasillo.js\"></script>\n  <script src=\"js/arte.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.19", "mazmorra-web-0.20"), ("  \"js/arte.js\",\n", "  \"js/arte_pasillo.js\",\n  \"js/arte.js\",\n")])

# retoques finales
parche("js/escena.js", [["=> NUM[d].forEach(", "=> (NUM[d] || []).forEach("]])
parche("js/ui.js", [["      <p class=\"tenue\">Evento del pasillo</p>", "      ${graficos() === \"texto\" ? '<p class=\"tenue\">Evento del pasillo</p>' : \"\"}"], ["    Chaman: \"Chamán\", Ladron: \"Ladrón\",", "    tio: \"tío\", mama: \"mamá\", acercaria: \"acercaría\", rapido: \"rápido\", estan: \"están\", Bebela: \"Bébela\", Tomalo: \"Tómalo\", persiguelos: \"persíguelos\", Aprovechalos: \"Aprovéchalos\",\n    Chaman: \"Chamán\", Ladron: \"Ladrón\","]])
