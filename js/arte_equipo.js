/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - el equipo que se ve sobre el heroe [0.21].
 * g.eq = [arma, casco, pechera, botas]; cada numero es 0 inicial, 1 comun, 2 raro, 3 epico, 4 legendario.
 * g.z(n) marca de que pieza es lo que se pinta [1 arma, 2 casco, 3 pechera, 4 botas]; arte.js le da el color de su rareza.
 * Letras propias: "@" brillo de la rareza, "$" su tono medio, "%" su tono oscuro. */
window.MD_ARTE_EQUIPO = (() => {
  const lin = (g, p, q, c, w = 1) => { const [a, b] = p, [d, e] = q, v = Math.abs(d - a) < Math.abs(e - b); for (let k = 0; k < w; k++) g.linea(a + (v ? k : 0), b + (v ? 0 : k), d + (v ? k : 0), e + (v ? 0 : k), c); };
  const gema = (g, x, y, gr = 0) => { x = Math.round(x); y = Math.round(y); return gr ? g.mapa(x - 2, y - 2, [".$$$.", "$@@@$", "$@D@$", "$$@$$", ".%$%."]) : g.mapa(x - 1, y - 1, ["$@$", "@D@", "%$%"]); };

  /* ---------- armas de cofre. p(d, l) = punto a d pixeles de la mano, l de lado ---------- */
  const ARMAS = {
    /* Mandoble: hoja ancha con canal */
    Guerrero(g, p, l) {
      const f = 27 + l * 1.5, w = l > 2 ? 4 : 3; g.poli([p(3, -w), p(f - 4, -w + 0.6), p(f + 2, 0), p(f - 4, w - 0.6), p(3, w)], "C").tono([p(3, 0.4), p(f + 1, 0.2), p(f - 4, w), p(3, w)], -1); lin(g, p(4, -w + 0.6), p(f - 3, -w + 1), "D"); lin(g, p(5), p(f - 7), l > 1 ? "$" : "A");
      if (l > 2) for (const d of [8, 13, 18, 23]) g.set(...p(d), "@").set(...p(d + 1, 1), "@").set(...p(d + 1, -1), "@");
      g.poli([p(1, -7), p(4, -7), p(3.6, 0), p(4, 7), p(1, 7), p(1.6, 0)], "B"); lin(g, p(2, -6), p(2, 6), "D"); lin(g, p(-6), p(1), "u", 2); lin(g, p(-5), p(0), "w"); g.elipse(...p(-7), 2, 2, "B"); if (l > 1) gema(g, ...p(2.4)); if (l > 3) { lin(g, p(1, -7), p(7, -9), "@"); lin(g, p(1, 7), p(7, 9), "@"); }
    },
    /* Baculo: garras de metal que sujetan un orbe */
    Mago(g, p, l) {
      lin(g, p(-20), p(21), "n", 2); lin(g, p(-20, 0), p(21, 0), "o"); for (const d of [-14, 6, 16]) { lin(g, p(d, -1.4), p(d, 1.4), "B", 2); }
      const r = 3.4 + l * 0.35; for (const s of [-1, 1]) { lin(g, p(20, s), p(24, 5 * s), "B", 2); lin(g, p(24, 5 * s), p(30 + l * 0.6, 4.4 * s), "C", 2); } g.elipse(...p(27), r, r, "$").elipse(p(27)[0] - 0.6, p(27)[1] - 0.8, r * 0.6, r * 0.6, "@").set(p(27)[0] - 1, p(27)[1] - 2, "D"); if (l > 2) for (const s of [-1, 1]) g.poli([p(22, 4 * s), p(26, 9 * s), p(27, 5 * s)], "$");
    },
    /* Dagas Gemelas: hoja curva */
    Picaro(g, p, l) { const f = 15 + l; g.poli([p(2, -2), p(f - 5, -3), p(f + 1, -1), p(f - 5, 1.6), p(2, 1.6)], "C"); lin(g, p(3, -1.6), p(f - 1, -1.6), "D"); lin(g, p(3, 1), p(f - 5, 1), l > 1 ? "@" : "A"); lin(g, p(2, -3.4), p(2, 3.4), "B", 2); lin(g, p(-3), p(1), "u", 2); g.set(...p(-4), l > 1 ? "@" : "C"); if (l > 2) for (const d of [6, 10]) g.set(...p(d, 0), "@"); if (l > 3) g.poli([p(1, -3), p(6, -6), p(4, -2)], "@"); },
    /* Martillo: cabeza con marco y sol */
    Paladin(g, p, l) {
      lin(g, p(-13), p(20), "v", 2); lin(g, p(-13), p(20), "w"); for (const d of [-9, -3, 9]) lin(g, p(d, -1), p(d, 1), "B"); const h = 9 + l * 0.6; g.poli([p(14, -h), p(27, -h), p(28, -h + 2), p(28, h - 2), p(27, h), p(14, h), p(13, h - 2), p(13, -h + 2)], "B").tono([p(13, -h), p(17, -h), p(17, h), p(13, h)], -1).tono([p(25, -h), p(28, -h), p(28, h), p(25, h)], 1);
      for (const s of [-1, 1]) lin(g, p(14, (h - 3) * s), p(27, (h - 3) * s), l > 1 ? "$" : "C", 1); if (l > 1) gema(g, ...p(20.5), l > 2); else g.elipse(...p(20.5), 2, 2, "3"); if (l > 2) for (const s of [-1, 1]) g.poli([p(17, h * s), p(20.5, (h + 5) * s), p(24, h * s)], "C"); if (l > 3) g.poli([p(28, -3), p(33, 0), p(28, 3)], "@"); g.elipse(...p(-14), 2, 2, "C");
    },
    /* Hacha: filo limpio; doble desde rara */
    Berserker(g, p, l) {
      lin(g, p(-15), p(27), "v", 2); lin(g, p(-15), p(27), "w"); for (const d of [-10, -4, 8]) lin(g, p(d, -1), p(d, 1.4), "u"); const hoja = (s, k) => { g.poli([p(13, 1 * s), p(9, 9 * s * k), p(12, 15 * s * k), p(20, 17 * s * k), p(29, 14 * s * k), p(29, 8 * s * k), p(23, 1 * s)], "B").tono([p(9, 9 * s * k), p(12, 15 * s * k), p(20, 17 * s * k), p(29, 14 * s * k), p(26, 11 * s * k), p(20, 13 * s * k), p(13, 12 * s * k)], 2); if (l > 2) for (const [d, e] of [[15, 6], [19, 8], [23, 6]]) g.set(...p(d, e * s * k), "@").set(...p(d + 1, (e + 1) * s * k), "@"); };
      hoja(1, 1); if (l > 1) hoja(-1, 0.72); else g.poli([p(15, -1), p(14, -6), p(22, -6), p(21, -1)], "A"); lin(g, p(14, -1), p(14, 2), "x"); lin(g, p(22, -1), p(22, 2), "x"); if (l > 1) gema(g, ...p(18)); if (l > 3) g.poli([p(27, -2), p(34, 0.5), p(27, 3)], "@");
    },
    /* Alambique: matraz grande con cuello de cobre y goteo */
    Alquimista(g, p, l) {
      const [x, y] = p(10), r = 6 + l * 0.3; g.elipse(x, y, r + 1, r + 1, "C").elipse(x, y + 0.4, r - 0.2, r - 0.2, "9").elipse(x - 2, y - 1, 2, 2.4, "D").linea(x - r + 2, y - 1, x + r - 2, y - 1, "0").elipse(x - 1, y - 2.6, 1.4, 1, "9"); lin(g, p(15, -1.5), p(19, -1.5), "B", 4); const [a, b] = p(20); g.linea(a, b, a + 5, b - 3, "B", 2).linea(a + 5, b - 3, a + 10, b + 2, "B", 2).linea(a, b - 1, a + 5, b - 4, "D").linea(a + 10, b + 2, a + 10, b + 6, "C").set(a + 10, b + 8, "9").set(a + 10, b + 9, "9");
      g.linea(x - r, y + 2, x + r, y + 2, "B", 1); if (l > 1) { g.linea(x - r, y + 3, x + r - 1, y + 3, "$"); gema(g, x, y + 3); } if (l > 2) for (const s of [-1, 1]) g.poli([[x + s * r, y + 1], [x + s * (r + 4), y - 4], [x + s * r, y - 3]], "$"); if (l > 3) g.linea(a - 2, b - 2, a + 3, b - 2, "@");
    },
    /* Arco: palas curvas, cuerda y flecha. q = cuanto se tensa */
    Cazadora(g, p, l, q) {
      const n = 14, h = 17 + l, borde = (e) => Array.from({ length: n + 1 }, (_, i) => { const s = (i / n) * 2 - 1; return p(13 - Math.abs(s) ** 1.8 * (12 - q * 2) + e, s * h); }); const A = borde(0), B = borde(2.6); for (let i = 0; i < n; i++) { g.poli([A[i], A[i + 1], B[i + 1], B[i]], Math.abs(i - n / 2 + 0.5) < 2 ? "u" : l > 1 ? "C" : "w"); } for (let i = 0; i < n; i++) lin(g, B[i], B[i + 1], l > 1 ? "D" : "x");
      const c = p(q ? -2 : 5); lin(g, A[0], c, "p"); lin(g, A[n], c, "o"); if (l > 1) { gema(g, ...p(14.6)); g.set(...A[0], "@").set(...A[n], "@"); } if (l > 2) for (const s of [-1, 1]) { const [x, y] = p(6, s * h * 0.72); g.poli([[x, y], p(14, s * h * 0.8), p(11, s * h * 0.5)], "$"); } if (l > 3) for (const i of [3, 4, 10, 11]) g.set(...B[i], "@");
      if (q) { lin(g, p(-2, -0.5), p(21, -0.5), "o"); g.poli([p(20, -2.6), p(26, -0.5), p(20, 1.8)], l > 1 ? "@" : "D"); lin(g, p(-3, -2), p(1, -0.5), "R"); lin(g, p(-3, 1), p(1, -0.5), "R"); }
    },
    /* Cincel de runas */
    Runista(g, p, l) { lin(g, p(-7, -1), p(3, -1), "v", 4); lin(g, p(-7, -1), p(3, -1), "x"); lin(g, p(3, -3), p(3, 3), "B", 2); g.poli([p(4, -2.4), p(14, -2), p(18, -4), p(20, 0), p(18, 4), p(14, 2), p(4, 2.4)], "C").tono([p(4, 0.4), p(18, 0.4), p(18, 4), p(4, 2.4)], -1); lin(g, p(18, -3), p(19, 3), l > 1 ? "@" : "D", 2); if (l > 1) lin(g, p(6), p(14), "$"); if (l > 2) for (const d of [7, 10, 13]) g.set(...p(d), "@").set(...p(d, 1), "@"); g.elipse(...p(-8), 2.4, 2.4, l > 1 ? "$" : "B"); },
    /* aros del Cuerno: pts recorre el cuerno de la boquilla a la campana */
    Cantor(g, pts, w, l) { for (const i of l > 2 ? [3, 7, 11, 14] : [5, 12]) { const [x, y] = pts[i], [a, b] = pts[Math.min(16, i + 1)], d = Math.hypot(a - x, b - y) || 1, nx = -(b - y) / d, ny = (a - x) / d, r = w[i] + 0.7; g.linea(x + nx * r, y + ny * r, x - nx * r, y - ny * r, l > 1 ? "$" : "B", 2); if (l > 2) g.set(x, y, "@"); } if (l > 1) gema(g, pts[9][0], pts[9][1]); },
    /* Guadana: el asta es la del baston; la hoja sale de la punta */
    Nigromante(g, px, py, qx, qy, l) {
      g.linea(px, py - 2, qx, qy, "v", 2).linea(px + 1, py - 2, qx + 1, qy, "u"); const m = (t) => [px + (qx - px) * t, py + (qy - py) * t]; for (const t of [0.3, 0.5, 0.92]) g.linea(m(t)[0] - 1, m(t)[1], m(t)[0] + 2, m(t)[1], "B", 1).linea(m(t)[0] - 1, m(t)[1] + 1, m(t)[0] + 2, m(t)[1] + 1, "A");
      const k = 1 + l * 0.05, q = (x, y) => [px + x * k, py + y * k]; g.poli([q(-3, -3), q(6, -8), q(15, -7), q(22, -1), q(25, 8), q(18, 1), q(10, -1), q(-1, 2)], "B").tono([q(8, -2), q(18, 0), q(25, 8), q(18, 1), q(10, -1), q(0, 2)], 2).linea(...q(0, -4), ...q(7, -7), "D").linea(...q(7, -7), ...q(15, -6), "C"); g.linea(...q(10, -1), ...q(18, 1), "D").linea(...q(18, 1), ...q(24, 7), "D");
      if (l > 1) { g.linea(...q(4, -4), ...q(14, -4), "$"); gema(g, px + 1, py - 1); } if (l > 2) for (const [x, y] of [[7, -5], [11, -5], [15, -4], [19, -1]]) g.set(...q(x, y), "@").set(...q(x + 1, y + 1), "@"); if (l > 3) g.poli([q(-2, -4), q(-3, -13), q(3, -6)], "@"); g.elipse(qx + 1, qy, 1.8, 1.4, "B");
    }
  };

  /* ---------- casco, pechera y botas: detalles que crecen con la rareza ---------- */
  /* desde epico cada clase tiene su remate; en legendario crece */
  const REMATE = {
    corona(g, x, y, l) { if (l < 4) { for (const [a, h] of [[-6, 4], [-1, 6], [4, 4]]) g.poli([[x + a - 1.5, y + 1], [x + a, y - h], [x + a + 2, y + 1]], "$").set(x + a, y - h + 1, "@"); return; } g.poli([[x - 7, y + 2], [x - 8, y - 4], [x - 4, y - 1], [x - 1, y - 8], [x + 2, y - 1], [x + 6, y - 5], [x + 6, y + 2]], "$").linea(x - 7, y + 1, x + 5, y + 1, "@").set(x - 1, y - 7, "@").set(x - 8, y - 4, "@").set(x + 6, y - 5, "@").set(x - 1, y - 2, "D"); },
    sol(g, x, y, l) { const n = l > 3 ? 11 : 7, r = l > 3 ? 13 : 10; for (let i = 0; i < n; i++) { const a = Math.PI * (1.02 + (i / (n - 1)) * 0.96), c = Math.cos(a), q = Math.sin(a), f = i % 2 ? 3 : 6; if (i % 2 === 0 || l > 3) g.linea(x + c * r, y + 8 + q * r, x + c * (r + f), y + 8 + q * (r + f), i % 2 ? "$" : "@", 2); } },
    estrellas(g, x, y, l) { for (const [a, b, k] of l > 3 ? [[-15, -9, 1], [-6, -18, 1], [8, -14, 1], [15, -5, 1]] : [[-13, -8, 0], [9, -13, 1]]) k ? g.mapa(x + a - 1, y + b - 1, [".@.", "@D@", ".@."]) : g.set(x + a, y + b, "@"); g.linea(x - 10, y + 4, x + 11, y + 2, "$").linea(x - 9, y + 3, x + 9, y + 1, "@"); },
    pluma(g, x, y, l) { for (const [a, h, c] of l > 3 ? [[0, 15, "$"], [-4, 12, "%"], [-7, 8, "$"]] : [[-2, 9, "$"]]) g.poli([[x + a - 3, y + 5], [x + a - 9, y + 5 - h], [x + a - 5, y + 3 - h], [x + a + 1, y + 4]], c).linea(x + a - 2, y + 4, x + a - 7, y + 4 - h, "@"); },
    antifaz(g, x, y, l) { g.linea(x - 7, y + 5, x + 7, y + 6, "$").linea(x - 7, y + 4, x + 7, y + 5, "@"); g.poli([[x - 6, y + 4], [x - 14, y - 2], [x - 12, y + 6]], "$"); if (l > 3) g.poli([[x - 5, y + 3], [x - 11, y - 9], [x - 2, y + 1]], "@").poli([[x + 1, y + 3], [x, y - 6], [x + 5, y + 4]], "$"); },
    cuernos(g, x, y, l) { const k = l > 3 ? 1 : 0.68; for (const [d, c] of [[-1, "%"], [1, "$"]]) { const P = [[0, 0], [5, -5], [7, -11], [4, -16]]; for (let i = 0; i < 3; i++) g.linea(x + d * (3 + P[i][0] * k), y + 3 + P[i][1] * k, x + d * (3 + P[i + 1][0] * k), y + 3 + P[i + 1][1] * k, c, 3 - (i > 1)); g.set(x + d * (3 + 4 * k), y + 3 - 16 * k, "@"); } },
    astas(g, x, y, l) { for (const d of [-1, 1]) { for (const [a, b] of [[11, -2], [16, -1]]) g.elipse(x + d * a, y + b + 4, 1.6, 1.6, "$"); if (l > 3) g.linea(x + d * 17, y - 1, x + d * 21, y - 8, "@", 2).linea(x + d * 12, y, x + d * 13, y - 8, "@", 2).linea(x + d * 7, y + 2, x + d * 8, y - 3, "@"); } g.poli([[x - 2, y + 2], [x, y - (l > 3 ? 9 : 5)], [x + 3, y + 2]], "$").linea(x, y - (l > 3 ? 7 : 3), x, y + 1, "@"); },
    vapor(g, x, y, l) { g.linea(x - 9, y + 7, x + 5, y + 3, "B", 2).linea(x - 9, y + 6, x + 5, y + 2, "@"); for (const [a, b] of l > 3 ? [[-7, 0], [-1, -2], [4, 0]] : [[-3, 0]]) { g.poli([[x + a - 1, y + b - 4], [x + a + 2, y + b - 4], [x + a + 3, y + b + 3], [x + a - 2, y + b + 3]], "9").set(x + a, y + b, "D").linea(x + a - 1, y + b - 5, x + a + 1, y + b - 5, "$"); } },
    vela(g, x, y, l) { const a = x + 8.5, h = l > 3 ? 9 : 6; g.poli([[a - 2.5, y - 5], [a - 2, y - 5 - h * 0.5], [a, y - 5 - h], [a + 2.6, y - 5 - h * 0.4], [a + 2, y - 5]], "$").poli([[a - 1, y - 5], [a, y - 4 - h * 0.6], [a + 1.4, y - 5]], "@").set(a, y - 6, "D"); if (l > 3) for (const [c, d] of [[-9, -8], [9, -7], [-6, -15], [6, -15]]) g.set(a + c, y + d, "@").set(a + c + 1, y + d, "$"); },
    cresta(g, x, y, l) { const h = l > 3 ? 11 : 7; g.poli([[x + 5, y], [x + 4, y - h * 0.6], [x - 2, y - h], [x - 10, y - h * 0.7], [x - 15, y + 3], [x - 12, y + 9], [x - 9, y + 2], [x - 3, y - 1]], "$").linea(x + 3, y - h * 0.5, x - 3, y - h + 1, "@").linea(x - 3, y - h + 1, x - 11, y - h * 0.5, "@"); for (const a of [-9, -5, -1]) g.linea(x + a, y - h * 0.8, x + a - 1, y - 1, "%"); }
  };
  function casco(g, l, [fx, fy], [tx, ty], remate = "corona") {
    if (l < 2) return; g.z(2); if (l > 2) REMATE[remate](g, tx, ty, l); gema(g, fx, fy, l > 2);
  }
  function pechera(g, l, [hx, hy], [px, py]) {
    if (l < 1) return; g.z(3); if (l === 1) { g.elipse(hx, hy, 4.4, 3.8, "B").elipse(hx - 1, hy - 1, 2.4, 1.6, 1); return; }
    g.linea(px - 5, py - 6, px, py - 1, "$").linea(px + 5, py - 7, px, py - 1, "$"); gema(g, px, py, l > 2);
    if (l > 2) { g.poli([[hx - 6, hy + 1], [hx - 8, hy + 6], [hx + 5, hy + 7], [hx + 6, hy + 1]], "A").linea(hx - 7, hy + 6, hx + 5, hy + 6, "$").poli([[hx - 5, hy - 2], [hx - 8, hy - 10], [hx - 1, hy - 4]], "C").linea(hx - 7, hy - 8, hx - 4, hy - 3, "D"); }
    g.elipse(hx, hy, 6.2, 5, "B").elipse(hx - 1.4, hy - 1.4, 3.4, 2.2, 1).linea(hx - 5, hy + 3, hx + 4, hy + 3, "$").linea(hx - 4, hy + 4, hx + 3, hy + 4, "%");
    if (l > 3) g.mapa(Math.round(hx) - 1, Math.round(hy) - 2, ["@.@", ".@.", "@@@"]).poli([[hx - 1, hy - 4], [hx + 1, hy - 12], [hx + 4, hy - 3]], "@");
  }
  /* pie en fx, ancho w, suelo en y = 60 */
  function bota(g, l, fx, w) {
    if (l < 1) return; const a = fx - w / 2, b = fx + w / 2; g.linea(a, 59, b + 3, 59, "A"); if (l < 2) { g.linea(b + 1, 57, b + 3, 57, "D"); return; }
    g.poli([[b - 0.5, 56], [b + 3.6, 57.6], [b + 4, 60], [b - 1, 60]], "C").linea(a, 52, b - 1, 52, "$").linea(a, 53, b - 1, 53, "@").set(b + 2, 58, "D");
    if (l > 2) g.poli([[fx - 1, 45], [b + 1.4, 45], [b + 1.4, 52], [fx, 54]], "B").linea(b, 45, b, 52, "D").set(fx + 1, 48, "@").set(fx + 1, 49, "@");
    if (l > 3) g.poli([[a, 57], [a - 7, 50], [a - 4, 53], [a - 5, 47], [a + 1, 53]], "@").linea(a - 5, 52, a, 56, "$");
  }
  /* el Berserker va a pecho descubierto: su armadura es un arnes de placas */
  const arnes = (g, l, L, u) => { if (l < 1) return; g.z(3).poli([[20 + L, 28 + u], [39 + L, 27 + u], [40 + L * 0.7, 34 + u], [36, 40], [31, 43], [24, 40], [20 + L * 0.7, 34 + u]], l > 1 ? "B" : "v").tono([[20 + L, 28 + u], [25 + L, 28 + u], [26, 40], [24, 40], [20 + L * 0.7, 34 + u]], -1).tono([[32 + L, 28 + u], [38 + L, 28 + u], [37 + L * 0.7, 32 + u], [33 + L * 0.7, 32 + u]], 1).linea(31 + L * 0.7, 28 + u, 31, 42, -1).linea(22 + L * 0.7, 35 + u, 39 + L * 0.7, 34 + u, -1); };
  /* runas de arma: [color del filo, brillo, como se mueven sus particulas] */
  const RUNAS = {
    IGNEO: ["#ff6a24", "#ffe08a", "llama"], ESCAR: ["#5fc4ff", "#f0fbff", "nieve"], TRUENO: ["#ffe04a", "#ffffff", "chispa"], SANG: ["#e0303c", "#ff9a9a", "gota"], VIDA: ["#ff6a8a", "#ffe0e6", "hilo"], VAMP: ["#b8184a", "#ff7a9a", "hilo"],
    ARCANO: ["#9a6aff", "#e6d8ff", "orbita"], LETAL: ["#dfe8f0", "#ffffff", "destello"], CODICIA: ["#f0b820", "#fff3b0", "destello"], CONSAG: ["#ffe9a0", "#ffffff", "luz"], EJECUT: ["#8a2438", "#ff5a4a", "humo"], ROMPE: ["#d08a4a", "#ffe0b0", "esquirla"],
    DESARMA: ["#8fa8c0", "#ffffff", "esquirla"], MUDEZ: ["#b07be8", "#5a2a86", "humo"], PRISA: ["#3fdcb8", "#e0fff6", "estela"],
    LEG_Guerrero: ["#ff5a3a", "#ffd0a0", "luz"], LEG_Mago: ["#ff4ad0", "#8ff0ff", "orbita"], LEG_Picaro: ["#6a55a8", "#c8baff", "humo"], LEG_Paladin: ["#fff0a0", "#ffffff", "luz"], LEG_Berserker: ["#ff2a2a", "#ffb04a", "llama"],
    LEG_Alquimista: ["#5aff96", "#ffe04a", "orbita"], LEG_Nigromante: ["#7a8cff", "#e0e6ff", "luz"], LEG_Cazadora: ["#ff6a4a", "#fff0d0", "gota"], LEG_Runista: ["#4fe6f0", "#ffffff", "orbita"], LEG_Cantor: ["#f0a0ff", "#ffffff", "nota"]
  };
  return { ARMAS, RUNAS, casco, pechera, bota, arnes };
})();
