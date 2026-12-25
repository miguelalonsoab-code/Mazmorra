"""0.21a: engancha el equipo visible [js/arte_equipo.js] en los dibujos de las 10 clases. Se aplica una vez sobre la 0.20."""
p = "js/arte_heroes.js"; s = open(p, encoding="utf-8").read()
def r(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:110]); s = s.replace(a, b)
def tramo(ini, fin, nuevo, desde=0):
    """envuelve el arma inicial: si hay arma de cofre, se dibuja la nueva"""
    global s
    i = s.index(ini, desde); j = s.index(fin, i) + len(fin); assert s.count(ini) == 1, (s.count(ini), ini)
    s = s[:i] + "if (g.eq[0]) " + nuevo + " else { " + s[i:j] + " }" + s[j:]
r("  const SUELO = 60;\n", "  const SUELO = 60, Q = window.MD_ARTE_EQUIPO;\n")
r("const DX = 14, DY = 14;", "const DX = 20, DY = 22;")
r("const lienzo = () => Object.assign(new Rejilla(98, 82), { dx: DX, dy: DY });", "const lienzo = (eq) => Object.assign(new Rejilla(118, 92), { dx: DX, dy: DY }).vestir(eq);")
r("g = lienzo()", "g = lienzo(o.eq)", 9)
r("    const cx = (sx + mx) / 2 - 1, cy = Math.max(", "    g.z(3); const cx = (sx + mx) / 2 - 1, cy = Math.max(")
r("    const f = FORMA[forma], n = NARIZ[nariz];", "    g.z(0); const f = FORMA[forma], n = NARIZ[nariz];")
r("    const p = descalzo ? \"ijkl\" : B;\n", "    if (g.eq[3]) descalzo = false; const p = descalzo ? \"ijkl\" : B; g.z(4);\n")
r("g.linea(fx - w / 2, 59, fx + w / 2 + 3, 59, \"u\").linea(fx, 57, fx + 2, 58, \"v\").linea(fx + 3, 57, fx + 4, 58, \"v\");\n", "g.linea(fx - w / 2, 59, fx + w / 2 + 3, 59, \"u\").linea(fx, 57, fx + 2, 58, \"v\").linea(fx + 3, 57, fx + 4, 58, \"v\");\n    Q.bota(g, g.eq[3], fx, w); g.z(0);\n")
# cascos
for a in ["g.poli([[hx - 9, 13 + u], [hx - 8, 6 + u], [hx - 3, 1 + u]", "g.poli([[hx + 9, 9 + u], [hx + 6, 5 + u], [hx - 1, 4 + u]", "g.poli([[hx - 9, 14 + u], [hx - 8, 6 + u], [hx - 2, 1 + u]", "const asta = (x, d, R)", "g.poli([[hx + 9, 9 + u], [hx + 6, 4 + u], [hx - 1, 3 + u]"]: r(a, "g.z(2); " + a)
for a in ["/* sombrero: ala ancha y punta vencida */", "/* capucha de lobo con orejas */", "/* gorro de lana y vela que ya no alumbra */", "/* casco: la marca clara donde estaba el emblema */"]: r(a, a + " g.z(2);")
# pecheras
r("/* escudo del lado de alla */", "/* escudo del lado de alla */ g.z(3);"); r("/* bufanda del estandarte */", "/* bufanda del estandarte */ g.z(0);")
for a in ["trazo(g, 34 + L, 29 + u, 40 + L, 39 + u, \"efgh\", 6);", "g.poli([[23 + L, 27 + u], [36 + L, 26 + u], [37 + L * 0.5, 37]", "trazo(g, 36 + L, 29 + u, 41 + L, 39 + u, \"ABCD\", 7);", "trazo(g, 35 + L, 29 + u, 41 + L, 37 + u, \"efgh\", 6);", "g.poli([[21 + L, 26 + u], [35 + L, 25 + u], [36 + L * 0.5, 36]", "trazo(g, 39 + L, 39 + u, 44 + L, 46 + u, \"efgh\", 7);"]: r(a, "g.z(3); " + a)
r("g.linea(21, 27 + u, 37, 44, \"v\", 2).poli(", "Q.arnes(g, g.eq[2], L, u); g.z(3); g.linea(21, 27 + u, 37, 44, \"v\", 2).poli(")
r("/* cota: algunas anillas con nombre brillan */", "/* cota: algunas anillas con nombre brillan */ g.z(3);")
r("    for (const [h, f] of [[25, 23], [36, 37 + paso]]) {", "    g.z(4); for (const [h, f] of [[25, 23], [36, 37 + paso]]) {")
r(".set(f + 7, 57, \"D\").linea(f - 5, 59, f + 4, 59, \"u\"); }", ".set(f + 7, 57, \"D\").linea(f - 5, 59, f + 4, 59, \"u\"); Q.bota(g, g.eq[3], f + 2.5, 12); }")
# armas
tramo('lin(g, p(3), p(25), "B", 3);', 'g.set(...p(-5), "C");', "Q.ARMAS.Guerrero(g.z(1), p, g.eq[0]);")
tramo('lin(g, p(-20), p(22), "n", 2);', 'lin(g, p(13), p(15, -4), "n");', "Q.ARMAS.Mago(g.z(1), p, g.eq[0]);")
r("const [fx, fy] = p(28); g.mapa(fx - 2, fy - 3,", "const [fx, fy] = p(28); if (!g.eq[0]) g.mapa(fx - 2, fy - 3,")
tramo('lin(g, p(2), p(13), "C", 2);', 'if (!atras) g.set(...p(8, 1), "A");', "Q.ARMAS.Picaro(g.z(1), p, g.eq[0]);")
tramo('lin(g, p(-12), p(20), "v", 2);', 'g.set(...p(21), "4").set(...p(27), "C");', "Q.ARMAS.Paladin(g.z(1), p, g.eq[0]);")
tramo('lin(g, p(-14), p(24), "v", 2);', 'lin(g, p(20, -1), p(20, 2), "x");', "Q.ARMAS.Berserker(g.z(1), p, g.eq[0]);")
tramo('g.elipse(...p(9), 5.4, 5.4, "C")', '.linea(p(9)[0] - 3, p(9)[1], p(9)[0] + 3, p(9)[1], "4");', "Q.ARMAS.Alquimista(g.z(1), p, g.eq[0]);")
tramo('lin(g, p(-10), p(16), "v", 3);', 'g.set(...p(22, -1), "D").set(...p(23, -1), "C"); }', "Q.ARMAS.Cazadora(g.z(1), p, g.eq[0], tensa);")
r("brazo(g, 35 + L, 30 + u, ...p(9, 2), \"abcd\", { w: 5 });", "brazo(g, 35 + L, 30 + u, ...(g.eq[0] ? p(12, 0) : p(9, 2)), \"abcd\", { w: 5 });")
r("/* maza de cantero, detras */", "/* maza de cantero, detras */ g.z(1);")
tramo('lin(g, p(-6), p(3), "v", 3); lin(g, p(-6), p(3), "x");', 'lin(g, p(14, -2), p(14, 2), "C", 2);', "Q.ARMAS.Runista(g.z(1), p, g.eq[0]);")
r("g.contorno(); g.mapa(p(17)[0] - 1, p(17)[1] - 3,", "g.contorno(); const pc = p(g.eq[0] ? 23 : 17); g.mapa(pc[0] - 1, pc[1] - 3,")
r("cuerno = (pts, w) => { pts.forEach(", "cuerno = (pts, w) => { g.z(1); if (g.eq[0]) w = w.map((x, i) => x * (1 + g.eq[0] * 0.05 * (i / 16))); pts.forEach(")
r("g.elipse(x - w[i] * 0.25, y - w[i] * 0.35, w[i] * 0.45, w[i] * 0.4, 1); }); };", "g.elipse(x - w[i] * 0.25, y - w[i] * 0.35, w[i] * 0.45, w[i] * 0.4, 1); }); if (g.eq[0]) Q.ARMAS.Cantor(g, pts, w, g.eq[0]); };")
# detalles por rareza: [frente del casco, cima, hombro, pecho] y donde se pintan
DET = {"guerrero": ("[hx + 6, 7 + u], [hx + 1, 1 + u]", "[24 + L, 28 + u], [32 + L * 0.7, 35 + u]"), "mago": ("[hx + 4, 12 + u], [hx, 9 + u]", "[24 + L, 29 + u], [32 + L * 0.7, 34 + u]"),
 "picaro": ("[hx + 4, 8 + u], [hx - 1, 4 + u]", "[25 + L, 30 + u], [32 + L * 0.5, 37 + u]"), "paladin": ("[hx + 3, 9 + u], [hx + 1, 0 + u]", "[23 + L, 28 + u], [31 + L * 0.6, 41]"),
 "berserker": ("[hx + 1, 8 + u], [hx + 1, 4 + u]", "[22 + L, 27 + u], [32 + L * 0.7, 36 + u]"), "alquimista": ("[hx + 2, 10 + u], [hx - 1, 4 + u]", "[25 + L, 29 + u], [32 + L * 0.6, 37 + u]"),
 "cazadora": ("[hx + 2, 9 + u], [hx, 3 + u]", "[24 + L, 29 + u], [31 + L * 0.7, 35 + u]"), "runista": ("[hx - 2, 21 + u], [hx - 2, 10 + u]", "[25 + L, 39 + u], [34 + L * 0.6, 42 + u]"),
 "cantor": ("[hx + 4, 6 + u], [hx, 2 + u]", "[23 + L, 28 + u], [31 + L * 0.6, 37 + u]")}
