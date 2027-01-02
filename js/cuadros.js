/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - CUADROS [0.56]
 * Las escenas que no son pelea: los heroes reunidos en la entrada, la victoria y la derrota.
 * Usa los fondos de escena.js y las figuras de arte.js; aqui solo se colocan, se iluminan y se mueven.
 *   MD_CUADROS.reunion(nodo, { lista, elegido, graficos, nuevo })
 *   MD_CUADROS.victoria(nodo, { heroes, graficos })
 *   MD_CUADROS.hoguera(nodo, { heroes: [{ fig, ausente } o null], graficos })
 *   MD_CUADROS.honduras(nodo, { elegido, graficos })   las tres dificultades, una franja por boton [data-d]
 *   MD_CUADROS.cofre(nodo, { zona, abismo, luz, objeto, clave, caja, graficos })
 *   MD_CUADROS.acompana(nodo, { yo, grupo: [fig], graficos })   quien baja contigo, en la entrada
 *   MD_CUADROS.umbral(nodo, { zona, abismo, jefe, heroes, otro, pose, oscuro, cosa, banda, vacia, graficos })   lo que espera en cada lugar
 *   MD_CUADROS.pareja(nodo, { heroes: [fig, fig], graficos })   los dos heroes del desafio del dia
 *   MD_CUADROS.podio(nodo, { gente: [{ fig }], graficos })   los tres primeros de la tabla de amigos
 *   MD_CUADROS.recorte(fig, pose, graficos)   { url, w, h } de una figura suelta
 *   MD_CUADROS.derrota(nodo, { heroes, enemigos, zona, abismo, jefe, graficos }) */
