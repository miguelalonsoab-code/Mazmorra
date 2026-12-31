/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - los heroes en pixel art [0.15]. Miran a la derecha; pies en y=60, eje en x=30.
 * Cada clase se dibuja con lo que dice su historia en el Codice. Materiales por letra [de oscuro a claro]:
 * abcd ropa principal, efgh ropa secundaria, uvwx cuero, ABCD metal, ijkl piel, mnop hueso o madera clara,
 * 1234 pelo, 5678 pieles o lana, 9 y 0 brillos propios. Los colores de cada clase estan en HEROES. */
window.MD_ARTE_HEROES = (Rejilla) => {
  const SUELO = 60, Q = window.MD_ARTE_EQUIPO;
  /* margen para astas, sombreros y armas: las piezas se dibujan en su sitio y el lienzo es mas grande */
  const DX = 20, DY = 22;
  const lienzo = (eq) => Object.assign(new Rejilla(118, 92), { dx: DX, dy: DY }).vestir(eq);
  const fin = (g, orbe, ex = 30) => Object.assign(g, { dx: 0, dy: 0, ex: ex + DX, ey: SUELO + DY, orbe: [orbe[0] + DX, orbe[1] + DY] });
  const cab = (g, extra) => { g.contorno(); return fin(g, extra.orbe); };

  /* ---------- piezas comunes ---------- */
  /* trazo grueso con luz arriba y sombra abajo */
  function trazo(g, x0, y0, x1, y1, R, w = 5) {
    const d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (-(y1 - y0) / d) * (w / 2), ny = ((x1 - x0) / d) * (w / 2), s = ny >= 0 ? 1 : -1;
    g.poli([[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]], R[1]);
    g.tono([[x0 - nx * s, y0 - ny * s], [x1 - nx * s, y1 - ny * s], [x1 - nx * s * 0.2, y1 - ny * s * 0.2], [x0 - nx * s * 0.2, y0 - ny * s * 0.2]], 1);
  }
  function brazo(g, sx, sy, mx, my, R, { w = 6, mano = "ijkl", puno = "" } = {}) {
    g.z(3); const cx = (sx + mx) / 2 - 1, cy = Math.max((sy + my) / 2 + 2.5, Math.min(sy, my) + 2);
    trazo(g, sx, sy, cx, cy, R, w); trazo(g, cx, cy, mx - 0.5, my, R, w - 1); g.elipse(cx, cy, w / 2 - 0.4, w / 2 - 0.4, R[1]);
    if (puno) { const d = Math.hypot(mx - cx, my - cy) || 1, a = mx - ((mx - cx) / d) * 3, b = my - ((my - cy) / d) * 3; g.elipse(a, b, w / 2 + 0.3, w / 2 + 0.3, puno); }
    g.elipse(mx, my, 2.7, 2.6, mano[2]).set(mx, my - 2, mano[3]); g.linea(mx - 2, my + 1.6, mx + 1, my + 1.6, mano[0]);
  }
  function pierna(g, hx, fx, R, B, { w = 7, alto = 44, cana = 53, descalzo = false } = {}) {
    g.poli([[hx - w / 2, alto], [hx + w / 2, alto], [fx + w / 2 - 0.5, 56], [fx - w / 2 + 0.5, 56]], R[1]);
    g.tono([[hx - w / 2, alto], [hx - w / 6, alto], [fx - w / 6, 56], [fx - w / 2, 56]], -1).tono([[hx + w / 5, alto], [hx + w / 2, alto], [fx + w / 2, 56], [fx + w / 4, 56]], 1);
    if (g.eq[3]) descalzo = false; const p = descalzo ? "ijkl" : B; g.z(4);
    g.poli([[fx - w / 2, cana], [fx + w / 2, cana], [fx + w / 2 + 0.5, 56], [fx + w / 2 + 4, 58], [fx + w / 2 + 4, 60], [fx - w / 2, 60]], p[1]);
    g.linea(fx - w / 2, cana, fx + w / 2 - 1, cana, p[2]).linea(fx - w / 2, 59, fx + w / 2 + 3, 59, p[0]).linea(fx + w / 2, 57, fx + w / 2 + 2, 57, p[2]);
    if (descalzo) g.linea(fx - w / 2, 59, fx + w / 2 + 3, 59, "u").linea(fx, 57, fx + 2, 58, "v").linea(fx + 3, 57, fx + 4, 58, "v");
    Q.bota(g, g.eq[3], fx, w); g.z(0);
  }
  /* cara de tres cuartos: x,y es el centro de la cabeza. Cada heroe elige forma, ojos, cejas, nariz y boca; el color de piel va en su "mat" */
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
    g.z(0); const f = FORMA[forma], n = NARIZ[nariz];
    g.poli([[x - 8, y - 8], [x + 6, y - 9], [x + 9, y - 3], ...f.map(([a, b]) => [x + a, y + b]), [x - 8, y + 3]], "k");
    g.tono([[x - 8, y - 8], [x - 3, y - 8], [x - 2, y + 2], [x + f[2][0] - 1, y + f[2][1]], [x + f[3][0], y + f[3][1]], [x - 8, y + 3]], -1).linea(x - 1, y + f[2][1] - 2, x + 5, y + f[2][1] - 2, -1);
    g.mapa(x + 8, y + n[1], n[0]);
    if (ojos) {
      const [a, b] = OJOS[ojo]; const d = [g.dx || 0, g.dy || 0]; g.ojos = [[x + 1 + d[0], y + d[1]], [x + 6 + d[0], y + d[1]]]; g.mapa(x - (a[0].length > 2 ? 1 : 0), y - 1, a).mapa(x + 5, y - 1, b);
      const c = (x0, y0, x1, y1) => g.linea(x0, y0, x1, y1, ceja);
      if (cejas === "enojo") { c(x - 2, y - 4, x + 2, y - 2); c(x + 5, y - 2, x + 8, y - 4); } else if (cejas === "gruesa") { c(x - 2, y - 3, x + 2, y - 3); c(x - 2, y - 4, x + 1, y - 4); c(x + 5, y - 3, x + 8, y - 3); c(x + 5, y - 4, x + 7, y - 4); }
      else if (cejas === "alta") { c(x - 1, y - 4, x + 2, y - 5); c(x + 5, y - 5, x + 7, y - 4); } else if (cejas === "picara") { c(x - 1, y - 3, x + 2, y - 2); c(x + 4, y - 4, x + 7, y - 5); } else if (cejas === "caida") { c(x - 2, y - 2, x + 1, y - 4); c(x + 5, y - 4, x + 8, y - 2); }
      else { c(x - 1, y - 3, x + 2, y - 3); c(x + 5, y - 3, x + 7, y - 3); }
    } else g.linea(x - 1, y, x + 1, y + 1, "S").linea(x + 5, y + 1, x + 7, y, "S");
    if (boca) g.mapa(x + 2, y + 5, ["RRRR", "RRRR", ".RR."]); else g.mapa(x + 2, y + 6, BOCA[labio]);
  }
  const en = (mx, my, ang) => { const a = (ang * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (d, l = 0) => [mx + c * d - s * l, my + s * d + c * l]; };
  const lin = (g, p, q, c, w = 1) => { const [a, b] = p, [d, e] = q, v = Math.abs(d - a) < Math.abs(e - b); for (let k = 0; k < w; k++) g.linea(a + (v ? k : 0), b + (v ? 0 : k), d + (v ? k : 0), e + (v ? 0 : k), c); };

  /* ---------- 0.41: aspectos. Todo va con g.z(0): el color de la rareza no los toca y se ven con cualquier equipo ----------
   * Materiales propios de cada aspecto en ASPECTOS, abajo: qrst y EFGH, mas lo que cambie de la clase. */
  const ASP = {
    /* Piel de Lobo: la cabeza del lobo sobre el yelmo y la piel por la espalda */
    lobo_atras(g, L, u, v) {
      g.z(0).poli([[19 + L, 21 + u], [30 + L, 22 + u], [27, 42], [23 - v, 50], [21 - v, 57], [17 - v, 51], [14 - v, 58], [11 - v, 50], [6 - v, 53], [9 - v, 42], [13, 32]], "r");
      g.tono([[19 + L, 22 + u], [23 + L, 23 + u], [15 - v, 50], [11 - v, 50], [9 - v, 42], [13, 32]], 1); for (const [a, b] of [[16, 36], [13, 43], [19, 41], [16, 47], [21, 34], [22, 46]]) g.linea(a - v * 0.6, b, a - 2 - v * 0.6, b + 4, -1).set(a + 1 - v * 0.6, b, "t");
    },
    lobo(g, hx, L, u) {
      g.z(0); /* cuello de pelo, en puntas */
      g.poli([[17 + L, 24 + u], [24 + L, 21 + u], [38 + L, 22 + u], [40 + L, 27 + u], [37 + L, 32 + u], [35 + L, 28 + u], [32 + L, 33 + u], [29 + L, 29 + u], [26 + L, 34 + u], [23 + L, 29 + u], [18 + L, 33 + u], [17 + L, 28 + u], [13 + L, 30 + u]], "s").tono([[17 + L, 27 + u], [38 + L, 27 + u], [37 + L, 32 + u], [18 + L, 33 + u]], -1);
      for (const d of [20, 25, 30, 35]) g.linea(d + L, 23 + u, d - 1 + L, 26 + u, 1);
      /* cabeza: nuca, orejas y hocico sobre la frente */
      g.poli([[hx - 9, 24 + u], [hx - 13, 14 + u], [hx - 11, 5 + u], [hx - 6, -1 + u], [hx + 3, -3 + u], [hx + 9, 0 + u], [hx + 17, 3 + u], [hx + 18, 6 + u], [hx + 14, 8 + u], [hx + 2, 7 + u], [hx - 4, 10 + u], [hx - 5, 17 + u], [hx - 4, 23 + u]], "s");
      g.tono([[hx - 13, 14 + u], [hx - 11, 5 + u], [hx - 6, 4 + u], [hx - 6, 14 + u], [hx - 7, 23 + u], [hx - 9, 24 + u]], -1).tono([[hx - 5, 0 + u], [hx + 3, -3 + u], [hx + 9, 0 + u], [hx + 4, 2 + u]], 1).tono([[hx + 7, 5 + u], [hx + 18, 5 + u], [hx + 14, 8 + u], [hx + 5, 8 + u]], 1);
      g.poli([[hx - 8, 1 + u], [hx - 10, -7 + u], [hx - 1, -3 + u]], "r").linea(hx - 9, -5 + u, hx - 7, -1 + u, "s"); g.poli([[hx - 1, -1 + u], [hx - 1, -9 + u], [hx + 7, -2 + u]], "s").poli([[hx + 1, -2 + u], [hx + 0.5, -6 + u], [hx + 4.5, -2 + u]], "q");
      g.mapa(hx + 15, 2 + u, [".KK", "KKK", ".K."]).mapa(hx + 5, 1 + u, ["qqq", ".99", ".q."]); g.linea(hx + 8, 7 + u, hx + 15, 7 + u, "q"); for (const d of [9, 12, 14]) g.set(hx + d, 8 + u, "T").set(hx + d, 9 + u, "T");
      g.poli([[hx - 12, 12 + u], [hx - 16, 17 + u], [hx - 12, 18 + u], [hx - 14, 23 + u], [hx - 8, 22 + u]], "r");
    },
    /* Luna Vieja: manto de noche, barba de plata y una luna colgada del sombrero */
    luna_atras(g, L, u, v) {
      g.z(0).poli([[18 + L, 25 + u], [36 + L, 25 + u], [36, 40], [30, 57], [22 - v, 54], [17 - v, 58], [11 - v, 54], [6 - v, 56], [11 - v * 0.5, 40]], "r").tono([[18 + L, 25 + u], [22 + L, 25 + u], [13 - v, 54], [6 - v, 56], [11 - v * 0.5, 40]], 1).linea(17, 38, 15 - v, 55, -1);
      for (const [a, b, c] of [[13, 44, "0"], [10, 51, "9"], [17, 50, "0"], [15, 37, "9"], [19, 56, "0"]]) g.set(a - v * 0.7, b, c); g.mapa(11 - Math.round(v * 0.7), 46, [".0.", "0D0", ".0."]);
    },
    luna_barba(g, hx, L, u) {
      g.z(0).poli([[hx - 4, 18 + u], [hx, 21 + u], [hx + 9, 20 + u], [hx + 10, 24 + u], [hx + 8, 31 + u], [hx + 5, 36 + u], [hx + 4, 41 + u], [hx + 1, 36 + u], [hx - 3, 30 + u], [hx - 5, 24 + u]], "3").tono([[hx - 4, 19 + u], [hx - 1, 22 + u], [hx + 1, 35 + u], [hx - 3, 30 + u], [hx - 5, 24 + u]], -1).tono([[hx + 5, 22 + u], [hx + 9, 21 + u], [hx + 7, 31 + u], [hx + 5, 34 + u]], 1);
      for (const d of [1, 4]) g.linea(hx + d, 25 + u, hx + d + 1, 34 + u, -1); g.poli([[hx + 1, 20 + u], [hx + 5, 19 + u], [hx + 11, 20 + u], [hx + 12, 23 + u], [hx + 6, 22 + u], [hx, 23 + u]], "4").linea(hx + 4, 24 + u, hx + 7, 24 + u, "1");
    },
    luna(g, hx, u, chispa) {
      g.z(0).linea(hx - 17, 4 + u, hx - 19, 8 + u, "0").mapa(hx - 23, 8 + u, ["..999..", ".99D...", "99D....", "99.....", "99D....", ".999..9", "..9999."]);
      g.linea(hx - 6, 10 + u, hx + 7, 9 + u, "9").linea(hx - 6, 9 + u, hx + 6, 8 + u, "9"); for (const [a, b] of chispa ? [[-21, -4], [12, -1], [17, 7]] : [[-24, 1], [9, -5], [18, 2]]) g.set(hx + a, b + u, "0"); if (chispa) g.mapa(hx + 11, -2 + u, [".0.", "0D0", ".0."]);
    },
    /* Craneo de Cuervo: mascara de hueso con pico y capa de plumas */
    cuervo_atras(g, L, u, v) {
      g.z(0); for (const [x0, y0, x1, y1] of [[27, 36, 24, 57], [25, 35, 19, 59], [23, 33, 14, 57], [21, 31, 10, 52], [20, 28, 8, 45]]) { const a = x1 - v * 1.2, d = Math.hypot(a - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (a - x0) / d, k = 3.6; g.poli([[x0 + L + nx * k, y0 + u + ny * k], [a + nx * 2.4, y1 - 5 + ny * 2.4], [a, y1], [a - nx * 2.4, y1 - 5 - ny * 2.4], [x0 + L - nx * k, y0 + u - ny * k]], "r").linea((x0 + L + a) / 2, (y0 + u + y1) / 2, a + 0.5, y1 - 3, "t").linea(x0 + L + nx * 3, y0 + u + ny * 3, a + nx * 2, y1 - 4 + ny * 2, "q").linea(a + nx * 1.4, y1 - 6 + ny, a, y1 - 1, "s"); }
    },
    cuervo(g, hx, L, u) {
      g.z(0); for (const [a, b, c, d] of [[-7, 27, -19, 24], [-6, 29, -17, 31], [-4, 30, -12, 36], [2, 28, 9, 34], [-1, 30, -3, 37]]) g.poli([[hx + a - 2, b - 2 + u], [hx + a + 3, b + 1 + u], [hx + c, d + u]], "s").linea(hx + a, b + u, hx + c + 1, d + u, "t").linea(hx + a - 2, b - 2 + u, hx + c, d + u, "q");
      /* craneo y pico */
      g.poli([[hx - 3, 12 + u], [hx + 3, 9 + u], [hx + 9, 11 + u], [hx + 12, 15 + u], [hx + 19, 19 + u], [hx + 23, 25 + u], [hx + 21, 27 + u], [hx + 14, 23 + u], [hx + 6, 24 + u], [hx - 1, 23 + u], [hx - 4, 18 + u]], "o");
      g.tono([[hx - 3, 12 + u], [hx, 11 + u], [hx + 2, 23 + u], [hx - 1, 23 + u], [hx - 4, 18 + u]], -1).tono([[hx + 1, 10 + u], [hx + 8, 11 + u], [hx + 12, 15 + u], [hx + 19, 19 + u], [hx + 13, 18 + u], [hx + 5, 13 + u]], 1).linea(hx + 6, 21 + u, hx + 20, 24 + u, "m").linea(hx + 7, 22 + u, hx + 21, 26 + u, -1);
      g.elipse(hx + 5, 16.5 + u, 3.4, 3, "K").mapa(hx + 5, 15 + u, ["99", "9D"]).elipse(hx - 1, 17 + u, 1.4, 1.8, "K").linea(hx + 13, 18 + u, hx + 15, 19 + u, "m").linea(hx + 1, 10 + u, hx + 2, 13 + u, "m");
    },
    /* ---- 0.42: las otras siete. Alba de Hierro: sol detras de la cabeza, capa azul y visor cerrado con una rendija de luz */
    alba_atras(g, L, u, v, hx) {
      g.z(0); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283 + 0.13, r = i % 2 ? 17 : 21, c = [hx + Math.cos(a) * 12, 11 + u + Math.sin(a) * 12], n = [-Math.sin(a) * 2.2, Math.cos(a) * 2.2]; g.poli([[c[0] + n[0], c[1] + n[1]], [hx + Math.cos(a) * r, 11 + u + Math.sin(a) * r], [c[0] - n[0], c[1] - n[1]]], i % 2 ? "0" : "9"); }
      for (let i = 0; i < 72; i++) { const a = (i / 72) * 6.283; g.set(hx + Math.cos(a) * 13.5, 11 + u + Math.sin(a) * 13.5, "9").set(hx + Math.cos(a) * 12.5, 11 + u + Math.sin(a) * 12.5, "0"); }
      g.poli([[18 + L, 25 + u], [31 + L, 25 + u], [28, 46], [25 - v, 58], [8 - v * 1.5, 58], [12, 38]], "r").tono([[18 + L, 25 + u], [22 + L, 25 + u], [14 - v, 58], [8 - v * 1.5, 58], [12, 38]], 1).linea(19, 34, 17 - v, 56, -1).linea(8 - v * 1.5, 57, 24 - v, 57, "9");
    },
    alba(g, hx, L, u) {
      g.z(0).poli([[hx - 3, 12 + u], [hx + 10, 10 + u], [hx + 13, 15 + u], [hx + 9, 25 + u], [hx + 4, 28 + u], [hx - 2, 25 + u]], "G").tono([[hx - 3, 12 + u], [hx + 1, 12 + u], [hx + 2, 27 + u], [hx - 2, 25 + u]], -1).tono([[hx + 5, 11 + u], [hx + 10, 11 + u], [hx + 12, 15 + u], [hx + 7, 16 + u]], 1);
      g.linea(hx, 16 + u, hx + 11, 15 + u, "K").linea(hx, 17 + u, hx + 11, 16 + u, "9").linea(hx + 6, 18 + u, hx + 6, 25 + u, "K").linea(hx + 7, 18 + u, hx + 7, 25 + u, "9").linea(hx - 3, 12 + u, hx + 10, 10 + u, "9"); for (const [a, b] of [[2, 20], [3, 22], [10, 19], [9, 21]]) g.set(hx + a, b + u, "K");
      for (const [k, x1, y1] of [[0, -17, -6], [1, -18, 0], [2, -16, 6]]) g.poli([[hx - 5, 8 + k * 2 + u], [hx + x1, y1 + u], [hx - 7, 13 + k * 2 + u]], k === 1 ? "G" : "H").linea(hx - 6, 11 + k * 2 + u, hx + x1 + 1, y1 + 1 + u, "F");
      g.elipse(hx - 6, 12 + u, 2.6, 2.6, "9").set(hx - 6, 12 + u, "D");
    },
    /* Ceniza Roja: cuernos de dragon, melena de brasas y grietas encendidas en la piel */
    ceniza_atras(g, L, u, v, hx) {
      g.z(0); for (const [x, y, c] of [[-20, 8, "2"], [-22, 18, "3"], [-19, 27, "2"], [-17, 0, "3"], [-14, 34, "3"], [-9, -5, "2"]]) g.poli([[hx - 3, 6 + u], [hx + x - v, y + u], [hx - 4, 24 + u]], c); for (const [x, y] of [[-15, 10], [-16, 18], [-13, 25], [-12, 3]]) g.poli([[hx - 4, 10 + u], [hx + x - v, y + u], [hx - 5, 20 + u]], "0"); g.poli([[hx - 5, 12 + u], [hx - 11 - v, 14 + u], [hx - 5, 20 + u]], "9");
    },
    ceniza(g, hx, L, u, v, ch) {
      g.z(0); const cuerno = (d) => { const pts = [[5, 7, 3.4], [9, 4, 3.2], [13, 1, 2.8], [15, -4, 2.3], [14, -9, 1.7], [11, -13, 1.1], [8, -15, 0.7]]; pts.forEach(([a, b, r], i) => { g.elipse(hx + a * d + (d < 0 ? 1 : 0), b + u, r, r, i % 2 ? "s" : "r"); }); pts.slice(2).forEach(([a, b]) => g.set(hx + a * d - 1, b - 1 + u, "t")); g.set(hx + 8 * d, -16 + u, "0").set(hx + 9 * d, -14 + u, "9"); }; cuerno(-1); cuerno(1);
      for (const l of [[[31, 28], [29, 31], [32, 34], [30, 38], [31, 42]], [[24, 30], [26, 33], [23, 36], [25, 40]], [[37, 28], [35, 32], [37, 36], [34, 40]]]) for (let i = 1; i < l.length; i++) g.linea(l[i - 1][0] + L * 0.7, l[i - 1][1] + u, l[i][0] + L * 0.7, l[i][1] + u, i % 2 ? "0" : "9");
      g.linea(hx + 2, 13 + u, hx + 1, 20 + u, "0").linea(hx + 7, 13 + u, hx + 8, 18 + u, "0"); g.mapa(hx, 15 + u, ["99", "9D"]).mapa(hx + 5, 15 + u, ["99", "9D"]);
      for (const [a, b] of ch ? [[-14, -4], [15, 3], [-19, 14]] : [[-11, -9], [17, 10], [-17, 22]]) g.set(hx + a, b + u, "9");
    },
    /* Reina del Musgo: corona de ramas en flor y manto de hojas */
    musgo_atras(g, L, u, v, hx) {
      g.z(0); for (const [x, y, k] of [[22, 54, 0], [16, 56, 1], [11, 52, 0], [8, 45, 1], [9, 37, 0], [19, 48, 1], [14, 44, 0], [12, 31, 1], [18, 38, 0], [22, 44, 1], [17, 31, 0]]) { const a = x - v * (y > 40 ? 1 : 0.4) + (y < 40 ? L : 0), b = y + (y < 40 ? u : 0); g.poli([[a + 4, b - 9], [a + 5, b - 3], [a, b + 2], [a - 4, b - 1], [a - 2, b - 7]], k ? "s" : "r").linea(a + 3, b - 7, a - 1, b, k ? "q" : "t"); }
      for (const [x, y] of [[13, 49], [18, 42], [10, 40]]) g.mapa(x - v, y, [".9.", "9D9", ".9."]);
    },
    musgo(g, hx, L, u) {
      g.z(0); const r = (l) => { for (let i = 1; i < l.length; i++) g.linea(hx + l[i - 1][0], l[i - 1][1] + u, hx + l[i][0], l[i][1] + u, "G", 2).linea(hx + l[i - 1][0], l[i - 1][1] + 1 + u, hx + l[i][0], l[i][1] + 1 + u, "F"); };
      r([[-4, 5], [-9, -1], [-10, -8], [-7, -14]]); r([[-9, -1], [-16, -4], [-18, -9]]); r([[-10, -7], [-14, -13]]); r([[4, 4], [8, -2], [8, -9], [12, -14]]); r([[8, -2], [14, -4], [17, -9]]); r([[8, -8], [4, -13]]);
      g.linea(hx - 9, 8 + u, hx + 9, 7 + u, "G", 2).linea(hx - 9, 9 + u, hx + 9, 8 + u, "F");
      const hoja = (a, b, c = "s") => g.poli([[hx + a - 3, b + u], [hx + a, b - 2 + u], [hx + a + 3, b + u], [hx + a, b + 2 + u]], c).linea(hx + a - 2, b + u, hx + a + 1, b + u, "t"); for (const [a, b, c] of [[-8, 7], [-3, 6, "r"], [3, 6], [8, 6, "r"], [-17, -10], [-14, -14, "r"], [-7, -15], [12, -15], [17, -10, "r"], [4, -14]]) hoja(a, b, c);
      const flor = (a, b) => g.mapa(hx + a - 1, b - 1 + u, [".9.", "9D9", ".9."]); flor(-10, -4); flor(0, 6); flor(9, -5); flor(13, -4);
      /* cuello de hojas */ for (const [a, b, c] of [[-9, 28, "r"], [-5, 30, "s"], [0, 31, "r"], [5, 30, "s"], [9, 28, "r"]]) g.poli([[hx + a - 3, b - 3 + u], [hx + a + 3, b - 3 + u], [hx + a + 1, b + 4 + u]], c).linea(hx + a, b - 2 + u, hx + a + 1, b + 2 + u, "t"); flor(2, 29);
    },
    /* Doctor Cobre: escafandra con ventana verde y dos tanques a la espalda */
    cobre_atras(g, L, u, v, hx) {
      g.z(0); for (const [x, h] of [[14, 24], [8, 20]]) { const a = x + L, b = 50 - (x === 8 ? 3 : 0); g.poli([[a, b - h], [a + 3, b - h - 3], [a + 6, b - h - 3], [a + 9, b - h], [a + 9, b], [a, b]], "r").tono([[a, b - h], [a + 3, b - h], [a + 3, b], [a, b]], 1).tono([[a + 7, b - h], [a + 9, b - h], [a + 9, b], [a + 7, b]], -1).linea(a, b - h + 5, a + 8, b - h + 5, "t").linea(a, b - 5, a + 8, b - 5, "t"); g.poli([[a + 3, b - h + 8], [a + 6, b - h + 8], [a + 6, b - 8], [a + 3, b - 8]], "K").poli([[a + 4, b - h + 12], [a + 6, b - h + 12], [a + 6, b - 8], [a + 4, b - 8]], "9"); }
      g.linea(17 + L, 23 + u, 19 + L, 13 + u, "u", 3).linea(16 + L, 22 + u, 18 + L, 13 + u, "w");
    },
    cobre(g, hx, L, u, v, ch) {
      g.z(0); g.poli([[hx - 12, 25 + u], [hx + 11, 24 + u], [hx + 13, 29 + u], [hx + 8, 32 + u], [hx - 9, 33 + u], [hx - 14, 30 + u]], "r").linea(hx - 12, 26 + u, hx + 11, 25 + u, "t"); for (const d of [-10, -4, 2, 8]) g.set(hx + d, 29 + u, "t").set(hx + d + 1, 30 + u, "q");
      g.elipse(hx, 13 + u, 13.5, 13, "s").elipse(hx - 3, 9 + u, 8, 7, 1).tono([[hx - 13, 16 + u], [hx + 13, 18 + u], [hx + 8, 26 + u], [hx - 8, 26 + u]], -1).linea(hx - 4, 1 + u, hx - 7, 24 + u, "q").linea(hx - 3, 1 + u, hx - 6, 24 + u, "t");
      g.elipse(hx + 5, 14 + u, 8.4, 8.4, "r").elipse(hx + 5, 14 + u, 7.2, 7.2, "t").elipse(hx + 5, 14 + u, 6, 6, "K").elipse(hx + 5.4, 14.4 + u, 5, 5, "0"); g.linea(hx + 1, 11 + u, hx + 4, 9 + u, "D").linea(hx + 1, 12 + u, hx + 2, 11 + u, "D");
      g.mapa(hx + 3, 13 + u, ["KK..KK", "KD..KD"]).linea(hx + 4, 18 + u, hx + 8, 17 + u, "K"); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.4; g.set(hx + 5 + Math.cos(a) * 7.8, 14 + u + Math.sin(a) * 7.8, "q"); }
      g.poli([[hx - 3, -2 + u], [hx + 3, -2 + u], [hx + 3, 1 + u], [hx - 3, 1 + u]], "r").linea(hx - 5, -3 + u, hx + 5, -3 + u, "t").linea(hx - 5, -4 + u, hx + 5, -4 + u, "s"); g.elipse(hx - 10, 14 + u, 3, 3, "t").elipse(hx - 10, 14 + u, 1.5, 1.5, "q");
      for (const [a, b] of ch ? [[-14, 1], [-11, -4]] : [[-13, -2], [-15, 5]]) g.mapa(hx + a, b + u, [".9.", "9.9", ".9."]);
    },
    /* Novio de la Tumba [el eje del Nigromante es otro: hx = 27 + L]: chistera, calavera, corbatin y una rosa */
    novio_atras(g, L, u, v) {
      g.z(0).poli([[14 + L, 24 + u], [28 + L, 24 + u], [28, 44], [24 - v, 57], [19 - v, 49], [15 - v, 58], [10 - v, 50], [4 - v, 55], [9, 36]], "r").tono([[14 + L, 24 + u], [18 + L, 24 + u], [12 - v, 52], [4 - v, 55], [9, 36]], 1).linea(18, 34, 14 - v, 55, "t").linea(23, 38, 22 - v, 53, "q");
    },
    novio(g, L, u) {
      const hx = 27 + L; g.z(0).poli([[hx - 6, 7 + u], [hx + 1, 4 + u], [hx + 7, 6 + u], [hx + 9, 11 + u], [hx + 8, 16 + u], [hx + 5, 18 + u], [hx + 4, 22 + u], [hx - 2, 22 + u], [hx - 3, 18 + u], [hx - 7, 14 + u]], "o").tono([[hx - 6, 7 + u], [hx - 3, 7 + u], [hx - 2, 21 + u], [hx - 3, 18 + u], [hx - 7, 14 + u]], -1).tono([[hx + 1, 5 + u], [hx + 6, 6 + u], [hx + 7, 9 + u], [hx + 1, 9 + u]], 1);
      g.elipse(hx, 12.5 + u, 2.6, 2.8, "K").elipse(hx + 6, 12.5 + u, 2, 2.6, "K").mapa(hx, 12 + u, ["yy", "y."]).mapa(hx + 6, 12 + u, ["yy", "y."]).set(hx + 3, 16 + u, "K").set(hx + 4, 16 + u, "K"); for (const d of [-1, 1, 3, 5]) g.linea(hx + d, 18 + u, hx + d, 20 + u, "m");
      /* chistera abollada */ g.poli([[hx - 13, 6 + u], [hx + 1, 2 + u], [hx + 14, 3 + u], [hx + 14, 5 + u], [hx + 2, 5 + u], [hx - 12, 9 + u]], "s").linea(hx - 12, 6 + u, hx + 13, 2 + u, "t"); g.poli([[hx - 9, 4 + u], [hx - 11, -13 + u], [hx - 2, -17 + u], [hx + 8, -15 + u], [hx + 8, 2 + u]], "r").tono([[hx - 9, 4 + u], [hx - 11, -13 + u], [hx - 7, -14 + u], [hx - 5, 4 + u]], 1).tono([[hx + 4, -15 + u], [hx + 8, -15 + u], [hx + 8, 2 + u], [hx + 5, 2 + u]], -1).linea(hx - 10, -14 + u, hx + 7, -16 + u, "t"); g.poli([[hx - 9, 0 + u], [hx + 8, -2 + u], [hx + 8, 1 + u], [hx - 9, 3 + u]], "9").linea(hx - 9, 0 + u, hx + 8, -2 + u, "0"); g.mapa(hx + 1, -11 + u, ["K..K", ".KK."]);
      /* corbatin y rosa */ g.poli([[hx - 6, 23 + u], [hx - 1, 25 + u], [hx + 4, 23 + u], [hx + 4, 28 + u], [hx - 1, 26 + u], [hx - 6, 28 + u]], "9").set(hx - 1, 25 + u, "0").set(hx - 1, 26 + u, "0");
      g.elipse(hx - 9, 28 + u, 3, 2.8, "9").mapa(hx - 10, 27 + u, ["00.", ".0."]).linea(hx - 9, 31 + u, hx - 10, 35 + u, "G"); g.set(hx - 8, 32 + u, "5");
    },
    /* Guardiana de Thrain: piedra tallada en los hombros, corona de roca y la vela encendida */
    thrain_atras(g, L, u, v, hx) {
      g.z(0); for (const [x, y, k] of [[-21, 22, 0], [-24, 36, 1], [-19, 8, 1], [20, 10, 0]]) { const a = hx + x, b = y + u - v; g.poli([[a - 3, b - 4], [a + 3, b - 5], [a + 4, b + 3], [a, b + 6], [a - 4, b + 2]], "r").tono([[a - 3, b - 4], [a, b - 5], [a, b + 5], [a - 4, b + 2]], 1).mapa(a - 1, b - 2, k ? ["9.9", ".9.", ".9."] : ["9..", "99.", "9.9"]); }
    },
    thrain(g, hx, L, u, v, ch) {
      g.z(0); for (const [x, w] of [[20 + L, 1], [41 + L, 0]]) { g.poli([[x - 7, 42 + u], [x - 6, 35 + u], [x - 1, 32 + u], [x + 5, 34 + u], [x + 7, 41 + u], [x + 1, 44 + u]], "s").tono([[x - 6, 36 + u], [x - 1, 33 + u], [x + 3, 34 + u], [x - 3, 38 + u]], 1).tono([[x - 7, 41 + u], [x + 6, 40 + u], [x + 1, 44 + u]], -1).mapa(x - 2, 36 + u, w ? ["9.9", ".9.", "9.9", ".9."] : ["99.", "9.9", "99.", "9.."]); }
      /* corona de roca */ g.poli([[hx - 12, 21 + u], [hx - 13, 11 + u], [hx - 9, 15 + u], [hx - 8, 5 + u], [hx - 3, 12 + u], [hx + 1, 7 + u], [hx + 3, 12 + u], [hx + 10, 9 + u], [hx + 10, 14 + u], [hx + 14, 11 + u], [hx + 13, 18 + u]], "s").tono([[hx - 12, 20 + u], [hx - 13, 11 + u], [hx - 9, 15 + u], [hx - 8, 5 + u], [hx - 6, 12 + u], [hx - 4, 19 + u]], 1).tono([[hx - 11, 19 + u], [hx + 13, 16 + u], [hx + 13, 18 + u], [hx - 12, 21 + u]], -1); g.linea(hx - 10, 18 + u, hx + 11, 15 + u, "9"); for (const d of [-7, -1, 5]) g.linea(hx + d, 13 + u, hx + d, 16 + u, "9");
      /* llama */ g.poli([[hx + 6, 9 + u], [hx + 2, 3 + u], [hx + 5 + (ch ? 1 : 0), -8 + u], [hx + 7, -3 + u], [hx + 10, -5 + u - (ch ? 2 : 0)], [hx + 11, 4 + u]], "0").poli([[hx + 6, 8 + u], [hx + 4, 3 + u], [hx + 6, -3 + u], [hx + 9, 3 + u]], "9").linea(hx + 6, 3 + u, hx + 7, 6 + u, "D");
      for (const [a, b] of [[-8, 34], [11, 34], [-9, 41], [12, 41]]) g.linea(hx + a - 1, b + u, hx + a + 1, b + u, "9");
    },
    /* Coro de Invierno: corona de hielo, capa con piel blanca y barba de carambanos */
    invierno_atras(g, L, u, v) {
      g.z(0).poli([[16 + L, 24 + u], [32 + L, 24 + u], [29, 44], [27 - v, 58], [6 - v * 1.4, 58], [10, 38]], "b").tono([[16 + L, 24 + u], [21 + L, 24 + u], [13 - v, 58], [6 - v * 1.4, 58], [10, 38]], 1).linea(20, 34, 17 - v, 54, -1); for (let x = 7; x < 27; x += 4) g.elipse(x - v, 57, 2.8, 2.6, "G").set(x - 1 - v, 56, "H");
      for (const [a, b] of [[13, 42], [17, 49], [11, 50]]) g.mapa(a - v, b, ["t.t", ".D.", "t.t"]);
    },
    invierno(g, hx, L, u, v, ch) {
      g.z(0); /* cuello de piel */ for (let i = 0; i < 7; i++) { const x = 16 + L + i * 4, y = 28 + u - Math.sin(i / 6 * 3.14) * -3; g.elipse(x, y - 3, 3.2, 3, "G").elipse(x - 0.6, y - 4, 1.8, 1.4, "H"); }
      /* barba de hielo */ g.poli([[hx - 5, 17 + u], [hx, 20 + u], [hx + 11, 19 + u], [hx + 10, 26 + u], [hx + 8, 38 + u], [hx + 6, 29 + u], [hx + 4, 43 + u], [hx + 1, 30 + u], [hx - 2, 39 + u], [hx - 3, 28 + u], [hx - 6, 32 + u], [hx - 7, 23 + u]], "s").tono([[hx - 5, 17 + u], [hx - 2, 19 + u], [hx - 3, 28 + u], [hx - 6, 32 + u], [hx - 7, 23 + u]], -1).linea(hx + 4, 23 + u, hx + 4, 39 + u, "t").linea(hx + 8, 22 + u, hx + 8, 34 + u, "t").linea(hx - 1, 24 + u, hx - 2, 36 + u, "t"); g.poli([[hx + 1, 19 + u], [hx + 7, 17 + u], [hx + 14, 19 + u], [hx + 16, 24 + u], [hx + 8, 21 + u], [hx + 1, 23 + u]], "t").set(hx + 5, 20 + u, "D").set(hx + 11, 20 + u, "D");
      /* corona */ for (const [a, b, c, w] of [[-8, 9, -13, 3], [-4, 5, -9, 3], [1, 4, -14 + 1, 3.4], [6, 5, -8, 3], [10, 8, -3, 2.4]]) g.poli([[hx + a - w, b + u], [hx + a + (a < 0 ? -2 : a > 5 ? 2 : 0), c + u], [hx + a + w, b + u]], "s").linea(hx + a - w + 1, b - 1 + u, hx + a + (a < 0 ? -2 : a > 5 ? 2 : 0), c + 1 + u, "t").linea(hx + a + 1, b - 1 + u, hx + a + 1, b - 5 + u, "r"); g.linea(hx - 10, 9 + u, hx + 11, 7 + u, "t").linea(hx - 10, 10 + u, hx + 11, 8 + u, "r");
      for (const [a, b] of ch ? [[-17, 2], [15, -2], [-14, 34]] : [[-15, -5], [18, 5], [-18, 26]]) g.mapa(hx + a, b + u, [".D.", "DtD", ".D."]);
    }
  };

  /* ---------- Guerrero: soldado sin compania; yelmo abollado, peto de cuero, espada con muescas ---------- */
  function guerrero(o = {}) {
    const { b = 0, L = 0, mano = [44, 37], ang = -62, esc = [46, 38], paso = 0, ojos = 1, boca = 0, vuelo = 0, asp = 0 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (asp) ASP.lobo_atras(g, L, u, vuelo); else
    g.poli([[20 + L, 25 + u], [30 + L, 25 + u], [27, 44], [22 - vuelo, 55], [17 - vuelo, 52], [14 - vuelo, 55], [10 - vuelo, 50], [16, 36]], "b").tono([[20 + L, 25 + u], [23 + L, 25 + u], [16 - vuelo, 52], [10 - vuelo, 50], [16, 36]], 1).linea(22, 34, 18 - vuelo, 50, -1);
    pierna(g, 26, 24, "efgh", "uvwx"); pierna(g, 33, 34 + paso, "efgh", "uvwx");
    /* escudo del lado de alla */ g.z(3);
    const [ex, ey] = [esc[0], esc[1] + u];
    g.elipse(ex, ey, 8.6, 10.6, "B").elipse(ex - 0.4, ey - 0.4, 7, 9, "v").elipse(ex - 2, ey - 2, 4.6, 6, 1).linea(ex - 1, ey - 9, ex - 1, ey + 8, "u").linea(ex + 3, ey - 7, ex + 3, ey + 6, "u").elipse(ex, ey, 2.6, 2.8, "C").set(ex - 1, ey - 1, "D").linea(ex - 6, ey + 4, ex - 3, ey + 6, "u").linea(ex - 7, ey - 5, ex - 3, ey - 9, "C");
    /* peto de cuero hervido, cinturon y faldon */
    g.poli([[21 + L, 26 + u], [36 + L, 25 + u], [38 + L * 0.6, 35], [36, 45], [22, 45], [20 + L * 0.6, 35]], "v").tono([[21 + L, 26 + u], [25 + L, 26 + u], [25, 45], [22, 45], [20 + L * 0.6, 35]], -1).tono([[31 + L, 26 + u], [36 + L, 26 + u], [37, 35], [33, 36]], 1);
    g.linea(24 + L, 32 + u, 37 + L * 0.7, 31 + u, -1).linea(23, 38, 37, 37, -1); for (const d of [26, 30, 34]) g.set(d + L * 0.7, 34, "x").set(d, 40, "x");
    g.poli([[21, 44], [37, 44], [38, 50], [33, 49], [30, 52], [26, 49], [21, 50]], "u").linea(21, 44, 36, 44, "w").mapa(30, 43, ["CD", "CC", "BC"]).linea(26, 46, 26, 49, "v").linea(33, 46, 33, 48, "v");
    /* bufanda del estandarte */ g.z(0);
    g.poli([[21 + L, 24 + u], [37 + L, 23 + u], [38 + L, 27 + u], [30 + L, 30 + u], [21 + L, 28 + u]], "c").linea(23 + L, 28 + u, 35 + L, 27 + u, -1).poli([[21 + L, 26 + u], [17 + L - vuelo, 29 + u], [13 + L - vuelo, 35 + u], [17 + L, 34 + u], [22 + L, 29 + u]], "c");
    /* cabeza con yelmo abollado */
    cara(g, hx + 1, 15 + u, { ojos, boca, forma: "cuadrada", ojo: "fino", cejas: "gruesa", nariz: "rota", labio: "seria" }); if (ojos) g.linea(hx + 6, 10 + u, hx + 8, 18 + u, "l"); /* cicatriz */ for (const [a, b] of [[2, 21], [4, 22], [6, 21], [8, 20], [0, 23], [3, 24], [6, 24]]) g.set(hx + a, b + u, "i"); /* barba de tres dias */ g.linea(hx - 2, 23 + u, hx + 7, 23 + u, "2").linea(hx - 4, 21 + u, hx - 1, 24 + u, "2").set(hx + 6, 21 + u, "1").set(hx + 1, 22 + u, "1").set(hx + 8, 22 + u, "1");
    g.z(2); g.poli([[hx - 9, 13 + u], [hx - 8, 6 + u], [hx - 3, 1 + u], [hx + 4, 1 + u], [hx + 9, 5 + u], [hx + 11, 11 + u], [hx - 2, 12 + u], [hx - 3, 22 + u], [hx - 8, 20 + u]], "B").tono([[hx - 5, 4 + u], [hx - 2, 2 + u], [hx + 3, 2 + u], [hx, 5 + u], [hx - 4, 9 + u]], 1).tono([[hx - 9, 13 + u], [hx - 6, 10 + u], [hx - 5, 20 + u], [hx - 8, 20 + u]], -1);
    g.linea(hx - 7, 11 + u, hx + 11, 10 + u, "C").linea(hx - 7, 12 + u, hx + 10, 11 + u, "A").mapa(hx + 4, 4 + u, [".AA", "ABA", "CAA", ".C."]).linea(hx + 9, 11 + u, hx + 9, 15 + u, "B");
    /* espada oxidada */
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Guerrero(g.z(1), p, g.eq[0]); else { lin(g, p(3), p(25), "B", 3); lin(g, p(3), p(26), "C", 2); lin(g, p(5, -0.4), p(25, -0.4), "D"); for (const d of [8, 13, 19]) g.set(...p(d, 0.6), "x"); g.set(...p(16, 1), "A"); lin(g, p(2.5, -4), p(2.5, 4), "w", 2); lin(g, p(-4), p(1), "u", 2); g.set(...p(-5), "C"); }
    brazo(g, 24 + L, 29 + u, mx, my, "uvwx", { puno: "B" }); g.elipse(24 + L, 28 + u, 4.4, 4, "B").elipse(23 + L, 27 + u, 2.4, 1.8, 1);
    Q.casco(g, g.eq[1], [hx + 6, 7 + u], [hx + 1, 1 + u], "cresta"); Q.pechera(g, g.eq[2], [24 + L, 28 + u], [32 + L * 0.7, 35 + u]); if (asp) ASP.lobo(g, hx, L, u);
    return cab(g, { orbe: p(18) });
  }

  /* ---------- Mago: aprendiz de la Academia; sombrero de estrellas gastadas, mangas quemadas, vara de fresno con una hoja ---------- */
  function mago(o = {}) {
    const { b = 0, L = 0, mano = [43, 36], ang = -84, paso = 0, ojos = 1, boca = 0, vuelo = 0, chispa = 0, asp = 0 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (asp) ASP.luna_atras(g, L, u, vuelo);
    pierna(g, 26, 24, "efgh", "uvwx", { descalzo: true }); pierna(g, 33, 34 + paso, "efgh", "uvwx", { descalzo: true });
    g.z(3); trazo(g, 34 + L, 29 + u, 40 + L, 39 + u, "efgh", 6);
    g.poli([[22 + L, 26 + u], [35 + L, 25 + u], [37 + L * 0.5, 38], [39 + paso, 54], [33 + paso * 0.6, 56], [29, 54], [23, 56], [16 - vuelo, 55], [20, 38]], "f").tono([[22 + L, 26 + u], [26 + L, 26 + u], [24, 40], [21, 55], [16 - vuelo, 55], [20, 38]], -1).tono([[32 + L, 26 + u], [35 + L, 26 + u], [37 + L * 0.5, 38], [39 + paso, 54], [35 + paso, 54], [33, 40]], 1);
    g.linea(27, 42, 26, 53, -1).linea(31, 42, 32 + paso * 0.5, 53, -1).poli([[20.5, 41], [36.5, 40], [37, 43], [20.5, 44]], "c").linea(21, 43, 36, 42, -1).poli([[24, 43], [27, 43], [26, 51], [23, 50]], "c").linea(17 - vuelo, 54, 38 + paso, 53, "a", 1);
    g.mapa(29, 47, ["K.K", ".K."]); g.poli([[17, 40], [23, 40], [24, 47], [16, 47]], "w").linea(17, 40, 22, 40, "x").linea(17, 43, 23, 43, "u").set(20, 44, "D"); /* cuaderno al cinto */
    cara(g, hx + 1, 17 + u, { ojos, boca, forma: "redonda", ojo: "grande", cejas: "alta", nariz: "chica", labio: "sonrisa" }); for (const [a, b] of [[0, 21], [2, 20], [3, 22], [7, 20], [8, 22]]) g.set(hx + a, b + u, "i"); /* pecas */
    g.poli([[hx - 8, 10 + u], [hx - 2, 9 + u], [hx - 3, 15 + u], [hx - 5, 22 + u], [hx - 9, 25 + u], [hx - 10, 18 + u]], "2").tono([[hx - 8, 11 + u], [hx - 5, 10 + u], [hx - 7, 22 + u], [hx - 9, 20 + u]], 1).mapa(hx + 2, 11 + u, ["2322", ".2.2"]);
    if (asp) ASP.luna_barba(g, hx, L, u);
    /* sombrero: ala ancha y punta vencida */ g.z(2);
    g.poli([[hx - 7, 9 + u], [hx - 6, 1 + u], [hx - 10, -4 + u], [hx - 17, -3 + u], [hx - 14, -8 + u], [hx - 5, -8 + u], [hx + 2, -2 + u], [hx + 7, 8 + u]].map(([x, y]) => [x, y + 6]), "b");
    g.tono([[hx - 13, -1 + u], [hx - 5, -1 + u], [hx + 1, 4 + u], [hx + 2, 13 + u], [hx - 2, 8 + u], [hx - 7, 2 + u]], 1).tono([[hx - 7, 15 + u], [hx - 6, 7 + u], [hx - 4, 8 + u], [hx - 3, 15 + u]], -1);
    g.poli([[hx - 14, 14 + u], [hx - 6, 11 + u], [hx + 8, 10 + u], [hx + 15, 12 + u], [hx + 9, 15 + u], [hx - 7, 16 + u]], "c").linea(hx - 13, 15 + u, hx + 12, 13 + u, -1).linea(hx - 6, 11 + u, hx + 7, 10 + u, "a").set(hx - 2, 6 + u, "9").mapa(hx - 1, 5 + u, [".9.", "999", ".9."]).set(hx - 5, 1 + u, "9").set(hx - 9, 1 + u, "d").set(hx + 4, 11 + u, "9").set(hx - 4, 9 + u, "d").set(hx - 10, 13 + u, "9");
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Mago(g.z(1), p, g.eq[0]); else { lin(g, p(-20), p(22), "n", 2); lin(g, p(-20, 0), p(22, 0), "o"); g.set(...p(8), "m").set(...p(-7), "m").set(...p(15, 1), "p"); lin(g, p(22), p(26, -4), "n", 2); lin(g, p(22), p(26, 3), "o"); lin(g, p(13), p(15, -4), "n"); }
    brazo(g, 24 + L, 30 + u, mx, my, "efgh", { w: 7, puno: "a" }); g.set(mx - 4, my + 2, "9").set(mx - 5, my - 1, "0");
    Q.casco(g, g.eq[1], [hx + 4, 12 + u], [hx, 9 + u], "estrellas"); Q.pechera(g, g.eq[2], [24 + L, 29 + u], [32 + L * 0.7, 34 + u]); if (asp) ASP.luna(g, hx, u, chispa);
    g.contorno(); const [hx2, hy2] = p(15, -5); g.mapa(hx2 - 1, hy2 - 2, [".H.", "HGH", ".G."]); /* la hoja viva */
    const [fx, fy] = p(28); if (!g.eq[0]) g.mapa(fx - 2, fy - 3, [["..0..", ".090.", ".9D9.", ".090."], [".0...", ".00..", "09D9.", ".090."]][chispa % 2]);
    return fin(g, [fx, fy]);
  }

  /* ---------- Picaro: capucha, embozo, jubon de doce bolsillos y dos dagas ---------- */
  function picaro(o = {}) {
    const { b = 0, L = 2, mano = [45, 40], ang = -30, mano2 = [40, 33], ang2 = -50, paso = 0, ojos = 1, vuelo = 0, asp = 0 } = o, g = lienzo(o.eq), u = b + 2, hx = 32 + L;
    if (asp) ASP.cuervo_atras(g, L, u, vuelo); else
    g.poli([[20 + L, 27 + u], [30 + L, 26 + u], [26, 42], [20 - vuelo, 50], [16 - vuelo, 47], [12 - vuelo, 48], [16, 38]], "b").tono([[20 + L, 27 + u], [23 + L, 27 + u], [16 - vuelo, 47], [12 - vuelo, 48], [16, 38]], 1);
    const daga = (m, a, atras) => { const p = en(m[0], m[1] + u, a); if (g.eq[0]) Q.ARMAS.Picaro(g.z(1), p, g.eq[0]); else { lin(g, p(2), p(13), "C", 2); lin(g, p(2, -0.5), p(14, -0.5), "D"); lin(g, p(2, -2.5), p(2, 2.5), "3", 1); lin(g, p(-3), p(1), "u", 2); if (!atras) g.set(...p(8, 1), "A"); } return p; };
    daga(mano2, ang2, 1); brazo(g, 36 + L, 30 + u, mano2[0], mano2[1] + u, "efgh", { w: 5, mano: "uvwx" });
    pierna(g, 26, 22, "efgh", "uvwx", { w: 6, cana: 50 }); pierna(g, 34, 37 + paso, "efgh", "uvwx", { w: 6, cana: 50 });
    g.z(3); g.poli([[23 + L, 27 + u], [36 + L, 26 + u], [37 + L * 0.5, 37], [36, 46], [23, 46], [22 + L * 0.5, 37]], "v").tono([[23 + L, 27 + u], [26 + L, 27 + u], [26, 46], [23, 46], [22 + L * 0.5, 37]], -1).linea(31 + L, 29 + u, 31, 45, "x");
    for (const [x, y] of [[25, 34], [33, 34], [25, 39], [33, 39]]) g.poli([[x + L * 0.5, y], [x + 4 + L * 0.5, y], [x + 4 + L * 0.5, y + 4], [x + L * 0.5, y + 4]], "u").linea(x + L * 0.5, y, x + 3 + L * 0.5, y, "w"); g.set(35 + L * 0.5, 34, "3").set(35 + L * 0.5, 33, "4");
    g.linea(23, 45, 36, 44, "x").mapa(20, 45, ["wx.", "vwv", ".v."]).set(30, 45, "D");
    /* cabeza: capucha y embozo; solo los ojos */
    cara(g, hx + 1, 17 + u, { ojos, ojo: "astuto", cejas: "picara", forma: "fina", nariz: "punta", ceja: "S" }); if (ojos) g.linea(hx + 1, 12 + u, hx + 1, 14 + u, "l"); g.poli([[hx - 5, 19 + u], [hx + 10, 18 + u], [hx + 9, 25 + u], [hx + 2, 28 + u], [hx - 6, 26 + u]], "2").tono([[hx + 2, 19 + u], [hx + 10, 18 + u], [hx + 9, 22 + u], [hx + 3, 23 + u]], 1).linea(hx - 4, 23 + u, hx + 8, 22 + u, -1);
    g.poli([[hx - 6, 25 + u], [hx - 10 - vuelo, 28 + u], [hx - 16 - vuelo, 29 + u], [hx - 12 - vuelo, 32 + u], [hx - 4, 29 + u]], "3").linea(hx - 7, 28 + u, hx - 13 - vuelo, 31 + u, -1);
    g.z(2); g.poli([[hx + 9, 9 + u], [hx + 6, 5 + u], [hx - 1, 4 + u], [hx - 8, 8 + u], [hx - 14, 12 + u], [hx - 10, 15 + u], [hx - 10, 24 + u], [hx - 5, 28 + u], [hx - 3, 20 + u], [hx - 2, 13 + u], [hx + 5, 11 + u], [hx + 11, 14 + u]], "c").tono([[hx + 6, 5 + u], [hx - 1, 4 + u], [hx - 7, 8 + u], [hx - 1, 8 + u], [hx + 6, 8 + u]], 1).tono([[hx - 12, 12 + u], [hx - 7, 13 + u], [hx - 6, 26 + u], [hx - 10, 24 + u]], -1).linea(hx - 2, 13 + u, hx + 5, 11 + u, "a").linea(hx + 6, 12 + u, hx + 10, 14 + u, "a");
    const p = daga(mano, ang); brazo(g, 25 + L, 31 + u, mano[0], mano[1] + u, "abcd", { w: 6, mano: "uvwx" });
    Q.casco(g, g.eq[1], [hx + 4, 8 + u], [hx - 1, 4 + u], "antifaz"); Q.pechera(g, g.eq[2], [25 + L, 30 + u], [32 + L * 0.5, 37 + u]); if (asp) ASP.cuervo(g, hx, L, u);
    return cab(g, { orbe: p(9) });
  }

  /* ---------- Paladin: yelmo con el sol naciente, mil anillas, tabardo del Alba y martillo feo y honesto ---------- */
  function paladin(o = {}) {
    const { b = 0, L = 0, mano = [43, 38], ang = -72, paso = 0, ojos = 1, boca = 0, vuelo = 0 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (o.asp) ASP.alba_atras(g, L, u, o.vuelo || 0, hx);
    g.poli([[19 + L, 25 + u], [30 + L, 25 + u], [27, 46], [23 - vuelo, 57], [12 - vuelo, 57], [15, 38]], "a").tono([[19 + L, 25 + u], [22 + L, 25 + u], [16 - vuelo, 57], [12 - vuelo, 57], [15, 38]], 1).linea(12 - vuelo, 56, 23 - vuelo, 56, "3");
    pierna(g, 26, 24, "ABCD", "uvwx", { w: 8 }); pierna(g, 34, 35 + paso, "ABCD", "uvwx", { w: 8 }); g.elipse(24.5, 52, 3, 2.4, "C").elipse(35.5 + paso, 52, 3, 2.4, "C");
    g.z(3); trazo(g, 36 + L, 29 + u, 41 + L, 39 + u, "ABCD", 7); g.elipse(41 + L, 40 + u, 2.8, 2.8, "B");
    /* cota de mallas: anillas alternadas */
    g.poli([[20 + L, 26 + u], [38 + L, 25 + u], [40 + L * 0.6, 36], [38, 50], [21, 50], [19 + L * 0.6, 36]], "B"); for (let y = 26; y < 51; y += 2) for (let x = 19 + (y % 4 ? 0 : 1); x < 41; x += 2) if (g.get(x, y) === "B") g.set(x, y, "C"); g.tono([[20 + L, 26 + u], [24 + L, 26 + u], [24, 50], [21, 50], [19 + L * 0.6, 36]], -1);
    /* tabardo con el sol */
    g.poli([[24 + L, 26 + u], [36 + L, 25 + u], [37 + L * 0.5, 44], [37 + paso * 0.4, 54], [24, 54], [24 + L * 0.5, 44]], "c").tono([[24 + L, 26 + u], [27 + L, 26 + u], [27, 54], [24, 54], [24 + L * 0.5, 40]], -1).tono([[33 + L, 26 + u], [36 + L, 26 + u], [37 + L * 0.5, 44], [34, 44]], 1).linea(24, 53, 36 + paso * 0.4, 53, "3");
    g.mapa(26 + L * 0.6, 31 + u, ["4..4..4", ".4.4.4.", "..333..", "4434434", ".33333."]); g.linea(21, 45, 38, 44, "v", 1).linea(21, 46, 38, 45, "u").mapa(30, 44, ["34", "33"]);
    /* yelmo abierto con cresta de sol */
    cara(g, hx + 1, 16 + u, { ojos, boca, forma: "fina", ojo: "sereno", cejas: "alta", nariz: "normal", labio: "fina", ceja: "S" }); g.set(hx + 2, 21 + u, "3").set(hx + 1, 20 + u, "3").set(hx + 3, 20 + u, "3"); /* tres puntos del Alba */
    g.z(2); g.poli([[hx - 9, 14 + u], [hx - 8, 6 + u], [hx - 2, 1 + u], [hx + 4, 1 + u], [hx + 9, 5 + u], [hx + 11, 11 + u], [hx + 6, 11 + u], [hx - 2, 12 + u], [hx - 2, 18 + u], [hx + 1, 26 + u], [hx - 6, 26 + u], [hx - 10, 21 + u]], "C").tono([[hx - 9, 14 + u], [hx - 6, 12 + u], [hx - 4, 25 + u], [hx - 6, 26 + u], [hx - 10, 21 + u]], -1).tono([[hx - 5, 4 + u], [hx - 1, 2 + u], [hx + 4, 2 + u], [hx, 6 + u], [hx - 4, 9 + u]], 1);
    g.linea(hx - 7, 12 + u, hx + 10, 10 + u, "3").linea(hx - 7, 13 + u, hx + 10, 11 + u, "2").mapa(hx, 3 + u, ["4.4.4", ".434.", "43334", ".333."]).poli([[hx - 4, 2 + u], [hx + 1, -2 + u], [hx + 5, 0 + u], [hx + 2, 2 + u]], "3").linea(hx - 3, 1 + u, hx + 3, 0 + u, "4").linea(hx + 9, 11 + u, hx + 9, 17 + u, "B");
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Paladin(g.z(1), p, g.eq[0]); else { lin(g, p(-12), p(20), "v", 2); lin(g, p(-12), p(20), "w"); g.poli([p(16, -8), p(26, -8), p(26, 8), p(16, 8)], "B").tono([p(16, -8), p(19, -8), p(19, 8), p(16, 8)], -1); lin(g, p(24, -7), p(24, 7), "C", 1); lin(g, p(17, -5), p(25, -5), "3", 1); lin(g, p(17, 5), p(25, 5), "3", 1); g.set(...p(21), "4").set(...p(27), "C"); }
    brazo(g, 23 + L, 29 + u, mx, my, "ABCD", { w: 7, mano: "ABCD" }); g.elipse(23 + L, 28 + u, 5, 4.4, "C").elipse(22 + L, 27 + u, 3, 2, 1).linea(19 + L, 31 + u, 27 + L, 31 + u, "3");
    Q.casco(g, g.eq[1], [hx + 3, 9 + u], [hx + 1, 0 + u], "sol"); Q.pechera(g, g.eq[2], [23 + L, 28 + u], [31 + L * 0.6, 41]); if (o.asp) ASP.alba(g, hx, L, u, o.vuelo || 0, 0);
    return cab(g, { orbe: p(21) });
  }

  /* ---------- Berserker: astas de alce, pieles de lobo blanco y el hacha de la aldea quemada ---------- */
  function berserker(o = {}) {
    const { b = 0, L = 0, mano = [46, 38], ang = -66, paso = 0, ojos = 2, boca = 0, vuelo = 0 } = o, g = lienzo(o.eq), u = b, hx = 31 + L;
    if (o.asp) ASP.ceniza_atras(g, L, u, o.vuelo || 0, hx);
    pierna(g, 25, 22, "efgh", "5678", { w: 9 }); pierna(g, 35, 37 + paso, "efgh", "5678", { w: 9 }); g.linea(18, 55, 26, 55, "u").linea(33 + paso, 55, 41 + paso, 55, "u");
    trazo(g, 39 + L, 29 + u, 44 + L, 39 + u, "ijkl", 7); g.elipse(45 + L, 41 + u, 3, 3, "k");
    /* torso descubierto con cicatrices y pintura */
    g.poli([[19 + L, 26 + u], [40 + L, 25 + u], [42 + L * 0.6, 34], [38, 45], [21, 45], [18 + L * 0.6, 35]], "k").tono([[19 + L, 26 + u], [24 + L, 26 + u], [25, 45], [21, 45], [18 + L * 0.6, 35]], -1).tono([[32 + L, 27 + u], [39 + L, 27 + u], [39 + L * 0.7, 32 + u], [33 + L * 0.7, 32 + u]], 1);
    g.linea(24 + L * 0.8, 33 + u, 38 + L * 0.8, 33 + u, -1).linea(31 + L * 0.7, 28 + u, 31, 43, -1).linea(26, 38, 36, 38, -1).linea(26, 41, 35, 41, -1).linea(33 + L * 0.7, 29 + u, 38 + L * 0.7, 35 + u, "i").linea(34 + L * 0.7, 28 + u, 39 + L * 0.7, 34 + u, "R").linea(25 + L * 0.7, 29 + u, 28 + L * 0.5, 36 + u, "R");
    Q.arnes(g, g.eq[2], L, u); g.z(3); g.linea(21, 27 + u, 37, 44, "v", 2).poli([[20, 44], [39, 43], [41, 51], [36, 49], [33, 53], [29, 50], [25, 53], [22, 50], [18, 52]], "6").tono([[20, 44], [26, 44], [25, 53], [18, 52]], -1).linea(20, 44, 38, 43, "v", 1).linea(20, 45, 38, 44, "u").mapa(28, 43, ["pp", "op", "o."]);
    /* barba, cara y casco */
    cara(g, hx + 1, 16 + u, { ojos, ceja: "1", boca: 0, forma: "cuadrada", ojo: "fiero", cejas: "enojo", nariz: "bola" }); g.linea(hx + 1, 19 + u, hx + 7, 19 + u, "R");
    g.poli([[hx - 5, 17 + u], [hx, 20 + u], [hx + 4, 19 + u], [hx + 10, 20 + u], [hx + 9, 28 + u], [hx + 5, 35 + u], [hx + 2, 32 + u], [hx - 1, 36 + u], [hx - 5, 28 + u]], "2").tono([[hx + 1, 21 + u], [hx + 9, 21 + u], [hx + 7, 29 + u], [hx + 4, 31 + u], [hx + 2, 26 + u]], 1).linea(hx - 1, 24 + u, hx - 1, 33 + u, -1).linea(hx + 3, 24 + u, hx + 4, 32 + u, -1); if (boca) g.mapa(hx + 2, 21 + u, ["RRRRR", "RTRTR", ".RRR."]); g.mapa(hx + 1, 30 + u, ["33", "22"]);
    g.z(2); const asta = (x, d, R) => { const s = (a, c, e, f) => { g.linea(x + a * d, 7 + u + c, x + e * d, 7 + u + f, R[2], 2).linea(x + a * d, 7 + u + c + 1, x + e * d, 7 + u + f + 1, R[1]); }; s(0, 0, 6, -2); s(6, -2, 11, -6); s(11, -6, 14, -5); s(8, -3, 8, -7); s(11, -6, 11, -8); };
    if (!o.asp) { asta(hx + 7, 1, "mnop"); asta(hx - 7, -1, "mnop"); }
    g.poli([[hx - 9, 13 + u], [hx - 8, 7 + u], [hx - 3, 3 + u], [hx + 4, 3 + u], [hx + 9, 7 + u], [hx + 10, 12 + u]], "B").tono([[hx - 5, 6 + u], [hx - 2, 4 + u], [hx + 3, 4 + u], [hx, 8 + u]], 1).linea(hx - 9, 12 + u, hx + 10, 11 + u, "w").linea(hx - 9, 13 + u, hx + 10, 12 + u, "v").linea(hx + 1, 4 + u, hx + 1, 11 + u, "C").set(hx - 5, 12 + u, "D").set(hx + 6, 11 + u, "D").poli([[hx - 9, 13 + u], [hx - 4, 13 + u], [hx - 5, 24 + u], [hx - 9, 22 + u]], "2");
    /* hacha */
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Berserker(g.z(1), p, g.eq[0]); else { lin(g, p(-14), p(24), "v", 2); lin(g, p(-14), p(24), "w"); g.poli([p(14, 1), p(12, 9), p(15, 13), p(21, 14), p(27, 11), p(26, 7), p(22, 1)], "B").tono([p(12, 9), p(15, 13), p(21, 14), p(27, 11), p(25, 9), p(20, 11), p(15, 10)], 2); g.poli([p(15, -1), p(15, -5), p(21, -5), p(21, -1)], "A"); g.set(...p(17, 13), "A").set(...p(23, 13), "A").set(...p(20, 6), "A"); lin(g, p(16, -1), p(16, 2), "x"); lin(g, p(20, -1), p(20, 2), "x"); }
    brazo(g, 22 + L, 30 + u, mx, my, "ijkl", { w: 8, puno: "v" });
    /* pieles de lobo sobre los hombros */
    g.poli([[15 + L, 30 + u], [16 + L, 24 + u], [22 + L, 21 + u], [29 + L, 23 + u], [31 + L, 27 + u], [28 + L, 29 + u], [27 + L, 33 + u], [24 + L, 31 + u], [22 + L, 36 + u], [19 + L, 32 + u], [15 + L - vuelo, 36 + u]], "7").tono([[15 + L, 30 + u], [20 + L, 28 + u], [28 + L, 29 + u], [27 + L, 33 + u], [24 + L, 31 + u], [22 + L, 36 + u], [19 + L, 32 + u], [15 + L, 36 + u]], -1).linea(18 + L, 25 + u, 24 + L, 23 + u, "8").linea(20 + L, 28 + u, 18 + L, 31 + u, "5").linea(25 + L, 27 + u, 24 + L, 30 + u, "5");
    Q.casco(g, g.eq[1], [hx + 1, 8 + u], [hx + 1, 4 + u], "astas"); Q.pechera(g, g.eq[2], [22 + L, 27 + u], [32 + L * 0.7, 36 + u]); if (o.asp) ASP.ceniza(g, hx, L, u, o.vuelo || 0, o.vuelo);
    return cab(g, { orbe: p(20, 8) });
  }

  /* ---------- Alquimista: capucha chamuscada, mandil de mil manchas, frasco burbujeante y mano de mortero ---------- */
  function alquimista(o = {}) {
    const { b = 0, L = 0, mano = [45, 34], ang = -90, mano2 = [18, 41], paso = 0, ojos = 1, boca = 0, burbuja = 0, vacia = 0 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (o.asp) ASP.cobre_atras(g, L, u, o.vuelo || 0, hx);
    pierna(g, 26, 24, "efgh", "uvwx"); pierna(g, 33, 34 + paso, "efgh", "uvwx"); g.linea(20, 59, 30, 59, "K").linea(30 + paso, 59, 40 + paso, 59, "K");
    g.z(3); trazo(g, 35 + L, 29 + u, 41 + L, 37 + u, "efgh", 6);
    g.poli([[21 + L, 26 + u], [36 + L, 25 + u], [38 + L * 0.5, 37], [38, 48], [21, 48], [20 + L * 0.5, 37]], "f").tono([[21 + L, 26 + u], [25 + L, 26 + u], [25, 48], [21, 48], [20 + L * 0.5, 37]], -1);
    g.poli([[26 + L, 29 + u], [36 + L, 28 + u], [38, 38], [39 + paso * 0.6, 54], [25, 55], [24, 40]], "w").tono([[26 + L, 29 + u], [28 + L, 29 + u], [28, 55], [25, 55], [24, 40]], -1).linea(25 + L, 26 + u, 27 + L, 30 + u, "v", 2).linea(24, 40, 38, 39, "u");
    for (const [x, y, c] of [[30, 34, "G"], [33, 45, "9"], [28, 48, "0"], [35, 50, "G"], [31, 41, "K"], [35, 35, "0"], [29, 52, "9"], [32, 51, "R"]]) g.mapa(x + (y < 38 ? L * 0.6 : 0), y + (y < 38 ? u : 0), [[c + c, c + "."], ["." + c, c + c], [c, c]][(x + y) % 3]);
    /* cinturon de frasquitos */
    g.linea(21, 43, 38, 42, "u", 1); for (const [x, c] of [[22, "9"], [26, "0"], [34, "G"]]) g.mapa(x, 42, ["x", c, c]).mapa(x + 1, 43, [c, c]);
    cara(g, hx + 1, 17 + u, { ojos, boca, forma: "redonda", ojo: "pestana", cejas: "picara", nariz: "chica", labio: "torcida" }); g.mapa(hx - 1, 21 + u, ["ii.", ".ii"]).set(hx + 8, 13 + u, "i"); /* hollin */ g.poli([[hx - 4, 10 + u], [hx + 9, 9 + u], [hx + 8, 13 + u], [hx + 4, 12 + u], [hx, 14 + u], [hx - 3, 18 + u]], "2").linea(hx + 1, 10 + u, hx + 7, 10 + u, "3");
    g.poli([[hx - 7, 24 + u], [hx - 3, 24 + u], [hx - 4, 33 + u], [hx - 7, 38 + u], [hx - 9, 33 + u]], "2").linea(hx - 7, 27 + u, hx - 4, 26 + u, "3").linea(hx - 8, 31 + u, hx - 5, 30 + u, "3").linea(hx - 8, 35 + u, hx - 6, 34 + u, "9");
    g.z(2); g.poli([[hx + 9, 9 + u], [hx + 6, 4 + u], [hx - 1, 3 + u], [hx - 8, 7 + u], [hx - 11, 14 + u], [hx - 10, 23 + u], [hx - 5, 28 + u], [hx + 2, 28 + u], [hx - 3, 21 + u], [hx - 3, 13 + u], [hx + 4, 10 + u], [hx + 10, 13 + u]], "c").tono([[hx + 5, 4 + u], [hx - 1, 4 + u], [hx - 7, 8 + u], [hx - 2, 8 + u], [hx + 6, 7 + u]], 1).tono([[hx - 11, 14 + u], [hx - 7, 14 + u], [hx - 5, 27 + u], [hx - 10, 23 + u]], -1);
    g.linea(hx - 2, 13 + u, hx + 4, 10 + u, "K").linea(hx + 4, 10 + u, hx + 9, 12 + u, "K").linea(hx - 3, 14 + u, hx - 3, 20 + u, "K").set(hx + 6, 11 + u, "0").set(hx - 2, 15 + u, "0").mapa(hx - 2, 4 + u, [".CCC.CCC.", "C99CCC99C", "C9DC.C9DC", ".CC...CC."]); /* anteojos de taller */
    /* mano de mortero rajada */
    const [qx, qy] = [mano2[0], mano2[1] + u], q = en(qx, qy, 100); lin(g, q(-9), q(8), "o", 3); lin(g, q(-9, 1), q(8, 1), "n"); g.elipse(...q(9), 3.6, 3.4, "o").elipse(q(9)[0] - 1, q(9)[1] - 1, 1.6, 1.4, 1); lin(g, q(4), q(8, 1.4), "m"); brazo(g, 23 + L, 30 + u, qx, qy, "abcd", { w: 6 });
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang);
    if (!vacia) { if (g.eq[0]) Q.ARMAS.Alquimista(g.z(1), p, g.eq[0]); else { g.elipse(...p(9), 5.4, 5.4, "C").elipse(...p(8.6), 4.2, 4.2, "9"); lin(g, p(14, -1), p(18, -1), "C", 3); lin(g, p(18, -2), p(18, 2), "w", 2); g.linea(p(9)[0] - 3, p(9)[1] - 2, p(9)[0] - 2, p(9)[1] - 3, "D").linea(p(9)[0] - 3, p(9)[1], p(9)[0] + 3, p(9)[1], "4"); } }
    brazo(g, 25 + L, 29 + u, mx, my, "abcd", { w: 6 });
    Q.casco(g, g.eq[1], [hx + 2, 10 + u], [hx - 1, 4 + u], "vapor"); Q.pechera(g, g.eq[2], [25 + L, 29 + u], [32 + L * 0.6, 37 + u]); if (o.asp) ASP.cobre(g, hx, L, u, o.vuelo || 0, o.burbuja);
    g.contorno(); if (!vacia) g.mapa(p(19)[0] - 2, p(19)[1] - 6, [["..9..", ".9...", "..9.."], [".9...", "...9.", ".9..."]][burbuja % 2]);
    return fin(g, p(10));
  }

  /* ---------- Cazadora: capucha de lobo gris, trenza, jubon de once bolsillos y la ballesta del padre ---------- */
  function cazadora(o = {}) {
    const { b = 0, L = 0, mano = [41, 35], ang = -6, paso = 0, ojos = 2, vuelo = 0, tensa = 1 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (o.asp) ASP.musgo_atras(g, L, u, o.vuelo || 0, hx);
    /* carcaj */
    g.poli([[17 + L, 24 + u], [23 + L, 22 + u], [27, 40], [21, 42]], "v").linea(18 + L, 25 + u, 22, 41, "w").linea(17 + L, 24 + u, 22 + L, 22 + u, "x"); for (const d of [0, 2, 4]) g.linea(17 + L + d, 18 + u - (d % 4), 18 + L + d, 23 + u, "o").mapa(16 + L + d, 17 + u - (d % 4), ["R", "R"]);
    g.poli([[20 + L, 26 + u], [29 + L, 26 + u], [26, 42], [21 - vuelo, 51], [17 - vuelo, 48], [13 - vuelo, 50], [16, 38]], "b").tono([[20 + L, 26 + u], [23 + L, 26 + u], [16 - vuelo, 48], [13 - vuelo, 50], [16, 38]], 1);
    pierna(g, 26, 23, "efgh", "uvwx", { w: 6, cana: 49 }); pierna(g, 33, 35 + paso, "efgh", "uvwx", { w: 6, cana: 49 }); g.linea(20, 51, 25, 51, "x").linea(32 + paso, 51, 37 + paso, 51, "x");
    g.z(3); g.poli([[21 + L, 26 + u], [35 + L, 25 + u], [36 + L * 0.5, 36], [36, 47], [22, 47], [21 + L * 0.5, 37]], "c").tono([[21 + L, 26 + u], [25 + L, 26 + u], [25, 47], [22, 47], [21 + L * 0.5, 37]], -1).linea(22 + L, 27 + u, 35, 43, "v", 2);
    for (const [x, y] of [[24, 38], [31, 33], [30, 39]]) g.poli([[x, y], [x + 4, y], [x + 4, y + 4], [x, y + 4]], "v").linea(x, y, x + 3, y, "x").set(x + 2, y - 1, "D");
    g.linea(22, 45, 36, 44, "u", 1).linea(22, 44, 36, 43, "w"); /* cepo colgado al cinto */
    g.linea(24, 46, 24, 48, "B").elipse(24, 51, 4, 3.4, "B").elipse(24, 51, 2.3, 1.8, "u"); for (const [x, y] of [[21, 49], [24, 48], [27, 49], [21, 53], [27, 53]]) g.set(x, y, "D");
    cara(g, hx + 1, 17 + u, { ojos, forma: "angulosa", ojo: "fino", cejas: "enojo", nariz: "punta", labio: "fina" }); g.poli([[hx - 3, 11 + u], [hx + 9, 10 + u], [hx + 7, 14 + u], [hx + 2, 12 + u], [hx - 2, 18 + u]], "2").linea(hx + 1, 11 + u, hx + 6, 11 + u, "3").linea(hx + 3, 20 + u, hx + 7, 19 + u, "R");
    /* trenza por delante del hombro */
    for (let i = 0; i < 5; i++) g.elipse(hx - 3 - i * 0.4, 25 + u + i * 3.4, 2.6 - i * 0.2, 2.2, i % 2 ? "2" : "3"); g.linea(hx - 6, 40 + u, hx - 4, 40 + u, "R").set(hx - 5, 42 + u, "3").set(hx - 5, 43 + u, "2");
    /* capucha de lobo con orejas */ g.z(2);
    g.poli([[hx + 9, 10 + u], [hx + 7, 5 + u], [hx + 1, 3 + u], [hx - 6, 5 + u], [hx - 10, 12 + u], [hx - 11, 22 + u], [hx - 7, 28 + u], [hx - 4, 23 + u], [hx - 3, 14 + u], [hx + 4, 11 + u], [hx + 10, 14 + u]], "6").tono([[hx + 6, 5 + u], [hx + 1, 4 + u], [hx - 5, 6 + u], [hx - 2, 9 + u], [hx + 6, 8 + u]], 1).tono([[hx - 10, 13 + u], [hx - 7, 13 + u], [hx - 6, 26 + u], [hx - 11, 22 + u]], -1);
    g.poli([[hx - 7, 7 + u], [hx - 8, -2 + u], [hx - 1, 4 + u]], "6").poli([[hx - 6, 5 + u], [hx - 7, 0 + u], [hx - 3, 4 + u]], "i").poli([[hx + 2, 4 + u], [hx + 5, -3 + u], [hx + 8, 6 + u]], "7").poli([[hx + 4, 4 + u], [hx + 5, -1 + u], [hx + 7, 5 + u]], "i").linea(hx - 3, 14 + u, hx + 4, 11 + u, "8").linea(hx + 5, 11 + u, hx + 9, 13 + u, "8").mapa(hx + 6, 7 + u, ["KK", ".K"]).set(hx + 1, 7 + u, "K").set(hx - 9, 17 + u, "8").set(hx - 8, 22 + u, "8");
    /* ballesta */
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Cazadora(g.z(1), p, g.eq[0], tensa); else { lin(g, p(-10), p(16), "v", 3); lin(g, p(-10), p(16), "w"); lin(g, p(-12, 2), p(-7, 2), "u", 2); g.linea(...p(15, -10), ...p(18, -4), "C", 2).linea(...p(18, -4), ...p(18, 4), "D", 2).linea(...p(18, 4), ...p(15, 10), "B", 2); lin(g, p(15, -10), p(tensa ? 4 : 14, 0), "p"); lin(g, p(15, 10), p(tensa ? 4 : 14, 0), "o"); if (tensa) { lin(g, p(4, -1), p(21, -1), "o"); g.set(...p(22, -1), "D").set(...p(23, -1), "C"); } }
    brazo(g, 35 + L, 30 + u, ...(g.eq[0] ? p(12, 0) : p(9, 2)), "abcd", { w: 5 }); brazo(g, 24 + L, 30 + u, ...p(-3, 3), "abcd", { w: 6, puno: "v" });
    Q.casco(g, g.eq[1], [hx + 2, 9 + u], [hx, 3 + u], "pluma"); Q.pechera(g, g.eq[2], [24 + L, 29 + u], [31 + L * 0.7, 35 + u]); if (o.asp) ASP.musgo(g, hx, L, u, o.vuelo || 0, 0);
    return cab(g, { orbe: p(20) });
  }

  /* ---------- Runista: ultima cantera de Valdren. Enana, gorro con la vela apagada, delantal de pizarra, cincel y maza ---------- */
  function runista(o = {}) {
    const { b = 0, L = 0, mano = [44, 44], ang = -8, mano2 = [18, 44], ang2 = -120, paso = 0, ojos = 1, boca = 0, brillo = 0 } = o, g = lienzo(o.eq), u = b, hx = 31 + L;
    if (o.asp) ASP.thrain_atras(g, L, u, o.vuelo || 0, hx);
    g.z(4); for (const [h, f] of [[25, 23], [36, 37 + paso]]) { g.poli([[h - 5, 50], [h + 5, 50], [f + 5, 56], [f - 5, 56]], "f"); g.poli([[f - 5, 53], [f + 5, 53], [f + 10, 57], [f + 10, 60], [f - 5, 60]], "v").linea(f - 5, 53, f + 4, 53, "x").poli([[f + 5, 56], [f + 10, 57], [f + 10, 60], [f + 5, 60]], "B").set(f + 7, 57, "D").linea(f - 5, 59, f + 4, 59, "u"); Q.bota(g, g.eq[3], f + 2.5, 12); }
    g.z(3); trazo(g, 39 + L, 39 + u, 44 + L, 46 + u, "efgh", 7);
    g.poli([[18 + L, 36 + u], [41 + L, 35 + u], [44, 44], [42, 54], [20, 54], [17, 45]], "f").tono([[18 + L, 36 + u], [23 + L, 36 + u], [24, 54], [20, 54], [17, 45]], -1);
    /* delantal con lascas; la ultima esta en blanco */
    g.poli([[24 + L, 37 + u], [39 + L, 36 + u], [42, 45], [42, 57], [23, 57], [22, 45]], "v"); let k = 0; for (let y = 40; y < 56; y += 4) for (let x = 24 + ((y / 4) % 2) * 2; x < 40; x += 5, k++) g.poli([[x, y], [x + 4, y], [x + 4, y + 3], [x + 2, y + 4], [x, y + 3]], k === 10 ? "d" : k % 3 ? "b" : "c").linea(x, y, x + 3, y, k === 10 ? "D" : "d").set(x + 1 + (k % 2), y + 2, k === 10 ? "D" : "a");
    g.linea(18, 48, 23, 48, "x").linea(17, 49, 23, 49, "u");
    /* cabeza grande, nariz grande, trenzas cobrizas */
    const trenza = (x, d) => { for (let i = 0; i < 5; i++) g.elipse(x + (d ? i * 0.2 : -i * 0.5), 32 + u + i * 3.6, 3.2 - i * 0.25, 2.5, i % 2 ? "2" : "3"); };
    trenza(hx + 11, 1); cara(g, hx + 1, 26 + u, { ojos, boca, forma: "redonda", ojo: "grande", cejas: "gruesa", nariz: "bola", labio: "risa" }); g.elipse(hx - 0.5, 30 + u, 2.4, 1.6, "l").set(hx - 1, 29 + u, "i").set(hx + 1, 30 + u, "i"); /* mejillas y pecas */
    trenza(hx - 8, 0); for (const x of [hx - 12, hx + 10]) g.linea(x, 48 + u, x + 3, 48 + u, "D").linea(x + 1, 50 + u, x + 2, 52 + u, "3");
    g.poli([[hx - 8, 20 + u], [hx + 9, 18 + u], [hx + 9, 22 + u], [hx + 2, 21 + u], [hx - 3, 24 + u], [hx - 6, 32 + u], [hx - 9, 30 + u]], "2").linea(hx - 4, 21 + u, hx + 7, 19 + u, "3").tono([[hx - 8, 22 + u], [hx - 5, 23 + u], [hx - 6, 32 + u], [hx - 9, 30 + u]], 1);
    /* gorro de lana y vela que ya no alumbra */ g.z(2);
    g.poli([[hx - 10, 20 + u], [hx - 9, 13 + u], [hx - 3, 9 + u], [hx + 5, 9 + u], [hx + 10, 13 + u], [hx + 11, 18 + u]], "6").tono([[hx - 6, 12 + u], [hx - 2, 10 + u], [hx + 4, 10 + u], [hx, 14 + u]], 1).poli([[hx - 11, 21 + u], [hx + 12, 18 + u], [hx + 12, 21 + u], [hx - 10, 24 + u]], "7"); for (let i = -10; i < 12; i += 3) g.linea(hx + i, 20.5 + u - i * 0.12, hx + i, 22 + u - i * 0.12, "5");
    g.poli([[hx + 4, 10 + u], [hx + 9, 10 + u], [hx + 9, 13 + u], [hx + 4, 13 + u]], "x").poli([[hx + 5, 4 + u], [hx + 8, 4 + u], [hx + 8, 11 + u], [hx + 5, 11 + u]], "p").linea(hx + 5, 5 + u, hx + 5, 10 + u, "o").set(hx + 6, 3 + u, "K").set(hx + 6, 2 + u, "K").set(hx + 8, 8 + u, "p").set(hx + 8, 11 + u, "p");
    /* maza de cantero, detras */ g.z(1);
    const [qx, qy] = [mano2[0], mano2[1] + u], q = en(qx, qy, ang2); lin(g, q(-5), q(11), "w", 2); g.poli([q(8, -6), q(16, -6), q(16, 6), q(8, 6)], "o").tono([q(8, -6), q(11, -6), q(11, 6), q(8, 6)], -1); lin(g, q(14, -5), q(14, 5), "p"); brazo(g, 22 + L, 39 + u, qx, qy, "efgh", { w: 7, puno: "v" });
    const [mx, my] = [mano[0], mano[1] + u], p = en(mx, my, ang); if (g.eq[0]) Q.ARMAS.Runista(g.z(1), p, g.eq[0]); else { lin(g, p(-6), p(3), "v", 3); lin(g, p(-6), p(3), "x"); lin(g, p(3), p(14), "B", 3); lin(g, p(3), p(15), "D"); lin(g, p(14, -2), p(14, 2), "C", 2); } brazo(g, 27 + L, 40 + u, mx, my, "efgh", { w: 7, puno: "v" });
    Q.casco(g, g.eq[1], [hx - 2, 21 + u], [hx - 2, 10 + u], "vela"); Q.pechera(g, g.eq[2], [25 + L, 39 + u], [34 + L * 0.6, 42 + u]); if (o.asp) ASP.thrain(g, hx, L, u, o.vuelo || 0, o.brillo);
    g.contorno(); const pc = p(g.eq[0] ? 23 : 17); g.mapa(pc[0] - 1, pc[1] - 3, [["9..", "99.", "9.9", "9.."], [".9.", "9.9", ".9.", ".9."], ["9.9", "9.9", ".9.", ".9."]][brillo % 3]);
    return fin(g, p(17), 31);
  }

  /* ---------- Cantor de Guerra: casco sin emblema, bigotes blancos, la cota de los treinta y dos nombres y el cuerno ---------- */
  function cantor(o = {}) {
    const { b = 0, L = 0, mano = [43, 40], sopla = 0, paso = 0, ojos = 1, vuelo = 0, nota = 0 } = o, g = lienzo(o.eq), u = b, hx = 30 + L;
    if (o.asp) ASP.invierno_atras(g, L, u, o.vuelo || 0, hx);
    g.poli([[18 + L, 25 + u], [31 + L, 25 + u], [28, 44], [25 - vuelo, 57], [19 - vuelo, 54], [14 - vuelo, 57], [9 - vuelo, 54], [14, 38]], "b").tono([[18 + L, 25 + u], [22 + L, 25 + u], [15 - vuelo, 56], [9 - vuelo, 54], [14, 38]], 1).linea(22, 34, 19 - vuelo, 53, -1).linea(26, 36, 24 - vuelo, 55, -1);
    pierna(g, 26, 24, "efgh", "uvwx", { w: 8 }); pierna(g, 34, 35 + paso, "efgh", "uvwx", { w: 8 }); g.linea(20, 59, 24, 59, "D").linea(31 + paso, 59, 35 + paso, 59, "D");
    /* cota: algunas anillas con nombre brillan */ g.z(3);
    g.poli([[20 + L, 26 + u], [38 + L, 25 + u], [41 + L * 0.6, 37], [39, 50], [21, 50], [18 + L * 0.6, 37]], "B"); let k = 0; for (let y = 27; y < 50; y += 3) for (let x = 19 + (y % 2) * 2; x < 41; x += 4, k++) if (g.get(x, y) === "B") g.set(x, y, k % 5 === 2 ? "3" : "D").set(x + 1, y, "C").set(x, y + 1, "A"); g.tono([[20 + L, 26 + u], [24 + L, 26 + u], [24, 50], [21, 50], [18 + L * 0.6, 37]], -1);
    g.linea(20, 44, 39, 43, "v", 1).linea(20, 45, 39, 44, "u").mapa(30, 42, ["334", "323", "333"]).linea(22 + L, 27 + u, 37, 42, "v", 2).linea(22 + L, 27 + u, 37, 42, "w");
    /* barba y bigotes */
    cara(g, hx + 1, 16 + u, { ojos, ceja: "8", ojo: "cansado", cejas: "caida", nariz: "bola" }); g.linea(hx - 3, 15 + u, hx - 4, 17 + u, "i").linea(hx - 3, 18 + u, hx - 4, 19 + u, "i"); /* arrugas */ g.poli([[hx - 5, 17 + u], [hx, 20 + u], [hx + 10, 20 + u], [hx + 9, 27 + u], [hx + 4, 32 + u], [hx - 2, 30 + u], [hx - 6, 24 + u]], "7").tono([[hx - 5, 17 + u], [hx - 2, 19 + u], [hx, 30 + u], [hx - 6, 24 + u]], -1).linea(hx + 2, 24 + u, hx + 3, 30 + u, "6"); g.poli([[hx + 2, 19 + u], [hx + 8, 18 + u], [hx + 14, 21 + u], [hx + 15, 25 + u], [hx + 10, 22 + u], [hx + 5, 22 + u], [hx, 23 + u]], "8").linea(hx + 2, 22 + u, hx + 9, 22 + u, "6");
    /* casco: la marca clara donde estaba el emblema */ g.z(2);
    g.poli([[hx - 9, 14 + u], [hx - 9, 7 + u], [hx - 4, 2 + u], [hx + 4, 1 + u], [hx + 9, 5 + u], [hx + 11, 11 + u], [hx - 2, 13 + u], [hx - 3, 20 + u], [hx - 8, 20 + u]], "B").tono([[hx - 6, 6 + u], [hx - 3, 3 + u], [hx + 3, 2 + u], [hx - 1, 6 + u]], 1).tono([[hx - 9, 14 + u], [hx - 6, 12 + u], [hx - 5, 20 + u], [hx - 8, 20 + u]], -1).linea(hx - 8, 12 + u, hx + 11, 10 + u, "3").linea(hx - 8, 13 + u, hx + 10, 11 + u, "2").poli([[hx + 2, 4 + u], [hx + 7, 4 + u], [hx + 7, 7 + u], [hx + 4.5, 9.5 + u], [hx + 2, 7 + u]], "C").set(hx + 2, 4 + u, "A").set(hx + 6, 4 + u, "A").set(hx + 4, 8 + u, "A");
    g.linea(hx - 1, 1 + u, hx - 8, -2 + u, "c", 2).linea(hx - 8, -2 + u, hx - 14 - vuelo, 2 + u, "c", 2).linea(hx - 8, 0 + u, hx - 13 - vuelo, 4 + u, "b", 2).linea(hx - 2, 1 + u, hx - 8, -1 + u, "d");
    /* el cuerno, colgado de la mano o en la boca */
    const [mx, my] = [mano[0], mano[1] + u], cuerno = (pts, w) => { g.z(1); if (g.eq[0]) w = w.map((x, i) => x * (1 + g.eq[0] * 0.05 * (i / 16))); pts.forEach(([x, y], i) => { const r = w[i]; g.elipse(x, y, r, r, "o"); }); pts.forEach(([x, y], i) => { g.elipse(x - w[i] * 0.25, y - w[i] * 0.35, w[i] * 0.45, w[i] * 0.4, 1); }); if (g.eq[0]) Q.ARMAS.Cantor(g, pts, w, g.eq[0]); };
    let boca;
    if (sopla) { const x0 = hx + 10, y0 = 21 + u, pts = Array.from({ length: 17 }, (_, i) => { const q = i / 16; return [x0 + q * 21, y0 + Math.sin(q * 3.0) * 6 - q * q * 10]; }); cuerno(pts, pts.map((_, i) => 1.4 + i * 0.29)); boca = [x0 + 23, y0 - 10]; g.elipse(boca[0] - 0.5, boca[1] + 0.5, 3.6, 5, "x").elipse(boca[0] + 0.5, boca[1] + 0.5, 2.4, 3.6, "K"); g.linea(x0 + 7, y0 - 1, x0 + 8, y0 + 6, "3", 2); brazo(g, 24 + L, 29 + u, x0 + 6, y0 + 7, "ABCD", { w: 7, puno: "v" }); }
    else { const pts = Array.from({ length: 17 }, (_, i) => { const q = i / 16; return [mx - 8 + q * 19, my + 6 + Math.sin(q * 3.14) * 4 - q * 11]; }); cuerno(pts, pts.map((_, i) => 1.3 + i * 0.27)); boca = [mx + 12, my - 6]; g.elipse(boca[0], boca[1] + 0.5, 3.4, 4.8, "x").elipse(boca[0] + 0.8, boca[1] + 0.5, 2.2, 3.4, "K"); g.linea(mx + 4, my + 4, mx + 5, my + 9, "3", 2).linea(mx - 7, my + 5, mx - 6, my + 7, "3"); brazo(g, 24 + L, 29 + u, mx, my + 4, "ABCD", { w: 7, puno: "v" }); }
    g.elipse(23 + L, 28 + u, 4.8, 4.2, "C").elipse(22 + L, 27 + u, 2.8, 1.8, 1);
    Q.casco(g, g.eq[1], [hx + 4, 6 + u], [hx, 2 + u], "corona"); Q.pechera(g, g.eq[2], [23 + L, 28 + u], [31 + L * 0.6, 37 + u]); if (o.asp) ASP.invierno(g, hx, L, u, o.vuelo || 0, o.vuelo);
    g.contorno(); if (sopla) g.mapa(boca[0] + 4, boca[1] - 7 - (nota % 2) * 2, [["..99", "..9.", "999.", "99.."], [".999", ".9.9", "99.9", "9999"]][nota % 2]);
    return fin(g, boca);
  }

  /* ---------- poses y colores ---------- */
  const resp = (f = {}) => [{ ...f }, { ...f, b: 1, vuelo: 1, chispa: 1, burbuja: 1, brillo: 1 }, { ...f, b: 1, vuelo: 1, brillo: 1 }, { ...f, chispa: 1, burbuja: 1, brillo: 2 }];
  const HEROES = {
    Guerrero: { fn: guerrero, mat: { ijkl: "#bd8960", Q: "#6b4a2c", abcd: "#a8433f", efgh: "#6d6353", 1234: "#7a5434" }, poses: {
      quieto: resp(), carga: [{ L: -3, mano: [16, 24], ang: -150, esc: [45, 37], paso: 1, boca: 1 }], golpe: [{ L: 5, mano: [53, 38], ang: 6, esc: [40, 42], paso: 6, boca: 1, vuelo: 3 }], invoca: [{ L: 1, mano: [40, 20], ang: -86, esc: [48, 35], boca: 1, vuelo: 2 }], herido: [{ L: -4, b: 1, mano: [40, 44], ang: 60, esc: [42, 36], ojos: 0 }] } },
    Mago: { fn: mago, mat: { ijkl: "#e3b795", Q: "#4a8fd0", abcd: "#4468b8", efgh: "#7f879a", 1234: "#8a5a34", 9: "#ffd76a", 0: "#f0803a" }, poses: {
      quieto: resp(), carga: [{ L: -2, mano: [36, 30], ang: -112, paso: 1 }], golpe: [{ L: 4, mano: [48, 34], ang: -28, paso: 4, boca: 1, vuelo: 2, chispa: 1 }], invoca: [{ mano: [42, 24], ang: -88, boca: 1, vuelo: 2 }, { mano: [42, 24], ang: -88, boca: 1, vuelo: 3, chispa: 1 }], herido: [{ L: -4, b: 1, mano: [38, 40], ang: -70, ojos: 0 }] } },
    Picaro: { fn: picaro, mat: { ijkl: "#b07c52", Q: "#7fc04a", abcd: "#48675a", efgh: "#55525e", 1234: "#c08a34" }, poses: {
      quieto: resp(), carga: [{ L: -1, mano: [22, 36], ang: -170, mano2: [44, 34], ang2: -10, paso: 1 }], golpe: [{ L: 7, mano: [55, 36], ang: -4, mano2: [46, 44], ang2: 30, paso: 8, vuelo: 4 }], invoca: [{ L: 1, mano: [44, 24], ang: -70, mano2: [30, 24], ang2: -110, vuelo: 2 }], herido: [{ L: -3, b: 1, mano: [40, 46], ang: 50, mano2: [40, 38], ang2: 20, ojos: 0 }] } },
    Paladin: { fn: paladin, mat: { ijkl: "#8b5a3e", Q: "#c98a2c", abcd: "#d9cda8", 1234: "#dba63c", efgh: "#8d8672" }, poses: {
      quieto: resp(), carga: [{ L: -3, mano: [26, 22], ang: -128, paso: 1, boca: 1 }], golpe: [{ L: 5, mano: [50, 38], ang: 14, paso: 5, boca: 1, vuelo: 3 }], invoca: [{ mano: [42, 24], ang: -88, vuelo: 2, boca: 1 }], herido: [{ L: -4, b: 1, mano: [38, 46], ang: 40, ojos: 0 }] } },
    Berserker: { fn: berserker, mat: { ijkl: "#d69c7c", efgh: "#6e4c34", 1234: "#bb5a2c", 5678: "#c3c8cc" }, poses: {
      quieto: resp(), carga: [{ L: -3, mano: [24, 22], ang: -138, paso: 1, boca: 1 }], golpe: [{ L: 6, mano: [52, 40], ang: 16, paso: 7, boca: 1, vuelo: 2 }], invoca: [{ L: 1, mano: [46, 30], ang: -78, boca: 1, vuelo: 1 }], herido: [{ L: -4, b: 1, mano: [40, 46], ang: 40, ojos: 0 }] } },
    Alquimista: { fn: alquimista, mat: { ijkl: "#a56f48", Q: "#5a3a1c", abcd: "#a08a3e", efgh: "#5c6a70", 1234: "#54382c", 9: "#8fe06a", 0: "#f08a4a" }, poses: {
      quieto: resp(), carga: [{ L: -3, mano: [20, 24], ang: -120, mano2: [22, 42], paso: 1 }], golpe: [{ L: 5, mano: [50, 34], ang: -20, vacia: 1, paso: 5, boca: 1 }], invoca: [{ mano: [42, 25], ang: -90, boca: 1 }, { mano: [42, 25], ang: -90, boca: 1, burbuja: 1 }], herido: [{ L: -4, b: 1, mano: [40, 40], ang: -60, ojos: 0 }] } },
    Cazadora: { fn: cazadora, mat: { ijkl: "#c79a70", Q: "#e0a030", abcd: "#66713f", efgh: "#5f5145", 1234: "#8a4f2c", 5678: "#878c94" }, poses: {
      quieto: resp(), carga: [{ L: -1, mano: [42, 29], ang: -2, paso: 2 }], golpe: [{ L: -3, mano: [40, 28], ang: -8, paso: 2, tensa: 0, vuelo: 2 }], invoca: [{ L: 3, b: 2, mano: [42, 42], ang: 24, paso: 3 }], herido: [{ L: -4, b: 1, mano: [38, 40], ang: 40, ojos: 0 }] } },
    Runista: { fn: runista, mat: { ijkl: "#dda584", Q: "#3f9a92", abcd: "#66717f", efgh: "#8a5a3c", 1234: "#c06a34", 5678: "#8d9096", 9: "#7fe4ec" }, poses: {
      quieto: resp(), carga: [{ L: -2, mano: [42, 40], ang: -10, mano2: [18, 26], ang2: -120, paso: 1 }], golpe: [{ L: 3, mano: [48, 42], ang: 4, mano2: [32, 38], ang2: 6, paso: 4, boca: 1, brillo: 1 }], invoca: [{ mano: [44, 32], ang: -60, mano2: [18, 32], ang2: -110, boca: 1 }, { mano: [44, 32], ang: -60, mano2: [18, 32], ang2: -110, boca: 1, brillo: 2 }], herido: [{ L: -3, b: 1, mano: [40, 48], ang: 40, mano2: [20, 48], ang2: 120, ojos: 0 }] } },
    Cantor: { fn: cantor, mat: { ijkl: "#c08f74", Q: "#6f8fb0", abcd: "#81519a", efgh: "#5a5866", 1234: "#d3a03c", 5678: "#b9bcc4", 9: "#f0b8ff" }, poses: {
      quieto: resp(), carga: [{ L: -2, sopla: 1, paso: 1 }], golpe: [{ L: 4, sopla: 1, nota: 1, paso: 3, vuelo: 3 }], invoca: [{ sopla: 1, vuelo: 2 }, { sopla: 1, vuelo: 3, nota: 1 }], herido: [{ L: -4, b: 1, mano: [38, 44], ojos: 0 }] } }
  };
  /* 0.41: aspectos. Mismas poses y mismos golpes; solo cambia como se ve */
  const ASPECTOS = {
    Guerrero: { abcd: "#3f5470", efgh: "#4f5662", 1234: "#8c8f98", qrst: "#7d8796", 9: "#ffd24a" },
    Mago: { abcd: "#3b2f78", efgh: "#3f4a80", 1234: "#c9d2e0", qrst: "#2a2f66", 9: "#ffe28a", 0: "#bfe6ff" },
    Paladin: { abcd: "#efe9da", 1234: "#e8b23c", qrst: "#3565b0", EFGH: "#ccd4de", 9: "#ffe27a", 0: "#f2a93a" },
    Berserker: { ijkl: "#75605e", 1234: "#a8321f", 5678: "#4a434c", efgh: "#3f2f30", qrst: "#54262a", 9: "#ffc04a", 0: "#ff5a26" },
    Cazadora: { abcd: "#59793c", 5678: "#6f8a55", 1234: "#a8502e", qrst: "#4a8038", EFGH: "#8a6844", 9: "#f7a6cb" },
    Alquimista: { abcd: "#3f5f66", efgh: "#465258", qrst: "#c4713a", 9: "#8fe06a", 0: "#5fae58" },
    Runista: { 1234: "#38a9bd", 5678: "#56616e", efgh: "#40586e", qrst: "#7f8995", 9: "#a4f6ff", 0: "#35b6dc" },
    Cantor: { abcd: "#34659c", 5678: "#c4e6f5", 1234: "#8db4d2", efgh: "#46536a", qrst: "#8fd2f0", EFGH: "#e4ecf2", 9: "#d8f6ff" },
    Picaro: { abcd: "#3d3452", efgh: "#46414f", 1234: "#7a2f45", qrst: "#463f63", 9: "#ff5148" },
  };
  Object.entries(ASPECTOS).forEach(([k, mat]) => { HEROES[k + "*"] = { ...HEROES[k], mat: { ...HEROES[k].mat, ...mat } }; });
  HEROES.novio = [ASP.novio_atras, ASP.novio]; return HEROES;
};