REM = {'guerrero': 'cresta', 'mago': 'estrellas', 'picaro': 'antifaz', 'paladin': 'sol', 'berserker': 'astas', 'alquimista': 'vapor', 'cazadora': 'pluma', 'runista': 'vela', 'cantor': 'corona'}
for f, (c, h) in DET.items():
    i = s.index("  function " + f + "("); j = s.index("\n  }\n", i); t = s[i:j]; d = f"Q.casco(g, g.eq[1], {c}, \"{REM[f]}\"); Q.pechera(g, g.eq[2], {h}); "
    m = "    return cab(" if "    return cab(" in t else "    g.contorno();"; assert t.count(m) == 1, f; t = t.replace(m, "    " + d + "\n" + m); s = s[:i] + t + s[j:]
open(p, "w", encoding="utf-8").write(s)

p = "js/arte.js"; s = open(p, encoding="utf-8").read()
r("if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.p[y * this.w + x] = c; return this; }", "if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.p[y * this.w + x] = c; if (this.q) this.q[y * this.w + x] = this.pz; } return this; }\n    /* equipo visible: cada celda recuerda de que pieza es [1 arma, 2 casco, 3 pechera, 4 botas] */\n    vestir(eq) { this.eq = eq || [0, 0, 0, 0]; this.q = new Uint8Array(this.w * this.h); this.pz = 0; return this; }\n    z(n) { this.pz = n; return this; }")
r("matiz(x, y, d) { const r = RAMPA[this.get(x, y)]; if (r) this.set(x, y, r[0][Math.max(0, Math.min(3, r[1] + d))]); }", "matiz(x, y, d) { const r = RAMPA[this.get(x, y)]; if (!r) return; const a = this.pz; if (this.q) this.pz = this.q[(y + this.dy) * this.w + x + this.dx]; this.set(x, y, r[0][Math.max(0, Math.min(3, r[1] + d))]); this.pz = a; }")
r("  function lienzo(g, pal, modo = \"\", luz = 1, capa = \"\", aura = \"\") {", '''  /* color de cada rareza: comun acero, raro azul, epico morado, legendario oro. [medio, brillo] */
  const RAREZA = [null, ["#8e9aa8", "#dfe8ee"], ["#3f7fd8", "#9fd4ff"], ["#8f4fd0", "#e2b0ff"], ["#e08a24", "#ffe48a"]].map((x) => x && x.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
  const TELA = "abcdefghuvwxABCD5678mnop", FUERZA = [0, 0.22, 0.56, 0.58, 0.62];
  function lienzo(g, pal, modo = "", luz = 1, capa = "", aura = "", n = 0) {''')
