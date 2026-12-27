/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - El Que Espera Abajo, en pixel art [0.31]. Mira a la izquierda.
 * No tiene forma: es oscuridad que se levanta de la grieta, llena de ojos de tamanos distintos, con una mano demasiado larga.
 * qrst la sombra, abcd lo que tiene detras, mnop las unas y los bordes de la grieta, 9 e Y la luz de los ojos. */
window.MD_ARTE_PUERTA = (Rejilla) => {
  const bez = (P, t) => { const k = 1 - t; return [0, 1].map((i) => k * k * k * P[0][i] + 3 * k * k * t * P[1][i] + 3 * k * t * t * P[2][i] + t * t * t * P[3][i]); };
  /* un ojo: r = radio; ab = 0 cerrado .. 1 abierto; mira = hacia donde va la pupila */
  function ojo(g, x, y, r, ab, luz, mx = -1, my = 1) {
    if (ab < 0.2) { g.linea(x - r, y, x + r, y, "t").linea(x - r * 0.6, y + 1, x + r * 0.6, y + 1, "p"); return; }
    const h = Math.max(1.2, r * 0.72 * ab); g.elipse(x, y, r + 1.6, h + 1.6, "q").elipse(x, y, r, h, luz ? "Y" : "9");
    if (r > 3) { g.elipse(x + mx * r * 0.22, y + my * h * 0.12, r * 0.52, h * 0.82, luz ? "9" : "o").elipse(x + mx * r * 0.22, y + my * h * 0.12, Math.max(0.8, r * 0.2), h * 0.74, "K"); g.set(x + mx * r * 0.22 - r * 0.3, y - h * 0.4, "Y"); }
    else g.linea(x + mx * 0.6, y - h * 0.5, x + mx * 0.6, y + h * 0.5, "K");
  }
  /* mano: de la masa sale un brazo de humo y termina en cuatro dedos largos */
  function mano(g, S, P, abre) {
    const C = [S, [S[0] - 14, S[1] - 26], [P[0] + 26, P[1] - 30], P]; for (let i = 0; i <= 34; i++) { const t = i / 34, [x, y] = bez(C, t), r = 9.5 - t * 4.2; g.elipse(x, y, r, r, "r"); if (i % 3 === 0) g.elipse(x + r * 0.35, y + r * 0.4, r * 0.55, r * 0.5, -1); if (i % 4 === 1) g.elipse(x - r * 0.35, y - r * 0.4, r * 0.4, r * 0.35, 1); }
    const [x, y] = P; g.elipse(x, y, 7.5, 6, "r").elipse(x - 2, y - 2, 4, 2.6, 1);
    for (const [dx, dy, l] of [[-7, -5, 15], [-9, -1, 18], [-8, 4, 17], [-3, 7, 13]]) { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n + (abre ? 0 : 0.5), a = [x + ux * 5, y + uy * 5], b = [x + ux * (5 + l * 0.55), y + uy * (5 + l * 0.5) - (abre ? 2 : 0)], c = [x + ux * (5 + l), y + uy * (5 + l) + (abre ? 1 : 4)]; g.linea(...a, ...b, "r", 3).linea(...b, ...c, "r", 2).linea(a[0], a[1] - 1, b[0], b[1] - 1, "s"); g.linea(...c, c[0] - 3, c[1] + 3, "p", 2); }
  }
  const OJOS = [[96, 36, 11, 0], [70, 52, 6, 1], [118, 58, 7, 2], [88, 64, 4.5, 1], [60, 72, 4, 2], [106, 78, 5, 0], [132, 40, 4, 1], [78, 26, 3.6, 2], [114, 22, 4.4, 0], [128, 78, 3.4, 1], [82, 84, 3.6, 2], [100, 12, 2.6, 1], [140, 62, 2.6, 0], [64, 38, 2.4, 0], [94, 94, 2.8, 1], [122, 94, 2.6, 2]];
  function espera(o = {}) {
    const { b = 0, abre = 0, luz = 0, brazo = 0, duele = 0, f = 0 } = o, g = Object.assign(new Rejilla(184, 150), { dx: 14, dy: 26 }), base = 108, u = b;
    /* lo que tiene detras: jirones que suben */
    for (const [x, y, h, w, k] of [[58, 40, 34, 7, 0], [76, 12, 30, 8, 1], [98, -4, 20, 8, 2], [122, 4, 26, 8, 0], [142, 26, 36, 8, 1], [152, 58, 30, 7, 2]]) { const s = ((f + k) % 3) - 1; g.poli([[x - w, y + h], [x - w * 0.5 + s * 2, y + h * 0.4], [x + s * 4, y - 6 - u], [x + w * 0.6 + s * 2, y + h * 0.4], [x + w, y + h]], "b"); }
    /* la masa: circulos que respiran, sin contorno fijo */
    const M = [[98, 88, 50, 24], [74, 72, 28, 28], [124, 72, 30, 30], [97, 48, 36, 38], [80, 34, 20, 20], [118, 32, 21, 22], [100, 18, 17, 16], [58, 88, 16, 18], [142, 88, 16, 20]];
    M.forEach(([x, y, rx, ry], k) => g.elipse(x, y - u * (k > 2 && k < 7 ? 1 : 0.4), rx + (k + f) % 2, ry + (k + f) % 2, "r")); for (const [x, y, rx, ry] of [[122, 82, 32, 26], [130, 52, 18, 30], [112, 98, 42, 12]]) g.elipse(x, y, rx, ry, -1); for (const [x, y, rx, ry] of [[76, 40, 14, 18], [70, 66, 13, 14], [92, 12, 9, 8]]) g.elipse(x, y - u * 0.6, rx, ry, 1);
    for (let k = 0; k < 26; k++) { const a = (k * 47) % 88 + 54, y = (k * 31) % 84 + 14; if (g.get(a, y) !== ".") g.linea(a, y, a + 4 + (k % 4), y + 1 + (k % 2), k % 3 ? -1 : 1); }
    /* pies de humo que se derraman por la grieta */
    for (let k = 0; k < 13; k++) { const x = 44 + k * 9, h = 5 + ((k * 7 + f * 2) % 6); g.poli([[x - 5, base - 14], [x + 5, base - 14], [x + 2 + ((k + f) % 3), base - 10 + h], [x - 2, base - 8 + h]], k % 2 ? "q" : "r"); }
    /* ojos: parpadean por turnos; al mirar se abren todos */
    OJOS.forEach(([x, y, r, k], i) => { const ab = duele ? (i % 3 ? 0 : 0.45) : abre ? 1 : k === f % 4 && i ? 0 : 0.62 + (i % 3) * 0.12; ojo(g, x, y - u * (y < 60 ? 1 : 0.5), abre ? r * 1.12 : r, ab, luz, abre ? -1.2 : -1 + ((i + f) % 3) * 0.4, 1); });
    if (brazo === 1) mano(g, [66, 66], [50, 8], 1); else if (brazo === 2) mano(g, [62, 78], [18, 88], 1); else mano(g, [60, 80], [28, 97 - u], 0);
    g.contorno(); return Object.assign(g, { dx: 0, dy: 0, ex: 98 + 14, ey: base - 2 + 26, orbe: [96 + 14, 36 + 26 - u] });
  }
  const POSES = {
    quieto: [{ f: 0 }, { f: 1, b: 1 }, { f: 2, b: 2 }, { f: 3, b: 1 }], abre: [{ f: 0, b: 2, abre: 1 }, { f: 1, b: 3, abre: 1 }], mira: [{ f: 0, b: 3, abre: 1, luz: 1 }, { f: 2, b: 3, abre: 1, luz: 1 }],
    carga: [{ f: 1, b: 2, brazo: 1 }], golpe: [{ f: 2, brazo: 2 }], invoca: [{ f: 0, b: 3, brazo: 1, abre: 1 }, { f: 1, b: 3, brazo: 1, abre: 1 }], herido: [{ f: 3, duele: 1 }]
  };
  return { Q: { fn: espera, poses: POSES, mat: { qrst: "#33244f", abcd: "#1f1838", mnop: "#8f7fb8", 9: "#d8c070", o: "#7a4a9a" } } };
};
