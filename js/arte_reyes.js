/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - los otros dos dueños del trono de huesos [0.44]: el Coloso de la Forja y la Tejedora.
 * Miran a la izquierda, con los pies en y=102, igual que Gorrash. qrst piedra o pelaje, ABCD acero, 1234 laton, 9 y 0 brillo propio. */
window.MD_ARTE_REYES = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: [orbe[0] + dx, orbe[1] + dy] }); };
  /* tubo que se afina: sirve para brazos, patas y caños */
  const tubo = (g, a, b, w0, w1, c) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let i = 0; i <= n; i++) { const t = i / n, r = w0 + (w1 - w0) * t; g.elipse(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, r, r, c); } };
  const remache = (g, x, y) => g.set(x, y, "4").set(x + 1, y, "2").set(x, y + 1, "2");

  /* ---------- El Coloso de la Forja: un horno con piernas que los enanos dejaron encendido ---------- */
  function coloso(o = {}) {
    const { b = 0, L = 0, mano = [14, 78], mano2 = [104, 78], abre = 0, ojos = 1, paso = 0, humo = 0, brasa = 0 } = o;
    const g = Object.assign(new Rejilla(190, 156), { dx: 42, dy: 50 }), u = b, m = (l) => l.map(([x, y]) => [x + L, y + u]);
    /* chimeneas en la espalda */
    for (const [x, y, w] of [[78, -8, 6], [92, 2, 5]]) { g.poli(m([[x - w, y], [x + w, y], [x + w + 1, 42], [x - w - 1, 42]]), "B").tono(m([[x + 1, y], [x + w, y], [x + w + 1, 42], [x + 1, 42]]), -1).poli(m([[x - w - 2, y - 3], [x + w + 2, y - 3], [x + w + 2, y + 3], [x - w - 2, y + 3]]), "2").linea(x - w - 1 + L, y - 3 + u, x + w + 1 + L, y - 3 + u, "4").linea(x - w + 1 + L, y - 4 + u, x + w - 1 + L, y - 4 + u, "9"); g.poli(m([[x - 3, y - 4], [x + 3, y - 4], [x + (humo ? 2 : -1), y - 11 - humo * 2]]), "9").poli(m([[x - 1, y - 4], [x + 2, y - 4], [x + (humo ? 1 : 0), y - 8 - humo]]), "Y"); }
    /* brazo de atras */
    const brazo = (sx, sy, mx, my, frente) => {
      const cx = (sx + mx) / 2 + (frente ? -5 : 7), cy = (sy + my) / 2 + 3, R = frente ? "s" : "r";
      tubo(g, [sx, sy], [cx, cy], 6, 5, "A"); tubo(g, [cx, cy], [mx, my], 5, 5, "A"); g.elipse(cx, cy, 8, 8, "2").elipse(cx - 2, cy - 2, 4, 3, 1).elipse(cx, cy, 2.6, 2.6, "A");
      /* puño: un yunque entero */
      const p = (l) => l.map(([x, y]) => [mx + x, my + y]);
      g.poli(p([[-17, -9], [13, -11], [16, -4], [15, 12], [10, 17], [-13, 17], [-18, 10]]), R).tono(p([[4, -10], [13, -11], [16, -4], [15, 12], [10, 17], [2, 17], [8, 4]]), -1).tono(p([[-16, -8], [6, -10], [4, -5], [-15, -3]]), 1);
      g.poli(p([[-19, 1], [16, -1], [16, 5], [-19, 7]]), "3").tono(p([[4, 0], [16, -1], [16, 5], [4, 6]]), -1).linea(mx - 18, my + 1, mx + 15, my - 1, "4"); remache(g, mx - 14, my + 3); remache(g, mx + 1, my + 2);
      for (const x of [-9, -1, 7]) g.linea(mx + x, my + 8, mx + x, my + 16, "q"); g.linea(mx - 12, my - 6, mx - 7, my - 2, "q").linea(mx - 7, my - 2, mx - 9, my, "q");
    };
    brazo(94 + L, 42 + u, mano2[0] + L * 0.5, mano2[1] + u, 0);
    /* piernas: columnas de los Salones, con su capitel de laton */
    const pierna = (x, w, R) => { g.poli([[x, 74], [x + w, 74], [x + w + 1, 90], [x - 1, 90]], R).tono([[x + w * 0.55, 74], [x + w, 74], [x + w + 1, 90], [x + w * 0.6, 90]], -1); for (let k = 1; k < 4; k++) g.linea(x + k * (w / 4), 78, x + k * (w / 4), 89, "q"); g.poli([[x - 3, 76], [x + w + 2, 75], [x + w + 2, 79], [x - 3, 80]], "2").linea(x - 3, 76, x + w + 1, 75, "4"); g.poli([[x - 4, 89], [x + w + 3, 88], [x + w + 5, 102], [x - 9, 102], [x - 8, 95]], "B").tono([[x + w - 4, 88], [x + w + 3, 88], [x + w + 5, 102], [x + w - 5, 102]], -1).linea(x - 8, 96, x + w + 3, 95, "3").linea(x - 9, 101, x + w + 4, 101, "A").linea(x - 3, 89, x + w + 2, 88, "D"); };
    pierna(70, 19, "r"); pierna(37 - paso, 21, "s");
    /* cuerpo: caldera de acero con aros de laton */
    g.poli([...m([[36, 34], [90, 32]]), [100 + L * 0.6, 54], [93, 78], [36, 80], [27 + L * 0.6, 56]], "B").tono([...m([[76, 33], [90, 32]]), [100 + L * 0.6, 54], [93, 78], [74, 79], [86, 56]], -1).tono([...m([[38, 35], [56, 34]]), [42 + L * 0.6, 58], [44, 78], [37, 78], [29 + L * 0.6, 56]], 1);
    g.linea(33 + L, 42 + u, 95 + L, 40 + u, "2", 3).linea(33 + L, 41 + u, 95 + L, 39 + u, "4").linea(32, 73, 95, 71, "2", 3).linea(32, 72, 95, 70, "4"); for (const x of [38, 52, 66, 80, 90]) { remache(g, x + L, 42 + u - (x - 33) * 0.03); remache(g, x, 73 - (x - 32) * 0.03); }
    /* puerta del horno: cerrada deja ver rendijas; abierta es el blanco */
    const hx = 57 + L * 0.7, hy = 57 + u * 0.6;
    g.elipse(hx, hy, 17, 15, "2").elipse(hx - 1, hy - 1, 16, 14, "3").elipse(hx, hy, 14, 12, "A");
    if (abre) { g.elipse(hx, hy, 13, 11, "0").elipse(hx - 1, hy + 1, 10, 8.6, "9").elipse(hx - 1, hy + 3, 6.6, 5.4, "Y"); g.poli([[hx + 14, hy - 13], [hx + 27, hy - 17], [hx + 27, hy + 11], [hx + 14, hy + 11]], "B").tono([[hx + 20, hy - 15], [hx + 27, hy - 17], [hx + 27, hy + 11], [hx + 20, hy + 11]], -1).linea(hx + 14, hy - 13, hx + 27, hy - 17, "4").linea(hx + 14, hy + 11, hx + 27, hy + 11, "2"); for (const y of [-8, -2, 4]) g.linea(hx + 17, hy + y, hx + 24, hy + y - 1, "9"); }
    else { for (const [y, w] of [[-7, 7], [-3, 10], [1, 11], [5, 10], [9, 6]]) { g.linea(hx - w, hy + y, hx + w - 1, hy + y, "0"); g.linea(hx - w + 2 + brasa, hy + y, hx + w - 4 - brasa, hy + y, brasa ? "Y" : "9"); } g.linea(hx, hy - 11, hx, hy + 11, "B", 2); }
    /* runa de Valdren en la panza */
    g.linea(79, 53 + u * 0.6, 79, 65, "9").linea(79, 54 + u * 0.6, 84, 58 + u * 0.4, "9").linea(84, 58 + u * 0.4, 79, 61, "9");
    /* cabeza: yelmo de general hundido entre los hombros, con barba de placas */
    const c = m([[0, 0]])[0], q = (l) => l.map(([x, y]) => [48 + c[0] + x, 18 + c[1] + y]), X = 48 + c[0], Y = 18 + c[1];
    g.poli(q([[-13, 20], [-15, 3], [-9, -9], [2, -13], [13, -9], [18, 3], [17, 20]]), "C").tono(q([[5, -12], [13, -9], [18, 3], [17, 20], [7, 20], [10, 2]]), -1).tono(q([[-12, 0], [-8, -8], [0, -11], [2, -8], [-5, -4], [-8, 4]]), 1);
    g.poli(q([[-3, -12], [2, -22], [6, -12], [5, 3], [-2, 3]]), "3").tono(q([[2, -20], [6, -12], [5, 3], [2, 3]]), -1).linea(X - 1, Y - 11, X + 2, Y - 20, "4");
    g.poli(q([[-16, 3], [17, 1], [18, 6], [-17, 8]]), "2").linea(X - 16, Y + 3, X + 17, Y + 1, "4"); g.poli(q([[-14, 8], [10, 7], [9, 13], [-13, 13]]), "K");
    if (ojos) for (const x of [-9, 2]) g.poli(q([[x - 2, 8.5], [x + 4, 8.5], [x + 4, 12], [x - 1, 12]]), "9").linea(X + x, Y + 10, X + x + 2, Y + 10, "Y"); else for (const x of [-9, 2]) g.linea(X + x, Y + 11, X + x + 3, Y + 11, "0");
    for (const [x, y, w] of [[-13, 26, 6], [9, 27, 6], [-6, 33, 7], [2, 32, 7]]) g.poli(q([[x, 14], [x + w, 14], [x + w - 0.5, y - 4], [x + w / 2, y], [x + 0.5, y - 4]]), "3").tono(q([[x + w * 0.5, 14], [x + w, 14], [x + w - 0.5, y - 4], [x + w / 2, y]]), -1).linea(X + x + 1, Y + 18, X + x + w - 1, Y + 18, "1").linea(X + x + 1, Y + 23, X + x + w - 1, Y + 23, "1").linea(X + x, Y + 14, X + x, Y + y - 5, "4");
    /* hombros: dos bloques de cantera con pinchos de laton */
    for (const [x, y, w, R] of [[90, 38, 15, "r"], [30, 42, 18, "s"]]) { const p = (l) => l.map(([a, d]) => [x + L + a * w / 16, y + u + d]); g.poli(p([[-16, 6], [-13, -9], [-2, -14], [12, -11], [17, 0], [13, 11], [-6, 14]]), R).tono(p([[5, -12], [12, -11], [17, 0], [13, 11], [2, 12], [8, 0]]), -1).tono(p([[-12, -8], [-2, -13], [6, -11], [-4, -6], [-13, 0]]), 1); g.linea(x + L - 8, y + u - 2, x + L - 2, y + u + 4, "q").linea(x + L - 2, y + u + 4, x + L - 4, y + u + 9, "q"); g.poli(p([[-6, -11], [2, -13], [-3, -24]]), "3").linea(x + L - 4, y + u - 13, x + L - 3, y + u - 22, "4"); }
    brazo(31 + L, 50 + u, mano[0], mano[1] + u, 1);
    g.contorno(); return fin(g, 62, 102, mano);
  }

  /* ---------- La Tejedora: la araña que se quedo con los que nadie bajo a buscar ---------- */
  function tejedora(o = {}) {
    const { b = 0, L = 0, alza = 0, boca = 0, ojos = 1, cola = 0, pata = 0, cae = 0 } = o;
    const g = Object.assign(new Rejilla(206, 156), { dx: 46, dy: 46 }), u = b + cae * 14, bx = 98, by = 33 + u - cola * 4, hx = 38 + L, hy = 58 + u;
    /* pata de tres tramos: cadera, rodilla, tobillo y punta */
    const patas = (P, R, w) => P.forEach(([a, k, t, f]) => { tubo(g, a, k, w, w * 0.8, R); tubo(g, k, t, w * 0.78, w * 0.5, R); tubo(g, t, f, w * 0.5, 0.8, "q"); g.elipse(k[0], k[1], w + 0.8, w + 0.8, R).elipse(k[0] - 0.6, k[1] - 1, w * 0.6, w * 0.5, 1); const n = [(k[0] + t[0]) / 2, (k[1] + t[1]) / 2]; g.linea(n[0] - w, n[1] - 1, n[0] + w, n[1], "3").linea(n[0] - w, n[1], n[0] + w, n[1] + 1, "2"); g.linea(k[0], k[1] - w - 1, k[0] + 1, k[1] - w - 5, R).linea(k[0] - 2, k[1] - w, k[0] - 3, k[1] - w - 3, R); });
    const s = pata, d = cae * 16;
    patas([[[60 + L, 54 + u], [40 + L, 8 + d + s], [14, 40 + d], [8 + s, 96]], [[66 + L, 52 + u], [66 + L, 2 + d - s], [44, 44 + d], [44, 97]], [[72 + L, 52 + u], [106, 0 + d + s], [130, 44 + d], [136, 96]], [[76 + L, 54 + u], [120, 14 + d - s], [146, 54 + d], [150 - s, 97]]], "r", 3.2);
    /* abdomen con la mascara que le dibujaron los siglos */
    g.elipse(bx, by, 34, 29, "s").elipse(bx + 12, by + 10, 24, 19, -1).elipse(bx - 11, by - 13, 16, 9, 1); for (let i = 0; i < 46; i++) { const a = (i * 2.399) % 6.283, r = Math.sqrt((i + 1) / 47), x = bx + Math.cos(a) * 31 * r, y = by + Math.sin(a) * 26 * r; g.linea(x, y, x + 2, y + 3, i % 3 ? "q" : "t"); }
    for (let i = 0; i < 15; i++) { const a = -2.9 + i * 0.21, x = bx + Math.cos(a) * 33, y = by + Math.sin(a) * 28; g.linea(x, y, x + Math.cos(a) * 4, y + Math.sin(a) * 4, "s"); }
    g.poli([[bx - 17, by - 12], [bx - 8, by - 21], [bx + 5, by - 22], [bx + 15, by - 13], [bx + 16, by], [bx + 8, by + 6], [bx + 6, by + 14], [bx - 8, by + 14], [bx - 10, by + 6], [bx - 18, by]], "3").tono([[bx + 5, by - 22], [bx + 15, by - 13], [bx + 16, by], [bx + 8, by + 6], [bx + 6, by + 14], [bx, by + 14], [bx + 4, by - 2]], -1).tono([[bx - 14, by - 13], [bx - 7, by - 19], [bx, by - 19], [bx - 9, by - 11]], 1).elipse(bx - 8.5, by - 3, 5, 5.6, "K").elipse(bx + 7, by - 3, 4.8, 5.4, "K").elipse(bx - 8.5, by - 2, 1.5, 1.5, "0").elipse(bx + 7, by - 2, 1.5, 1.5, "0").poli([[bx - 3, by + 2], [bx + 1, by + 2], [bx - 1, by + 7]], "K"); for (const x of [-6, -3, 0, 3]) g.linea(bx + x, by + 10, bx + x, by + 13, "K");
    /* hilera: de aqui sale la seda */
    g.poli([[bx + 24, by + 14], [bx + 34, by + 12], [bx + 39, by + 20], [bx + 28, by + 23]], "r").linea(bx + 33, by + 14, bx + 38, by + 19, "3"); if (cola) g.linea(bx + 38, by + 20, bx + 47, by + 14, "T").linea(bx + 37, by + 21, bx + 46, by + 24, "T");
    /* cuerpo delantero */
    g.elipse(68 + L * 0.5, 55 + u, 16, 12, "r");
    /* patas de aca: van detras de la cabeza para no tapar los ojos. Las dos primeras se alzan para atacar */
    const A = alza ? [[[50 + L, 62 + u], [26 + L, 14 + u], [0 + L, -14 + u], [-18 + L, 4 + u]], [[60 + L, 62 + u], [52 + L, 6 + u], [30 + L, -24 + u], [8 + L, -20 + u]]] : [[[50 + L, 62 + u], [16 + L, 32 + d + s], [-6, 64 + d], [-16 + s, 101]], [[60 + L, 62 + u], [50 + L, 27 + d - s], [22, 78 + d], [20, 102]]];
    patas([...A, [[72 + L * 0.5, 62 + u], [96, 70 + d * 0.5 + s], [106, 86], [110, 102]], [[78 + L * 0.5, 58 + u], [122, 64 + d * 0.5 - s], [134, 82], [142 - s, 102]]], "s", 3.8);
    g.elipse(hx + 8, hy - 4, 21, 16, "s").elipse(hx + 15, hy + 2, 13, 10, -1).elipse(hx + 1, hy - 11, 11, 5, 1); for (const [x, y] of [[4, -16], [12, -17], [19, -14], [-3, -13]]) g.linea(hx + x, hy + y, hx + x + 3, hy + y - 5, "t"); g.linea(hx + 12, hy - 16, hx + 14, hy + 4, "q").linea(hx + 17, hy - 14, hx + 22, hy, "q");
    /* diadema de laton de una reina enana, robada */
    g.linea(hx - 8, hy - 13, hx + 14, hy - 18, "2", 2).linea(hx - 8, hy - 14, hx + 14, hy - 19, "4"); for (const [x, h] of [[-6, 6], [0, 9], [6, 7], [12, 5]]) g.poli([[hx + x - 2, hy - 14 - (x + 6) * 0.22], [hx + x + 2, hy - 15 - (x + 6) * 0.22], [hx + x, hy - 15 - h - (x + 6) * 0.22]], "3").set(hx + x, hy - 14 - h - (x + 6) * 0.22, "4"); g.elipse(hx, hy - 17, 1.6, 1.6, "9");
    /* ocho ojos */
    const O = [[-9, -5, 3.6], [1, -7, 4], [-4, -11, 2], [6, -12, 2], [10, -6, 2.4], [-13, -9, 1.6], [15, -10, 1.6], [8, -1, 1.6]]; for (const [x, y, r] of O) { g.elipse(hx + x, hy + y, r + 1, r + 1, "K"); if (ojos) { g.elipse(hx + x, hy + y, r, r, "0").elipse(hx + x - 0.4, hy + y, r * 0.7, r * 0.7, "9"); g.set(hx + x - 1, hy + y - 1, "S"); } else g.linea(hx + x - r, hy + y, hx + x + r, hy + y, "q"); }
    /* palpos y colmillos */
    tubo(g, [hx - 4, hy + 6], [hx - 17, hy + 10 - boca * 2], 3, 2, "r"); tubo(g, [hx - 17, hy + 10 - boca * 2], [hx - 20, hy + 20], 2, 1, "r"); g.elipse(hx - 6, hy + 5, 6.4, 5, "r").elipse(hx + 3, hy + 6, 6.4, 5, "r").elipse(hx - 8, hy + 3, 3, 2, 1);
    for (const [x, w] of [[-9, 3], [2, 3]]) { const f = boca ? 1 : 0; g.poli([[hx + x - w, hy + 8], [hx + x + w, hy + 8], [hx + x + 2 - f * 3, hy + 16], [hx + x + 3 - f * 8, hy + 22 + f * 2]], "3").linea(hx + x - w + 1, hy + 9, hx + x + 1 - f * 5, hy + 18, "4").set(hx + x + 2 - f * 8, hy + 22 + f * 2, "9"); if (boca) g.linea(hx + x + 2 - f * 8, hy + 25, hx + x + 2 - f * 8, hy + 28, "9"); }
    g.contorno(); return fin(g, 62, 102, [hx - 8, hy + 20]);
  }
  const resp = (f = {}, x = {}) => [{ ...f }, { ...f, b: 1, ...x }, { ...f, b: 1 }, { ...f, ...x }];
  return {
    CO: { fn: coloso, mat: { qrst: "#75707a", ABCD: "#5f6a78", 1234: "#c08a3c", 9: "#ff8a2e", 0: "#a5321e" }, poses: { quieto: resp({}, { humo: 1, brasa: 1 }), alza: [{ L: 5, mano: [30, 4], mano2: [92, 2], abre: 1, humo: 2 }, { L: 5, b: 1, mano: [30, 5], mano2: [92, 3], abre: 1, humo: 1 }], carga: [{ L: 6, mano: [26, 26], mano2: [104, 74], humo: 1, paso: 2 }], golpe: [{ L: -8, b: 3, mano: [-10, 84], mano2: [100, 66], paso: 7, brasa: 1 }], mazo: [{ L: -10, b: 5, mano: [-12, 85], mano2: [36, 86], paso: 5, humo: 2 }], invoca: [{ L: 2, mano: [8, 58], mano2: [108, 52], humo: 2, brasa: 1 }, { L: 2, b: 1, mano: [8, 59], mano2: [108, 53], humo: 1, brasa: 1 }], herido: [{ L: 6, b: 3, mano: [22, 82], mano2: [106, 82], ojos: 0 }] } },
    TE: { fn: tejedora, mat: { qrst: "#4a3a52", 1234: "#cbb98e", ABCD: "#6d6a78", 9: "#c8f06a", 0: "#4f8a2e" }, poses: { quieto: resp({}, { pata: 1 }), carga: [{ L: 6, alza: 1, boca: 1 }], golpe: [{ L: -12, b: 4, boca: 1, pata: 2 }], invoca: [{ L: 3, cola: 2, boca: 1, pata: 1 }, { L: 3, b: 1, cola: 2, boca: 1, pata: 2 }], herido: [{ L: 6, cae: 1, ojos: 0, boca: 1 }] } }
  };
};
