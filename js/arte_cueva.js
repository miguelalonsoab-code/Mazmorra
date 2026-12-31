/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - los otros dos que duermen en la cueva [0.45]: la Reina de Cuarzo y Grumm, el Cavador.
 * Miran a la izquierda, con los pies en y=102, igual que el Guardian. */
window.MD_ARTE_CUEVA = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: [orbe[0] + dx, orbe[1] + dy] }); };
  const tubo = (g, a, b, w0, w1, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) { const t = i / n, r = w0 + (w1 - w0) * t; g.elipse(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r, c); } };
  /* un cristal: base, punta y ancho. Tres caras: la que recibe luz, la de frente y la de sombra */
  function cristal(g, x, y, px, py, w, L = "s") {
    const dx = px - x, dy = py - y, n = Math.hypot(dx, dy) || 1, ux = -dy / n, uy = dx / n, hx = x + dx * 0.72, hy = y + dy * 0.72, P = (a, b, k) => [a + ux * w * k, b + uy * w * k];
    g.poli([P(x, y, -0.8), P(x, y, 0.8), P(hx, hy, 1), [px, py], P(hx, hy, -1)], L);
    const s = ux > 0 ? 1 : -1; g.tono([P(x, y, 0.2 * s), P(x, y, 0.8 * s), P(hx, hy, s), [px, py], P(hx, hy, 0.25 * s)], -1).tono([P(x, y, -0.8 * s), P(x, y, -0.35 * s), P(hx, hy, -0.4 * s), [px, py], P(hx, hy, -s)], 1);
    g.linea(...P(hx, hy, -0.4 * s), px, py, "T"); return g;
  }

  /* ---------- La Reina de Cuarzo: se sento a esperar a su rey y la piedra crecio con ella ---------- */
  function reina(o = {}) {
    const { b = 0, L = 0, mano = [20, 58], mano2 = [100, 60], espejo = 0, ojos = 1, luz = 0, cae = 0 } = o;
    const g = Object.assign(new Rejilla(196, 156), { dx: 46, dy: 50 }), u = b + cae * 8, X = 60 + L, m = (l) => l.map(([x, y]) => [x + L, y + u]);
    /* cristales de la espalda: su manto */
    for (const [x, y, px, py, w] of [[84, 66, 128, 14, 8], [80, 56, 110, -14, 8], [72, 46, 88, -26, 6], [88, 78, 138, 44, 8], [90, 90, 134, 74, 7]]) cristal(g, x + L * 0.6, y + u, px + L * 0.8, py + u, w, "r");
    /* falda: una geoda abierta */
    for (const [x, px, py, w] of [[96, 112, 74, 8], [84, 98, 62, 9], [36, 18, 72, 8]]) cristal(g, x, 102, px, py + u * 0.5, w, "r");
    g.poli([[44 + L * 0.6, 58 + u], [78 + L * 0.6, 58 + u], [100, 84], [106, 102], [18, 102], [24, 84]], "B").tono([[66 + L * 0.6, 58 + u], [78 + L * 0.6, 58 + u], [100, 84], [106, 102], [74, 102], [78, 84]], -1).tono([[46 + L * 0.6, 60 + u], [54 + L * 0.6, 60 + u], [38, 100], [22, 100], [28, 84]], 1);
    g.poli([[52 + L * 0.6, 66 + u], [66 + L * 0.6, 66 + u], [78, 90], [74, 102], [42, 102], [40, 88]], "0"); for (const [x, px, py, w] of [[48, 47, 82, 5], [56, 57, 74, 6], [65, 66, 80, 5], [72, 72, 90, 4], [42, 42, 92, 4]]) cristal(g, x, 102, px + L * 0.2, py + u * 0.4, w, "t"); g.elipse(58 + L * 0.3, 86 + u * 0.4, 3, 3, "9");
    for (const [x, px, py, w] of [[24, 12, 84, 6], [32, 28, 80, 6], [92, 96, 84, 6], [102, 114, 88, 6], [84, 82, 90, 5]]) cristal(g, x, 103, px, py, w, "s"); g.linea(16, 102, 108, 102, "A");
    const brazo = (sx, sy, mx, my, frente) => { const R = frente ? "C" : "B", cx = (sx + mx) / 2 + (frente ? -3 : 5), cy = (sy + my) / 2 + 7; tubo(g, [sx, sy], [cx, cy], 5, 4, R); tubo(g, [cx, cy], [mx, my], 4, 3, R); g.linea(cx - 4, cy, cx + 4, cy - 1, "3").linea(cx - 4, cy + 1, cx + 4, cy, "2"); cristal(g, cx, cy, cx + (frente ? 3 : 8), cy + 12, 3, "s"); g.elipse(mx, my, 4, 4, "s").elipse(mx - 1, my - 1, 2, 2, 1); for (const [a, c] of [[-7, -3], [-8, 2], [-5, 6]]) cristal(g, mx, my, mx + a, my + c, 1.8, "t"); };
    brazo(80 + L, 38 + u, mano2[0] + L, mano2[1] + u, 0);
    /* torso y corpiño de laton */
    g.poli(m([[42, 32], [80, 32], [82, 40], [74, 60], [46, 60], [40, 40]]), "C").tono(m([[66, 32], [80, 32], [82, 40], [74, 60], [64, 60], [70, 42]]), -1).tono(m([[43, 33], [54, 33], [50, 44], [50, 58], [47, 58], [41, 40]]), 1);
    g.poli(m([[45, 52], [76, 51], [77, 58], [44, 60]]), "2").linea(45 + L, 52 + u, 75 + L, 51 + u, "4"); for (const x of [50, 58, 66]) g.set(x + L, 55 + u, "4"); g.linea(50 + L, 36 + u, 47 + L, 47 + u, "A").linea(47 + L, 47 + u, 52 + L, 51 + u, "A").linea(72 + L, 38 + u, 69 + L, 47 + u, "A");
    cristal(g, 58 + L, 50 + u, 57 + L, 32 + u, 5, "t"); g.elipse(57 + L, 42 + u, 1.6, 1.6, "9");
    /* hombreras */
    for (const [x, y, px, py, w, c] of [[82, 38, 100, 22, 6, "s"], [80, 36, 90, 14, 5, "s"], [38, 38, 24, 20, 6, "s"], [42, 36, 34, 12, 5, "t"]]) cristal(g, x + L, y + u, px + L, py + u, w, c);
    /* cabeza: mascara serena, trenzas de laton, corona de puntas */
    const H = [56 + L * 1.1, 14 + u + cae * 6], q = (l) => l.map(([x, y]) => [H[0] + x, H[1] + y]);
    for (const [x, y, px, py, w] of [[-8, -8, -18, -28, 4], [-2, -10, -6, -38, 5], [6, -10, 8, -42, 5], [13, -8, 20, -32, 5], [16, -4, 30, -20, 4]]) cristal(g, H[0] + x, H[1] + y, H[0] + px, H[1] + py, w, "s");
    g.poli(q([[2, -10], [14, -8], [19, 2], [17, 16], [8, 20], [0, 16]]), "3").tono(q([[10, -9], [14, -8], [19, 2], [17, 16], [8, 20], [12, 4]]), -1); for (const y of [-4, 2, 8, 14]) g.linea(H[0] + 4, H[1] + y, H[0] + 17, H[1] + y + 2, "1");
    g.poli(q([[-13, -7], [6, -9], [9, 4], [4, 15], [-5, 18], [-12, 10], [-14, 2]]), "D").tono(q([[1, -8], [6, -9], [9, 4], [4, 15], [-3, 17], [2, 6]]), -1);
    g.poli(q([[-15, -9], [15, -12], [16, -7], [-15, -4]]), "2").linea(H[0] - 15, H[1] - 9, H[0] + 14, H[1] - 12, "4"); g.elipse(H[0] - 3, H[1] - 8, 2.4, 2.4, "9");
    if (ojos) for (const x of [-10, -1]) { g.linea(H[0] + x, H[1] + 2, H[0] + x + 4, H[1] + 2, "K").linea(H[0] + x, H[1] + 3, H[0] + x + 4, H[1] + 3, "9").linea(H[0] + x + 1, H[1] + 4, H[0] + x + 3, H[1] + 4, "9"); if (luz) g.set(H[0] + x + 2, H[1] + 3, "T"); } else for (const x of [-10, -1]) g.linea(H[0] + x, H[1] + 3, H[0] + x + 4, H[1] + 4, "A");
    g.linea(H[0] - 5, H[1] + 4, H[0] - 6, H[1] + 8, "B").linea(H[0] - 8, H[1] + 12, H[0] - 2, H[1] + 12, "A").linea(H[0] + 3, H[1] - 4, H[0] + 5, H[1] + 1, "A").linea(H[0] + 5, H[1] + 1, H[0] + 2, H[1] + 6, "A");
    tubo(g, [H[0] + 12, H[1] + 16], [H[0] + 20, H[1] + 36], 4, 2.4, "3"); for (const y of [20, 25, 30]) g.linea(H[0] + 10 + (y - 16) * 0.4, H[1] + y, H[0] + 18 + (y - 16) * 0.4, H[1] + y + 1, "1"); g.linea(H[0] + 17, H[1] + 36, H[0] + 23, H[1] + 36, "9");
    brazo(41 + L, 40 + u, mano[0] + L, mano[1] + u, 1);
    /* los espejos: tres laminas que flotan delante de ella */
    if (espejo) for (const [x, y, w, h] of [[-2, 30, 11, 36], [-22, 54, 9, 30], [18, 66, 9, 30]]) { const k = luz ? 1 : -1; g.poli([[x, y - h + k], [x + w, y - h * 0.5 + k], [x + w * 0.8, y + h * 0.4 + k], [x, y + h * 0.7 + k], [x - w * 0.8, y + h * 0.3 + k], [x - w, y - h * 0.5 + k]], "t").tono([[x + w * 0.3, y - h * 0.8 + k], [x + w, y - h * 0.5 + k], [x + w * 0.8, y + h * 0.4 + k], [x, y + h * 0.7 + k]], -1); g.linea(x - w * 0.5, y + h * 0.1 + k, x + w * 0.3, y - h * 0.5 + k, "T", 2).linea(x - w * 0.3, y + h * 0.3 + k, x + w * 0.5, y - h * 0.3 + k, "T"); }
    g.contorno(); return fin(g, 62, 102, mano);
  }

  /* ---------- Grumm, el Cavador: un topo que se comio a tres cuadrillas y se quedo con sus cascos ---------- */
  function cavador(o = {}) {
    const { b = 0, L = 0, mano = [34, 90], mano2 = [4, 88], boca = 0, ojos = 1, hondo = 0, nariz = 0, tierra = 0 } = o;
    const g = Object.assign(new Rejilla(200, 156), { dx: 48, dy: 50 }), u = b;
    const monton = (cx, w, h) => { g.poli([[cx - w, 103], [cx - w * 0.72, 103 - h * 0.45], [cx - w * 0.3, 103 - h], [cx + w * 0.25, 103 - h * 0.92], [cx + w * 0.7, 103 - h * 0.5], [cx + w, 103]], "w").tono([[cx + w * 0.1, 103 - h * 0.9], [cx + w * 0.7, 103 - h * 0.5], [cx + w, 103], [cx + w * 0.2, 103]], -1); for (let i = 0; i < 14; i++) { const x = cx - w * 0.8 + ((i * 37) % (w * 1.6)), y = 101 - ((i * 13) % Math.max(4, h * 0.6)); g.elipse(x, y, 2 + (i % 3), 1.6 + (i % 2), i % 3 ? "v" : "s").elipse(x - 0.6, y - 0.6, 1, 0.8, 1); } };
    const casco = (x, y, k = 1) => { g.poli([[x - 15 * k, y], [x - 12 * k, y - 10 * k], [x - 2 * k, y - 15 * k], [x + 9 * k, y - 12 * k], [x + 14 * k, y - 2 * k]], "3").tono([[x + 1 * k, y - 15 * k], [x + 9 * k, y - 12 * k], [x + 14 * k, y - 2 * k], [x + 4 * k, y - 1]], -1).poli([[x - 19 * k, y + 1], [x + 16 * k, y - 3], [x + 16 * k, y + 1], [x - 18 * k, y + 5]], "2").linea(x - 18 * k, y + 1, x + 15 * k, y - 3, "4"); g.elipse(x - 8 * k, y - 8 * k, 4.4 * k, 4.4 * k, "A").elipse(x - 8 * k, y - 8 * k, 3 * k, 3 * k, "9"); g.set(x - 9 * k, y - 9 * k, "T"); };
    if (hondo) { /* solo asoma el casco */ casco(56, 86 - tierra, 1); monton(60, 58, 24 + tierra * 2); for (const [x, y] of [[20, 74], [38, 64], [80, 62], [100, 76], [62, 58]]) g.elipse(x, y - tierra * 3, 2.4, 2, "s"); g.contorno(); return fin(g, 62, 102, [40, 90]); }
    /* pata y garras */
    const garra = (sx, sy, mx, my, frente) => { const R = frente ? "s" : "r"; tubo(g, [sx, sy], [mx, my], frente ? 13 : 11, frente ? 11 : 9, R); g.elipse(mx, my, 14, 11, R).elipse(mx - 4, my - 4, 7, 4, 1).elipse(mx + 6, my + 4, 7, 6, -1); for (const [a, c, l] of [[-12, -6, 15], [-14, -1, 18], [-13, 4, 19], [-9, 8, 16], [-3, 10, 12]]) { const n = Math.hypot(a, c); g.poli([[mx + a - c / n * 3, my + c + a / n * 3], [mx + a + c / n * 3, my + c - a / n * 3], [mx + a + (a / n) * l * 0.7 - 1, my + c + (c / n) * l * 0.7 + 3], [mx + a + (a / n) * l - 2, my + c + (c / n) * l + 5]], "D"); g.linea(mx + a, my + c, mx + a + (a / n) * l - 2, my + c + (c / n) * l + 4, "T"); } };
    /* cola y patas de atras */
    tubo(g, [116, 84 + u * 0.4], [136, 92], 4, 1.4, "u"); g.elipse(98, 94, 16, 9, "r").elipse(102, 97, 12, 6, -1); for (const x of [82, 88, 94]) g.poli([[x, 98], [x + 4, 98], [x - 4, 103]], "D");
    garra(70 + L, 58 + u, mano2[0] + L * 0.6, mano2[1] + (mano2[1] < 70 ? u : 0), 0);
    /* cuerpo: una montaña de pelo */
    const bx = 82 + L * 0.7, by = 56 + u; g.elipse(bx, by, 42, 42 - u * 0.4, "s").elipse(bx + 14, by + 12, 28, 30, -1).elipse(bx - 14, by - 20, 20, 15, 1); g.elipse(bx - 2, 92, 36, 10, "r").elipse(bx - 26, 97, 13, 6, "r"); for (const x of [-38, -32, -26]) g.poli([[bx + x, 97], [bx + x + 4, 97], [bx + x - 4, 103]], "D");
    for (let i = 0; i < 90; i++) { const a = (i * 2.399) % 6.283, r = Math.sqrt((i + 1) / 92), x = bx + Math.cos(a) * 39 * r, y = by + Math.sin(a) * 38 * r; g.linea(x, y, x + 2, y + 5, i % 3 ? "q" : "t"); }
    for (let i = 0; i < 24; i++) { const a = -3.0 + i * 0.13, x = bx + Math.cos(a) * 41, y = by + Math.sin(a) * 41; g.linea(x, y, x + Math.cos(a) * 5 + 2, y + Math.sin(a) * 5, "s"); }
    /* picos clavados en el lomo, y un fajo de cascos colgando */
    for (const [x, y, k] of [[96, 16, 1], [112, 34, 1.1]]) { g.linea(x + L * 0.7, y + u, x + 10 * k + L * 0.7, y - 18 + u, "v", 2); g.poli([[x + 1 + L * 0.7, y - 20 + u], [x + 10 + L * 0.7, y - 25 + u], [x + 22 + L * 0.7, y - 18 + u], [x + 10 + L * 0.7, y - 20 + u]], "C"); }
    /* cabeza baja, hocico de estrella */
    const hx = 32 + L * 1.1, hy = 48 + u; g.elipse(hx + 8, hy, 28, 25, "s").elipse(hx + 17, hy + 9, 18, 15, -1).elipse(hx + 1, hy - 10, 15, 8, 1); for (let i = 0; i < 26; i++) { const a = (i * 2.399) % 6.283, r = Math.sqrt((i + 1) / 27); g.linea(hx + 8 + Math.cos(a) * 22 * r, hy + Math.sin(a) * 18 * r, hx + 10 + Math.cos(a) * 22 * r, hy + 4 + Math.sin(a) * 18 * r, i % 3 ? "q" : "t"); }
    if (boca) { g.poli([[hx - 18, hy + 8], [hx + 10, hy + 6], [hx + 12, hy + 24], [hx - 6, hy + 30], [hx - 18, hy + 22]], "K").poli([[hx - 10, hy + 18], [hx + 6, hy + 16], [hx + 4, hy + 24], [hx - 6, hy + 26]], "U"); for (const x of [-15, -9, -3, 3]) { g.poli([[hx + x, hy + 8], [hx + x + 5, hy + 8], [hx + x + 2, hy + 15]], "T"); g.poli([[hx + x + 2, hy + 26], [hx + x + 6, hy + 25], [hx + x + 4, hy + 19]], "T"); } } else { g.linea(hx - 12, hy + 14, hx + 12, hy + 12, "K", 2); for (const x of [-8, 0]) g.poli([[hx + x, hy + 14], [hx + x + 4, hy + 14], [hx + x + 2, hy + 20]], "T"); }
    tubo(g, [hx - 6, hy + 2], [hx - 20, hy + 4], 9, 6, "r"); const nx = hx - 25, ny = hy + 4; for (let i = 0; i < 11; i++) { const a = (i / 11) * 6.283 + nariz * 0.2, l = 9 + (i % 2) * 3 + nariz; tubo(g, [nx, ny], [nx + Math.cos(a) * l * 0.8, ny + Math.sin(a) * l], 2, 1.2, i % 2 ? "U" : "u"); } g.elipse(nx, ny, 4, 4, "u").elipse(nx - 1, ny, 1.4, 1.4, "K");
    if (ojos) for (const x of [-8, 7]) g.elipse(hx + x, hy - 6, 3.6, 3.2, "K").elipse(hx + x - 0.3, hy - 6, 2, 1.8, "9"); else for (const x of [-7, 6]) g.linea(hx + x - 2, hy - 7, hx + x + 3, hy - 6, "K");
    casco(hx + 8, hy - 15); g.linea(hx + 20, hy - 14, hx + 18, hy + 6, "2");
    garra(66 + L, 74 + u, mano[0] + L, mano[1] + (mano[1] < 70 ? u : 0), 1);
    if (tierra) monton(62, 64, 14);
    g.contorno(); return fin(g, 62, 102, mano);
  }
  const resp = (f = {}, x = {}) => [{ ...f }, { ...f, b: 1, ...x }, { ...f, b: 1 }, { ...f, ...x }];
  return {
    RC: { fn: reina, mat: { qrst: "#d48fb4", ABCD: "#7a7288", 1234: "#c9973c", 9: "#ffe3f3", 0: "#4a2f52" }, poses: { quieto: resp({}, { luz: 1 }), espejo: [{ mano: [14, 44], mano2: [104, 44], espejo: 1, luz: 1 }, { b: 1, mano: [14, 45], mano2: [104, 45], espejo: 1 }], carga: [{ L: 5, mano: [30, 20], luz: 1 }], golpe: [{ L: -8, b: 3, mano: [2, 70], mano2: [98, 50], luz: 1 }], invoca: [{ mano: [16, 24], mano2: [100, 22], luz: 1 }], herido: [{ L: 6, cae: 1, mano: [30, 74], mano2: [96, 74], ojos: 0 }] } },
    GR: { fn: cavador, mat: { qrst: "#6f5044", uvwx: "#7a5a40", 1234: "#c08a3c", ABCD: "#cfc6b0", 9: "#ffe08a", U: "#d9778a", u: "#a84f68" }, poses: { quieto: resp({}, { nariz: 1 }), carga: [{ L: 7, b: -3, mano: [66, 4], mano2: [24, -2], boca: 1 }], golpe: [{ L: -8, b: 5, mano: [6, 92], mano2: [-10, 88], boca: 1, nariz: 1 }], hundido: [{ hondo: 1 }, { hondo: 1, tierra: 1 }], sale: [{ L: -4, b: -12, mano: [62, 0], mano2: [16, 0], boca: 1, nariz: 2, tierra: 1 }], herido: [{ L: 6, b: 5, mano: [20, 92], mano2: [58, 93], ojos: 0, boca: 1 }] } }
  };
};
