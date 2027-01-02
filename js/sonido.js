/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - SONIDO [0.22]
 * Efectos y musica hechos por codigo con WebAudio: no hay archivos que descargar y suena sin internet.
 *   MD_SONIDO.sonar("golpe", { v, tras })  un efecto; tras = espera en ms
 *   MD_SONIDO.ambiente("zona3", 1)         la musica; fuerza 0 calma, 1 pelea, 2 jefe
 *   MD_SONIDO.ajustar({ efectos, musica, volumen, silencio })
 * El navegador no deja sonar nada hasta el primer toque: despertar() se llama ahi. */
(function () {
  "use strict";
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const VOLUMEN = { bajo: 0.35, medio: 0.7, alto: 1 };
  let C = null, salida, busFx, busMus, eco, blanco, op = { efectos: true, musica: true, estilo: "mazmorra", volumen: "medio", silencio: false };
  const az = (a, b) => a + Math.random() * (b - a);
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- mesa de mezcla: efectos y musica por separado, un eco de cueva y un limitador ---------- */
  function mesa(c) {
    C = c; const lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = 0.003; lim.release.value = 0.18;
    salida = c.createGain(); lim.connect(salida); salida.connect(c.destination); busFx = c.createGain(); busMus = c.createGain(); busFx.connect(lim); busMus.connect(lim);
    const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; blanco = b;
    const l = Math.floor(n * 1.3), im = c.createBuffer(2, l, n); for (let k = 0; k < 2; k++) { const q = im.getChannelData(k); let y = 0; for (let i = 0; i < l; i++) { y += ((Math.random() * 2 - 1) - y) * 0.35; q[i] = y * Math.pow(1 - i / l, 3.2); } }
    const conv = c.createConvolver(); conv.buffer = im; eco = c.createGain(); eco.gain.value = 0.5; eco.connect(conv); conv.connect(lim);
  }
  /* ---------- dos ladrillos: una nota y un soplido ---------- */
  let K = 1; /* volumen propio de cada efecto [tabla GAN], para que todos se oigan parejo */
  function sobre(t, g, at, d, a) { const n = C.createGain(), p = n.gain; g *= K; p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(g, t + at); p.exponentialRampToValueAtTime(0.0001, t + Math.max(at + 0.01, d)); (a || []).forEach((x) => n.connect(x)); return n; }
  function tono(t, f, d, { f2 = 0, tipo = "triangle", g = 0.3, at = 0.004, lp = 0, vib = 0, a = null, r = 0.25 } = {}) {
    const o = C.createOscillator(), n = sobre(t, g, at, d, a || [busFx]); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
    if (vib) { const l = C.createOscillator(), q = C.createGain(); l.frequency.value = 5.5; q.gain.value = f * vib; l.connect(q); q.connect(o.frequency); l.start(t); l.stop(t + d + 0.05); }
    let s = o; if (lp) { const q = C.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = lp; o.connect(q); s = q; } s.connect(n); if (r) { const e = C.createGain(); e.gain.value = r; n.connect(e); e.connect(eco); } o.start(t); o.stop(t + d + 0.05);
  }
  function ruido(t, d, { f = 1000, f2 = 0, q = 0.8, tipo = "bandpass", g = 0.3, at = 0.003, a = null, r = 0.25 } = {}) {
    const o = C.createBufferSource(), n = sobre(t, g, at, d, a || [busFx]), l = C.createBiquadFilter(); o.buffer = blanco; o.loop = true; l.type = tipo; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + d);
    o.connect(l); l.connect(n); if (r) { const e = C.createGain(); e.gain.value = r; n.connect(e); e.connect(eco); } o.start(t, Math.random() * 0.8); o.stop(t + d + 0.05);
  }
  const arpegio = (t, notas, paso, d, o) => notas.forEach((m, i) => tono(t + i * paso, hz(m), d, o));

  /* ---------- los efectos. t = cuando, k = afinacion al azar para que no canse, v = variante ---------- */
  const FX = {
    toque: (t) => { tono(t, 520, 0.05, { f2: 380, g: 0.1, r: 0 }); ruido(t, 0.02, { f: 2600, g: 0.08, r: 0 }); },
    cerrar: (t) => tono(t, 360, 0.07, { f2: 230, g: 0.11, r: 0 }),
    error: (t) => { tono(t, 180, 0.1, { tipo: "square", lp: 900, g: 0.13, r: 0 }); tono(t + 0.1, 140, 0.16, { tipo: "square", lp: 900, g: 0.13, r: 0 }); },
    moneda: (t, k) => { tono(t, 1560 * k, 0.09, { tipo: "square", lp: 5200, g: 0.09 }); tono(t + 0.06, 2090 * k, 0.24, { tipo: "square", lp: 5200, g: 0.09 }); },
    equipa: (t, k) => { ruido(t, 0.08, { f: 3400 * k, q: 3, g: 0.2 }); tono(t + 0.05, 900 * k, 0.2, { tipo: "square", lp: 3000, g: 0.08 }); tono(t + 0.05, 1370 * k, 0.26, { g: 0.12 }); },
    yunque: (t) => { for (const d of [0, 0.26, 0.52]) { ruido(t + d, 0.04, { f: 5000, g: 0.25 }); tono(t + d, 1240, 0.4, { tipo: "square", lp: 5000, g: 0.07 }); tono(t + d, 1873, 0.5, { g: 0.13, r: 0.5 }); tono(t + d, 190, 0.09, { g: 0.3 }); } },
    cofre: (t, k, v = 0) => { ruido(t, 0.3, { f: 380, f2: 900, q: 5, g: 0.3 }); tono(t, 120, 0.12, { f2: 70, g: 0.35 }); arpegio(t + 0.26, [64, 68, 71, 76, 80, 83].slice(0, 2 + v), 0.075, 0.55, { g: 0.17, r: 0.6 }); if (v > 2) arpegio(t + 0.3, [88, 92, 95, 100].slice(0, v), 0.09, 0.7, { tipo: "sine", g: 0.09, r: 0.8 }); },
    nivel: (t) => arpegio(t, [60, 64, 67, 72, 76], 0.085, 0.42, { tipo: "square", lp: 3200, g: 0.12, r: 0.4 }),
    talento: (t) => { arpegio(t, [62, 69, 74, 78, 81], 0.1, 0.6, { g: 0.17, r: 0.7 }); tono(t, hz(38), 0.9, { g: 0.2 }); },
    pagina: (t) => { ruido(t, 0.16, { f: 2200, f2: 5200, g: 0.16, at: 0.05 }); ruido(t + 0.15, 0.12, { f: 4200, f2: 1800, g: 0.12 }); },
    logro: (t) => { arpegio(t, [67, 71, 74], 0.1, 0.25, { tipo: "square", lp: 3600, g: 0.12 }); [67, 71, 74, 79].forEach((m) => tono(t + 0.32, hz(m), 0.9, { tipo: "square", lp: 2600, g: 0.07, r: 0.6 })); },
    medalla: (t, k, v = 1) => { /* 0.51: el yunque acuna la medalla, un golpe por metal, y la nota sube con cada uno */
      const P = 0.19, N = [[67, 71, 74], [67, 71, 74, 79], [67, 71, 74, 79, 83]][(v = Math.max(1, Math.min(3, v || 1))) - 1];
      for (let i = 0; i < v; i++) { const a = t + i * P; ruido(a, 0.04, { f: 5000, g: 0.2 }); tono(a, 1240 * Math.pow(1.122, i), 0.32, { tipo: "square", lp: 5000, g: 0.05 }); tono(a, 1873 * Math.pow(1.122, i), 0.45, { g: 0.11, r: 0.5 }); tono(a, 190, 0.09, { g: 0.28 }); }
      const f = t + v * P; arpegio(f, N, 0.075, 0.28, { tipo: "square", lp: 3600, g: 0.1 }); const q = f + N.length * 0.075; N.forEach((m) => tono(q, hz(m), 0.7 + v * 0.3, { tipo: "square", lp: 2600, g: 0.06, r: 0.6 }));
      if (v > 2) { tono(q, hz(43), 1, { g: 0.24 }); [91, 95, 98].forEach((m, i) => tono(q + 0.1 + i * 0.07, hz(m), 0.8, { tipo: "sine", g: 0.06, r: 0.8 })); } },
    triunfo: (t) => { arpegio(t, [64, 67, 71], 0.1, 0.2, { tipo: "square", lp: 3000, g: 0.12 }); [64, 71, 76].forEach((m) => tono(t + 0.3, hz(m), 0.75, { tipo: "square", lp: 2400, g: 0.08, r: 0.5 })); tono(t + 0.3, hz(40), 0.6, { g: 0.28 }); },
    victoria: (t) => { [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((c, i) => c.forEach((m) => tono(t + i * 0.38, hz(m), i === 3 ? 2.4 : 0.42, { tipo: "sawtooth", lp: 2200, g: 0.07, at: 0.02, r: 0.6 }))); [36, 41, 43, 36].forEach((m, i) => { tono(t + i * 0.38, hz(m), i === 3 ? 1.6 : 0.4, { g: 0.32 }); ruido(t + i * 0.38, 0.14, { f: 220, g: 0.3 }); }); },
    derrota: (t) => { [64, 60, 57, 52].forEach((m, i) => tono(t + i * 0.34, hz(m), i === 3 ? 1.9 : 0.6, { g: 0.24, r: 0.7, vib: 0.006 })); tono(t + 1.02, hz(28), 2, { tipo: "sawtooth", lp: 380, g: 0.25 }); ruido(t + 1.02, 0.5, { f: 110, g: 0.4 }); },
    turno: (t) => { tono(t, hz(76), 0.14, { g: 0.15 }); tono(t + 0.11, hz(81), 0.32, { g: 0.15, r: 0.5 }); },
    /* el ataque de cada clase: su arma antes del golpe */
    espada: (t, k) => { ruido(t, 0.13, { f: 2200 * k, f2: 6200, q: 2, g: 0.26, at: 0.03 }); tono(t + 0.05, 2350 * k, 0.3, { tipo: "square", lp: 6000, g: 0.05, r: 0.5 }); },
    daga: (t, k) => { for (const d of [0, 0.075]) { ruido(t + d, 0.06, { f: 3600 * k, f2: 7600, q: 3, g: 0.26 }); tono(t + d, 3100 * k, 0.09, { g: 0.07 }); } },
    martillo: (t, k) => { ruido(t, 0.2, { f: 500 * k, f2: 1300, q: 1.2, g: 0.28, at: 0.09 }); tono(t + 0.11, 523 * k, 0.6, { g: 0.13, r: 0.8 }); tono(t + 0.11, 1046 * k, 0.5, { tipo: "sine", g: 0.08, r: 0.8 }); },
    hacha: (t, k) => { ruido(t, 0.22, { f: 420 * k, f2: 1700, q: 0.9, g: 0.42, at: 0.08 }); tono(t, 150 * k, 0.2, { f2: 260, tipo: "sawtooth", lp: 900, g: 0.16, at: 0.05 }); },
    guadana: (t, k) => { ruido(t, 0.3, { f: 5200 * k, f2: 900, q: 2.4, g: 0.24, at: 0.06 }); tono(t, 196 * k, 0.4, { f2: 147, tipo: "sine", g: 0.16, vib: 0.02, r: 0.7 }); },
    cincel: (t, k) => { for (const d of [0, 0.09]) { ruido(t + d, 0.03, { f: 4600, g: 0.3 }); tono(t + d, 1660 * k, 0.12, { tipo: "square", lp: 5000, g: 0.08, r: 0.4 }); } },
    cuerno: (t, k) => { tono(t, 196 * k, 0.42, { f2: 220 * k, tipo: "sawtooth", lp: 1500, g: 0.2, at: 0.05, r: 0.5 }); tono(t, 294 * k, 0.42, { f2: 330 * k, tipo: "sawtooth", lp: 1500, g: 0.12, at: 0.05, r: 0.5 }); },
    baston: (t, k) => { tono(t, 440 * k, 0.2, { f2: 1100 * k, tipo: "sine", g: 0.17, r: 0.5, at: 0.03 }); tono(t + 0.05, 660 * k, 0.18, { f2: 1650 * k, tipo: "sine", g: 0.09, r: 0.6 }); },
    corcho: (t, k) => { tono(t, 380 * k, 0.07, { f2: 900, tipo: "sine", g: 0.3 }); ruido(t + 0.03, 0.09, { f: 1700, f2: 3200, q: 2, g: 0.16 }); },
    arcoTensa: (t, k) => { for (let i = 0; i < 3; i++) ruido(t + i * 0.035, 0.03, { f: (700 + i * 260) * k, q: 6, g: 0.2 }); },
    remate: (t) => { ruido(t, 0.5, { f: 3000, f2: 180, q: 0.4, g: 0.7 }); tono(t, 330, 0.6, { f2: 52, tipo: "square", lp: 1300, g: 0.34, r: 0.5 }); tono(t + 0.02, 98, 0.9, { f2: 49, tipo: "sawtooth", lp: 700, g: 0.25, r: 0.6 }); },
    /* golpes */
    golpe: (t, k) => { ruido(t, 0.1, { f: 2300 * k, f2: 600, q: 0.45, g: 0.6 }); tono(t, 420 * k, 0.13, { f2: 90, tipo: "square", lp: 1500, g: 0.24 }); },
    crit: (t, k) => { ruido(t, 0.2, { f: 3400 * k, f2: 500, q: 0.45, g: 0.7 }); tono(t, 520 * k, 0.26, { f2: 60, tipo: "square", lp: 1700, g: 0.3 }); tono(t, 1450 * k, 0.28, { tipo: "square", lp: 4200, g: 0.08, r: 0.5 }); },
    dano: (t, k) => { ruido(t, 0.12, { f: 1100 * k, f2: 350, q: 0.5, g: 0.55 }); tono(t, 300 * k, 0.2, { f2: 80, tipo: "square", lp: 1100, g: 0.3 }); },
    muere: (t, k) => { ruido(t, 0.42, { f: 1700 * k, f2: 210, g: 0.24, at: 0.01 }); tono(t, 310 * k, 0.36, { f2: 48, tipo: "square", lp: 1200, g: 0.14 }); },
    pesado: (t, k) => { ruido(t, 0.32, { f: 900 * k, f2: 130, q: 0.4, g: 0.8 }); tono(t, 210 * k, 0.34, { f2: 45, tipo: "square", lp: 900, g: 0.4 }); },
    tajo: (t, k) => ruido(t, 0.15, { f: 1500 * k, f2: 5200 * k, q: 1.6, g: 0.25, at: 0.03 }),
    vuela: (t, k) => ruido(t, 0.18, { f: 900 * k, f2: 2700 * k, q: 2, g: 0.18, at: 0.04 }),
    virote: (t, k) => { tono(t, 420 * k, 0.09, { f2: 150, tipo: "sawtooth", lp: 1800, g: 0.2 }); ruido(t, 0.12, { f: 3800, f2: 1600, q: 2, g: 0.18 }); },
    /* elementos */
    fuego: (t, k) => { ruido(t, 0.42, { f: 420 * k, f2: 1500, q: 0.6, g: 0.4, at: 0.05 }); ruido(t + 0.05, 0.26, { f: 3000, q: 4, g: 0.1 }); tono(t, 120, 0.3, { f2: 58, g: 0.22 }); },
    hielo: (t, k) => { [2093, 2637, 3136, 3951].forEach((f, i) => tono(t + i * 0.028, f * k, 0.34, { tipo: "sine", g: 0.09, r: 0.7 })); ruido(t, 0.12, { f: 6200, q: 2, g: 0.15 }); },
    rayo: (t, k) => { for (const d of [0, 0.05, 0.12]) ruido(t + d, 0.07, { f: 4200 * k, f2: 900, q: 0.5, g: 0.4 }); tono(t, 1800 * k, 0.16, { f2: 160, tipo: "sawtooth", lp: 5000, g: 0.16 }); },
    veneno: (t, k) => { for (let i = 0; i < 3; i++) tono(t + i * 0.07, az(240, 420) * k, 0.09, { f2: az(560, 800), tipo: "sine", g: 0.2 }); },
    sangra: (t, k) => { ruido(t, 0.07, { f: 900 * k, f2: 300, q: 2, g: 0.28 }); tono(t + 0.05, 300 * k, 0.07, { f2: 130, tipo: "sine", g: 0.2 }); },
    luz: (t, k) => [659, 988, 1319, 1976].forEach((f, i) => tono(t + i * 0.03, f * k, 0.55, { tipo: "sine", g: 0.1, r: 0.8, at: 0.02 })),
    glifo: (t, k) => { tono(t, 330 * k, 0.28, { f2: 495 * k, tipo: "square", lp: 1500, g: 0.12, r: 0.5 }); tono(t, 990 * k, 0.32, { g: 0.08, r: 0.6 }); },
    nota: (t, k, v = 0) => tono(t, hz([69, 72, 74, 76, 79, 81][Math.floor(az(0, 5.99))]), 0.42, { g: 0.13, r: 0.6, vib: 0.005 }),
    arco: (t, k) => { tono(t, 294 * k, 0.4, { tipo: "sawtooth", lp: 1700, g: 0.12, vib: 0.01, r: 0.5, at: 0.03 }); tono(t, 440 * k, 0.4, { tipo: "sawtooth", lp: 1700, g: 0.08, r: 0.5, at: 0.03 }); },
    humo: (t) => ruido(t, 0.3, { f: 700, f2: 260, g: 0.26, at: 0.03 }),
    cristal: (t, k) => { ruido(t, 0.13, { f: 5200 * k, q: 1, g: 0.3 }); [2900, 3700, 4500].forEach((f, i) => tono(t + i * 0.025, f * k, 0.14, { tipo: "sine", g: 0.08 })); },
    oscuro: (t, k) => { tono(t, 98 * k, 0.6, { f2: 73, tipo: "sawtooth", lp: 600, g: 0.24, r: 0.7 }); tono(t, 392 * k, 0.55, { f2: 294, tipo: "sine", g: 0.13, vib: 0.02, r: 0.8 }); },
    chupa: (t, k) => tono(t, 220 * k, 0.32, { f2: 660, tipo: "sine", g: 0.17, r: 0.5, at: 0.05 }),
    /* apoyo */
    pocion: (t) => { for (let i = 0; i < 4; i++) tono(t + i * 0.08, 300 + i * 70, 0.08, { f2: 520 + i * 80, tipo: "sine", g: 0.2 }); arpegio(t + 0.32, [72, 76, 79], 0.06, 0.4, { tipo: "sine", g: 0.12, r: 0.6 }); },
    apoyo: (t) => arpegio(t, [62, 66, 69, 74], 0.055, 0.42, { g: 0.13, r: 0.6 }),
    esquiva: (t, k) => ruido(t, 0.2, { f: 700 * k, f2: 2400, q: 1.2, g: 0.24, at: 0.07 }),
    escudo: (t, k) => { ruido(t, 0.06, { f: 2600, g: 0.3 }); tono(t, 640 * k, 0.4, { tipo: "square", lp: 2600, g: 0.1, r: 0.5 }); tono(t, 983 * k, 0.45, { g: 0.14, r: 0.5 }); },
    definitiva: (t) => { ruido(t, 0.55, { f: 200, f2: 3600, q: 1, g: 0.3, at: 0.4 }); tono(t, 110, 0.6, { f2: 440, tipo: "sawtooth", lp: 1800, g: 0.16, at: 0.3, r: 0.5 }); },
    almas: (t) => { [220, 277, 330].forEach((f, i) => tono(t + i * 0.06, f, 0.85, { f2: f * 1.5, tipo: "sine", g: 0.13, vib: 0.02, at: 0.15, r: 0.9 })); },
    /* la horda */
    grito: (t, k) => { tono(t, 170 * k, 0.45, { f2: 110, tipo: "sawtooth", lp: 2400, g: 0.3, vib: 0.06, r: 0.5 }); ruido(t, 0.4, { f: 700, f2: 350, q: 1.4, g: 0.26, at: 0.04 }); },
    rugido: (t) => { tono(t, 105, 1.15, { f2: 52, tipo: "sawtooth", lp: 1900, g: 0.5, vib: 0.09, at: 0.08, r: 0.6 }); tono(t, 71, 1.2, { f2: 34, tipo: "square", lp: 420, g: 0.4, at: 0.06 }); ruido(t, 1.1, { f: 1000, f2: 300, q: 0.6, g: 0.5, at: 0.12, r: 0.5 }); },
    /* 0.31: un trazo de la runa y la mirada de los mil ojos */
    trazo: (t) => { [523, 784, 1047, 1568].forEach((f, i) => tono(t + i * 0.05, f, 0.7, { tipo: "triangle", g: 0.2, r: 0.8 })); ruido(t, 0.3, { f: 3200, f2: 1200, q: 0.8, g: 0.22 }); },
    mirada: (t) => { [220, 233, 247, 330].forEach((f) => tono(t, f, 0.8, { f2: f * 0.7, tipo: "sawtooth", lp: 1400, g: 0.13, r: 0.5 })); ruido(t, 0.5, { f: 1800, f2: 300, q: 0.6, g: 0.4 }); },
    aliento: (t) => { ruido(t, 1.05, { f: 600, f2: 1500, q: 0.4, g: 0.65, at: 0.12, r: 0.4 }); ruido(t, 0.95, { f: 2600, q: 1, g: 0.18, at: 0.2 }); tono(t, 70, 1, { f2: 46, tipo: "sawtooth", lp: 300, g: 0.36, at: 0.1 }); },
    inhala: (t) => ruido(t, 0.65, { f: 260, f2: 1700, q: 1.4, g: 0.34, at: 0.5 }),
    derrumbe: (t) => { for (let i = 0; i < 6; i++) ruido(t + i * 0.12 + az(0, 0.05), 0.3, { f: az(500, 1300), f2: 140, q: 0.4, g: 0.45 }); tono(t, 120, 0.9, { f2: 34, tipo: "square", lp: 600, g: 0.25 }); },
    bomba: (t) => { ruido(t, 0.5, { f: 1900, f2: 160, q: 0.35, g: 0.8 }); tono(t, 240, 0.4, { f2: 40, tipo: "square", lp: 1000, g: 0.35 }); },
    apunta: (t) => { tono(t, 1200, 0.07, { tipo: "square", lp: 3000, g: 0.07 }); tono(t + 0.12, 1200, 0.07, { tipo: "square", lp: 3000, g: 0.07 }); },
    roba: (t) => { for (let i = 0; i < 4; i++) tono(t + i * 0.06, 2000 - i * 230, 0.1, { tipo: "square", lp: 5000, g: 0.07 }); },
    silencio: (t) => { tono(t, 660, 0.6, { f2: 110, tipo: "sine", g: 0.22, vib: 0.03, r: 0.6 }); ruido(t + 0.25, 0.4, { f: 1800, f2: 200, g: 0.14 }); },
    mimico: (t) => { for (let i = 0; i < 4; i++) ruido(t + i * 0.09, 0.05, { f: 600, q: 4, g: 0.3 }); ruido(t + 0.68, 0.1, { f: 1500, f2: 300, g: 0.6 }); tono(t + 0.68, 180, 0.3, { f2: 60, tipo: "square", lp: 900, g: 0.4 }); },
    pasos: (t) => { for (let i = 0; i < 4; i++) ruido(t + i * 0.16, 0.06, { f: i % 2 ? 900 : 700, q: 0.7, g: 0.3 }); },
    gota: (t, k) => tono(t, 1100 * k, 0.09, { f2: 1900 * k, tipo: "sine", g: 0.1, r: 0.9 }),
  };
  /*GAN*/ const GAN = { espada: 3.89, daga: 5.66, martillo: 1.81, hacha: 2.98, guadana: 3.33, cincel: 2.57, cuerno: 2.0, baston: 2.15, corcho: 4.42, arcoTensa: 15.54, remate: 2.45, toque: 8.36, cerrar: 8.32, error: 2.94, moneda: 1.93, equipa: 1.74, yunque: 1.67, cofre: 1.24, nivel: 1.64, talento: 1.62, pagina: 3.02, logro: 1.31, medalla: 1.05, triunfo: 1.74, victoria: 2.31, derrota: 1.79, turno: 1.93, golpe: 5.11, crit: 3.45, dano: 4.59, muere: 4.29, pesado: 3.76, tajo: 7.31, vuela: 8.56, virote: 8.09, fuego: 4.12, hielo: 1.93, rayo: 2.51, veneno: 2.51, sangra: 3.86, luz: 1.2, glifo: 4.21, nota: 3.9, arco: 3.84, humo: 6.03, cristal: 3.55, oscuro: 3.08, chupa: 2.1, pocion: 1.59, apoyo: 2.13, esquiva: 4.17, escudo: 3.69, definitiva: 2.45, almas: 1.64, grito: 7.07, rugido: 1.16, aliento: 1.66, inhala: 2.6, derrumbe: 2.99, bomba: 2.82, apunta: 3.14, roba: 2.97, silencio: 1.98, mimico: 1.44, pasos: 2.49, gota: 4.04, trazo: 2.2, mirada: 1.8 };
  const conGan = (que, t, k, v) => { K = GAN[que] || 1; try { FX[que](t, k, v); } finally { K = 1; } };
  const ultimos = {}; /* el mismo efecto no se amontona: 5 blancos a la vez suenan como uno */
  const JUNTOS = { golpe: 55, espada: 90, daga: 90, martillo: 90, hacha: 90, guadana: 90, cincel: 90, cuerno: 120, baston: 90, corcho: 90, arcoTensa: 90, remate: 900, crit: 90, tajo: 50, nota: 90, fuego: 90, hielo: 90, luz: 110, glifo: 80, moneda: 60, muere: 70, vuela: 60, virote: 60, grito: 220, gota: 60 };
  const lista = []; /* los ultimos efectos pedidos: lo miran las pruebas */
  function sonar(que, { v, tras = 0 } = {}) {
    if (!FX[que]) return false; lista.push(que); if (lista.length > 60) lista.shift();
    if (!C || C.state !== "running" || op.silencio || !op.efectos || document.hidden) return false;
    const t = C.currentTime + 0.004 + tras / 1000; if (Math.abs(t - (ultimos[que] || -9)) < (JUNTOS[que] || 40) / 1000) return false; ultimos[que] = t;
    conGan(que, t, az(0.94, 1.06), v); return true;
  }

  /* ---------- la musica ----------
   * Cada pista: raiz [nota MIDI], escala, acordes [grado por compas] y melodia. En la melodia cada letra es una corchea:
   * 0-9 y a-e grados de la escala, z y x los dos de abajo, - sostiene, . calla. Bajo, bombo, caja y platillo: un signo por paso. */
  const MENOR = [0, 2, 3, 5, 7, 8, 10], DORICA = [0, 2, 3, 5, 7, 9, 10], FRIGIA = [0, 1, 3, 5, 7, 8, 10], ARMONICA = [0, 2, 3, 5, 7, 8, 11], MAYOR = [0, 2, 4, 5, 7, 9, 11];
  const PISTAS = {
    portada: { bpm: 76, raiz: 52, esc: MENOR, ac: [0, 5, 2, 6, 0, 5, 3, 4], mel: ["4---7-6-", "5---4-2-", "2-4-6-4-", "3---1---", "4---7-9-", "8-7-5---", "3-5-7-5-", "4-------"], bajo: "r.......5.......", bombo: "................", caja: "................", plato: "................" },
    zona1: { bpm: 104, raiz: 52, esc: MENOR, ac: [0, 0, 5, 6, 0, 3, 5, 4], mel: ["0-2-4-2-", "0-.0234-", "5-4-2-0-", "1---z-1-", "0-2-4-7-", "7-5-3-5-", "5-4-2-0-", "1-3-1-z-"], bajo: "r..r..r.r..r..8.", bombo: "x.....x.x.......", caja: "....x.......x..x", plato: "x.x.x.x.x.x.x.x." },
    zona2: { bpm: 92, raiz: 50, esc: FRIGIA, ac: [0, 1, 0, 6, 0, 1, 3, 1], mel: ["0---1-0-", "3---1---", "0-.0--3-", "3---1-z-", "4---5-4-", "3-1---.-", "5-3-0-3-", "1-------"], bajo: "r.......r...r.1.", bombo: "x.........x.....", caja: "........x.......", plato: "..x...x...x...x.", coro: 1 },
    zona3: { bpm: 120, raiz: 55, esc: MENOR, ac: [0, 0, 6, 6, 5, 5, 3, 4], mel: ["0.0.2-0.", "4.4.4-2.", "1.1.3-1.", "z---1---", "2.2.5-4.", "7-6-5-2-", "3.3.5-7-", "8-6-4---"], bajo: "r.rr..r.r.rr..5.", bombo: "x..x..x.x..x..x.", caja: "....x..x....x.xx", plato: "x...x...x...x...", timbal: 1 },
    zona4: { bpm: 108, raiz: 50, esc: DORICA, ac: [0, 3, 0, 6, 2, 3, 6, 0], mel: ["0-4-4-5-", "3-5-7---", "7-6-4-2-", "1-3-6---", "4-6-8-6-", "7-5-3-5-", "6-3-1-3-", "4---0---"], bajo: "r...5...8...5...", bombo: "x.......x.x.....", caja: "....x.......x...", plato: "x.xxx.x.x.xxx.x." },
    zona5: { bpm: 112, raiz: 48, esc: ARMONICA, ac: [0, 5, 3, 4, 0, 5, 1, 4], mel: ["0---4---", "5-4-2---", "3-5-7-5-", "6---4---", "7---9-8-", "7-6-5-2-", "1-3-5-8-", "6---4-6-"], bajo: "r.r.r.8.r.r.r.5.", bombo: "x..x....x..x....", caja: "....x.......x...", plato: "x.x.x.x.x.x.x.x.", coro: 1, timbal: 1 },
    /* el Abismo: dos temas que se turnan por piso, mas graves y sin suelo firme */
    abismo: { bpm: 84, raiz: 45, esc: [0, 1, 3, 4, 6, 8, 10], ac: [0, 0, 1, 0, 5, 3, 1, 0], mel: ["7-----6-", "5---3---", "4-5-4-1-", "0-------", "7---9---", "8-7-5-3-", "1---4---", "0-----z-"], bajo: "r.....r...r.1...", bombo: "x.....x.........", caja: "............x...", plato: "....x.......x...", coro: 1, timbal: 1, grave: 1 },
    abismo2: { bpm: 100, raiz: 43, esc: FRIGIA, ac: [0, 1, 0, 3, 0, 5, 1, 0], mel: ["4.4.5-4.", "8-5-3-1-", "4.4.7-4.", "5---3---", "7-7.8-7.", "9-7-5-4-", "3.1.5-3.", "0---4---"], bajo: "r.r...r.r.r...1.", bombo: "x..x....x..x....", caja: "....x.......x.x.", plato: "x.....x.x.....x.", coro: 1, timbal: 1, grave: 1 },
    tienda: { bpm: 88, pasos: 12, raiz: 57, esc: MAYOR, ac: [0, 3, 4, 0, 5, 3, 4, 0], mel: ["4-24-7", "7-5-3-", "6-4-1-", "2---0-", "5-7-9-", "7-5-3-", "4-3-1-", "0-----"], bajo: "r.....5.....", bombo: "............", caja: "............", plato: "..x..x..x..x", laud: 1 },
  };
  const paso8 = (p) => (p.pasos || 16);
  const grado = (p, g) => { const n = p.esc.length, o = Math.floor(g / n); return p.raiz + p.esc[g - o * n] + 12 * o; };
  const valor = (c) => (c === "z" ? -1 : c === "x" ? -2 : c >= "a" ? c.charCodeAt(0) - 87 : +c);
  let act = null, reloj = 0, pedida = ["", 0];
  const CAPAS = { colchon: [0.75, 0.6, 0.7], mel: [0.55, 0.8, 0.95], bajo: [0.35, 0.85, 1], perc: [0, 0.8, 1], arp: [0, 0.5, 0.75] };
  /* 0.27: "aventura" es la musica de la 0.22; "epica" y "tranquila" salen de js/musica.js, con un eco mas grande */
  let salon = null, lim0 = null;
  let cancion = null; /* 0.29: el Cancionero manda sobre la musica del juego */
  const estiloDe = () => op.estilo, deMusica = () => estiloDe() !== "aventura" && window.MD_MUSICA;
  function abrir(id, fuerza) {
    if (deMusica()) { if (!salon || salon.context !== C) { lim0 = C.createGain(); lim0.connect(busMus); salon = window.MD_MUSICA.sala(C, lim0); } const a = window.MD_MUSICA.abrir(C, busMus, salon, id, fuerza, estiloDe()); a.estilo = estiloDe(); return a; }
    const p = PISTAS[id], g = C.createGain(); g.gain.setValueAtTime(0.0001, C.currentTime); g.gain.linearRampToValueAtTime(1, C.currentTime + 0.9); g.connect(busMus);
    const capas = {}; for (const k in CAPAS) { capas[k] = C.createGain(); capas[k].gain.value = CAPAS[k][fuerza]; capas[k].connect(g); }
    return { id, p, g, capas, fuerza, estilo: "aventura", i: 0, vuelta: 0, t: C.currentTime + 0.12 };
  }
  function cerrar(a, seg = 0.8) { if (a.src) try { a.src.stop(C.currentTime + seg + 0.1); } catch (e) { /* ya termino */ } const t = C.currentTime, q = a.g.gain; q.cancelScheduledValues(t); q.setValueAtTime(q.value, t); q.linearRampToValueAtTime(0, t + seg); setTimeout(() => a.g.disconnect(), seg * 1000 + 1500); }
  /* un paso [semicorchea] de la pista */
  function tocar(a, t, seg) {
    const { p, capas: c } = a, P = paso8(p), i = a.i % P, compas = Math.floor(a.i / P) % 8, ac = p.ac[compas], f = a.fuerza, mus = (k) => [c[k]];
    if (i === 0) [0, 2, 4].forEach((k, j) => { const m = grado(p, ac + k); tono(t, hz(m), seg * P * 1.05, { tipo: p.coro ? "sawtooth" : "triangle", lp: p.grave ? 760 : p.coro ? 1000 : 1600, g: p.coro ? 0.1 : 0.12, at: 0.35, a: mus("colchon"), r: 0.5, vib: p.coro ? 0.004 : 0 }); if (j === 0) tono(t, hz(m - 12) * 1.004, seg * P, { tipo: "sawtooth", lp: 320, g: 0.055, at: 0.4, a: mus("colchon"), r: 0.3 }); });
    const b = p.bajo[i]; if (b !== "." && (f || i === 0)) { const g = b === "r" ? ac : b === "8" ? ac + 7 : b === "1" ? ac + 1 : ac + 4; tono(t, hz(grado(p, g) - (p.raiz > 54 ? 24 : 12)), seg * 2.4, { tipo: "sawtooth", lp: 620, g: 0.3, a: mus("bajo"), r: 0.05 }); }
    if (i % 2 === 0 && a.vuelta % 4 !== 2) { /* la melodia descansa una de cada cuatro vueltas y otra sube de octava */
      const m = p.mel[compas], k = i / 2, x = m[k]; if (x !== "." && x !== "-") { let l = 1; while (m[k + l] === "-") l++; if (f || k % 4 === 0 || p.laud || a.id === "portada") { const n = hz(grado(p, valor(x)) + (a.vuelta % 4 === 3 ? 24 : 12)), d = seg * 2 * l * 0.95 + 0.12; if (f && !p.laud) tono(t, n, d, { tipo: "square", lp: 2100, g: 0.17, at: 0.012, vib: l > 2 ? 0.004 : 0, a: mus("mel"), r: 0.35 }); else tono(t, n, d + 0.5, { tipo: "triangle", g: 0.26, a: mus("mel"), r: 0.7 }); } }
    }
    if (f && i % 2 === 1) tono(t, hz(grado(p, ac + [0, 2, 4, 7][((i - 1) / 2) % 4]) + 12), seg * 1.4, { tipo: "square", lp: 1500, g: 0.062, a: mus("arp"), r: 0.3 });
    if (p.laud && i % 2 === 0) tono(t, hz(grado(p, ac + [0, 4, 2, 7, 4, 2][i / 2])), 0.34, { tipo: "triangle", g: 0.17, a: mus("colchon"), r: 0.3 });
    if (f) {
      const o = mus("perc"); if (p.bombo[i] === "x" || (f === 2 && i % 4 === 0)) { tono(t, 150, 0.15, { f2: 48, tipo: "triangle", g: 0.42, a: o, r: 0.05 }); ruido(t, 0.03, { f: 1500, g: 0.12, a: o, r: 0 }); }
      if (p.caja[i] === "x") { ruido(t, 0.12, { f: 1900, q: 0.6, g: 0.24, a: o, r: 0.2 }); if (p.timbal) tono(t, 170, 0.2, { f2: 80, g: 0.24, a: o, r: 0.3 }); }
      if (p.plato[i] === "x" || (f === 2 && i % 2 === 0)) ruido(t, 0.035, { f: 7600, tipo: "highpass", g: 0.05, a: o, r: 0 });
    } else if (/^(zona|abismo)/.test(a.id) && Math.random() < 0.02) tono(t, az(900, 1500), 0.09, { f2: az(1700, 2300), tipo: "sine", g: 0.06, a: mus("colchon"), r: 1 }); /* gotas en la cueva */
    if (++a.i % (P * 8) === 0) a.vuelta++;
  }
  function latir() {
    if (!C || C.state !== "running" || !act) return;
    if (act.epica) { if (act.fallo) { op.estilo = "aventura"; musica(); return; } if (!act.listo) { act.t = C.currentTime + 0.1; return; } if (act.t < C.currentTime - 0.3) { act.t = C.currentTime + 0.05; act.corta = true; } while (act.t < C.currentTime + 0.35) { const u = window.MD_MUSICA.tiempo(act); window.MD_MUSICA.paso(act, act.t, u); act.t += u; } return; }
    const seg = 60 / (act.p.bpm * (act.fuerza === 2 ? 1.12 : act.fuerza === 0 && !act.p.laud ? 0.86 : 1)) / 4;
    if (act.t < C.currentTime - 0.3) act.t = C.currentTime + 0.05; /* volvio de estar dormida */
    while (act.t < C.currentTime + 0.3) { tocar(act, act.t, seg); act.t += seg; }
  }
  /* 0.32: canciones grabadas [canciones/*.mp3]. Un solo reproductor para todas: en el iPhone solo suena uno que ya se toco */
  let cinta = null, cintaG = null, cintaId = "", cintaPide = false; const cintaMala = {};
  const GRAB = () => (window.MD_LETRAS || {}).GRABADAS || {};
  function quiereCinta() { return cancion && GRAB()[cancion] && !cintaMala[cancion] && !op.silencio ? cancion : ""; } /* 0.32.1: solo en el Cancionero */
  function pasaCinta(id) {
    if (id === cintaId && (!id || !cinta.paused || cintaPide)) return;
    if (!id) { cintaId = ""; cintaPide = false; const t = C.currentTime; cintaG.gain.cancelScheduledValues(t); cintaG.gain.setTargetAtTime(0, t, 0.25); setTimeout(() => { if (!cintaId) cinta.pause(); }, 1100); return; }
    if (!cinta) { cinta = new Audio(); cinta.loop = true; cinta.preload = "auto"; cintaG = C.createGain(); cintaG.gain.value = 0; if (location.protocol === "file:") cinta.volume = 0.5; else { C.createMediaElementSource(cinta).connect(cintaG); cintaG.connect(busMus); } /* abierto con doble clic, el navegador no deja mezclarlo */
      cinta.addEventListener("error", () => { if (cintaId) { cintaMala[cintaId] = 1; cintaId = ""; cinta.dataset.id = ""; musica(); } }); }
    const g = GRAB()[id]; if (cinta.dataset.id !== id) { cinta.dataset.id = id; cinta.src = g.archivo; } else if (cintaId !== id) cinta.currentTime = 0; cintaId = id;
    const t = C.currentTime; cintaG.gain.cancelScheduledValues(t); cintaG.gain.setTargetAtTime(g.vol || 0.85, t, 0.3);
    cintaPide = false; const p = cinta.play(); if (p) p.catch((e) => { if (e.name === "NotAllowedError") cintaPide = true; }); /* el navegador espera un toque: se intenta en el siguiente */
  }
  function musica() {
    if (!C) return; const g = C.state === "running" ? quiereCinta() : cintaId; if (cinta || g) pasaCinta(g); if (g) { if (act) { cerrar(act, 0.5); act = null; } clearInterval(reloj); reloj = 0; return; }
    const [id, f] = pedida, va = id && !cancion && op.musica && !op.silencio; /* con el Cancionero abierto solo suena la cancion */
    if (act && (!va || act.id !== id || act.estilo !== estiloDe())) { cerrar(act, act.estilo !== estiloDe() ? 0.4 : 1.1); act = null; }
    if (va && !act) act = abrir(id, f);
    else if (act && act.fuerza !== f) { act.fuerza = f; if (act.epica) act.salta = f === 2; else for (const k in CAPAS) act.capas[k].gain.setTargetAtTime(CAPAS[k][f], C.currentTime, 0.25); }
    clearInterval(reloj); reloj = act ? setInterval(latir, 80) : 0; latir();
  }
  function ambiente(id, fuerza = 0) { id = PISTAS[id] ? id : ""; if (pedida[0] === id && pedida[1] === fuerza) return; pedida = [id, fuerza]; musica(); }
  function cantar(id) { cancion = id && GRAB()[id] ? id : null; delete cintaMala[id]; musica(); }
  const falla = () => !!(cancion && cintaMala[cancion]);
  function verso() {
    if (cinta && cancion && cintaId === cancion) { if (cinta.paused || cinta.readyState < 3) return null; const t = cinta.currentTime + 0.1, v = GRAB()[cancion].versos; let i = -1; while (i + 1 < v.length && v[i + 1] <= t) i++; return i < 0 || t - v[i] > 7.5 ? [9, 9] : [Math.floor(i / 4), i % 4]; } /* 9-9: suena, pero nadie canta */
    return null;
  }
  function mezclar() { if (!C) return; const t = C.currentTime; salida.gain.setTargetAtTime(op.silencio ? 0 : VOLUMEN[op.volumen] || 0.7, t, 0.03); busFx.gain.value = 0.85; busMus.gain.value = 0.62; }
  function ajustar(o) { op = { ...op, ...o }; if (op.estilo === "enano") op.estilo = "mazmorra"; /* el Canto enano se quito en la 0.33 */ mezclar(); musica(); }
  function despertar() {
    if (!Ctx) return; if (!C) { try { mesa(new Ctx({ latencyHint: "interactive" })); } catch (e) { return; } mezclar(); }
    if (C.state !== "running" && !document.hidden) C.resume().then(musica, () => {}); else if (!act && !cintaId) musica();
  }
  if (Ctx) {
    ["pointerdown", "pointerup", "click", "keydown"].forEach((e) => document.addEventListener(e, () => { if (!C || C.state !== "running") despertar(); else if (cintaPide) { cintaPide = false; musica(); } }, true));
    document.addEventListener("visibilitychange", () => { if (!C) return; if (document.hidden) { if (cintaId) cinta.pause(); C.suspend(); } else C.resume().then(musica, () => {}); }); /* al salir de la app, silencio */
  }
  /* para las pruebas: hornea un sonido o unos segundos de musica y mide lo que sale */
  async function medir(que, seg = 2, fuerza = 1, estilo = "aventura", vuelta = 0) {
    const ep = estilo !== "aventura" && PISTAS[que]; if (ep) await window.MD_MUSICA.preparar(que, estilo);
    const g = [C, salida, busFx, busMus, eco, blanco, act], c = new OfflineAudioContext(2, 44100 * seg, 44100); mesa(c); mezclar(); busFx.gain.value = 0.85; busMus.gain.value = 0.62; salida.gain.value = 1;
    if (ep) { const M = window.MD_MUSICA, a = M.abrir(c, busMus, M.sala(c, busMus), que, fuerza, estilo); a.salta = false; a.i = vuelta * (a.p.pasos || 16) * 8; while (a.t < seg) { const u = M.tiempo(a); M.paso(a, a.t, u); a.t += u; } }
    else if (PISTAS[que]) { const v = op.estilo; op.estilo = "aventura"; const a = abrir(que, fuerza); op.estilo = v; const s = 60 / a.p.bpm / 4; while (a.t < seg) { tocar(a, a.t, s); a.t += s; } } else conGan(que, 0.01, 1, 4);
    const listo = c.startRendering(); [C, salida, busFx, busMus, eco, blanco, act] = g; const b = await listo, d = b.getChannelData(0); let pico = 0, e = 0, fin = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pico) pico = v; e += v * v; if (v > 0.003) fin = i; }
    return { pico: +pico.toFixed(3), rms: +Math.sqrt(e / Math.max(1, Math.min(fin, d.length))).toFixed(4), dura: +(fin / 44100).toFixed(2), datos: d, bufer: b };
  }
  window.MD_SONIDO = { sonar, cantar, verso, falla, ambiente, ajustar, despertar, medir, efectos: Object.keys(FX), pistas: Object.keys(PISTAS), PISTAS, lista, irA(seg) { if (cinta) cinta.currentTime = seg; }, estado: () => ({ cinta: cintaId, seg: cinta ? cinta.currentTime : 0, corre: !!cinta && !cinta.paused, espera: cintaPide, vivo: !!C && C.state, pista: act && act.id, cancion, suena: act && act.estilo, fuerza: act && act.fuerza, pedida, ...op }) };
})();
