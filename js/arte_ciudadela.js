/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - La Ciudadela Caida en pixel art [0.18]: Caballero Oscuro, Arquero Oscuro y el Guardian de la cueva.
 * Miran a la izquierda. Armaduras vacias con el fuego del dragon adentro [letra 9]; en el Guardian la 9 son las runas de Thrain. */
window.MD_ARTE_CIUDADELA = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: orbe && [orbe[0] + dx, orbe[1] + dy] }); };
  const en = (mx, my, ang) => { const a = (ang * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (d, l = 0) => [mx + c * d - s * l, my + s * d + c * l]; };
  const lin = (g, p, q, c, w = 1) => { const [a, b] = p, [d, e] = q, v = Math.abs(d - a) < Math.abs(e - b); for (let k = 0; k < w; k++) g.linea(a + (v ? k : 0), b + (v ? 0 : k), d + (v ? k : 0), e + (v ? 0 : k), c); };
  function trazo(g, x0, y0, x1, y1, R, w) {
    const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / d) * (w / 2), ny = ((x1 - x0) / d) * (w / 2), s = ny >= 0 ? 1 : -1;
    g.poli([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], R[2]);
    g.tono([[x0 + nx * s, y0 + ny * s], [x1 + nx * s, y1 + ny * s], [x1 + nx * s * 0.2, y1 + ny * s * 0.2], [x0 + nx * s * 0.2, y0 + ny * s * 0.2]], -1);
  }
  const A = "efgh"; /* acero ennegrecido */
  /* brazo de placas: hombro, codera y guantelete; en el codo se asoma la brasa */
  function brazo(g, sx, sy, mx, my, w = 7) {
    const cx = (sx + mx) / 2 + 1.5, cy = (sy + my) / 2 + 3; trazo(g, sx, sy, cx, cy, A, w); trazo(g, cx, cy, mx, my, A, w - 1); g.elipse(cx, cy, w / 2, w / 2, "g").elipse(cx - 1, cy - 1, 1.6, 1.4, "h").set(cx + 2, cy + 2, "9").set(cx + 1, cy + 3, "9");
    g.elipse(mx, my, w * 0.55, w * 0.52, "g").linea(mx - 2, my + 2, mx + 2, my + 2, "e").linea(mx - 2, my - 2, mx + 1, my - 2, "h");
  }
  const hombrera = (g, x, y, c = "g") => g.poli([[x - 9, y + 5], [x - 8, y - 3], [x, y - 7], [x + 8, y - 3], [x + 9, y + 5], [x, y + 8]], c).tono([[x - 7, y - 3], [x, y - 6], [x + 3, y - 5], [x - 6, y + 2]], 1).tono([[x + 3, y - 4], [x + 8, y - 3], [x + 9, y + 5], [x + 2, y + 7]], -1).linea(x - 8, y + 5, x, y + 7, "3").linea(x, y + 7, x + 8, y + 5, "2").linea(x - 7, y + 1, x + 7, y + 1, "e");
  /* piernas de placas, comunes a los dos */
  function piernas(g, paso) {
    const p = (h, f, claro) => { g.poli([[h - 5, 43], [h + 5, 43], [f + 5, 60], [f - 5, 60]], claro ? "g" : "f").tono([[h + 1, 43], [h + 5, 43], [f + 5, 60], [f + 1, 60]], -1).elipse(h + (f - h) * 0.5, 52, 4.5, 3.4, claro ? "g" : "f").linea(h + (f - h) * 0.5 - 3, 51, h + (f - h) * 0.5 + 1, 50, claro ? "h" : "g").linea(h - 3, 55, f + 3, 55, "9"); g.poli([[f - 5, 58], [f + 5, 58], [f + 6, 65], [f - 9, 65], [f - 8, 62]], claro ? "g" : "f").linea(f - 8, 64, f + 5, 64, "e").linea(f - 6, 60, f, 60, claro ? "h" : "g"); };
    p(38, 41, 0); p(27, 25 - paso, 1);
  }

  /* ---------- Caballero Oscuro: la guardia real, con el escudo de Valdren y la capa azul quemada ---------- */
  function caballero(o = {}) {
    const { b = 0, L = 0, esc = [12, 40], mano = [50, 30], ang = -72, vuelo = 0, paso = 0, ojos = 1, llama = 0, tras = 1 } = o;
    const g = Object.assign(new Rejilla(140, 98), { dx: 42, dy: 26 }), u = b, hx = 28 + L;
    g.poli([[26 + L, 24 + u], [46 + L, 23 + u], [51, 38], [57 + vuelo, 55], [52 + vuelo, 53], [49, 62], [44, 57], [39, 63], [32, 57], [28, 40]], "b").tono([[40 + L, 24 + u], [46 + L, 23 + u], [51, 38], [57 + vuelo, 55], [49, 60], [45, 40]], -1).linea(46, 34, 50 + vuelo * 0.5, 52, "c").set(52 + vuelo, 53, "9").set(49, 61, "9").set(39, 62, "9");
    const [mx, my] = [mano[0] + L, mano[1] + u], p = en(mx, my, ang);
    const espada = () => { g.poli([p(5, -3), p(34, -3), p(39, 0), p(34, 3), p(5, 3)], "C").tono([p(5, 0), p(38, 0), p(34, 3), p(5, 3)], -1); lin(g, p(8), p(31), "9"); g.set(...p(14, 1), "9").set(...p(22, -1), "9"); lin(g, p(4, -7), p(4, 7), "3", 2); lin(g, p(-6), p(3), "u", 2); g.elipse(...p(-7), 1.8, 1.8, "3"); };
    if (tras) { espada(); brazo(g, 45 + L, 29 + u, mx, my); }
    piernas(g, paso);
    /* peto y sobreveste con la corona de Valdren */
    g.poli([[20 + L, 25 + u], [44 + L, 24 + u], [46 + L * 0.6, 36], [42, 47], [23, 47], [18 + L * 0.6, 36]], "g").tono([[37 + L, 24 + u], [44 + L, 24 + u], [46 + L * 0.6, 36], [42, 47], [35, 47], [39, 36]], -1).tono([[21 + L, 26 + u], [31 + L, 25 + u], [27 + L, 32 + u], [20 + L, 34 + u]], 1);
    g.poli([[24 + L, 27 + u], [39 + L, 26 + u], [40, 45], [41, 58], [36, 55], [33, 60], [29, 55], [25, 58], [25, 45]], "c").tono([[34 + L, 26 + u], [39 + L, 26 + u], [40, 45], [41, 58], [36, 55]], -1).mapa(27 + L * 0.7, 32 + u, ["3..3..3", "33.3.33", "3333333", ".33333."]); g.linea(30, 50, 31, 57, "9").set(36, 54, "9").set(26, 56, "9");
    g.poli([[22, 44], [43, 43], [43, 47], [22, 48]], "u").linea(22, 44, 42, 43, "w").mapa(30, 44, ["333", "343", "333"]);
    /* yelmo cerrado: visera en T, cresta y fuego dentro */
    g.poli([[hx - 11, 13 + u], [hx - 8, 3 + u], [hx, -1 + u], [hx + 9, 2 + u], [hx + 13, 11 + u], [hx + 12, 23 + u], [hx + 5, 28 + u], [hx - 6, 28 + u], [hx - 11, 24 + u], [hx - 13, 18 + u]], "g").tono([[hx + 5, 0 + u], [hx + 9, 2 + u], [hx + 13, 11 + u], [hx + 12, 23 + u], [hx + 5, 28 + u], [hx + 2, 27 + u], [hx + 6, 14 + u]], -1).tono([[hx - 8, 4 + u], [hx, 0 + u], [hx + 5, 1 + u], [hx - 3, 6 + u], [hx - 8, 11 + u]], 1);
    g.poli([[hx - 12, 12 + u], [hx + 5, 11 + u], [hx + 4, 16 + u], [hx - 3, 16 + u], [hx - 4, 27 + u], [hx - 8, 27 + u], [hx - 8, 16 + u], [hx - 12, 16 + u]], "K"); if (ojos) g.mapa(hx - 10, 13 + u, ["999..9999", ".Y9..9Y9."]); g.set(hx - 6, 19 + u + llama, "9").set(hx - 6, 22 + u, "9").set(hx - 7, 24 + u - llama, "9").set(hx - 5, 25 + u, "Y");
    g.linea(hx - 12, 10 + u, hx + 6, 9 + u, "3").linea(hx + 6, 9 + u, hx + 13, 11 + u, "2").linea(hx + 8, 14 + u, hx + 8, 24 + u, "e"); for (const y of [15, 19, 23]) g.set(hx + 10, y + u, "3");
    /* cresta de crin sobre un peine de oro, con las puntas quemadas */
    g.poli([[hx - 8, 2 + u], [hx - 6, -5 + u], [hx + 1, -9 + u], [hx + 10, -8 + u], [hx + 17 + vuelo, -2 + u], [hx + 20 + vuelo, 8 + u], [hx + 21 + vuelo, 20 + u], [hx + 16 + vuelo, 15 + u], [hx + 14, 7 + u], [hx + 9, 1 + u], [hx, -3 + u], [hx - 4, 1 + u]], "c").tono([[hx + 10, -8 + u], [hx + 17 + vuelo, -2 + u], [hx + 20 + vuelo, 8 + u], [hx + 21 + vuelo, 20 + u], [hx + 17 + vuelo, 14 + u], [hx + 15, 4 + u], [hx + 9, -3 + u]], -1);
    for (const [a, c, d, e] of [[-5, 0, -4, -5], [-1, -3, 0, -7], [4, -2, 6, -7], [8, 0, 12, -5], [12, 4, 17, 0], [14, 9, 19, 7], [16, 14, 20, 13]]) g.linea(hx + a + (a > 10 ? vuelo : 0), c + u, hx + d + (a > 10 ? vuelo : 0), e + u, "a"); g.linea(hx - 5, -4 + u, hx + 2, -8 + u, "d").linea(hx - 6, 2 + u, hx + 1, -2 + u, "3").linea(hx + 1, -2 + u, hx + 10, 2 + u, "2").set(hx + 21 + vuelo, 19 + u, "9").set(hx + 17 + vuelo, 15 + u, "9").set(hx + 20 + vuelo, 9 + u, "9");
    hombrera(g, 42 + L, 28 + u, "f");
    if (!tras) { espada(); brazo(g, 42 + L, 30 + u, mx, my); }
    /* escudo de torre, con la garra del dragon marcada */
    const [ex, ey] = [esc[0], esc[1] + u]; brazo(g, 23 + L, 30 + u, ex + 5, ey, 7);
    g.poli([[ex - 9, ey - 17], [ex + 1, ey - 20], [ex + 11, ey - 17], [ex + 11, ey + 8], [ex + 1, ey + 21], [ex - 9, ey + 8]], "3").poli([[ex - 7, ey - 15], [ex + 1, ey - 18], [ex + 9, ey - 15], [ex + 9, ey + 7], [ex + 1, ey + 18], [ex - 7, ey + 7]], "b").poli([[ex - 7, ey - 15], [ex + 1, ey - 18], [ex + 1, ey + 18], [ex - 7, ey + 7]], "c").linea(ex + 10, ey - 16, ex + 10, ey + 8, "2").linea(ex + 10, ey + 8, ex + 1, ey + 20, "2").linea(ex - 9, ey - 17, ex - 9, ey + 7, "4");
    g.mapa(ex - 4, ey - 12, ["4...4...3", "44.444.33", "444444333", ".4444333.", ".4R4R3R3.", ".4444333."]); for (const k of [0, 5, 10]) g.linea(ex - 6 + k, ey - 2 + (k === 5 ? -1 : 0), ex - 2 + k * 0.8, ey + 11 - (k === 10 ? 3 : 0), "K").linea(ex - 5 + k, ey - 2 + (k === 5 ? -1 : 0), ex - 1 + k * 0.8, ey + 10 - (k === 10 ? 3 : 0), "9");
    g.contorno(); return fin(g, 33, 65, p(24));
  }

  /* ---------- Arquero Oscuro: ballestero de la muralla, capucha azul, celada abierta y carcaj de virotes ---------- */
  function ballestero(o = {}) {
    const { b = 0, L = 0, mano = [18, 33], ang = 172, vuelo = 0, paso = 0, ojos = 1, virote = 1, tensa = 0, llama = 0 } = o;
    const g = Object.assign(new Rejilla(104, 92), { dx: 30, dy: 20 }), u = b, hx = 28 + L;
    /* carcaj y capa corta */
    g.poli([[44 + L, 16 + u], [52 + L, 20 + u], [47 + L, 44 + u], [39 + L, 41 + u]], "v").linea(45 + L, 18 + u, 40 + L, 40 + u, "w").linea(43 + L, 22 + u, 50 + L, 25 + u, "3"); for (const [a, c] of [[45, 8], [48, 9], [51, 12]]) { g.linea(a + L, c + u, a - 1 + L, c + 10 + u, "x").mapa(a - 1 + L, c - 1 + u, ["d.d", "ddd", ".d."]); }
    g.poli([[25 + L, 22 + u], [44 + L, 22 + u], [48, 36], [52 + vuelo, 50], [47 + vuelo, 48], [43, 54], [38, 50], [30, 46]], "b").tono([[38 + L, 22 + u], [44 + L, 22 + u], [48, 36], [52 + vuelo, 50], [43, 52]], -1).set(51 + vuelo, 49, "9").set(43, 53, "9");
    piernas(g, paso);
    g.poli([[20 + L, 26 + u], [42 + L, 25 + u], [44 + L * 0.6, 36], [41, 47], [23, 47], [19 + L * 0.6, 36]], "g").tono([[36 + L, 25 + u], [42 + L, 25 + u], [44 + L * 0.6, 36], [41, 47], [34, 47], [38, 36]], -1).tono([[21 + L, 27 + u], [30 + L, 26 + u], [26 + L, 33 + u], [20 + L, 34 + u]], 1).linea(31 + L, 27 + u, 31, 44, "e");
    for (let y = 30; y < 44; y += 4) g.set(28 + L * 0.6, y + u * 0.5, "3").set(34 + L * 0.6, y + u * 0.5, "2"); g.linea(36, 34, 33, 38, "9").linea(33, 38, 35, 42, "9").set(32, 37, "9");
    g.poli([[22, 45], [42, 44], [43, 54], [38, 51], [34, 55], [29, 51], [23, 54]], "c").tono([[35, 45], [42, 44], [43, 54], [38, 51]], -1).linea(22, 45, 42, 44, "w").mapa(25, 45, ["ww", "vv", "vu"]).set(34, 54, "9");
    /* capucha con celada; la cara es solo fuego */
    g.poli([[hx - 11, 14 + u], [hx - 8, 4 + u], [hx, -1 + u], [hx + 9, 1 + u], [hx + 17 + vuelo, -2 + u], [hx + 14, 8 + u], [hx + 14, 21 + u], [hx + 8, 28 + u], [hx - 6, 28 + u], [hx - 10, 23 + u]], "c").tono([[hx + 6, 0 + u], [hx + 17 + vuelo, -2 + u], [hx + 14, 8 + u], [hx + 14, 21 + u], [hx + 8, 28 + u], [hx + 5, 24 + u], [hx + 8, 12 + u]], -1).tono([[hx - 8, 5 + u], [hx, 0 + u], [hx + 5, 1 + u], [hx - 5, 8 + u]], 1);
    g.poli([[hx - 10, 11 + u], [hx - 5, 8 + u], [hx + 3, 9 + u], [hx + 5, 15 + u], [hx + 3, 22 + u], [hx - 3, 26 + u], [hx - 9, 23 + u]], "K").poli([[hx - 13, 10 + u], [hx - 7, 5 + u], [hx + 2, 5 + u], [hx + 6, 11 + u], [hx - 4, 12 + u]], "g").tono([[hx - 7, 6 + u], [hx + 1, 6 + u], [hx - 4, 9 + u], [hx - 11, 10 + u]], 1).linea(hx - 13, 11 + u, hx + 5, 12 + u, "e");
    if (ojos) g.mapa(hx - 8, 14 + u, ["999.999", ".Y9.9Y."]); g.set(hx - 5, 19 + u - llama, "9").set(hx - 2, 21 + u, "9").set(hx - 6, 22 + u, "9").set(hx, 19 + u + llama, "9"); g.poli([[hx - 9, 24 + u], [hx + 8, 24 + u], [hx + 12, 29 + u], [hx + 2, 32 + u], [hx - 11, 29 + u]], "b").linea(hx - 9, 25 + u, hx + 7, 25 + u, "d");
    /* ballesta de muralla: culata, verga de acero, cuerda y virote ardiendo */
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); brazo(g, 40 + L, 32 + u, ...p(-12, -1), 6);
    lin(g, p(-20, 2), p(12, 0), "u", 4); lin(g, p(-20, 1), p(12, -1), "w"); g.poli([p(-24, 6), p(-18, -1), p(-12, 3), p(-19, 7)], "v"); lin(g, p(-6, -1), p(10, -1), "C");
    const t = tensa ? -9 : 2; for (const s of [-1, 1]) { lin(g, p(12, 0), p(9, 9 * s), "C", 2); lin(g, p(9, 9 * s), p(4, 16 * s), "B", 2); lin(g, p(4, 16 * s), p(t, 0), "D"); g.set(...p(4, 16 * s), "3"); } lin(g, p(12, -2), p(12, 2), "3", 2);
    if (virote) { lin(g, p(t, -1), p(19, -1), "x"); g.poli([p(18, -4), p(25, -1), p(18, 2)], "9"); g.set(...p(20, -1), "Y").set(...p(22, -1), "Y"); }
    brazo(g, 24 + L, 31 + u, mx, my, 7); hombrera(g, 30 + L, 30 + u);
    g.contorno(); return fin(g, 33, 65, p(24));
  }

  /* ---------- El Guardian: bestia acorazada de los reyes, con las runas de Thrain en las escamas y la cadena rota ---------- */
  function guardian(o = {}) {
    const { b = 0, L = 0, boca = 0, cola = 0, pata = 0, ojos = 1, brillo = 0, baja = 0 } = o;
    const g = Object.assign(new Rejilla(208, 154), { dx: 50, dy: 48 }), u = b, S = "qrst";
    /* cola de placas que acaba en maza: 0 descansa, 1 en alto, 2 barre hacia adelante */
    const RUTA = [[[104, 62], [130, 58], [134, 22], [106, 8]], [[104, 60], [132, 40], [122, -24], [88, -36]], [[92, 44], [84, -44], [-6, -30], [-28, 44]]][cola];
    const pinta = () => {
      const q = (t) => { const [A0, B0, C0, D0] = RUTA, k = 1 - t; return [0, 1].map((i) => k * k * k * A0[i] + 3 * k * k * t * B0[i] + 3 * k * t * t * C0[i] + t * t * t * D0[i] + (i ? u * (1 - t) : 0)); };
      const n = cola === 2 ? 34 : 22; for (let i = 0; i <= n; i++) { const [x, y] = q(i / n), r = 11 - (i / n) * 6; g.elipse(x, y, r, r * 0.9, i % 2 ? "r" : "s").elipse(x - r * 0.3, y - r * 0.35, r * 0.5, r * 0.4, 1); if (i % 4 === 2) g.poli([[x - 2.5, y - r * 0.6], [x + 2.5, y - r * 0.6], [x + 1, y - r - 4]], "o"); if (i % 6 === 4) g.set(x, y, "9").set(x + 1, y + 1, "9"); }
      const [x, y] = q(1); for (const [a, c] of [[-13, 0], [-9, -10], [0, -13], [10, -9], [13, 1], [8, 10], [-3, 12], [-11, 8]]) g.poli([[x + a * 0.4 - c * 0.25, y + c * 0.4 + a * 0.25], [x + a, y + c], [x + a * 0.4 + c * 0.25, y + c * 0.4 - a * 0.25]], "o"); g.elipse(x, y, 8, 7.5, "r").elipse(x - 2, y - 2, 4.5, 4, 1).mapa(x - 2, y - 3, ["9..9", ".99.", ".99.", "9..9"]);
    };
    if (cola < 2) pinta();
    /* patas de alla */
    const zarpa = (x, y, w, c) => { g.poli([[x - w * 0.55, y - 7], [x + w * 0.5, y - 7], [x + w * 0.6, y], [x - w * 0.75, y]], c); for (let k = 0; k < 4; k++) { const a = x - w * 0.8 + k * w * 0.36; g.poli([[a, y - 5], [a + 4, y - 5], [a - 1, y + 1]], "p").set(a + 3, y - 4, "n"); } };
    const pata1 = (x0, x1, y0, f, y, w, c) => { g.poli([[x0, y0], [x1, y0], [f + w / 2, y - 5], [f - w / 2, y - 5]], c).tono([[x0 + (x1 - x0) * 0.6, y0], [x1, y0], [f + w / 2, y - 5], [f + w * 0.15, y - 5]], -1); zarpa(f, y, w, c); };
    pata1(48, 66, 66, 52, 98, 15, "q"); pata1(88, 104, 64, 100, 98, 16, "q");
    /* cuerpo: panza de cuero y lomo de escamas */
    const by = baja; g.poli([[34 + L, 60 + u], [104, 60 + u * 0.6], [104, 80], [86, 87], [50, 87], [36, 78]], "g").tono([[70, 74], [104, 66], [104, 80], [86, 87], [50, 87]], -1); for (let k = 0; k < 6; k++) g.linea(44 + k * 10, 80, 47 + k * 10, 86, "e");
    const LOMO = [[28 + L, 62 + u + by], [32 + L, 42 + u + by], [44 + L, 28 + u + by], [62 + L * 0.6, 20 + u + by * 0.5], [84, 22 + u * 0.6], [102, 34 + u * 0.4], [112, 52], [110, 70], [100, 78], [84, 72], [66, 78], [50, 74], [38 + L, 78 + u * 0.5]]; g.poli(LOMO, "r");
    const dentro = new Set(); g.zona(LOMO, (x, y) => dentro.add(x + "," + y));
    for (let f = 0; f < 8; f++) for (let k = 0; k < 11; k++) { /* tejas de abajo hacia arriba */
      const x = 26 + k * 9 + (f % 2 ? 4.5 : 0) + L * 0.6, y = 74 - f * 7 + u * 0.5; if (!dentro.has(Math.round(x) + "," + Math.round(y))) continue;
      const luz = y < 42 ? "t" : y < 58 ? "s" : "r", c = x > 92 ? "r" : luz; g.poli([[x - 5, y - 5], [x + 5, y - 5], [x + 4.5, y + 1], [x, y + 5], [x - 4.5, y + 1]], "q").poli([[x - 4, y - 5], [x + 4, y - 5], [x + 3.5, y], [x, y + 3.6], [x - 3.5, y]], c).linea(x - 3, y - 3, x + 1, y - 4, 1);
    }
    for (const [x, y, h] of [[42, 31, 9], [54, 24, 12], [67, 20, 13], [80, 21, 12], [92, 27, 10], [102, 37, 8]]) { const Y = y + u + by * 0.6; g.poli([[x - 5 + L * 0.6, Y + 3], [x + 5 + L * 0.6, Y + 3], [x + 5 + L * 0.6, Y - h]], "o").linea(x - 3 + L * 0.6, Y + 1, x + 4 + L * 0.6, Y - h + 2, "p").linea(x + 4 + L * 0.6, Y + 2, x + 5 + L * 0.6, Y - h + 3, "n"); }
    /* runas de Thrain talladas en el lomo */
    const RUNAS = [["..9..", ".9.9.", "9...9", ".9.9.", "9...9"], ["..9..", ".999.", "9.9.9", "..9..", "..9.."], ["9.9.9", "9.9.9", ".999.", "..9..", "..9.."]];
    [[62, 42], [76, 33], [90, 42]].forEach(([x, y], i) => { const X = x + L * 0.5, Y = y + u * 0.7; g.poli([[X - 3, Y - 3], [X + 8, Y - 3], [X + 8, Y + 8], [X - 3, Y + 8]], "q"); g.mapa(X, Y, RUNAS[i]); if (brillo % 2) g.set(X - 1, Y - 2, "9").set(X + 6, Y + 6, "9"); });
    /* patas de aca */
    pata1(80, 104, 62, 90, 101, 20, "r"); g.elipse(92, 66, 13, 12, "s").elipse(89, 62, 7, 6, 1).elipse(97, 71, 7, 6, -1);
    pata1(34 + L * 0.7, 56 + L * 0.7, 62 + u * 0.5, 38 - pata * 1.2, 101 - pata, 20, "r"); g.elipse(47 + L * 0.8, 63 + u, 13, 13, "s").elipse(44 + L * 0.8, 58 + u, 7, 7, 1).elipse(52 + L * 0.8, 68 + u, 7, 7, -1);
    if (cola === 2) pinta();
    /* cabeza ancha y baja, con cuernos de carnero viejo y collar real */
    const x = 16 + L, y = 56 + u + by;
    g.poli([[x + 10, y - 20], [x + 22, y - 24], [x + 28, y + 20], [x + 16, y + 24]], "2").poli([[x + 12, y - 19], [x + 18, y - 22], [x + 23, y + 20], [x + 17, y + 23]], "3").linea(x + 13, y - 18, x + 18, y + 21, "4"); for (const k of [-12, 0, 12]) g.elipse(x + 19 + k * 0.1, y + k, 2.4, 2.4, k ? "R" : "9");
    for (let k = 0; k < 5; k++) g.elipse(x + 21 + k * 1.5, y + 27 + k * 4, 2.6, 2.4, k % 2 ? "B" : "C").set(x + 21 + k * 1.5, y + 27 + k * 4, "#"); /* cadena rota */
    const q = boca * 7; if (boca) g.poli([[x - 20, y + 6], [x + 10, y + 4], [x + 8, y + 16 + q], [x - 14, y + 15 + q]], "R").poli([[x - 10, y + 10 + q], [x + 6, y + 9 + q], [x + 4, y + 14 + q], [x - 8, y + 14 + q]], "j");
    g.poli([[x - 19, y + 9 + q], [x - 8, y + 11 + q], [x + 14, y + 6 + q * 0.5], [x + 14, y + 17 + q * 0.5], [x + 2, y + 21 + q], [x - 14, y + 19 + q]], "r").tono([[x - 14, y + 16 + q], [x + 14, y + 11 + q * 0.5], [x + 14, y + 17 + q * 0.5], [x + 2, y + 21 + q], [x - 14, y + 19 + q]], -1); for (const [a, h] of [[-17, 7], [-11, 5], [-5, 6], [1, 5], [7, 5]]) g.poli([[x + a - 2, y + 11 + q], [x + a + 2.6, y + 11 + q], [x + a, y + 11 - h + q]], "p");
    g.poli([[x - 25, y + 1], [x - 22, y - 7], [x - 12, y - 12], [x - 2, y - 20], [x + 12, y - 20], [x + 19, y - 8], [x + 17, y + 6], [x + 8, y + 10], [x - 8, y + 9], [x - 22, y + 9]], "s").tono([[x + 6, y - 20], [x + 12, y - 20], [x + 19, y - 8], [x + 17, y + 6], [x + 8, y + 10], [x + 4, y + 9], [x + 9, y - 6]], -1).tono([[x - 21, y - 6], [x - 12, y - 11], [x - 2, y - 19], [x + 6, y - 19], [x - 3, y - 11], [x - 14, y - 5]], 1);
    for (const [a, c] of [[-20, 8], [-14, 9], [-7, 9], [0, 10], [7, 9]]) g.poli([[x + a - 2, y + c - 1], [x + a + 3, y + c - 1], [x + a, y + c + (a === -20 ? 8 : 5)]], "p").set(x + a + 2, y + c - 1, "n");
    g.elipse(x - 21, y - 1, 1.6, 2, "q").linea(x - 24, y + 5, x + 8, y + 6, "q").linea(x - 15, y - 7, x - 9, y - 4, "q").linea(x - 13, y - 3, x - 8, y - 1, "q").poli([[x - 9, y - 12], [x + 7, y - 14], [x + 8, y - 9], [x - 3, y - 7]], "q"); if (ojos) g.mapa(x - 5, y - 9, [".9999.", "99DD99", ".9999."]); else g.linea(x - 5, y - 8, x + 2, y - 8, "q");
    g.linea(x + 2, y - 5, x + 10, y + 3, "q").linea(x + 6, y - 6, x + 13, y + 1, "q"); /* cicatrices de cadena */
    const cuerno = [[8, -17, 5], [15, -26, 5], [25, -28, 4.6], [33, -22, 4.2], [35, -13, 3.6], [30, -6, 3], [23, -5, 2.2]]; cuerno.forEach(([a, c, r], i) => { if (i) { const [a0, c0, r0] = cuerno[i - 1]; for (let k = 0; k <= 8; k++) { const t = k / 8; g.elipse(x + a0 + (a - a0) * t, y + c0 + (c - c0) * t, r0 + (r - r0) * t, r0 + (r - r0) * t, "n"); } } }); cuerno.forEach(([a, c, r], i) => { if (!i) return; const [a0, c0] = cuerno[i - 1]; for (let k = 0; k <= 6; k++) { const t = k / 6, e = a0 + (a - a0) * t, f = c0 + (c - c0) * t; g.elipse(x + e + (i > 3 ? 1 : -1), y + f - (i < 4 ? r * 0.35 : -r * 0.1), r * 0.5, r * 0.4, "o"); } }); for (const [a, c, d, e] of [[10, -24, 16, -20], [17, -31, 20, -24], [27, -33, 26, -25], [35, -26, 30, -21], [38, -14, 32, -13], [33, -5, 29, -9]]) g.linea(x + a, y + c, x + d, y + e, "m"); g.linea(x + 11, y - 21, x + 15, y - 17, "3").linea(x + 12, y - 22, x + 16, y - 18, "3");
    g.poli([[x - 3, y - 19], [x + 1, y - 29], [x + 5, y - 19]], "o").linea(x, y - 21, x + 1, y - 27, "p").poli([[x - 13, y - 11], [x - 12, y - 18], [x - 8, y - 13]], "o");
    g.contorno(); return fin(g, 66, 101, [x, y]);
  }

  const resp = (f = {}) => [{ ...f }, { ...f, b: 1, vuelo: 1, llama: 1 }, { ...f, b: 1, vuelo: 1 }, { ...f, llama: 1, brillo: 1 }];
  const ACERO = "#3f434f", AZUL = "#3b5488", ORO = "#b98a3c";
  return {
    K: { fn: caballero, mat: { efgh: ACERO, abcd: AZUL, 1234: ORO, 9: "#ff8a3a" }, poses: { quieto: resp(), carga: [{ L: 3, esc: [16, 41], mano: [53, 17], ang: -62, paso: 1, vuelo: 2, tras: 1 }], golpe: [{ L: -5, b: 1, esc: [20, 44], mano: [8, 36], ang: 168, paso: 7, vuelo: 5, tras: 0 }], escudo: [{ L: -7, b: 1, esc: [-1, 38], mano: [52, 34], ang: -40, paso: 8, vuelo: 6 }], invoca: [{ mano: [46, 14], ang: -86 }], herido: [{ L: 5, b: 1, esc: [18, 46], mano: [54, 38], ang: 20, ojos: 0 }] } },
    KA: { fn: ballestero, mat: { efgh: ACERO, abcd: AZUL, 1234: ORO, 9: "#ff8a3a" }, poses: { quieto: resp({ mano: [17, 40], ang: 158, tensa: 1 }), carga: [{ mano: [14, 29], ang: 180, tensa: 1 }, { mano: [14, 29], ang: 180, tensa: 1, llama: 1 }], golpe: [{ L: 3, mano: [19, 28], ang: 186, virote: 0 }], invoca: [{ mano: [14, 29], ang: 180, tensa: 1 }], herido: [{ L: 5, b: 1, mano: [22, 44], ang: 140, ojos: 0, virote: 0 }] } },
    W: { fn: guardian, mat: { qrst: "#5b7472", efgh: "#7d6a55", 1234: "#c9973c", 9: "#7fdcff" }, poses: { quieto: resp(), carga: [{ L: 7, b: -2, pata: 12, boca: 1 }], golpe: [{ L: -10, b: 3, boca: 1, baja: 4 }], alza: [{ L: 4, cola: 1 }], cola: [{ L: -3, b: 2, cola: 2, boca: 1 }], invoca: [{ L: -2, b: -3, boca: 1, brillo: 1 }, { L: -2, b: -4, boca: 1 }], herido: [{ L: 6, b: 2, boca: 1, ojos: 0, baja: 4 }] } }
  };
};
