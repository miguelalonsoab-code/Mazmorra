/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - MUSICA EPICA [0.27]
 * Composiciones propias para coro grave, cuernos, cuerdas, tambores y yunque. Sin archivos de audio:
 *   1. cada instrumento se "hornea" una vez en memoria [unas notas de muestra, hechas con muchas voces a la vez];
 *   2. la partitura solo dispara esas muestras, asi que suena a orquesta y gasta poco.
 * js/sonido.js manda: cuando suena, que tema y con que fuerza [0 calma, 1 pelea, 2 jefe]. */
(function () {
  "use strict";
  const HZ = 24000, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------------------------------------------------------------- instrumentos. c = contexto de horneado, s = salida, f = nota en hercios */
  function osc(c, s, f, d, { tipo = "sawtooth", g = 0.1, des = 0, vib = 0, vel = 5, t = 0 } = {}) {
    const o = c.createOscillator(), n = c.createGain(); o.type = tipo; o.frequency.value = f; o.detune.value = des; n.gain.value = g; o.connect(n); n.connect(s);
    if (vib) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = vel; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(vib, t + 0.5); l.connect(q); q.connect(o.detune); l.start(t + Math.random() * 0.2); l.stop(d); } o.start(t); o.stop(d); return n;
  }
  function filtro(c, s, tipo, f, q = 0.7, g = 1) { const b = c.createBiquadFilter(), n = c.createGain(); b.type = tipo; b.frequency.value = f; b.Q.value = q; n.gain.value = g; b.connect(n); n.connect(s); return b; }
  function soplo(c, s, d, g, t = 0) { const b = c.createBuffer(1, Math.ceil(HZ * d), HZ), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; const o = c.createBufferSource(), n = c.createGain(); o.buffer = b; n.gain.value = g; o.connect(n); n.connect(s); o.start(t); return n; }
  function env(c, s, pts) { const n = c.createGain(); n.gain.setValueAtTime(pts[0][1], 0); pts.slice(1).forEach(([t, v]) => (v < 0.001 ? n.gain.exponentialRampToValueAtTime(0.0006, t) : n.gain.linearRampToValueAtTime(v, t))); n.connect(s); return n; }
  const voces = (n, abre) => Array.from({ length: n }, (_, i) => (n < 2 ? 0 : (i / (n - 1) - 0.5) * 2 * abre + (Math.random() - 0.5) * 4));
  const INS = {
    /* hombres cantando "oh": garganta = tres formantes */
    coro: { d: 4.4, paso: 4, de: 34, a: 66, f(c, s, f, d) { const boca = c.createGain(); [[420, 5, 1], [780, 6, 0.62], [2500, 7, 0.1], [180, 1, 0.5]].forEach(([w, q, g]) => boca.connect(filtro(c, s, "bandpass", Math.max(w, f * 1.02), q, g))); voces(7, 16).forEach((v) => osc(c, boca, f, d, { g: 0.2, des: v, vib: 9 + Math.random() * 9, vel: 4.4 + Math.random() * 1.3 })); const a = filtro(c, s, "bandpass", 900, 1.2, 0.05); soplo(c, a, d, 0.5); } },
    /* voces altas "ah" para los momentos grandes */
    coroAlto: { d: 4.4, paso: 4, de: 58, a: 82, f(c, s, f, d) { const boca = c.createGain(); [[820, 4, 0.8], [1250, 5, 0.6], [2900, 7, 0.14], [f, 1.2, 0.5]].forEach(([w, q, g]) => boca.connect(filtro(c, s, "bandpass", w, q, g))); voces(6, 14).forEach((v) => osc(c, boca, f, d, { g: 0.16, des: v, vib: 13 + Math.random() * 10, vel: 5 + Math.random() })); } },
    /* cuatro cuernos: el brillo se abre despues del ataque */
    cuerno: { d: 3.6, paso: 4, de: 40, a: 76, f(c, s, f, d) { const b = filtro(c, s, "lowpass", 300, 1.1); b.frequency.setValueAtTime(f * 1.2, 0); b.frequency.linearRampToValueAtTime(Math.min(4200, f * 5.2), 0.16); b.frequency.exponentialRampToValueAtTime(Math.min(3000, f * 3.1), 0.7); voces(4, 7).forEach((v) => osc(c, b, f, d, { g: 0.2, des: v, vib: 5, vel: 4.8 })); osc(c, b, f, d, { tipo: "triangle", g: 0.24 }); } },
    cuerdas: { d: 4.4, paso: 4, de: 34, a: 86, f(c, s, f, d) { const b = filtro(c, filtro(c, s, "highpass", 130), "lowpass", Math.min(5200, 1500 + f * 3), 0.6); voces(8, 19).forEach((v) => osc(c, b, f, d, { g: 0.12, des: v, vib: 8 + Math.random() * 8, vel: 5 + Math.random() * 1.2 })); } },
    /* golpe corto de arco */
    arcos: { d: 0.5, paso: 4, de: 34, a: 78, f(c, s, f, d) { const e = env(c, s, [[0, 0.0006], [0.012, 1], [0.1, 0.55], [0.46, 0]]), b = filtro(c, e, "lowpass", Math.min(5000, 1200 + f * 5), 0.8); voces(5, 13).forEach((v) => osc(c, b, f, d, { g: 0.2, des: v })); soplo(c, filtro(c, e, "bandpass", 2600, 1, 0.12), 0.1, 0.6); } },
    arpa: { d: 1.9, paso: 4, de: 43, a: 88, f(c, s, f, d) { [[1, 0.5, 1.8], [2, 0.26, 1.1], [3, 0.13, 0.7], [4, 0.07, 0.45], [5.02, 0.04, 0.3]].forEach(([k, g, t]) => osc(c, env(c, s, [[0, 0.0006], [0.004, 1], [t, 0]]), f * k, d, { tipo: "sine", g })); soplo(c, filtro(c, env(c, s, [[0, 1], [0.03, 0]]), "bandpass", 2300, 1, 0.12), 0.05, 0.6); } },
    flauta: { d: 3, paso: 4, de: 60, a: 90, f(c, s, f, d) { osc(c, s, f, d, { tipo: "sine", g: 0.5, vib: 12, vel: 5.2 }); osc(c, s, f * 2, d, { tipo: "sine", g: 0.13, vib: 12, vel: 5.2 }); osc(c, s, f * 3, d, { tipo: "sine", g: 0.04 }); soplo(c, filtro(c, s, "bandpass", f * 2, 3, 0.16), d, 0.5); } },
    timbal: { d: 2, paso: 3, de: 33, a: 51, f(c, s, f, d) { [[1, 0.7, 1.9], [1.5, 0.35, 1.1], [1.98, 0.26, 0.8], [2.44, 0.14, 0.5]].forEach(([k, g, t]) => { const o = osc(c, env(c, s, [[0, 0.0006], [0.004, 1], [t, 0]]), f * k, d, { tipo: "sine", g }); void o; }); soplo(c, filtro(c, env(c, s, [[0, 1], [0.07, 0]]), "lowpass", 900, 0.7, 0.7), 0.1, 0.7); } },
    tambor: { d: 1.3, fijo: 1, f(c, s, _, d) { const o = c.createOscillator(), e = env(c, s, [[0, 0.0006], [0.003, 1], [0.95, 0]]); o.frequency.setValueAtTime(150, 0); o.frequency.exponentialRampToValueAtTime(56, 0.12); const g = c.createGain(); g.gain.value = 0.85; o.connect(g); g.connect(e); o.start(); o.stop(d); osc(c, env(c, s, [[0, 0.0006], [0.002, 1], [0.3, 0]]), 176, d, { tipo: "triangle", g: 0.35 }); soplo(c, filtro(c, env(c, s, [[0, 1], [0.13, 0]]), "bandpass", 520, 0.6, 1.1), 0.2, 0.9); } },
    /* parche chico, para el pulso */
    pandero: { d: 0.4, fijo: 1, f(c, s, _, d) { osc(c, env(c, s, [[0, 0.0006], [0.002, 1], [0.16, 0]]), 235, d, { tipo: "triangle", g: 0.4 }); soplo(c, filtro(c, env(c, s, [[0, 1], [0.07, 0]]), "bandpass", 1500, 0.7, 0.7), 0.1, 0.8); } },
    yunque: { d: 1.9, fijo: 1, f(c, s, _, d) { [[1180, 0.3, 1.7], [1764, 0.24, 1.3], [2930, 0.2, 0.9], [4410, 0.13, 0.5], [6230, 0.07, 0.25]].forEach(([w, g, t]) => osc(c, env(c, s, [[0, 0.0006], [0.001, 1], [t, 0]]), w, d, { tipo: "sine", g })); soplo(c, filtro(c, env(c, s, [[0, 1], [0.025, 0]]), "highpass", 3000, 0.7, 0.5), 0.05, 0.8); } },
    platillo: { d: 2.6, fijo: 1, f(c, s, _, d) { soplo(c, filtro(c, env(c, s, [[0, 0.02], [0.9, 0.5], [2.5, 0]]), "highpass", 4200, 0.7, 0.55), d, 0.7); } },
  };

  /* 0.28: voces que cantan silabas. Cada vocal es una forma de la boca [formantes]; la nota entra un poco baja y con la boca
   * cerrada, y se abre en una decima de segundo: eso la hace sonar a persona y no a organo */
  const VOCAL = { O: [[400, 5, 1], [760, 6, 0.6], [2450, 8, 0.16], [2850, 9, 0.12]], A: [[640, 5, 0.9], [1080, 6, 0.62], [2500, 8, 0.2], [2900, 9, 0.14]], U: [[320, 5, 1], [700, 7, 0.3], [2300, 8, 0.07]], E: [[480, 5, 0.9], [1650, 8, 0.32], [2450, 8, 0.2], [2900, 9, 0.1]] };
  function canta(c, s, f, d, vocal, n, { abre = 13, vib = 11, cuerpo = 0.45, sube = 1 } = {}) {
    const boca = c.createGain(), pasa = c.createBiquadFilter(); pasa.type = "lowpass"; pasa.Q.value = 0.4; pasa.frequency.setValueAtTime(420, 0); pasa.frequency.linearRampToValueAtTime(5200, 0.11); boca.connect(pasa);
    VOCAL[vocal].forEach(([w, q, g]) => { const b = filtro(c, s, "bandpass", Math.max(w * sube, f * 1.02), q, g); b.frequency.setValueAtTime(Math.max(w * sube * 0.72, f), 0); b.frequency.linearRampToValueAtTime(Math.max(w * sube, f * 1.02), 0.12); pasa.connect(b); }); pasa.connect(filtro(c, s, "lowpass", Math.max(190, f * 1.6), 0.6, cuerpo));
    voces(n, abre).forEach((v) => { const o = c.createOscillator(), g = c.createGain(), t = Math.random() * 0.018, l = c.createOscillator(), q = c.createGain(); o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.968, 0); o.frequency.exponentialRampToValueAtTime(f, 0.07 + Math.random() * 0.05); o.detune.value = v; g.gain.value = 0.9 / Math.sqrt(n) * (0.8 + Math.random() * 0.4); l.frequency.value = 4.6 + Math.random() * 1.1; q.gain.setValueAtTime(0, 0); q.gain.setValueAtTime(0, 0.28); q.gain.linearRampToValueAtTime(vib * (0.7 + Math.random() * 0.6), 0.85); l.connect(q); q.connect(o.detune); o.connect(g); g.connect(boca); o.start(t); l.start(t); o.stop(d); l.stop(d); });
    soplo(c, filtro(c, s, "bandpass", 1500, 0.8, 0.05), d, 0.4);
  }
  for (const v of ["O", "A", "U", "E"]) {
    INS["bajos" + v] = { d: 2.9, paso: 4, de: 34, a: 58, f: (c, s, f, d) => canta(c, s, f, d, v, 6, { abre: 14, cuerpo: 0.6 }) };
    INS["tenores" + v] = { d: 2.9, paso: 4, de: 46, a: 70, f: (c, s, f, d) => canta(c, s, f, d, v, 5, { abre: 12, vib: 13, sube: 1.06 }) };
    INS["solo" + v] = { d: 2.9, paso: 4, de: 42, a: 66, f: (c, s, f, d) => canta(c, s, f, d, v, 1, { vib: 20, cuerpo: 0.5 }) };
  }
  INS.murmullo = { d: 4.4, paso: 4, de: 34, a: 58, f(c, s, f, d) { const b = filtro(c, s, "lowpass", Math.max(330, f * 2.4), 0.8); voces(6, 15).forEach((v) => osc(c, b, f, d, { g: 0.2, des: v, vib: 8, vel: 4.7 })); osc(c, filtro(c, s, "bandpass", 1050, 5, 0.12), f, d, { g: 0.4 }); } };

  /* 0.29: instrumentos del estilo Mazmorra. cuerda() pulsa una cuerda de verdad [Karplus-Strong]: un soplo de ruido que da vueltas y se apaga */
  function cuerda(c, s, f, d, { brillo = 0.5, dura = 0.996, g = 1, des = 0, pua = 0.13 } = {}) {
    const w = f * Math.pow(2, des / 1200), n = Math.ceil(HZ * d), b = c.createBuffer(1, n, HZ), y = b.getChannelData(0), L = HZ / w - (0.5 - brillo * 0.45), N = Math.floor(L), fr = L - N, r = new Float32Array(N + 2), k = Math.max(1, Math.floor(N * pua)); let u = 0;
    for (let i = 0; i < r.length; i++) { u += ((Math.random() * 2 - 1) - u) * (0.35 + 0.6 * brillo); r[i] = u; } const q = r.slice(); for (let i = 0; i < r.length; i++) r[i] = q[i] - q[(i + k) % r.length];
    let p = 0, z = 0; const M = N + 2; for (let i = 0; i < n; i++) { const x = r[(p + M - N) % M] * (1 - fr) + r[(p + M - N - 1 + M) % M] * fr, v = dura * (x * (0.5 + brillo * 0.45) + z * (0.5 - brillo * 0.45)); z = x; r[p] = v; y[i] = v; p = (p + 1) % M; }
    const o = c.createBufferSource(), h = c.createGain(); o.buffer = b; h.gain.value = g; o.connect(h); h.connect(s); o.start();
  }
  const muerde = (c, s, k) => { const w = c.createWaveShaper(), v = new Float32Array(513); for (let i = 0; i < 513; i++) v[i] = Math.tanh((i / 256 - 1) * k) / Math.tanh(k); w.curve = v; w.connect(s); return w; };
  INS.laud = { d: 1.5, paso: 4, de: 45, a: 85, f(c, s, f, d) { const e = env(c, s, [[0, 1], [0.9, 0.7], [1.48, 0]]), b = filtro(c, e, "peaking", 420, 1); b.gain.value = 5; const h = filtro(c, b, "highpass", 90); cuerda(c, h, f, d, { brillo: 0.62, dura: 0.995, g: 0.6, des: -3 }); cuerda(c, h, f, d, { brillo: 0.7, dura: 0.994, g: 0.5, des: 4 }); soplo(c, filtro(c, env(c, s, [[0, 1], [0.02, 0]]), "bandpass", 2600, 1, 0.1), 0.03, 0.5); } };
  INS.bajo = { d: 1.1, paso: 3, de: 28, a: 52, f(c, s, f, d) { const e = env(c, s, [[0, 1], [0.35, 0.75], [1.08, 0]]), l = filtro(c, e, "lowpass", 1900, 0.7), m = muerde(c, l, 2.6); cuerda(c, m, f, d, { brillo: 0.45, dura: 0.997, g: 1.5 }); osc(c, l, f, d, { tipo: "triangle", g: 0.22 }); } };
  /* zanfona: tres cuerdas frotadas por una rueda, con el zumbido del puente al atacar */
  INS.zanfona = { d: 3, paso: 4, de: 50, a: 86, f(c, s, f, d) { const m = c.createGain(); [[520, 2, 0.8], [1250, 3, 0.75], [2500, 3, 0.4], [f, 1, 0.5]].forEach(([w, q, g]) => m.connect(filtro(c, s, "bandpass", w, q, g))); [-6, 5].forEach((v) => osc(c, m, f, d, { g: 0.3, des: v, vib: 5, vel: 5.5 })); osc(c, m, f / 2, d, { g: 0.16 }); osc(c, filtro(c, env(c, s, [[0, 1], [0.12, 0.25], [2.9, 0.12]]), "highpass", 2400, 0.7, 0.2), f * 2, d, { tipo: "square", g: 0.2 }); } };
  INS.violin = { d: 3, paso: 4, de: 55, a: 91, f(c, s, f, d) { const m = c.createGain(), l = filtro(c, s, "lowpass", 900, 0.8, 0.8); l.frequency.setValueAtTime(1100, 0); l.frequency.linearRampToValueAtTime(Math.min(6500, f * 7), 0.09); m.connect(l); [[480, 3, 0.45], [1050, 3, 0.35], [2700, 3, 0.3]].forEach(([w, q, g]) => m.connect(filtro(c, s, "bandpass", w, q, g))); [-4, 4].forEach((v) => osc(c, m, f, d, { g: 0.26, des: v, vib: 17, vel: 5.6 })); soplo(c, filtro(c, env(c, s, [[0, 1], [0.09, 0.2], [2.9, 0.1]]), "bandpass", 3200, 1, 0.1), d, 0.5); } };
  INS.bombo = { d: 0.5, fijo: 1, f(c, s, _, d) { const o = c.createOscillator(), e = env(c, s, [[0, 0.0006], [0.002, 1], [0.12, 0.6], [0.42, 0]]); o.frequency.setValueAtTime(190, 0); o.frequency.exponentialRampToValueAtTime(52, 0.07); o.connect(e); o.start(); o.stop(d); soplo(c, filtro(c, env(c, s, [[0, 1], [0.018, 0]]), "bandpass", 2400, 0.8, 0.5), 0.03, 0.8); osc(c, env(c, s, [[0, 0.0006], [0.002, 0.7], [0.09, 0]]), 128, d, { tipo: "triangle", g: 0.5 }); } };
  INS.caja = { d: 0.5, fijo: 1, f(c, s, _, d) { osc(c, env(c, s, [[0, 0.0006], [0.001, 1], [0.13, 0]]), 196, d, { tipo: "triangle", g: 0.55 }); osc(c, env(c, s, [[0, 0.0006], [0.001, 1], [0.08, 0]]), 311, d, { tipo: "triangle", g: 0.3 }); soplo(c, filtro(c, env(c, s, [[0, 1], [0.05, 0.4], [0.24, 0]]), "bandpass", 2900, 0.5, 0.8), 0.3, 0.8); } };
  INS.palo = { d: 0.2, fijo: 1, f(c, s, _, d) { [[930, 0.5, 0.07], [1480, 0.35, 0.05], [2310, 0.2, 0.03]].forEach(([w, g, t]) => osc(c, env(c, s, [[0, 0.0006], [0.001, 1], [t, 0]]), w, d, { tipo: "sine", g })); } };
  INS.semilla = { d: 0.14, fijo: 1, f(c, s, _, d) { soplo(c, filtro(c, env(c, s, [[0, 0.05], [0.02, 1], [0.09, 0]]), "highpass", 5200, 0.7, 0.8), d, 0.7); } };
  /* donde se sienta cada uno, de izquierda [-1] a derecha [1] */
  const LADO = { cuerno: 0.35, cuerdas: -0.25, arcos: -0.35, arpa: 0.4, flauta: 0.15, coroAlto: 0.2, pandero: 0.3, yunque: -0.4, murmullo: 0, bajos: -0.22, tenores: 0.24, laud: 0.38, zanfona: -0.3, violin: 0.18, palo: -0.45, semilla: 0.4 };
  const lado = (i) => LADO[i] || LADO[i.slice(0, -1)] || 0;
  const banco = {}, horno = {};
  const muestra = (i, m) => { const I = INS[i]; if (I.fijo) return [i, 60]; const k = Math.max(I.de, Math.min(I.a, I.de + Math.round((m - I.de) / I.paso) * I.paso)); return [i + k, k]; };
  function hornear(i, m) {
    const [k, base] = muestra(i, m); if (banco[k]) return Promise.resolve(); if (horno[k]) return horno[k]; const I = INS[i], c = new OfflineAudioContext(1, Math.ceil(HZ * I.d), HZ); I.f(c, c.destination, hz(base), I.d);
    return (horno[k] = c.startRendering().then((b) => { const d = b.getChannelData(0); let e = 0, p = 0; const n = Math.min(d.length, HZ * 0.6), de = I.d > 2.5 ? HZ * 0.4 : 0; for (let q = de; q < de + n && q < d.length; q++) e += d[q] * d[q]; for (let q = 0; q < d.length; q++) p = Math.max(p, Math.abs(d[q])); const g = I.d > 2.5 && !I.fijo ? 0.16 / Math.sqrt(e / n) : 0.7 / p; for (let q = 0; q < d.length; q++) d[q] *= g; banco[k] = b; delete horno[k]; }));
  }

  /* ---------------------------------------------------------------- partituras propias
   * A y B: 8 compases. ac = grado del acorde, mel = melodia [una letra por corchea; 0-9, a-e hacia arriba; z y x debajo; - sostiene; . calla].
   * Percusion: un signo por semicorchea. orden = que seccion suena en cada vuelta. */
  const MENOR = [0, 2, 3, 5, 7, 8, 10], DORICA = [0, 2, 3, 5, 7, 9, 10], FRIGIA = [0, 1, 3, 5, 7, 8, 10], ARMONICA = [0, 2, 3, 5, 7, 8, 11], MAYOR = [0, 2, 4, 5, 7, 9, 11];
  const TEMAS = {
    /* la bajada a las Fauces: el coro la presenta, los cuernos la levantan */
    portada: { bpm: 74, raiz: 50, esc: MENOR, A: { ac: [0, 6, 3, 0, 5, 2, 6, 0], mel: ["4---5-4-", "3---1---", "3---5-3-", "2---0---", "5---7-5-", "6---4---", "3-4-3-1-", "0-------"] }, B: { ac: [5, 6, 0, 0, 5, 6, 4, 4], mel: ["5---7-9-", "8---6-8-", "9---7---", "b---9-7-", "c---b-9-", "a---8-6-", "b---8---", "b-------"] }, tambor: "x.........x.....", timbal: "r.......5.......", pandero: "................", yunque: "................", orden: "AABA", libre: 1 },
    /* marcha de mineros: el yunque marca el paso */
    zona1: { bpm: 98, raiz: 52, esc: MENOR, A: { ac: [0, 0, 6, 6, 5, 5, 6, 0], mel: ["0-0-4-3-", "2-1-2---", "1-1-3-2-", "1---z---", "0-0-2-1-", "0-2-5---", "6-5-3-1-", "0-------"] }, B: { ac: [3, 3, 0, 0, 5, 6, 0, 4], mel: ["3-5-7---", "7-8-5---", "4-7-9---", "7-6-4---", "5-7-9-7-", "8-6-8-a-", "9---7---", "8---6---"] }, tambor: "x.......x..x....", timbal: "r.......5.....5.", pandero: "..x...x...x.x.x.", yunque: "....x.......x...", orden: "AABA" },
    /* las Criptas: lento, casi un rezo */
    zona2: { bpm: 68, raiz: 50, esc: FRIGIA, A: { ac: [0, 1, 0, 1, 5, 3, 1, 0], mel: ["0-----1-", "3---1---", "4-----5-", "3---5---", "5---7---", "7---5-3-", "3---1---", "0-------"] }, B: { ac: [3, 0, 1, 0, 3, 0, 1, 1], mel: ["7---8-7-", "4-------", "5---8---", "7-------", "a---7-5-", "9---7---", "8---5---", "1-------"] }, tambor: "x.....x.........", timbal: "r...........r...", pandero: "................", yunque: "................", orden: "ABAB", campana: 1 },
    /* los Salones de Guerra: tambores de orcos */
    zona3: { bpm: 128, raiz: 43, esc: MENOR, sube: 12, A: { ac: [0, 0, 0, 6, 0, 0, 5, 6], mel: ["0.0.0-3-", "2---0---", "0.0.0-5-", "3---1---", "4.4.4-6-", "4-3-2---", "5-5-2-0-", "1---3---"] }, B: { ac: [5, 5, 6, 6, 0, 0, 4, 4], mel: ["9---7---", "5-7-9---", "8---a---", "8-6-8---", "b---9---", "7-9-b---", "b---8---", "6-8-b---"] }, tambor: "x..x..x.x..x.xx.", timbal: "r..r..r.........", pandero: "..x..x..x.x.x..x", yunque: "............x...", orden: "AABA" },
    /* la Ciudadela: el himno de una ciudad que ya no esta */
    zona4: { bpm: 88, raiz: 50, esc: DORICA, A: { ac: [0, 3, 0, 6, 0, 3, 6, 0], mel: ["0---4---", "5-4-3---", "4-5-7---", "6---3---", "7---4-5-", "3-5-7-5-", "6-5-3-1-", "0-------"] }, B: { ac: [2, 3, 0, 0, 2, 3, 6, 6], mel: ["6---9---", "a---7---", "b---9-7-", "9-------", "9-b-d---", "c---a---", "a---8---", "6---8---"] }, tambor: "x.......x.x.....", timbal: "r...5...r...5...", pandero: "....x.......x.x.", yunque: "........x.......", orden: "ABAB" },
    /* el Nido de Ashkar */
    zona5: { bpm: 108, raiz: 48, esc: ARMONICA, A: { ac: [0, 5, 3, 4, 0, 5, 1, 4], mel: ["0---2---", "5---2---", "3---7-5-", "6---4---", "7---9---", "c---9---", "8---a---", "b---8---"] }, B: { ac: [5, 3, 0, 4, 5, 3, 4, 4], mel: ["9---c---", "a---c---", "b---9---", "8---b---", "c---9-7-", "a---7---", "6---8---", "b-------"] }, tambor: "x.....x.x.x...x.", timbal: "r.r...r...r.5.5.", pandero: "..x.x...x...x.x.", yunque: "............x...", orden: "ABAB" },
    abismo: { bpm: 62, raiz: 45, esc: FRIGIA, A: { ac: [0, 0, 1, 1, 0, 5, 1, 0], mel: ["0-------", "4---2---", "5---3---", "1-------", "7---4---", "5---9---", "8---5---", "7-------"] }, B: { ac: [1, 0, 1, 0, 5, 3, 1, 1], mel: ["8---5---", "7---4---", "a---8---", "9---7---", "c---9---", "a---7---", "8---5---", "1-------"] }, tambor: "x..x............", timbal: "r.........r.....", pandero: "................", yunque: "................", orden: "AABB", campana: 1 },
    abismo2: { bpm: 84, raiz: 43, esc: FRIGIA, A: { ac: [1, 0, 1, 0, 5, 3, 1, 1], mel: ["8---5---", "7---4---", "a---8---", "9---7---", "c---9---", "a---7---", "8---5---", "1-------"] }, B: { ac: [0, 1, 0, 1, 5, 3, 1, 0], mel: ["0-----1-", "3---1---", "4-----5-", "3---5---", "5---7---", "7---5-3-", "3---1---", "0-------"] }, tambor: "x..x..x.....x...", timbal: "r.....r...r.....", pandero: "........x.x.....", yunque: "................", orden: "ABBA" },
    /* el puesto de Tobias: flauta, laud y pandero en 6/8 */
    tienda: { bpm: 104, pasos: 12, raiz: 55, esc: MAYOR, A: { ac: [0, 3, 4, 0, 0, 5, 4, 0], mel: ["4-24-7", "7-5-3-", "6-46-8", "7--4--", "9-79-7", "9-7-5-", "8-6-4-", "7-----"] }, B: { ac: [3, 0, 3, 0, 3, 0, 4, 4], mel: ["a-9a-c", "b--9--", "a-9a-7", "9--7--", "c-ac-a", "b-9-7-", "8-98-6", "8-----"] }, tambor: "............", timbal: "............", pandero: "x...x.x...x.", yunque: "............", orden: "AABA", taberna: 1 },
  };

  /* ---------------------------------------------------------------- 0.28: CANTO ENANO. Estrofas de cuatro versos; cada verso son dos compases, una silaba por negra */
  const CANTOS = {
    /* Las puertas de Valdren */
    portada: { bpm: 86, raiz: 50, esc: MENOR, A: { ac: [0, 0, 3, 6, 5, 2, 6, 0], mel: ["0-0-2-3-", "4-3-2---", "3-3-5-5-", "3-2-1---", "5-4-5-7-", "6-5-4---", "3-2-1-z-", "0-------"] }, B: { ac: [5, 2, 3, 0, 5, 6, 4, 0], mel: ["7-7-9-7-", "6-5-4---", "5-5-7-5-", "4-2-4---", "7-8-9-7-", "8-7-6---", "4-6-4-1-", "0-------"] }, tambor: "x.......x.......", timbal: "r...............", pandero: "................", yunque: "................", libre: 1 },
    /* Canto de la forja: el martillo cae en el segundo y el cuarto tiempo */
    zona1: { bpm: 102, raiz: 47, esc: DORICA, A: { ac: [0, 0, 3, 0, 6, 6, 4, 0], mel: ["0-0-4-4-", "4-5-4---", "5-5-3-5-", "4-3-2---", "1-1-3-3-", "6-5-3---", "4-3-1-1-", "0-------"] }, B: { ac: [0, 3, 0, 6, 0, 3, 6, 0], mel: ["7-7-7-4-", "5-7-5---", "7-7-9-7-", "8-7-6---", "7-7-7-4-", "5-7-a---", "8-8-6-6-", "7-------"] }, tambor: "x.......x.......", timbal: "r.......5.......", pandero: "..x...x...x...x.", yunque: "....x.......x...", martillo: 1 },
    /* Nana de los que duermen en piedra */
    zona2: { bpm: 72, raiz: 48, esc: MENOR, A: { ac: [0, 5, 3, 0, 0, 5, 4, 0], mel: ["4-5-4-2-", "2-1-0---", "3-4-3-1-", "2-------", "4-5-7-4-", "5-4-2---", "1-2-1-z-", "0-------"] }, B: { ac: [3, 0, 5, 2, 3, 0, 4, 0], mel: ["7-7-5-3-", "4-------", "7-6-5-7-", "6-5-4---", "5-5-7-5-", "4-3-2---", "1-3-4-1-", "0-------"] }, tambor: "x.............x.", timbal: "r...............", pandero: "................", yunque: "................", campana: 1 },
    /* Martillos de guerra: verso y respuesta */
    zona3: { bpm: 122, raiz: 45, esc: MENOR, A: { ac: [0, 0, 6, 6, 0, 0, 5, 4], mel: ["0-0.0-2-", "0---....", "1-1.1-3-", "1---....", "4-4.4-5-", "4-2-0---", "5-5.5-7-", "4-------"] }, B: { ac: [5, 6, 0, 0, 5, 6, 4, 0], mel: ["7-7-9-9-", "8-8-6---", "7-9-7-4-", "4-------", "9-9-7-9-", "a-8-6---", "8-6-4-6-", "7-------"] }, tambor: "x..x..x.x..x.xx.", timbal: "r..r..r.........", pandero: "..x..x..x.x.x..x", yunque: "............x..." },
    /* Himno de la Ciudadela: en mayor, orgulloso */
    zona4: { bpm: 90, raiz: 48, esc: MAYOR, A: { ac: [0, 3, 0, 4, 5, 3, 4, 0], mel: ["0-2-4-4-", "5-4-3---", "4-4-2-0-", "1-------", "5-4-5-7-", "5-4-3---", "4-3-1-1-", "0-------"] }, B: { ac: [5, 2, 3, 0, 3, 0, 4, 0], mel: ["7-7-9-7-", "6-5-4---", "5-5-7-5-", "4-5-7---", "a-9-7-5-", "9-8-7---", "8-7-6-4-", "7-------"] }, tambor: "x.......x.x.....", timbal: "r.......5.......", pandero: "....x.......x.x.", yunque: "............x..." },
    /* El carcelero de la grieta */
    zona5: { bpm: 106, raiz: 45, esc: ARMONICA, A: { ac: [0, 5, 3, 4, 0, 5, 4, 0], mel: ["0-0-2-4-", "5-4-2---", "3-3-5-7-", "6-5-4---", "7-7-9-7-", "9-7-5---", "8-6-4-6-", "7-------"] }, B: { ac: [3, 0, 3, 4, 5, 3, 4, 4], mel: ["a-a-7-a-", "b-9-7---", "a-9-7-5-", "6-8-b---", "c-b-9-7-", "a-7-5---", "6-8-b-8-", "b-------"] }, tambor: "x.....x.x.x...x.", timbal: "r.r...r...r.5.5.", pandero: "..x.x...x...x.x.", yunque: "............x..." },
    /* Donde no llega la luz */
    abismo: { bpm: 66, raiz: 43, esc: FRIGIA, A: { ac: [0, 1, 0, 1, 5, 3, 1, 0], mel: ["0-0-2-0-", "1-2-3---", "4-4-2-4-", "3-2-1---", "5-4-5-7-", "7-5-3---", "3-2-1-1-", "0-------"] }, B: { ac: [1, 0, 1, 0, 3, 5, 1, 0], mel: ["8-8-5-8-", "7-5-4---", "5-5-8-5-", "4-3-2---", "7-7-a-7-", "9-7-5---", "5-3-1-3-", "0-------"] }, tambor: "x..x............", timbal: "r.........r.....", pandero: "................", yunque: "................", campana: 1 },
    abismo2: { bpm: 84, raiz: 45, esc: FRIGIA, A: { ac: [1, 0, 1, 0, 3, 5, 1, 0], mel: ["8-8-5-8-", "7-5-4---", "5-5-8-5-", "4-3-2---", "7-7-a-7-", "9-7-5---", "5-3-1-3-", "0-------"] }, B: { ac: [0, 1, 0, 1, 5, 3, 1, 0], mel: ["7-7-9-7-", "8-9-a---", "b-b-9-b-", "a-9-8---", "c-b-c-9-", "a-7-5---", "5-3-1-1-", "0-------"] }, tambor: "x..x..x.....x...", timbal: "r.....r...r.....", pandero: "........x.x.....", yunque: "................" },
    /* Otra ronda, Tobias: cancion de taberna en 6/8 */
    tienda: { bpm: 100, pasos: 12, raiz: 50, esc: MAYOR, A: { ac: [0, 0, 3, 0, 3, 0, 4, 0], mel: ["0-02-4", "4-42--", "5-53-5", "4--2--", "5-57-5", "4-42-0", "1-14-1", "0-----"] }, B: { ac: [3, 0, 3, 4, 3, 0, 4, 0], mel: ["7-75-7", "4-47--", "7-75-7", "6--4--", "a-a7-5", "7-74-2", "1-16-4", "0-----"] }, tambor: "............", timbal: "............", pandero: "x...x.x...x.", yunque: "............", taberna: 1 },
  };

  /* ---------------------------------------------------------------- 0.29: MAZMORRA. Musica para jugar: gancho corto, ritmo claro y sin voces.
   * laud y bajo: un signo por semicorchea, nota contada desde el acorde [. calla]. mas = octava de la melodia. El gancho descansa una de cada cuatro vueltas para no cansar */
  const RITMOS = {
    portada: { bpm: 96, raiz: 50, esc: DORICA, mas: 12, A: { ac: [0, 0, 6, 3, 0, 0, 6, 0], mel: ["4-574-2-", "0-2-4---", "3-4-6-4-", "5---3---", "7-9-7-5-", "4-2-4---", "3-2-1-z-", "0-------"] }, B: { ac: [3, 6, 0, 0, 3, 6, 0, 0], mel: ["7-9-a-9-", "8---6---", "9-7-4-7-", "9-------", "a-9-7-5-", "6-8-a-8-", "7-5-4-2-", "4-------"] }, laud: "0.4.7.4.2.4.7.4.", bajo: "0.....0.4...0...", bombo: "x.....x...x.....", caja: "....x.......x...", palo: "................", libre: 1 },
    /* Pico y pala */
    zona1: { bpm: 112, raiz: 52, esc: MENOR, mas: 12, A: { ac: [0, 0, 6, 6, 3, 3, 4, 0], mel: ["0.24--20", "4-2-0---", "1.35--31", "3-1-z---", "3.57--53", "5-3-5---", "4.68--64", "7-4-2-0-"] }, B: { ac: [5, 6, 0, 0, 5, 6, 0, 0], mel: ["7-7.9-7-", "8-6-3---", "4.7.9-7-", "7-------", "9-7.5-7-", "8-a-8-6-", "7.42.0.2", "4-------"] }, laud: "0..4..7.0..4.7.4", bajo: "0.00..0.0.00..4.", bombo: "x..x..x...x.....", caja: "....x.......x..x", palo: "..x...x...x...x.", yunque: "....x.......x..." },
    /* Huesos que andan */
    zona2: { bpm: 94, raiz: 50, esc: FRIGIA, mas: 12, A: { ac: [0, 1, 0, 1, 5, 3, 1, 0], mel: ["0--0--1-", "3---1---", "4--4--5-", "5---3---", "7--7--5-", "5---3---", "1--3--1-", "0-------"] }, B: { ac: [1, 0, 1, 0, 3, 0, 1, 0], mel: ["8---5-8-", "7---4---", "a-8-5-3-", "4-------", "7-a-c-a-", "b---9---", "8-a-8-5-", "7-------"] }, laud: "0..4..0...4.2...", bajo: "0.....0...4.....", bombo: "x.....x.........", caja: "............x...", palo: "x.xx..x.x.xx.x..", lead: "zanfona" },
    /* Estampida */
    zona3: { bpm: 138, raiz: 45, esc: MENOR, mas: 12, A: { ac: [0, 0, 0, 6, 0, 0, 5, 6], mel: ["0.0.2.0.", "4-2-0---", "0.0.4.2.", "3---1---", "7.7.9.7.", "7-4-2---", "5.5.7.5.", "6---8---"] }, B: { ac: [5, 5, 6, 6, 0, 0, 4, 4], mel: ["7-9-c---", "c-b-9---", "a---8---", "6-8-a---", "9-b-9---", "7---4---", "8---6---", "4---b---"] }, laud: "0.000.000.004.2.", bajo: "0.000.000.000.4.", bombo: "x.xxx.xxx.xxx.x.", caja: "....x.......x...", palo: "................", lead: "zanfona" },
    /* Ciudad sin nadie */
    zona4: { bpm: 106, raiz: 48, esc: DORICA, mas: 12, A: { ac: [0, 3, 6, 0, 0, 3, 6, 4], mel: ["4---7-4-", "5---3-5-", "6-4-3-1-", "2---4---", "7---9-7-", "a---7---", "8-6-3-6-", "4---6---"] }, B: { ac: [2, 3, 0, 0, 2, 6, 4, 4], mel: ["9-b-9-6-", "a---7---", "9-7-4-7-", "9-------", "b---9-b-", "a---8---", "b-8-6-8-", "b-------"] }, laud: "0.2.4.7.4.2.4.7.", bajo: "0..0..0.0..0.4..", bombo: "x..x..x.x.......", caja: "....x.......x.xx", palo: "................" },
    /* Ashkar despierta */
    zona5: { bpm: 126, raiz: 45, esc: ARMONICA, mas: 12, A: { ac: [0, 5, 3, 4, 0, 5, 3, 4], mel: ["0--2--4-", "5---2---", "3--5--7-", "6---4---", "7--9--b-", "c---9---", "a--7--5-", "6---8---"] }, B: { ac: [5, 3, 0, 4, 5, 3, 4, 0], mel: ["c--b--9-", "a---7---", "b--9--7-", "8---6---", "9--c--9-", "a---c---", "b--8--6-", "7-------"] }, laud: "0..4..7.4..2..4.", bajo: "0.00.00.0.00.04.", bombo: "x.x..x..x.x..x..", caja: "....x.......x...", palo: "................" },
    abismo: { bpm: 86, raiz: 43, esc: FRIGIA, mas: 12, A: { ac: [0, 0, 1, 1, 0, 0, 1, 0], mel: ["0---....", "....4-2-", "3---1---", "........", "7---....", "..4-2-0-", "1-3-5---", "4-------"] }, B: { ac: [1, 0, 3, 1, 1, 0, 1, 0], mel: ["8---a---", "9---7---", "7-a-7-5-", "5---3---", "5-8-a---", "b---9---", "8-5-3-1-", "0-------"] }, laud: "0.....4...1.....", bajo: "0.....0.......1.", bombo: "x.....x...x.....", caja: "............x...", palo: "......x.......x.", lead: "zanfona" },
    abismo2: { bpm: 118, raiz: 45, esc: FRIGIA, mas: 12, A: { ac: [0, 1, 0, 1, 0, 1, 3, 1], mel: ["0.0.4.2.", "3-1-5---", "7.7.4.2.", "1-3-1---", "7.7.9.7.", "8-a-8---", "7-5-3-5-", "5-3-1---"] }, B: { ac: [5, 3, 1, 0, 5, 3, 1, 0], mel: ["c---9---", "a---7---", "8---5---", "7---4---", "9-c-9---", "7-a-c---", "a-8-5-8-", "7-------"] }, laud: "0.4.0.4.1.4.0.2.", bajo: "0.0.00.00.0.001.", bombo: "x...x.x.x...x.x.", caja: "....x.......x..x", palo: "................" },
    /* Tobias regatea */
    tienda: { bpm: 104, raiz: 53, esc: MAYOR, mas: 12, tranquila: 1, A: { ac: [0, 3, 0, 4, 0, 3, 4, 0], mel: ["4-5-7-5-", "5-3-0---", "2-4-2-0-", "1-------", "4-5-7-9-", "a-9-7---", "6-4-1-4-", "0-------"] }, B: { ac: [3, 0, 3, 4, 3, 0, 4, 0], mel: ["a---7-a-", "9---7---", "5-7-a-9-", "8---6---", "a---c-a-", "b---9-7-", "6-8-6-4-", "7-------"] }, laud: "0...4.7...4.2.4.", bajo: "0.......4.......", bombo: "................", caja: "................", palo: "....x..x....x...", lead: "flauta" },
  };
  const grado = (p, g) => { const n = p.esc.length, o = Math.floor(g / n); return p.raiz + p.esc[g - o * n] + 12 * o; };
  const valor = (c) => (c === "z" ? -1 : c === "x" ? -2 : c >= "a" ? c.charCodeAt(0) - 87 : +c);
  const PLANO = ["voz", "cuernos", "grande", "todos"]; /* quien lleva la melodia en cada vuelta de 8 compases */

  /* ---------------------------------------------------------------- tocar. a = { p, i, fuerza, suave, g, eco, C } */
  function dispara(a, i, m, t, d, g, { at = 0.02, sale = 0.12, r = 0.35 } = {}) {
    const [k, base] = muestra(i, m), b = banco[k]; if (!b) { hornear(i, m); return; } const C = a.C, o = C.createBufferSource(), n = C.createGain(), v = g; o.buffer = b; if (!INS[i].fijo) o.playbackRate.value = Math.pow(2, (m - base) / 12);
    const max = b.duration / o.playbackRate.value - 0.02, dur = Math.min(d, max - sale); n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(v, t + at); if (d < 90) { n.gain.setValueAtTime(v, t + Math.max(at, dur)); n.gain.linearRampToValueAtTime(0.0001, t + Math.max(at, dur) + sale); }
    let sale0 = n; if (lado(i) && C.createStereoPanner) { sale0 = C.createStereoPanner(); sale0.pan.value = lado(i); n.connect(sale0); } o.connect(n); sale0.connect(a.g); if (r) { const e = C.createGain(); e.gain.value = r; n.connect(e); e.connect(a.eco); } o.start(t); o.stop(t + Math.min(max, dur + sale + 0.05));
  }
  const golpe = (a, i, t, g, m = 60, r = 0.3) => dispara(a, i, m, t, 99, g, { at: 0.001, r });
  function paso(a, t, seg) {
    const p = a.p, P = p.pasos || 16; if (a.salta && a.i % P === 0) { a.i = P * 16; a.salta = false; } /* llega el jefe: directo a la parte grande */
    const i = a.i % P, n = Math.floor(a.i / P), c = n % 8, v = Math.floor(n / 8), S = p[p.orden[v % p.orden.length]], quien = PLANO[v % 4], f = a.suave ? 0 : a.fuerza, ac = S.ac[c], cp = seg * P, sube = p.sube || 0, B = p.orden[v % p.orden.length] === "B";
    if (p.taberna) { taberna(a, t, seg, i, c, S, ac, cp, v); a.i++; return; }
    /* acordes: quinta abierta abajo [suena a piedra], tercera solo en las cuerdas */
    if (i === 0) {
      const b = grado(p, ac) - 12 + sube, lleno = (f ? 1 : 0.8) * (quien === "cuernos" ? 1 : 0.5); /* si el coro canta la melodia, el de fondo se aparta */
      if (!a.suave) { dispara(a, "coro", b, t, cp, 0.42 * lleno, { at: 0.22, sale: 0.4, r: 0.5 }); dispara(a, "coro", grado(p, ac + 4) - 12 + sube, t, cp, 0.3 * lleno, { at: 0.26, sale: 0.4, r: 0.5 }); }
      dispara(a, "cuerdas", b - (b > 45 ? 12 : 0), t, cp, 0.34, { at: 0.12, sale: 0.35 }); [2, 4].forEach((k) => dispara(a, "cuerdas", grado(p, ac + k) + sube, t, cp, a.suave ? 0.2 : 0.16, { at: 0.3, sale: 0.4 }));
      if (f && (B || f === 2)) { dispara(a, "coroAlto", grado(p, ac + 4) + 12 + sube, t, cp, f === 2 ? 0.2 : 0.14, { at: 0.3, sale: 0.5, r: 0.7 }); dispara(a, "coroAlto", grado(p, ac + 2) + 12 + sube, t, cp, f === 2 ? 0.16 : 0.1, { at: 0.35, sale: 0.5, r: 0.7 }); }
      if (f && c === 7) dispara(a, "platillo", 60, t + cp - 0.95, 99, 0.22, { at: 0.01 }); if (p.campana && c % 4 === 0) golpe(a, "yunque", t, 0.05, 60, 0.9);
    }
    /* melodia */
    if (i % 2 === 0) {
      const m = S.mel[c], k = i / 2, x = m[k];
      if (x !== "." && x !== "-") {
        let l = 1; while (m[k + l] === "-") l++; const g = grado(p, valor(x)) + sube, d = seg * 2 * l * 0.94;
        if (a.suave) { dispara(a, v % 2 ? "arpa" : "flauta", g + 12, t, v % 2 ? 99 : d, 0.3, { at: v % 2 ? 0.003 : 0.06, r: 0.6 }); if (k === 0) dispara(a, "cuerdas", g, t, cp, 0.12, { at: 0.3, sale: 0.4 }); }
        else {
          if (quien !== "cuernos") { const w = g > 62 ? g - 12 : g; dispara(a, "coro", w, t, d, f ? 0.72 : 0.6, { at: 0.07, sale: 0.16, r: 0.45 }); if (w - 12 >= 38) dispara(a, "coro", w - 12, t, d, f ? 0.4 : 0.3, { at: 0.07, sale: 0.16, r: 0.4 }); }
          if (quien !== "voz" || f === 2) { const w = g > 74 ? g - 12 : g < 48 ? g + 12 : g; dispara(a, "cuerno", w, t, d, f ? 0.6 : 0.3, { at: 0.03, sale: 0.14, r: 0.5 }); if (f && (l > 1)) dispara(a, "cuerno", w - 12, t, d, 0.26, { at: 0.03, sale: 0.14, r: 0.4 }); }
          if (f && (quien === "grande" || quien === "todos")) dispara(a, "cuerdas", g + 12 > 84 ? g : g + 12, t, d, 0.36, { at: 0.05, sale: 0.16, r: 0.4 });
        }
      }
    }
    if (a.suave) { if (i % 4 === 2) dispara(a, "arpa", grado(p, ac + [0, 4, 7, 2][(i - 2) / 4]) + sube, t, 99, 0.2, { at: 0.003, r: 0.6 }); a.i++; return; }
    if (!f) { if (p.libre ? p.timbal[i] !== "." : i === 0 && c % 2 === 0) golpe(a, "timbal", t, 0.4, bajo(grado(p, p.timbal[i] === "5" ? ac + 4 : ac)), 0.5); if (p.libre && p.tambor[i] === "x") golpe(a, "tambor", t, 0.26, 60, 0.5); if (i % 4 === 2 && c % 2) dispara(a, "arpa", grado(p, ac + [0, 2, 4, 2][(i - 2) / 4]) + sube, t, 99, 0.13, { at: 0.003, r: 0.7 }); a.i++; return; }
    percusion(a, t, p, i, P, c, ac, f, 1, sube); a.i++;
  }
  /* pelea: arcos en corcheas [semicorcheas con jefe] y tambores. q = fuerza */
  function percusion(a, t, p, i, P, c, ac, f, q, sube) {
    if (i % 2 === 0 || f === 2) dispara(a, "arcos", grado(p, ac + [0, 0, 4, 0, 2, 0, 4, 2][Math.floor(i / 2) % 8]) - 12 + sube + (i % 2 ? 12 : 0), t, 99, q * (i % 4 === 0 ? 0.42 : i % 2 ? 0.18 : 0.28), { at: 0.002, r: 0.18 });
    if (p.tambor[i] === "x") golpe(a, "tambor", t, q * (i === 0 ? 0.62 : 0.46)); if (f === 2 && i % 4 === 2 && c % 2) golpe(a, "tambor", t, 0.34);
    if (p.timbal[i] !== ".") golpe(a, "timbal", t, 0.42, bajo(grado(p, p.timbal[i] === "5" ? ac + 4 : ac)));
    if (p.pandero[i] === "x" || (f === 2 && i % 2 === 0)) golpe(a, "pandero", t, i % 4 ? 0.13 : 0.2, 60, 0.15); if (p.yunque[i] === "x") golpe(a, "yunque", t, 0.13, 60, 0.5);
    if (c === 7 && i >= P - 6) golpe(a, "tambor", t, 0.2 + (i - P + 6) * 0.06); /* redoble antes de repetir */
  }

  /* cada estrofa suma gente: una voz sola, los bajos, las cuatro voces, y al final la sala entera */
  const ESTROFAS = [["A", "sola"], ["A", "bajos"], ["B", "cuatro"], ["A", "cuatro+"], ["B", "todos"]], PELEA = ["bajos", "cuatro", "todos", "cuatro+", "todos"];
  const SILABAS = "OAUOEOAOUAOEAOUO"; /* no dicen nada: suenan a un idioma viejo */
  /* las dos notas del acorde que quedan debajo de la melodia: armonia cerrada, todos con la misma silaba */
  function debajo(p, ac, g) { const v = []; for (let o = -2; o < 4 && v.length < 40; o++) [0, 2, 4].forEach((k) => v.push(grado(p, ac + k + 7 * o))); return v.filter((x) => x <= g - 3).sort((x, y) => y - x).slice(0, 2); }
  function canto(a, t, seg) {
    const p = a.p, P = p.pasos || 16; if (a.salta && a.i % P === 0) { a.i = P * 16; a.salta = false; a.corta = true; }
    const i = a.i % P, n = Math.floor(a.i / P), c = n % 8, v = Math.floor(n / 8) % 5, f = p.taberna ? 0 : a.fuerza, [sec, calma] = ESTROFAS[v], modo = f && !a.voz ? PELEA[v] : calma, S = p[sec], ac = S.ac[c], cp = seg * P, lleno = modo[0] === "c" || modo === "todos", grande = modo === "todos" || modo === "cuatro+", az = () => Math.random() * 0.016;
    const raiz = () => { let m = grado(p, ac); while (m > 45) m -= 12; while (m < 34) m += 12; return m; };
    if (a.voz && !a.espia && (!a.src || a.corta || (i === 0 && n % 40 === 0))) { suenaVoz(a, t, (a.i % (P * 40)) * seg); a.corta = false; } else if (a.inicio === undefined) a.inicio = t - (a.i % (P * 40)) * seg;
    if (i === 0) {
      const b = raiz(); if (!lleno) { dispara(a, "murmullo", b, t, cp, modo === "sola" ? 0.4 : 0.3, { at: 0.25, sale: 0.4, r: 0.6 }); dispara(a, "murmullo", grado(p, ac + 4) - (grado(p, ac + 4) > 57 ? 12 : 0), t, cp, 0.24, { at: 0.3, sale: 0.4, r: 0.6 }); }
      if (grande || f) { dispara(a, "cuerdas", b, t, cp, 0.24, { at: 0.12, sale: 0.35 }); [2, 4].forEach((k) => dispara(a, "cuerdas", grado(p, ac + k) + 12, t, cp, grande ? 0.13 : 0.08, { at: 0.3, sale: 0.4 })); }
      if (p.campana && c % 4 === 0) golpe(a, "yunque", t, 0.05, 60, 0.9); if (f && c === 7) dispara(a, "platillo", 60, t + cp - 0.95, 99, 0.2, { at: 0.01 });
    }
    if (i % 2 === 0) {
      const m = S.mel[c], k = i / 2, x = m[k];
      if (x !== "." && x !== "-") {
        let l = 1; while (m[k + l] === "-") l++; const g = grado(p, valor(x)), fin = c % 2 && l > 2, d = seg * 2 * l * (fin ? 0.8 : 0.96), V = fin ? (c % 4 === 1 ? "A" : "O") : SILABAS[(c * 4 + (k >> 1) + v * 3) % 16], o = { at: 0.03, sale: fin ? 0.3 : 0.09, r: 0.5 }, acento = k === 0 ? 1.1 : 1;
        if (a.voz) { if (modo === "todos") dispara(a, "cuerno", g < 48 ? g + 12 : g, t, d, 0.2, { at: 0.03, sale: 0.14, r: 0.5 }); if (grande) dispara(a, "cuerdas", g + 12, t, d, 0.16, { at: 0.06, sale: 0.16 }); }
        else if (modo === "sola") dispara(a, "solo" + V, g, t + az(), d, 0.62 * acento, { ...o, r: 0.7 });
        else if (modo === "bajos") { dispara(a, "bajos" + V, g > 57 ? g - 12 : g, t + az(), d, 0.7 * acento, o); if (g > 57) dispara(a, "tenores" + V, g, t + az(), d, 0.3, o); else if (g - 12 >= 34) dispara(a, "bajos" + V, g - 12, t + az(), d, 0.36, o); }
        else {
          const [s1, s2] = debajo(p, ac, g), q = modo === "todos" ? 1.08 : 1; dispara(a, "tenores" + V, g, t + az(), d, 0.6 * acento * q, o); if (s1) dispara(a, (s1 > 52 ? "tenores" : "bajos") + V, s1, t + az(), d, 0.36 * q, o); if (s2 && s2 > raiz() + 2) dispara(a, "bajos" + V, s2, t + az(), d, 0.34 * q, o); dispara(a, "bajos" + V, raiz(), t + az(), d, 0.52 * q, o);
          if (modo === "todos") { if (g + 12 <= 80) dispara(a, "coroAlto", g + 12, t, d, 0.2, { at: 0.06, sale: 0.2, r: 0.7 }); dispara(a, "cuerno", g < 48 ? g + 12 : g, t, d, 0.26, { at: 0.03, sale: 0.14, r: 0.5 }); } if (grande) dispara(a, "cuerdas", g + 12, t, d, 0.2, { at: 0.06, sale: 0.16 });
        }
      }
    }
    if (p.taberna) { if (i % 2 === 0) dispara(a, "arpa", grado(p, ac + [0, 4, 7, 4, 2, 4][i / 2]) - (i ? 0 : 12), t, 99, i % 6 ? 0.16 : 0.28, { at: 0.003, r: 0.3 }); if (p.pandero[i] === "x" && v) golpe(a, "pandero", t, i ? 0.12 : 0.24, 60, 0.15); if (lleno && (i === 0 || i === 6)) golpe(a, "tambor", t, i ? 0.12 : 0.2); a.i++; return; }
    if (!f) { if (p.martillo && p.yunque[i] === "x") golpe(a, "yunque", t, v ? 0.09 : 0.06, 60, 0.7); if (v && p.tambor[i] === "x") golpe(a, "tambor", t, i ? 0.12 : 0.22, 60, 0.4); if (v > 1 && i === 0) golpe(a, "timbal", t, 0.28, bajo(grado(p, ac)), 0.5); if (modo === "cuatro+" && i % 4 === 0) dispara(a, "arpa", grado(p, ac + [0, 2, 4, 7][i / 4]) + 12, t, 99, 0.15, { at: 0.003, r: 0.6 }); a.i++; return; }
    percusion(a, t, p, i, P, c, ac, f, 0.8, 0); a.i++;
  }

  /* Mazmorra: lo mismo suena en calma y en pelea, pero se van sumando capas. v = vuelta de 8 compases */
  function juego(a, t, seg) {
    const p = a.p, P = 16; if (a.salta && a.i % P === 0) { a.i = P * 16; a.salta = false; }
    const i = a.i % P, n = Math.floor(a.i / P), c = n % 8, v = Math.floor(n / 8) % 6, S = p["ABA"[[0, 0, 1, 2, 1, 0][v]]], f = p.tranquila ? 0 : a.fuerza, ac = S.ac[c], cp = seg * P, reposo = v === 3, lead = p.lead || "violin", baja = (m) => { while (m > 47) m -= 12; while (m < 30) m += 12; return m; }, nota = (k) => grado(p, ac + k), hum = () => 0.86 + Math.random() * 0.2;
    if (i === 0) {
      const b = baja(nota(0)); if (!f) dispara(a, "cuerdas", b + (b < 38 ? 12 : 0), t, cp, 0.27, { at: 0.3, sale: 0.5, r: 0.5 }); if (!f || v > 1) [2, 4].forEach((k) => dispara(a, "cuerdas", nota(k) + (p.raiz < 48 ? 12 : 0), t, cp, f ? 0.12 : 0.1, { at: 0.25, sale: 0.4 }));
      if (f === 2) { [0, 4].forEach((k) => dispara(a, "cuerno", nota(k), t, Math.min(cp, seg * 6), 0.24, { at: 0.02, sale: 0.2, r: 0.4 })); if (c % 2 === 0) golpe(a, "timbal", t, 0.4, bajo(nota(0)), 0.4); } if (f && c === 7) dispara(a, "platillo", 60, t + cp - 0.95, 99, 0.17, { at: 0.01 });
    }
    const L = p.laud[i], B = p.bajo[i];
    if (L !== ".") dispara(a, "laud", nota(+L) + (p.raiz < 48 ? 12 : 0), t + Math.random() * 0.006, 99, (f ? 0.3 : 0.58) * (i % 4 ? 0.75 : 1) * hum(), { at: 0.001, r: f ? 0.18 : 0.4 });
    if (B !== "." && (f || i % 8 === 0)) dispara(a, "bajo", baja(nota(+B)), t, f ? seg * 1.7 : 99, f ? 0.62 : 0.48, { at: 0.002, sale: 0.05, r: 0.06 });
    if (i % 2 === 0 && !reposo && (f || v % 2 || p.tranquila || p.libre)) { /* en calma el gancho solo pasa de vez en cuando */
      const m = S.mel[c], k = i / 2, x = m[k]; if (x !== "." && x !== "-") {
        let l = 1; while (m[k + l] === "-") l++; const g = grado(p, valor(x)) + p.mas, d = seg * 2 * l * (l > 1 ? 0.92 : 0.7), o = { at: 0.02, sale: 0.09, r: 0.32 };
        if (!f) dispara(a, p.tranquila || p.libre ? lead : "flauta", g < 60 ? g + 12 : g, t, d, 0.34, { ...o, at: 0.04, r: 0.55 }); else { dispara(a, lead, g, t, d, 0.5, o); if (v === 1 || v > 3) dispara(a, lead === "violin" ? "zanfona" : "violin", g + (lead === "violin" ? -12 : 12) > 91 ? g : g + (lead === "violin" ? -12 : 12), t, d, 0.3, o); if (f === 2) dispara(a, "cuerno", g > 74 ? g - 12 : g, t, d, 0.34, o); }
      }
    }
    if (p.palo[i] === "x") golpe(a, "palo", t, (f ? 0.17 : 0.1) * hum(), 60, 0.35); if (p.yunque && p.yunque[i] === "x") golpe(a, "yunque", t, f ? 0.09 : 0.035, 60, 0.5);
    if (f) {
      if (p.bombo[i] === "x" || (f === 2 && i % 4 === 0)) golpe(a, "bombo", t, i % 4 ? 0.46 : 0.62, 60, 0.05); if (p.caja[i] === "x") golpe(a, "caja", t, (i % 4 ? 0.2 : 0.42) * hum(), 60, 0.22); if (i % 2 === 0 || f === 2) golpe(a, "semilla", t, (i % 4 === 2 ? 0.16 : 0.09) * hum(), 60, 0.05);
      if (f === 2) dispara(a, "arcos", nota([0, 0, 4, 0, 2, 0, 4, 2][Math.floor(i / 2) % 8]) + (i % 2 ? 12 : 0), t, 99, i % 4 ? 0.13 : 0.24, { at: 0.002, r: 0.15 }); if (reposo && i % 4 === 0) golpe(a, "tambor", t, 0.3); if (c === 7 && i > 9) golpe(a, i % 2 ? "caja" : "tambor", t, 0.12 + (i - 9) * 0.045);
    } else if (!p.tranquila && i % 8 === 4) golpe(a, "semilla", t, 0.07, 60, 0.3);
    a.i++;
  }
  function taberna(a, t, seg, i, c, S, ac, cp, v) {
    const p = a.p; if (i % 2 === 0) { const m = S.mel[c], k = i / 2, x = m[k]; if (x !== "." && x !== "-") { let l = 1; while (m[k + l] === "-") l++; dispara(a, "flauta", grado(p, valor(x)) + 12, t, seg * 2 * l * 0.9, 0.3, { at: 0.03, sale: 0.08, r: 0.35 }); if (v % 2) dispara(a, "arpa", grado(p, valor(x)), t, 99, 0.24, { at: 0.003 }); } dispara(a, "arpa", grado(p, ac + [0, 4, 7, 4, 2, 4][i / 2]) - (i ? 0 : 12), t, 99, i % 6 ? 0.2 : 0.34, { at: 0.003, r: 0.3 }); }
    if (i === 0) { dispara(a, "cuerdas", grado(p, ac) - 12, t, cp, 0.2, { at: 0.1, sale: 0.3 }); if (v % 4 === 3) dispara(a, "coro", grado(p, ac), t, cp, 0.22, { at: 0.15, sale: 0.3 }); } if (p.pandero[i] === "x") golpe(a, "pandero", t, i ? 0.12 : 0.22, 60, 0.15);
  }
  const bajo = (m) => { while (m > 50) m -= 12; while (m < 34) m += 12; return m; };

  /* hornea lo que el tema necesita, recorriendo la partitura sin tocarla. Primero lo de la primera vuelta */
  const hecho = {};
  const partitura = (id, estilo) => (estilo === "enano" ? CANTOS : estilo === "mazmorra" ? RITMOS : TEMAS)[id], TOCA = { enano: canto, mazmorra: juego };
  function preparar(id, estilo, todo = true) {
    if (estilo !== "enano") { const h = cocina(id, estilo, null); return todo ? h.dos : h.uno; }
    return vozDe(id).then((v) => { const h = cocina(id, estilo, v); return (todo ? h.dos : h.uno).then(() => v); });
  }
  function cocina(id, estilo, voz) {
    const k = id + "|" + estilo + (voz ? "|voz" : ""); if (!hecho[k]) {
      const p = partitura(id, estilo), pide = new Map(), a = { p, voz, i: 0, suave: estilo === "tranquila", fuerza: 0, espia: 1 }, D = disparaCon, P = p.pasos || 16; let base = 0; disparaCon = (_, i, m) => { const q = muestra(i, m)[0]; if (!pide.has(q)) pide.set(q, [i, m]); };
      const lee = (de, n) => { for (const f of a.suave ? [0] : [0, 1, 2]) { a.fuerza = f; a.i = de * P; for (let q = 0; q < n * P; q++) (TOCA[estilo] || paso)(a, 0, 0.1); } };
      try { lee(0, 16); base = pide.size; lee(16, TOCA[estilo] ? 32 : 16); } finally { disparaCon = D; }
      const l = [...pide.values()], cuece = async (x) => { for (const [i, m] of x) await hornear(i, m); }, uno = cuece(l.slice(0, base)); hecho[k] = { uno, dos: uno.then(() => cuece(l.slice(base))) }; hecho[k].dos.catch(() => { delete hecho[k]; });
    }
    return hecho[k];
  }
  let disparaCon = null;
  const original = dispara; dispara = function (a, ...r) { return a.espia ? disparaCon(a, ...r) : original(a, ...r); }; // eslint-disable-line no-func-assign

  /* sala grande: tres segundos de eco */
  function sala(C, salida) {
    const n = C.sampleRate, l = Math.floor(n * 2.8), im = C.createBuffer(2, l, n); for (let k = 0; k < 2; k++) { const q = im.getChannelData(k); let y = 0; for (let i = 0; i < l; i++) { const u = i / l; y += ((Math.random() * 2 - 1) - y) * (0.5 - 0.35 * u); q[i] = i < n * 0.018 ? 0 : y * Math.pow(1 - u, 2.6); } }
    const e = C.createGain(), v = C.createConvolver(); v.buffer = im; e.gain.value = 0.85; e.connect(v); v.connect(salida); return e;
  }

  /* ---------------------------------------------------------------- 0.29: los cantos con letra. voces/<tema>.js trae la grabacion del coro en texto [asi tambien abre sin servidor].
   * Se guarda una sola en memoria. Si no llega, el coro canta silabas como en la 0.28 */
  const PRE = 0.5; let vozActual = null; const llega = {};
  window.MD_VOZ = (id, b64) => { if (llega[id]) llega[id](b64); };
  function vozDe(id) {
    if (vozActual && vozActual.id === id) return vozActual.lista;
    const lista = new Promise((ok, no) => { const e = document.createElement("script"), fin = (q, x) => { clearTimeout(r); delete llega[id]; e.remove(); q(x); }, r = setTimeout(() => fin(no, new Error("tarda")), 20000); llega[id] = (b) => fin(ok, b); e.onerror = () => fin(no, new Error("sin voces")); e.src = `voces/${id}.js`; document.head.appendChild(e); })
      .then((b64) => { const t = atob(b64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); const c = new OfflineAudioContext(2, 1, HZ); return new Promise((ok, no) => { const p = c.decodeAudioData(u.buffer, ok, no); if (p && p.catch) p.catch(no); }); })
      /* cada navegador agrega un pequeno silencio distinto al abrir un mp3: el clic del inicio dice cuanto */
      .then((b) => { const d = b.getChannelData(0), n = b.sampleRate; let m = 0, k = 0; for (let i = 0; i < n * 0.14; i++) if (Math.abs(d[i]) > m) { m = Math.abs(d[i]); k = i; } for (let q = 0; q < b.numberOfChannels; q++) b.getChannelData(q).fill(0, 0, Math.floor(n * 0.14)); return { b, corre: m > 0.2 ? k / n - 0.0505 : 0 }; })
      .catch(() => { if (vozActual && vozActual.id === id) vozActual = null; return null; });
    vozActual = { id, lista }; return lista;
  }
  function suenaVoz(a, t, pos) {
    const C = a.C; callaVoz(a, t); const o = C.createBufferSource(), n = C.createGain(), e = C.createGain(); o.buffer = a.voz.b; n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(1.3, t + (pos > 0.1 ? 0.25 : 0.01)); e.gain.value = 0.42; o.connect(n); n.connect(a.g); n.connect(e); e.connect(a.eco);
    const de = PRE + a.voz.corre + pos, antes = pos < 0.1 ? Math.min(0.12, t - C.currentTime) : 0; o.start(t - Math.max(0, antes), de - Math.max(0, antes)); a.src = o; a.srcG = n; a.inicio = t - pos;
  }
  function callaVoz(a, t) { if (!a.src) return; try { a.srcG.gain.setTargetAtTime(0, t, 0.05); a.src.stop(t + 0.3); } catch (e) { /* ya habia terminado */ } a.src = null; }
  /* que verso se oye ahora: [estrofa, verso] */
  function verso(a) { if (!a || !a.canto || a.inicio === undefined) return null; const u = tiempo(a), P = a.p.pasos || 16, q = Math.floor((a.C.currentTime - a.inicio + 0.12) / (u * P * 2)); return q < 0 ? null : [Math.floor(q / 4) % 5, q % 4]; }
  const tiempo = (a) => 60 / (a.p.bpm * (a.canto ? 1 : a.juego ? (a.fuerza === 2 ? 1.06 : a.fuerza ? 1 : 0.92) : a.suave ? 0.84 : a.fuerza === 2 ? 1.07 : a.fuerza === 0 && !a.p.taberna && !a.p.libre ? 0.9 : 1)) / (a.p.taberna ? 6 : 4);
  const VOL = 0.44; /* por debajo de los efectos: el golpe siempre se oye */
  const abrir = (C, bus, eco, id, fuerza, estilo) => { const g = C.createGain(), nivel = VOL * ({ enano: 1.5, mazmorra: 0.86 }[estilo] || 1); g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.linearRampToValueAtTime(nivel, C.currentTime + 1.2); g.connect(bus); const e = C.createGain(); e.gain.value = nivel; e.connect(eco); const a = { C, id, p: partitura(id, estilo), g, eco: e, fuerza, suave: estilo === "tranquila", canto: estilo === "enano", juego: estilo === "mazmorra", i: 0, t: C.currentTime + 0.15, epica: 1, listo: false, salta: fuerza === 2 }; preparar(id, estilo, false).then((v) => { a.voz = v || null; a.listo = true; }, () => { a.fallo = true; }); return a; };
  window.MD_MUSICA = { TEMAS, CANTOS, RITMOS, abrir, verso, vozDe, callaVoz, paso: (a, t, u) => (a.canto ? canto : a.juego ? juego : paso)(a, t, u), sala, preparar, instrumentos: Object.keys(INS), banco, tiempo };
})();
