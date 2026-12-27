/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - Lo que hay en el pasillo, en pixel art [0.20]: Nell, el Altar de Sangre, la Fuente y el cofre.
 * Nell mira a la izquierda, hacia el heroe. Mismas letras de material que arte_heroes.js. */
window.MD_ARTE_PASILLO = (Rejilla) => {
  const fin = (g, ex, ey, orbe) => { const { dx, dy } = g; return Object.assign(g, { dx: 0, dy: 0, ex: ex + dx, ey: ey + dy, orbe: orbe && [orbe[0] + dx, orbe[1] + dy] }); };
  const frasco = (g, x, y, c) => g.poli([[x - 1, y - 5], [x + 2, y - 5], [x + 2, y - 2], [x - 1, y - 2]], "x").poli([[x - 2, y - 2], [x + 3, y - 2], [x + 4, y + 5], [x - 3, y + 5]], c).set(x - 1, y, "D").set(x - 1, y + 1, "D");

  /* ---------- Nell: trenzas de cobre, pecas, las gafas de su madre y una mochila mas grande que ella ---------- */
  function nell(o = {}) {
    const { b = 0, boca = 0, ojo = 1, mano = [17, 43], da = "", stock = 3, triste = 0, farol = 0, salto = 0 } = o;
    const g = Object.assign(new Rejilla(92, 88), { dx: 12, dy: 22 }), u = b - salto, p = -salto, v = u + 5;
    /* vara con el farol, por encima de todo */
    g.linea(55, 34 + u, 50, -8 + u, "v", 1).linea(56, 34 + u, 51, -8 + u, "w").linea(50, -8 + u, 34, -15 + u, "v").linea(34, -15 + u, 17, -13 + u, "v").linea(50, -9 + u, 34, -16 + u, "w").linea(34, -16 + u, 17, -14 + u, "w");
    const fx = 16 + farol, fy = -10 + u; g.linea(17, -13 + u, fx, fy, "B").poli([[fx - 4, fy + 1], [fx + 4, fy + 1], [fx + 5, fy + 3], [fx - 5, fy + 3]], "B").poli([[fx - 4, fy + 4], [fx + 4, fy + 4], [fx + 4, fy + 12], [fx - 4, fy + 12]], "9").poli([[fx - 2, fy + 6], [fx + 2, fy + 6], [fx + 1, fy + 11], [fx - 1, fy + 11]], "Y").linea(fx - 4, fy + 4, fx - 4, fy + 12, "A").linea(fx + 4, fy + 4, fx + 4, fy + 12, "A").poli([[fx - 5, fy + 13], [fx + 5, fy + 13], [fx + 4, fy + 14], [fx - 4, fy + 14]], "B");
    /* mochila: manta enrollada, sarten, bolsillos y lo que le queda por vender */
    ["R", "0", "Q"].slice(0, stock).forEach((c, i) => frasco(g, 43 + i * 7, 8 + u - (i === 1 ? 2 : 0), c));
    g.poli([[36, 15 + u], [58, 12 + u], [65, 20 + u], [67, 44 + u], [61, 54 + u], [38, 54 + u]], "v").tono([[56, 13 + u], [65, 20 + u], [67, 44 + u], [61, 54 + u], [52, 54 + u]], -1).poli([[36, 14 + u], [58, 11 + u], [66, 20 + u], [64, 28 + u], [38, 28 + u]], "w").tono([[56, 12 + u], [66, 20 + u], [64, 28 + u], [54, 28 + u]], -1).linea(38, 28 + u, 64, 28 + u, "u").mapa(49, 26 + u, ["3333", "3KK3", "3333"]);
    g.poli([[43, 36 + u], [61, 35 + u], [61, 49 + u], [44, 50 + u]], "x").tono([[53, 36 + u], [61, 35 + u], [61, 49 + u], [53, 49 + u]], -1).linea(43, 39 + u, 61, 38 + u, "u").set(52, 41 + u, "3");
    g.elipse(50, 56 + u, 14, 4.6, "7").linea(38, 54 + u, 61, 54 + u, "8").linea(39, 59 + u, 61, 59 + u, "5"); for (const x of [43, 57]) g.linea(x, 51 + u, x, 60 + u, "u"); g.elipse(63, 56 + u, 2.6, 4, "6").set(63, 56 + u, "8");
    g.linea(66, 28 + u, 69, 34 + u, "w").elipse(70, 41 + u, 6, 6.6, "B").elipse(69, 40 + u, 4, 4.6, "A").linea(66, 37 + u, 68, 35 + u, "D");
    /* piernas y botas que le quedan grandes */
    g.poli([[31, 48 + u], [38, 48 + u], [39, 57 + p], [32, 57 + p]], "f").poli([[30, 55 + p], [40, 55 + p], [41, 62 + p], [27, 62 + p]], "u").linea(28, 61 + p, 40, 61 + p, "K").linea(31, 56 + p, 39, 56 + p, "w");
    g.poli([[21, 48 + u], [29, 48 + u], [28, 57 + p], [20, 57 + p]], "g").poli([[18, 55 + p], [29, 55 + p], [29, 62 + p], [14, 62 + p]], "v").linea(15, 61 + p, 28, 61 + p, "u").linea(19, 56 + p, 28, 56 + p, "x").linea(16, 59 + p, 20, 58 + p, "w");
    /* vestido y mandil de alquimista de su madre */
    g.poli([[20, 31 + u], [38, 31 + u], [42, 44 + u], [41, 51 + u], [18, 51 + u], [18, 44 + u]], "b").tono([[33, 31 + u], [38, 31 + u], [42, 44 + u], [41, 51 + u], [34, 51 + u]], -1).tono([[20, 32 + u], [24, 32 + u], [22, 50 + u], [18, 50 + u]], 1);
    g.poli([[21, 34 + u], [33, 34 + u], [35, 53 + u], [18, 53 + u]], "o").tono([[29, 34 + u], [33, 34 + u], [35, 53 + u], [29, 53 + u]], -1).linea(21, 41 + u, 34, 41 + u, "m").poli([[21, 44 + u], [27, 44 + u], [27, 49 + u], [21, 49 + u]], "n").linea(21, 44 + u, 27, 44 + u, "p").set(30, 47 + u, "0").set(31, 48 + u, "0").set(24, 51 + u, "Q").linea(23, 43 + u, 23, 45 + u, "3").linea(25, 42 + u, 25, 45 + u, "C");
    g.linea(35, 30 + u, 38, 46 + u, "w", 2);
    /* brazo de alla, sujeta la correa */
    g.linea(37, 34 + u, 41, 40 + u, "b", 4).elipse(39, 41 + u, 2.6, 2.6, "k");
    /* cabeza grande y redonda, pecas, mejillas y una sonrisa a la que le falta un diente */
    g.poli([[37, 22 + v], [43, 26 + v], [44, 33 + v], [41, 39 + v], [38, 35 + v], [37, 28 + v]], "2").linea(40, 25 + v, 42, 33 + v, "3").linea(39, 37 + v, 43, 37 + v, "0").poli([[39, 38 + v], [43, 38 + v], [44, 43 + v], [38, 42 + v]], "2");
    g.elipse(26, 20 + v, 13, 12.4, "k").tono([[33, 9 + v], [39, 14 + v], [39, 24 + v], [34, 31 + v], [28, 32 + v], [35, 21 + v]], -1).elipse(38, 21 + v, 2.6, 3.2, "k").set(38, 22 + v, "i").elipse(18, 18 + v, 4, 6, "l");
    g.elipse(13, 22 + v, 2.4, 2, "l").set(13, 24 + v, "j");
    if (ojo) g.mapa(15, 15 + v, [".DD...DDD.", "DDS..DDSSD", "QSS..DQSSD", "QSS..DQSSD", ".DD...DDD."]).set(16, 16 + v, "T").set(21, 16 + v, "T"); else g.linea(15, 18 + v, 17, 17 + v, "i").linea(20, 17 + v, 24, 18 + v, "i");
    if (triste) g.linea(14, 13 + v, 17, 11 + v, "1").linea(20, 11 + v, 25, 13 + v, "1"); else g.linea(14, 12 + v, 17, 11 + v, "1").linea(20, 11 + v, 25, 12 + v, "1");
    g.elipse(27, 24 + v, 2.8, 1.8, "!"); for (const [x, y] of [[17, 22], [19, 23], [21, 22], [24, 21], [26, 23], [28, 22]]) g.set(x, y + v, "2");
    if (boca) g.poli([[15, 26 + v], [23, 26 + v], [21, 30 + v], [17, 30 + v]], "R").linea(16, 26 + v, 22, 26 + v, "T").set(18, 26 + v, "R"); else if (triste) g.linea(16, 28 + v, 18, 27 + v, "i").linea(18, 27 + v, 21, 28 + v, "i"); else g.linea(15, 26 + v, 17, 28 + v, "i").linea(17, 28 + v, 21, 28 + v, "i").linea(21, 28 + v, 23, 25 + v, "i");
    /* pelo y las gafas de su madre */
    g.poli([[13, 14 + v], [15, 7 + v], [22, 2 + v], [32, 2 + v], [39, 8 + v], [41, 19 + v], [37, 18 + v], [34, 11 + v], [28, 12 + v], [24, 10 + v], [18, 12 + v]], "2").tono([[16, 7 + v], [22, 3 + v], [30, 3 + v], [20, 9 + v]], 1).tono([[33, 3 + v], [39, 8 + v], [41, 19 + v], [37, 18 + v], [34, 10 + v]], -1).linea(24, 4 + v, 21, 10 + v, "1").linea(29, 3 + v, 30, 10 + v, "1").linea(23, 2 + v, 20, -1 + v, "3").linea(27, 2 + v, 28, -1 + v, "3");
    g.poli([[14, 7 + v], [38, 4 + v], [40, 8 + v], [14, 10 + v]], "u"); for (const [x, y] of [[18, 8], [27, 7]]) g.elipse(x, y + v, 4, 3.4, "3").elipse(x, y + v, 2.6, 2, "0").set(x - 1, y - 1 + v, "D");
    /* trenza de aca, cae sobre el hombro */
    for (const [x, y, r] of [[35, 24, 3.4], [36, 28, 3.2], [35, 32, 3], [34, 36, 2.6]]) g.elipse(x, y + v, r, 2.8, "3").linea(x - 2, y + 1 + v, x + 2, y - 1 + v, "1"); g.poli([[32, 38 + v], [37, 38 + v], [37, 43 + v], [31, 43 + v]], "3").linea(32, 38 + v, 37, 38 + v, "0").linea(32, 39 + v, 37, 39 + v, "0");
    /* brazo de aca */
    const [mx, my] = [mano[0], mano[1] + u], cx = (25 + mx) / 2 + 1, cy = (36 + u + my) / 2 + 3; g.linea(24, 34 + u, cx - 1, cy - 2, "c", 5).linea(cx - 1, cy - 2, mx, my - 2, "c", 4).linea(24, 34 + u, cx - 1, cy - 2, "d").elipse(24, 36 + u, 3.6, 3.4, "c").elipse(mx, my, 3, 2.8, "k").set(mx - 1, my - 1, "l"); if (da) frasco(g, mx - 3, my - 5, da);
    g.contorno(); return fin(g, 32, 62, [fx, fy + 8]);
  }

  /* ---------- Altar de Sangre: obsidiana del Culto de la Ceniza y un corazon que late en la pila ---------- */
  function altar(o = {}) {
    const { late = 0, bebe = 0 } = o, g = Object.assign(new Rejilla(92, 80), { dx: 6, dy: 14 });
    /* espinas de atras */
    for (const [x, y, h] of [[16, 34, 26], [27, 30, 34], [50, 30, 36], [62, 34, 27]]) g.poli([[x - 5, 60], [x - 4, y], [x + (x < 40 ? -5 : 5), y - h * 0.62], [x + 4, y], [x + 5, 60]], "b").tono([[x, y], [x + (x < 40 ? -5 : 5), y - h * 0.62], [x + 4, y], [x + 5, 60], [x + 1, 60]], -1).linea(x - 2, y + 2, x - 1, 50, "R");
    /* escalones y bloque */
    g.poli([[4, 58], [74, 58], [77, 65], [1, 65]], "b").tono([[50, 58], [74, 58], [77, 65], [50, 65]], -1).linea(4, 58, 73, 58, "d").poli([[12, 38], [66, 38], [68, 58], [10, 58]], "c").tono([[48, 38], [66, 38], [68, 58], [50, 58]], -1).linea(10, 50, 68, 50, "a");
    g.poli([[7, 31], [71, 31], [68, 39], [10, 39]], "c").tono([[50, 31], [71, 31], [68, 39], [50, 39]], -1).linea(7, 31, 70, 31, "d");
    const r = late || bebe ? "9" : "R"; g.mapa(31, 42, [["..#..#..", ".######.", "##.##.##", "#..##..#", "...##...", "..####..", ".##..##."].map((f) => f.replace(/#/g, r))][0]); for (const x of [17, 21, 55, 59]) g.linea(x, 43, x, 48, r).linea(x, 53, x + 1, 56, r);
    /* pila con sangre y corazon */
    g.elipse(39, 30, 20, 5, "a").elipse(39, 30, 17, 3.6, "R").linea(27, 30, 50, 30, "9"); for (const [x, y] of [[20, 38], [24, 44], [57, 41], [52, 36]]) g.linea(x, 32, x, y, "R", 2);
    const q = late ? 1 : 0; g.elipse(36, 20 - q, 5.4 + q, 5 + q, "R").elipse(43, 20 - q, 5 + q, 5 + q, "R").poli([[30 - q, 21], [48 + q, 21], [40, 32]], "R").elipse(35, 18 - q, 2.4 + q, 2 + q, "9").linea(39, 17, 38, 26, "9").linea(38, 22, 34, 25, "9").linea(39, 21, 44, 25, "9").poli([[37, 16], [40, 9], [43, 10], [42, 16]], "i").poli([[43, 16], [47, 11], [49, 13], [46, 18]], "i").set(34, 17 - q, "Y");
    /* velas y craneos */
    const vela = (x, y, h) => { g.poli([[x - 2, y], [x + 3, y], [x + 3, y - h], [x - 2, y - h]], "o").linea(x + 2, y, x + 2, y - h, "n").set(x, y - h - 1, "K").poli([[x - 1, y - h - 2], [x + 2, y - h - 2], [x + 0.5, y - h - 7 - late]], "Y").set(x, y - h - 3, "9"); }; vela(12, 31, 8); vela(66, 31, 11); vela(8, 58, 9); vela(71, 58, 6);
    const craneo = (x, y) => g.elipse(x, y, 4.4, 4, "o").poli([[x - 2, y + 3], [x + 3, y + 3], [x + 2, y + 6], [x - 1, y + 6]], "n").elipse(x - 1.6, y, 1, 1.2, "K").elipse(x + 2, y, 1, 1.2, "K"); craneo(18, 59); craneo(60, 59);
    g.contorno(); return fin(g, 39, 65, [39, 20]);
  }

  /* ---------- Fuente: una cara enana tallada en la grieta; abcd es el agua y cambia segun lo que traiga ---------- */
  function fuente(o = {}) {
    const { n = 0, seca = 0 } = o, g = Object.assign(new Rejilla(84, 86), { dx: 6, dy: 14 });
    g.poli([[8, 65], [4, 44], [12, 26], [10, 12], [22, 0], [36, -6], [52, -2], [62, 10], [60, 26], [69, 42], [66, 65]], "f").tono([[48, -2], [62, 10], [60, 26], [69, 42], [66, 65], [50, 65], [54, 30]], -1).tono([[12, 26], [11, 13], [22, 1], [36, -5], [24, 8], [18, 28]], 1); for (const [a, b, c, d] of [[14, 32, 20, 40], [20, 40, 16, 50], [58, 30, 54, 38], [54, 38, 60, 48], [30, -4, 28, 4], [46, -1, 50, 8]]) g.linea(a, b, c, d, "e");
    /* musgo y hierbas */
    for (const [x, y] of [[10, 25], [13, 23], [16, 26], [60, 25], [57, 27], [22, 2], [25, 0], [52, 0]]) g.elipse(x, y, 2.6, 1.8, "r").set(x, y - 1, "s"); for (const [x, y] of [[9, 44], [66, 43], [15, 13]]) g.linea(x, y, x - 3, y - 7, "s").linea(x + 1, y, x + 2, y - 8, "r").linea(x + 2, y, x + 6, y - 5, "s");
    /* cara tallada: cejas, ojos con runas, barba en nudos */
    g.poli([[22, 8], [50, 8], [53, 22], [49, 36], [23, 36], [19, 22]], "g").tono([[42, 8], [50, 8], [53, 22], [49, 36], [42, 36]], -1).linea(22, 8, 49, 8, "h").poli([[22, 13], [34, 16], [34, 19], [21, 17]], "h").poli([[38, 16], [50, 13], [51, 17], [38, 19]], "g").elipse(28, 21, 3.4, 2.2, "K").elipse(44, 21, 3.4, 2.2, "K").set(28, 21, "9").set(29, 21, "9").set(43, 21, "9").set(44, 21, "9").poli([[34, 18], [38, 18], [40, 26], [32, 26]], "h").tono([[36, 18], [38, 18], [40, 26], [36, 26]], -1);
    g.poli([[20, 27], [30, 26], [42, 26], [52, 27], [50, 42], [44, 46], [28, 46], [22, 42]], "f").linea(24, 29, 26, 43, "h").linea(48, 29, 46, 43, "e").linea(20, 27, 30, 26, "h").elipse(36, 31, 5, 3.6, "K");
    /* chorro */
    if (!seca) { g.poli([[33, 31], [39, 31], [41, 54], [31, 54]], "c").linea(34, 32, 33, 53, "d").linea(38, 32, 39, 53, "b"); for (let k = 0; k < 5; k++) { const y = 33 + ((k * 5 + n * 2) % 21); g.linea(35 + (k % 3), y, 35 + (k % 3), y + 2, "D"); } }
    /* pila de piedra con borde de runas */
    g.poli([[8, 50], [64, 50], [60, 65], [12, 65]], "g").tono([[46, 50], [64, 50], [60, 65], [46, 65]], -1).elipse(36, 50, 28, 5, "h").elipse(36, 50.4, 25, 3.8, seca ? "e" : "c"); if (!seca) { g.linea(16 + n, 50, 24 + n, 50, "d").linea(44 - n, 52, 54 - n, 52, "d").elipse(36, 51, 6 + n, 1.6, "D").elipse(36, 51, 4 + n, 1, "c"); }
    for (const [x, f] of [[17, ["9.9", "999", ".9."]], [29, [".9.", "999", "9.9"]], [41, ["99.", ".99", "99."]], [52, ["9.9", ".9.", "9.9"]]]) g.mapa(x, 57, f);
    g.contorno(); return fin(g, 36, 65, [36, 48]);
  }

  /* ---------- Cofre enano: mismas medidas que el Mimico, para que no se note ---------- */
  function cofre(o = {}) {
    const { abre = 0 } = o, g = Object.assign(new Rejilla(60, 72), { dx: 2, dy: 18 }), x = 8, y = 32, t = y - 1 - abre;
    if (abre > 4) { g.poli([[x + 1, y - 2], [x + 5, y - 22], [x + 33, y - 22], [x + 37, y - 2]], "u").tono([[x + 8, y - 20], [x + 30, y - 20], [x + 34, y - 4], [x + 4, y - 4]], -1).linea(x + 5, y - 22, x + 33, y - 22, "x"); for (const d of [6, 28]) g.poli([[x + d, y - 22], [x + d + 4, y - 22], [x + d + 4, y - 2], [x + d, y - 2]], "B"); g.elipse(x + 19, y - 1, 17, 4, "9").elipse(x + 19, y - 1, 13, 2.6, "Y"); for (const [a, c] of [[8, -4], [14, -5], [20, -4], [26, -5], [31, -3]]) g.elipse(x + a, y + c, 2.4, 1.8, "3").set(x + a - 1, y + c - 1, "4"); }
    g.poli([[x, y], [x + 38, y], [x + 36, y + 18], [x + 2, y + 18]], "v").tono([[x + 26, y], [x + 38, y], [x + 36, y + 18], [x + 26, y + 18]], -1); for (const d of [6, 12]) g.linea(x + 1, y + d, x + 37, y + d, -1); g.linea(x + 1, y + 1, x + 37, y + 1, 1);
    for (const d of [4, 31]) g.poli([[x + d, y], [x + d + 4, y], [x + d + 4, y + 18], [x + d, y + 18]], "B").linea(x + d, y, x + d, y + 17, "C").set(x + d + 2, y + 4, "D").set(x + d + 2, y + 13, "D");
    if (abre <= 4) { if (abre) g.poli([[x + 1, t], [x + 37, t], [x + 38, y + 1], [x, y + 1]], "K").linea(x + 3, y - 1, x + 35, y - 1, "9"); g.poli([[x, t], [x + 1, t - 7], [x + 6, t - 12], [x + 32, t - 12], [x + 37, t - 7], [x + 38, t]], "w").tono([[x + 24, t - 13], [x + 38, t - 8], [x + 38, t], [x + 27, t]], -1).linea(x + 6, t - 12, x + 30, t - 12, 1).linea(x + 1, t - 5, x + 37, t - 5, -1); for (const d of [4, 31]) g.poli([[x + d, t - 11], [x + d + 4, t - 11], [x + d + 4, t], [x + d, t]], "B").linea(x + d, t - 11, x + d, t - 1, "C").set(x + d + 2, t - 3, "D"); }
    g.mapa(x + 16, y - (abre > 4 ? -1 : 1), ["DDDDDD", "D3333D", "D3KK3D", "C33K3C", ".C33C."]); g.contorno(); return fin(g, 27, 51, [x + 19, y - 4]);
  }

  const NL = { abcd: "#3f8f86", efgh: "#6b5140", 1234: "#c4622d", 5678: "#c9a14a", 9: "#ffb84a", 0: "#58b8e8", Q: "#6fbf5a", "!": "#e08a6a" };
  const quieto = (f = {}) => [{ ...f }, { ...f, b: 1, farol: 1 }, { ...f, b: 1 }, { ...f, farol: -1 }];
  const poses = (stock) => ({ quieto: quieto({ stock }), parpadea: [{ stock, ojo: 0 }], habla: [{ stock, boca: 1, mano: [10, 36] }, { stock, b: 1, mano: [9, 34] }], saluda: [{ stock, boca: 1, mano: [5, 29], salto: 0 }, { stock, boca: 1, mano: [2, 25], salto: 3 }], triste: [{ stock, triste: 1, mano: [20, 45] }, { stock, triste: 1, b: 1, mano: [20, 45] }], ...Object.fromEntries([["daP", "R"], ["daE", "0"], ["daA", "Q"]].map(([k, c]) => [k, [{ stock, boca: 1, mano: [6, 36], da: c }]])) });
  const AGUA = { FTE: "#4f9fd0", FTB: "#e0c25a", FTC: "#5fe0e8", FTP: "#7d8f3a" };
  return {
    ...Object.fromEntries([0, 1, 2, 3].map((k) => ["NELL" + k, { fn: nell, mat: NL, poses: poses(k) }])),
    ALTAR: { fn: altar, mat: { abcd: "#4a3f4c", 9: "#ff4a4a" }, poses: { quieto: [{}, {}, { late: 1 }, {}], bebe: [{ late: 1, bebe: 1 }, { bebe: 1 }] } },
    ...Object.fromEntries(Object.entries(AGUA).map(([k, c]) => [k, { fn: fuente, mat: { abcd: c, efgh: "#6d7378", qrst: "#5f8a4a", 9: c }, poses: { quieto: [{ n: 0 }, { n: 1 }, { n: 2 }, { n: 1 }] } }])),
    COFRE: { fn: cofre, mat: { 1234: "#e2a43b", 9: "#ffd76a" }, poses: { quieto: [{}], entreabre: [{ abre: 3 }], abierto: [{ abre: 9 }] } }
  };
};
