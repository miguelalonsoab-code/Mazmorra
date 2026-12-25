"""0.18b: La Ciudadela Caida [piso 4], el Guardian y el silencio en pixel art. Se aplica una vez despues de parche_web018a.py
[los dibujos estan en js/arte_ciudadela.js y el sumo sacerdote NO en js/arte.js]."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [ # solo avisos para la escena
 ("else { s.combate.pjAturdido = 1; c.aturdirCd = 3; log", "else { s.combate.pjAturdido = 1; c.aturdirCd = 3; fxHorda(s, \"escudo\", vivos(s).find((e) => e.tipo === \"B\"), activoDe(s)); log"),
 ("else { s.combate.pjAturdido = 1; log.push({ t: \"malo\", m: \"El Guardian te golpea", "else { s.combate.pjAturdido = 1; fxHorda(s, \"cola\", vivos(s).find((e) => e.tipo === \"W\"), activoDe(s)); log.push({ t: \"malo\", m: \"El Guardian te golpea"),
])

parche("js/escena.js", [
 ("  const ZONAS = [1, 2, 3];", "  const ZONAS = [1, 2, 3, 4];\n  /* figuras que ocupan media escena: donde se paran, cuanto cuerpo tienen por delante, donde va la flecha y a que tamano sale su espectro */\n  const GRANDE = { RO: { x: 50, y: 10, frente: 34, toque: 22, mira: [-36, -105], esp: 0.5, grito: [\"#ffd76a\", \"#ff9a4a\"] }, W: { x: 50, y: 8, frente: 74, toque: 46, mira: [-50, -88], esp: 0.42, grito: [\"#7fdcff\", \"#ffffff\"] } };"),
 ('N4: "N", B3: "O", C3: "OC", R3: "R", J: "RO", X: "M" };', 'N4: "NO", B3: "O", C3: "OC", R3: "R", B4: "K", A4: "KA", J: "RO", W: "W", X: "M" };'),
 ("R: 62, RO: 104 };", "R: 62, RO: 104, K: 72, KA: 66, NO: 78, W: 90 };"),
 ("q.spr === \"RO\");\n    if (jefe >= 0)", "GRANDE[q.spr]);\n    if (jefe >= 0)"),
 ("{ q.x = W - 50; q.y = SUELO + 10; }", "{ q.x = W - GRANDE[q.spr].x; q.y = SUELO + GRANDE[q.spr].y; }"),
 ("q.x - (q.spr === \"RO\" ? 34 : 0)", "q.x - (GRANDE[q.spr] ? GRANDE[q.spr].frente : 0)"),
 ("    espectros.forEach((s, i) => { s.x = Math.round(", "    espectros.forEach((s, i) => { if (GRANDE[ESPECTRO[s.alma]] && !s.peq) { s.x = Math.round(hueco + Math.max(24, (pri - hueco) * 0.45)); s.y = SUELO - 6; return; } s.x = Math.round("),
 ("enemigos: c ? c.enemigos.map((e) => ({ spr: e.spr,", "enemigos: c ? c.enemigos.map((e) => ({ spr: e.spr, fig: e.spr === \"N\" && ((s.piso - 1) % 5) + 1 === 4 ? \"NO\" : e.spr,"),
 ("heroes: g.map((h) => ({ clase: h.clase, caido: h.caido })),", "heroes: g.map((h) => ({ clase: h.clase, caido: h.caido, atu: h.aturdido, sil: h.silenciado })),"),
 # espectros de los jefes: el alma sale mas chica que el cuerpo
 ("    cx.save(); if (inv) { cx.translate(2 * a + v.width, 0); cx.scale(-1, 1); }", "    cx.save(); if (inv && GRANDE[quien]) { const z = GRANDE[quien].esp, w2 = Math.round(v.width * z), h2 = Math.round(v.height * z); cx.translate(x, y); cx.scale(-1, 1); cx.drawImage(v, 0, 0, v.width, v.height, -Math.round(v.ex * z), -Math.round(v.ey * z) + 2, w2, h2); cx.restore(); return [x, y - 30]; }\n    if (inv) { cx.translate(2 * a + v.width, 0); cx.scale(-1, 1); }"),
 ("if (e.spr === \"RO\") { if (i === objetivo) mira(x - 36, y - 105); return; }", "if (GRANDE[e.spr]) { if (i === objetivo) mira(x + GRANDE[e.spr].mira[0], y + GRANDE[e.spr].mira[1]); return; }"),
 ("o.y - (o.spr === \"RO\" ? 20 : 0)", "o.y - (GRANDE[o.spr] ? 20 : 0)"),
 ("if (e.spr === \"RO\" && e.ver) barraJefe(e);", "if (GRANDE[e.spr] && e.ver) barraJefe(e);"),
 ("else { figura(o, o.spr, estado.hie", "else { figura(o, o.fig || o.spr, estado.hie"),
 ("if (i === yo) orbe = p; }", "if (i === yo) orbe = p; if (!o.caido) malestar(o); }"),
 ("  const fondoY = (o)", '''  /* sobre el heroe: estrellas si esta aturdido, runa muda si el Chaman lo silencio */
  function malestar(o) {
    const x = Math.round(o.x + o.dx), y = Math.round(o.y) - 64;
    if (o.atu) for (let k = 0; k < 3; k++) { const a = (quieto ? 0 : t / 260) + k * 2.09; const p = Math.round(x + Math.cos(a) * 13), b = Math.round(y + Math.sin(a) * 4); px(p - 2, b - 1, "#14121c", 5, 3); px(p - 1, b - 2, "#14121c", 3, 5); px(p - 1, b, ESTRELLA[k], 3, 1); px(p, b - 1, ESTRELLA[k], 1, 3); }
    if (o.sil) { const b = y - 6 + (quieto ? 0 : Math.round(Math.sin(t / 240) * 1.2)); px(x - 7, b, "#14121c", 15, 10); px(x - 3, b + 10, "#14121c", 4, 2); px(x - 6, b + 1, "#c79bf0", 13, 8); px(x - 2, b + 9, "#c79bf0", 2, 2); for (let k = 0; k < 6; k++) { px(x - 3 + k, b + 2 + k, "#4a1f6e", 2); px(x + 3 - k, b + 2 + k, "#4a1f6e", 2); } }
  }
  const fondoY = (o)'''),
 ("    if (fondo.niebla && modo === \"combate\") niebla();", "    if (fondo.niebla && modo === \"combate\") niebla();\n    if (fondo.ceniza && modo === \"combate\" && !quieto && Math.random() < 0.09) parts.push({ x: azar(0, W), y: azar(0, 30), vx: azar(-9, 3), vy: azar(9, 20), v: 3600, c: Math.random() < 0.35 ? \"#ff8a3a\" : \"#6b6f7c\" });"),
 # entrada pesada para los dos
 ("if (e.spr === \"RO\") { e.dx = 110;", "if (GRANDE[e.spr]) { e.dx = 110;"),
 ("e.pose = \"invoca\"; grito({ x: e.x - 20, y: e.y - 38 }, [\"#ffd76a\", \"#ff9a4a\"]); tiembla = 6; return", "e.pose = \"invoca\"; grito({ x: e.x - (e.spr === \"W\" ? 54 : 20), y: e.y - (e.spr === \"W\" ? 6 : 38) }, GRANDE[e.spr].grito); tiembla = 6; return"),
 ("(e.spr === \"RO\" ? 22 : 0)", "(GRANDE[e.spr] ? GRANDE[e.spr].toque : 0)"),
 ("s.combate.enemigos.some((e) => e.tipo === \"J\"));", "s.combate.enemigos.some((e) => GRANDE[e.spr]));"),
 # ataques y habilidades nuevas
 ("      if (v.t === \"envenena\") {", '''      if (v.t === "silencia") { /* el craneo canta y la voz del heroe se apaga */
        const h = heroes[v.a]; e.pose = "invoca"; ef("onda", e.x - 14, e.y - 58, 420, { c: ["#c79bf0", "#8cf0b4"], r: 20, p: 1 }); await espera(n, 220);
        if (h) { const p = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9, que: "mudo" }, x0 = e.x - 18, y0 = e.y - 56; efs.push(p); await mover(n, 340, (q) => { p.x = x0 + (h.x - x0) * q; p.y = y0 + (h.y - 44 - y0) * q - Math.sin(q * 3.14) * 16; }); p.dur = 0; for (const [r, tr] of [[26, 0], [18, 110]]) ef("onda", h.x, h.y - 44, 420, { c: ["#c79bf0", "#4a1f6e"], r, p: 1, tras: tr }); chispas(h.x, h.y - 44, ["#c79bf0", "#ffffff"], 14, 60, 60); h.sil = true; await espera(n, 260); }
        e.pose = "quieto"; return;
      }
      if (v.t === "escudo") { /* embiste con el escudo por delante */
        const h = heroes[v.a]; if (!h) return; e.pose = "carga"; await mover(n, 130, (q) => { e.dx = 6 * q; }); e.pose = "escudo"; const l = -Math.max(8, Math.min(e.x - h.x - 38, 90)); await mover(n, 110, (q) => { e.dx = 6 + (l - 6) * q; });
        tiembla = 6; ef("onda", h.x + 8, h.y - 28, 300, { c: ["#ffd76a", "#ffffff"], r: 20, p: 1 }); chispas(h.x + 8, h.y - 28, ["#ffe08a", "#ffffff"], 16, 80, 80); h.pose = "herido"; h.flash = 90; h.atu = true; await mover(n, 200, (q) => { h.dx = -9 * Math.sin(q * 3.14); }); h.dx = 0; if (!h.caido) h.pose = "quieto"; await mover(n, 170, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (v.t === "cola") { /* levanta la maza de la cola y la descarga por encima */
        const h = heroes[v.a]; if (!h) return; e.pose = "alza"; await mover(n, 340, (q) => { e.dx = 8 * q; }); const l = Math.max(-40, Math.min(0, h.x + 92 - e.x)); e.pose = "cola"; await mover(n, 80, (q) => { e.dx = 8 + (l - 8) * q; });
        tiembla = 10; ef("onda", h.x, SUELO + 5, 420, { c: ["#7fdcff", "#ffffff"], r: 40, p: 0.22 }); chispas(h.x + 4, h.y - 26, ["#7fdcff", "#ffe08a", "#ffffff"], 24, 100, 90); h.pose = "herido"; h.flash = 120; h.atu = true; await mover(n, 260, (q) => { h.dx = -10 * Math.sin(q * 3.14); }); h.dx = 0; if (!h.caido) h.pose = "quieto"; e.pose = "alza"; await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (v.t === "envenena") {'''),
 ("      if (e.spr === \"RO\") { /* martillazo", '''      if (e.spr === "W") { /* se alza sobre las patas de atras y cae con las fauces abiertas */
        e.pose = "carga"; await mover(n, 280, (q) => { e.dx = 8 * q; }); const l = -Math.max(8, Math.min(e.x - tx - 88, 46)); await mover(n, 100, (q) => { e.dx = 8 + (l - 8) * q; }); e.pose = "golpe"; const gx = e.x + e.dx - 46; tiembla = 8; ef("onda", gx, SUELO + 6, 400, { c: ["#7fdcff", "#ffffff"], r: 40, p: 0.22 }); ef("tajo", tx + 6, ty - 26, 260, { a0: -2.4, a1: 0.6, c: "#bfeeff", r: 24 }); for (let i = 0; i < 16; i++) parts.push({ x: gx + azar(-16, 16), y: SUELO + 6, vx: azar(-60, 60), vy: azar(-150, -40), g: 360, v: 700, c: i % 2 ? "#3f4a4e" : "#7d8a8c", n: 3 });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 220); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "RO") { /* martillazo'''),
 ("      if (e.spr === \"SA\" || e.spr === \"N\" || e.spr === \"OC\") {", "      if (e.spr === \"SA\" || e.spr === \"KA\" || e.spr === \"N\" || e.spr === \"OC\") {"),
 ("const flecha = e.spr === \"SA\", hueso", "const virote = e.spr === \"KA\", flecha = e.spr === \"SA\" || virote, hueso"),
 ("p.que = flecha ? \"flecha\" :", "p.que = virote ? \"ardiente\" : flecha ? \"flecha\" :"),
 ("16, 90, 120); } else if (!flecha) chispas(", "16, 90, 120); } else if (virote) chispas(tx, y1, [\"#ff8a3a\", \"#ffd76a\"], 10, 60, 60); else if (!flecha) chispas("),
 ("    espiritu(x, y) {", '''    ardiente(x, y, c) { px(x - 6, y, "#8a6038", 14); px(x + 7, y - 1, "#dfe2da", 3, 3); px(x - 11, y - 2, "#d9482b", 6, 5); px(x - 13, y - 1, "#ff8a3a", 6, 3); px(x - 11, y, "#ffe9a0", 3); if (c) px(x - 9, y + 3, "#ffd76a", 14, 2); parts.push({ x: x + azar(0, 8), y: y + azar(-2, 2), vx: 24, vy: azar(-14, 4), v: 340, c: Math.random() < 0.5 ? "#ff8a3a" : "#ffd76a", n: 2 }); },
    mudo(x, y) { px(x - 4, y - 4, "#4a1f6e", 9, 9); px(x - 3, y - 3, "#c79bf0", 7, 7); for (let k = 0; k < 5; k++) { px(x - 2 + k, y - 2 + k, "#4a1f6e"); px(x + 2 - k, y - 2 + k, "#4a1f6e"); } parts.push({ x: x + azar(0, 6), y: y + azar(-3, 3), vx: 16, vy: -6, v: 380, c: "#c79bf0", n: 2 }); },
    espiritu(x, y) {'''),
 # fondos
 ("  const FONDO = { 1: fondoMina, 2: (...a) => fondoCripta(...a), 3: fondoSalones };\n", r'''  /* La Ciudadela Caida: la muralla que se cerro por dentro, la puerta con el rastrillo bajado y las torres al fondo.
   * Con el Guardian [cueva]: la reja con las runas de Thrain, abierta */
  function fondoCiudadela(w, h, abismo, cueva) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(cueva ? 71 : 47), s = SUELO - 18, m = Math.round(w / 2 - 4);
    if (cueva) {
      const C = { hondo: "#0b1013", roca: ["#1a2328", "#202b31", "#263339"], alza: "#35464d", borde: "#101a1e", losa: "#2b373b", losa2: "#202a2e", canto: "#43545a" };
      r(C.roca[0], 0, 0, w, s); for (let i = 0; i < w * 0.9; i++) { const a = rnd() * w, b = rnd() * s, an = 6 + rnd() * 15, al = 4 + rnd() * 9; r(C.borde, a - 1, b, an + 2, al + 1); r(C.roca[Math.floor(rnd() * 3)], a, b, an, al); r(C.alza, a + 1, b, an - 3, 1); }
      for (let a = 0; a < w; a += 7) { const l = 6 + ((a * 13) % 17); for (let k = 0; k < l; k++) r(k < 2 ? C.borde : C.roca[1], a + k * 0.16, k, Math.max(1, 7 - k * 0.36), 1); }
      /* boca de la cueva y reja partida en dos hojas */
      const an = 34, ar = 20; for (let y = ar; y < s; y++) { const e = y < ar + 20 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 20 - y) / 20) ** 2)) * an) : an; r("#3b4c52", m - e - 5, y, e * 2 + 10, 1); r("#26343a", m - e - 2, y, e * 2 + 4, 1); r(C.hondo, m - e, y, e * 2, 1); if (y > ar + 26) { r("#0f1d24", m - e + 6, y, e * 2 - 12, 1); if (y > ar + 44) r("#143040", m - e + 14, y, e * 2 - 28, 1); } }
      for (const [d, z] of [[-1, 0], [1, 1]]) { const a = m + d * (an + 1); for (let k = 0; k < 5; k++) { const q = a - d * k * 3.4; r("#14121c", q - 1, ar + 12 + k * 2, 4, s - ar - 12 - k * 2); r("#5d6a70", q, ar + 12 + k * 2, 2, s - ar - 13 - k * 2); r("#8b999e", q, ar + 12 + k * 2, 1, s - ar - 13 - k * 2); } for (const y of [40, 62]) { r("#5d6a70", z ? a - 15 : a, y, 16, 2); r("#8b999e", z ? a - 15 : a, y, 16, 1); } }
      /* runas encendidas en el arco */
      for (const [a, y, f] of [[-an - 4, 58, 0], [-an + 1, 36, 1], [-18, 21, 2], [-2, 16, 0], [14, 21, 1], [an - 5, 36, 2], [an, 58, 1]]) { r("#17252b", m + a - 1, y - 1, 7, 8); [["2", "2", "7", "2", "2"], ["5", "7", "2", "2", "2"], ["2", "5", "5", "2", "5"]][f].forEach((b, j) => [4, 2, 1].forEach((q, i) => { if (+b & q) r("#7fdcff", m + a + 1 + i, y + j, 1, 1); })); }
      /* zarpazos en la roca y cristales azules */
      for (const [a, y] of [[10, 34], [w - 30, 30]]) for (let k = 0; k < 4; k++) for (let q = 0; q < 24; q++) { r("#0b1013", a + k * 5 + q * 0.25, y + q, 2, 1); r("#43545a", a + k * 5 + q * 0.25 + 2, y + q, 1, 1); }
      for (const [a, al] of [[4, 20], [11, 13], [w - 12, 22], [w - 20, 14]]) for (let k = 0; k < al; k++) { const g = Math.min(3, 1 + k * 0.4); r("#1f4a66", a - g, s - al + k, g * 2 + 1, 1); r("#3f8fb8", a - g, s - al + k, g + 0.5, 1); if (k > 2) r("#a8e8ff", a - g + 1, s - al + k, 1, 1); }
      r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#172023", 0, s + 1, w, 2); for (let i = 0; i < w * 0.7; i++) r(rnd() < 0.6 ? C.losa2 : "#35454b", rnd() * w, s + 3 + rnd() * (h - s - 4), 1 + rnd() * 5, 1);
      for (const [a, d] of [[w * 0.3, s + 9], [w * 0.62, s + 35], [w * 0.16, s + 32]]) { r("#8d8a78", a, d, 10, 1); r("#c9c4ac", a - 1, d - 1, 2, 1); r("#c9c4ac", a + 9, d - 1, 2, 1); r("#c9c4ac", a - 1, d + 1, 2, 1); r("#c9c4ac", a + 9, d + 1, 2, 1); } for (let k = 0; k < 7; k++) { r("#14121c", w * 0.4 + k * 5, s + 26 + (k % 2), 5, 4); r("#7d8a90", w * 0.4 + k * 5 + 1, s + 27 + (k % 2), 3, 2); r("#14121c", w * 0.4 + k * 5 + 2, s + 27 + (k % 2), 1, 1); }
      if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
      c.luces = [[m - an - 14, s - 13, "runa"], [m + an + 14, s - 13, "runa"]]; c.niebla = true; return c;
    }
    const C = { junta: "#101219", pared: ["#262b38", "#2b3040", "#222633", "#303647"], alza: "#424a5e", oro: "#b98a3c", oro2: "#76592a", losa: "#2e323d", losa2: "#232630", canto: "#4c5264", azul: "#2f4678", azul1: "#3f5c98" };
    /* techo de la caverna y torres lejanas con el fuego del dragon en las ventanas */
    r("#0b0c13", 0, 0, w, s); for (let y = 0; y < 34; y++) { x.fillStyle = `rgba(190,70,30,${(y / 34) * 0.2})`; x.fillRect(0, y, w, 1); }
    for (const [a, an, y] of [[w * 0.03, 15, 8], [w * 0.21, 11, 14], [w * 0.4, 18, 4], [w * 0.63, 12, 12], [w * 0.8, 19, 6]]) { r("#171a25", a, y, an, 40); r("#1e2230", a, y, 2, 40); for (let k = 0; k < an; k += 4) r("#171a25", a + k, y - 2, 2, 2); for (let k = 0; k < 3; k++) r((k + Math.round(a)) % 2 ? "#ff8a3a" : "#7a3420", a + 3 + ((k * 5) % (an - 5)), y + 5 + k * 6, 2, 3); }
    /* muralla con almenas */
    const alto = 32; for (let a = -3; a < w; a += 16) { r(C.junta, a - 1, alto - 9, 12, 10); r(C.pared[1], a, alto - 8, 10, 9); r(C.alza, a, alto - 8, 10, 1); }
    r(C.junta, 0, alto, w, s - alto); r(C.alza, 0, alto, w, 1); r(C.oro2, 0, alto + 3, w, 1); for (let y = alto + 5, f = 0; y < s; y += 13, f++) for (let a = -((f * 11) % 25) - 2; a < w;) { const an = Math.round(19 + rnd() * 13); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 12); r(C.alza, a, y, an - 2, 1); if (rnd() < 0.2) { r(C.junta, a + 6, y + 3, 1, 5); r("#a8431f", a + 7, y + 7, 1, 4); r("#ff8a3a", a + 7, y + 8, 1, 1); } a += an; }
    /* puerta: arco de oro y rastrillo bajado */
    const an = 23, ar = 36; for (let y = ar; y < s; y++) { const e = y < ar + 13 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 13 - y) / 13) ** 2)) * an) : an; r("#4a5268", m - e - 5, y, e * 2 + 10, 1); r(C.oro2, m - e - 2, y, e * 2 + 4, 1); r("#08090e", m - e, y, e * 2, 1); if (y > ar + 20) r("#1d120f", m - e + 4, y, e * 2 - 8, 1); if (y > ar + 32) r("#3a1a10", m - e + 9, y, e * 2 - 18, 1); }
    for (let a = -an + 3; a < an; a += 7) { r("#14121c", m + a - 1, ar + 5, 4, s - ar - 5); r("#565d6e", m + a, ar + 5, 2, s - ar - 5); r("#7f889b", m + a, ar + 5, 1, s - ar - 5); } for (const y of [ar + 14, ar + 26, ar + 38]) { r("#565d6e", m - an, y, an * 2, 2); r("#7f889b", m - an, y, an * 2, 1); for (let a = -an + 3; a < an; a += 7) r(C.oro, m + a, y, 1, 1); }
    r(C.oro, m - 6, ar - 5, 12, 3); for (const q of [-6, -1, 4]) r("#e8bd6a", m + q, ar - 8, 2, 4); r("#8f2a30", m - 3, ar - 4, 1, 1); r("#8f2a30", m + 2, ar - 4, 1, 1);
    /* pendones reales quemados y saeteras */
    for (const a of [m - an - 30, m + an + 14]) if (a > 14 && a + 17 < w - 12) { r("#5a3d28", a - 2, 39, 20, 2); r(C.oro, a - 3, 39, 2, 2); r(C.oro, a + 18, 39, 2, 2); r(C.junta, a - 1, 41, 18, 33); r(C.azul, a, 41, 16, 32); r(C.azul1, a, 41, 4, 32); for (let k = 0; k < 16; k += 2) { const l = (k * 7) % 9; r(C.junta, a + k, 73 - l, 2, l + 1); r("#ff8a3a", a + k, 72 - l, 1, 1); } for (const [p, q] of [[4, 50], [7, 48], [10, 50]]) r(C.oro, a + p, q, 2, 4); r(C.oro, a + 4, 53, 8, 3); }
    for (const a of [Math.round(w * 0.05), w - 13]) { r(C.junta, a - 2, 46, 8, 20); r("#4a5268", a - 2, 45, 8, 1); r("#08090e", a + 1, 48, 2, 16); r("#a8431f", a + 1, 58, 2, 5); }
    /* calle de losas, cascotes y un yelmo olvidado */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#1a1c25", 0, s + 1, w, 2); for (let y = s + 9, f = 0; y < h; y += 9, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 13) % 23; a < w; a += 23) r(C.losa2, a, y - 8, 1, 8); }
    for (let i = 0; i < 12; i++) { const a = rnd() * w, d = s + 5 + rnd() * (h - s - 10); r("#1a1c25", a, d + 1, 4, 2); r(C.canto, a, d, 3, 2); } for (let i = 0; i < 9; i++) r(i % 2 ? "#a8431f" : "#ff8a3a", rnd() * w, s + 4 + rnd() * (h - s - 6), 2, 1);
    const q = Math.round(w * 0.45); r("#14121c", q - 1, h - 11, 11, 8); r("#565d6e", q, h - 10, 9, 6); r("#7f889b", q + 1, h - 10, 6, 1); r("#08090e", q, h - 7, 5, 2); r(C.azul1, q + 6, h - 13, 5, 3);
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    c.luces = [[m - an - 9, s - 24, "brasero"], [m + an + 9, s - 24, "brasero"]]; c.ceniza = true; return c;
  }
  const FONDO = { 1: fondoMina, 2: (...a) => fondoCripta(...a), 3: fondoSalones, 4: fondoCiudadela };
'''),
 ("brasero: [\"255,120,40\",", "runa: [\"90,190,255\", \"#1f5f8a\", \"#5fc4f0\", \"#e8fbff\", \"#5d6a70\"], brasero: [\"255,120,40\","),
])
s = open("js/ui.js", encoding="utf-8").read()
for a, b in [("Versión web 0.17", "Versión web 0.18"), ("en los pisos 1 a 3 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 4 y 5 siguen", "en los pisos 1 a 4 y en el puesto de Tobías, con las 10 clases dibujadas. El piso 5 sigue")]:
    assert s.count(a) == 1, a; s = s.replace(a, b)
open("js/ui.js", "w", encoding="utf-8").write(s)
parche("index.html", [("  <script src=\"js/arte.js\"></script>\n", "  <script src=\"js/arte_ciudadela.js\"></script>\n  <script src=\"js/arte.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.17", "mazmorra-web-0.18"), ("  \"js/arte.js\",\n", "  \"js/arte_ciudadela.js\",\n  \"js/arte.js\",\n")])
