/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - Ashkar, "el que guarda", en pixel art [0.19]. Mira a la izquierda.
 * qrst escamas negras, abcd membrana de las alas, efgh placas del pecho, mnop cuernos y garras, 9 el fuego que lleva dentro.
 * El Dragon del Abismo es la misma bestia mas vieja: otra paleta, un cuerno roto y las alas rasgadas. */
window.MD_ARTE_ASHKAR = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: orbe && [orbe[0] + dx, orbe[1] + dy] }); };
  const bez = (P, t) => { const k = 1 - t; return [0, 1].map((i) => k * k * k * P[0][i] + 3 * k * k * t * P[1][i] + 3 * k * t * t * P[2][i] + t * t * t * P[3][i]); };
  const hueso = (g, a, b, w, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) { const t = i / n, r = w * (1 - t * 0.45); g.elipse(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r, c); } };

  /* ala: hombro, codo, muneca y tres dedos; la membrana cuelga entre ellos en arcos */
  function ala(g, S, E, P, D, tono, rota) {
    const arco = (a, b, h) => { const r = []; for (let i = 1; i < 6; i++) { const t = i / 6, s = Math.sin(t * 3.14) * h; const cx = P[0] - (a[0] + b[0]) / 2, cy = P[1] - (a[1] + b[1]) / 2, d = Math.hypot(cx, cy) || 1; r.push([a[0] + (b[0] - a[0]) * t + (cx / d) * s, a[1] + (b[1] - a[1]) * t + (cy / d) * s]); } return r; };
    const borde = [S, E, P, D[0], ...arco(D[0], D[1], 9), D[1], ...arco(D[1], D[2], 9), D[2], ...arco(D[2], S, 7)];
    g.poli(borde, tono); g.tono([P, D[0], ...arco(D[0], D[1], 9), D[1]], 1); g.tono([P, D[2], ...arco(D[2], S, 7), S, E], -1);
    for (const [a, b] of [[0, 1], [1, 2]]) for (const t of [0.35, 0.65]) { const q = [D[a][0] + (D[b][0] - D[a][0]) * t, D[a][1] + (D[b][1] - D[a][1]) * t]; g.linea(P[0] + (q[0] - P[0]) * 0.25, P[1] + (q[1] - P[1]) * 0.25, P[0] + (q[0] - P[0]) * 0.72, P[1] + (q[1] - P[1]) * 0.72, -1); }
    if (rota) for (const [a, t, w] of [[0, 0.7, 5], [1, 0.6, 6], [1, 0.95, 4]]) { const b = D[a], c = D[a + 1] || S, m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], x = P[0] + (m[0] - P[0]) * t, y = P[1] + (m[1] - P[1]) * t; g.poli([[x - w * 0.5, y - w], [x + w * 0.6, y - w * 0.4], [x + w * 0.2, y + w], [x - w * 0.7, y + w * 0.4]], "."); }
    const cl = tono === "a" ? "q" : "r"; for (const d of D) hueso(g, P, d, 1.9, cl); hueso(g, S, E, 5, cl); hueso(g, E, P, 3.8, cl); g.linea(E[0] - 1, E[1], P[0] - 1, P[1], 1); g.elipse(P[0], P[1], 3, 3, cl).poli([[P[0] - 3, P[1]], [P[0] + 2, P[1] - 2], [P[0] - 3, P[1] - 10]], "o"); for (const d of D) g.set(d[0], d[1], "o").set(d[0], d[1] + 1, "n");
  }

  /* 0.46: una punta de hielo de tres caras, y una costilla */
  function punta(g, x, y, px, py, w) { const dx = px - x, dy = py - y, n = Math.hypot(dx, dy) || 1, ux = -dy / n * w, uy = dx / n * w, s = ux > 0 ? 1 : -1; g.poli([[x - ux, y - uy], [x + ux, y + uy], [px, py]], "o").tono([[x + ux * 0.2 * s, y + uy * 0.2 * s], [x + ux * s, y + uy * s], [px, py]], -1).tono([[x - ux * s, y - uy * s], [x - ux * 0.4 * s, y - uy * 0.4 * s], [px, py]], 1); g.linea(x - ux * 0.3 * s, y - uy * 0.3 * s, px, py, "p"); }
  /* cabeza: hx, hy = centro del craneo; hocico hacia la izquierda; ab = cuanto se abre la quijada */
  function cabeza(g, hx, hy, { ab = 0, ojo = 1, fuego = 0, furia = 0, viejo = 0, raza = "" }) {
    const p = (a) => a.map(([x, y]) => [hx + x, hy + y]);
    /* cuernos de alla */
    for (const [a, b, c, d, w] of [[[4, -10], [18, -22], [32, -24], [44, -16], 4]]) { const P = p([a, b, c, d]); for (let i = 0; i <= 26; i++) { const [x, y] = bez(P, i / 26); g.elipse(x + 5, y - 3, w * (1 - i / 30), w * (1 - i / 30), "m"); } }
    /* quijada: gira sobre la bisagra */
    const an = ab * 0.62, c = Math.cos(an), s = Math.sin(an), q = (a) => a.map(([x, y]) => { const u = x - 6, v = y - 6; return [hx + 6 + u * c + v * s, hy + 6 - u * s + v * c]; });
    if (ab > 0.1) { g.poli([...p([[8, 2], [-34, 6]]), ...q([[-32, 9], [6, 12]])], fuego ? "9" : "R"); if (fuego) g.poli([...p([[4, 4], [-26, 7]]), ...q([[-24, 9], [3, 10]])], "Y"); else g.poli(q([[-22, 9], [-8, 7], [2, 8], [0, 12], [-20, 12]]), "j"); }
    g.poli(q([[-34, 7], [-30, 10], [-10, 11], [8, 7], [12, 10], [4, 17], [-12, 18], [-28, 16], [-35, 12]]), "r").tono(q([[-28, 14], [-10, 15], [10, 11], [4, 17], [-12, 18], [-28, 16]]), -1).linea(...q([[-30, 12]])[0], ...q([[-6, 13]])[0], 1);
    for (const [a, h] of [[-32, 8], [-27, 5], [-21, 6], [-15, 5], [-9, 5], [-3, 4]]) g.poli(q([[a - 2, 10], [a + 2, 10], [a, 10 - h]]), "p"); g.poli(q([[-26, 16], [-20, 17], [-25, 24]]), "o").poli(q([[-16, 17], [-10, 18], [-15, 24]]), "o");
    /* craneo y hocico */
    g.poli(p([[-38, 5], [-39, -1], [-34, -6], [-22, -7], [-13, -12], [-4, -17], [8, -16], [16, -8], [16, 4], [8, 10], [-6, 8], [-20, 8], [-34, 10]]), "s").tono(p([[4, -16], [8, -16], [16, -8], [16, 4], [8, 10], [-6, 8], [2, 0]]), -1).tono(p([[-34, -5], [-22, -6], [-13, -11], [-4, -16], [2, -16], [-8, -9], [-20, -3], [-34, -2]]), 1);
    for (const [a, b] of [[-32, 3], [-26, 5], [-20, 3], [-12, 4], [-4, 3], [4, 4], [10, -2], [8, -8]]) g.linea(hx + a, hy + b, hx + a + 3, hy + b + 1, "q");
    g.linea(hx - 36, hy + 8, hx - 2, hy + 6, "q"); for (const [a, h] of [[-36, 8], [-31, 5], [-25, 7], [-19, 5], [-13, 6], [-7, 5], [-1, 4]]) g.poli(p([[a - 2, 8], [a + 2.4, 8], [a, 8 + h]]), "p").set(hx + a + 1, hy + 8, "n");
    g.elipse(hx - 34, hy - 2, 2.2, 1.5, "K"); if (furia || fuego) g.set(hx - 35, hy - 2, "9"); g.linea(hx - 37, hy - 4, hx - 32, hy - 5, "t");
    if (raza === "hueso") { /* calavera: sin piel, con la cuenca y la nariz vacias */
      g.poli(p([[-15, -8], [-3, -13], [7, -11], [8, -2], [-2, 3], [-12, 1]]), "K").poli(p([[-37, -4], [-29, -5], [-27, 1], [-34, 2]]), "K").poli(p([[-24, 0], [-6, 4], [-8, 6], [-24, 5]]), "K"); g.linea(hx + 9, hy - 14, hx + 14, hy + 4, "q").linea(hx - 20, hy - 6, hx - 16, hy + 1, "q").linea(hx + 2, hy - 15, hx + 6, hy - 11, "K");
      if (ojo) g.elipse(hx - 4, hy - 5, 3.4, 3.2, "0").elipse(hx - 4, hy - 5, 2.2, 2, "9").set(hx - 5, hy - 6, "T");
    } else    /* ceja de piedra y ojo de rendija */
    g.poli(p([[-14, -9], [-4, -14], [8, -13], [6, -8], [-4, -7], [-12, -4]]), "q").poli(p([[-12, -11], [-9, -18], [-6, -12]]), "o").poli(p([[-5, -14], [-1, -22], [2, -14]]), "o");
    if (ojo) { const v = furia ? "R" : "Y"; g.poli(p([[-11, -4], [-6, -7], [0, -7], [3, -4], [-3, -1], [-9, -2]]), "9").poli(p([[-9, -4], [-5, -6], [0, -5], [-4, -2]]), v); g.linea(hx - 5, hy - 6, hx - 5, hy - 2, "K"); if (furia) g.linea(hx + 3, hy - 5, hx + 9, hy - 9, "9").linea(hx - 11, hy - 3, hx - 15, hy + 1, "9"); } else g.linea(hx - 11, hy - 3, hx - 4, hy - 1, "K").linea(hx - 4, hy - 1, hx + 3, hy - 3, "K");
    if (viejo) g.linea(hx - 18, hy - 8, hx - 10, hy + 4, "t").linea(hx - 15, hy - 8, hx - 7, hy + 3, "q"); /* cicatriz */
    if (raza === "hielo") { for (const [a, d, l] of [[-34, 13, 8], [-26, 17, 11], [-17, 18, 13], [-8, 18, 10]]) { const [x, y] = q([[a, d - 1]])[0]; punta(g, x, y, x - 1, y + l, 2.4); } for (const [a, d, x, y, w] of [[-2, -13, -6, -34, 5], [8, -13, 12, -42, 7], [15, -7, 34, -32, 7], [18, 1, 42, -10, 6]]) punta(g, hx + a, hy + d, hx + x, hy + y, w); return q([[-26, 5]])[0]; } /* carambanos y corona de hielo en vez de cuernos */    /* crin de puas en la nuca y cuerno de aca */
    for (const [a, b, d, e] of [[14, 8, 25, 14], [16, 3, 29, 5], [16, -3, 28, -5]]) g.poli(p([[a - 3, b - 4], [d, e], [a - 3, b + 4]]), "r").linea(hx + a - 2, hy + b - 2, hx + d - 2, hy + e, "o");
    const P = p([[6, -12], [18, -28], [36, -32], viejo ? [34, -32] : [52, -22]]), n = viejo ? 20 : 34; for (let i = 0; i <= n; i++) { const [x, y] = bez(P, i / n), r = 5.4 * (1 - i / (n * (viejo ? 1.8 : 1.12))); g.elipse(x, y, r, r, "n"); } for (let i = 0; i <= n; i++) { const [x, y] = bez(P, i / n), r = 5.4 * (1 - i / (n * 1.12)); if (r > 1.4) g.elipse(x - 0.6, y - r * 0.4, r * 0.55, r * 0.4, "o"); if (i % 5 === 3 && r > 1.6) g.linea(x - r * 0.4, y - r, x + r * 0.5, y + r * 0.8, "m"); }
    return q([[-26, 5]])[0];
  }

  function dragon(o = {}) {
    const { b = 0, L = 0, H = 0, ab = 0, ojo = 1, fuego = 0, pecho = 0, garra = 0, alas = 0, furia = 0, viejo = 0, brasa = 0, K = 0, raza = "" } = o;
    const g = Object.assign(new Rejilla(250, 200), { dx: 34, dy: 82 }), u = b, S = "s";
    /* alas: 0 a medio abrir, 1 desplegadas, -1 plegadas */
    const A = { "-1": [[[92, 34], [96, 6], [104, -14], [[72, -2], [70, 14], [82, 30]]], [[122, 38], [132, 6], [142, -18], [[182, 10], [186, 34], [170, 56]]]], 0: [[[92, 34], [84, 2], [70, -26], [[30, -22], [24, 4], [54, 22]]], [[122, 38], [116, -4], [134, -34], [[184, -26], [198, 8], [184, 46]]]], 1: [[[92, 34], [74, -10], [58, -48], [[6, -46], [0, -12], [40, 12]]], [[122, 38], [118, -22], [140, -62], [[196, -56], [208, -14], [190, 32]]]] }[alas];
    const mv = (l) => l.map(([x, y]) => [x, y + u * 1.6]); ala(g, ...mv(A[0].slice(0, 3)), mv(A[0][3]), "a", viejo); ala(g, ...mv(A[1].slice(0, 3)), mv(A[1][3]), "b", viejo);
    /* cola enroscada alrededor del nido */
    const C = [[168, 74], [206, 92], [176, 108], [126, 101]]; for (let i = 0; i <= 30; i++) { const [x, y] = bez(C, i / 30), r = 13 * (1 - i / 36); g.elipse(x, y - r * 0.2, r, r * 0.85, i % 2 ? "r" : "q"); if (i % 4 === 1 && i < 28) g.poli([[x - 3, y - r], [x + 3, y - r], [x + 4, y - r - 7]], "o"); } g.poli([[130, 100], [118, 92], [106, 100], [118, 107]], "o").tono([[130, 100], [106, 100], [118, 107]], -1);
    /* patas: muslo atras y garra de alla */
    const zarpa = (x, y, c, k = 1) => { g.poli([[x - 11, y - 8], [x + 8, y - 9], [x + 10, y], [x - 13, y]], c).tono([[x - 12, y - 3], [x + 10, y - 3], [x + 10, y], [x - 13, y]], -1); for (let i = 0; i < 3; i++) { const a = x - 11 + i * 7.6; g.elipse(a + 1.5, y - 4, 3.6, 3.4, c).elipse(a + 0.5, y - 5, 2, 1.4, 1).poli([[a - 1.5, y - 4], [a + 2, y - 3], [a - 5, y + 1.4]], "p").set(a + 1, y - 2, "n"); if (i) g.linea(a - 3, y - 6, a - 3, y - 1, "q"); } };
    g.elipse(156, 72, 25, 25, "r").elipse(150, 64, 14, 13, 1).elipse(164, 82, 14, 12, -1).poli([[146, 84], [166, 84], [160, 97], [144, 97]], "r"); zarpa(150, 101, "r");
    g.poli([[108, 66], [124, 66], [120, 96], [106, 96]], "q"); zarpa(112, 99, "q");
    /* cuerpo y lomo */
    g.poli([[94, 40 + u], [108, 28 + u], [130, 28 + u], [156, 40 + u * 0.5], [174, 60], [170, 84], [140, 92], [108, 90], [92, 72]], S).tono([[132, 30 + u], [156, 40 + u * 0.5], [174, 60], [170, 84], [140, 92], [128, 90], [150, 66]], -1);
    for (let f = 0; f < 8; f++) for (let k = 0; k < 11; k++) { const x = 98 + k * 7.4 + (f % 2) * 3.7, y = 34 + f * 7 + u * 0.6; if (g.get(Math.round(x), Math.round(y)) !== "." && x > 104 && x < 172 && y < 88) g.linea(x - 3, y, x, y + 2, "q").linea(x, y + 2, x + 3, y, "q").linea(x - 2, y - 1, x + 1, y - 1, y < 56 && x < 146 ? 1 : 0); }
    for (const [x, y, h] of [[118, 28, 12], [130, 29, 13], [143, 34, 12], [155, 41, 11], [166, 51, 9]]) g.poli([[x - 5, y + 2 + u * 0.6], [x + 5, y + 4 + u * 0.6], [x + 7, y - h + u * 0.6]], "o").linea(x + 4, y + 2 + u * 0.6, x + 6, y - h + 2 + u * 0.6, "n");
    if (raza === "hielo") for (const [x, y, a, h, w] of [[116, 30, -4, 36, 8], [128, 30, 2, 46, 9], [141, 34, 8, 40, 9], [153, 41, 14, 34, 8], [164, 51, 18, 27, 7], [122, 32, 8, 22, 5], [147, 40, 2, 22, 5]]) punta(g, x, y + 4 + u * 0.6, x + a, y - h + u * 0.6, w);
    if (raza === "hueso") {
      const hu = (l) => l.map(([x, y]) => [x, y + u * 0.6]); g.poli(hu([[112, 44], [134, 38], [156, 48], [166, 62], [160, 80], [138, 86], [116, 82], [108, 62]]), "K").elipse(130, 62 + u * 0.6, 10, 9, "0").elipse(130, 62 + u * 0.6, furia ? 8 : 6 + brasa, furia ? 7 : 5 + brasa, "9").elipse(129, 60 + u * 0.6, 2.4, 2, "T");
      for (let k = 0; k < 6; k++) { const x = 113 + k * 9.4, s = 34 + Math.max(0, k - 2) * 5; for (let i = 0; i <= 22; i++) { const v = i / 22, a = x + Math.sin(v * 3.14) * 9, b = s + v * (50 - k * 3) + u * 0.6; g.elipse(a, b, 2.5 - v * 0.9, 2, "s"); if (i % 2) g.set(a - 1, b - 1, "t"); } }
      for (let k = 0; k < 8; k++) g.elipse(104 + k * 9, 33 + Math.max(0, k - 2) * 4.4 + u * 0.6, 5, 4, "s").elipse(103 + k * 9, 32 + Math.max(0, k - 2) * 4.4 + u * 0.6, 2.4, 1.6, 1);
    }
    /* cuello en S con las placas por delante; con aire dentro, el fuego se ve entre ellas */
    const N = [[106, 52 + u], [128 - K * 14, 8 + u + K * 30], [96 + L * 0.4 - K * 6, -18 + u + H * 0.4 + K * 58], [80 + L, 22 + u + H]], T = 40, pt = (t) => bez(N, t);
    for (let i = 0; i <= T; i++) { const [x, y] = pt(i / T), r = 21 - (i / T) * 9.5; g.elipse(x, y, r, r, i > 30 ? S : S); }
    for (let i = 0; i <= T; i++) { const [x, y] = pt(i / T), [x2, y2] = pt(Math.min(1, i / T + 0.02)), d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, r = 21 - (i / T) * 9.5; g.elipse(x - nx * r * 0.6, y - ny * r * 0.6, r * 0.5, r * 0.5, -1); if (i % 5 === 2 && i > 3 && i < 37) { const tx = (x2 - x) / d, ty = (y2 - y) / d, q = [x + nx * (r - 2), y + ny * (r - 2)]; g.poli([[q[0] - tx * 5, q[1] - ty * 5], [q[0] + tx * 4, q[1] + ty * 4], [x + nx * (r + 10) - tx * 6, y + ny * (r + 10) - ty * 6]], "o"); } }
    for (let i = 2; i <= T; i++) { const [x, y] = pt(i / T), [x2, y2] = pt(Math.min(1, i / T + 0.02)), d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, r = 21 - (i / T) * 9.5; if (i < 38 && i % 3 === 0) g.linea(x - 2, y - 2, x + 2, y - 1, "q"); }
    if (raza === "hueso") for (let i = 3; i < T; i += 4) { const [x, y] = pt(i / T), [x2, y2] = pt(Math.min(1, i / T + 0.02)), d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, r = 21 - (i / T) * 9.5; g.linea(x - nx * r, y - ny * r, x + nx * r, y + ny * r, "K", 2); g.poli([[x + nx * r * 0.7 - 3, y + ny * r * 0.7], [x + nx * r * 0.7 + 3, y + ny * r * 0.7], [x + nx * (r + 9), y + ny * (r + 9)]], "s"); } /* vertebras */
    /* pecho: placas anchas */
    const placa = (x, y, w, h, on) => { g.elipse(x, y, w, h, "g").elipse(x - w * 0.25, y - h * 0.3, w * 0.55, h * 0.45, 1).linea(x - w * 0.8, y + h * 0.6, x + w * 0.7, y + h * 0.6, "e"); if (on) g.linea(x - w * 0.7, y + h * 0.95, x + w * 0.6, y + h * 0.95, on > 1 ? "Y" : "9", on > 1 ? 2 : 1); };
    const brillo = (k) => (pecho >= 2 ? 2 : pecho || (furia && (k + brasa) % 2) ? 1 : 0);
    for (let k = 0; k < 6; k++) placa(100 - (k < 2 ? 2 - k : 0) + (k > 3 ? (k - 3) * 3 : 0), 84 - k * 8 + u * (k / 6), 13 - Math.abs(k - 3) * 0.8, 5, brillo(k));
    for (let k = 0; k < 7; k++) { const t = 0.2 + k * 0.115, [x, y] = pt(t), [x2, y2] = pt(t + 0.02), d = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / d, ny = (x2 - x) / d, r = 21 - t * 9.5; placa(x - nx * r * 0.6, y - ny * r * 0.6, r * 0.5, 4.2, brillo(k + 1)); }
    if (furia) for (const [a, c, d, e] of [[122, 44, 128, 52], [128, 52, 125, 60], [140, 50, 147, 58], [147, 58, 145, 66], [156, 66, 162, 74], [116, 60, 121, 70], [134, 70, 140, 78]]) g.linea(a, c + u, d, e + u, "9"); /* el fuego le raja las escamas */
    if (raza === "hueso") for (const [a, d, l] of [[150, 58, 20], [160, 70, 16]]) g.linea(a, d, a + 6, d + l, "K").linea(a + 7, d, a + 11, d + l - 3, "K");
    /* brazo de aca: 0 apoyado, 1 en alto, 2 zarpazo */
    if (garra === 0) { g.poli([[106, 56 + u], [126, 54 + u], [116, 78], [98, 78]], S).poli([[98, 74], [115, 74], [100, 97], [84, 97]], S).tono([[118, 56 + u], [126, 54 + u], [116, 78], [100, 97], [95, 97], [110, 76]], -1).elipse(107, 76, 9, 7, "s").linea(100, 72, 106, 70, "t"); g.poli([[112, 70], [113, 79], [123, 70]], "o").linea(113, 78, 121, 71, "n"); zarpa(90, 102, S); }
    else { const [mx, my] = garra === 1 ? [58, 66] : [36, 74], [cx, cy] = garra === 1 ? [92, 78] : [74, 64]; hueso(g, [116, 60 + u], [cx, cy], 11, S); hueso(g, [cx, cy], [mx, my], 8.5, S); g.elipse(cx, cy, 8, 7, "s").linea(cx - 5, cy - 4, cx + 1, cy - 6, "t").elipse(mx, my, 12, 10, "s").tono([[mx - 2, my + 1], [mx + 12, my - 2], [mx + 8, my + 9], [mx - 4, my + 9]], -1); for (let k = 0; k < 4; k++) { const a = (garra === 1 ? 2.9 : 2.0) + k * 0.46, x = mx + Math.cos(a) * 9, y = my + Math.sin(a) * 8, q = a - 0.75, c = a + 0.1; g.elipse(x, y, 4, 4, "r").elipse(x - 1, y - 1, 2, 2, 1); const m = [x + Math.cos(c) * 9, y + Math.sin(c) * 9], f = [m[0] + Math.cos(q) * 9, m[1] + Math.sin(q) * 9], sx = Math.sin(a) * 3, sy = Math.cos(a) * 3; g.poli([[x - sx, y + sy], [m[0] - sx * 0.6, m[1] + sy * 0.6], f, [m[0] + sx * 0.6, m[1] - sy * 0.6], [x + sx, y - sy]], "p").linea(x + sx * 0.6, y - sy * 0.6, m[0] + sx * 0.4, m[1] - sy * 0.4, "n"); } }
    g.elipse(120, 52 + u, 12, 12, S).tono([[122, 50 + u], [132, 52 + u], [130, 63 + u], [118, 64 + u]], -1); for (const [a, c] of [[112, 46], [118, 43], [114, 52], [121, 50], [117, 58]]) g.linea(a - 2, c + u, a + 1, c + 2 + u, "q").linea(a + 1, c + 2 + u, a + 4, c + u, "q"); g.linea(110, 43 + u, 118, 40 + u, "t");
    const [hx, hy] = N[3], boca = cabeza(g, hx + 2, hy + 4, { ab, ojo, fuego, furia, viejo, raza });
    g.contorno(); return fin(g, 108, 101, boca);
  }

  const resp = (f = {}) => [{ ...f }, { ...f, b: 1, brasa: 1 }, { ...f, b: 2, H: 1 }, { ...f, b: 1, brasa: 1 }];
  const POSES = {
    quieto: resp(), duerme: [{ alas: -1, ojo: 0, H: 48, L: -8, b: 3, K: 1 }, { alas: -1, ojo: 0, H: 47, L: -8, b: 4, K: 1 }],
    ruge: [{ alas: 1, ab: 1, H: -8, L: 4, b: -3 }, { alas: 1, ab: 1, H: -9, L: 3, b: -2, brasa: 1 }],
    inhala: [{ alas: 1, H: -12, L: 12, b: -3, ab: 0.25, pecho: 2 }, { alas: 1, H: -13, L: 13, b: -4, ab: 0.3, pecho: 1 }],
    aliento: [{ H: 14, L: -8, b: 2, ab: 1, fuego: 1, pecho: 2 }, { H: 15, L: -9, b: 2, ab: 0.95, fuego: 1, pecho: 1, brasa: 1 }],
    carga: [{ garra: 1, H: -4, L: 6, ab: 0.4 }], golpe: [{ garra: 2, H: 12, L: -6, b: 3, ab: 0.6 }],
    herido: [{ H: -6, L: 12, b: 2, ab: 0.8, ojo: 0 }], cae: [{ alas: -1, H: 44, L: -10, b: 5, ab: 0.5, ojo: 0, K: 1 }]
  };
  const con = (extra) => Object.fromEntries(Object.entries(POSES).map(([k, f]) => [k, f.map((o) => ({ ...o, ...extra }))]));
  const NEGRO = { qrst: "#403c50", abcd: "#7a2632", efgh: "#8a5a48", mnop: "#c9b48c", 9: "#ff8a2e" }, VIEJO = { qrst: "#4c5a70", abcd: "#4a2f6e", efgh: "#7a7488", mnop: "#b9b6b0", 9: "#a98aff" };
  const HIELO = { qrst: "#7ea3c0", abcd: "#3d6b98", efgh: "#c9dde8", mnop: "#d8efff", 9: "#6fe6ff", 0: "#2f6f98", R: "#2f6f98", Y: "#e6fbff" }, HUESO = { qrst: "#c2b492", abcd: "#3a3f3a", efgh: "#8f8468", mnop: "#ded2b4", 9: "#7dffb4", 0: "#1f7a4c", R: "#1f7a4c", Y: "#dcffe6" };
  return {
    DH: { fn: dragon, mat: HIELO, poses: con({ raza: "hielo" }) }, DHF: { fn: dragon, mat: { ...HIELO, abcd: "#5a4fa8", 9: "#b8f4ff" }, poses: con({ raza: "hielo", furia: 1 }) },
    DO: { fn: dragon, mat: HUESO, poses: con({ raza: "hueso", viejo: 1 }) }, DOF: { fn: dragon, mat: { ...HUESO, 9: "#d4ff6a", 0: "#5a8a1f" }, poses: con({ raza: "hueso", viejo: 1, furia: 1 }) },
    D: { fn: dragon, mat: NEGRO, poses: con({}) }, DF: { fn: dragon, mat: { ...NEGRO, abcd: "#a02c2c", 9: "#ff5a24" }, poses: con({ furia: 1 }) },
    DA: { fn: dragon, mat: VIEJO, poses: con({ viejo: 1 }) }, DAF: { fn: dragon, mat: { ...VIEJO, abcd: "#6a35a0", 9: "#d06aff" }, poses: con({ viejo: 1, furia: 1 }) }
  };
};