window.MD_CUADROS = (function () {
  "use strict";
  const A = window.MD_ARTE, ESTILO = { ocho: "ocho", oscuro: "brasas" }, GIGANTES = ["D", "DA", "DH", "DO", "Q"];
  const quieto = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const fondo = lienzo(1, 1), frente = lienzo(1, 1); fondo.className = "cd-fondo"; frente.className = "cd-frente";
  let reloj = 0, pinta = null, k = 0, golpe = 0;

  /* ---------- ladrillos ---------- */
  const tenidos = new WeakMap();
  /* la misma figura con un velo de color encima [sin ctx.filter, que Safari no tiene] */
  function velo(v, color) {
    let t = tenidos.get(v); if (!t) tenidos.set(v, (t = {})); if (t[color]) return t[color];
    const c = lienzo(v.width, v.height), x = c.getContext("2d"); x.drawImage(v, 0, 0); x.globalCompositeOperation = "source-atop"; x.fillStyle = color; x.fillRect(0, 0, v.width, v.height); return (t[color] = Object.assign(c, { ex: v.ex, ey: v.ey }));
  }
  const cajas = new WeakMap();
  function caja(v) { /* lo que ocupa de verdad el dibujo dentro de su lienzo */
    let c = cajas.get(v); if (c) return c; const d = v.getContext("2d").getImageData(0, 0, v.width, v.height).data; let a = v.width, b = 0, t = v.height, s = 0;
    for (let y = 0; y < v.height; y++) for (let x = 0; x < v.width; x++) if (d[(y * v.width + x) * 4 + 3] > 60) { if (x < a) a = x; if (x > b) b = x; if (y < t) t = y; if (y > s) s = y; }
    c = { x: a, y: t, w: b - a + 1, h: s - t + 1 }; cajas.set(v, c); return c;
  }
  const sombra = (x, cx, y, r) => { x.fillStyle = "rgba(6,7,12,.45)"; [[r - 3, -2], [r, -1], [r + 1, 0], [r, 1], [r - 3, 2]].forEach(([a, d]) => x.fillRect(Math.round(cx - a), Math.round(y + d), a * 2, 1)); };
  const pon = (x, v, cx, y, esp = 1) => { const w = Math.round(v.width * esp), h = Math.round(v.height * esp); x.drawImage(v, Math.round(cx - v.ex * esp), Math.round(y - v.ey * esp) + 1, w, h); };
  const luz = (x, cx, cy, rx, ry, c, n = 5) => { for (let i = 0; i < n; i++) { const q = 1 - i / (n + 1); x.fillStyle = `rgba(${c})`; x.beginPath(); x.ellipse(cx, cy, rx * q, ry * q, 0, 0, 7); x.fill(); } };
  const telon = (z, w, h, abismo, jefe) => window.MD_ESCENA.fondo(z, w, h, abismo, jefe);

  function medir(nodo) {
    const an = nodo.clientWidth || 360, al = nodo.clientHeight || 300, w = Math.ceil(an / 2), h = Math.ceil(al / 2);
    if (fondo.width !== w) fondo.width = w; if (fondo.height !== h) fondo.height = h; fondo.style.width = w * 2 + "px"; fondo.style.height = h * 2 + "px"; return [an, al, w, h];
  }
  function echar(nodo, con, fn) {
    clearInterval(reloj); nodo.prepend(...(con ? [fondo, frente] : [fondo])); if (!con) frente.remove(); pinta = fn; fn(k);
    if (!quieto()) reloj = setInterval(() => { if (!fondo.isConnected) return clearInterval(reloj); pinta(++k); }, 130);
  }

  /* ---------- 1. los diez en la entrada ---------- */
  /* x en centesimas del ancho, fila [0 atras, 1 adelante] y un poco de desorden para que no formen un peloton */
  const SITIOS = [[10, 0, 0], [26, 0, 6], [42, 0, 0], [58, 0, 2], [74, 0, 6], [90, 0, 0], [8, 1, -12], [24, 1, 0], [76, 1, 0], [92, 1, -12]];
  function reunion(nodo, d) {
    const [an, al, w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", grande = al >= 430 ? 3 : 2, y0 = grande === 3 ? 95 : Math.max(84, Math.round(h * 0.56)), y1 = y0 + Math.round(Math.max(34, Math.min(62, (h - y0) * 0.36))), pie = h - 6;
    const base = lienzo(w, h), b = base.getContext("2d"), t = telon(1, w, Math.max(h, 130), false, false); b.fillStyle = "#1a1411"; b.fillRect(0, 0, w, h); b.drawImage(t, 0, 0);
    b.fillStyle = "rgba(10,10,16,.32)"; b.fillRect(0, 0, w, h); luz(b, w / 2, pie - 40, w * 0.62, h * 0.34, "255,170,70,.045"); luz(b, w / 2, pie, 60, 11, "243,198,90,.1", 6);
    const sitio = (i) => { const [x, f, y] = SITIOS[i % SITIOS.length]; return [(x / 100) * w, (f ? y1 : y0) + y]; };
    nodo.querySelectorAll(".cd-toca[data-i]").forEach((q) => { const [x, y] = sitio(+q.dataset.i); const ab = Math.min(62, Math.round(an * 0.165)); q.style.width = ab + "px"; q.style.left = x * 2 - ab / 2 + "px"; q.style.top = y * 2 - 124 + "px"; const atras = !SITIOS[+q.dataset.i % SITIOS.length][1]; q.style.zIndex = atras ? 2 : 3; q.style.height = (atras ? Math.max(44, Math.min(124, (y1 - y0 - 12) * 2)) : Math.max(60, Math.min(128, 128 - (grande === 3 ? 0 : 40)))) + "px"; /* lo que se ve de cada uno */ });
    const el = d.lista[d.elegido], poses = (q) => A.sprite(el.fig, q, 0, est), m = poses("quieto"); frente.width = m.width + 24; frente.height = m.height + 4;
    frente.style.width = frente.width * grande + "px"; frente.style.height = frente.height * grande + "px"; frente.style.left = Math.round(an / 2 - (m.ex + 12) * grande) + "px"; frente.style.top = Math.round(al - 12 - (m.ey + 2) * grande) + "px";
    if (d.nuevo && !quieto()) golpe = 7; const orden = d.lista.map((_, i) => i).filter((i) => i !== d.elegido).sort((i, j) => sitio(i)[1] - sitio(j)[1]);
    let primera = true;
    echar(nodo, true, (n) => {
      if (n % 2 === 0 || primera) { primera = false; const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0); orden.forEach((i) => { const o = d.lista[i], [cx, y] = sitio(i), v = A.sprite(o.fig, "quieto", (n >> 1) + i, est); sombra(x, cx, y, 15); pon(x, velo(v, o.cerrado ? "rgba(9,11,18,.9)" : "rgba(14,14,22,.4)"), cx, y); }); }
      /* la pose de ataque al elegirlo: se prepara, golpea y vuelve */
      const pose = golpe > 5 ? "carga" : golpe > 1 ? "golpe" : "quieto", dx = pose === "golpe" ? 5 : pose === "carga" ? -2 : 0; if (golpe > 0) golpe--;
      const x = frente.getContext("2d"), v = A.sprite(el.fig, pose, pose === "quieto" ? n >> 1 : 0, est); x.clearRect(0, 0, frente.width, frente.height); x.imageSmoothingEnabled = false; sombra(x, m.ex + 12, m.ey + 2, 17); pon(x, el.cerrado ? velo(v, "rgba(9,11,18,.88)") : v, m.ex + 12 + dx, m.ey + 2);
      if (golpe > 2 && golpe < 6 && v.orbe && !el.cerrado) { x.fillStyle = golpe % 2 ? "#ffeaa0" : "#f3c65a"; [[0, -6], [5, -3], [6, 3], [-4, -4], [2, 6]].forEach(([a, c]) => { const q = 6 - golpe + 1; x.fillRect(Math.round(v.orbe[0] + 12 + dx + a * q), Math.round(v.orbe[1] + 2 + c * q), 1, 1); }); }
    });
  }

  /* ---------- 2. Ashkar vencido ---------- */
  const LUGARES = { 1: [[27, 0]], 2: [[17, -6], [34, 3]], 3: [[10, -8], [36, -7], [23, 4]], 4: [[7, -10], [24, -11], [38, -4], [16, 4]], 5: [[6, -9], [20, -13], [34, -10], [39, 3], [18, 5]] };
  function victoria(nodo, d) {
    const [, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", s = h - 15, base = lienzo(w, h), b = base.getContext("2d"); b.imageSmoothingEnabled = false;
    b.fillStyle = "#160c0f"; b.fillRect(0, 0, w, h); const t = telon(5, w, 200, false, "D"), sube = Math.min(0, h - 170); b.drawImage(t, 0, sube); b.fillStyle = "rgba(8,6,12,.22)"; b.fillRect(0, 0, w, h);
    const v = A.sprite("D", "herido", 0, est), c = caja(v), z = h >= 130 ? 1 : 0.8; b.drawImage(velo(v, "rgba(20,20,28,.42)"), c.x, c.y, c.w, c.h - 12, Math.round(Math.max(w * 0.47, w - c.w * z + 30)), Math.round(s - 3 - (c.h - 12) * z), Math.round(c.w * z), Math.round((c.h - 12) * z));
    [[0.27, 0.36, 0.48, 0.04], [0.31, 0.34, 0.39, 0.15]].forEach(([x1, x2, x3, x4], i) => { b.fillStyle = `rgba(255,226,150,${i ? 0.15 : 0.13})`; b.beginPath(); b.moveTo(w * x1, 0); b.lineTo(w * x2, 0); b.lineTo(w * x3, h); b.lineTo(w * x4, h); b.fill(); });
    const H = d.heroes.slice(0, 5), L = LUGARES[H.length] || LUGARES[1], orden = H.map((q, i) => [q, L[L.length - 1 - i]]).sort((a, z2) => a[1][1] - z2[1][1]), brasas = Array.from({ length: 26 }, (_, i) => [(i * 47) % w, (i * 31) % h, 0.5 + (i % 5) * 0.22, i % 7]);
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0);
      orden.forEach(([q, [px, dy]], i) => { const cx = (px / 100) * w, y = s + dy - 2, alza = (n + i * 9) % 26 < 19, v2 = A.sprite(q, alza ? "invoca" : "quieto", n >> 1, est); sombra(x, cx, y, 15); pon(x, v2, cx, y - (alza && (n + i * 9) % 26 < 2 ? 2 : 0)); });
      brasas.forEach(([bx, by, vel, f]) => { const y = (((by - n * vel) % h) + h) % h, ax = (bx + Math.sin((n + f * 9) / 9) * 3 + w) % w; x.fillStyle = ["#ffe296", "#f3c65a", "#ff963c"][f % 3]; x.fillRect(Math.round(ax), Math.round(y), f === 3 ? 2 : 1, 1); });
    });
  }

  /* ---------- 3. la caida ---------- */
  function derrota(nodo, d) {
    const [, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", s = h - 10, base = lienzo(w, h), b = base.getContext("2d"); b.imageSmoothingEnabled = false;
    b.fillStyle = "#0b0c12"; b.fillRect(0, 0, w, h); const t = telon(d.zona, w, 200, d.abismo, d.jefe); b.drawImage(t, 0, Math.min(0, h - 170)); b.fillStyle = "rgba(14,16,32,.58)"; b.fillRect(0, 0, w, h);
    const E = d.enemigos.slice(0, 3), uno = E.length < 2, V = E.map((q) => A.sprite(q, "quieto", 0, est)), C = V.map(caja); luz(b, w * 0.66, s - 46, 74, 74, "216,84,30,.05", 6);
    const caidos = d.heroes.slice(0, uno && !(C[0] && C[0].w > 130) ? 2 : 1).map((q) => { const v = velo(A.sprite(q, "herido", 0, est), "rgba(40,44,62,.34)"), c = caja(v), g = lienzo(c.h, c.w), x = g.getContext("2d"); x.translate(0, c.w); x.rotate(-Math.PI / 2); x.drawImage(v, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h); return g; });
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0);
      E.forEach((q, i) => { const gig = GIGANTES.includes(q), v = A.sprite(q, "quieto", (n >> 1) + i, est), c = C[i], z = Math.min(1, (h - 16) / c.h), cx = uno ? (c.w > 130 ? w - c.w * z * 0.42 : w * 0.67) : w * [0.52, 0.72, 0.9][i], y = s - (uno ? 3 : [6, 0, 8][i]); if (!gig) sombra(x, cx, y, Math.min(48, c.w * 0.42)); x.drawImage(v, c.x, c.y, c.w, c.h, Math.round(cx - (c.w * z) / 2), Math.round(y - c.h * z + 1), Math.round(c.w * z), Math.round(c.h * z)); });
      caidos.slice().reverse().forEach((g, r) => { const i = caidos.length - 1 - r, px = 6 + i * 20, y = s + 4 - i * 15; sombra(x, px + g.width / 2, y, g.width / 2); x.drawImage(g, px, y - g.height); });
    });
  }

  /* ---------- 4. la sala: hasta cinco alrededor del fuego [0.52] ---------- */
  /* x e y en centesimas; mira = -1 si esta a la derecha; abajo = el nombre va bajo los pies */
  const PUESTOS = [[13, 82.5, 1, 1], [23, 61, 1, 0], [77, 61, -1, 0], [87, 82.5, -1, 1], [50, 54.5, 1, 0]];
  const LENA = [[-9, -4, "#14121c", 19, 4], [-8, -4, "#543a30", 17, 2], [-5, -6, "#775540", 11, 2], [-8, -4, "#9a7453", 2, 2]];
  const llamas = (f) => [[-7, -13, 14, 9, "#c8361f"], [-5, -19 - f, 5, 8, "#c8361f"], [1, -22 + f * 2, 5, 11, "#c8361f"], [-5, -12, 11, 8, "#f0702a"], [-1, -19 + f, 4, 9, "#f0702a"], [-3, -10, 7, 6, "#ffd76a"], [-1, -14 + f, 3, 6, "#ffd76a"], [-1, -8, 3, 4, "#fff3c0"]];
  function hoguera(nodo, d) {
    const [an, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", base = lienzo(w, h), b = base.getContext("2d"), fy = Math.round(h * 0.83), fx = Math.round(w / 2); b.imageSmoothingEnabled = false;
    b.fillStyle = "#1a1411"; b.fillRect(0, 0, w, h); const t = telon(1, w, Math.max(h, 130), false, false), sube = Math.min(0, Math.round(h * 0.5) - 86); b.drawImage(t, 0, sube); if (sube < -40) b.fillRect(0, t.height + sube, w, h); b.fillStyle = "rgba(10,10,20,.52)"; b.fillRect(0, 0, w, h);
    const sitio = (i) => { const [x, y] = PUESTOS[i]; return [Math.round((x / 100) * w), Math.round((y / 100) * h)]; };
    nodo.querySelectorAll("[data-p]").forEach((q) => { const i = +q.dataset.p, [x, y] = sitio(i), abajo = PUESTOS[i][3], libre = q.classList.contains("hg-mas"), an2 = q.offsetWidth, alto = Math.round(Math.min(100, h * 0.43 - 6)); if (libre) q.style.height = alto + "px"; q.style.left = Math.round(Math.max(2, Math.min(an - an2 - 2, x * 2 - an2 / 2))) + "px"; q.style.top = (libre ? y * 2 - alto - 8 : abajo ? y * 2 + 5 : Math.max(44, y * 2 - 128 - q.offsetHeight)) + "px"; });
    const orden = d.heroes.map((o, i) => [o, i]).filter(([o]) => o).sort((a, c) => PUESTOS[a[1]][1] - PUESTOS[c[1]][1]), chispa = Array.from({ length: 9 }, (_, i) => [(i * 7) % 11 - 5, i * 7, i % 3]);
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0); const late = quieto() ? 0 : [0, 3, 1, 4, 2][(n >> 1) % 5];
      for (let i = 0; i < 6; i++) { const q = 1 - i / 7; x.fillStyle = "rgba(255,150,60,.075)"; x.beginPath(); x.ellipse(fx, fy - 8, (w * 0.56 + late) * q, (h * 0.33 + late) * q, 0, 0, 7); x.fill(); }
      const uno = ([o, i]) => { const [cx, y] = sitio(i), v0 = A.sprite(o.fig, "quieto", (n >> 1) + i * 2, est), v = o.ausente ? velo(v0, "rgba(14,14,24,.72)") : v0; sombra(x, cx, y, 15); if (PUESTOS[i][2] < 0) { x.save(); x.translate(cx * 2, 0); x.scale(-1, 1); pon(x, v, cx, y); x.restore(); } else pon(x, v, cx, y); };
      orden.forEach(uno);
      [-12, -7, -1, 5, 10].forEach((a) => { x.fillStyle = "#14121c"; x.fillRect(fx + a - 1, fy - 1, 6, 5); x.fillStyle = a % 2 ? "#5d5a62" : "#4a4751"; x.fillRect(fx + a, fy, 4, 3); x.fillStyle = "#77737c"; x.fillRect(fx + a, fy, 3, 1); });
      LENA.concat(llamas(quieto() ? 0 : n % 3)).forEach(([a, c, l, k2, col]) => { x.fillStyle = col; x.fillRect(fx + a, fy + c, l, k2); });
      if (!quieto()) chispa.forEach(([a, s, c]) => { const q = (n * 1.3 + s) % 60; x.fillStyle = ["#ffd76a", "#ff9a4a", "#c8361f"][c]; x.fillRect(Math.round(fx + a + Math.sin((n + s) / 6) * 3), Math.round(fy - 18 - q), 1, 1); });
    });
  }

  /* ---------- 5. las tres dificultades: cada franja, un piso mas hondo [0.53] ---------- */
  const HONDO = [[1, ["G"]], [3, ["NO", "O"]], [5, ["DA"]]];
  function honduras(nodo, d) {
    const [, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", base = lienzo(w, h), b = base.getContext("2d"); b.imageSmoothingEnabled = false;
    const F = [...nodo.querySelectorAll("[data-d]")].map((q, i) => { const y = Math.round(q.offsetTop / 2), al = Math.round(q.offsetHeight / 2), [z, figs] = HONDO[i]; return { y, al, z, figs, si: +q.dataset.d === d.elegido }; });
    F.forEach((f) => { b.save(); b.beginPath(); b.rect(0, f.y, w, f.al); b.clip(); b.drawImage(telon(f.z, w, 200, f.z === 5, f.z === 5), 0, f.y + f.al - 166); const g = b.createLinearGradient(0, 0, w * 0.62, 0); g.addColorStop(0, "rgba(7,9,11,.78)"); g.addColorStop(1, "rgba(7,9,11,0)"); b.fillStyle = g; b.fillRect(0, f.y, w, f.al); b.restore(); });
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0);
      F.forEach((f, i) => {
        x.save(); x.beginPath(); x.rect(0, f.y, w, f.al); x.clip(); const s = f.y + f.al - 9;
        f.figs.forEach((q, j) => { const v = A.sprite(q, "quieto", f.si ? (n >> 1) + j : 0, est), k = caja(v); if (GIGANTES.includes(q)) x.drawImage(v, k.x, k.y, k.w, k.h, Math.round(Math.max(66, w - k.w * 0.9)), Math.round(Math.max(f.y - Math.min(30, Math.max(0, 94 - f.al)), s - k.h + 6)), k.w, k.h); else { const cx = Math.round(w * (f.figs.length > 1 ? [0.66, 0.86][j] : 0.8)), y = Math.max(s - (j ? 0 : f.figs.length > 1 ? 5 : 0), f.y + 4 + v.ey - k.y); sombra(x, cx, y, 15); pon(x, v, cx, y); } });
        if (!f.si) { x.fillStyle = "rgba(7,9,11,.56)"; x.fillRect(0, f.y, w, f.al); } x.restore();
      });
    });
  }

  /* ---------- 6. el cofre: se abre, sale la luz y el objeto flota [0.53] ---------- */
  let cofreVisto = "", objetoVisto = "";
  function cofre(nodo, d) {
    const [an, al, w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", base = lienzo(w, h), b = base.getContext("2d"), cx = Math.round(w / 2), s = h - 7, z = al >= 280 ? 2 : 1, mimo = d.caja === "M"; b.imageSmoothingEnabled = false;
    b.fillStyle = "#0b0c12"; b.fillRect(0, 0, w, h); b.drawImage(telon(d.zona, w, 200, d.abismo, false), 0, Math.min(0, h - 166)); b.fillStyle = "rgba(8,8,14,.55)"; b.fillRect(0, 0, w, h);
    const pinto = (q) => A.sprite(mimo ? "M" : "COFRE", mimo ? "herido" : q, 0, est), abierto = pinto("abierto"), k0 = caja(abierto), techo = s - k0.h * z, o = d.objeto;
    const nueva = cofreVisto !== d.cofre, sale = o && objetoVisto !== d.clave; cofreVisto = d.cofre; objetoVisto = d.clave; let t = quieto() ? 99 : nueva ? 0 : sale ? 9 : 99;
    if (o) { /* el objeto va en su propio lienzo para verlo grande y moverlo sin redibujar el resto */
      const hueco = techo * 2 + 10 - 54, e = Math.max(1, Math.min(4, Math.floor(Math.min(hueco / o.height, 190 / o.width) * 2) / 2)); frente.width = o.width; frente.height = o.height; const x = frente.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(o, 0, 0);
      frente.style.width = o.width * e + "px"; frente.style.height = o.height * e + "px"; frente.style.left = Math.round(an / 2 - (o.width * e) / 2) + "px"; frente.style.top = Math.round(54 + (hueco - o.height * e) / 2) + "px"; frente.style.filter = `drop-shadow(0 0 9px rgb(${d.luz}))`;
    }
    const motas = Array.from({ length: 30 }, (_, i) => [((i * 37) % 97) / 97 - 0.5, (i * 29) % 100, 0.7 + (i % 4) * 0.35, i % 3]);
    echar(nodo, !!o, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0); t++; const fuerza = t < 8 ? 0 : Math.min(1, (t - 7) / 5) * (o ? 1 : 0.45), boca = techo + Math.round(k0.h * z * 0.45);
      if (fuerza) { [[-0.34, -0.2], [-0.12, -0.02], [0.06, 0.15], [0.24, 0.36]].forEach(([a, c], i) => { x.fillStyle = `rgba(${d.luz},${(0.1 + ((n >> 2) + i) % 3 * 0.018) * fuerza})`; x.beginPath(); x.moveTo(cx - 7, boca); x.lineTo(cx + 7, boca); x.lineTo(cx + c * w * 1.3, 0); x.lineTo(cx + a * w * 1.3, 0); x.fill(); }); for (let i = 0; i < 5; i++) { const q = 1 - i / 6; x.fillStyle = `rgba(${d.luz},${0.085 * fuerza})`; x.beginPath(); x.ellipse(cx, boca + 4, 78 * q * fuerza, 52 * q * fuerza, 0, 0, 7); x.fill(); } }
      const v = pinto(t < 5 ? "quieto" : t < 8 ? "entreabre" : "abierto"), c = caja(v), tiembla = t < 5 ? (t % 2 ? 1 : -1) : 0; sombra(x, cx, s, Math.round(k0.w * z * 0.55)); x.drawImage(v, c.x, c.y, c.w, c.h, Math.round(cx - (c.w * z) / 2) + tiembla, s - c.h * z, c.w * z, c.h * z);
      if (fuerza && !quieto()) motas.forEach(([a, y0, vel, q]) => { const y = (y0 * h / 100 - n * vel + h * 50) % h; if (y < boca) { x.fillStyle = [`rgb(${d.luz})`, "#ffffff", "#ffe296"][q]; x.fillRect(Math.round(cx + a * (w * 0.5 - y * 0.12)), Math.round(y), q ? 1 : 2, 1); } });
      if (o) { const sube = t < 9 ? 0 : Math.min(1, (t - 8) / 6), sal = quieto() ? 0 : Math.round(Math.sin(n / 5) * 2) * 2; frente.style.opacity = sube ? 1 : 0; frente.style.transform = sube < 1 ? `translateY(${Math.round((1 - sube) * 70)}px) scale(${0.4 + sube * 0.6})` : `translateY(${sal}px)`; } 
    });
  }

  /* ---------- 7. quien baja contigo: el grupo en la entrada [0.54] ---------- */
  /* x en centesimas, y = cuanto mas atras que tu, mira = -1 a la derecha. El nombre va sobre la cabeza */
  const LADO_A = [[15, 7, 1], [85, 7, -1], [32, 21, 1], [68, 21, -1]];
  let gente0 = 0;
  function acompana(nodo, d) {
    const [an, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", s = h - 7, base = lienzo(w, h), b = base.getContext("2d"); b.imageSmoothingEnabled = false;
    b.fillStyle = "#1a1411"; b.fillRect(0, 0, w, h); const tl = telon(1, w, Math.max(h, 130), false, false); b.drawImage(tl, 0, Math.min(0, Math.round(h * 0.42) - 86)); b.fillStyle = "rgba(10,10,18,.34)"; b.fillRect(0, 0, w, h); luz(b, w / 2, s - 20, w * 0.6, h * 0.34, "255,170,70,.05");
    const sitio = (i) => { const [x, y] = LADO_A[i]; return [Math.round((x / 100) * w), s - y]; }, G = d.grupo.map((q, i) => [q, i]).sort((a, c2) => LADO_A[c2[1]][1] - LADO_A[a[1]][1]);
    nodo.querySelectorAll("[data-p]").forEach((q) => { const [x, y] = sitio(+q.dataset.p), w2 = q.offsetWidth; q.style.left = Math.round(Math.max(1, Math.min(an - w2 - 1, x * 2 - w2 / 2))) + "px"; q.style.top = Math.max(44, y * 2 - q.offsetHeight + (q.classList.contains("hg-hueco") ? 2 : 4)) + "px"; });
    let entra = d.grupo.length > gente0 && !quieto() ? 6 : 0; gente0 = d.grupo.length;
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0);
      const uno = (fig, cx, y, mira, k2, dx) => { const v = A.sprite(fig, "quieto", (n >> 1) + k2, est); cx += dx; sombra(x, cx, y, 15); if (mira < 0) { x.save(); x.translate(cx * 2, 0); x.scale(-1, 1); pon(x, v, cx, y); x.restore(); } else pon(x, v, cx, y); };
      G.forEach(([q, i]) => { const [cx, y] = sitio(i), m = LADO_A[i][2]; uno(q, cx, y, m, i * 2 + 1, i === d.grupo.length - 1 && entra ? -m * entra * 7 : 0); }); if (entra) entra--;
      uno(d.yo, Math.round(w / 2), s, 1, 0, 0);
    });
  }

  /* ---------- 8. el umbral: el fondo de un lugar, tu grupo y lo que espera ahi [0.55] ---------- */
  /* el tablon del gremio: dos postes, tablas y encargos clavados; el de arriba a la derecha es el tuyo */
  function tablon(x, cx, s) {
    const r = (a, b, w, h, c) => { x.fillStyle = c; x.fillRect(Math.round(cx + a), Math.round(s + b), w, h); };
    [-37, 31].forEach((a) => { r(a - 1, -86, 8, 88, "#14101a"); r(a, -85, 6, 86, "#5c4028"); r(a, -85, 2, 86, "#8a6038"); });
    r(-44, -80, 88, 56, "#14101a"); for (let i = 0; i < 4; i++) { r(-43, -79 + i * 14, 86, 13, i % 2 ? "#6b4a2e" : "#775540"); r(-43, -79 + i * 14, 86, 1, "#9a7453"); for (let j = 0; j < 5; j++) r(-38 + ((j * 19 + i * 7) % 76), -73 + i * 14, 9, 1, "#543a24"); }
    r(-48, -86, 96, 7, "#14101a"); r(-47, -85, 94, 5, "#8a6038"); r(-47, -85, 94, 1, "#b98a54");
    const hoja = (a, b, w, h, c, l, clavo) => { r(a + 1, b + 1, w, h, "rgba(10,8,14,.5)"); r(a, b, w, h, c); r(a, b + h - 1, w, 1, l); for (let i = 0; i < Math.floor((h - 7) / 3); i++) r(a + 3, b + 5 + i * 3, w - 6 - ((i * 5) % 6), 1, l); r(a + Math.floor(w / 2) - 1, b - 1, 2, 2, clavo); };
    hoja(-36, -74, 20, 21, "#b9a06c", "#7d6840", "#8e9aa8"); hoja(-33, -48, 17, 18, "#a89364", "#6f5c38", "#8e9aa8"); hoja(20, -47, 18, 17, "#b09a68", "#75603a", "#8e9aa8"); hoja(-11, -76, 27, 36, "#f0deae", "#a5884e", "#d8303c"); r(-7, -62, 19, 2, "#a8321c"); r(-1, -50, 7, 6, "#a8321c"); r(0, -49, 2, 2, "#e0694a");
  }
  function umbral(nodo, d) {
    const [, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", s = h - (h > 120 ? 24 : 8), base = lienzo(w, h), b = base.getContext("2d"); b.imageSmoothingEnabled = false; b.fillStyle = "#0b0c12"; b.fillRect(0, 0, w, h);
    const t = telon(d.zona, w, 200, d.abismo, d.jefe || false); b.drawImage(t, 0, d.banda ? Math.min(0, Math.round(h * 0.5) - 62) : Math.min(0, h - 176)); b.fillStyle = d.banda ? "rgba(8,8,14,.3)" : d.vacia ? "rgba(8,6,16,.5)" : "rgba(8,8,14,.36)"; b.fillRect(0, 0, w, h);
    if (d.banda) { echar(nodo, false, () => { const x = fondo.getContext("2d"); x.drawImage(base, 0, 0); }); return; }
    luz(b, d.otro ? w * 0.66 : w * 0.5, s - 42, w * 0.42, 66, d.vacia || d.otro === "Q" ? "150,90,255,.045" : d.otro ? "230,110,50,.04" : "255,180,90,.05", 6); if (d.cosa === "tablon") tablon(b, w * 0.64, s - 4);
    const H = (d.heroes || []).slice(0, 5), L = LUGARES[H.length] || LUGARES[1], orden = H.map((q, i) => [q, L[L.length - 1 - i]]).sort((a, c) => a[1][1] - c[1][1]), o = d.otro && A.sprite(d.otro, d.pose || "quieto", 0, est), c0 = o && caja(o);
    echar(nodo, false, (n) => {
      const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0);
      if (o) { const v0 = A.sprite(d.otro, d.pose || "quieto", n >> 1, est), v = d.oscuro ? velo(v0, "rgba(12,12,20,.62)") : v0, z = Math.min(1, (h - 12 - (d.techo || 0)) / c0.h), gig = GIGANTES.includes(d.otro), cx = c0.w > 130 ? w - c0.w * z * 0.42 : w * 0.67, y = s - (gig ? -8 : 4); if (!gig) sombra(x, cx, y, Math.min(48, c0.w * 0.42)); x.drawImage(v, c0.x, c0.y, c0.w, c0.h, Math.round(cx - (c0.w * z) / 2), Math.round(y - c0.h * z + 1), Math.round(c0.w * z), Math.round(c0.h * z)); }
      orden.forEach(([q, [px, dy]], i) => { const cx = d.solo ? w / 2 : (px / 100) * w * 0.86, y = s + dy + 4; sombra(x, cx, y, 15); pon(x, A.sprite(q, "quieto", (n >> 1) + i * 2, est), cx, y); });
    });
  }
  /* ---------- 9. la pareja del desafio: los dos heroes de hoy, lado a lado en la entrada [0.56] ---------- */
  function pareja(nodo, d) {
    const [an, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", s = h - 9, base = lienzo(w, h), b = base.getContext("2d"), X = [0.34, 0.68]; b.imageSmoothingEnabled = false;
    b.fillStyle = "#1a1411"; b.fillRect(0, 0, w, h); b.drawImage(telon(1, w, Math.max(h, 130), false, false), 0, Math.min(0, Math.round(h * 0.5) - 86)); b.fillStyle = "rgba(10,10,18,.28)"; b.fillRect(0, 0, w, h); luz(b, w / 2, s - 24, w * 0.56, h * 0.36, "255,170,70,.05");
    const C = d.heroes.map((q) => { const v = A.sprite(q, "quieto", 0, est), c = caja(v); return v.ey - c.y; });
    nodo.querySelectorAll("[data-p]").forEach((q) => { const i = +q.dataset.p, x = X[i] * w * 2; q.style.left = Math.round(Math.max(2, Math.min(an - q.offsetWidth - 2, x - q.offsetWidth / 2))) + "px"; q.style.top = Math.max(46, (s - C[i]) * 2 - q.offsetHeight - 1) + "px"; });
    echar(nodo, false, (n) => { const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0); d.heroes.forEach((q, i) => { const cx = Math.round(X[i] * w); sombra(x, cx, s, 15); const v = A.sprite(q, "quieto", (n >> 1) + i * 2, est); if (i) { x.save(); x.translate(cx * 2, 0); x.scale(-1, 1); pon(x, v, cx, s); x.restore(); } else pon(x, v, cx, s); }); });
  }

  /* ---------- 10. el podio de la tabla de amigos [0.56] ---------- */
  /* gente: [{ fig, yo }] en orden de puesto. fig vacia = no sabemos que heroe usa: sale en sombra */
  const ALTO_P = [50, 37, 30];
  function podio(nodo, d) {
    const [an, , w, h] = medir(nodo), est = ESTILO[d.graficos] || "clasico", base = lienzo(w, h), b = base.getContext("2d"), pw = Math.floor((w - 8) / 3), x0 = Math.round((w - pw * 3) / 2), col = [1, 0, 2], izq = (i) => x0 + col[i] * pw; b.imageSmoothingEnabled = false;
    b.fillStyle = "#1a1411"; b.fillRect(0, 0, w, h); b.drawImage(telon(1, w, Math.max(h, 130), false, false), 0, Math.min(0, Math.round(h * 0.42) - 86)); b.fillStyle = "rgba(10,10,18,.42)"; b.fillRect(0, 0, w, h); luz(b, w / 2, h - 80, w * 0.34, h * 0.42, "255,205,110,.055");
    const T = [["#d09a35", "#a06a1e", "#7a4e14", "#ffe08a"], ["#64798c", "#4a5b6b", "#3a4856", "#a9bccb"], ["#4f6273", "#3d4d5b", "#303d49", "#8ea3b4"]];
    [1, 2, 0].forEach((i) => { const a = ALTO_P[i], x = izq(i), y = h - a, [c1, c2, c3, c4] = T[i], r = (q, t, l, k, c) => { b.fillStyle = c; b.fillRect(x + q, y + t, l, k); }; r(-1, -1, pw + 2, a + 1, "#07090b"); r(0, 0, pw, a, c2); r(0, 0, pw, 5, c1); r(0, 0, pw, 1, c4); r(0, 5, pw, 1, c3); for (let k = 0; k < 14; k++) r(4 + ((k * 23 + i * 9) % (pw - 10)), 10 + ((k * 13) % Math.max(6, a - 12)), 4, 1, c3); r(pw - 2, 1, 2, a, c3); });
    const V = [0, 1, 2].map((i) => { const g = d.gente[i]; if (!g) return 0; const v = A.sprite(g.fig || "Guerrero", "quieto", 0, est); return v.ey - caja(v).y; });
    nodo.querySelectorAll("[data-p]").forEach((q) => { const i = +q.dataset.p, pie = q.dataset.que === "pie", cx = (izq(i) + pw / 2) * 2; q.style.width = pw * 2 - 4 + "px"; q.style.left = Math.round(cx - pw + 2) + "px"; q.style.top = (pie ? (h - ALTO_P[i]) * 2 + 12 : Math.max(40, (h - ALTO_P[i] + 2 - V[i]) * 2 - q.offsetHeight - 1)) + "px"; });
    echar(nodo, false, (n) => { const x = fondo.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(base, 0, 0); [1, 2, 0].forEach((i) => { const g = d.gente[i]; if (!g) return; const y = h - ALTO_P[i] + 2, cx = Math.round(izq(i) + pw / 2), alza = !i && g.fig && (n % 34) < 9, v = A.sprite(g.fig || "Guerrero", alza ? "invoca" : "quieto", (n >> 1) + i * 2, est); sombra(x, cx, y, 13); pon(x, g.fig ? v : velo(v, "rgba(12,14,22,.9)"), cx, y); }); });
  }
  function recorte(fig, pose, graficos) { const v = A.sprite(fig, pose, 0, ESTILO[graficos] || "clasico"), c = caja(v), q = lienzo(c.w, c.h); q.getContext("2d").drawImage(v, c.x, c.y, c.w, c.h, 0, 0, c.w, c.h); return { url: q.toDataURL(), w: c.w, h: c.h }; }

  function montar(raiz, datos) { const n = raiz.querySelector("[data-cuadro]"); if (!n || !datos) { clearInterval(reloj); return; } try { frente.style.cssText = ""; ({ reunion, victoria, derrota, hoguera, honduras, cofre, acompana, umbral, reto: umbral, pareja, podio })[n.dataset.cuadro](n, datos); } catch (e) { clearInterval(reloj); console.error(e); } /* si el dibujo falla, la partida sigue */ }
  return { montar, recorte, SITIOS };
})();
