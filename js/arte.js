/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - pixel art dibujado con codigo.
 * Cada figura se arma por piezas sobre una rejilla de letras; cada letra es un tono de un material.
 * Cambiar la paleta cambia el estilo [normal, espectro, golpe, brasas] sin volver a dibujar. */
window.MD_ARTE = (() => {
  /* tonos de oscuro a claro */
  const RAMPAS = ["abcd", "efgh", "ijkl", "mnop", "qrst", "uvwx", "ABCD", "EFGH", "1234", "5678"];
  const RAMPA = {}; RAMPAS.forEach((r) => [...r].forEach((c, i) => { RAMPA[c] = [r, i]; }));

  class Rejilla {
    constructor(w, h) { this.w = w; this.h = h; this.dx = 0; this.dy = 0; this.p = new Array(w * h).fill("."); }
    get(x, y) { x += this.dx; y += this.dy; return x < 0 || y < 0 || x >= this.w || y >= this.h ? "." : this.p[y * this.w + x]; }
    set(x, y, c) { x = Math.round(x) + this.dx; y = Math.round(y) + this.dy; if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.p[y * this.w + x] = c; if (this.q) this.q[y * this.w + x] = this.pz; } return this; }
    /* equipo visible: cada celda recuerda de que pieza es [1 arma, 2 casco, 3 pechera, 4 botas] */
    vestir(eq) { this.eq = eq || [0, 0, 0, 0]; this.q = new Uint8Array(this.w * this.h); this.pz = 0; return this; }
    z(n) { this.pz = n; return this; }
    zona(pts, fn) {
      const ys = pts.map((p) => p[1]), a = Math.floor(Math.min(...ys)), b = Math.ceil(Math.max(...ys));
      for (let y = a; y <= b; y++) {
        const cy = y + 0.5, xs = [];
        pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if ((p[1] <= cy) !== (q[1] <= cy)) xs.push(p[0] + ((cy - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); });
        xs.sort((m, n) => m - n);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 < xs[i + 1]; x++) fn(x, y);
      }
    }
    poli(pts, c) { this.zona(pts, (x, y) => this.set(x, y, c)); return this; }
    /* sube o baja el tono de lo ya pintado, sin salirse de la figura */
    tono(pts, d) { this.zona(pts, (x, y) => this.matiz(x, y, d)); return this; }
    matiz(x, y, d) { const r = RAMPA[this.get(x, y)]; if (!r) return; const a = this.pz; if (this.q) this.pz = this.q[(y + this.dy) * this.w + x + this.dx]; this.set(x, y, r[0][Math.max(0, Math.min(3, r[1] + d))]); this.pz = a; }
    elipse(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
        if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) typeof c === "number" ? this.matiz(x, y, c) : this.set(x, y, c);
      return this;
    }
    linea(x0, y0, x1, y1, c, g = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) for (let k = 0; k < g; k++) {
        const x = x0 + ((x1 - x0) * i) / n + k, y = y0 + ((y1 - y0) * i) / n;
        typeof c === "number" ? this.matiz(Math.round(x), Math.round(y), c) : this.set(x, y, c);
      }
      return this;
    }
    mapa(x, y, filas) { filas.forEach((f, j) => [...f].forEach((c, i) => { if (c !== ".") this.set(x + i, y + j, c === "_" ? "." : c); })); return this; }
    contorno(c = "#") {
      const o = this.p.slice(), { dx, dy } = this; this.dx = this.dy = 0; /* recorre el lienzo entero, sin el margen */
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++)
        if (this.get(x, y) === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !".#z".includes(this.get(x + i, y + j)))) o[y * this.w + x] = c;
      this.p = o; this.dx = dx; this.dy = dy; return this;
    }
  }

  /* ---------- 32 bits: Nigromante. Mira a la derecha. Pies en y=55, eje en x=24 ---------- */
  let NOVIO; /* 0.42: su aspecto, dibujado en arte_heroes.js */
  function nigromante(o = {}) {
    const { b = 0, sway = 0, inclina = 0, mano = [36, 33], punta = [38, 9], pie = [35, 54], llama = 0, paso = 0, ojos = true } = o;
    const g = Object.assign(new Rejilla(96, 88), { dx: 14, dy: 26 }).vestir(o.eq), Q = window.MD_ARTE_EQUIPO, L = inclina, u = b;
    if (o.asp) NOVIO[0](g, L, u, sway);
    /* capa de atras, con el borde comido */
    g.poli([[15 + L, 22 + u], [27 + L, 21 + u], [31, 36], [31, 52], [28, 50], [25, 54], [21, 51], [17, 55], [14, 51], [9 - sway, 54], [6 - sway, 48], [10, 34]], "b");
    g.tono([[15 + L, 22 + u], [18 + L, 22 + u], [13, 38], [10 - sway, 53], [6 - sway, 48], [10, 34]], 1);
    g.linea(16, 34, 13 - sway, 52, -1).linea(20, 38, 18, 53, -1);
    /* sandalias */
    g.z(4); g.poli([[17, 52], [23, 52], [24, 56], [17, 56]], "j").poli([[26 + paso, 52], [31 + paso, 52], [34 + paso, 56], [26 + paso, 56]], "k");
    g.linea(17, 55, 24, 55, "u").linea(26 + paso, 55, 33 + paso, 55, "v").linea(28 + paso, 53, 30 + paso, 54, "v");
    if (g.eq[3]) for (const f of [19, 28 + paso]) { g.poli([[f - 3, 45], [f + 3, 45], [f + 4, 53], [f + 7, 54], [f + 7, 56], [f - 3, 56]], "v").linea(f - 3, 55, f + 6, 55, "u"); g.dy -= 4; Q.bota(g, g.eq[3], f, 6); g.dy += 4; }
    /* tunica de sepulturero */
    g.z(3);
    g.poli([[18 + L, 23 + u], [30 + L, 22 + u], [32 + L * 0.5, 36], [34 + paso, 52], [30 + paso, 53], [27, 52], [22, 54], [15, 53], [17, 36]], "f");
    g.tono([[26 + L, 22 + u], [30 + L, 22 + u], [32 + L * 0.5, 36], [34 + paso, 52], [30 + paso, 53], [28, 38]], 1);
    g.tono([[18 + L, 24 + u], [21 + L, 24 + u], [20, 38], [19, 53], [15, 53], [17, 36]], -1);
    g.linea(24, 38, 23, 52, -1).linea(29, 39, 31 + paso, 51, 1).linea(27, 40, 27, 51, -1);
    g.mapa(28, 46, ["g.", "gg", ".e"]);          /* remiendo */
    /* cinturon de cuerda y saco de almas */
    g.linea(17, 36, 32 + L * 0.5, 35, "v", 1).linea(17, 37, 32 + L * 0.5, 36, "u", 1);
    g.elipse(20, 42, 4.2, 4.6, "v").elipse(19, 41, 2.4, 2.6, 1).linea(18, 38, 22, 38, "x").set(20, 37, "x");
    g.mapa(18, 41, ["z.z", ".z.", "z.."]);
    /* hombros de la capa */
    g.poli([[14 + L, 24 + u], [18 + L, 19 + u], [30 + L, 19 + u], [33 + L, 25 + u], [30 + L, 29 + u], [24 + L, 27 + u], [17 + L, 31 + u], [13 + L, 29 + u]], "c");
    g.tono([[14 + L, 26 + u], [24 + L, 24 + u], [33 + L, 26 + u], [30 + L, 30 + u], [24 + L, 28 + u], [17 + L, 32 + u], [13 + L, 30 + u]], -1);
    g.linea(16 + L, 22 + u, 14 + L, 27 + u, 1);
    /* capucha raida, con la punta caida */
    g.z(2);
    g.poli([[15 + L, 21 + u], [12 + L, 14 + u], [8 + L, 13 + u], [5 + L, 16 + u], [6 + L, 11 + u], [10 + L, 7 + u], [16 + L, 3 + u], [24 + L, 2 + u], [30 + L, 5 + u], [33 + L, 11 + u], [32 + L, 18 + u], [28 + L, 22 + u], [20 + L, 23 + u]], "c");
    g.tono([[10 + L, 7 + u], [16 + L, 3 + u], [24 + L, 2 + u], [29 + L, 5 + u], [22 + L, 5 + u], [15 + L, 8 + u], [10 + L, 11 + u]], 1);
    g.tono([[15 + L, 21 + u], [12 + L, 14 + u], [15 + L, 13 + u], [18 + L, 18 + u], [22 + L, 21 + u], [20 + L, 23 + u]], -1);
    g.linea(13 + L, 11 + u, 18 + L, 14 + u, -1).linea(17 + L, 9 + u, 20 + L, 13 + u, -1);
    /* hueco de la cara: solo se ven el menton y los ojos */
    g.poli([[23 + L, 7 + u], [28 + L, 6 + u], [32 + L, 9 + u], [32 + L, 16 + u], [29 + L, 20 + u], [25 + L, 20 + u], [22 + L, 15 + u]], "K");
    g.poli([[25 + L, 17 + u], [31 + L, 16 + u], [30 + L, 20 + u], [27 + L, 20 + u]], "j").linea(28 + L, 18 + u, 29 + L, 18 + u, "i").linea(28 + L, 19 + u, 30 + L, 19 + u, "k");
    if (ojos) g.mapa(25 + L, 12 + u, ["yy..y", ".y..y"]); else g.linea(25 + L, 13 + u, 30 + L, 13 + u, "i");
    /* marca del simbolo arrancado */
    g.mapa(16 + L, 6 + u, ["a.a", ".a.", "a.a"]);
    if (o.asp) NOVIO[1](g, L, u);
    /* baston de hueso astillado */
    const [mx, my] = mano, [px, py] = punta, [qx, qy] = pie;
    if (g.eq[0]) Q.ARMAS.Nigromante(g.z(1), px, py, qx, qy, g.eq[0]); else {
    g.linea(px, py, qx, qy, "o", 2).linea(px + 1, py, qx + 1, qy, "m", 1);
    const kx = px + (qx - px) * 0.55, ky = py + (qy - py) * 0.55; g.mapa(Math.round(kx) - 1, Math.round(ky), ["pono", ".nn."]);
    g.linea(px, py, px - 4, py - 5, "o", 1).linea(px - 1, py, px - 5, py - 4, "n", 1).linea(px + 1, py, px + 4, py - 4, "p", 1).linea(px + 2, py, px + 5, py - 3, "n", 1);
    g.set(px - 5, py - 6, "p"); g.set(px + 4, py - 5, "p"); }
    g.z(3);
    /* manga y mano */
    const hx = 27 + L, hy = 26 + u;
    g.poli([[hx - 4, hy - 1], [hx + 2, hy - 2], [mx + 1, my - 4], [mx + 1, my + 3], [mx - 3, my + 5], [hx - 3, hy + 6]], "c");
    g.tono([[hx - 4, hy + 2], [mx - 1, my], [mx + 1, my + 3], [mx - 3, my + 5], [hx - 3, hy + 6]], -1);
    g.elipse(mx + 1.5, my + 0.5, 2.6, 2.4, "k").linea(mx, my + 2, mx + 3, my + 2, "i").set(mx + 1, my - 1, "l");
    Q.casco(g, g.eq[1], [18 + L, 7 + u], [21 + L, 3 + u], "cuernos"); Q.pechera(g, g.eq[2], [24 + L, 26 + u], [26 + L * 0.8, 35 + u]);
    g.contorno();
    /* llama del alma, sin contorno */ g.z(0);
    const F = [["..z..", "..z..", ".zyz.", ".zyz.", "..z.."], ["...z.", ".zz..", ".zyz.", "zzyz.", ".zz.."], [".z...", "..z..", ".zyz.", ".zyzz", "..zz."]][llama % 3];
    g.mapa(px - 2, py - 8, F);
    return Object.assign(g, { dx: 0, dy: 0, ex: 38, ey: 82, orbe: [px + 14, py + 21] });
  }

  /* ---------- 32 bits: Goblin. Mira a la izquierda. Pies en y=42, eje en x=24 ---------- */
  function goblin(o = {}) {
    const { b = 0, L = 0, oreja = 0, mano = [9, 30], filo = [1, 25], boca = 0, paso = 0, ojos = 1, chaman = 0, brillo = 0 } = o;
    const g = new Rejilla(52, 54), u = b + 8;
    /* brazo de atras */
    g.linea(30 + L, 28 + u, 34 + L, 34 + u, "q", 3).elipse(36 + L, 36 + u, 2.5, 2.5, "r");
    /* piernas */
    g.poli([[19 - paso, 43], [24 - paso, 43], [22 - paso, 49], [15 - paso, 49], [16 - paso, 47], [18 - paso, 47]], "r").poli([[25, 43], [31, 43], [32, 47], [32, 50], [23, 50], [24, 48], [26, 47]], "q");
    g.linea(15 - paso, 48, 21 - paso, 48, 1).linea(24, 49, 31, 49, 1);
    g.linea(18 - paso, 45, 23 - paso, 45, "v").linea(26, 45, 31, 45, "u");
    /* cuerpo y chaleco */
    g.poli([[18 + L, 25 + u], [31 + L, 25 + u], [33 + L * 0.5, 40], [31, 45], [18, 45], [17 + L * 0.5, 39]], "r");
    g.elipse(20 + L * 0.5, 40, 3, 3.6, 1);
    g.poli([[22 + L, 24 + u], [31 + L, 24 + u], [33 + L * 0.5, 40], [32, 44], [26, 44], [24 + L * 0.5, 38]], "v").tono([[28 + L, 25 + u], [32 + L, 25 + u], [33, 44], [29, 44]], -1);
    g.linea(25, 27 + u, 26, 42, 1).mapa(27, 38, ["x.", ".x", "x."]);
    g.poli([[17, 42], [32, 42], [33, 46], [29, 45], [26, 48], [23, 45], [18, 46]], "u").linea(17, 42, 32, 42, "w").set(21, 42, "D").set(22, 42, "C");
    /* orejas */
    const k = oreja;
    g.poli([[13 + L, 17 + u], [4 + L, 12 + u + k], [-1 + L + 1, 6 + u + k], [8 + L, 9 + u], [15 + L, 10 + u]], "s").poli([[12 + L, 15 + u], [5 + L, 11 + u + k], [3 + L, 8 + u + k], [9 + L, 11 + u]], "i");
    g.poli([[33 + L, 17 + u], [43 + L, 13 + u - k], [49 + L, 6 + u - k], [39 + L, 8 + u], [32 + L, 9 + u]], "r").poli([[35 + L, 15 + u], [42 + L, 12 + u - k], [45 + L, 9 + u - k], [38 + L, 10 + u]], "q");
    g.mapa(41 + L, 7 + u - k, ["_."]).mapa(40 + L, 12 + u - k, ["D", "C"]);
    /* cabeza */
    g.poli([[12 + L, 14 + u], [14 + L, 7 + u], [19 + L, 4 + u], [28 + L, 4 + u], [33 + L, 8 + u], [35 + L, 15 + u], [33 + L, 21 + u], [27 + L, 27 + u], [18 + L, 27 + u], [13 + L, 22 + u]], "s");
    g.tono([[28 + L, 4 + u], [33 + L, 8 + u], [35 + L, 15 + u], [33 + L, 21 + u], [27 + L, 27 + u], [22 + L, 27 + u], [29 + L, 21 + u], [31 + L, 13 + u]], -1);
    g.tono([[16 + L, 7 + u], [20 + L, 5 + u], [26 + L, 5 + u], [22 + L, 8 + u], [17 + L, 10 + u]], 1);
    g.mapa(27 + L, 6 + u, ["r.", ".q", "r."]).mapa(30 + L, 17 + u, ["q", ".", "q"]);
    /* cejas, ojos, nariz y dientes */
    if (ojos) g.mapa(14 + L, 10 + u, ["qq....qqq", "qqqq.qqqq", "YYYq.qYYY", "YSYr.rSYY", "YYY.s.YYY", ".q.....q."]); else g.mapa(14 + L, 10 + u, ["q......q.", ".qq..qq..", "...q.q...", ".qq..qq..", "q......q."]);
    g.poli([[15 + L, 15 + u], [19 + L, 14 + u], [20 + L, 19 + u], [16 + L, 20 + u], [12 + L, 19 + u]], "t").linea(13 + L, 19 + u, 19 + L, 19 + u, "r").set(14 + L, 18 + u, "q"); g.set(18 + L, 18 + u, "q");
    if (boca) g.poli([[14 + L, 21 + u], [27 + L, 20 + u], [26 + L, 25 + u], [18 + L, 26 + u]], "R").mapa(15 + L, 21 + u, ["T.T..T..T", "....T..T."]);
    else g.linea(14 + L, 22 + u, 26 + L, 22 + u, "R").linea(26 + L, 21 + u, 28 + L, 20 + u, "R").mapa(15 + L, 22 + u, ["T..T...T.T", "T......T"]);
    /* cuchillo oxidado y brazo de adelante */
    const mx = mano[0], my = mano[1] + 8, fx = filo[0], fy = filo[1] + 8;
    if (chaman) { /* baston con craneo y brasa verde; tocado de huesos y plumas */
      const ax = mx - (fx - mx) * 0.55, ay = my - (fy - my) * 0.55 + 2;
      g.linea(fx + 1, fy, ax + 1, ay, "v", 2).linea(fx + 1, fy, ax + 1, ay, "w", 1);
      g.mapa(Math.round(fx) - 2, Math.round(fy) - 5, [".opp.", "opppo", "oKoKo", ".ono.", ".nKn."]);
      g.poli([[15 + L, 9 + u], [17 + L, 4 + u], [23 + L, 1 + u], [30 + L, 3 + u], [33 + L, 9 + u], [28 + L, 7 + u], [20 + L, 7 + u]], "v").linea(16 + L, 8 + u, 32 + L, 8 + u, "x");
      g.mapa(22 + L, u - 3, ["o...o", "po.op", ".ppp.", ".oKo."]);
      g.poli([[29 + L, 4 + u], [36 + L, -5 + u], [38 + L, -4 + u], [33 + L, 6 + u]], "R").linea(30 + L, 4 + u, 37 + L, -4 + u, "Y").poli([[31 + L, 6 + u], [40 + L, 0 + u], [41 + L, 2 + u], [33 + L, 8 + u]], "x");
    } else g.linea(mx, my, fx, fy, "B", 3).linea(mx, my, fx, fy, "D", 1).set(fx, fy - 1, "D").set(Math.round((mx + fx) / 2) + 2, Math.round((my + fy) / 2), "w");
    g.linea(19 + L, 28 + u, mx + 1, my, "s", 3).linea(19 + L, 30 + u, mx + 2, my + 2, "r", 3);
    g.elipse(mx + 1.5, my + 0.5, 2.6, 2.6, "s").linea(mx, my + 2, mx + 3, my + 2, "q").set(mx, my - 1, "t"); g.linea(mx - 1, my - 2, mx - 2, my + 2, "u");
    g.contorno();
    if (chaman) g.mapa(Math.round(fx) - 1, Math.round(fy) - 9, [[".G.", "GHG", ".G."], ["G..", ".HG", "GG."]][brillo % 2]);
    return Object.assign(g, { ex: 25, ey: 51 });
  }

  /* ---------- Slime: q aplasta [positivo] o estira [negativo]; chico = el que queda al dividirse ---------- */
  function slime(o = {}) {
    const { q = 0, chico = false, L = 0, ojos = 1, boca = 0 } = o, e = chico ? 0.58 : 1;
    const g = new Rejilla(68, 44), cx = 34 + L, base = 41, an = (18 + q * 1.4) * e, al = (25 - q * 2.2) * e, y = base - al;
    const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * (i / 14); pts.push([cx - Math.cos(a) * an * (i < 3 || i > 11 ? 1.04 : 1), base - 3 * e - Math.pow(Math.sin(a), 0.75) * (al - 3 * e)]); }
    pts.push([cx + an * 1.12, base], [cx - an * 1.12, base]);
    g.poli(pts, "G");
    g.tono([[cx + an * 0.1, base], [cx + an * 0.55, y + al * 0.35], [cx + an * 0.3, y], [cx + an * 1.3, y], [cx + an * 1.3, base]], -1).tono([[cx - an * 1.3, base - 4 * e], [cx + an * 1.3, base - 4 * e], [cx + an * 1.3, base + 1], [cx - an * 1.3, base + 1]], -1);
    g.elipse(cx - an * 0.42, y + al * 0.26, 5 * e, 3 * e, 1);
    if (!chico) g.mapa(Math.round(cx + 2), base - 12, ["F.FF", ".FF.", "FF.F"]).linea(cx - 12, base - 6, cx - 5, base - 8, "o").set(cx - 13, base - 6, "p").set(cx - 4, base - 8, "p").set(cx + 9, base - 7, "F").mapa(cx + 9, base - 19, [".H.", "HGH", ".H."]).mapa(cx - 13, base - 13, ["HH", "HH"]).set(cx + 5, base - 23, "H").linea(cx + an * 0.72, y + al * 0.5, cx + an * 0.9, base - 6, 1);
    const ox = Math.round(cx - an * 0.36), oy = Math.round(y + al * 0.42), sep = Math.round(11 * e) + 1;
    if (ojos) for (const d of [0, sep]) g.mapa(ox + d - 1, oy, chico ? ["TTT", "SST", "SST"] : [".TTT.", "TTTTT", "TSSTT", "TSSTT", ".TTT."]); else for (const d of [0, sep]) g.linea(ox + d - 1, oy + 1, ox + d + 1, oy + 1, "S");
    if (boca) g.elipse(ox + sep / 2, oy + 8 * e, 5 * e, 3.4 * e, "S").linea(ox + sep / 2 - 3 * e, oy + 6 * e, ox + sep / 2 + 3 * e, oy + 6 * e, "E"); else g.linea(ox + 1, oy + 6 * e, ox + sep - 1, oy + 6 * e, "S");
    g.contorno();
    return Object.assign(g, { ex: 34, ey: 42 });
  }

  /* ---------- Esqueleto comun. Mira a la izquierda ---------- */
  function esqueleto(o = {}) {
    const { b = 0, L = 0, mano = [10, 32], filo = [2, 14], boca = 0, paso = 0, ojos = 1, arquero = 0, tensa = 0 } = o;
    const g = new Rejilla(60, 58), u = b; g.dx = 10; g.dy = 2;
    if (arquero) { g.poli([[29 + L, 18 + u], [35 + L, 17 + u], [37 + L, 36 + u], [31 + L, 37 + u]], "v").linea(29 + L, 18 + u, 34 + L, 17 + u, "x"); for (const d of [0, 2, 4]) g.linea(30 + L + d, 11 + u + (d % 4), 31 + L + d, 17 + u, "n").mapa(29 + L + d, 10 + u + (d % 4), ["C", "C"]); }
    g.linea(27, 38, 30, 45, "m", 2).linea(30, 45, 29, 52, "n", 2).linea(27, 52, 32, 52, "m", 1);
    g.linea(21, 38, 18 - paso, 45, "n", 2).linea(18 - paso, 45, 18 - paso, 52, "o", 2).linea(14 - paso, 52, 20 - paso, 52, "o", 1);
    g.linea(29 + L, 23 + u, 34 + L, 30 + u, "m", 2).linea(34 + L, 30 + u, 32 + L, 36 + u, "m", 2);
    g.linea(24 + L, 20 + u, 24, 37, "n", 2);
    if (!arquero) { const ex = 36 + L, ey = 33 + u; g.elipse(ex, ey, 7.6, 8.8, "B").elipse(ex, ey, 6, 7.2, "v").elipse(ex - 1.5, ey - 1.5, 3.6, 4.4, 1).linea(ex, ey - 6, ex, ey + 5, "u").mapa(ex - 2, ey - 3, ["C.C.C", "CCCCC", ".CCC."]).set(ex - 4, ey + 4, "u").set(ex + 3, ey - 5, "."); } /* escudo gastado con la corona de Valdren */
    for (let i = 0; i < 4; i++) g.linea(18 + L + (i > 2), 23 + u + i * 3, 30 + L - i, 23 + u + i * 3, i % 2 ? "n" : "o").set(17 + L + (i > 2), 24 + u + i * 3, "n").set(31 + L - i, 24 + u + i * 3, "m");
    g.poli([[19, 36], [30, 36], [29, 40], [25, 38], [20, 40]], "n").linea(19, 36, 29, 36, "o");
    g.poli([[15 + L, 4 + u], [21 + L, 1 + u], [29 + L, 2 + u], [33 + L, 7 + u], [32 + L, 13 + u], [28 + L, 15 + u], [27 + L, 18 + u], [17 + L, 18 + u], [16 + L, 14 + u], [13 + L, 11 + u]], "o");
    g.tono([[26 + L, 1 + u], [33 + L, 6 + u], [32 + L, 13 + u], [28 + L, 15 + u], [27 + L, 18 + u], [24 + L, 18 + u], [28 + L, 10 + u]], -1).tono([[16 + L, 5 + u], [21 + L, 2 + u], [25 + L, 2 + u], [19 + L, 6 + u]], 1);
    g.mapa(15 + L, 8 + u, [".KKK..KKK", ".KKK..KKK", ".KKK..KK.", "....K....", "...KK...."]); if (ojos) g.set(17 + L, 9 + u, "Y").set(22 + L, 9 + u, "Y");
    if (boca) g.poli([[17 + L, 15 + u], [26 + L, 15 + u], [26 + L, 21 + u], [18 + L, 21 + u]], "K").mapa(17 + L, 20 + u, ["ooooooooo", "p.p.p.p.."]); g.mapa(17 + L, 14 + u, ["p.p.p.p.p", "KpKpKpKpK"]);
    const [mx, my] = mano, [fx, fy] = filo;
    if (arquero) { /* capucha comida por las polillas y arco largo */
      g.poli([[14 + L, 6 + u], [20 + L, -1 + u], [29 + L, 0 + u], [35 + L, 6 + u], [36 + L, 16 + u], [39 + L, 24 + u], [31 + L, 22 + u], [28 + L, 16 + u], [28 + L, 8 + u], [22 + L, 5 + u]], "b").tono([[16 + L, 4 + u], [21 + L, 0 + u], [28 + L, 1 + u], [23 + L, 4 + u]], 1).tono([[31 + L, 8 + u], [35 + L, 8 + u], [36 + L, 18 + u], [32 + L, 20 + u]], -1).set(33 + L, 12 + u, ".").set(37 + L, 22 + u, ".");
      const cx0 = mx - 1; for (let i = -15; i <= 15; i++) { const x = cx0 - 4 * Math.cos((i / 15) * 1.45); g.set(x, my + i, "w").set(x + 1, my + i, "v"); } const cu = tensa === 1 ? mx + 13 : mx; g.linea(cx0, my - 15, cu, my, "p").linea(cx0, my + 15, cu, my, "p");
      if (tensa !== -1) { g.linea(cu, my, mx - 9, my, "o").mapa(mx - 11, my - 1, [".D", "DC", ".D"]).mapa(cu - 1, my - 1, ["R.R", "...", "R.R"]); }
      g.linea(29 + L, 24 + u, cu, my, "n", 2).elipse(cu + 1, my, 2, 2, "o");
    } else g.linea(mx, my, fx, fy, "B", 3).linea(mx, my, fx, fy, "C", 1).linea(mx - 2, my - 3, mx + 4, my - 1, "w", 2).set((mx + fx) / 2, (my + fy) / 2, "x");
    g.linea(18 + L, 23 + u, (18 + L + mx) / 2 + 1, Math.max(23 + u, my) + 1, "o", 2).linea((18 + L + mx) / 2 + 1, Math.max(23 + u, my) + 1, mx, my, "n", 2).elipse(mx + 1, my, 2, 2, "p");
    g.contorno();
    return Object.assign(g, { dx: 0, dy: 0, ex: 34, ey: 55 });
  }

  /* ---------- Nigromante del Culto de la Ceniza: mascara de hueso, ropajes negros con hilo de plata y un incensario de brasas. Mira a la izquierda ---------- */
  function cultista(o = {}) {
    const { b = 0, L = 0, mano = [16, 32], alto = 30, sway = 0, brasa = 0, ojos = 1, vuelo = 0, sumo = 0 } = o, g = new Rejilla(72, sumo ? 86 : 74), u = b; g.dx = 8; g.dy = sumo ? 22 : 10;
    /* cola del manto, en jirones, sin tocar el suelo */
    g.poli([[26 + L, 24 + u], [40 + L, 25 + u], [45, 40], [50 + vuelo, 54], [46 + vuelo, 58], [42, 55], [39, 60], [34, 56], [30, 60], [26, 56], [21, 59], [18, 54], [22, 40]], "b").tono([[36 + L, 25 + u], [40 + L, 25 + u], [45, 40], [50 + vuelo, 54], [46 + vuelo, 58], [41, 54], [38, 40]], -1).tono([[26 + L, 24 + u], [29 + L, 24 + u], [26, 40], [22, 58], [18, 54], [22, 40]], 1);
    g.linea(31, 36, 29, 56, -1).linea(36, 36, 38, 57, -1).linea(33, 40, 34, 54, 1);
    /* estola con el simbolo de la ceniza bordado en plata */
    g.poli([[27 + L, 26 + u], [34 + L, 26 + u], [34, 50], [31, 53], [28, 50]], "f").linea(27 + L, 26 + u, 28, 50, "D").linea(34 + L, 26 + u, 34, 50, "C"); g.mapa(28, 34, [".9.9.", "9.9.9", ".999.", "..9..", ".9.9."]).mapa(29, 44, ["C.C", ".D.", "C.C"]);
    /* brazo de alla, alzado */
    const [mx, my] = [mano[0], mano[1] + u];
    g.poli([[36 + L, 28 + u], [42 + L, 27 + u], [48 + L, 36 + u], [46 + L, 42 + u], [41 + L, 40 + u]], "c").elipse(47 + L, 38 + u, 2.2, 2.2, "n").linea(47 + L, 39 + u, 50 + L, 41 + u, "o").linea(47 + L, 40 + u, 49 + L, 43 + u, "o");
    /* capucha y mascara de hueso con cuernos cortos */
    g.poli([[20 + L, 14 + u], [22 + L, 5 + u], [30 + L, 0 + u], [38 + L, 3 + u], [42 + L, 11 + u], [43 + L, 22 + u], [39 + L, 29 + u], [28 + L, 30 + u], [22 + L, 26 + u]], "b").tono([[23 + L, 5 + u], [30 + L, 1 + u], [36 + L, 3 + u], [30 + L, 5 + u], [25 + L, 8 + u]], 1).tono([[37 + L, 6 + u], [42 + L, 11 + u], [43 + L, 22 + u], [39 + L, 29 + u], [35 + L, 28 + u]], -1).linea(22 + L, 6 + u, 21 + L, 16 + u, "D").linea(24 + L, 4 + u, 30 + L, 1 + u, "C");
    g.poli([[20 + L, 10 + u], [24 + L, 6 + u], [31 + L, 7 + u], [34 + L, 13 + u], [32 + L, 20 + u], [27 + L, 27 + u], [22 + L, 26 + u], [18 + L, 19 + u]], "o").tono([[28 + L, 7 + u], [31 + L, 7 + u], [34 + L, 13 + u], [32 + L, 20 + u], [27 + L, 27 + u], [25 + L, 26 + u], [29 + L, 18 + u]], -1).tono([[20 + L, 10 + u], [24 + L, 7 + u], [27 + L, 7 + u], [22 + L, 12 + u]], 1);
    g.mapa(19 + L, 13 + u, ["KKK..KKKK", "KKK..KKKK", ".KK...KK."]); if (ojos) g.mapa(20 + L, 14 + u, ["9....9"]); g.linea(22 + L, 18 + u, 22 + L, 20 + u, "m"); for (const d of [21, 23, 25, 27]) g.linea(d + L, 22 + u, d + L, 25 + u, "l".replace("l", "m")); g.linea(20 + L, 23 + u, 28 + L, 23 + u, "n").linea(30 + L, 9 + u, 28 + L, 13 + u, "m");
    g.poli([[21 + L, 9 + u], [16 + L, 5 + u], [15 + L, -1 + u], [19 + L, 3 + u], [24 + L, 7 + u]], "n").linea(16 + L, 4 + u, 16 + L, 0 + u, "p").poli([[30 + L, 6 + u], [34 + L, 1 + u], [34 + L, -5 + u], [37 + L, 0 + u], [34 + L, 7 + u]], "n").linea(35 + L, 0 + u, 35 + L, -4 + u, "o");
    if (sumo) { /* mitra de la Ceniza y gorguera de oro: es quien manda a los caballeros */
      g.poli([[23 + L, 8 + u], [20 + L, -5 + u], [28 + L, -17 + u], [37 + L, -7 + u], [38 + L, 6 + u], [31 + L, 4 + u]], "f").tono([[28 + L, -17 + u], [37 + L, -7 + u], [38 + L, 6 + u], [31 + L, 4 + u]], -1).linea(20 + L, -5 + u, 28 + L, -16 + u, "3").linea(28 + L, -16 + u, 37 + L, -7 + u, "2").linea(22 + L, 6 + u, 31 + L, 3 + u, "3", 2).linea(31 + L, 3 + u, 38 + L, 5 + u, "2").linea(28 + L, -14 + u, 28 + L, 2 + u, "3"); g.mapa(23 + L, -7 + u, ["..9..", ".999.", "99Y99", ".9Y9."]);
      g.poli([[24 + L, 27 + u], [40 + L, 28 + u], [43 + L, 34 + u], [33 + L, 37 + u], [23 + L, 33 + u]], "3").tono([[34 + L, 28 + u], [40 + L, 28 + u], [43 + L, 34 + u], [33 + L, 37 + u]], -1).mapa(27 + L, 30 + u, ["R.9.R", ".999."]);
    }
    /* incensario colgado del baculo */
    const top = my - alto; g.linea(mx, top, mx, my + 22, "a", 2).linea(mx, top, mx, my + 22, "c").linea(mx - 6, top, mx + 1, top, "C", 1).linea(mx - 6, top + 1, mx, top + 1, "B"); const qx = mx - 6 + sway; g.linea(mx - 6, top + 1, qx, top + 7, "C"); g.poli([[qx - 3, top + 8], [qx + 3, top + 8], [qx + 4, top + 12], [qx + 2, top + 16], [qx - 2, top + 16], [qx - 4, top + 12]], "B").linea(qx - 3, top + 8, qx + 2, top + 8, "D").mapa(qx - 2, top + 10, ["9.9.9", ".999."]).linea(qx - 3, top + 15, qx + 2, top + 15, "A");
    g.poli([[27 + L, 27 + u], [32 + L, 31 + u], [mx + 6, my + 5], [mx + 1, my + 4], [mx + 2, my - 3]], "c").tono([[30 + L, 31 + u], [mx + 6, my + 5], [mx + 1, my + 4], [mx + 3, my + 1]], -1).linea(mx + 2, my - 3, mx + 1, my + 4, "D").elipse(mx + 0.5, my, 2.2, 2.4, "o").set(mx - 1, my - 1, "p");
    g.contorno(); g.mapa(qx - 1, top + 2, [["..9", ".9.", "9.."], ["9..", ".9.", "..9"], [".9.", "..9", ".9."]][brasa % 3]);
    return Object.assign(g, { dx: 0, dy: 0, ex: 40, ey: sumo ? 81 : 69 });
  }

  /* ---------- Mimico: un cofre con hambre ---------- */
  function mimico(o = {}) {
    const { abre = 3, L = 0, lengua = 0, ojos = 1 } = o, g = new Rejilla(56, 54), x = 8 + L, y = 32, t = y - abre - 4;
    g.poli([[x, y], [x + 38, y], [x + 36, y + 18], [x + 2, y + 18]], "v").tono([[x + 26, y], [x + 38, y], [x + 36, y + 18], [x + 26, y + 18]], -1);
    for (const d of [6, 12]) g.linea(x + 1, y + d, x + 37, y + d, -1); g.linea(x + 1, y + 1, x + 37, y + 1, 1);
    for (const d of [4, 31]) g.poli([[x + d, y], [x + d + 4, y], [x + d + 4, y + 18], [x + d, y + 18]], "B").linea(x + d, y, x + d, y + 17, "C").set(x + d + 2, y + 4, "D").set(x + d + 2, y + 13, "D");
    g.poli([[x + 1, t], [x + 37, t], [x + 38, y + 1], [x, y + 1]], "K");
    if (ojos) for (const d of [11, 23]) g.mapa(x + d, y - Math.min(abre, 7) - 1, ["YYYY", "YSYY", ".YY."]);
    g.poli([[x, t], [x + 1, t - 7], [x + 6, t - 12], [x + 32, t - 12], [x + 37, t - 7], [x + 38, t]], "w").tono([[x + 24, t - 13], [x + 38, t - 8], [x + 38, t], [x + 27, t]], -1).linea(x + 6, t - 12, x + 30, t - 12, 1).linea(x + 1, t - 5, x + 37, t - 5, -1);
    for (const d of [4, 31]) g.poli([[x + d, t - 11], [x + d + 4, t - 11], [x + d + 4, t], [x + d, t]], "B").linea(x + d, t - 11, x + d, t - 1, "C").set(x + d + 2, t - 3, "D");
    for (let i = 0; i < 9; i++) { g.mapa(x + 1 + i * 4, t, ["TTT", "TTo", ".T."]); g.mapa(x + 1 + i * 4, y - 3, [".T.", "TTo", "TTT"]); }
    if (lengua) g.poli([[x + 15, y - 1], [x + 23, y - 1], [x + 20 - lengua, y + 9], [x + 10 - lengua, y + 13], [x + 6 - lengua, y + 10], [x + 13 - lengua, y + 7]], "R").linea(x + 18, y, x + 11 - lengua, y + 10, "i");
    else g.mapa(x + 17, y + 1, ["DDDD", "DKKD", "CKKC", ".CC."]);
    g.contorno();
    return Object.assign(g, { ex: 27, ey: 51 });
  }

  /* ---------- Tobias el Tuerto, de frente y detras de su mostrador ---------- */
  function tobias(o = {}) {
    const { b = 0, ojo = 1 } = o, g = new Rejilla(64, 62), u = b;
    g.poli([[10, 62], [12, 44 + u], [20, 37 + u], [44, 37 + u], [52, 44 + u], [54, 62]], "f").tono([[42, 37 + u], [52, 44 + u], [54, 62], [44, 62]], -1).tono([[12, 45 + u], [20, 38 + u], [23, 38 + u], [16, 48 + u], [15, 62], [11, 62]], 1);
    g.poli([[22, 42 + u], [42, 42 + u], [44, 62], [20, 62]], "v").linea(22, 42 + u, 20, 62, 1).linea(31, 46 + u, 31, 62, -1).linea(22, 42 + u, 18, 37 + u, "w", 2).linea(41, 42 + u, 45, 37 + u, "u", 2);
    g.poli([[20, 12 + u], [44, 12 + u], [46, 22 + u], [43, 34 + u], [32, 40 + u], [21, 34 + u], [18, 22 + u]], "k").tono([[38, 12 + u], [44, 12 + u], [46, 22 + u], [43, 34 + u], [36, 38 + u], [40, 26 + u]], -1);
    g.elipse(17.5, 24 + u, 3, 4, "k").elipse(46.5, 24 + u, 3, 4, "j").set(17, 27 + u, "x").set(17, 28 + u, "x");
    g.poli([[17, 24 + u], [22, 27 + u], [27, 26 + u], [32, 27 + u], [37, 26 + u], [42, 27 + u], [47, 24 + u], [46, 36 + u], [40, 46 + u], [32, 50 + u], [24, 46 + u], [18, 36 + u]], "c").tono([[38, 28 + u], [47, 25 + u], [46, 36 + u], [40, 46 + u], [32, 50 + u], [36, 40 + u]], -1);
    g.tono([[19, 30 + u], [25, 29 + u], [26, 42 + u], [21, 38 + u]], 1).linea(28, 36 + u, 29, 46 + u, -1).linea(33, 38 + u, 32, 48 + u, -1).linea(24, 33 + u, 26, 42 + u, "d").linea(37, 34 + u, 35, 43 + u, "c");
    g.poli([[22, 28 + u], [31, 26 + u], [32, 28 + u], [33, 26 + u], [42, 28 + u], [38, 32 + u], [32, 30 + u], [26, 32 + u]], "d").tono([[33, 26 + u], [42, 28 + u], [38, 32 + u], [32, 30 + u]], -1).linea(29, 32 + u, 35, 32 + u, "i");
    g.poli([[29, 20 + u], [34, 20 + u], [36, 26 + u], [32, 28 + u], [28, 26 + u]], "k").linea(29, 21 + u, 28, 25 + u, "l").linea(35, 23 + u, 35, 26 + u, "i").elipse(30, 25 + u, 1.5, 1.2, "l");
    if (ojo) g.mapa(22, 18 + u, ["DDDDD", "DDSSD", ".DSS."]); else g.linea(22, 20 + u, 26, 20 + u, "i"); g.linea(21, 16 + u, 27, 15 + u, "c", 1).linea(21, 15 + u, 26, 14 + u, "d", 1);
    g.poli([[36, 16 + u], [43, 16 + u], [43, 21 + u], [40, 23 + u], [36, 21 + u]], "K").linea(43, 17 + u, 46, 13 + u, "K").linea(36, 16 + u, 20, 10 + u, "K").linea(37, 17 + u, 41, 17 + u, "a");
    g.poli([[17, 13 + u], [18, 6 + u], [25, 2 + u], [39, 2 + u], [46, 6 + u], [47, 13 + u], [42, 11 + u], [22, 11 + u]], "v").tono([[36, 2 + u], [46, 6 + u], [47, 13 + u], [38, 11 + u]], -1).linea(18, 11 + u, 46, 11 + u, "w", 1).linea(20, 6 + u, 27, 3 + u, 1);
    g.mapa(29, 4 + u, [".xxxx.", "xYTTYx", "xYTTYx", ".xxxx."]);
    g.contorno();
    return Object.assign(g, { ex: 32, ey: 62 });
  }

  const PAL = {
    clasico: { a: "#2f3340", b: "#454b5b", c: "#666d7d", d: "#8f97a5", e: "#33221f", f: "#543a30", g: "#775540", h: "#9a7453", i: "#5b3a35", j: "#9a6a52", k: "#c9956f", l: "#ecc398", m: "#8a7a62", n: "#b3a284", o: "#dacba8", p: "#f6ecd0", q: "#274a2b", r: "#3f7236", s: "#6a9f3e", t: "#a3c95a", u: "#3a2420", v: "#60402c", w: "#8a6038", x: "#b98a4c", A: "#3a3f49", B: "#6b7078", C: "#a3a6a4", D: "#dfe2da", K: "#12101a", y: "#f2f4ff", z: "#9fb0ff", E: "#1f4a2e", F: "#37793a", G: "#62b04a", H: "#b4ea7e", Y: "#ffd84a", S: "#2a1418", R: "#7a1c2c", T: "#f6ecd0", "#": "#14121c" }
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mez = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

  /* convierte una rejilla en lienzo con la paleta y el tratamiento pedidos */
  /* color de cada rareza: comun acero, raro azul, epico morado, legendario oro. [medio, brillo] */
  const RAREZA = [null, ["#8e9aa8", "#dfe8ee"], ["#3f7fd8", "#9fd4ff"], ["#8f4fd0", "#e2b0ff"], ["#e08a24", "#ffe48a"]].map((x) => x && x.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))));
  const TELA = "abcdefghuvwxABCD5678mnop", FUERZA = [0, 0.22, 0.56, 0.58, 0.62];
  function lienzo(g, pal, modo = "", luz = 1, capa = "", aura = "", n = 0, runas = null) {
    const cv = document.createElement("canvas"); cv.width = g.w; cv.height = g.h;
    const x = cv.getContext("2d"), im = x.createImageData(g.w, g.h), P = { ...PAL[PAL[pal] ? pal : "clasico"] };
    if (capa && typeof capa === "object") { const rgb = (v) => "#" + v.map((n) => n.toString(16).padStart(2, "0")).join(""); /* materiales propios de cada heroe */
      for (const [r, c] of Object.entries(capa)) { if (r.length === 1) { P[r] = c; continue; } const m = hex(c); [mez(m, [16, 14, 26], 0.6), mez(m, [16, 14, 26], 0.3), m, mez(m, [255, 240, 214], 0.36)].forEach((v, i) => { P[r[i]] = rgb(v); }); } }
    else if (capa) { const m = hex(capa), rgb = (v) => "#" + v.map((n) => n.toString(16).padStart(2, "0")).join(""); P.a = rgb(mez(m, [16, 14, 26], 0.62)); P.b = rgb(mez(m, [16, 14, 26], 0.36)); P.c = capa; P.d = rgb(mez(m, [255, 240, 214], 0.35)); }
    const brilla = "yzY90@";
    /* runa del arma: se enciende el contorno del filo [no el mango] y deja un halo alrededor */
    const R = runas && runas.length && g.q && g.eq[0] && modo !== "golpe" && modo !== "espectro" ? runas.map((r) => [hex(r[0]), hex(r[1])]) : null, filo = [], borde = new Set(), V4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const esFilo = (i, j) => i >= 0 && j >= 0 && i < g.w && j < g.h && g.q[j * g.w + i] === 1 && !".#uvwx".includes(g.get(i, j));
    if (R) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { if (esFilo(i, j)) { if ((i * 7 + j * 3) % 5 === 0) filo.push([i - g.ex, j - g.ey]); } else if (g.get(i, j) === "#" && V4.some(([a, b]) => esFilo(i + a, j + b))) borde.add(j * g.w + i); }
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
      const c = g.get(i, j);
      if (c === ".") { if (R) { const d = V4.some(([a, b]) => borde.has((j + b) * g.w + i + a)) ? 105 : V4.some(([a, b]) => borde.has((j + 2 * b) * g.w + i + 2 * a)) ? 42 : 0; if (d) { const k = (j * g.w + i) * 4, q = R[0][0]; im.data[k] = q[0]; im.data[k + 1] = q[1]; im.data[k + 2] = q[2]; im.data[k + 3] = d + (n % 2) * 18; } } continue; }
      const k = (j * g.w + i) * 4, pz = g.q ? g.q[j * g.w + i] : 0, nv = pz ? g.eq[pz - 1] : 0; let col, al = 255;
      if ("@$%".includes(c)) { const [m, b] = RAREZA[nv || 1]; col = c === "@" ? b : c === "$" ? m : mez(m, [16, 14, 26], 0.45); } else col = hex(P[c] || "#ff00ff");
      let lum = (col[0] * 3 + col[1] * 6 + col[2]) / 2550;
      if (nv && TELA.includes(c)) { const [m] = RAREZA[nv], q = lum < 0.5 ? mez([16, 14, 26], m, 0.25 + lum * 1.5) : mez(m, [255, 246, 226], (lum - 0.5) * 1.5); col = mez(col, q, FUERZA[nv] * ("ABCDmnop".includes(c) || nv === 1 ? 1 : 0.62)); lum = (col[0] * 3 + col[1] * 6 + col[2]) / 2550; }
      if (nv === 4 && "ABCDmnop@$".includes(c) && (i + j * 2 + n * 9) % 36 < 2) col = mez(col, [255, 255, 240], 0.55); /* el oro legendario destella */
      const enc = R && borde.has(j * g.w + i); if (R && pz === 1 && c === "@") col = R[R.length - 1][1];
      if (pal === "brasas" && !brilla.includes(c)) {
        const libre = (a, b) => ".#z".includes(g.get(i + a, j + b));
        col = mez(col, [13, 15, 24], 0.7);
        if (c === "#") col = [6, 7, 12];
        else if (libre(luz, 0) || libre(0, -1)) col = mez(col, [255, 170, 74], 0.82);
        else if (libre(2 * luz, 0) || libre(luz, -1)) col = mez(col, [214, 104, 44], 0.42);
        else if (libre(-luz, 0)) col = mez(col, [120, 138, 224], 0.5);
      }
      if (modo === "golpe") col = c === "#" ? [255, 255, 255] : [255, 244, 224];
      if (modo === "espectro") {
        if (c === "#") { col = [92, 112, 214]; al = 210; } else if (c === "Y" || c === "S") col = [255, 255, 255];
        else { const n = Math.min(3, Math.floor(lum * 5)); col = [[52, 66, 150], [92, 114, 212], [146, 168, 250], [206, 218, 255]][n]; al = 205; }
        if (j > g.ey - 10 && (i + j) % 2 && j > g.ey - 10 + (i * 7) % 5) al = 0;
      }
      if (enc) { const u = (i + j + n * 3) % 12, q = R[u < 6 ? 0 : R.length - 1]; col = mez(q[0], q[1], u % 6 < 2 ? 0.75 : 0.1); }
      if (aura && c === "#" && modo !== "golpe") col = hex(aura);
      if (modo === "hielo" && c !== "#") col = mez(col, [150, 214, 255], 0.5);
      im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = al;
    }
    x.putImageData(im, 0, 0); Object.assign(cv, { ex: g.ex, ey: g.ey, orbe: g.orbe, filo });
    return pal === "ocho" ? window.MD_OCHO.figura(cv, modo, aura, (i, j) => { const c = g.get(i, j); return "yzY90".includes(c) ? 1 : "KS".includes(c) ? 2 : 0; }, (g.ojos || []).filter(([i, j]) => "SQD".includes(g.get(i, j)))) : cv;
  }

  /* poses */
  const NIG = {
    quieto: [{ llama: 0 }, { llama: 1, b: 1, sway: 1 }, { llama: 2, b: 1, sway: 1 }, { llama: 0 }],
    carga: [{ inclina: -2, mano: [30, 27], punta: [25, 10], pie: [40, 46], llama: 1, paso: 1 }],
    golpe: [{ inclina: 4, mano: [42, 32], punta: [54, 21], pie: [27, 46], llama: 2, paso: 4, sway: 2 }],
    invoca: [{ mano: [35, 22], punta: [38, 9], pie: [32, 44], llama: 1, sway: 2 }, { mano: [35, 22], punta: [38, 9], pie: [32, 44], llama: 2, sway: 3 }],
    herido: [{ inclina: -3, b: 1, mano: [33, 34], punta: [34, 12], pie: [36, 55], ojos: false }]
  };
  const de = (base, extra) => Object.fromEntries(Object.entries(base).map(([k, f]) => [k, f.map((o) => ({ ...o, ...extra }))]));
  const GOB = {
    quieto: [{}, { b: 1, oreja: 1 }, { b: 1, oreja: 1 }, {}],
    carga: [{ L: 3, mano: [31, 24], filo: [40, 15], boca: 1, oreja: -1 }],
    golpe: [{ L: -3, mano: [6, 27], filo: [-1, 29], boca: 1, paso: 3, oreja: 2 }],
    herido: [{ L: 4, b: 1, oreja: 3, mano: [14, 33], filo: [8, 38], boca: 1, ojos: 0 }]
  };
  const CHA = de({
    quieto: [{ mano: [9, 28], filo: [7, 11] }, { b: 1, oreja: 1, mano: [9, 29], filo: [7, 12], brillo: 1 }, { b: 1, oreja: 1, mano: [9, 29], filo: [7, 12] }, { mano: [9, 28], filo: [7, 11], brillo: 1 }],
    carga: [{ L: 2, mano: [13, 22], filo: [14, 5], boca: 1, oreja: -1 }], golpe: [{ L: -2, mano: [7, 26], filo: [4, 12], boca: 1, paso: 2, oreja: 2 }],
    invoca: [{ mano: [9, 22], filo: [7, 5], boca: 1 }, { mano: [9, 22], filo: [7, 5], boca: 1, brillo: 1 }], herido: [{ L: 4, b: 1, oreja: 3, mano: [14, 30], filo: [13, 14], boca: 1, ojos: 0 }]
  }, { chaman: 1 });
  const SLI = { quieto: [{}, { q: 1 }, { q: 2 }, { q: 1 }], carga: [{ q: 4, L: 2 }], golpe: [{ q: -2, L: -4, boca: 1 }], herido: [{ q: 3, L: 3, ojos: 0 }] };
  const ESQ = { quieto: [{}, { b: 1 }, { b: 1 }, {}], carga: [{ L: 2, mano: [20, 20], filo: [30, 6], boca: 1 }], golpe: [{ L: -3, mano: [6, 28], filo: [-8, 31], boca: 1, paso: 3 }], herido: [{ L: 3, b: 1, mano: [12, 36], filo: [6, 48], ojos: 0, boca: 1 }] };
  const ARQ = de({ quieto: [{ mano: [8, 30] }, { b: 1, mano: [8, 30] }, { b: 1, mano: [8, 30] }, { mano: [8, 30] }], carga: [{ L: 1, mano: [7, 24], tensa: 1 }], golpe: [{ L: -1, mano: [6, 24], tensa: -1, boca: 1, paso: 2 }], herido: [{ L: 3, b: 1, mano: [12, 34], ojos: 0, boca: 1 }] }, { arquero: 1 });
  const CUL = { quieto: [{}, { b: 1, sway: 1, brasa: 1, vuelo: 1 }, { b: 2, sway: 0, brasa: 2, vuelo: 2 }, { b: 1, sway: -1, brasa: 1, vuelo: 1 }], carga: [{ L: 2, mano: [20, 27], sway: 3 }], golpe: [{ L: -3, mano: [10, 28], sway: -4, brasa: 1, vuelo: 4 }], invoca: [{ b: -2, mano: [15, 22], vuelo: 3 }, { b: -3, mano: [15, 22], vuelo: 4, brasa: 2 }], herido: [{ L: 4, b: 2, mano: [20, 34], sway: 3, ojos: 0 }] };
  const MIM = { quieto: [{ abre: 3 }, { abre: 4 }, { abre: 5 }, { abre: 4 }], carga: [{ abre: 1, L: 2, ojos: 0 }], golpe: [{ abre: 13, L: -4, lengua: 6 }], herido: [{ abre: 9, L: 3, ojos: 0, lengua: 1 }] };
  const TOB = { quieto: [{}, { b: 1 }, { b: 1 }, {}], guino: [{ ojo: 0 }] };
  /* figura: [funcion, poses, hacia donde mira]. Las claves de enemigos son las de sus sprites en el .bat */
  const FIG = { Nigromante: [nigromante, NIG, 1], G: [goblin, GOB, -1], GC: [goblin, CHA, -1], L: [slime, SLI, -1], LS: [slime, de(SLI, { chico: true }), -1], S: [esqueleto, ESQ, -1], SA: [esqueleto, ARQ, -1, { abcd: "#5a6a52" }], N: [cultista, CUL, -1, { abcd: "#4a4458", efgh: "#6a2f34", 9: "#ff9a4a" }], M: [mimico, MIM, -1], Tobias: [tobias, TOB, -1] };
  FIG.NO = [cultista, de(CUL, { sumo: 1 }), -1, { abcd: "#5a2430", efgh: "#2d2a38", 1234: "#d0973a", 9: "#ff7a2e" }]; /* Nigromante Oscuro, piso 4 */
  const DIBUJADOS = window.MD_ARTE_HEROES(Rejilla); NOVIO = DIBUJADOS.novio; delete DIBUJADOS.novio;
  FIG["Nigromante*"] = [nigromante, NIG, 1, { abcd: "#3a3344", efgh: "#4a4252", qrst: "#2b2533", EFGH: "#dcd8cc", 9: "#d8385a", 0: "#8a1f3a" }];
  Object.entries(DIBUJADOS).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, 1, h.mat]; });
  if (window.MD_ARTE_SALONES) Object.entries(window.MD_ARTE_SALONES(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_CUEVA) Object.entries(window.MD_ARTE_CUEVA(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_REYES) Object.entries(window.MD_ARTE_REYES(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_CIUDADELA) Object.entries(window.MD_ARTE_CIUDADELA(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_ASHKAR) Object.entries(window.MD_ARTE_ASHKAR(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_PUERTA) Object.entries(window.MD_ARTE_PUERTA(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  if (window.MD_ARTE_PASILLO) Object.entries(window.MD_ARTE_PASILLO(Rejilla)).forEach(([k, h]) => { FIG[k] = [h.fn, h.poses, -1, h.mat]; });
  const cache = {};
  function sprite(quien, pose = "quieto", n = 0, estilo = "clasico", modo = "", aura = "") {
    const [base, traje, runa, asp] = quien.split("|"), otro = asp && FIG[base + "*"] ? 1 : 0, [fn, poses, luz, mat] = FIG[otro ? base + "*" : base] || FIG.S, eq = traje ? [...traje].map(Number) : null, F = poses[pose] || poses.carga || poses.quieto; n = ((n % F.length) + F.length) % F.length; if (runa && eq && !eq[0]) eq[0] = 1; /* un arma con runa siempre deja ver el filo */
    const k = [quien, pose, n, estilo, modo, aura].join(); if (cache[k]) return cache[k];
    return (cache[k] = lienzo(fn(eq ? { ...F[n], eq, asp: otro } : F[n]), estilo, modo, luz, mat || "", aura, n, runa ? runa.split("+").map((r) => window.MD_ARTE_EQUIPO.RUNAS[r]).filter(Boolean) : null));
  }
  const tiene = (q) => !!FIG[q.split("|")[0]];
  return { sprite, tiene, Rejilla, hex, mez, lienzo, figura: (q) => FIG[q] }; /* lienzo y figura: para js/arte_objetos.js */
})();
