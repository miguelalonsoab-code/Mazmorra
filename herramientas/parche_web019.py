"""0.19: El Nido de Ashkar [piso 5] en pixel art. Se aplica una vez sobre la 0.18
[el dragon esta dibujado en js/arte_ashkar.js; arte.js lo registra en FIG]. Las reglas no cambian: el motor solo avisa."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ("        c.furiaDragon = 1;\n", "        c.furiaDragon = 1;\n        fxHorda(s, \"furia\", d, -1);\n"),
 ("      c.cargando = 0;\n      cadaHeroe(s, () => golpearJugador(s, d.atk * 2", "      c.cargando = 0;\n      fxHorda(s, \"aliento\", d, -1);\n      cadaHeroe(s, () => golpearJugador(s, d.atk * 2"),
 ("        c.cargando = 1;\n", "        c.cargando = 1;\n        fxHorda(s, \"inhala\", d, -1);\n"),
 ("          if (c.senuelo) romperSenuelo(s, atk, log);\n          else blancosHorda(s, false).forEach((b) => conHeroe(s, b, () => golpearJugador(s, Math.max(2, atk - s.defensa)", "          if (c.senuelo) { fxHorda(s, \"ataca\", d, \"sen\"); romperSenuelo(s, atk, log); }\n          else blancosHorda(s, false).forEach((b) => conHeroe(s, b, () => fxHorda(s, \"ataca\", d, b) || golpearJugador(s, Math.max(2, atk - s.defensa)"),
 ("if (pd(s) === 5 && c.cargando) { c.cargando = 0; log", "if (pd(s) === 5 && c.cargando) { c.cargando = 0; fxHorda(s, \"esquivado\", vivos(s)[0], activoDe(s)); log"),
])

parche("js/escena.js", [
 ("  const ZONAS = [1, 2, 3, 4];", "  const ZONAS = [1, 2, 3, 4, 5];"),
 ("  const GRANDE = { RO:", "  const GRANDE = { D: { x: 52, y: 11, frente: 62, toque: 62, mira: [-22, -107], esp: 0.4, grito: [\"#ff8a2e\", \"#ffe9a0\"] }, RO:"),
 ("NO: 78, W: 90 };", "NO: 78, W: 90, D: 96 };"),
 ("=== 4 ? \"NO\" : e.spr,", "=== 4 ? \"NO\" : e.spr === \"D\" ? (s.piso > 5 ? \"DA\" : \"D\") + (c.furiaDragon ? \"F\" : \"\") : e.spr,"),
 ("grito: c.gritoTurnos > 0 } : {},", "grito: c.gritoTurnos > 0, inh: c.cargando > 0 } : {},"),
 # mientras tiene el fuego en la garganta, su reposo es la inhalacion
 ("  const actor = (o) =>", "  const reposo = (e, es) => (e.spr === \"D\" && (es || estado).inh ? \"inhala\" : e.apunta ? \"carga\" : \"quieto\");\n  const actor = (o) =>"),
 ("{ pose: e.apunta ? \"carga\" : \"quieto\", dx: 0, dy: 0, ver: e.hp > 0, corte: 0 }", "{ pose: reposo(e, f.estado), dx: 0, dy: 0, ver: e.hp > 0, corte: 0 }"),
 ("if (e.pose === \"herido\") e.pose = e.apunta ? \"carga\" : \"quieto\"; });", "if (e.pose === \"herido\") e.pose = reposo(e); });"),
 ("enemigos.forEach((e) => { e.dx = e.dy = 0; e.pose = \"quieto\"; if (e.hp <= 0) e.ver = false; });", "enemigos.forEach((e) => { e.dx = e.dy = 0; e.pose = reposo(e); if (e.hp <= 0) e.ver = false; });"),
 # golpes y muerte de las figuras grandes
 ("chispas(e.x + e.dx - 6, e.y - 20, cols,", "chispas(e.x + e.dx - (GRANDE[e.spr] ? 18 : 6), e.y - (GRANDE[e.spr] ? 44 : 20), cols,"),
 ("caen.forEach((e) => { polvo(e); });", "for (const e of caen) { if (e.spr === \"D\") await caeDragon(n, e); else polvo(e); }"),
 ("    if (caen.length && heroes.some((h) => h.clase === \"Nigromante\")) caen.forEach(", "    if (caen.length && heroes.some((h) => h.clase === \"Nigromante\")) caen.filter((e) => e.spr !== \"D\").forEach("),
 ("A.sprite(e.spr, \"herido\", 0, estilo), d = v", "A.sprite(e.fig || e.spr, e.spr === \"D\" ? \"cae\" : \"herido\", 0, estilo), paso = GRANDE[e.spr] ? 3 : 2, d = v"),
 ("for (let j = 0; j < v.height; j += 2) for (let i = 0; i < v.width; i += 2) {", "for (let j = 0; j < v.height; j += paso) for (let i = 0; i < v.width; i += paso) {"),
 ("`rgb(${d[n]},${d[n + 1]},${d[n + 2]})`, n: 2 }); }", "`rgb(${d[n]},${d[n + 1]},${d[n + 2]})`, n: paso }); }"),
 ("  function polvo(e) {", '''  /* donde queda la boca del dragon en la pose que tiene ahora */
  function bocaDe(e) { const v = A.sprite(e.fig || e.spr, e.pose, 0, estilo); return [e.x + e.dx - v.ex + v.orbe[0], e.y + e.dy - v.ey + v.orbe[1]]; }
  const fuegoDe = (e) => (/^DA/.test(e.fig || "") ? ["#5a2fa0", "#a98aff", "#efe4ff", "150,110,255"] : ["#c8361f", "#ff8a2e", "#fff0a8", "255,130,40"]);
  /* el que guarda cae: tres sacudidas, el fuego se le escapa y la grieta se lo lleva */
  async function caeDragon(n, e) {
    const c = fuegoDe(e); for (let k = 0; k < 3; k++) { e.pose = k % 2 ? "herido" : "ruge"; e.flash = 90; tiembla = 9; chispas(e.x + azar(-40, 30), e.y - azar(20, 70), c, 26, 110, 90); if (!(await espera(n, 210))) return; }
    e.pose = "cae"; tiembla = 12; ef("onda", e.x - 10, SUELO + 8, 600, { c: [c[1], "#ffffff"], r: 90, p: 0.2 }); if (!(await espera(n, 520))) return; for (let i = 0; i < 26; i++) parts.push({ x: e.x + azar(-60, 40), y: e.y - azar(0, 40), vx: azar(-6, 6), vy: azar(-70, -20), v: azar(500, 1300), c: "#b08aff", n: 2 }); destello(n, "255,240,210", 0.9, 520); polvo(e); tiembla = 6; await espera(n, 700);
  }
  function polvo(e) {'''),
 # ambiente del dragon
 ("    if (e.atr) { for (const k of [-1, 1])", '''    if (e.spr === "D" && !quieto && e.pose !== "duerme") {
      const [bx, by] = bocaDe(e), f = fuegoDe(e);
      if (e.pose === "inhala") { for (let k = 0; k < 2; k++) { const a = azar(1.9, 4.4), r = azar(26, 54); parts.push({ x: bx + Math.cos(a) * r, y: by + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, v: 400, c: f[Math.floor(azar(0, 3))], n: 2 }); } const p = Math.floor(t / 200) % 2; const ax = bx - 20, ay = Math.max(3, by - 34); px(ax, ay, "#14121c", 6, 14); px(ax + 1, ay + 1, p ? "#ff5a4a" : "#ffd76a", 4, 7); px(ax + 1, ay + 10, p ? "#ff5a4a" : "#ffd76a", 4, 3); }
      else if (Math.random() < 0.08) parts.push({ x: bx - 6 + azar(-2, 2), y: by - 8, vx: azar(-12, -2), vy: azar(-20, -8), v: 900, c: Math.random() < 0.4 ? f[1] : "#6b6570", n: 2 });
    }
    if (e.atr) { for (const k of [-1, 1])'''),
 ("    fondo.luces.forEach((l) => llama(...l));\n", "    fondo.luces.forEach((l) => llama(...l));\n    if (fondo.grieta) { cx.globalCompositeOperation = \"lighter\"; const q = quieto ? 0.5 : 0.5 + Math.sin(t / 520) * 0.5; fondo.grieta.forEach(([a, b, l], i) => { cx.fillStyle = `rgba(${fondo.tonoGrieta},${0.05 + q * 0.05})`; cx.fillRect(a - 7, b - 6, l + 14, 14); cx.fillStyle = `rgba(${fondo.tonoGrieta},${0.12 + q * 0.12})`; cx.fillRect(a - 2, b - 2, l + 4, 5); if (!quieto && Math.random() < 0.006) parts.push({ x: a + azar(0, l), y: b, vx: azar(-3, 3), vy: azar(-34, -14), v: 1300, c: \"#b08aff\", n: 1 }); }); cx.globalCompositeOperation = \"source-over\"; }\n"),
 # su entrada: duerme sobre la grieta y tu lo despiertas
 ("  function entrar() { if (quieto) return; const n = ficha; enemigos.forEach((e, i) => {", '''  async function despierta(n, e) {
    e.pose = "duerme"; for (let k = 0; k < 2; k++) { const [a, b] = bocaDe(e); for (let i = 0; i < 6; i++) parts.push({ x: a - 6, y: b - 8, vx: azar(-22, -6), vy: azar(-14, -4), v: azar(500, 1000), c: "#8a8088", n: 2 }); if (!(await espera(n, 420))) return; }
    e.pose = "ruge"; const [a, b] = bocaDe(e); grito({ x: a - 8, y: b + 40 }, GRANDE.D.grito); tiembla = 12; chispas(a, b, fuegoDe(e), 26, 100, 60); destello(n, fuegoDe(e)[3], 0.7, 700); if (!(await espera(n, 760))) return; e.pose = reposo(e);
  }
  function entrar() { if (quieto) return; const n = ficha; enemigos.forEach((e, i) => { if (e.spr === "D") { despierta(n, e); return; }'''),
 # ataques
 ("      if (e.spr === \"W\") { /* se alza", '''      if (e.spr === "D") { /* zarpazo: levanta la garra y barre */
        e.pose = "carga"; await mover(n, 260, (q) => { e.dx = 8 * q; }); const l = -Math.max(6, Math.min(e.x - tx - 74, 44)); await mover(n, 90, (q) => { e.dx = 8 + (l - 8) * q; }); e.pose = "golpe"; tiembla = 8; for (const [r, tr] of [[30, 0], [23, 40], [16, 80]]) ef("tajo", tx + 8, ty - 28, 280, { a0: -2.3, a1: 1.1, c: "#ffd0a0", r, tras: tr });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 230); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "W") { /* se alza'''),
 ("      if (v.t === \"envenena\") {", '''      if (v.t === "furia") { e.pose = "ruge"; e.fig = (e.fig || "D").replace(/F$/, "") + "F"; const [a, b] = bocaDe(e); tiembla = 14; for (const tr of [0, 160, 320]) ef("onda", a - 6, b, 520, { c: ["#ff3a24", "#ffd76a"], r: 60, p: 0.8, tras: tr }); chispas(e.x, e.y - 50, ["#ff5a24", "#ffd76a", "#ff3a24"], 40, 130, 60); destello(n, "255,50,30", 1, 800); await espera(n, 820); e.pose = "quieto"; return; }
      if (v.t === "inhala") { e.pose = "inhala"; estado.inh = true; tiembla = 3; ef("onda", bocaDe(e)[0], bocaDe(e)[1], 620, { c: [fuegoDe(e)[1], fuegoDe(e)[2]], r: 26, p: 1 }); await espera(n, 620); return; }
      if (v.t === "aliento" || v.t === "esquivado") { /* el chorro barre al grupo; si lo esquivaste, pasa por debajo */
        const c = fuegoDe(e), salta = v.t === "esquivado" ? heroes[v.a] : null, fx0 = heroes.length ? heroes.reduce((q, h) => q + h.x, 0) / heroes.length : 36; estado.inh = false; e.pose = "inhala"; await espera(n, 130); e.pose = "aliento"; const [a, b] = bocaDe(e), chorro = { k: "aliento", x: a, y: b, x1: fx0 - 8, y1: SUELO - (salta ? 4 : 16), t: 0, dur: 900, c }; efs.push(chorro); tiembla = 10; colorTinte = c[3]; tinte = 0.8;
        if (salta) mover(n, 620, (q) => { salta.dy = -46 * Math.sin(q * 3.14); salta.dx = -6 * Math.sin(q * 3.14); }).then(() => { salta.dy = salta.dx = 0; });
        await espera(n, 230); if (!salta) heroes.forEach((h, j) => { recibe(j); for (let i = 0; i < 16; i++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 46), vx: azar(-26, 6), vy: azar(-60, -12), v: azar(300, 900), c: c[i % 3], n: 2 }); });
        for (let k = 0; k < 5; k++) { tiembla = 7; for (let i = 0; i < 7; i++) parts.push({ x: fx0 + azar(-34, 44), y: SUELO + azar(-2, 14), vx: azar(-8, 8), vy: azar(-44, -14), v: azar(400, 900), c: c[i % 3], n: 3 }); if (!(await espera(n, 110))) return; }
        await mover(n, 180, (q) => { tinte = 0.8 * (1 - q); }); tinte = 0; e.pose = "quieto"; return;
      }
      if (v.t === "envenena") {'''),
 # en grupo, los numeros de dano se escalonan para que se lean
 ("cartel(h, -d, \"#ff9a8a\", 58); tiembla = 3;", "cartel(h, -d, \"#ff9a8a\", 58 + (heroes.length > 2 ? [0, 22, 11, 30, 6][j % 5] - 20 : 0)); tiembla = 3;"),
 # la furia y el aliento esquivado no quitan vida por si solos
 ("    deltas.forEach((d, j) => { if (d < 0 && evs.length) recibe(j); });", "    if (evs.some(duele)) deltas.forEach((d, j) => { if (d < 0) recibe(j); });"),
 ("  let final = null;\n", "  let final = null;\n  const duele = (v) => v.t !== \"furia\" && v.t !== \"esquivado\";\n"),
 ("tandas.some((b) => b.k === \"horda\");", "tandas.some((b) => b.k === \"horda\" && b.g.some(duele));"),
 ("  const EFECTO = {\n", '''  const EFECTO = {
    /* chorro de fuego: sale fino de la boca y se abre al llegar; tres capas de color */
    aliento(e, q) {
      const va = Math.min(1, q * 3.4), cola = Math.max(0, (q - 0.72) / 0.28), n = 30;
      [[1, 0], [0.72, 1], [0.4, 2]].forEach(([z, k]) => { cx.fillStyle = e.c[k]; for (let i = 0; i <= n; i++) { const f = i / n; if (f > va || f < cola) continue; const r = (3 + f * 21) * z * (1 - cola * 0.4), s = Math.sin(t / 38 + i * 1.7 + k) * (1 + f * 4), x = e.x + (e.x1 - e.x) * f, y = e.y + (e.y1 - e.y) * (f * 0.6 + f * f * 0.4) + s; cx.fillRect(Math.round(x - r), Math.round(y - r * 0.62), Math.round(r * 2), Math.round(r * 1.24)); cx.fillRect(Math.round(x - r * 0.62), Math.round(y - r), Math.round(r * 1.24), Math.round(r * 2)); } });
      if (cola <= 0) for (let i = 0; i < 2; i++) { const f = azar(0.2, va); parts.push({ x: e.x + (e.x1 - e.x) * f, y: e.y + (e.y1 - e.y) * f, vx: azar(-90, -20), vy: azar(-50, 30), v: 380, c: e.c[1 + Math.round(azar(0, 1))], n: 2 }); }
    },
'''),
 ("3: fondoSalones, 4: fondoCiudadela };", "3: fondoSalones, 4: fondoCiudadela, 5: (...a) => fondoNido(...a) };"),
 ("  /* La Ciudadela Caida: la muralla", r'''  /* El Nido de Ashkar: columnas de basalto, coladas de lava, los sellos de Thrain en la pared y la grieta que el dragon guarda */
  function fondoNido(w, h, abismo) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(93), s = SUELO - 18, cxo = w - 60;
    r("#170d10", 0, 0, w, h); for (let k = 11; k > 0; k--) { x.fillStyle = `rgba(${abismo ? "96,58,190" : "214,84,34"},${0.075})`; x.beginPath(); x.ellipse(cxo, 52, k * 15, k * 11, 0, 0, 7); x.fill(); }
    /* basalto en columnas, mas oscuro hacia los lados */
    for (let a = -2, k = 0; a < w; k++) { const an = 8 + Math.floor(rnd() * 5), alto = 10 + rnd() * 26 + Math.max(0, 40 - Math.abs(a - cxo) * 0.5) * -0.4, base = s - 6 - rnd() * 22 + Math.min(26, Math.abs(a - cxo) * 0.22) * -1; r("#120a0d", a, 0, an, alto); r("#2a1a1e", a + 1, 0, an - 2, alto - 1); r("#3d262a", a + 1, 0, 2, alto - 1); r("#120a0d", a, base, an, s - base); r("#2f1d20", a + 1, base + 1, an - 2, s - base); r("#4a2c2c", a + 1, base + 1, 2, s - base); r("#6b3a30", a + 1, base + 1, an - 2, 1); a += an; }
    /* sellos de Thrain: un arco de runas alrededor del dragon */
    const RU = [["7", "2", "7", "2"], ["5", "7", "5", "5"], ["2", "5", "2", "7"], ["4", "6", "5", "4"]]; for (let k = 0; k < 9; k++) { const a = Math.PI * (1.08 + k * 0.105), p = cxo + Math.cos(a) * 88, q = 74 + Math.sin(a) * 62; if (p < 6 || p > w - 6 || q < 4) continue; r("#150c12", p - 3, q - 3, 9, 10); r("#2b1b2a", p - 2, q - 2, 7, 8); RU[k % 4].forEach((b, j) => [4, 2, 1].forEach((m, i) => { if (+b & m) r(k % 3 ? "#8f7bd0" : "#5a4a80", p + i, q + j + 0.5, 1, 1); })); }
    /* coladas de lava */
    for (const [a, an, y] of [[Math.round(w * 0.05), 5, 20], [Math.round(w * 0.36), 3, 34]]) { const L = abismo ? ["#3a1f78", "#7a55d8", "#d8c8ff"] : ["#a02c18", "#f0702a", "#ffd76a"]; r("#120a0d", a - 2, y - 2, an + 4, s - y + 2); r(L[0], a, y, an, s - y); r(L[1], a + 1, y, an - 2, s - y); for (let q = y + 3; q < s; q += 7) r(L[2], a + 1 + (q % 2), q, 1, 3); r(L[0], a - 5, s - 2, an + 10, 3); r(L[1], a - 3, s - 1, an + 6, 1); }
    /* suelo de obsidiana, huesos de quienes vinieron antes */
    r("#241619", 0, s, w, h - s); r("#5a322c", 0, s, w, 1); r("#160c0f", 0, s + 1, w, 2); for (let i = 0; i < 46; i++) { const a = rnd() * w, d = s + 4 + rnd() * (h - s - 6), l = 3 + rnd() * 9; r(rnd() < 0.5 ? "#1a0f12" : "#34201f", a, d, l, 1); } for (let i = 0; i < 9; i++) { const a = rnd() * w, d = s + 5 + rnd() * (h - s - 9), l = 3 + rnd() * 6; r(abismo ? "#4a2f8a" : "#8a2c1a", a, d, l, 1); r(abismo ? "#9a7aff" : "#f0702a", a + 1, d, l * 0.5, 1); }
    for (const [a, d] of [[w * 0.12, s + 33], [w * 0.31, s + 8]]) { r("#8d7f66", a, d, 9, 1); r("#cbbb98", a - 1, d - 1, 2, 1); r("#cbbb98", a + 8, d - 1, 2, 1); r("#cbbb98", a - 1, d + 1, 2, 1); r("#cbbb98", a + 8, d + 1, 2, 1); } { const a = Math.round(w * 0.24), d = s + 34; r("#14121c", a - 1, d - 6, 9, 8); r("#cbbb98", a, d - 5, 7, 4); r("#a8987a", a + 1, d - 1, 5, 2); r("#14121c", a + 1, d - 3, 2, 2); r("#14121c", a + 4, d - 3, 2, 2); }
    /* la grieta: parte del dragon y viene hacia ti */
    const G = []; let a = w - 6, d = s + 19; while (a > w * 0.33) { const l = 5 + rnd() * 9, e = Math.max(1, Math.round(5 * (a / w) - 1)); a -= l; d += rnd() * 5 - 2.2; d = Math.max(s + 14, Math.min(s + 28, d)); r("#0a0612", a - 1, d - 1, l + 2, e + 2); r("#5a36a8", a, d, l, e); if (e > 1) r("#b08aff", a, d + Math.floor(e / 2), l, 1); if (e > 2) r("#f0e6ff", a + 2, d + Math.floor(e / 2), l - 4, 1); G.push([Math.round(a), Math.round(d), Math.round(l)]); if (rnd() < 0.4) { const k = rnd() < 0.5 ? -1 : 1; for (let q = 0; q < 7; q++) r("#5a36a8", a + q, d + k * q * 0.7, 2, 1); } }
    c.grieta = G; c.tonoGrieta = "150,100,255"; c.luces = []; c.ceniza = true; return c;
  }
  /* La Ciudadela Caida: la muralla'''),
])
parche("js/app.js", [("        setTimeout(seguir, 3200);", "        setTimeout(seguir, (s.piso - 1) % 5 === 4 ? 6500 : 3200); // la caida del dragon dura mas")])
s = open("js/ui.js", encoding="utf-8").read()
for a, b in [("Versión web 0.18", "Versión web 0.19"), ("Por ahora el pixel art está en los pisos 1 a 4 y en el puesto de Tobías, con las 10 clases dibujadas. El piso 5 sigue con los dibujos de texto.", "Los 5 pisos, el puesto de Tobías y las 10 clases ya están en pixel art. El modo de 8 bits llega más adelante.")]:
    assert s.count(a) == 1, a; s = s.replace(a, b)
open("js/ui.js", "w", encoding="utf-8").write(s)
parche("index.html", [("  <script src=\"js/arte.js\"></script>\n", "  <script src=\"js/arte_ashkar.js\"></script>\n  <script src=\"js/arte.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.18", "mazmorra-web-0.19"), ("  \"js/arte.js\",\n", "  \"js/arte_ashkar.js\",\n  \"js/arte.js\",\n")])
