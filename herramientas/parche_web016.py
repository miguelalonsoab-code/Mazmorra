"""0.16: Las Criptas del Olvido [piso 2] en pixel art y una cara distinta para cada heroe. Se aplica una vez sobre la 0.15."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

# ------------------------------------------------------------------ caras
s = open("js/arte_heroes.js", encoding="utf-8").read()
i = s.index("  /* cara de tres cuartos"); j = s.index("  const en = (mx, my, ang)")
s = s[:i] + '''  /* cara de tres cuartos: x,y es el centro de la cabeza. Cada heroe elige forma, ojos, cejas, nariz y boca; el color de piel va en su "mat" */
  const FORMA = {
    normal: [[9, 3], [8, 8], [3, 11], [-4, 9]], cuadrada: [[9, 4], [9, 9], [5, 11], [-4, 11]], fina: [[8, 2], [6, 7], [3, 11], [-3, 8]],
    redonda: [[10, 4], [8, 9], [3, 11], [-5, 10]], angulosa: [[10, 1], [6, 7], [4, 11], [-3, 8]]
  };
  const OJOS = {
    normal: [["SS", "SD", "SS"], ["SS", "SD", "SS"]], grande: [["SSS", "DQS", "DQS"], ["SS", "QS", "QS"]], fino: [["SSS", "DQS"], ["SSS", "DQS"]],
    fiero: [["DDD", "DSD", "DDD"], ["DDD", "DSD", "DDD"]], sereno: [["jjj", "SSS", "DQS"], ["jjj", "SSS", "DQS"]], cansado: [["jjj", "SQS", "iii"], ["jj.", "SQ.", "ii."]],
    pestana: [["SSSS", "DQS.", "DQS."], ["SSS", "QS.", "QS."]], astuto: [["SS..", "DQSS"], ["SS..", "DQSS"]]
  };
  const NARIZ = { chica: [["l"], 2], normal: [["l.", "kl"], 1], grande: [["kl.", "kll", "jkk"], 1], rota: [["l..", "ll.", "kkl", "jjk"], -1], punta: [["l..", "kl.", "kkl"], 0], bola: [["ll.", "lll", "kkl", ".j."], 1] };
  const BOCA = { recta: ["iii"], seria: ["iiii", ".jj."], sonrisa: ["i..i", ".ii."], torcida: ["..ii", "ii.."], dientes: ["iiiii", "TiTiT", ".iii."], fina: [".ii"], risa: ["iiii", "RTTR", ".RR."] };
  function cara(g, x, y, { ojos = 1, ceja = "2", boca = 0, forma = "normal", ojo = "normal", cejas = "recta", nariz = "normal", labio = "recta" } = {}) {
    const f = FORMA[forma], n = NARIZ[nariz];
    g.poli([[x - 8, y - 8], [x + 6, y - 9], [x + 9, y - 3], ...f.map(([a, b]) => [x + a, y + b]), [x - 8, y + 3]], "k");
    g.tono([[x - 8, y - 8], [x - 3, y - 8], [x - 2, y + 2], [x + f[2][0] - 1, y + f[2][1]], [x + f[3][0], y + f[3][1]], [x - 8, y + 3]], -1).linea(x - 1, y + f[2][1] - 2, x + 5, y + f[2][1] - 2, -1);
    g.mapa(x + 8, y + n[1], n[0]);
    if (ojos) {
      const [a, b] = OJOS[ojo]; g.mapa(x - (a[0].length > 2 ? 1 : 0), y - 1, a).mapa(x + 5, y - 1, b);
      const c = (x0, y0, x1, y1) => g.linea(x0, y0, x1, y1, ceja);
      if (cejas === "enojo") { c(x - 2, y - 4, x + 2, y - 2); c(x + 5, y - 2, x + 8, y - 4); } else if (cejas === "gruesa") { c(x - 2, y - 3, x + 2, y - 3); c(x - 2, y - 4, x + 1, y - 4); c(x + 5, y - 3, x + 8, y - 3); c(x + 5, y - 4, x + 7, y - 4); }
      else if (cejas === "alta") { c(x - 1, y - 4, x + 2, y - 5); c(x + 5, y - 5, x + 7, y - 4); } else if (cejas === "picara") { c(x - 1, y - 3, x + 2, y - 2); c(x + 4, y - 4, x + 7, y - 5); } else if (cejas === "caida") { c(x - 2, y - 2, x + 1, y - 4); c(x + 5, y - 4, x + 8, y - 2); }
      else { c(x - 1, y - 3, x + 2, y - 3); c(x + 5, y - 3, x + 7, y - 3); }
    } else g.linea(x - 1, y, x + 1, y + 1, "S").linea(x + 5, y + 1, x + 7, y, "S");
    if (boca) g.mapa(x + 2, y + 5, ["RRRR", "RRRR", ".RR."]); else g.mapa(x + 2, y + 6, BOCA[labio]);
  }
''' + s[j:]
def r(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:110]); s = s.replace(a, b)
r("cara(g, hx + 1, 15 + u, { ojos, boca });", 'cara(g, hx + 1, 15 + u, { ojos, boca, forma: "cuadrada", ojo: "fino", cejas: "gruesa", nariz: "rota", labio: "seria" }); if (ojos) g.linea(hx + 6, 10 + u, hx + 8, 18 + u, "l"); /* cicatriz */ for (const [a, b] of [[2, 21], [4, 22], [6, 21], [8, 20], [0, 23], [3, 24], [6, 24]]) g.set(hx + a, b + u, "i"); /* barba de tres dias */')
r("g.poli([[hx - 5, 17 + u], [hx, 20 + u]", "g.poli([[hx - 5, 17 + u], [hx, 20 + u]") if s.count("g.poli([[hx - 5, 17 + u], [hx, 20 + u]") == 1 else None
s = s.replace("cara(g, hx + 1, 17 + u, { ojos, boca });\n    g.poli([[hx - 8, 10 + u]", 'cara(g, hx + 1, 17 + u, { ojos, boca, forma: "redonda", ojo: "grande", cejas: "alta", nariz: "chica", labio: "sonrisa" }); for (const [a, b] of [[0, 21], [2, 20], [3, 22], [7, 20], [8, 22]]) g.set(hx + a, b + u, "i"); /* pecas */\n    g.poli([[hx - 8, 10 + u]', 1)
r("cara(g, hx + 1, 17 + u, { ojos: ojos ? 2 : 0 });", 'cara(g, hx + 1, 17 + u, { ojos, ojo: "astuto", cejas: "picara", forma: "fina", nariz: "punta", ceja: "S" }); if (ojos) g.linea(hx + 1, 12 + u, hx + 1, 14 + u, "l");')
r("cara(g, hx + 1, 16 + u, { ojos, boca });", 'cara(g, hx + 1, 16 + u, { ojos, boca, forma: "fina", ojo: "sereno", cejas: "alta", nariz: "normal", labio: "fina", ceja: "S" }); g.set(hx + 2, 21 + u, "3").set(hx + 1, 20 + u, "3").set(hx + 3, 20 + u, "3"); /* tres puntos del Alba */')
r('cara(g, hx + 1, 16 + u, { ojos, ceja: "1", boca: 0 });', 'cara(g, hx + 1, 16 + u, { ojos, ceja: "1", boca: 0, forma: "cuadrada", ojo: "fiero", cejas: "enojo", nariz: "bola" });')
r("cara(g, hx + 1, 17 + u, { ojos, boca }); g.poli([[hx - 4, 10 + u]", 'cara(g, hx + 1, 17 + u, { ojos, boca, forma: "redonda", ojo: "pestana", cejas: "picara", nariz: "chica", labio: "torcida" }); g.mapa(hx - 1, 21 + u, ["ii.", ".ii"]).set(hx + 8, 13 + u, "i"); /* hollin */ g.poli([[hx - 4, 10 + u]')
r("cara(g, hx + 1, 17 + u, { ojos });", 'cara(g, hx + 1, 17 + u, { ojos, forma: "angulosa", ojo: "fino", cejas: "enojo", nariz: "punta", labio: "fina" });')
r('cara(g, hx + 1, 26 + u, { ojos, boca, nariz: 2 });', 'cara(g, hx + 1, 26 + u, { ojos, boca, forma: "redonda", ojo: "grande", cejas: "gruesa", nariz: "bola", labio: "risa" }); g.elipse(hx - 0.5, 30 + u, 2.4, 1.6, "l").set(hx - 1, 29 + u, "i").set(hx + 1, 30 + u, "i"); /* mejillas y pecas */')
i = s.index('.linea(hx + 1, 30 + u, hx + 2, 30 + u, "i").set(hx + 2, 28 + u, "l");'); k = s.rindex(' g.set(hx + 4', 0, i)
s = s[:k] + s[i + len('.linea(hx + 1, 30 + u, hx + 2, 30 + u, "i").set(hx + 2, 28 + u, "l");'):]
r('cara(g, hx + 1, 16 + u, { ojos, ceja: "7", nariz: 2 });', 'cara(g, hx + 1, 16 + u, { ojos, ceja: "8", ojo: "cansado", cejas: "caida", nariz: "bola" }); g.linea(hx - 3, 15 + u, hx - 4, 17 + u, "i").linea(hx - 3, 18 + u, hx - 4, 19 + u, "i"); /* arrugas */')
for clase, mat in {"Guerrero": 'ijkl: "#bd8960", Q: "#6b4a2c", ', "Mago": 'ijkl: "#e3b795", Q: "#4a8fd0", ', "Picaro": 'ijkl: "#b07c52", Q: "#7fc04a", ', "Paladin": 'ijkl: "#8b5a3e", Q: "#c98a2c", ', "Berserker": 'ijkl: "#d69c7c", ',
                   "Alquimista": 'ijkl: "#a56f48", Q: "#5a3a1c", ', "Cazadora": 'ijkl: "#c79a70", Q: "#e0a030", ', "Runista": 'ijkl: "#dda584", Q: "#3f9a92", ', "Cantor": 'ijkl: "#c08f74", Q: "#6f8fb0", '}.items():
    k = s.index(f"    {clase}: {{ fn:"); m = s.index("mat: { ", k) + 7; s = s[:m] + mat + s[m:]
open("js/arte_heroes.js", "w", encoding="utf-8").write(s)

# ------------------------------------------------------------------ enemigos de las Criptas
parche("js/arte.js", [
 ("    const { b = 0, L = 0, mano = [10, 32], filo = [2, 14], boca = 0, paso = 0, ojos = 1 } = o;\n    const g = new Rejilla(48, 56), u = b;",
  "    const { b = 0, L = 0, mano = [10, 32], filo = [2, 14], boca = 0, paso = 0, ojos = 1, arquero = 0, tensa = 0 } = o;\n    const g = new Rejilla(60, 58), u = b; g.dx = 10; g.dy = 2;\n    if (arquero) { g.poli([[29 + L, 18 + u], [35 + L, 17 + u], [37 + L, 36 + u], [31 + L, 37 + u]], \"v\").linea(29 + L, 18 + u, 34 + L, 17 + u, \"x\"); for (const d of [0, 2, 4]) g.linea(30 + L + d, 11 + u + (d % 4), 31 + L + d, 17 + u, \"n\").mapa(29 + L + d, 10 + u + (d % 4), [\"C\", \"C\"]); }"),
 ("    const [mx, my] = mano, [fx, fy] = filo;\n    g.linea(mx, my, fx, fy, \"B\", 3).linea(mx, my, fx, fy, \"C\", 1).linea(mx - 2, my - 3, mx + 4, my - 1, \"w\", 2).set((mx + fx) / 2, (my + fy) / 2, \"x\");\n",
  '''    const [mx, my] = mano, [fx, fy] = filo;
    if (arquero) { /* capucha comida por las polillas y arco largo */
      g.poli([[14 + L, 6 + u], [20 + L, -1 + u], [29 + L, 0 + u], [35 + L, 6 + u], [36 + L, 16 + u], [39 + L, 24 + u], [31 + L, 22 + u], [28 + L, 16 + u], [28 + L, 8 + u], [22 + L, 5 + u]], "b").tono([[16 + L, 4 + u], [21 + L, 0 + u], [28 + L, 1 + u], [23 + L, 4 + u]], 1).tono([[31 + L, 8 + u], [35 + L, 8 + u], [36 + L, 18 + u], [32 + L, 20 + u]], -1).set(33 + L, 12 + u, ".").set(37 + L, 22 + u, ".");
      const cx0 = mx - 1; for (let i = -15; i <= 15; i++) { const x = cx0 - 4 * Math.cos((i / 15) * 1.45); g.set(x, my + i, "w").set(x + 1, my + i, "v"); } const cu = tensa === 1 ? mx + 13 : mx; g.linea(cx0, my - 15, cu, my, "p").linea(cx0, my + 15, cu, my, "p");
      if (tensa !== -1) { g.linea(cu, my, mx - 9, my, "o").mapa(mx - 11, my - 1, [".D", "DC", ".D"]).mapa(cu - 1, my - 1, ["R.R", "...", "R.R"]); }
      g.linea(29 + L, 24 + u, cu, my, "n", 2).elipse(cu + 1, my, 2, 2, "o");
    } else g.linea(mx, my, fx, fy, "B", 3).linea(mx, my, fx, fy, "C", 1).linea(mx - 2, my - 3, mx + 4, my - 1, "w", 2).set((mx + fx) / 2, (my + fy) / 2, "x");
'''),
 ("    return Object.assign(g, { ex: 24, ey: 53 });\n  }\n", '''    return Object.assign(g, { dx: 0, dy: 0, ex: 34, ey: 55 });
  }

  /* ---------- Nigromante del Culto de la Ceniza: mascara de hueso, ropajes negros con hilo de plata y un incensario de brasas. Mira a la izquierda ---------- */
  function cultista(o = {}) {
    const { b = 0, L = 0, mano = [16, 32], alto = 30, sway = 0, brasa = 0, ojos = 1, vuelo = 0 } = o, g = new Rejilla(72, 74), u = b; g.dx = 8; g.dy = 10;
    /* cola del manto, en jirones, sin tocar el suelo */
    g.poli([[26 + L, 24 + u], [40 + L, 25 + u], [45, 40], [50 + vuelo, 54], [46 + vuelo, 58], [42, 55], [39, 60], [34, 56], [30, 60], [26, 56], [21, 59], [18, 54], [22, 40]], "b").tono([[36 + L, 25 + u], [40 + L, 25 + u], [45, 40], [50 + vuelo, 54], [46 + vuelo, 58], [41, 54], [38, 40]], -1).tono([[26 + L, 24 + u], [29 + L, 24 + u], [26, 40], [22, 58], [18, 54], [22, 40]], 1);
    g.linea(31, 36, 29, 56, -1).linea(36, 36, 38, 57, -1).linea(33, 40, 34, 54, 1);
    /* estola con el simbolo de la ceniza bordado en plata */
    g.poli([[27 + L, 26 + u], [34 + L, 26 + u], [34, 50], [31, 53], [28, 50]], "f").linea(27 + L, 26 + u, 28, 50, "D").linea(34 + L, 26 + u, 34, 50, "C"); g.mapa(28, 34, [".9.9.", "9.9.9", ".999.", "..9..", ".9.9."]).mapa(29, 44, ["C.C", ".D.", "C.C"]);
    /* brazo de alla, alzado */
    const [mx, my] = [mano[0], mano[1] + u];
    g.poli([[36 + L, 28 + u], [42 + L, 27 + u], [48 + L, 36 + u], [46 + L, 42 + u], [41 + L, 40 + u]], "c").elipse(47 + L, 38 + u, 2.2, 2.2, "n").linea(47 + L, 39 + u, 50 + L, 41 + u, "o").linea(47 + L, 40 + u, 49 + L, 43 + u, "o");
    /* capucha y mascara de hueso con cuernos cortos */
    g.poli([[20 + L, 14 + u], [22 + L, 5 + u], [30 + L, 0 + u], [38 + L, 3 + u], [42 + L, 11 + u], [43 + L, 22 + u], [39 + L, 29 + u], [28 + L, 30 + u], [22 + L, 26 + u]], "b").tono([[23 + L, 5 + u], [30 + L, 1 + u], [36 + L, 3 + u], [30 + L, 5 + u], [25 + L, 8 + u]], 1).tono([[37 + L, 6 + u], [42 + L, 11 + u], [43 + L, 22 + u], [39 + L, 29 + u], [35 + L, 28 + u]], -1).linea(22 + L, 6 + u, 21 + L, 16 + u, "D").linea(24 + L, 4 + u, 30 + L, 1 + u, "C");
    g.poli([[20 + L, 10 + u], [24 + L, 6 + u], [31 + L, 7 + u], [34 + L, 13 + u], [32 + L, 20 + u], [27 + L, 27 + u], [22 + L, 26 + u], [18 + L, 19 + u]], "o").tono([[28 + L, 7 + u], [31 + L, 7 + u], [34 + L, 13 + u], [32 + L, 20 + u], [27 + L, 27 + u], [25 + L, 26 + u], [29 + L, 18 + u]], -1).tono([[20 + L, 10 + u], [24 + L, 7 + u], [27 + L, 7 + u], [22 + L, 12 + u]], 1);
    g.mapa(19 + L, 13 + u, ["KKK..KKKK", "KKK..KKKK", ".KK...KK."]); if (ojos) g.mapa(20 + L, 14 + u, ["9....9"]); g.linea(22 + L, 18 + u, 22 + L, 20 + u, "m"); for (const d of [21, 23, 25, 27]) g.linea(d + L, 22 + u, d + L, 25 + u, "l".replace("l", "m")); g.linea(20 + L, 23 + u, 28 + L, 23 + u, "n").linea(30 + L, 9 + u, 28 + L, 13 + u, "m");
    g.poli([[21 + L, 9 + u], [16 + L, 5 + u], [15 + L, -1 + u], [19 + L, 3 + u], [24 + L, 7 + u]], "n").linea(16 + L, 4 + u, 16 + L, 0 + u, "p").poli([[30 + L, 6 + u], [34 + L, 1 + u], [34 + L, -5 + u], [37 + L, 0 + u], [34 + L, 7 + u]], "n").linea(35 + L, 0 + u, 35 + L, -4 + u, "o");
    /* incensario colgado del baculo */
    const top = my - alto; g.linea(mx, top, mx, my + 22, "a", 2).linea(mx, top, mx, my + 22, "c").linea(mx - 6, top, mx + 1, top, "C", 1).linea(mx - 6, top + 1, mx, top + 1, "B"); const qx = mx - 6 + sway; g.linea(mx - 6, top + 1, qx, top + 7, "C"); g.poli([[qx - 3, top + 8], [qx + 3, top + 8], [qx + 4, top + 12], [qx + 2, top + 16], [qx - 2, top + 16], [qx - 4, top + 12]], "B").linea(qx - 3, top + 8, qx + 2, top + 8, "D").mapa(qx - 2, top + 10, ["9.9.9", ".999."]).linea(qx - 3, top + 15, qx + 2, top + 15, "A");
    g.poli([[27 + L, 27 + u], [32 + L, 31 + u], [mx + 6, my + 5], [mx + 1, my + 4], [mx + 2, my - 3]], "c").tono([[30 + L, 31 + u], [mx + 6, my + 5], [mx + 1, my + 4], [mx + 3, my + 1]], -1).linea(mx + 2, my - 3, mx + 1, my + 4, "D").elipse(mx + 0.5, my, 2.2, 2.4, "o").set(mx - 1, my - 1, "p");
    g.contorno(); g.mapa(qx - 1, top + 2, [["..9", ".9.", "9.."], ["9..", ".9.", "..9"], [".9.", "..9", ".9."]][brasa % 3]);
    return Object.assign(g, { dx: 0, dy: 0, ex: 40, ey: 69 });
  }
'''),
 ('    g.linea(24 + L, 20 + u, 24, 37, "n", 2);\n', '    g.linea(24 + L, 20 + u, 24, 37, "n", 2);\n    if (!arquero) { const ex = 36 + L, ey = 33 + u; g.elipse(ex, ey, 7.6, 8.8, "B").elipse(ex, ey, 6, 7.2, "v").elipse(ex - 1.5, ey - 1.5, 3.6, 4.4, 1).linea(ex, ey - 6, ex, ey + 5, "u").mapa(ex - 2, ey - 3, ["C.C.C", "CCCCC", ".CCC."]).set(ex - 4, ey + 4, "u").set(ex + 3, ey - 5, "."); } /* escudo gastado con la corona de Valdren */\n'),
 ("  const MIM = {", '''  const ARQ = de({ quieto: [{ mano: [8, 30] }, { b: 1, mano: [8, 30] }, { b: 1, mano: [8, 30] }, { mano: [8, 30] }], carga: [{ L: 1, mano: [7, 24], tensa: 1 }], golpe: [{ L: -1, mano: [6, 24], tensa: -1, boca: 1, paso: 2 }], herido: [{ L: 3, b: 1, mano: [12, 34], ojos: 0, boca: 1 }] }, { arquero: 1 });
  const CUL = { quieto: [{}, { b: 1, sway: 1, brasa: 1, vuelo: 1 }, { b: 2, sway: 0, brasa: 2, vuelo: 2 }, { b: 1, sway: -1, brasa: 1, vuelo: 1 }], carga: [{ L: 2, mano: [20, 27], sway: 3 }], golpe: [{ L: -3, mano: [10, 28], sway: -4, brasa: 1, vuelo: 4 }], invoca: [{ b: -2, mano: [15, 22], vuelo: 3 }, { b: -3, mano: [15, 22], vuelo: 4, brasa: 2 }], herido: [{ L: 4, b: 2, mano: [20, 34], sway: 3, ojos: 0 }] };
  const MIM = {'''),
 ("S: [esqueleto, ESQ, -1],", "S: [esqueleto, ESQ, -1], SA: [esqueleto, ARQ, -1, { abcd: \"#5a6a52\" }], N: [cultista, CUL, -1, { abcd: \"#4a4458\", efgh: \"#6a2f34\", 9: \"#ff9a4a\" }],"),
])

# ------------------------------------------------------------------ motor: solo avisos para la escena
parche("js/motor.js", [
 ("const fxHorda = (s, t, e, a) => { if (s.fx) s.fx.push({ i: -1, t, de: s.combate.enemigos.indexOf(e), a }); };", "const fxHorda = (s, t, e, a, extra) => { if (s.fx) s.fx.push({ i: -1, t, de: s.combate.enemigos.indexOf(e), a, ...extra }); };"),
 ("    let fis = 0, arq = 0, nBase = 0, nCham = 0;\n", "    let fis = 0, arq = 0, nBase = 0, nCham = 0, cargado = 0;\n"),
 ("arq += e.atk * 2; e.estados.apunta = 0;", "arq += e.atk * 2; cargado = 1; e.estados.apunta = 0;"),
 ("{ e.estados.apunta = 1; log.push({ t: \"enemigo\", m: `${e.nombre} tensa el arco y apunta.` }); }", "{ e.estados.apunta = 1; fxHorda(s, \"apunta\", e, -1); log.push({ t: \"enemigo\", m: `${e.nombre} tensa el arco y apunta.` }); }"),
 ("      const f0 = fis, a0 = arq;\n      unEnemigo(e);\n", "      const f0 = fis, a0 = arq;\n      cargado = 0;\n      unEnemigo(e);\n"),
 ("          fxHorda(s, \"ataca\", e, b);\n", "          fxHorda(s, \"ataca\", e, b, cargado ? { c: 1 } : null);\n"),
 ("      c.enemigos.filter((e) => e.hp > 0 && e.tipo === \"N\").forEach(() => {\n", "      c.enemigos.filter((e) => e.hp > 0 && e.tipo === \"N\").forEach((nigro) => {\n"),
 ("          muerto.hp = div(muerto.max, 2);\n          log.push({ t: \"enemigo\", m: `El Nigromante levanta", "          muerto.hp = div(muerto.max, 2);\n          fxHorda(s, \"revive\", nigro, c.enemigos.indexOf(muerto));\n          log.push({ t: \"enemigo\", m: `El Nigromante levanta"),
 ("            hc.venenoPj = 3;\n            log.push({ t: \"malo\", m: `Un ${p.tipo_en} te envenena", "            hc.venenoPj = 3;\n            fxHorda(s, \"envenena\", vivos(s).find((e) => e.tipo === \"B\"), activoDe(s));\n            log.push({ t: \"malo\", m: `Un ${p.tipo_en} te envenena"),
])

# ------------------------------------------------------------------ escena: la cripta y sus ataques
parche("js/escena.js", [
 ("  const ZONAS = [1];", "  const ZONAS = [1, 2];"),
 ('B2: "S", X: "M" };', 'B2: "S", A2: "SA", N2: "N", N4: "N", X: "M" };'),
 ("  const ALTURA = { G: 48, GC: 54, L: 28, LS: 18, M: 40, S: 54 };", "  const ALTURA = { G: 48, GC: 54, L: 28, LS: 18, M: 40, S: 54, SA: 56, N: 66 };"),
 ("    c.luz = [m, 22]; return c;\n", "    c.luces = [[m, 22]]; return c;\n"),
 ("    c.luz = [Math.round(w / 2 - 34), 16]; return c;\n", "    c.luces = [[Math.round(w / 2 - 34), 16]]; return c;\n"),
 ("    llama(...fondo.luz);\n", "    fondo.luces.forEach((l) => llama(...l));\n"),
 ("  function llama(x, y) {\n", "  /* tono: naranja en la mina, verde de cripta */\n  const FUEGO = { mina: [\"255,140,50\", \"#d9482b\", \"#f08a35\", \"#ffd76a\", \"#6f4d35\"], cripta: [\"90,220,150\", \"#1f7a55\", \"#4fd08a\", \"#d8ffe0\", \"#dacba8\"] };\n  function llama(x, y, tono = \"mina\") {\n    const [luz, c0, c1, c2, palo] = FUEGO[tono];\n"),
 ("cx.fillStyle = \"rgba(255,140,50,.06)\";", "cx.fillStyle = `rgba(${luz},.06)`;"),
 ("    px(x - 1, y + 2, \"#6f4d35\", 3, 5); px(x - 3, y + 3, \"#7d8590\", 7, 2); px(x - 2, y, \"#d9482b\", 5, 3); px(x - 1, y - 3 - (v > 0), \"#f08a35\", 3, 5); px(x + (v > 1), y - 6 - (v < 0), \"#f08a35\", 1, 3); px(x - 1, y - 1, \"#ffd76a\", 3, 3);\n", "    px(x - 1, y + 2, palo, 3, 5); if (tono === \"mina\") px(x - 3, y + 3, \"#7d8590\", 7, 2); px(x - 2, y, c0, 5, 3); px(x - 1, y - 3 - (v > 0), c1, 3, 5); px(x + (v > 1), y - 6 - (v < 0), c1, 1, 3); px(x - 1, y - 1, c2, 3, 3);\n"),
 ("v: 800, c: \"#f0a040\" });\n  }\n", "v: 800, c: c1 });\n  }\n"),
 ("  function fondoTienda(w, h) {\n", r'''  /* Las Criptas del Olvido: estantes de craneos, la reja del osario, velas verdes y el estandarte del Culto */
  function fondoCripta(w, h, abismo) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(13), s = SUELO - 18, m = Math.round(w / 2 - 4);
    const C = { junta: "#10181a", pared: ["#1e292b", "#222e30", "#273436", "#1b2527"], alza: "#33444400".slice(0, 7), hondo: "#0a0f10", losa: "#2c3634", losa2: "#232c2b", canto: "#46544f", hueso: ["#7f8474", "#9b9f8b", "#5f6558"] };
    r(C.junta, 0, 0, w, s); for (let y = -2, f = 0; y < s; y += 14, f++) for (let a = -((f * 13) % 23) - 3; a < w;) { const an = Math.round(19 + rnd() * 12); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 13); r(C.alza, a, y, an - 2, 1); r(C.junta, a + an - 2, y + 12, 1, 1); if (rnd() < 0.3) { r(C.junta, a + 4 + rnd() * 8, y + 3, 1, 4); r(C.junta, a + 5 + rnd() * 8, y + 7, 1, 3); } if (rnd() < 0.2) r("#2f4638", a + 1, y, an * 0.5, 1); a += an; }
    const craneo = (a, b, k, suelto) => { const [o, p, q] = C.hueso; if (suelto) { r("#0c1213", a - 1, b, 8, 4); r("#0c1213", a, b - 1, 6, 8); } else r("#0c1213", a - 1, b - 1, 8, 8); r(k ? p : o, a, b, 6, 4); r(k ? p : o, a + 1, b + 4, 4, 2); r(p, a + 1, b, 3, 1); r("#0c1213", a + 1, b + 2, 1, 2); r("#0c1213", a + 4, b + 2, 1, 2); r(q, a + 2, b + 5, 1, 1); };
    /* nichos con estantes */
    for (const [a, an] of [[4, 40], [w - 46, 40]]) { r("#0c1213", a - 2, 26, an + 4, 50); r(C.canto, a - 3, 24, an + 6, 2); r(C.canto, a - 3, 24, 2, 52); r("#1a2324", a + an + 1, 26, 2, 50); for (const y of [36, 49, 62]) { r(C.canto, a - 1, y + 6, an + 2, 1); r("#1a2324", a - 1, y + 7, an + 2, 1); for (let k = 0; k < 5; k++) if (rnd() < 0.86) craneo(a + 1 + k * 8, y, rnd() < 0.5); } r("#1a2324", a - 1, 74, an + 2, 2); }
    /* reja del osario, con luz al fondo */
    const an = 24, ar = 30; for (let y = ar; y < s; y++) { const e = y < ar + 14 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 14 - y) / 14) ** 2)) * an) : an; r(C.canto, m - e - 4, y, e * 2 + 8, 1); r("#33413e", m - e - 2, y, e * 2 + 4, 1); r(C.hondo, m - e, y, e * 2, 1); if (y > ar + 12) { r("#0f1f1a", m - e + 5, y, e * 2 - 10, 1); if (y > ar + 24) r("#143026", m - e + 11, y, e * 2 - 22, 1); } }
    for (let a = -an + 3; a < an; a += 6) { r("#3c4648", m + a, ar + 6, 2, s - ar - 6); r("#5d6a6c", m + a, ar + 6, 1, s - ar - 6); } for (const y of [ar + 18, ar + 40]) { r("#3c4648", m - an, y, an * 2, 2); r("#5d6a6c", m - an, y, an * 2, 1); } r("#e2a43b", m - 2, ar + 28, 4, 5); r("#8a6a2c", m - 2, ar + 32, 4, 1); r("#14121c", m - 1, ar + 30, 1, 2);
    craneo(m - 3, ar - 7, 1, 1);
    /* estandarte de la ceniza */
    const b = Math.round(m + an + 14); if (b + 14 < w - 48) { r("#6f4d35", b - 2, 22, 17, 2); r("#4a1f24", b, 24, 13, 36); r("#6a2f34", b, 24, 3, 36); for (let k = 0; k < 13; k += 3) r("#4a1f24", b + k, 60, 2, 2 + ((k * 7) % 5)); for (const [p, q] of [[3, 34], [9, 34], [5, 36], [7, 36], [6, 38], [6, 39], [5, 41], [7, 41]]) r("#c9a27a", b + p, q, 1, 2); }
    /* telaranas */
    for (const [a, d] of [[0, 1], [w - 1, -1]]) for (let k = 0; k < 4; k++) { x.fillStyle = "rgba(190,205,200,.22)"; for (let q = 0; q < 22 - k * 3; q++) x.fillRect(a + d * Math.round(q * (0.35 + k * 0.28)), Math.round(q * (1.1 - k * 0.26)), 1, 1); }
    /* losas del suelo, una tumba abierta y huesos */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#1b2322", 0, s + 1, w, 2); for (let y = s + 9, f = 0; y < h; y += 10, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 17) % 31; a < w; a += 31) r(C.losa2, a, y - 9, 1, 9); } for (let i = 0; i < w * 0.5; i++) r(rnd() < 0.6 ? C.losa2 : "#38433f", rnd() * w, s + 3 + rnd() * (h - s - 4), 1 + rnd() * 3, 1);
    for (const [a, d] of [[w * 0.3, s + 7], [w * 0.78, s + 30], [w * 0.52, s + 34]]) { r(C.hueso[0], a, d, 7, 1); r(C.hueso[1], a - 1, d - 1, 2, 1); r(C.hueso[1], a + 6, d - 1, 2, 1); r(C.hueso[1], a - 1, d + 1, 2, 1); r(C.hueso[1], a + 6, d + 1, 2, 1); } craneo(Math.round(w * 0.46), h - 9, 1, 1);
    /* velas al pie de la reja */
    for (const a of [m - an - 9, m + an + 6]) { r("#14121c", a - 2, s - 14, 7, 15); r("#dacba8", a, s - 11, 3, 10); r("#f6ecd0", a, s - 11, 1, 10); r("#8a7a62", a - 1, s - 2, 5, 2); }
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    c.luces = [[m - an - 8, s - 13, "cripta"], [m + an + 7, s - 13, "cripta"]]; c.niebla = true; return c;
  }
  /* niebla baja que se arrastra por el suelo */
  function niebla() { for (let k = 0; k < 7; k++) { const a = quieto ? 0 : t / (90 + k * 14), x = ((k * 47 + a * (k % 2 ? 1 : -1)) % (W + 80) + W + 80) % (W + 80) - 40, y = SUELO + 9 + (k % 3) * 4; cx.fillStyle = "rgba(150,190,175,.07)"; cx.fillRect(Math.round(x - 24), y, 48, 4); cx.fillRect(Math.round(x - 16), y - 2, 32, 8); } }
  const FONDO = { 1: fondoMina, 2: (...a) => fondoCripta(...a) };
  function fondoTienda(w, h) {
'''),
 ("k = [w, h, md, abismo].join();", "k = [w, h, md, abismo, zona].join();"),
 ("  function preparar(nodo, md, graficos, abismo) {\n", "  function preparar(nodo, md, graficos, abismo, zona = 1) {\n"),
 ("fondoTienda(w, h) : fondoMina(w, h, abismo);", "fondoTienda(w, h) : FONDO[zona](w, h, abismo);"),
 ("preparar(nodo, \"combate\", op.graficos, s.piso > 5);", "preparar(nodo, \"combate\", op.graficos, s.piso > 5, ((s.piso - 1) % 5) + 1);"),
 ("    parts = parts.filter((p) => { p.v -= dt;", "    if (fondo.niebla && modo === \"combate\") niebla();\n    parts = parts.filter((p) => { p.v -= dt;"),
 # el arquero que apunta se queda con el arco tenso y una mira sobre el heroe
 ("atr: e.atrapado > 0, marca: e.marca > 0 }", "atr: e.atrapado > 0, marca: e.marca > 0, apunta: !!(e.estados && e.estados.apunta) }"),
 ("Object.assign(enemigos[i] || actor({}), e, { pose: \"quieto\",", "Object.assign(enemigos[i] || actor({}), e, { pose: e.apunta ? \"carga\" : \"quieto\","),
 ("afect.forEach((e) => { if (e.pose === \"herido\") e.pose = \"quieto\"; });", "afect.forEach((e) => { if (e.pose === \"herido\") e.pose = e.apunta ? \"carga\" : \"quieto\"; });"),
 ("    if (e.marca) {", "    if (e.apunta) { const p = Math.floor(t / 220) % 2; px(x - 1, y - alto - 8, \"#14121c\", 4, 9); px(x, y - alto - 7, p ? \"#ff5a4a\" : \"#ffd76a\", 2, 4); px(x, y - alto - 2, p ? \"#ff5a4a\" : \"#ffd76a\", 2, 2); }\n    if (e.marca) {"),
 ("      if (v.t === \"bomba\") {", '''      if (v.t === "apunta") { e.pose = "carga"; e.apunta = true; ef("onda", e.x - 6, e.y - 34, 420, { c: ["#ff5a4a", "#ffd76a"], r: 14, p: 1 }); await espera(n, 260); return; }
      if (v.t === "revive") {
        const m = enemigos[v.a]; e.pose = "invoca"; await espera(n, 180); if (m) { ef("onda", m.x, m.y + 1, 700, { c: ["#ff9a4a", "#ffd76a"], r: 24, p: 0.28 }); ef("onda", m.x, m.y + 1, 700, { c: ["#ff9a4a", "#ffd76a"], r: 18, p: 0.28, tras: 200 }); m.ver = true; m.hp = Math.round(m.max / 2); m.corte = 1; m.pose = "quieto"; await mover(n, 620, (q) => { m.corte = 1 - q; if (Math.random() < 0.5) parts.push({ x: m.x + azar(-14, 14), y: m.y, vx: 0, vy: azar(-44, -14), v: 600, c: Math.random() < 0.5 ? "#6b6f7c" : "#ff9a4a", n: 2 }); }); m.corte = 0; } e.pose = "quieto"; return;
      }
      if (v.t === "envenena") { const h = heroes[v.a]; if (h) { ef("onda", h.x, h.y - 26, 420, { c: ["#8fd16f", "#d8ffc0"], r: 18, p: 1 }); for (let i = 0; i < 12; i++) parts.push({ x: h.x + azar(-12, 12), y: h.y - azar(6, 40), vx: 0, vy: azar(-26, -8), v: azar(400, 800), c: "#8fd16f", n: 2 }); } await espera(n, 200); return; }
      if (v.t === "bomba") {'''),
 ("      e.pose = \"carga\"; await mover(n, 120, (q) => { e.dx = 5 * q; });", '''      if (e.spr === "SA" || e.spr === "N") { /* a distancia: flecha o brasa del incensario */
        const flecha = e.spr === "SA"; e.pose = "carga"; await espera(n, e.apunta || v.c ? 60 : 190); e.pose = "golpe"; e.apunta = false; const p = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9, c: v.c }; efs.push(p); const x0 = e.x - (flecha ? 26 : 30), y0 = e.y - (flecha ? 31 : 46), y1 = ty - 28;
        await mover(n, flecha ? 150 : 260, (q) => { p.x = x0 + (tx - x0) * q; p.y = y0 + (y1 - y0) * q - (flecha ? 0 : Math.sin(q * 3.14) * 10); p.que = flecha ? "flecha" : "brasa"; }); p.dur = 0;
        if (v.c) { tiembla = 5; chispas(tx, y1, ["#ffd76a", "#ffffff"], 16, 90, 120); } else if (!flecha) chispas(tx, y1, ["#ff9a4a", "#6b6f7c"], 14, 60, 60);
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 10); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 140); e.pose = "quieto"; return;
      }
      e.pose = "carga"; await mover(n, 120, (q) => { e.dx = 5 * q; });'''),
 ("    runa(x, y, c) {", '''    flecha(x, y, c) { px(x - 8, y, c ? "#ffd76a" : "#b3a284", 16); px(x - 11, y - 1, "#dfe2da", 4, 3); px(x + 7, y - 1, "#8a3a3a", 3, 3); if (c) { px(x - 8, y + 1, "#e2a43b", 16); parts.push({ x: x + 8, y, vx: 20, vy: azar(-8, 8), v: 260, c: "#ffd76a", n: 2 }); } },
    brasa(x, y) { px(x - 3, y - 3, "#4a4458", 7, 7); px(x - 2, y - 2, "#d9482b", 5, 5); px(x - 1, y - 1, "#ffd76a", 3, 3); parts.push({ x: x + azar(0, 5), y: y + azar(-3, 3), vx: 12, vy: -12, v: 380, c: Math.random() < 0.5 ? "#6b6f7c" : "#ff9a4a", n: 2 }); },
    runa(x, y, c) {'''),
])
s = open("js/ui.js", encoding="utf-8").read()
for a, b in [("Versión web 0.15", "Versión web 0.16"), ("Por ahora el pixel art está en el piso 1 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 2 a 5 siguen con los dibujos de texto.", "Por ahora el pixel art está en los pisos 1 y 2 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 3 a 5 siguen con los dibujos de texto.")]:
    assert s.count(a) == 1, a; s = s.replace(a, b)
open("js/ui.js", "w", encoding="utf-8").write(s)
parche("sw.js", [("mazmorra-web-0.15", "mazmorra-web-0.16")])