r("const brilla = \"yzY90\";", "const brilla = \"yzY90@\";")
r("      let col = hex(P[c] || \"#ff00ff\"), al = 255; const k = (j * g.w + i) * 4, lum = (col[0] * 3 + col[1] * 6 + col[2]) / 2550;", '''      const k = (j * g.w + i) * 4, pz = g.q ? g.q[j * g.w + i] : 0, nv = pz ? g.eq[pz - 1] : 0; let col, al = 255;
      if ("@$%".includes(c)) { const [m, b] = RAREZA[nv || 1]; col = c === "@" ? b : c === "$" ? m : mez(m, [16, 14, 26], 0.45); } else col = hex(P[c] || "#ff00ff");
      let lum = (col[0] * 3 + col[1] * 6 + col[2]) / 2550;
      if (nv && TELA.includes(c)) { const [m] = RAREZA[nv], q = lum < 0.5 ? mez([16, 14, 26], m, 0.25 + lum * 1.5) : mez(m, [255, 246, 226], (lum - 0.5) * 1.5); col = mez(col, q, FUERZA[nv] * ("ABCDmnop".includes(c) || nv === 1 ? 1 : 0.62)); lum = (col[0] * 3 + col[1] * 6 + col[2]) / 2550; }
      if (nv === 4 && "ABCDmnop@$".includes(c) && (i + j * 2 + n * 9) % 36 < 2) col = mez(col, [255, 255, 240], 0.55); /* el oro legendario destella */''')
