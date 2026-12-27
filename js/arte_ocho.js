/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon - modo 8 bits [0.32].
 * No hay dibujos nuevos: toma el pixel art clasico y lo vuelve a armar como una consola de 8 bits.
 *   figura()  un personaje: bloques de 2x2, pocos colores por figura y contorno negro
 *   fondo()   el escenario ya dibujado, en bloques y con la misma paleta
 *   cuadro()  al final de cada cuadro lleva toda la escena [luces, chispas, niebla] a la paleta */
window.MD_OCHO = (() => {
  "use strict";
  const PAL = ("0c0c14 2a2b3c 4a4d63 747a90 a7aebd e8ecf0 3a2218 6b3f22 a0652e d29a52 f4d6a0 c07a50 1f4a2a 2f7d32 5cb83c a9e05a 5e6b2a 5c1420 a82030 e04a3c e8872c f8c030 fff2a0 1c2a6c 2c58c8 50a0f0 a8e0f8 3c1e5c 7038a8 b080f0 1f7a7a 58d0c0 f0a0b8 " +
    "14141f 1f1a2e 2a1c18 1a2a24 241a3a").split(" ").map((h) => [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)));
  const COLORES = 14; // por figura
  /* distancia entre colores parecida a la del ojo */
  const lejos = (a, r, g, b) => { const m = (a[0] + r) / 2, x = a[0] - r, y = a[1] - g, z = a[2] - b; return (2 + m / 256) * x * x + 4 * y * y + (2 + (255 - m) / 256) * z * z; };
  const cerca = (r, g, b, de = null) => { let k = 0, d = 1e9; for (const i of de || PAL.keys()) { const q = lejos(PAL[i], r, g, b); if (q < d) { d = q; k = i; } } return k; };
  /* tabla de 32x32x32: que color de la paleta le toca a cada color. Se arma la primera vez [unos 20 ms] */
  let tabla = null;
  function lut() { if (!tabla) { tabla = new Uint8Array(32768); for (let i = 0; i < 32768; i++) tabla[i] = cerca(((i >> 10) << 3) + 4, (((i >> 5) & 31) << 3) + 4, ((i & 31) << 3) + 4); } return tabla; }
  const nuevo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true })]; };
  /* un poco mas de color y de luz: con pocos tonos lo apagado se ve sucio */
  function viva(r, g, b, s = 1.4, l = 1.12) { const m = (r * 3 + g * 6 + b) / 10; return [r, g, b].map((v) => Math.max(0, Math.min(255, (m + (v - m) * s) * l))); }

  /* v = lienzo del estilo clasico; marca(i, j) = 1 si ese pixel es una luz, 2 si es un hueco oscuro [cuencas, pupilas]; ojos = donde va cada ojo de un heroe */
  function figura(v, modo, aura, marca, ojos = []) {
    const d = v.getContext("2d").getImageData(0, 0, v.width, v.height).data, ox = v.ex & 1, oy = v.ey & 1, W = Math.ceil((v.width + ox) / 2) + 2, H = Math.ceil((v.height + oy) / 2) + 2;
    const celda = new Int16Array(W * H).fill(-1), halo = {}, fijo = new Set(), cuenta = new Map(), plano = modo === "golpe", esp = modo === "espectro";
    for (let y = 0; y < H - 2; y++) for (let x = 0; x < W - 2; x++) {
      const b = []; let luz = null, hueco = 0;
      for (let q = 0; q < 4; q++) { const i = x * 2 - ox + (q & 1), j = y * 2 - oy + (q >> 1); if (i < 0 || j < 0 || i >= v.width || j >= v.height) continue; const k = (j * v.width + i) * 4, a = d[k + 3]; if (a > 180) { b.push([d[k], d[k + 1], d[k + 2]]); const m = marca(i, j); if (m === 1) luz = b[b.length - 1]; else if (m === 2) hueco++; } else if (a > 60) halo[(y + 1) * W + x + 1] = [d[k], d[k + 1], d[k + 2]]; }
      if (b.length < 2) continue; const c = (y + 1) * W + x + 1; if (plano) { celda[c] = 5; continue; }
      const claros = b.filter((p) => p[0] + p[1] + p[2] > 95); let col;
      if (luz) col = luz; else if (claros.length < 2 || hueco > 1) { celda[c] = 0; continue; }
      else { const m = [0, 1, 2].map((i) => claros.reduce((s, p) => s + p[i], 0) / claros.length); col = claros.reduce((a, p) => (lejos(p, ...m) < lejos(a, ...m) ? p : a)); } /* el pixel mas parecido al promedio: los bordes quedan limpios */
      const n = cerca(...viva(...col)); celda[c] = n; if (luz) fijo.add(n); else cuenta.set(n, (cuenta.get(n) || 0) + 1);
    }
    /* un ojo: pupila negra y al lado el blanco */
    if (!plano) ojos.forEach(([i, j]) => { const c = (((j + oy) >> 1) + 1) * W + ((i + ox) >> 1) + 1; celda[c] = 0; celda[c - 1] = 5; fijo.add(5); });
    const usa = new Set([...cuenta].sort((a, b) => b[1] - a[1]).slice(0, COLORES).map((x) => x[0])); usa.add(0); fijo.forEach((n) => usa.add(n)); const cambia = {}; cuenta.forEach((_, n) => { cambia[n] = usa.has(n) ? n : cerca(...PAL[n], usa); });
    const [c1, x1] = nuevo(W, H), im = x1.createImageData(W, H), tono = aura ? [1, 3, 5].map((i) => parseInt(aura.substr(i, 2), 16)) : null, pon = (k, c, a) => { im.data[k * 4] = c[0]; im.data[k * 4 + 1] = c[1]; im.data[k * 4 + 2] = c[2]; im.data[k * 4 + 3] = a; };
    for (let k = 0; k < W * H; k++) {
      const n = celda[k]; if (n >= 0) { pon(k, plano ? [255, 255, 255] : n === 0 ? [6, 6, 10] : PAL[cambia[n] === undefined ? n : cambia[n]], esp ? 215 : 255); continue; }
      const x = k % W, junto = [k - W, k + W, x ? k - 1 : -1, x < W - 1 ? k + 1 : -1].some((q) => q >= 0 && q < W * H && celda[q] > 0);
      if (halo[k]) pon(k, PAL[cerca(...halo[k])], junto ? 255 : 120); else if (junto && !esp) pon(k, plano ? [255, 255, 255] : tono || [0, 0, 0], 255);
    }
    x1.putImageData(im, 0, 0); const [c2, x2] = nuevo(W * 2, H * 2); x2.imageSmoothingEnabled = false; x2.drawImage(c1, 0, 0, W * 2, H * 2);
    const mueve = (p) => p && [p[0] + ox + 2, p[1] + oy + 2]; return Object.assign(c2, { ex: v.ex + ox + 2, ey: v.ey + oy + 2, orbe: mueve(v.orbe), filo: v.filo });
  }

  function aPaleta(im) { const d = im.data, T = lut(); for (let k = 0; k < d.length; k += 4) { const c = PAL[T[((d[k] >> 3) << 10) | ((d[k + 1] >> 3) << 5) | (d[k + 2] >> 3)]]; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; } return im; }
  function fondo(f) {
    const w = Math.ceil(f.width / 2), h = Math.ceil(f.height / 2), [c, x] = nuevo(w, h); x.drawImage(f, 0, 0, w * 2, h * 2, 0, 0, w, h);
    const im = x.getImageData(0, 0, w, h), d = im.data; for (let k = 0; k < d.length; k += 4) { const c3 = viva(d[k], d[k + 1], d[k + 2], 1.5, 1.05); d[k] = c3[0]; d[k + 1] = c3[1]; d[k + 2] = c3[2]; }
    x.putImageData(aPaleta(im), 0, 0); const [g, y] = nuevo(w * 2, h * 2); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, w * 2, h * 2); return g;
  }
  let medio = null, mx = null;
  function cuadro(cv, cx) {
    const w = Math.ceil(cv.width / 2), h = Math.ceil(cv.height / 2); if (!medio || medio.width !== w || medio.height !== h) { [medio, mx] = nuevo(w, h); mx.imageSmoothingEnabled = false; }
    mx.drawImage(cv, 0, 0, w * 2, h * 2, 0, 0, w, h); mx.putImageData(aPaleta(mx.getImageData(0, 0, w, h)), 0, 0);
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.imageSmoothingEnabled = false; cx.drawImage(medio, 0, 0, w * 2, h * 2); cx.restore();
  }
  return { figura, fondo, cuadro };
})();
