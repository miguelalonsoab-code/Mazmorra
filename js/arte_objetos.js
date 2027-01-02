/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - OBJETOS SUELTOS [0.53]
 * El equipo sin el heroe, para el cofre. Armas y cascos son los mismos que se ven puestos;
 * pecheras, botas, anillos y collares se dibujan aqui. La rareza los tine igual que en la figura.
 *   MD_OBJETOS.dibujo("Mago", "arma", 3, { runas: ["IGNEO"], estilo: "clasico" })  ->  canvas recortado */
window.MD_OBJETOS = (function () {
  "use strict";
  const A = window.MD_ARTE, Q = window.MD_ARTE_EQUIPO, ORDEN = ["arma", "casco", "pechera", "botas"], cache = {}, ORO = { 1234: "#d9a036" };
  /* donde apoya la mano de cada arma y hacia donde apunta, para que todas queden centradas al recortar */
  const hoja = (eq) => { const g = new A.Rejilla(92, 92).vestir(eq); return Object.assign(g, { ex: 0, ey: 0 }); };
  const mano = (x, y, a) => (d, l = 0) => [x + d * Math.cos(a) - l * Math.sin(a), y + d * Math.sin(a) + l * Math.cos(a)];
  function arma(g, clase, nv) {
    const l = Math.max(1, nv); g.z(1);
    if (clase === "Nigromante") Q.ARMAS.Nigromante(g, 34, 26, 48, 74, l);
    else if (clase === "Alquimista") Q.ARMAS.Alquimista(g, mano(46, 56, -Math.PI / 2), l);
    else if (clase === "Cazadora") Q.ARMAS.Cazadora(g, mano(40, 50, -Math.PI / 5), l, 0);
    else if (clase === "Picaro") { Q.ARMAS.Picaro(g, mano(34, 58, -Math.PI / 4), l); Q.ARMAS.Picaro(g, mano(56, 58, (-3 * Math.PI) / 4), l); }
    else Q.ARMAS[clase](g, mano(34, 58, -Math.PI / 4), l);
  }
  const PLACAS = ["Guerrero", "Paladin", "Cantor"], TELA = ["Mago", "Nigromante"];
  const gema = (g, x, y, l) => (l > 2 ? g.mapa(x - 2, y - 2, [".$$$.", "$@@@$", "$@D@$", "$$@$$", ".%$%."]) : g.mapa(x - 1, y - 1, ["$@$", "@D@", "%$%"]));
  function pechera(g, clase, l) {
    g.z(3); const pl = PLACAS.includes(clase), te = TELA.includes(clase), m = pl ? "B" : te ? "b" : "v", o = pl ? "A" : te ? "a" : "u", c = pl ? "D" : te ? "d" : "x";
    if (te) { /* tunica: mangas caidas y falda larga */
      g.poli([[30, 28], [40, 24], [52, 24], [62, 28], [70, 50], [62, 54], [58, 42], [62, 70], [30, 70], [34, 42], [30, 54], [22, 50]], m).tono([[50, 24], [62, 28], [70, 50], [62, 54], [58, 42], [62, 70], [50, 70]], -1).tono([[30, 28], [38, 25], [36, 42], [30, 54], [22, 50]], 1);
      for (const [a, b] of [[38, 36], [44, 43], [54, 56]]) g.linea(a, 48, b, 69, -1); g.linea(30, 69, 62, 69, l > 1 ? "$" : o, 1).linea(23, 50, 30, 53, l > 1 ? "$" : o).linea(69, 50, 62, 53, l > 1 ? "$" : o);
      g.poli([[40, 24], [52, 24], [46, 35]], "K").linea(39, 24, 46, 36, c).linea(53, 24, 46, 36, c); g.linea(34, 46, 58, 46, "v", 1).linea(34, 47, 58, 47, "u"); gema(g, 46, 46, l); if (l > 2) g.linea(46, 52, 46, 67, "$").linea(45, 52, 45, 67, "%");
    } else {
      g.poli([[30, 30], [38, 26], [54, 26], [62, 30], [61, 46], [57, 60], [35, 60], [31, 46]], m).tono([[50, 27], [62, 30], [61, 46], [57, 60], [50, 60]], -1).tono([[32, 31], [40, 28], [40, 42], [34, 44]], 1);
      g.poli([[39, 25], [53, 25], [50, 32], [42, 32]], "K").linea(38, 26, 42, 33, c).linea(54, 26, 50, 33, c).linea(42, 33, 50, 33, c);
      for (const s of [-1, 1]) { const h = (x) => 46 + s * x; if (pl || clase === "Berserker") g.elipse(h(18), 32, 7.5, 6, "B").elipse(h(19), 30, 4.4, 3, 1).linea(h(12), 36, h(24), 36, l > 1 ? "$" : "A"); else g.poli([[h(13), 28], [h(21), 32], [h(22), 42], [h(15), 43]], m).tono([[h(18), 32], [h(22), 34], [h(22), 42], [h(18), 43]], -1); }
      if (pl) { g.linea(46, 34, 46, 56, "A").linea(47, 34, 47, 56, "D"); g.linea(33, 47, 45, 50, "A").linea(59, 47, 48, 50, "A").linea(34, 54, 58, 54, "A").linea(34, 55, 58, 55, "C"); }
      else { for (let y = 36; y < 54; y += 5) g.linea(43, y, 49, y + 3, c).linea(49, y, 43, y + 3, o); g.linea(34, 44, 41, 47, -1).linea(58, 44, 51, 47, -1); }
      g.poli([[35, 58], [57, 58], [59, 66], [50, 64], [46, 69], [42, 64], [33, 66]], pl ? "v" : o).tono([[35, 60], [45, 60], [43, 64], [34, 65]], 1); g.linea(34, 58, 58, 58, "w", 1).linea(34, 59, 58, 59, "u"); g.mapa(44, 57, ["$$$$", "$KK$", "$$$$"]);
      if (l > 1) { g.linea(33, 40, 40, 45, "$").linea(59, 40, 52, 45, "$"); gema(g, 46, 41, l); } if (l > 2) for (const s of [-1, 1]) g.poli([[46 + s * 16, 28], [46 + s * 25, 20], [46 + s * 22, 31]], "$").linea(46 + s * 18, 27, 46 + s * 24, 21, "@");
    }
    if (l > 3) for (const s of [-1, 1]) g.linea(46 + s * 5, 24, 46 + s * 9, 15, "@", 2).linea(46 + s * 2, 23, 46 + s * 3, 17, "$");
  }
  function botas(g, clase, l) {
    g.z(4); const pl = PLACAS.includes(clase), m = pl ? "B" : "v", o = pl ? "A" : "u", c = pl ? "D" : "x";
    for (const [x, t] of [[30, -1], [50, 0]]) {
      g.poli([[x, 30], [x + 11, 30], [x + 11, 50], [x + 20, 54], [x + 21, 62], [x, 62]], m).tono([[x, 30], [x + 4, 30], [x + 4, 61], [x, 61]], -1).tono([[x + 7, 32], [x + 10, 32], [x + 10, 50], [x + 7, 50]], 1); if (t) g.tono([[x, 30], [x + 11, 30], [x + 11, 50], [x + 20, 54], [x + 21, 62], [x, 62]], -1);
      g.linea(x, 61, x + 20, 61, "K", 1).linea(x, 62, x + 20, 62, o); g.linea(x - 1, 30, x + 11, 30, l > 1 ? "@" : c, 1).linea(x - 1, 31, x + 11, 31, l > 1 ? "$" : m).linea(x - 1, 32, x + 11, 32, l > 1 ? "%" : o);
      g.linea(x, 47, x + 11, 47, o).linea(x + 13, 55, x + 12, 60, o); if (pl) g.linea(x + 12, 53, x + 19, 56, "D"); else { g.linea(x + 2, 40, x + 10, 40, "w").linea(x + 2, 41, x + 10, 41, "u"); g.mapa(x + 7, 39, ["$$", "$$"]); }
      if (l > 1) g.poli([[x + 15, 54], [x + 20, 56], [x + 21, 60], [x + 15, 60]], "C").linea(x + 15, 54, x + 20, 57, "D"); if (l > 2) { g.poli([[x + 4, 34], [x + 12, 34], [x + 12, 44], [x + 8, 47], [x + 4, 44]], "B").linea(x + 11, 35, x + 11, 43, "D"); gema(g, x + 8, 39, 2); }
      if (l > 3) g.poli([[x, 50], [x - 11, 38], [x - 7, 44], [x - 12, 46], [x - 6, 50], [x - 9, 54], [x, 55]], "$").linea(x - 9, 41, x - 1, 51, "@").linea(x - 8, 47, x - 1, 53, "@");
    }
  }
  function anillo(g, l) { g.z(1); g.elipse(46, 52, 15, 15, "3").elipse(44, 50, 12, 12, 1).elipse(46, 53, 10, 10, "_"); for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === "_") g.set(x, y, "."); g.linea(34, 46, 32, 53, "4", 1).linea(58, 47, 60, 54, "1", 1); g.poli([[40, 38], [52, 38], [55, 33], [37, 33]], "2"); g.poli([[38, 31], [41, 25], [51, 25], [54, 31], [46, 40]], "$").poli([[41, 31], [43, 27], [48, 27], [47, 35]], "@").set(44, 28, "D").set(45, 28, "D").linea(54, 31, 46, 40, "%"); if (l > 2) for (const s of [-1, 1]) g.linea(46 + s * 10, 31, 46 + s * 14, 25, "4", 2); }
  function collar(g, l) { g.z(1); for (let i = 0; i <= 26; i++) { const a = Math.PI * (i / 26), x = 46 + Math.cos(a) * 21, y = 26 + Math.sin(a) * 24; g.set(x, y, i % 2 ? "4" : "2").set(x + 1, y, i % 2 ? "3" : "2").set(x, y + 1, "2"); } g.elipse(46, 58, 9.5, 9.5, "2").elipse(46, 57.4, 8, 8, "3").elipse(46, 58, 5.6, 5.6, "$").elipse(45, 56.6, 3, 3, "@").set(44, 55, "D").set(45, 55, "D").set(44, 56, "D"); g.linea(39, 52, 43, 50, "4"); if (l > 2) for (const [x, y] of [[46, 71], [35, 62], [57, 62]]) g.elipse(x, y, 2.2, 2.2, "$").set(x, y - 1, "@"); }

  function recorta(v) {
    const d = v.getContext("2d").getImageData(0, 0, v.width, v.height).data; let a = v.width, b = 0, t = v.height, s = 0;
    for (let y = 0; y < v.height; y++) for (let x = 0; x < v.width; x++) if (d[(y * v.width + x) * 4 + 3] > 8) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > s) s = y; }
    const c = document.createElement("canvas"); c.width = Math.max(1, b - a + 1); c.height = Math.max(1, s - t + 1); c.getContext("2d").drawImage(v, -a, -t); return c;
  }
  /* pieza: arma, casco, pechera, botas, anillo o collar. nivel: 0 inicial, 1 comun, 2 raro, 3 epico, 4 legendario */
  function dibujo(clase, pieza, nivel = 1, op = {}) {
    const estilo = op.estilo || "clasico", runas = (pieza === "arma" && op.runas) || [], k = [clase, pieza, nivel, estilo, runas.join("+")].join("|"); if (cache[k]) return cache[k];
    const z = ORDEN.indexOf(pieza), eq = [Math.max(1, nivel), nivel, nivel, nivel], fig = A.figura(clase) || []; let g;
    if (pieza === "casco" || (pieza === "arma" && clase === "Cantor")) { /* se toma de la figura: solo las celdas de esa pieza */
      g = fig[0]({ ...fig[1].quieto[0], eq }); for (let i = 0; i < g.p.length; i++) if (g.q[i] !== z + 1 || g.p[i] === "#") g.p[i] = ".";
      if (pieza === "casco") { let y0 = -1; for (let i = 0; i < g.p.length; i++) if (g.p[i] !== ".") { const y = (i / g.w) | 0; if (y0 < 0) y0 = y; if (y > y0 + 38) g.p[i] = "."; } }
    } else { g = hoja(z < 0 ? [nivel, 0, 0, 0] : [nivel, nivel, nivel, nivel]); if (pieza === "arma") arma(g, clase, nivel); else if (pieza === "pechera") pechera(g, clase, nivel); else if (pieza === "botas") botas(g, clase, nivel); else if (pieza === "anillo") anillo(g, nivel); else collar(g, nivel); }
    g.contorno(); return (cache[k] = recorta(A.lienzo(g, estilo, "", 1, z < 0 ? ORO : fig[3] || "", "", 0, runas.length ? runas.map((r) => Q.RUNAS[r]).filter(Boolean) : null)));
  }
  return { dibujo };
})();