r("    const [fn, poses, luz, mat] = FIG[quien] || FIG.S,", "    const [base, traje] = quien.split(\"|\"), [fn, poses, luz, mat] = FIG[base] || FIG.S, eq = traje ? [...traje].map(Number) : null,")
r("(cache[k] = lienzo(fn(F[n]), estilo, modo, luz, mat || \"\", aura));", "(cache[k] = lienzo(fn(eq ? { ...F[n], eq } : F[n]), estilo, modo, luz, mat || \"\", aura, n));")
r("  const tiene = (q) => !!FIG[q];", "  const tiene = (q) => !!FIG[q.split(\"|\")[0]];")
# Nigromante
r("    const g = new Rejilla(60, 60), L = inclina, u = b;", "    const g = Object.assign(new Rejilla(96, 88), { dx: 14, dy: 26 }).vestir(o.eq), Q = window.MD_ARTE_EQUIPO, L = inclina, u = b;")
r("    g.poli([[17, 52], [23, 52], [24, 56], [17, 56]], \"j\")", "    g.z(4); g.poli([[17, 52], [23, 52], [24, 56], [17, 56]], \"j\")")
r("    /* tunica de sepulturero */\n", "    if (g.eq[3]) for (const f of [19, 28 + paso]) { g.poli([[f - 3, 45], [f + 3, 45], [f + 4, 53], [f + 7, 54], [f + 7, 56], [f - 3, 56]], \"v\").linea(f - 3, 55, f + 6, 55, \"u\"); g.dy -= 4; Q.bota(g, g.eq[3], f, 6); g.dy += 4; }\n    /* tunica de sepulturero */\n    g.z(3);\n")
r("    /* capucha raida, con la punta caida */\n", "    /* capucha raida, con la punta caida */\n    g.z(2);\n")
r("    g.linea(px, py, qx, qy, \"o\", 2).linea(px + 1, py, qx + 1, qy, \"m\", 1);", "    if (g.eq[0]) Q.ARMAS.Nigromante(g.z(1), px, py, qx, qy, g.eq[0]); else {\n    g.linea(px, py, qx, qy, \"o\", 2).linea(px + 1, py, qx + 1, qy, \"m\", 1);")
r("    g.set(px - 5, py - 6, \"p\"); g.set(px + 4, py - 5, \"p\");\n", "    g.set(px - 5, py - 6, \"p\"); g.set(px + 4, py - 5, \"p\"); }\n    g.z(3);\n")
r("    /* llama del alma, sin contorno */", "    /* llama del alma, sin contorno */ g.z(0);")
i = s.index("  function nigromante("); j = s.index("    g.contorno();", i); s = s[:j] + "    Q.casco(g, g.eq[1], [18 + L, 7 + u], [21 + L, 3 + u], \"cuernos\"); Q.pechera(g, g.eq[2], [24 + L, 26 + u], [26 + L * 0.8, 35 + u]);\n" + s[j:]
r("    return Object.assign(g, { ex: 24, ey: 56, orbe: [px, py - 5], saco: [20, 42] });", "    return Object.assign(g, { dx: 0, dy: 0, ex: 38, ey: 82, orbe: [px + 14, py + 21] });")
open(p, "w", encoding="utf-8").write(s)
