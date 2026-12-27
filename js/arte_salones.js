/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - Los Salones de Guerra en pixel art [0.17]: Orco, Chaman Orco, Ladron y Gorrash.
 * Miran a la izquierda. Mismas letras de material que arte_heroes.js; qrst es la piel de orco. */
window.MD_ARTE_SALONES = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: orbe && [orbe[0] + dx, orbe[1] + dy] }); };
  const en = (mx, my, ang) => { const a = (ang * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (d, l = 0) => [mx + c * d - s * l, my + s * d + c * l]; };
  const lin = (g, p, q, c, w = 1) => { const [a, b] = p, [d, e] = q, v = Math.abs(d - a) < Math.abs(e - b); for (let k = 0; k < w; k++) g.linea(a + (v ? k : 0), b + (v ? 0 : k), d + (v ? k : 0), e + (v ? 0 : k), c); };
  function trazo(g, x0, y0, x1, y1, R, w) {
    const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / d) * (w / 2), ny = ((x1 - x0) / d) * (w / 2), s = ny >= 0 ? 1 : -1;
    g.poli([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], R[2]);
    g.tono([[x0 + nx * s, y0 + ny * s], [x1 + nx * s, y1 + ny * s], [x1 + nx * s * 0.2, y1 + ny * s * 0.2], [x0 + nx * s * 0.2, y0 + ny * s * 0.2]], -1);
  }
  /* brazo musculoso con codo, muneca de cuero y puno */
  function brazo(g, sx, sy, mx, my, R, w, puno, mano = R) {
    const cx = (sx + mx) / 2 + 1.5, cy = Math.max((sy + my) / 2 + w * 0.45, Math.min(sy, my) + 2); trazo(g, sx, sy, cx, cy, R, w); trazo(g, cx, cy, mx, my, R, w - 1); g.elipse(cx, cy, w / 2 - 0.3, w / 2 - 0.3, R[2]).elipse(sx, sy, w / 2 + 0.6, w / 2 + 0.6, R[2]).elipse(sx - 1, sy - 1, w / 4, w / 4, 1);
    if (puno) { const d = Math.hypot(mx - cx, my - cy) || 1; g.elipse(mx - ((mx - cx) / d) * w * 0.6, my - ((my - cy) / d) * w * 0.6, w / 2 + 0.4, w / 2 + 0.4, puno); }
    g.elipse(mx, my, w * 0.5, w * 0.48, mano[2]).linea(mx - w * 0.3, my + w * 0.3, mx + w * 0.3, my + w * 0.3, mano[0]).set(mx - 1, my - w * 0.3, mano[3]);
  }

  /* ---------- Orco y Chaman Orco ---------- */
  function orco(o = {}) {
    const { b = 0, L = 0, mano = [13, 41], ang = -112, boca = 0, ojos = 1, paso = 0, chaman = 0, brillo = 0, vuelo = 0 } = o;
    const g = Object.assign(new Rejilla(96, 92), { dx: 20, dy: 24 }), u = b, S = "qrst", hx = 25 + L;
    if (chaman) g.poli([[28 + L, 24 + u], [48 + L, 23 + u], [54, 40], [59 + vuelo, 60], [54 + vuelo, 58], [50, 64], [45, 59], [40, 64], [30, 56]], "v").tono([[42 + L, 24 + u], [48 + L, 23 + u], [54, 40], [58 + vuelo, 57], [49, 58], [46, 40]], -1).linea(47, 34, 51, 54, "u").linea(51, 44, 55 + vuelo, 52, "w");
    brazo(g, 46 + L, 31 + u, 52 + L * 0.5, 45 + u, S, 8, "v");
    /* piernas macizas y botas de piel */
    g.poli([[36, 46], [48, 46], [50, 61], [38, 61]], "f").tono([[43, 46], [48, 46], [50, 61], [44, 61]], -1).poli([[37, 57], [50, 57], [51, 65], [34, 65]], "6").linea(35, 64, 50, 64, "5").linea(39, 58, 41, 61, "7").linea(45, 58, 46, 61, "7");
    g.poli([[22, 46], [36, 46], [34 - paso, 61], [21 - paso, 61]], "g").tono([[30, 46], [36, 46], [34 - paso, 61], [29 - paso, 61]], -1).poli([[20 - paso, 57], [35 - paso, 57], [35 - paso, 65], [15 - paso, 65], [16 - paso, 62]], "7").linea(16 - paso, 64, 34 - paso, 64, "5").linea(22 - paso, 58, 23 - paso, 61, "8").linea(29 - paso, 58, 29 - paso, 61, "6");
    /* torso ancho, panza y correas */
    g.poli([[20 + L, 27 + u], [48 + L, 25 + u], [51 + L * 0.6, 37], [47, 50], [23, 50], [18 + L * 0.6, 38]], "s").tono([[41 + L, 26 + u], [48 + L, 25 + u], [51 + L * 0.6, 37], [47, 50], [38, 50], [43, 38]], -1);
    g.elipse(28 + L * 0.8, 34 + u, 7, 4.6, 1).elipse(41 + L * 0.8, 34 + u, 5, 4, 1).linea(23 + L * 0.8, 38 + u, 46 + L * 0.7, 38 + u, -1).elipse(31, 45, 7, 4.5, 1).set(30, 45, "q").linea(38 + L * 0.7, 40, 43, 44, "i").linea(40 + L * 0.7, 40, 44, 43, "i");
    if (chaman) { for (let i = 0; i < 9; i++) { const x = 21 + i * 3 + L * 0.8, y = 30 + u + Math.sin((i / 8) * 3.14) * 9; g.linea(x, y, x, y + 3 + (i % 2), i % 3 ? "o" : "p"); } g.linea(29 + L, 28 + u, 26 + L * 0.6, 44, "9").linea(38 + L, 28 + u, 41 + L * 0.6, 43, "9"); }
    else { g.linea(24 + L, 27 + u, 45, 46, "v", 3).linea(24 + L, 27 + u, 45, 46, "w"); g.set(30 + L * 0.7, 33 + u, "D").set(36 + L * 0.5, 38 + u, "D"); }
    g.poli([[21, 47], [48, 46], [49, 51], [21, 52]], "v").linea(21, 47, 47, 46, "x").poli([[26, 51], [39, 51], [38, 60], [34, 57], [31, 61], [27, 57]], "c").tono([[34, 51], [39, 51], [38, 60], [34, 57]], -1); g.mapa(31, 47, [".ooo.", "oKoKo", ".ooo.", ".oKo."]);
    /* cabeza hundida entre los hombros */
    if (!chaman) g.poli([[27 + L, 4 + u], [31 + L, -5 + u], [38 + L, -9 + u], [47 + L + vuelo, -4 + u], [49 + L + vuelo, 6 + u], [45 + L, 2 + u], [40 + L, -2 + u], [37 + L, 5 + u]], "2").linea(33 + L, -4 + u, 42 + L, -6 + u, "3").linea(31 + L, 0 + u, 37 + L, 0 + u, "x", 1);
    g.poli([[36 + L, 11 + u], [45 + L, 5 + u], [47 + L, 8 + u], [42 + L, 15 + u], [37 + L, 18 + u]], "r").linea(38 + L, 13 + u, 43 + L, 9 + u, "i").set(44 + L, 12 + u, "3");
    g.poli([[14 + L, 11 + u], [17 + L, 4 + u], [25 + L, 1 + u], [34 + L, 3 + u], [39 + L, 10 + u], [38 + L, 19 + u], [34 + L, 27 + u], [24 + L, 30 + u], [14 + L, 28 + u], [11 + L, 22 + u]], "s").tono([[31 + L, 3 + u], [39 + L, 10 + u], [38 + L, 19 + u], [34 + L, 27 + u], [27 + L, 29 + u], [32 + L, 18 + u]], -1).tono([[18 + L, 5 + u], [25 + L, 2 + u], [30 + L, 3 + u], [22 + L, 7 + u]], 1);
    g.poli([[12 + L, 10 + u], [28 + L, 9 + u], [28 + L, 12 + u], [20 + L, 13 + u], [12 + L, 13 + u]], "q");
    if (ojos) g.mapa(14 + L, 13 + u, ["YY...YYY", "SY...YSY"]); else g.linea(13 + L, 14 + u, 16 + L, 14 + u, "q").linea(19 + L, 14 + u, 23 + L, 14 + u, "q");
    g.poli([[14 + L, 15 + u], [18 + L, 14 + u], [19 + L, 19 + u], [11 + L, 19 + u]], "t").set(12 + L, 18 + u, "q").set(16 + L, 18 + u, "q").linea(12 + L, 20 + u, 18 + L, 20 + u, "r");
    /* quijada saliente y colmillos */
    if (boca) g.poli([[12 + L, 21 + u], [29 + L, 20 + u], [28 + L, 27 + u], [14 + L, 28 + u]], "R").mapa(14 + L, 21 + u, ["T.T.T.T.T"]).linea(17 + L, 25 + u, 24 + L, 25 + u, "i"); else g.linea(12 + L, 22 + u, 29 + L, 21 + u, "q").linea(29 + L, 20 + u, 31 + L, 18 + u, "q");
    g.poli([[12 + L, 24 + u + boca * 3], [15 + L, 24 + u + boca * 3], [13.5 + L, 17 + u + boca * 2]], "p").poli([[23 + L, 24 + u + boca * 3], [27 + L, 24 + u + boca * 3], [26 + L, 16 + u + boca * 2]], "p").set(26 + L, 22 + u + boca * 3, "o");
    if (chaman) { /* craneo de carnero, plumas y pintura de guerra */
      g.linea(20 + L, 16 + u, 21 + L, 20 + u, "9").linea(23 + L, 16 + u, 24 + L, 19 + u, "9");
      g.poli([[13 + L, 8 + u], [16 + L, 0 + u], [25 + L, -4 + u], [34 + L, -1 + u], [37 + L, 7 + u], [30 + L, 5 + u], [26 + L, 9 + u], [20 + L, 6 + u]], "o").tono([[28 + L, -3 + u], [34 + L, -1 + u], [37 + L, 7 + u], [30 + L, 5 + u]], -1).tono([[17 + L, 0 + u], [25 + L, -3 + u], [22 + L, 1 + u]], 1).elipse(21 + L, 2 + u, 1.7, 1.7, "K").elipse(28 + L, 1.5 + u, 1.7, 1.7, "K");
      const cuerno = (x, d) => { [[0, 0], [3, -4], [7, -6], [11, -4], [12, 1], [9, 4]].forEach(([a, c], i, v) => { if (i) g.linea(x + v[i - 1][0] * d, u + v[i - 1][1], x + a * d, u + c, i % 2 ? "o" : "n", 3 - (i > 3)); }); }; cuerno(34 + L, 1); cuerno(17 + L, -1);
      g.poli([[31 + L, -3 + u], [36 + L, -14 + u], [38 + L, -12 + u], [35 + L, -1 + u]], "c").linea(32 + L, -4 + u, 36 + L, -13 + u, "d").poli([[27 + L, -4 + u], [28 + L, -16 + u], [31 + L, -14 + u], [31 + L, -3 + u]], "6").linea(28 + L, -5 + u, 29 + L, -15 + u, "8");
    }
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); let orbe = p(20);
    if (chaman) { lin(g, p(-20), p(27), "v", 2); lin(g, p(-20), p(27), "w"); const [cx, cy] = p(29); for (const [a, c] of [[-6, -3], [-5, -8], [5, -8], [6, -3]]) g.linea(cx, cy + 2, cx + a, cy + c, "o", 2); for (const d of [-4, 5]) g.linea(cx + d, cy + 3, cx + d, cy + 7, "C").mapa(cx + d - 1, cy + 7, ["oo", "oo", ".n"]); orbe = [cx + 0.5, cy - 4]; }
    else { lin(g, p(-6), p(9), "u", 3); lin(g, p(-6), p(9), "w"); g.poli([p(8, -5), p(30, -6), p(33, 0), p(28, 5), p(8, 4)], "B").tono([p(8, -5), p(30, -6), p(32, -2), p(8, -2)], 1); lin(g, p(9, 4), p(28, 5), "D"); g.set(...p(14, 4), "A").set(...p(15, 3), "A").set(...p(22, 5), "A").set(...p(23, 4), "A").set(...p(12, -1), "K").set(...p(27, 1), "R").set(...p(25, 3), "R"); }
    brazo(g, 35 + L, 35 + u, mx, my, S, 9, chaman ? "o" : "v");
    if (!chaman) g.poli([[28 + L, 35 + u], [30 + L, 28 + u], [38 + L, 26 + u], [46 + L, 30 + u], [44 + L, 37 + u], [36 + L, 39 + u]], "B").tono([[30 + L, 29 + u], [38 + L, 27 + u], [41 + L, 29 + u], [31 + L, 33 + u]], 1).linea(29 + L, 36 + u, 43 + L, 37 + u, "x").poli([[35 + L, 27 + u], [39 + L, 20 + u], [41 + L, 28 + u]], "C").mapa(35 + L, 31 + u, ["3.3", ".3."]); /* hombrera robada a un enano */
    g.contorno(); if (chaman) g.mapa(orbe[0] - 2, orbe[1] - 3, [["..9..", ".9D9.", ".999.", "..9.."], [".9...", ".99..", "9D99.", ".99.."]][brillo % 2]);
    return fin(g, 34, 65, orbe);
  }

  /* ---------- Ladron: desertor de la Hermandad del Tunel, antifaz, panuelo y el saco lleno de lo tuyo ---------- */
  function ladron(o = {}) {
    const { b = 0, L = 0, mano = [14, 40], ang = -150, paso = 0, ojos = 1, boca = 0, saco = 0, corre = 0 } = o;
    const g = Object.assign(new Rejilla(84, 74), { dx: 12, dy: 10 }), u = b, hx = 26 + L, P = "ijkl", R = "abcd";
    /* saco con monedas */
    const sx = 48 + L * 0.6, sy = 30 + u - saco; g.poli([[sx - 8, sy - 10], [sx + 2, sy - 13], [sx + 11, sy - 5], [sx + 14, sy + 7], [sx + 8, sy + 16], [sx - 5, sy + 16], [sx - 11, sy + 6]], "w").tono([[sx + 4, sy - 11], [sx + 11, sy - 5], [sx + 14, sy + 7], [sx + 8, sy + 16], [sx, sy + 16], [sx + 6, sy + 3]], -1).elipse(sx - 3, sy - 3, 4, 5, 1).linea(sx - 6, sy + 10, sx + 4, sy + 13, "u").mapa(sx - 1, sy + 1, [".33.", "3443", "3443", ".33."]).poli([[sx - 9, sy - 9], [sx - 3, sy - 12], [sx - 5, sy - 17], [sx - 12, sy - 13]], "x").linea(sx - 9, sy - 9, sx - 3, sy - 12, "u"); g.set(sx - 8, sy - 16, "3").set(sx - 6, sy - 18, "4");
    brazo(g, 37 + L, 27 + u, sx - 9, sy - 11, R, 6, "", P);
    /* piernas flacas, listas para correr */
    const pie = (h, f, c, y = 60) => { g.poli([[h - 3, 43], [h + 4, 43], [f + 3, y - 5], [f - 3, y - 5]], c).poli([[f - 3, y - 8], [f + 3, y - 8], [f + 3, y], [f - 7, y], [f - 6, y - 3], [f - 3, y - 4]], "v").linea(f - 6, y - 1, f + 2, y - 1, "u").linea(f - 3, y - 8, f + 2, y - 8, "x"); };
    pie(35, 38 + corre, "e", 60 - (corre > 3 ? 4 : 0)); pie(27, 23 - paso, "f");
    g.poli([[21 + L, 25 + u], [38 + L, 24 + u], [39 + L * 0.5, 36], [37, 46], [24, 46], [21 + L * 0.5, 36]], "b").tono([[33 + L, 25 + u], [38 + L, 24 + u], [39 + L * 0.5, 36], [37, 46], [33, 46]], -1).tono([[21 + L, 25 + u], [25 + L, 25 + u], [26, 45], [24, 46], [21 + L * 0.5, 36]], 1).linea(29 + L, 26 + u, 30, 45, "a").linea(22, 42, 37, 41, "v", 2).set(28, 42, "3"); for (const [x, y] of [[24, 33], [33, 33]]) g.linea(x + L * 0.5, y, x + 3 + L * 0.5, y, "x");
    for (const [a, c] of [[25, 44], [33, 44]]) g.mapa(a, c, ["xx", "wv", "vv"]); g.linea(35, 44, 35, 48, "C").mapa(34, 48, [".C", "CC"]); /* bolsitas y ganzuas */
    /* cabeza: antifaz, panuelo rojo y barba mal afeitada */
    g.poli([[hx - 8, 12 + u], [hx - 6, 6 + u], [hx + 7, 5 + u], [hx + 9, 13 + u], [hx + 8, 20 + u], [hx + 3, 25 + u], [hx - 4, 26 + u], [hx - 8, 22 + u]], "k").tono([[hx + 4, 5 + u], [hx + 9, 13 + u], [hx + 8, 20 + u], [hx + 3, 25 + u], [hx + 2, 14 + u]], -1).poli([[hx - 8, 15 + u], [hx - 13, 18 + u], [hx - 12, 20 + u], [hx - 7, 20 + u]], "l").elipse(hx + 8, 16 + u, 2, 2.6, "k").set(hx + 8, 19 + u, "3");
    g.poli([[hx - 9, 12 + u], [hx + 9, 11 + u], [hx + 9, 15 + u], [hx + 1, 16 + u], [hx - 9, 16 + u]], "K"); if (ojos) g.mapa(hx - 7, 13 + u, ["DD..DDD", "SD..SDD"]); g.linea(hx + 8, 12 + u, hx + 13, 9 + u, "K").linea(hx + 8, 13 + u, hx + 12, 15 + u, "K");
    if (boca) g.poli([[hx - 7, 21 + u], [hx, 20 + u], [hx - 1, 24 + u], [hx - 5, 24 + u]], "R"); else g.linea(hx - 7, 22 + u, hx - 1, 21 + u, "i").set(hx, 20 + u, "i").set(hx - 5, 22 + u, "3"); for (const [a, c] of [[-4, 24], [-1, 23], [1, 24], [3, 22], [-6, 24]]) g.set(hx + a, c + u, "j");
    g.poli([[hx - 9, 10 + u], [hx - 7, 3 + u], [hx, 0 + u], [hx + 7, 2 + u], [hx + 10, 9 + u], [hx + 9, 11 + u], [hx - 9, 12 + u]], "6").tono([[hx - 6, 3 + u], [hx, 1 + u], [hx + 4, 2 + u], [hx - 3, 6 + u]], 1).tono([[hx + 5, 3 + u], [hx + 10, 9 + u], [hx + 9, 11 + u], [hx + 4, 11 + u]], -1).poli([[hx + 9, 8 + u], [hx + 16, 5 + u], [hx + 14, 9 + u], [hx + 17, 13 + u], [hx + 9, 11 + u]], "6"); for (const [a, c] of [[-5, 7], [-1, 4], [1, 8], [5, 6]]) g.set(hx + a, c + u, "8");
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); lin(g, p(2), p(15), "C", 2); lin(g, p(2, -0.5), p(16, -0.5), "D"); lin(g, p(2, -3), p(2, 3), "3"); lin(g, p(-4), p(1), "u", 2);
    brazo(g, 24 + L, 28 + u, mx, my, R, 6, "v", P); g.poli([[20 + L, 24 + u], [36 + L, 23 + u], [35 + L, 27 + u], [27 + L, 29 + u], [20 + L, 28 + u]], "6").tono([[29 + L, 24 + u], [36 + L, 23 + u], [35 + L, 27 + u], [29 + L, 28 + u]], -1);
    g.contorno(); return fin(g, 31, 60, p(12));
  }

  /* ---------- Gorrash, Rey Orco: corona remendada con huesos, martillo-yunque de los enanos y un ojo menos ---------- */
  function gorrash(o = {}) {
    const { b = 0, L = 0, mano = [18, 60], ang = -96, mano2 = [100, 62], boca = 0, ojos = 1, paso = 0, vuelo = 0 } = o;
    const g = Object.assign(new Rejilla(180, 144), { dx: 42, dy: 38 }), u = b, S = "qrst", hx = 46 + L;
    /* capa roja con ribete de piel */
    g.poli([[46 + L, 36 + u], [92 + L, 35 + u], [104, 62], [114 + vuelo, 98], [106 + vuelo, 93], [99 + vuelo, 101], [90, 94], [80, 100], [60, 92], [34, 60]], "b").tono([[80 + L, 36 + u], [92 + L, 35 + u], [104, 62], [114 + vuelo, 98], [99 + vuelo, 101], [92, 70]], -1).linea(96, 56, 103 + vuelo, 88, "c").linea(90, 60, 94 + vuelo, 88, "a").linea(104, 66, 109 + vuelo, 88, "a");
    brazo(g, 88 + L, 46 + u, mano2[0] + L * 0.5, mano2[1] + u, S, 14, "B"); const [qx, qy] = [mano2[0] + L * 0.5, mano2[1] + u]; for (const [a, c] of [[-4, -7], [1, -9], [6, -6]]) g.poli([[qx + a - 1.5, qy + c + 3], [qx + a + 1.5, qy + c + 3], [qx + a + 1, qy + c - 2]], "D");
    /* piernas como columnas */
    const pierna = (x0, x1, f, w, c) => { g.poli([[x0, 72], [x1, 72], [f + w, 96], [f, 96]], c).tono([[x0 + (x1 - x0) * 0.6, 72], [x1, 72], [f + w, 96], [f + w * 0.6, 96]], -1); g.poli([[f - 1, 88], [f + w + 1, 87], [f + w + 2, 102], [f - 7, 102], [f - 7, 97]], "B").linea(f - 6, 101, f + w + 1, 101, "A").linea(f, 90, f + w, 89, "3").linea(f - 6, 98, f + 2, 97, "C").poli([[f - 3, 84], [f + w + 2, 83], [f + w + 2, 90], [f + w - 3, 88], [f + w - 6, 91], [f + 5, 88], [f + 2, 92], [f - 3, 90]], "7").tono([[f + w - 5, 83], [f + w + 2, 83], [f + w + 2, 90], [f + w - 4, 89]], -1); };
    pierna(68, 88, 72, 18, "f"); pierna(38, 60, 35 - paso, 20, "g");
    /* torso inmenso: panza con cicatrices y placa enana rota */
    g.poli([[34 + L, 40 + u], [90 + L, 37 + u], [97 + L * 0.5, 56], [89, 80], [38, 81], [29 + L * 0.5, 60]], "s").tono([[80 + L, 38 + u], [90 + L, 37 + u], [97 + L * 0.5, 56], [89, 80], [74, 80], [84, 58]], -1).elipse(56, 71, 15, 8, 1).elipse(55, 73, 1.6, 2, "q").linea(68, 63, 80, 74, "i").linea(71, 62, 82, 72, "i").linea(70, 70, 74, 65, "q").linea(75, 74, 79, 68, "q").linea(40, 66, 48, 63, "i");
    g.poli([[36 + L, 42 + u], [86 + L, 40 + u], [88 + L * 0.6, 54 + u], [76 + L * 0.5, 64 + u * 0.5], [62 + L * 0.5, 60 + u * 0.5], [50 + L * 0.5, 66 + u * 0.5], [37 + L * 0.5, 58 + u * 0.5]], "B").tono([[72 + L, 41 + u], [86 + L, 40 + u], [88 + L * 0.6, 54 + u], [76 + L * 0.5, 64], [70 + L * 0.5, 61]], -1).tono([[38 + L, 43 + u], [60 + L, 42 + u], [54 + L, 48 + u], [39 + L, 52 + u]], 1);
    g.linea(37 + L * 0.5, 57 + u * 0.5, 50 + L * 0.5, 65 + u * 0.5, "3").linea(50 + L * 0.5, 65 + u * 0.5, 62 + L * 0.5, 59 + u * 0.5, "3").linea(62 + L * 0.5, 59 + u * 0.5, 76 + L * 0.5, 63 + u * 0.5, "2").linea(36 + L, 43 + u, 85 + L, 41 + u, "3").mapa(56 + L * 0.7, 46 + u, ["3.3.3.3", "3333333", ".33333.", "..3.3..", ".33333."]).linea(66 + L * 0.7, 43 + u, 60 + L * 0.6, 59 + u * 0.6, "K").linea(67 + L * 0.7, 44 + u, 61 + L * 0.6, 58 + u * 0.6, "A");
    /* cinturon con el craneo de un general */
    g.poli([[36, 75], [90, 73], [91, 82], [36, 84]], "v").linea(36, 75, 89, 73, "x").linea(36, 83, 90, 81, "u"); for (const x of [42, 74, 82]) g.elipse(x, 79, 2, 2, "3"); g.poli([[48, 83], [72, 82], [71, 95], [65, 91], [60, 97], [54, 91], [50, 95]], "c").tono([[62, 83], [72, 82], [71, 95], [65, 91]], -1).linea(50, 86, 70, 85, "3");
    g.elipse(59, 78, 6.6, 6, "o").elipse(57, 76, 3, 2.4, 1).elipse(56.4, 78.4, 1.8, 1.9, "K").elipse(62, 78, 1.8, 1.9, "K").poli([[55, 82], [63, 82], [62, 86], [56, 86]], "n").linea(57, 83, 57, 85, "K").linea(59, 83, 59, 85, "K").linea(61, 83, 61, 85, "K").linea(54, 73, 63, 72, "3");
    /* melena de piel en los hombros */
    g.poli([[26 + L, 50 + u], [28 + L, 38 + u], [42 + L, 31 + u], [70 + L, 28 + u], [90 + L, 31 + u], [99 + L, 41 + u], [98 + L, 52 + u], [92 + L, 46 + u], [87 + L, 53 + u], [80 + L, 45 + u], [70 + L, 50 + u], [60 + L, 43 + u], [48 + L, 50 + u], [42 + L, 44 + u], [34 + L, 53 + u], [31 + L, 46 + u]], "6").tono([[30 + L, 39 + u], [42 + L, 32 + u], [70 + L, 29 + u], [86 + L, 31 + u], [66 + L, 34 + u], [40 + L, 38 + u]], 1).tono([[78 + L, 38 + u], [99 + L, 41 + u], [98 + L, 52 + u], [92 + L, 46 + u], [87 + L, 53 + u], [80 + L, 45 + u]], -1); for (const [x, y] of [[36, 42], [50, 41], [66, 39], [78, 38], [90, 40]]) g.linea(x + L, y + u, x - 2 + L, y + 5 + u, "8");
    const v = u + 3;
    /* cabeza */
    g.poli([[hx + 19, 17 + v], [hx + 33, 8 + v], [hx + 35, 12 + v], [hx + 30, 16 + v], [hx + 31, 20 + v], [hx + 20, 27 + v]], "r").linea(hx + 22, 19 + v, hx + 30, 13 + v, "i").elipse(hx + 27, 23 + v, 2.4, 2.4, "3").elipse(hx + 27, 23 + v, 1, 1, "K");
    g.poli([[hx - 17, 17 + v], [hx - 13, 6 + v], [hx, 2 + v], [hx + 14, 4 + v], [hx + 21, 14 + v], [hx + 20, 29 + v], [hx + 13, 40 + v], [hx - 2, 44 + v], [hx - 17, 41 + v], [hx - 22, 31 + v]], "s").tono([[hx + 11, 4 + v], [hx + 21, 14 + v], [hx + 20, 29 + v], [hx + 13, 40 + v], [hx + 3, 43 + v], [hx + 12, 26 + v]], -1).tono([[hx - 12, 8 + v], [hx, 3 + v], [hx + 8, 5 + v], [hx - 4, 11 + v]], 1);
    g.poli([[hx - 20, 15 + v], [hx - 4, 17 + v], [hx + 9, 13 + v], [hx + 9, 17 + v], [hx - 3, 21 + v], [hx - 19, 19 + v]], "q"); if (ojos) g.mapa(hx - 17, 19 + v, ["YYYY", "YSSY", ".YY."]); else g.linea(hx - 17, 20 + v, hx - 13, 21 + v, "q"); g.linea(hx - 1, 11 + v, hx + 6, 28 + v, "i", 2).linea(hx, 12 + v, hx + 6, 27 + v, "l").linea(hx - 1, 21 + v, hx + 7, 19 + v, "q").linea(hx, 22 + v, hx + 6, 21 + v, "K");
    g.poli([[hx - 15, 21 + v], [hx - 8, 20 + v], [hx - 6, 28 + v], [hx - 21, 28 + v]], "t").elipse(hx - 17, 27 + v, 1.6, 1.3, "q").elipse(hx - 10, 27 + v, 1.6, 1.3, "q").elipse(hx - 13.5, 30 + v, 3, 2.4, "3").elipse(hx - 13.5, 29.4 + v, 1.7, 1.4, "r");
    const c = boca * 4; if (boca) g.poli([[hx - 20, 31 + v], [hx + 8, 29 + v], [hx + 6, 41 + v], [hx - 16, 43 + v]], "R").poli([[hx - 14, 38 + v], [hx + 1, 37 + v], [hx - 1, 41 + v], [hx - 12, 42 + v]], "i").mapa(hx - 17, 31 + v, ["TT.TT.TT.TT.TT", ".T..T..T..T..T"]); else g.linea(hx - 20, 32 + v, hx + 8, 30 + v, "q").linea(hx + 8, 29 + v, hx + 11, 26 + v, "q").linea(hx - 16, 41 + v, hx + 2, 41 + v, "r");
    for (const [x, h] of [[hx - 18, 12], [hx + 3, 15]]) g.poli([[x - 2.5, 36 + v + c], [x + 3, 36 + v + c], [x + 1.5, 36 - h + v + c]], "p").linea(x + 2, 35 + v + c, x + 1.5, 30 + v + c, "n").linea(x - 2, 32 + v + c, x + 2, 32 + v + c, "3").linea(x - 2, 33 + v + c, x + 2, 33 + v + c, "4");
    g.poli([[hx - 10, 43 + v], [hx - 3, 43 + v], [hx - 4, 52 + v], [hx - 7, 60 + v], [hx - 9, 52 + v]], "2").linea(hx - 8, 44 + v, hx - 7, 57 + v, "3").linea(hx - 10, 48 + v, hx - 4, 48 + v, "o", 1).linea(hx - 9, 53 + v, hx - 5, 53 + v, "o"); /* barba trenzada con huesos */
    /* corona enana remendada con huesos */
    g.poli([[hx - 15, 8 + v], [hx - 16, -3 + v], [hx - 10, 2 + v], [hx - 6, -7 + v], [hx - 1, 0 + v], [hx + 5, -9 + v], [hx + 8, 0 + v], [hx + 15, -5 + v], [hx + 16, 6 + v], [hx + 16, 10 + v], [hx, 10 + v], [hx - 14, 13 + v]], "3").tono([[hx + 7, -2 + v], [hx + 15, -5 + v], [hx + 16, 10 + v], [hx + 6, 10 + v]], -1).linea(hx - 14, 11 + v, hx, 8 + v, "2").linea(hx, 8 + v, hx + 15, 8 + v, "1").linea(hx - 14, 7 + v, hx, 4 + v, "4").mapa(hx - 8, 5 + v, ["RR", "Ri"]).mapa(hx + 2, 4 + v, ["RR", "Ri"]).mapa(hx + 10, 4 + v, ["RR"]);
    g.poli([[hx - 12, 3 + v], [hx - 15, -11 + v], [hx - 11, -8 + v], [hx - 9, 2 + v]], "o").poli([[hx + 9, 1 + v], [hx + 12, -13 + v], [hx + 14, -8 + v], [hx + 13, 2 + v]], "o").linea(hx - 14, -9 + v, hx - 11, 2 + v, "p").linea(hx + 11, 0 + v, hx + 12, -11 + v, "p").set(hx - 6, -7 + v, "4").set(hx + 5, -9 + v, "4");
    /* martillo hecho con un yunque de la forja real */
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); lin(g, p(-24), p(34), "v", 4); lin(g, p(-24), p(34), "x"); for (const d of [-14, -6, 14, 22]) lin(g, p(d, -2), p(d + 2, 2), "u"); g.poli([p(-25, -3), p(-25, 3), p(-29, 0)], "C");
    g.poli([p(28, -15), p(32, -11), p(46, -12), p(49, -18), p(52, -12), p(52, 12), p(46, 13), p(32, 10), p(28, 14)], "B").tono([p(28, -15), p(33, -11), p(33, 10), p(28, 14)], -1).tono([p(46, -12), p(52, -12), p(52, 12), p(46, 13)], 1); lin(g, p(34, -9), p(45, -9), "3", 2); lin(g, p(34, 8), p(45, 8), "3", 2); lin(g, p(36, 0), p(40, -4), "4"); lin(g, p(40, -4), p(44, 0), "4"); lin(g, p(44, 0), p(40, 4), "4"); lin(g, p(40, 4), p(36, 0), "4"); g.set(...p(40, 0), "R"); lin(g, p(51, -9), p(51, 9), "D"); g.set(...p(49, 6), "R").set(...p(50, 8), "R").set(...p(48, 9), "R");
    brazo(g, 60 + L, 54 + u, mx, my, S, 15, "B");
    /* hombrera con puas */
    g.poli([[45 + L, 55 + u], [48 + L, 44 + u], [60 + L, 40 + u], [74 + L, 45 + u], [73 + L, 55 + u], [60 + L, 60 + u]], "B").tono([[49 + L, 45 + u], [60 + L, 41 + u], [67 + L, 43 + u], [51 + L, 51 + u]], 1).linea(46 + L, 56 + u, 60 + L, 59 + u, "3").linea(60 + L, 59 + u, 72 + L, 55 + u, "2"); for (const [x, y] of [[53, 43], [61, 40], [70, 43]]) g.poli([[x - 3 + L, y + 1 + u], [x + 3 + L, y + 1 + u], [x + 1 + L, y - 9 + u]], "C").linea(x - 1 + L, y + u, x + 1 + L, y - 7 + u, "D");
    g.contorno(); return fin(g, 62, 102, p(40));
  }

  const resp = (f = {}) => [{ ...f }, { ...f, b: 1, vuelo: 1, brillo: 1 }, { ...f, b: 1, vuelo: 1 }, { ...f, brillo: 1 }];
  const con = (extra, base) => Object.fromEntries(Object.entries(base).map(([k, f]) => [k, f.map((o) => ({ ...o, ...extra }))]));
  const PIEL = "#7f8b52";
  return {
    O: { fn: orco, mat: { qrst: PIEL, abcd: "#8a3b36", efgh: "#5c4a3c", 1234: "#3a3138", 5678: "#7d7266" }, poses: { quieto: resp(), carga: [{ L: 4, mano: [34, 14], ang: -50, boca: 1, paso: 1 }], golpe: [{ L: -5, mano: [6, 42], ang: 165, boca: 1, paso: 5 }], invoca: [{ mano: [12, 26], ang: -70, boca: 1 }, { b: 1, mano: [12, 27], ang: -74, boca: 1 }], herido: [{ L: 5, b: 1, mano: [18, 46], ang: 110, boca: 1, ojos: 0 }] } },
    OC: { fn: orco, mat: { qrst: "#6f8a68", abcd: "#4d6a86", efgh: "#4c4238", 1234: "#c9a24a", 5678: "#6a6058", 9: "#8cf0b4" }, poses: con({ chaman: 1 }, { quieto: resp({ mano: [10, 40], ang: -92 }), carga: [{ L: 3, mano: [18, 32], ang: -78, boca: 1 }], golpe: [{ L: -4, mano: [6, 38], ang: -122, boca: 1, paso: 3, brillo: 1 }], invoca: [{ mano: [10, 30], ang: -90, boca: 1, vuelo: 2 }, { b: 1, mano: [10, 30], ang: -90, boca: 1, vuelo: 3, brillo: 1 }], herido: [{ L: 5, b: 1, mano: [16, 42], ang: -70, boca: 1, ojos: 0 }] }) },
    R: { fn: ladron, mat: { abcd: "#5a4a63", efgh: "#4f4a45", ijkl: "#c79670", 1234: "#e0aa3c", 5678: "#b04038" }, poses: { quieto: [{}, { b: 1, saco: 1 }, { b: 1 }, { saco: 1 }], carga: [{ L: 3, mano: [30, 34], ang: -40, paso: 1 }], golpe: [{ L: -5, mano: [6, 38], ang: 178, paso: 6, boca: 1 }], invoca: [{ mano: [12, 28], ang: -110, boca: 1 }], corre: [{ L: 4, paso: -6, corre: 9, saco: 3, mano: [26, 40], ang: -120 }, { L: 4, paso: 6, corre: -4, saco: 0, mano: [24, 38], ang: -130, b: 1 }], herido: [{ L: 4, b: 1, mano: [18, 45], ang: 120, ojos: 0, boca: 1 }] } },
    RO: { fn: gorrash, mat: { qrst: "#6c7c44", abcd: "#9c2f34", efgh: "#4e4238", 1234: "#d8a138", 5678: "#6e6258" }, poses: { quieto: resp(), carga: [{ L: 7, mano: [58, 18], ang: -58, mano2: [90, 36], boca: 1, vuelo: 2, paso: 2 }], golpe: [{ L: -8, b: 2, mano: [10, 72], ang: 158, mano2: [98, 58], boca: 1, vuelo: 5, paso: 6 }], invoca: [{ L: 2, mano: [16, 56], ang: -92, mano2: [104, 20], boca: 1, vuelo: 2 }, { L: 2, b: 1, mano: [16, 56], ang: -92, mano2: [104, 18], boca: 1, vuelo: 4 }], herido: [{ L: 5, b: 2, mano: [24, 66], ang: -120, mano2: [102, 66], boca: 1, ojos: 0 }] } }
  };
};
