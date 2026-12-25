"""0.17: Los Salones de Guerra [piso 3] y Gorrash en pixel art. Se aplica una vez sobre la 0.16
[los dibujos estan en js/arte_salones.js; arte.js los registra en FIG]."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ("          s.oro -= robo; e.botin += robo;\n", "          s.oro -= robo; e.botin += robo;\n          if (robo) fxHorda(s, \"roba\", e, j, { d: robo });\n"),
 ("        if (e.turnos >= cfg(\"ladron_turnos\")) {\n          e.hp = 0;\n", "        if (e.turnos >= cfg(\"ladron_turnos\")) {\n          e.hp = 0;\n          fxHorda(s, \"huye\", e, -1);\n"),
 ("log.push({ t: \"enemigo\", m: \"Los Orcos se golpean el pecho: el proximo turno gritaran.\" });", "{ fxHorda(s, \"pecho\", vivos(s).find((e) => e.tipo === \"B\"), -1); log.push({ t: \"enemigo\", m: \"Los Orcos se golpean el pecho: el proximo turno gritaran.\" }); }"),
 ("{ c.gritoTurnos = cfg(\"grito_turnos\");", "{ c.gritoTurnos = cfg(\"grito_turnos\"); fxHorda(s, \"grito\", vivos(s).find((e) => e.tipo === \"B\"), -1);"),
 ("          c.enemigos.push(nuevo);\n          log.push({ t: \"jefe\", m: \"Gorrash golpea su trono", "          c.enemigos.push(nuevo);\n          fxHorda(s, \"refuerzo\", rey, c.enemigos.length - 1);\n          log.push({ t: \"jefe\", m: \"Gorrash golpea su trono"),
])

parche("js/escena.js", [
 ("  const ZONAS = [1, 2];", "  const ZONAS = [1, 2, 3];"),
 ('N4: "N", X: "M" };', 'N4: "N", B3: "O", C3: "OC", R3: "R", J: "RO", X: "M" };'),
 ("SA: 56, N: 66 };", "SA: 56, N: 66, O: 66, OC: 74, R: 62, RO: 104 };"),
 # el jefe se planta al fondo y su gente delante
 ("    const hueco = (heroes[0]", "    const jefe = enemigos.findIndex((q) => q.spr === \"RO\");\n    if (jefe >= 0) { let k = 0; enemigos.forEach((q, i) => { if (i === jefe) { q.x = W - 50; q.y = SUELO + 10; } else { q.x = W - [104, 66, 128][k % 3]; q.y = SUELO + [4, 7, 0][k % 3]; k++; } }); }\n    const hueco = (heroes[0]"),
 ("pri = enemigos.length ? enemigos[0].x : W - 40;", "pri = enemigos.length ? Math.min(...enemigos.map((q) => q.x - (q.spr === \"RO\" ? 34 : 0))) : W - 40;"),
 ("atu: c.aturdido > 0 } : {},", "atu: c.aturdido > 0, grito: c.gritoTurnos > 0 } : {},"),
 # vida del jefe: barra ancha al pie de la escena
 ("    const an = 26, w = Math.round(", "    if (e.spr === \"RO\") { if (i === objetivo) mira(x - 36, y - 105); return; }\n    const an = 26, w = Math.round("),
 ("    if (i === objetivo) { const b = Math.round(y - alto - 11 + (quieto ? 0 : Math.sin(t / 180) * 1.5)); for", "    if (i === objetivo) mira(x, y - alto - 11);\n  }\n  const fondoY = (o) => o.y - (o.spr === \"RO\" ? 20 : 0); // el jefe se pinta detras de su tropa\n  function barraJefe(e) { const an = 92, x = Math.round(W - 50 - an / 2), y = ALTO - 6, w = Math.round((an - 2) * Math.max(0, e.hp) / e.max); px(x - 1, y - 1, \"#14121c\", an + 2, 6); px(x, y, \"#e2a43b\", an, 4); px(x + 1, y + 1, \"#4a2326\", an - 2, 2); if (w > 0) { px(x + 1, y + 1, \"#d04a50\", w, 2); px(x + 1, y + 1, \"#ef8a86\", w, 1); } }\n  function mira(x, y) {\n    { const b = Math.round(y + (quieto ? 0 : Math.sin(t / 180) * 1.5)); for"),
 ("    if (estado.atu) for", "    if (estado.grito && (e.spr === \"O\" || e.spr === \"RO\") && !quieto && Math.random() < 0.16) parts.push({ x: x + azar(-16, 16), y: y - azar(6, alto - 10), vx: 0, vy: -34, v: 420, c: Math.random() < 0.6 ? \"#ff5a3a\" : \"#ffb070\", n: 2 });\n    if (estado.atu) for"),
 ("      heroes.forEach((h) => { if (h.canta", "      enemigos.forEach((e) => { if (e.spr === \"RO\" && e.ver) barraJefe(e); });\n      heroes.forEach((h) => { if (h.canta"),
 # cada enemigo hace una cosa a la vez
 ("      if (!(await espera(n, k * 170))) return; const e = enemigos[v.de]; if (!e || !e.ver) return;", "      if (k && !(await espera(n, k * 170))) return; const e = enemigos[v.de]; if (!e || !e.ver) return;"),
 ("    await Promise.all(evs.map(uno)); await espera(n, 160);", "    const cola = {}; await Promise.all(evs.map((v, k) => (cola[v.de] = cola[v.de] ? cola[v.de].then(() => uno(v, 0)) : uno(v, k)))); await espera(n, 160);"),
 ("      if (v.t === \"envenena\") {", '''      if (v.t === "roba") { const h = heroes[v.a]; e.pose = "invoca"; if (h) { cartel(h, v.d, "#ffd76a", 44); await Promise.all([0, 1, 2, 3, 4].map((i) => espera(n, 10 + i * 45).then(() => { const p = { k: "vuela", x: h.x, y: h.y - 24, t: 0, dur: 1e9, que: "moneda" }; efs.push(p); return mover(n, 260, (q) => { p.x = h.x + (e.x + 14 - h.x) * q; p.y = h.y - 24 + (e.y - 34 - h.y + 24) * q - Math.sin(q * 3.14) * 26; }).then(() => { p.dur = 0; }); }))); } e.pose = "quieto"; return; }
      if (v.t === "huye") { e.pose = "corre"; await mover(n, 620, (q) => { e.dx = 90 * q * q; if (Math.random() < 0.4) parts.push({ x: e.x + e.dx, y: e.y - azar(0, 20), vx: -30, vy: azar(-30, 0), g: 200, v: 500, c: "#ffd76a", n: 2 }); }); e.ver = false; e.dx = 0; return; }
      if (v.t === "pecho") { await Promise.all(enemigos.filter((x) => x.ver && x.spr === "O").map(async (x) => { x.pose = "carga"; for (let i = 0; i < 2; i++) { chispas(x.x - 4, x.y - 34, ["#e0b070", "#ffffff"], 5, 40, 60); await espera(n, 130); } x.pose = "quieto"; })); return; }
      if (v.t === "grito") { const os = enemigos.filter((x) => x.ver && x.spr === "O"); os.forEach((x, i) => { x.pose = "invoca"; grito({ x: x.x - 14, y: x.y - 2 }, ["#ff5a3a", "#ffb070"]); }); tiembla = 5; estado.grito = true; await espera(n, 480); os.forEach((x) => { x.pose = "quieto"; }); return; }
      if (v.t === "refuerzo") {
        e.pose = "invoca"; grito({ x: e.x - 20, y: e.y - 38 }, ["#ffd76a", "#ff9a4a"]); tiembla = 6; await espera(n, 260); const f = final && final.enemigos && final.enemigos[v.a]; if (f && !enemigos[v.a]) { const x = actor({ ...f, dx: 120 }); enemigos.push(x); colocar(); await mover(n, 420, (q) => { x.dx = 120 * (1 - q); x.dy = -Math.abs(Math.sin(q * 12)) * 5; }); x.dx = x.dy = 0; }
        e.pose = "quieto"; return;
      }
      if (v.t === "envenena") {'''),
 ("      if (e.spr === \"SA\" || e.spr === \"N\") {", '''      if (e.spr === "RO") { /* martillazo: levanta, cae y el piso se abre */
        e.pose = "carga"; await mover(n, 300, (q) => { e.dx = 6 * q; }); const l = -Math.max(10, Math.min(e.x - tx - 62, 60)); await mover(n, 90, (q) => { e.dx = 6 + (l - 6) * q; }); e.pose = "golpe"; const gx = e.x + e.dx - 62; tiembla = 9; ef("onda", gx, SUELO + 6, 420, { c: ["#ffd76a", "#ffffff"], r: 46, p: 0.22 }); for (let i = 0; i < 18; i++) parts.push({ x: gx + azar(-14, 14), y: SUELO + 6, vx: azar(-60, 60), vy: azar(-170, -50), g: 360, v: 800, c: i % 2 ? "#6a4a40" : "#a08060", n: 3 });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 240); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "SA" || e.spr === "N" || e.spr === "OC") {'''),
 ("const flecha = e.spr === \"SA\";", "const flecha = e.spr === \"SA\", hueso = e.spr === \"OC\";"),
 ("p.que = flecha ? \"flecha\" : \"brasa\"; });", "p.que = flecha ? \"flecha\" : hueso ? \"espiritu\" : \"brasa\"; });"),
 ("else if (!flecha) chispas(tx, y1, [\"#ff9a4a\", \"#6b6f7c\"], 14, 60, 60);", "else if (!flecha) chispas(tx, y1, hueso ? [\"#8cf0b4\", \"#e8ffe8\"] : [\"#ff9a4a\", \"#6b6f7c\"], 14, 60, 60);"),
 ("    brasa(x, y) {", '''    moneda(x, y) { const w = [4, 3, 1, 3][Math.floor((t + x * 9) / 60) % 4]; px(x - 2, y - 2, "#14121c", 6, 6); px(x - 1 + (4 - w) / 2, y - 1, "#ffd76a", w, 4); px(x - 1 + (4 - w) / 2, y - 1, "#fff3c0", 1, 2); },
    espiritu(x, y) { px(x - 3, y - 3, "#1f4a3a", 8, 7); px(x - 2, y - 2, "#8cf0b4", 6, 4); px(x - 1, y - 1, "#0c1a14", 1, 2); px(x + 2, y - 1, "#0c1a14", 1, 2); px(x - 1, y + 2, "#8cf0b4"); px(x + 1, y + 2, "#8cf0b4"); parts.push({ x: x + azar(2, 7), y: y + azar(-3, 3), vx: 14, vy: -8, v: 360, c: "#8cf0b4", n: 2 }); },
    brasa(x, y) {'''),
 ("  async function secuencia(n, s, fin, info) {\n", "  let final = null;\n  async function secuencia(n, s, fin, info) {\n    final = fin;\n"),
 # fondos
 ("  const FONDO = { 1: fondoMina, 2: (...a) => fondoCripta(...a) };\n", r'''  /* Los Salones de Guerra: columnas enanas con filo de oro, estandartes orcos encima de los tapices, braseros y el trono de huesos */
  function fondoSalones(w, h, abismo, jefe) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(31), s = SUELO - 18, m = Math.round(w / 2 - 4);
    const C = { junta: "#170f12", pared: ["#33242a", "#392a2f", "#2d2025", "#3f2f33"], alza: "#543f42", oro: "#c48a34", oro2: "#7d5524", col: "#5a4748", col1: "#75605d", col0: "#3a2b2f", losa: "#42312f", losa2: "#332524", canto: "#6d5450", hueso: "#cbbb98", hueso0: "#8d7f66" };
    r(C.junta, 0, 0, w, s); for (let y = -4, f = 0; y < s; y += 18, f++) for (let a = -((f * 15) % 29) - 2; a < w;) { const an = Math.round(24 + rnd() * 14); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 17); r(C.alza, a, y, an - 2, 1); r(C.junta, a + an - 2, y + 16, 1, 1); if (rnd() < 0.4) { r(C.junta, a + 5 + rnd() * 12, y + 4, 1, 5); r(C.junta, a + 6 + rnd() * 12, y + 9, 1, 4); } a += an; }
    /* friso enano con nudos de oro */
    r("#241a1d", 0, 12, w, 11); r(C.oro2, 0, 12, w, 1); r(C.oro2, 0, 22, w, 1); for (let a = 2; a < w; a += 12) { r(C.oro, a, 17, 8, 1); r(C.oro, a, 14, 1, 7); r(C.oro, a + 8, 14, 1, 7); r(C.oro, a + 3, 15, 3, 1); r(C.oro, a + 3, 19, 3, 1); }
    const columna = (a) => { r(C.junta, a - 1, 23, 20, s - 23); r(C.col, a, 23, 18, s - 23); r(C.col1, a, 23, 5, s - 23); r(C.col0, a + 13, 23, 5, s - 23); r(C.col1, a - 3, 23, 24, 5); r(C.oro, a - 3, 27, 24, 1); r(C.col, a - 3, s - 8, 24, 8); r(C.col1, a - 3, s - 8, 24, 2); r(C.oro2, a - 3, s - 9, 24, 1); for (let y = 34; y < s - 14; y += 14) { r(C.oro2, a + 6, y, 6, 1); r(C.oro2, a + 6, y + 6, 6, 1); r(C.oro2, a + 8, y + 1, 2, 5); } r(C.junta, a + 4, 50, 1, 8); r(C.junta, a + 5, 58, 1, 6); };
    const estandarte = (a, an, al, col) => { r("#5a3d28", a - 3, 25, an + 6, 2); r("#241014", a - 1, 27, an + 2, al); r(col[0], a, 27, an, al); r(col[1], a, 27, 3, al); for (let k = 0; k < an; k += 4) r(col[0], a + k, 27 + al, 3, 2 + ((k * 5) % 6)); const q = a + an / 2 - 5, y = 27 + al / 2 - 8; r(C.hueso, q, y, 10, 7); r(C.hueso, q + 2, y + 7, 6, 4); r("#241014", q + 2, y + 3, 2, 3); r("#241014", q + 6, y + 3, 2, 3); r(C.hueso, q - 3, y + 8, 2, 4); r(C.hueso, q + 11, y + 8, 2, 4); r("#241014", q + 4, y + 8, 1, 3); };
    columna(Math.round(w * 0.04)); if (!jefe) columna(w - 26); columna(m - 48 > w * 0.04 + 24 ? m - 48 : m - 40);
    if (jefe) { /* trono de huesos detras de Gorrash */
      const a = w - 92, y = 20; r("#120b0d", a - 4, y + 4, 90, s - y - 2); r("#4a3a34", a, y + 6, 82, s - y - 6); r("#5e4a42", a, y + 6, 4, s - y - 6); for (let k = 0; k < 9; k++) { const p = a + 2 + k * 9, q = 22 + Math.abs(k - 4) * 4; r(C.hueso0, p, y + q - 24, 6, 20); r(C.hueso, p, y + q - 24, 3, 20); r(C.hueso, p - 1, y + q - 27, 3, 4); r(C.hueso, p + 4, y + q - 27, 3, 4); }
      for (let q = y + 20; q < s; q += 12) for (let k = 0; k < 9; k++) if ((k + q) % 3) { const p = a + 1 + k * 9 + ((q / 12) % 2 ? 3 : 0), z = Math.round(q); r("#1a1012", p - 1, z - 1, 9, 9); r(k % 2 ? C.hueso : C.hueso0, p, z, 7, 5); r(k % 2 ? C.hueso : C.hueso0, p + 1, z + 5, 5, 2); r("#1a1012", p + 1, z + 2, 2, 2); r("#1a1012", p + 4, z + 2, 2, 2); }
      estandarte(m - 12, 20, 34, ["#7a2529", "#9c3438"]);
    } else {
      /* puerta tapiada con el escudo real y armero saqueado */
      const a = m - 4, an = 44; r(C.junta, a - 3, 32, an + 6, s - 32); r(C.oro2, a - 2, 33, an + 4, 1); r("#1c1418", a, 34, an, s - 34); for (let k = 0; k < 5; k++) { r("#54382a", a + 1, 38 + k * 10, an - 2, 6); r("#6e4a34", a + 1, 38 + k * 10, an - 2, 1); r("#a3a6a4", a + 4, 40 + k * 10, 1, 1); r("#a3a6a4", a + an - 6, 40 + k * 10, 1, 1); } r("#54382a", a + 8, 36, 5, s - 38); r("#54382a", a + an - 14, 36, 5, s - 38);
      estandarte(a + 10, 24, 36, ["#7a2529", "#9c3438"]);
      const z = w - 62; if (z > a + an + 6) { r("#3a2420", z, 52, 30, 3); r("#5a3d28", z, 52, 30, 1); r("#3a2420", z, 70, 30, 3); for (const [d, k] of [[4, 0], [13, 1], [22, 2]]) { r("#6f4d35", z + d, 40, 2, 42); if (k === 1) { r("#8f949a", z + d - 5, 38, 12, 8); r("#c4c8ca", z + d - 5, 38, 12, 1); } else { r("#8f949a", z + d - 1, 33, 4, 9); r("#c4c8ca", z + d - 1, 33, 1, 9); } } }
    }
    /* suelo de losas con la alfombra real hecha jirones */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#231817", 0, s + 1, w, 2); for (let y = s + 11, f = 0; y < h; y += 11, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 21) % 37; a < w; a += 37) r(C.losa2, a, y - 10, 1, 10); }
    r("#5c1c22", 0, s + 15, w, 17); r("#6f252b", 0, s + 15, w, 1); r(C.oro2, 0, s + 17, w, 1); r(C.oro2, 0, s + 29, w, 1); for (let i = 0; i < 11; i++) { const a = rnd() * w, l = 4 + rnd() * 12; r(C.losa, a, s + 15 + (i % 2 ? 11 : 0), l, 6); r(C.losa2, a, s + 20 + (i % 2 ? 11 : 0), l, 1); }
    for (let i = 0; i < 16; i++) r(rnd() < 0.5 ? C.losa2 : C.canto, rnd() * w, s + 4 + rnd() * (h - s - 6), 1 + rnd() * 3, 1); for (const [a, d] of [[w * 0.36, s + 10], [w * 0.6, s + 37]]) { r(C.hueso0, a, d, 9, 1); r(C.hueso, a - 1, d - 1, 2, 1); r(C.hueso, a + 8, d + 1, 2, 1); }
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    const b0 = Math.round(w * 0.04) + 34, b1 = jefe ? m + 20 : w - 34; c.luces = [[b0, s - 24, "brasero"], [b1, s - 24, "brasero"]]; return c;
  }
  const FONDO = { 1: fondoMina, 2: (...a) => fondoCripta(...a), 3: fondoSalones };
'''),
 ("cripta: [\"90,220,150\", \"#1f7a55\", \"#4fd08a\", \"#d8ffe0\", \"#dacba8\"] };", "cripta: [\"90,220,150\", \"#1f7a55\", \"#4fd08a\", \"#d8ffe0\", \"#dacba8\"], brasero: [\"255,120,40\", \"#c8361f\", \"#f0702a\", \"#ffd76a\", \"#3a2a2c\"] };"),
 ("    px(x - 1, y + 2, palo, 3, 5); if (tono === \"mina\")", '''    if (tono === "brasero") { /* cuenco de hierro sobre tres patas, con fuego alto */
      const f = quieto ? 0 : Math.floor(t / 110) % 3; for (const [a, b, w2, h2, c] of [[-7, -5, 15, 7, c0], [-5, -10 - f, 4, 7, c0], [2, -12 + f, 4, 8, c0], [-5, -5, 11, 5, c1], [-2, -13 + (f === 1), 4, 9, c1], [-3, -4, 7, 4, c2], [-1, -8 + f, 2, 5, c2]]) px(x + a, y + b, c, w2, h2);
      px(x - 9, y + 2, "#14121c", 19, 7); px(x - 8, y + 2, "#5d5a62", 17, 2); px(x - 8, y + 4, "#3f3c45", 17, 2); px(x - 6, y + 6, "#2c2a32", 13, 2); for (const a of [-6, 0, 6]) px(x + a - 1, y + 8, "#14121c", 3, 17); for (const a of [-6, 0, 6]) px(x + a, y + 8, "#4a4751", 1, 16);
      if (!quieto && Math.random() < 0.12) parts.push({ x: x + azar(-5, 5), y: y - 8, vx: azar(-8, 8), vy: azar(-34, -14), v: 800, c: c1 }); return;
    }
    px(x - 1, y + 2, palo, 3, 5); if (tono === "mina")'''),
 ("function preparar(nodo, md, graficos, abismo, zona = 1) {", "function preparar(nodo, md, graficos, abismo, zona = 1, jefe = false) {"),
 ("k = [w, h, md, abismo, zona].join();", "k = [w, h, md, abismo, zona, jefe].join();"),
 ("FONDO[zona](w, h, abismo);", "FONDO[zona](w, h, abismo, jefe);"),
 ("s.piso > 5, ((s.piso - 1) % 5) + 1);", "s.piso > 5, ((s.piso - 1) % 5) + 1, s.combate.enemigos.some((e) => e.tipo === \"J\"));"),
 (".sort((a, b) => a[1].y - b[1].y)", ".sort((a, b) => fondoY(a[1]) - fondoY(b[1]))"),
 # entrada del jefe: pesada, con temblor a cada paso
 ("enemigos.forEach((e, i) => { e.dx = 80; mover(", "enemigos.forEach((e, i) => { if (e.spr === \"RO\") { e.dx = 110; mover(n, 1100, (q) => { e.dx = 110 * (1 - q); e.dy = -Math.abs(Math.sin(q * 9.42)) * 4; if (Math.abs(Math.sin(q * 9.42)) < 0.12) tiembla = 4; }).then(() => { e.dx = e.dy = 0; e.pose = \"invoca\"; grito({ x: e.x - 20, y: e.y - 38 }, [\"#ffd76a\", \"#ff9a4a\"]); tiembla = 6; return espera(n, 520); }).then(() => { e.pose = \"quieto\"; }); return; } e.dx = 80; mover("),
 # tocar al jefe: su cuerpo es ancho
 ("const q = Math.abs(e.x - x); if", "const q = Math.max(0, Math.abs(e.x - x) - (e.spr === \"RO\" ? 22 : 0)); if"),
])
s = open("js/ui.js", encoding="utf-8").read()
for a, b in [("Versión web 0.16", "Versión web 0.17"), ("en los pisos 1 y 2 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 3 a 5 siguen", "en los pisos 1 a 3 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 4 y 5 siguen")]:
    assert s.count(a) == 1, a; s = s.replace(a, b)
open("js/ui.js", "w", encoding="utf-8").write(s)
parche("index.html", [("  <script src=\"js/arte.js\"></script>\n", "  <script src=\"js/arte_salones.js\"></script>\n  <script src=\"js/arte.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.16", "mazmorra-web-0.17"), ("  \"js/arte.js\",\n", "  \"js/arte_salones.js\",\n  \"js/arte.js\",\n")])
parche("js/arte.js", [("  const cache = {};\n", "  if (window.MD_ARTE_SALONES) Object.entries(window.MD_ARTE_SALONES(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });\n  const cache = {};\n")])
