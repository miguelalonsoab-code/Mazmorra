/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
"use strict";
/* La Mazmorra del Dragon - escena de combate en pixel art [0.14].
 * No decide nada: el motor ya resolvio el turno y dejo sus golpes en s.fx; aqui solo se repiten en orden.
 * Hay un unico lienzo que sobrevive a los redibujos de la pantalla, asi la animacion no se corta. */
window.MD_ESCENA = (() => {
  const A = window.MD_ARTE;
  const ALTO = 126, SUELO = 104, ALTO_TIENDA = 92;
  /* pisos y enemigos ya dibujados; lo demas sigue con los sprites de texto */
  const ZONAS = [1, 2, 3, 4, 5];
  /* figuras que ocupan media escena: donde se paran, cuanto cuerpo tienen por delante, donde va la flecha y a que tamano sale su espectro */
  const GRANDE = { Q: { x: 54, y: 10, frente: 60, toque: 48, mira: [-12, -124], esp: 0.4, grito: ["#b08aff", "#ffe08a"] }, D: { x: 52, y: 11, frente: 62, toque: 62, mira: [-22, -107], esp: 0.4, grito: ["#ff8a2e", "#ffe9a0"] }, RO: { x: 50, y: 10, frente: 34, toque: 22, mira: [-36, -105], esp: 0.5, grito: ["#ffd76a", "#ff9a4a"] }, CO: { x: 50, y: 10, frente: 36, toque: 26, mira: [-14, -112], esp: 0.48, grito: ["#ff8a2e", "#ffe08a"] }, TE: { x: 56, y: 10, frente: 52, toque: 34, mira: [-26, -92], esp: 0.44, grito: ["#c8f06a", "#efeaff"] }, W: { x: 50, y: 8, frente: 74, toque: 46, mira: [-50, -88], esp: 0.42, grito: ["#7fdcff", "#ffffff"] }, RC: { x: 52, y: 10, frente: 48, toque: 30, mira: [-14, -92], esp: 0.46, grito: ["#ffb6dc", "#ffffff"] }, GR: { x: 58, y: 10, frente: 62, toque: 40, mira: [-34, -62], esp: 0.44, grito: ["#ffe08a", "#a08060"] } };
  const AURA = { BLIND: "#a9bed2", VAMPE: "#d8405c", FURIA: "#ff7a3a", ESPIN: "#9fd05a" };
  const ESPECTRO = { ESQ: "S", B1: "G", C1: "GC", L1: "L", B2: "S", A2: "SA", N2: "N", N4: "NO", B3: "O", C3: "OC", R3: "R", B4: "K", A4: "KA", J: "RO", JC: "CO", JT: "TE", W: "W", WR: "RC", WG: "GR", X: "M" };
  const TINTA = { golpe: "#fff3dc", crit: "#ffcf5a", compa: "#9fc3e6", veneno: "#a9d68f", fuego: "#ffb36b", sangrado: "#ff8585", estado: "#d5ccb8", espectro: "#c3ceff", luz: "#f6e3a1", reaccion: "#e6a8f2", trampa: "#e8c07a", remate2: "#7ff0d0", piedra: "#d8ccb8" };
  const CHISPA = { Nigromante: ["#8fa2ff", "#f2f4ff"], Mago: ["#ff9a4a", "#ffe08a"], Paladin: ["#ffe9a8", "#ffffff"], Alquimista: ["#a9d68f", "#e8ffd8"], Runista: ["#6fd0d8", "#e8fbff"], Cantor: ["#e0a0ea", "#fff0ff"], Berserker: ["#ff6a4a", "#ffd0a0"], Cazadora: ["#e8c07a", "#fff3dc"], Picaro: ["#dfe2da", "#9fe07a"], Guerrero: ["#fff4d0", "#ffd76a"] };
  const ELEMENTO = { F: ["#ff8a3a", "#ffd76a"], H: ["#9fdcff", "#f2fbff"], T: ["#ffe45a", "#ffffff"], VEN: ["#8fe06a", "#d8ffc0"], FUE: ["#ff8a3a", "#ffd76a"], ESC: ["#9fdcff", "#f2fbff"] };

  const cv = document.createElement("canvas"); cv.className = "lienzo"; cv.setAttribute("aria-hidden", "true");
  const cx = cv.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ALTO_CORTO = 94; // pasillo sin decision: se recorta el techo
  let cosas = [], pas = null, sube = 0; // lo que hay en el pasillo
  let W = 195, esc = 2, estilo = "clasico", modo = "", fondo = null, t = 0, corriendo = false, antes = 0;
  let clave = "", ficha = 0, pend = null, elegir = null, objetivo = 0;
  let heroes = [], enemigos = [], espectros = [], estado = {}, parts = [], nums = [], efs = [], circulo = null, rayo = null, bomba = null, tiembla = 0, tinte = 0, colorTinte = "143,162,255", trampas = [], runa = null, almas = 0, yo = 0;

  /* ---------- utiles ----------
   n = turno de animacion: si empieza otro, las esperas del anterior no terminan nunca y su secuencia muere ahi */
  const azar = (a, b) => a + Math.random() * (b - a);
  const px = (x, y, c, a = 1, b = 1) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), a, b); };
  const vivo = (n) => n === ficha;
  /* 0.24: camara. Agranda el lienzo ya dibujado [no repinta nada] y lo lleva al punto x, y de la escena. lento > 1 = camara lenta */
  let lento = 1;
  function camara(z, x = W / 2, y = SUELO - 30, ms = 260) {
    if (quieto) return; const w = W * esc, h = cv.height * esc, tx = Math.min(0, Math.max(w - w * z, w / 2 - x * esc * z)), ty = Math.min(0, Math.max(h - h * z, h * 0.55 - y * esc * z));
    cv.style.transition = ms ? `transform ${ms}ms cubic-bezier(.25,.7,.25,1)` : "none"; cv.style.transform = z === 1 ? "none" : `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${z})`;
  }
  /* rotulo sobre la escena: el nombre de tu definitiva o lo que dice un jefe */
  function rotulo(texto, quien = "", ms = 1100) {
    const nodo = cv.parentNode; if (!nodo) return; nodo.querySelectorAll(".rotulo").forEach((r) => r.remove());
    const d = document.createElement("div"); d.className = "rotulo" + (quien ? " dice" : ""); d.setAttribute("role", "status"); if (quien) { const b = document.createElement("b"); b.textContent = quien; d.append(b); } d.append(texto); nodo.append(d); setTimeout(() => d.remove(), ms);
  }
  const FRASES = {
    Q: { entra: ["El Que Espera Abajo", "Tres siglos llamando a la puerta. Y al fin alguien abre."], voz: ["Una voz de mujer", "¿Nell? ¿Eres tú, hija?"], puerta: ["El Que Espera Abajo", "Ya no hace falta esperar más."] },
    RO: { entra: ["Gorrash", "Los enanos cavaron. ¡Ahora aquí reino yo!"], abismo: ["Gorrash Abisal", "Ya morí una vez. Aquí abajo no sirve de nada."], refuerzo: ["Gorrash", "¡A mí, hermanos!"] },
    CO: { entra: ["Coloso de la Forja", "NADIE CRUZA. ORDEN DEL REY."], abismo: ["Coloso del Abismo", "ORDEN DEL REY. ¿QUÉ REY?"], alza: ["Coloso", "TRABAJO PENDIENTE."] },
    TE: { entra: ["Ysra", "Shhh. Los otros duermen. Ven, hay sitio para ti."], abismo: ["Ysra", "Te solté una vez. Nunca suelto dos."], seda: ["Ysra", "No te muevas."] },
    RC: { entra: ["Reina de Cuarzo", "¿Eres tú? No. Él traía la otra corona."], espejo: ["Reina de Cuarzo", "Mírate."] },
    GR: { entra: ["Grumm", "Pasos nuevos. Casco nuevo."], hunde: ["Grumm", "Te oigo."] },
    DH: { abismo: ["Nevara", "Qué tibio eres. Ya se te va a pasar."], furiaAbismo: ["Nevara", "¡Que se apague todo otra vez!"], aliento: ["Nevara", "Quédate."] },
    DO: { abismo: ["Korvath", "Ya morí por esta puerta. Dos veces."], furiaAbismo: ["Korvath", "¡No me dejan descansar!"], rehace: ["Korvath", "Todavía no me toca."] },
    D: { entra: ["Ashkar", "Vuelve arriba. Lo que guardo no debe despertar."], abismo: ["Dragón del Abismo", "Otro más que viene a abrir la puerta."], furia: ["Ashkar", "¡Si caigo, nadie cerrará la grieta!"], furiaAbismo: ["Dragón del Abismo", "¡No pasarás de esta grieta!"] },
  };
  const habla = (spr, que) => { const f = FRASES[spr] && FRASES[spr][que]; if (f) rotulo(f[1], f[0], 2900); };
  /* 0.32: en 8 bits todo cae en bloques de 2x2 */
  const ESTILO = { oscuro: "brasas", ocho: "ocho" }, ent = (v) => (estilo === "ocho" ? Math.round(v / 2) * 2 : Math.round(v));
  const mover = (n, ms, fn) => new Promise((ok) => { ms *= lento; const i = performance.now(); const p = (h) => { if (!vivo(n)) return; const q = Math.min(1, Math.max(0, (h - i) / ms)); fn(q); if (q < 1) requestAnimationFrame(p); else ok(true); }; requestAnimationFrame(p); });
  const espera = (n, ms) => new Promise((ok) => setTimeout(() => { if (vivo(n)) ok(true); }, ms * lento));

  /* ---------- fondos ---------- */
  function semilla(a) { return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }
  const P = { junta: "#171a24", pared: ["#262c3a", "#2a3140", "#2f3747", "#242936"], alza: "#3f4a5d", tierra: "#3d3231", tierra2: "#2f2627", canto: "#5f4c42", viga: "#4a3226", viga2: "#6f4d35", hondo: "#0e1018", riel: "#7d8590" };
  function lienzoDe(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); return [c, x, (col, a, b, d, e) => { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(d), Math.round(e)); }]; }
  function muro(r, rnd, w, s, musgo) {
    r(P.junta, 0, 0, w, s);
    for (let y = -3, f = 0; y < s; y += 11, f++) for (let a = -((f * 9) % 17) - 2; a < w;) {
      const an = Math.round(12 + rnd() * 12);
      r(P.pared[Math.floor(rnd() * 4)], a, y, an - 1, 10); r(P.alza, a, y, an - 2, 1); r(P.junta, a, y, 1, 1); r(P.junta, a + an - 2, y + 9, 1, 1);
      if (rnd() < 0.35) r(P.junta, a + 3 + rnd() * 6, y + 3 + rnd() * 4, 2, 1);
      if (musgo && rnd() < 0.12) { r("#4d5f3e", a + 1, y, an * 0.5, 1); r("#3c4c34", a + 2, y + 1, an * 0.3, 1); }
      a += an;
    }
  }
  function fondoMina(w, h, abismo) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(7), s = SUELO - 18;
    muro(r, rnd, w, s, true);
    const m = Math.round(w / 2 - 6), an = 25, ar = 34;
    r(P.hondo, m - an, ar, an * 2, s - ar); r("#141824", m - an + 5, ar + 7, an * 2 - 10, s - ar - 7); r("#0a0b11", m - an + 12, ar + 15, an * 2 - 24, s - ar - 15);
    for (const a of [m - an - 6, m + an - 1]) { r(P.viga, a, ar - 2, 7, s - ar + 2); r(P.viga2, a, ar - 2, 2, s - ar + 2); r("#33211a", a + 4, ar + 10, 1, 14); r("#33211a", a + 2, ar + 28, 1, 10); }
    r(P.viga, m - an - 11, ar - 7, an * 2 + 22, 7); r(P.viga2, m - an - 11, ar - 7, an * 2 + 22, 2);
    /* mineral en la pared y un pico olvidado */
    for (const [a, b] of [[w * 0.12, 30], [w * 0.86, 44], [w * 0.2, 58]]) { r("#8a6a2c", a, b, 4, 3); r("#e2a43b", a + 1, b, 2, 1); r("#e2a43b", a + 3, b + 2, 1, 1); }
    r(P.viga2, w - 16, s - 18, 2, 20); r("#7d8590", w - 23, s - 20, 15, 2); r("#a3a6a4", w - 23, s - 20, 5, 1);
    r(P.tierra, 0, s, w, h - s); r(P.canto, 0, s, w, 1); r(P.tierra2, 0, s + 1, w, 2);
    for (let i = 0; i < w; i++) { const a = rnd() * w, b = s + 3 + rnd() * (h - s - 4); r(rnd() < 0.5 ? P.tierra2 : P.canto, a, b, 1 + rnd() * 4, 1); }
    for (let i = 0; i < 9; i++) { const a = rnd() * w, b = s + 5 + rnd() * (h - s - 12), l = 3 + rnd() * 5; r("#2a2323", a, b + 1, l + 1, 2); r("#6b5d57", a, b, l, 2); r("#8a7a70", a + 1, b, l - 2, 1); }
    const y = h - 7; for (let a = -2; a < w; a += 13) r(P.viga, a, y - 1, 6, 6); r(P.riel, 0, y, w, 1); r(P.riel, 0, y + 4, w, 1);
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    c.luces = [[m, 22]]; return c;
  }
  /* Las Criptas del Olvido: estantes de craneos, la reja del osario, velas verdes y el estandarte del Culto */
  function fondoCripta(w, h, abismo) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(13), s = SUELO - 18, m = Math.round(w / 2 - 4);
    const C = { junta: "#10181a", pared: ["#1e292b", "#222e30", "#273436", "#1b2527"], alza: "#33444400".slice(0, 7), hondo: "#0a0f10", losa: "#2c3634", losa2: "#232c2b", canto: "#46544f", hueso: ["#7f8474", "#9b9f8b", "#5f6558"] };
    r(C.junta, 0, 0, w, s); for (let y = -2, f = 0; y < s; y += 14, f++) for (let a = -((f * 13) % 23) - 3; a < w;) { const an = Math.round(19 + rnd() * 12); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 13); r(C.alza, a, y, an - 2, 1); r(C.junta, a + an - 2, y + 12, 1, 1); if (rnd() < 0.3) { r(C.junta, a + 4 + rnd() * 8, y + 3, 1, 4); r(C.junta, a + 5 + rnd() * 8, y + 7, 1, 3); } if (rnd() < 0.2) r("#2f4638", a + 1, y, an * 0.5, 1); a += an; }
    const craneo = (a, b, k, suelto) => { const [o, p, q] = C.hueso; if (suelto) { r("#0c1213", a - 1, b, 8, 4); r("#0c1213", a, b - 1, 6, 8); } else r("#0c1213", a - 1, b - 1, 8, 8); r(k ? p : o, a, b, 6, 4); r(k ? p : o, a + 1, b + 4, 4, 2); r(p, a + 1, b, 3, 1); r("#0c1213", a + 1, b + 2, 1, 2); r("#0c1213", a + 4, b + 2, 1, 2); r(q, a + 2, b + 5, 1, 1); };
    /* nichos con estantes */
    for (const [a, an] of [[4, 40], [w - 46, 40]]) { r("#0c1213", a - 2, 26, an + 4, 50); r(C.canto, a - 3, 24, an + 6, 2); r(C.canto, a - 3, 24, 2, 52); r("#1a2324", a + an + 1, 26, 2, 50); for (const y of [36, 49, 62]) { r(C.canto, a - 1, y + 6, an + 2, 1); r("#1a2324", a - 1, y + 7, an + 2, 1); for (let k = 0; k < 5; k++) if (rnd() < 0.86) craneo(a + 1 + k * 8, y, rnd() < 0.5); } r("#1a2324", a - 1, 74, an + 2, 2); }
    /* reja del osario, con luz al fondo */
    const an = 24, ar = 30; for (let y = ar; y < s; y++) { const e = y < ar + 14 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 14 - y) / 14) ** 2)) * an) : an; r(C.canto, m - e - 4, y, e * 2 + 8, 1); r("#33413e", m - e - 2, y, e * 2 + 4, 1); r(C.hondo, m - e, y, e * 2, 1); if (y > ar + 12) { r("#0f1f1a", m - e + 5, y, e * 2 - 10, 1); if (y > ar + 24) r("#143026", m - e + 11, y, e * 2 - 22, 1); } }
    for (let a = -an + 3; a < an; a += 6) { r("#3c4648", m + a, ar + 6, 2, s - ar - 6); r("#5d6a6c", m + a, ar + 6, 1, s - ar - 6); } for (const y of [ar + 18, ar + 40]) { r("#3c4648", m - an, y, an * 2, 2); r("#5d6a6c", m - an, y, an * 2, 1); } r("#e2a43b", m - 2, ar + 28, 4, 5); r("#8a6a2c", m - 2, ar + 32, 4, 1); r("#14121c", m - 1, ar + 30, 1, 2);
    craneo(m - 3, ar - 7, 1, 1);
    /* estandarte de la ceniza */
    const b = Math.round(m + an + 14); if (b + 14 < w - 48) { r("#6f4d35", b - 2, 22, 17, 2); r("#4a1f24", b, 24, 13, 36); r("#6a2f34", b, 24, 3, 36); for (let k = 0; k < 13; k += 3) r("#4a1f24", b + k, 60, 2, 2 + ((k * 7) % 5)); for (const [p, q] of [[3, 34], [9, 34], [5, 36], [7, 36], [6, 38], [6, 39], [5, 41], [7, 41]]) r("#c9a27a", b + p, q, 1, 2); }
    /* telaranas */
    for (const [a, d] of [[0, 1], [w - 1, -1]]) for (let k = 0; k < 4; k++) { x.fillStyle = "rgba(190,205,200,.22)"; for (let q = 0; q < 22 - k * 3; q++) x.fillRect(a + d * Math.round(q * (0.35 + k * 0.28)), Math.round(q * (1.1 - k * 0.26)), 1, 1); }
    /* losas del suelo, una tumba abierta y huesos */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#1b2322", 0, s + 1, w, 2); for (let y = s + 9, f = 0; y < h; y += 10, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 17) % 31; a < w; a += 31) r(C.losa2, a, y - 9, 1, 9); } for (let i = 0; i < w * 0.5; i++) r(rnd() < 0.6 ? C.losa2 : "#38433f", rnd() * w, s + 3 + rnd() * (h - s - 4), 1 + rnd() * 3, 1);
    for (const [a, d] of [[w * 0.3, s + 7], [w * 0.78, s + 30], [w * 0.52, s + 34]]) { r(C.hueso[0], a, d, 7, 1); r(C.hueso[1], a - 1, d - 1, 2, 1); r(C.hueso[1], a + 6, d - 1, 2, 1); r(C.hueso[1], a - 1, d + 1, 2, 1); r(C.hueso[1], a + 6, d + 1, 2, 1); } craneo(Math.round(w * 0.46), h - 9, 1, 1);
    /* velas al pie de la reja */
    for (const a of [m - an - 9, m + an + 6]) { r("#14121c", a - 2, s - 14, 7, 15); r("#dacba8", a, s - 11, 3, 10); r("#f6ecd0", a, s - 11, 1, 10); r("#8a7a62", a - 1, s - 2, 5, 2); }
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    c.luces = [[m - an - 8, s - 13, "cripta"], [m + an + 7, s - 13, "cripta"]]; c.niebla = true; return c;
  }
  /* niebla baja que se arrastra por el suelo */
  /* 0.42: el rasgo del piso, a la vista. atras va sobre el fondo y delante tapa los pies */
  let sitio = "";
  const PISADA = ["1.1.1", "1.1.1", "11111", ".111.", ".111."];
  const LUGAR = {
    AGUA: { delante() {
      cx.fillStyle = "rgba(52,110,140,.34)"; cx.fillRect(-6, SUELO - 3, W + 12, ALTO - SUELO + 9); for (let k = 0; k < 26; k++) { const v = quieto ? 0 : Math.sin(t / 620 + k * 1.7) * 5, x = ((k * 37 + (quieto ? 0 : t / 70) * (k % 2 ? 1 : 0.6)) % (W + 20)) - 10; px(Math.round(x + v), SUELO - 3 + (k % 9) * 4, k % 3 ? "#5f9fbd" : "#a9dcea", 5 + (k % 4) * 3, 1); }
      if (!quieto && Math.random() < 0.05) parts.push({ x: azar(0, W), y: 0, vx: 0, vy: 40, g: 160, v: 1500, c: "#a9dcea", n: 1, m: 3 }); } },
    ESPORAS: { delante() { for (let k = 0; k < 26; k++) { const a = quieto ? k * 40 : t / (26 + (k % 5) * 7) + k * 61, x = (a % (W + 20)) - 10, y = 24 + ((k * 43) % (SUELO - 14)) + (quieto ? 0 : Math.sin(t / 700 + k) * 7); px(x, y, k % 3 ? "#8fc45f" : "#d6f07f", k % 3 ? 2 : 3); } cx.fillStyle = "rgba(110,160,70,.07)"; cx.fillRect(-6, -6, W + 12, ALTO + 12); } },
    DERRUMBE: { atras() { for (let k = 0; k < 5; k++) { const x = Math.round(W * (0.1 + k * 0.2)); for (let i = 0; i < 5; i++) px(x + [0, 2, 1, 4, 3][i] * (k % 2 ? 1 : -1), i * 4, "#0c0c14", 2, 4); } for (const [a, w] of [[0.06, 14], [0.46, 20], [0.86, 16]]) { const x = Math.round(W * a); px(x - 1, SUELO - 5, "#14121c", w + 2, 6); px(x, SUELO - 4, "#5d5863", w, 4); px(x + 3, SUELO - 8, "#6f6a76", w - 8, 5); px(x + 3, SUELO - 8, "#8d8794", w - 8, 1); } if (!quieto && Math.random() < 0.13) parts.push({ x: azar(0, W), y: azar(0, 4), vx: azar(-2, 2), vy: azar(6, 20), g: 60, v: 1500, c: Math.random() < 0.5 ? "#8d8794" : "#5d5863", n: Math.random() < 0.25 ? 2 : 1 }); } },
    VETA: { atras() { [[0.12, 34, 5], [0.38, 22, 6], [0.66, 40, 5], [0.88, 20, 5]].forEach(([a, y, n], j) => { for (let i = 0; i < n; i++) { const x = Math.round(W * a) + i * 4 - (i % 2) * 2, b = y + ((i * 5 + j * 3) % 9) + i; px(x, b, "#8a5f1c", 6, 4); px(x + 1, b, "#d99a2c", 4, 3); px(x + 1, b, "#ffdf7a", 2, 1); } const q = (t / 900 + j * 0.27) % 1; if (!quieto && q < 0.22) { const x = Math.round(W * a) + 7, r = q < 0.11 ? 1 : 2; px(x - r, y + 5, "#fff6d0", r * 2 + 1, 1); px(x, y + 5 - r, "#fff6d0", 1, r * 2 + 1); } }); } },
    PENUMBRA: { delante() { const v = heroes[yo] || heroes[0], x0 = v ? v.x : W / 2, f = quieto ? 0 : Math.sin(t / 160) * 2; for (let y = -6; y < ALTO + 6; y += 6) for (let x = -6; x < W + 6; x += 6) { const d = Math.hypot((x + 3 - x0) * 0.62, y + 3 - (SUELO - 26)) + f, a = Math.min(0.62, Math.max(0, (d - 34) / 80)); if (a > 0.02) { cx.fillStyle = `rgba(6,6,16,${Math.round(a * 8) / 8})`; cx.fillRect(x, y, 6, 6); } } } },
    TAMBORES: { delante() { const q = quieto ? 0 : t % 1100, a = q < 130 ? 1 - q / 130 : q > 260 && q < 420 ? 0.7 * (1 - (q - 260) / 160) : 0; if (a > 0) { cx.fillStyle = `rgba(190,40,30,${(a * 0.16).toFixed(3)})`; cx.fillRect(-6, -6, W + 12, ALTO + 12); if (Math.random() < 0.5) parts.push({ x: azar(0, W), y: SUELO + 6, vx: 0, vy: azar(-30, -12), g: 60, v: 420, c: "#8a7466", n: 1 }); } } },
    ECO: { atras() { const q = quieto ? 0.5 : 0.5 + Math.sin(t / 700) * 0.5; cx.fillStyle = `rgba(255,140,50,${(0.05 + q * 0.07).toFixed(3)})`; cx.fillRect(-6, SUELO - 10, W + 12, 40); if (!quieto && Math.random() < 0.2) parts.push({ x: azar(0, W), y: SUELO + azar(0, 12), vx: azar(-5, 5), vy: azar(-46, -18), v: azar(700, 1500), c: Math.random() < 0.5 ? "#ffb04a" : "#ff7a2e", n: 1 }); } },
    HAMBRE: { delante() { for (let k = 0; k < 8; k++) { const a = quieto ? 0 : t / (110 + k * 12), x = ((k * 43 + a * (k % 2 ? 1 : -1)) % (W + 80) + W + 80) % (W + 80) - 40, y = SUELO + 5 + (k % 4) * 5; cx.fillStyle = "rgba(170,36,44,.13)"; cx.fillRect(Math.round(x - 24), y, 50, 4); cx.fillRect(Math.round(x - 14), y - 3, 30, 10); } if (!quieto && Math.random() < 0.06) parts.push({ x: azar(0, W), y: SUELO + 10, vx: 0, vy: azar(-14, -6), v: 1200, c: "#c0303c", n: 1 }); } },
    HUELLAS: { atras() { for (let k = 0; k < Math.ceil(W / 46); k++) { const x = 16 + k * 46, y = SUELO + 2 + (k % 2) * 11; PISADA.forEach((f, j) => [...f].forEach((c, i) => { if (c === "1") px(x + i * 4, y + j * 2, "rgba(8,8,14,.62)", 4, 2); })); px(x, y + 10, "rgba(255,255,255,.07)", 20, 1); } } },
    TALLER: { atras() { const y0 = 26, pieza = (x, l, d) => { px(x, 0, "#14121c", 3, l); for (let i = 0; i < l; i += 4) px(x + 1, i, i % 8 ? "#5d6470" : "#8a919c", 1, 3); d(x + 1, l); }; const mz = (x, y) => { px(x - 7, y, "#14121c", 15, 8); px(x - 6, y + 1, "#7d8590", 13, 6); px(x - 6, y + 1, "#b2bac4", 13, 1); px(x - 1, y + 7, "#14121c", 4, 11); px(x, y + 7, "#8a5f3a", 2, 10); }, gan = (x, y) => { px(x - 1, y, "#9aa2ac", 2, 5); px(x + 1, y + 5, "#9aa2ac", 4, 2); px(x + 4, y + 1, "#9aa2ac", 2, 4); }, te = (x, y) => { px(x - 4, y, "#7d8590", 2, 12); px(x + 3, y, "#7d8590", 2, 12); px(x - 3, y + 4, "#5d6470", 7, 2); };
      pieza(Math.round(W * 0.16), y0, mz); pieza(Math.round(W * 0.42), y0 - 8, gan); pieza(Math.round(W * 0.64), y0 + 2, te); pieza(Math.round(W * 0.9), y0 - 4, mz); } },
  };
  const lugar = (capa) => { const l = LUGAR[sitio]; if (l && l[capa] && modo !== "tienda") l[capa](); };
  function niebla() { for (let k = 0; k < 7; k++) { const a = quieto ? 0 : t / (90 + k * 14), x = ((k * 47 + a * (k % 2 ? 1 : -1)) % (W + 80) + W + 80) % (W + 80) - 40, y = SUELO + 9 + (k % 3) * 4; cx.fillStyle = "rgba(150,190,175,.07)"; cx.fillRect(Math.round(x - 24), y, 48, 4); cx.fillRect(Math.round(x - 16), y - 2, 32, 8); } }
  /* Los Salones de Guerra: columnas enanas con filo de oro, estandartes orcos encima de los tapices, braseros y el trono de huesos */
  function fondoSalones(w, h, abismo, jefe) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(31), s = SUELO - 18, m = Math.round(w / 2 - 4);
    const C = { junta: "#170f12", pared: ["#33242a", "#392a2f", "#2d2025", "#3f2f33"], alza: "#543f42", oro: "#c48a34", oro2: "#7d5524", col: "#5a4748", col1: "#75605d", col0: "#3a2b2f", losa: "#42312f", losa2: "#332524", canto: "#6d5450", hueso: "#cbbb98", hueso0: "#8d7f66" };
    r(C.junta, 0, 0, w, s); for (let y = -4, f = 0; y < s; y += 18, f++) for (let a = -((f * 15) % 29) - 2; a < w;) { const an = Math.round(24 + rnd() * 14); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 17); r(C.alza, a, y, an - 2, 1); r(C.junta, a + an - 2, y + 16, 1, 1); if (rnd() < 0.4) { r(C.junta, a + 5 + rnd() * 12, y + 4, 1, 5); r(C.junta, a + 6 + rnd() * 12, y + 9, 1, 4); } a += an; }
    /* friso enano con nudos de oro */
    r("#241a1d", 0, 12, w, 11); r(C.oro2, 0, 12, w, 1); r(C.oro2, 0, 22, w, 1); for (let a = 2; a < w; a += 12) { r(C.oro, a, 17, 8, 1); r(C.oro, a, 14, 1, 7); r(C.oro, a + 8, 14, 1, 7); r(C.oro, a + 3, 15, 3, 1); r(C.oro, a + 3, 19, 3, 1); }
    const columna = (a) => { r(C.junta, a - 1, 23, 20, s - 23); r(C.col, a, 23, 18, s - 23); r(C.col1, a, 23, 5, s - 23); r(C.col0, a + 13, 23, 5, s - 23); r(C.col1, a - 3, 23, 24, 5); r(C.oro, a - 3, 27, 24, 1); r(C.col, a - 3, s - 8, 24, 8); r(C.col1, a - 3, s - 8, 24, 2); r(C.oro2, a - 3, s - 9, 24, 1); for (let y = 34; y < s - 14; y += 14) { r(C.oro2, a + 6, y, 6, 1); r(C.oro2, a + 6, y + 6, 6, 1); r(C.oro2, a + 8, y + 1, 2, 5); } r(C.junta, a + 4, 50, 1, 8); r(C.junta, a + 5, 58, 1, 6); };
    const estandarte = (a, an, al, col) => { r("#5a3d28", a - 3, 25, an + 6, 2); r("#241014", a - 1, 27, an + 2, al); r(col[0], a, 27, an, al); r(col[1], a, 27, 3, al); for (let k = 0; k < an; k += 4) r(col[0], a + k, 27 + al, 3, 2 + ((k * 5) % 6)); const q = a + an / 2 - 5, y = 27 + al / 2 - 8; r(C.hueso, q, y, 10, 7); r(C.hueso, q + 2, y + 7, 6, 4); r("#241014", q + 2, y + 3, 2, 3); r("#241014", q + 6, y + 3, 2, 3); r(C.hueso, q - 3, y + 8, 2, 4); r(C.hueso, q + 11, y + 8, 2, 4); r("#241014", q + 4, y + 8, 1, 3); };
    columna(Math.round(w * 0.04)); if (!jefe) columna(w - 26); columna(m - 48 > w * 0.04 + 24 ? m - 48 : m - 40);
    if (jefe) { /* trono de huesos detras de Gorrash */
      const a = w - 92, y = 20; r("#120b0d", a - 4, y + 4, 90, s - y - 2); r("#4a3a34", a, y + 6, 82, s - y - 6); r("#5e4a42", a, y + 6, 4, s - y - 6); for (let k = 0; k < 9; k++) { const p = a + 2 + k * 9, q = 22 + Math.abs(k - 4) * 4; r(C.hueso0, p, y + q - 24, 6, 20); r(C.hueso, p, y + q - 24, 3, 20); r(C.hueso, p - 1, y + q - 27, 3, 4); r(C.hueso, p + 4, y + q - 27, 3, 4); }
      for (let q = y + 20; q < s; q += 12) for (let k = 0; k < 9; k++) if ((k + q) % 3) { const p = a + 1 + k * 9 + ((q / 12) % 2 ? 3 : 0), z = Math.round(q); r("#1a1012", p - 1, z - 1, 9, 9); r(k % 2 ? C.hueso : C.hueso0, p, z, 7, 5); r(k % 2 ? C.hueso : C.hueso0, p + 1, z + 5, 5, 2); r("#1a1012", p + 1, z + 2, 2, 2); r("#1a1012", p + 4, z + 2, 2, 2); }
      estandarte(m - 12, 20, 34, ["#7a2529", "#9c3438"]);
    } else {
      /* puerta tapiada con el escudo real y armero saqueado */
      const a = m - 4, an = 44; r(C.junta, a - 3, 32, an + 6, s - 32); r(C.oro2, a - 2, 33, an + 4, 1); r("#1c1418", a, 34, an, s - 34); for (let k = 0; k < 5; k++) { r("#54382a", a + 1, 38 + k * 10, an - 2, 6); r("#6e4a34", a + 1, 38 + k * 10, an - 2, 1); r("#a3a6a4", a + 4, 40 + k * 10, 1, 1); r("#a3a6a4", a + an - 6, 40 + k * 10, 1, 1); } r("#54382a", a + 8, 36, 5, s - 38); r("#54382a", a + an - 14, 36, 5, s - 38);
      estandarte(a + 10, 24, 36, ["#7a2529", "#9c3438"]);
      const z = w - 62; if (z > a + an + 6) { r("#3a2420", z, 52, 30, 3); r("#5a3d28", z, 52, 30, 1); r("#3a2420", z, 70, 30, 3); for (const [d, k] of [[4, 0], [13, 1], [22, 2]]) { r("#6f4d35", z + d, 40, 2, 42); if (k === 1) { r("#8f949a", z + d - 5, 38, 12, 8); r("#c4c8ca", z + d - 5, 38, 12, 1); } else { r("#8f949a", z + d - 1, 33, 4, 9); r("#c4c8ca", z + d - 1, 33, 1, 9); } } }
    }
    /* suelo de losas con la alfombra real hecha jirones */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#231817", 0, s + 1, w, 2); for (let y = s + 11, f = 0; y < h; y += 11, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 21) % 37; a < w; a += 37) r(C.losa2, a, y - 10, 1, 10); }
    r("#5c1c22", 0, s + 15, w, 17); r("#6f252b", 0, s + 15, w, 1); r(C.oro2, 0, s + 17, w, 1); r(C.oro2, 0, s + 29, w, 1); for (let i = 0; i < 11; i++) { const a = rnd() * w, l = 4 + rnd() * 12; r(C.losa, a, s + 15 + (i % 2 ? 11 : 0), l, 6); r(C.losa2, a, s + 20 + (i % 2 ? 11 : 0), l, 1); }
    for (let i = 0; i < 16; i++) r(rnd() < 0.5 ? C.losa2 : C.canto, rnd() * w, s + 4 + rnd() * (h - s - 6), 1 + rnd() * 3, 1); for (const [a, d] of [[w * 0.36, s + 10], [w * 0.6, s + 37]]) { r(C.hueso0, a, d, 9, 1); r(C.hueso, a - 1, d - 1, 2, 1); r(C.hueso, a + 8, d + 1, 2, 1); }
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    const b0 = Math.round(w * 0.04) + 34, b1 = jefe ? m + 20 : w - 34; c.luces = [[b0, s - 24, "brasero"], [b1, s - 24, "brasero"]]; return c;
  }
  /* El Nido de Ashkar: columnas de basalto, coladas de lava, los sellos de Thrain en la pared y la grieta que el dragon guarda */
  function fondoNido(w, h, abismo, quien) {
    const TN = { DH: ["70,150,200", ["#1f4a70", "#6fbfe8", "#e6fbff"], ["#2f6f98", "#9fe8ff"]], DO: ["50,150,96", ["#174a30", "#3fb878", "#d8ffe8"], ["#1f7a4c", "#7dffb4"]] }[quien];
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(93), s = SUELO - 18, cxo = w - 60;
    r("#170d10", 0, 0, w, h); for (let k = 11; k > 0; k--) { x.fillStyle = `rgba(${TN ? TN[0] : abismo ? "96,58,190" : "214,84,34"},${0.075})`; x.beginPath(); x.ellipse(cxo, 52, k * 15, k * 11, 0, 0, 7); x.fill(); }
    /* basalto en columnas, mas oscuro hacia los lados */
    for (let a = -2, k = 0; a < w; k++) { const an = 8 + Math.floor(rnd() * 5), alto = 10 + rnd() * 26 + Math.max(0, 40 - Math.abs(a - cxo) * 0.5) * -0.4, base = s - 6 - rnd() * 22 + Math.min(26, Math.abs(a - cxo) * 0.22) * -1; r("#120a0d", a, 0, an, alto); r("#2a1a1e", a + 1, 0, an - 2, alto - 1); r("#3d262a", a + 1, 0, 2, alto - 1); r("#120a0d", a, base, an, s - base); r("#2f1d20", a + 1, base + 1, an - 2, s - base); r("#4a2c2c", a + 1, base + 1, 2, s - base); r("#6b3a30", a + 1, base + 1, an - 2, 1); a += an; }
    /* sellos de Thrain: un arco de runas alrededor del dragon */
    const RU = [["7", "2", "7", "2"], ["5", "7", "5", "5"], ["2", "5", "2", "7"], ["4", "6", "5", "4"]]; for (let k = 0; k < 9; k++) { const a = Math.PI * (1.08 + k * 0.105), p = cxo + Math.cos(a) * 88, q = 74 + Math.sin(a) * 62; if (p < 6 || p > w - 6 || q < 4) continue; r("#150c12", p - 3, q - 3, 9, 10); r("#2b1b2a", p - 2, q - 2, 7, 8); RU[k % 4].forEach((b, j) => [4, 2, 1].forEach((m, i) => { if (+b & m) r(k % 3 ? "#8f7bd0" : "#5a4a80", p + i, q + j + 0.5, 1, 1); })); }
    /* coladas de lava */
    for (const [a, an, y] of [[Math.round(w * 0.05), 5, 20], [Math.round(w * 0.36), 3, 34]]) { const L = TN ? TN[1] : abismo ? ["#3a1f78", "#7a55d8", "#d8c8ff"] : ["#a02c18", "#f0702a", "#ffd76a"]; r("#120a0d", a - 2, y - 2, an + 4, s - y + 2); r(L[0], a, y, an, s - y); r(L[1], a + 1, y, an - 2, s - y); for (let q = y + 3; q < s; q += 7) r(L[2], a + 1 + (q % 2), q, 1, 3); r(L[0], a - 5, s - 2, an + 10, 3); r(L[1], a - 3, s - 1, an + 6, 1); }
    /* suelo de obsidiana, huesos de quienes vinieron antes */
    r("#241619", 0, s, w, h - s); r("#5a322c", 0, s, w, 1); r("#160c0f", 0, s + 1, w, 2); for (let i = 0; i < 46; i++) { const a = rnd() * w, d = s + 4 + rnd() * (h - s - 6), l = 3 + rnd() * 9; r(rnd() < 0.5 ? "#1a0f12" : "#34201f", a, d, l, 1); } for (let i = 0; i < 9; i++) { const a = rnd() * w, d = s + 5 + rnd() * (h - s - 9), l = 3 + rnd() * 6; r(TN ? TN[2][0] : abismo ? "#4a2f8a" : "#8a2c1a", a, d, l, 1); r(TN ? TN[2][1] : abismo ? "#9a7aff" : "#f0702a", a + 1, d, l * 0.5, 1); }
    for (const [a, d] of [[w * 0.12, s + 33], [w * 0.31, s + 8]]) { r("#8d7f66", a, d, 9, 1); r("#cbbb98", a - 1, d - 1, 2, 1); r("#cbbb98", a + 8, d - 1, 2, 1); r("#cbbb98", a - 1, d + 1, 2, 1); r("#cbbb98", a + 8, d + 1, 2, 1); } { const a = Math.round(w * 0.24), d = s + 34; r("#14121c", a - 1, d - 6, 9, 8); r("#cbbb98", a, d - 5, 7, 4); r("#a8987a", a + 1, d - 1, 5, 2); r("#14121c", a + 1, d - 3, 2, 2); r("#14121c", a + 4, d - 3, 2, 2); }
    /* la grieta: parte del dragon y viene hacia ti */
    const G = []; let a = w - 6, d = s + 19; while (a > w * 0.33) { const l = 5 + rnd() * 9, e = Math.max(1, Math.round(5 * (a / w) - 1)); a -= l; d += rnd() * 5 - 2.2; d = Math.max(s + 14, Math.min(s + 28, d)); r("#0a0612", a - 1, d - 1, l + 2, e + 2); r("#5a36a8", a, d, l, e); if (e > 1) r("#b08aff", a, d + Math.floor(e / 2), l, 1); if (e > 2) r("#f0e6ff", a + 2, d + Math.floor(e / 2), l - 4, 1); G.push([Math.round(a), Math.round(d), Math.round(l)]); if (rnd() < 0.4) { const k = rnd() < 0.5 ? -1 : 1; for (let q = 0; q < 7; q++) r("#5a36a8", a + q, d + k * q * 0.7, 2, 1); } }
    c.grieta = G; c.tonoGrieta = "150,100,255"; c.luces = []; c.ceniza = true; return c;
  }
  /* La Ciudadela Caida: la muralla que se cerro por dentro, la puerta con el rastrillo bajado y las torres al fondo.
   * Con el Guardian [cueva]: la reja con las runas de Thrain, abierta */
  function fondoCiudadela(w, h, abismo, cueva) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(cueva ? 71 : 47), s = SUELO - 18, m = Math.round(w / 2 - 4);
    if (cueva) {
      const C = { hondo: "#0b1013", roca: ["#1a2328", "#202b31", "#263339"], alza: "#35464d", borde: "#101a1e", losa: "#2b373b", losa2: "#202a2e", canto: "#43545a" };
      r(C.roca[0], 0, 0, w, s); for (let i = 0; i < w * 0.9; i++) { const a = rnd() * w, b = rnd() * s, an = 6 + rnd() * 15, al = 4 + rnd() * 9; r(C.borde, a - 1, b, an + 2, al + 1); r(C.roca[Math.floor(rnd() * 3)], a, b, an, al); r(C.alza, a + 1, b, an - 3, 1); }
      for (let a = 0; a < w; a += 7) { const l = 6 + ((a * 13) % 17); for (let k = 0; k < l; k++) r(k < 2 ? C.borde : C.roca[1], a + k * 0.16, k, Math.max(1, 7 - k * 0.36), 1); }
      /* boca de la cueva y reja partida en dos hojas */
      const an = 34, ar = 20; for (let y = ar; y < s; y++) { const e = y < ar + 20 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 20 - y) / 20) ** 2)) * an) : an; r("#3b4c52", m - e - 5, y, e * 2 + 10, 1); r("#26343a", m - e - 2, y, e * 2 + 4, 1); r(C.hondo, m - e, y, e * 2, 1); if (y > ar + 26) { r("#0f1d24", m - e + 6, y, e * 2 - 12, 1); if (y > ar + 44) r("#143040", m - e + 14, y, e * 2 - 28, 1); } }
      for (const [d, z] of [[-1, 0], [1, 1]]) { const a = m + d * (an + 1); for (let k = 0; k < 5; k++) { const q = a - d * k * 3.4; r("#14121c", q - 1, ar + 12 + k * 2, 4, s - ar - 12 - k * 2); r("#5d6a70", q, ar + 12 + k * 2, 2, s - ar - 13 - k * 2); r("#8b999e", q, ar + 12 + k * 2, 1, s - ar - 13 - k * 2); } for (const y of [40, 62]) { r("#5d6a70", z ? a - 15 : a, y, 16, 2); r("#8b999e", z ? a - 15 : a, y, 16, 1); } }
      /* runas encendidas en el arco */
      for (const [a, y, f] of [[-an - 4, 58, 0], [-an + 1, 36, 1], [-18, 21, 2], [-2, 16, 0], [14, 21, 1], [an - 5, 36, 2], [an, 58, 1]]) { r("#17252b", m + a - 1, y - 1, 7, 8); [["2", "2", "7", "2", "2"], ["5", "7", "2", "2", "2"], ["2", "5", "5", "2", "5"]][f].forEach((b, j) => [4, 2, 1].forEach((q, i) => { if (+b & q) r("#7fdcff", m + a + 1 + i, y + j, 1, 1); })); }
      /* zarpazos en la roca y cristales azules */
      for (const [a, y] of [[10, 34], [w - 30, 30]]) for (let k = 0; k < 4; k++) for (let q = 0; q < 24; q++) { r("#0b1013", a + k * 5 + q * 0.25, y + q, 2, 1); r("#43545a", a + k * 5 + q * 0.25 + 2, y + q, 1, 1); }
      for (const [a, al] of [[4, 20], [11, 13], [w - 12, 22], [w - 20, 14]]) for (let k = 0; k < al; k++) { const g = Math.min(3, 1 + k * 0.4); r("#1f4a66", a - g, s - al + k, g * 2 + 1, 1); r("#3f8fb8", a - g, s - al + k, g + 0.5, 1); if (k > 2) r("#a8e8ff", a - g + 1, s - al + k, 1, 1); }
      r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#172023", 0, s + 1, w, 2); for (let i = 0; i < w * 0.7; i++) r(rnd() < 0.6 ? C.losa2 : "#35454b", rnd() * w, s + 3 + rnd() * (h - s - 4), 1 + rnd() * 5, 1);
      for (const [a, d] of [[w * 0.3, s + 9], [w * 0.62, s + 35], [w * 0.16, s + 32]]) { r("#8d8a78", a, d, 10, 1); r("#c9c4ac", a - 1, d - 1, 2, 1); r("#c9c4ac", a + 9, d - 1, 2, 1); r("#c9c4ac", a - 1, d + 1, 2, 1); r("#c9c4ac", a + 9, d + 1, 2, 1); } for (let k = 0; k < 7; k++) { r("#14121c", w * 0.4 + k * 5, s + 26 + (k % 2), 5, 4); r("#7d8a90", w * 0.4 + k * 5 + 1, s + 27 + (k % 2), 3, 2); r("#14121c", w * 0.4 + k * 5 + 2, s + 27 + (k % 2), 1, 1); }
      if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
      c.luces = [[m - an - 14, s - 13, "runa"], [m + an + 14, s - 13, "runa"]]; c.niebla = true; return c;
    }
    const C = { junta: "#101219", pared: ["#262b38", "#2b3040", "#222633", "#303647"], alza: "#424a5e", oro: "#b98a3c", oro2: "#76592a", losa: "#2e323d", losa2: "#232630", canto: "#4c5264", azul: "#2f4678", azul1: "#3f5c98" };
    /* techo de la caverna y torres lejanas con el fuego del dragon en las ventanas */
    r("#0b0c13", 0, 0, w, s); for (let y = 0; y < 34; y++) { x.fillStyle = `rgba(190,70,30,${(y / 34) * 0.2})`; x.fillRect(0, y, w, 1); }
    for (const [a, an, y] of [[w * 0.03, 15, 8], [w * 0.21, 11, 14], [w * 0.4, 18, 4], [w * 0.63, 12, 12], [w * 0.8, 19, 6]]) { r("#171a25", a, y, an, 40); r("#1e2230", a, y, 2, 40); for (let k = 0; k < an; k += 4) r("#171a25", a + k, y - 2, 2, 2); for (let k = 0; k < 3; k++) r((k + Math.round(a)) % 2 ? "#ff8a3a" : "#7a3420", a + 3 + ((k * 5) % (an - 5)), y + 5 + k * 6, 2, 3); }
    /* muralla con almenas */
    const alto = 32; for (let a = -3; a < w; a += 16) { r(C.junta, a - 1, alto - 9, 12, 10); r(C.pared[1], a, alto - 8, 10, 9); r(C.alza, a, alto - 8, 10, 1); }
    r(C.junta, 0, alto, w, s - alto); r(C.alza, 0, alto, w, 1); r(C.oro2, 0, alto + 3, w, 1); for (let y = alto + 5, f = 0; y < s; y += 13, f++) for (let a = -((f * 11) % 25) - 2; a < w;) { const an = Math.round(19 + rnd() * 13); r(C.pared[Math.floor(rnd() * 4)], a, y, an - 1, 12); r(C.alza, a, y, an - 2, 1); if (rnd() < 0.2) { r(C.junta, a + 6, y + 3, 1, 5); r("#a8431f", a + 7, y + 7, 1, 4); r("#ff8a3a", a + 7, y + 8, 1, 1); } a += an; }
    /* puerta: arco de oro y rastrillo bajado */
    const an = 23, ar = 36; for (let y = ar; y < s; y++) { const e = y < ar + 13 ? Math.round(Math.sqrt(Math.max(0, 1 - ((ar + 13 - y) / 13) ** 2)) * an) : an; r("#4a5268", m - e - 5, y, e * 2 + 10, 1); r(C.oro2, m - e - 2, y, e * 2 + 4, 1); r("#08090e", m - e, y, e * 2, 1); if (y > ar + 20) r("#1d120f", m - e + 4, y, e * 2 - 8, 1); if (y > ar + 32) r("#3a1a10", m - e + 9, y, e * 2 - 18, 1); }
    for (let a = -an + 3; a < an; a += 7) { r("#14121c", m + a - 1, ar + 5, 4, s - ar - 5); r("#565d6e", m + a, ar + 5, 2, s - ar - 5); r("#7f889b", m + a, ar + 5, 1, s - ar - 5); } for (const y of [ar + 14, ar + 26, ar + 38]) { r("#565d6e", m - an, y, an * 2, 2); r("#7f889b", m - an, y, an * 2, 1); for (let a = -an + 3; a < an; a += 7) r(C.oro, m + a, y, 1, 1); }
    r(C.oro, m - 6, ar - 5, 12, 3); for (const q of [-6, -1, 4]) r("#e8bd6a", m + q, ar - 8, 2, 4); r("#8f2a30", m - 3, ar - 4, 1, 1); r("#8f2a30", m + 2, ar - 4, 1, 1);
    /* pendones reales quemados y saeteras */
    for (const a of [m - an - 30, m + an + 14]) if (a > 14 && a + 17 < w - 12) { r("#5a3d28", a - 2, 39, 20, 2); r(C.oro, a - 3, 39, 2, 2); r(C.oro, a + 18, 39, 2, 2); r(C.junta, a - 1, 41, 18, 33); r(C.azul, a, 41, 16, 32); r(C.azul1, a, 41, 4, 32); for (let k = 0; k < 16; k += 2) { const l = (k * 7) % 9; r(C.junta, a + k, 73 - l, 2, l + 1); r("#ff8a3a", a + k, 72 - l, 1, 1); } for (const [p, q] of [[4, 50], [7, 48], [10, 50]]) r(C.oro, a + p, q, 2, 4); r(C.oro, a + 4, 53, 8, 3); }
    for (const a of [Math.round(w * 0.05), w - 13]) { r(C.junta, a - 2, 46, 8, 20); r("#4a5268", a - 2, 45, 8, 1); r("#08090e", a + 1, 48, 2, 16); r("#a8431f", a + 1, 58, 2, 5); }
    /* calle de losas, cascotes y un yelmo olvidado */
    r(C.losa, 0, s, w, h - s); r(C.canto, 0, s, w, 1); r("#1a1c25", 0, s + 1, w, 2); for (let y = s + 9, f = 0; y < h; y += 9, f++) { r(C.losa2, 0, y, w, 1); for (let a = (f * 13) % 23; a < w; a += 23) r(C.losa2, a, y - 8, 1, 8); }
    for (let i = 0; i < 12; i++) { const a = rnd() * w, d = s + 5 + rnd() * (h - s - 10); r("#1a1c25", a, d + 1, 4, 2); r(C.canto, a, d, 3, 2); } for (let i = 0; i < 9; i++) r(i % 2 ? "#a8431f" : "#ff8a3a", rnd() * w, s + 4 + rnd() * (h - s - 6), 2, 1);
    const q = Math.round(w * 0.45); r("#14121c", q - 1, h - 11, 11, 8); r("#565d6e", q, h - 10, 9, 6); r("#7f889b", q + 1, h - 10, 6, 1); r("#08090e", q, h - 7, 5, 2); r(C.azul1, q + 6, h - 13, 5, 3);
    if (abismo) { x.fillStyle = "rgba(70,36,120,.3)"; x.fillRect(0, 0, w, h); }
    c.luces = [[m - an - 9, s - 24, "brasero"], [m + an + 9, s - 24, "brasero"]]; c.ceniza = true; return c;
  }
  /* 0.31: la ultima puerta. Una pared sin fin, el arco de piedra roto y la grieta en el suelo */
  function fondoPuerta(w, h) {
    const [c, x, r] = lienzoDe(w, h), rnd = semilla(131), s = SUELO - 18, cxo = w - 54;
    r("#0b0812", 0, 0, w, h); for (let i = 0; i < w * 0.7; i++) { const a = rnd() * w, b = rnd() * s, an = 7 + rnd() * 16, al = 4 + rnd() * 8; r("#0d0a16", a - 1, b, an + 2, al + 1); r(rnd() < 0.5 ? "#15101f" : "#1a1427", a, b, an, al); r("#241b36", a + 1, b, an - 3, 1); }
    for (let k = 9; k > 0; k--) { x.fillStyle = "rgba(92,58,160,0.05)"; x.beginPath(); x.ellipse(cxo, 58, k * 13, k * 9, 0, 0, 7); x.fill(); }
    /* arco de la puerta: dovelas con una runa apagada cada una */
    for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 + k / 12), p = cxo + Math.cos(a) * 74, q = 64 + Math.sin(a) * 58; if (p > w + 8) continue; r("#07050c", p - 7, q - 6, 15, 13); r("#3a3050", p - 6, q - 5, 13, 11); r("#54466f", p - 6, q - 5, 13, 1); r("#241c36", p - 6, q + 4, 13, 2); r("#7a68a4", p - 1, q - 2, 1, 5); r("#7a68a4", p + (k % 2 ? 0 : -3), q - 1 + (k % 3), 3, 1); }
    for (const p of [cxo - 74, cxo + 74]) for (let q = 66; q < s; q += 11) { r("#07050c", p - 7, q, 15, 11); r("#3a3050", p - 6, q + 1, 13, 9); r("#54466f", p - 6, q + 1, 13, 1); }
    r("#050309", cxo - 66, 62, 132, s - 62); x.fillStyle = "#050309"; x.beginPath(); x.ellipse(cxo, 64, 66, 51, 0, Math.PI, 0); x.fill();
    /* suelo */
    r("#17121f", 0, s, w, h - s); r("#3a3050", 0, s, w, 1); r("#0a0711", 0, s + 1, w, 2); for (let i = 0; i < 44; i++) { const a = rnd() * w, d = s + 4 + rnd() * (h - s - 6), l = 3 + rnd() * 10; r(rnd() < 0.5 ? "#100c17" : "#231b31", a, d, l, 1); }
    const G = []; let a = w - 4, d = s + 21; while (a > w * 0.3) { const l = 5 + rnd() * 9, e = Math.max(1, Math.round(6 * (a / w) - 1)); a -= l; d += rnd() * 5 - 2.4; d = Math.max(s + 15, Math.min(s + 28, d)); r("#040208", a - 1, d - 1, l + 2, e + 2); r("#5a36a8", a, d, l, e); if (e > 2) r("#c8aaff", a, d + Math.floor(e / 2), l, 1); G.push([Math.round(a), Math.round(d), Math.round(l)]); }
    c.grieta = G; c.tonoGrieta = "150,100,255"; c.luces = []; return c;
  }
  const FONDO = { 6: (...a) => fondoPuerta(...a), 1: fondoMina, 2: (...a) => fondoCripta(...a), 3: fondoSalones, 4: fondoCiudadela, 5: (...a) => fondoNido(...a) };
  function fondoTienda(w, h) {
    const [c, , r] = lienzoDe(w, h), rnd = semilla(21); muro(r, rnd, w, h, false);
    /* repisas con mercaderia */
    const bot = (a, b, col, luz) => { r("#14121c", a - 1, b - 9, 8, 9); r(col, a, b - 6, 6, 6); r(luz, a + 1, b - 5, 1, 3); r("#9a7453", a + 2, b - 8, 2, 2); };
    for (const y of [30, 54]) for (const [a, l] of [[4, w / 2 - 44], [w / 2 + 38, w / 2 - 42]]) { r("#14121c", a - 1, y - 1, l + 2, 5); r(P.viga2, a, y, l, 2); r(P.viga, a, y + 2, l, 1); }
    const der = w / 2 + 40;
    bot(8, 30, "#b5383e", "#ff9a9a"); bot(18, 30, "#4e9f95", "#b8f0e4"); bot(28, 30, "#b5383e", "#ff9a9a");
    r("#7d8590", 9, 40, 3, 14); r("#dfe2da", 9, 40, 1, 13); r("#8a6038", 6, 50, 9, 2); r("#6b7078", 22, 44, 11, 10); r("#a3a6a4", 23, 44, 9, 2); r("#e2a43b", 26, 47, 3, 3);
    bot(der + 2, 30, "#6a9f3e", "#d6f0a0"); r("#8a6038", der + 14, 23, 9, 7); r("#c9956f", der + 14, 23, 9, 1); r("#dacba8", der + 27, 20, 3, 10); r("#dacba8", der + 31, 22, 3, 8);
    r("#54678a", der + 2, 44, 10, 10); r("#8fa8d0", der + 3, 45, 8, 1); r("#dfe2da", der + 6, 46, 2, 6); r("#dfe2da", der + 4, 48, 6, 2); r("#5a3a78", der + 18, 45, 11, 9); r("#e2a43b", der + 18, 48, 11, 1); r("#e2a43b", der + 22, 46, 3, 5);
    c.luces = [[Math.round(w / 2 - 34), 16]]; return c;
  }
  function mostrador(w, y) {
    px(0, y - 1, "#14121c", w, 1); px(0, y, "#8a6038", w, 3); px(0, y, "#b98a4c", w, 1); px(0, y + 3, "#3a2420", w, 1); px(0, y + 4, "#60402c", w, 30);
    for (let a = 10; a < w; a += 24) px(a, y + 4, "#3a2420", 1, 30);
    const m = Math.round(w / 2); /* balanza y monedas */
    px(m + 40, y - 2, "#e2a43b", 12, 2); px(m + 45, y - 16, "#e2a43b", 2, 15); px(m + 37, y - 16, "#ffd76a", 18, 1); px(m + 36, y - 10, "#e2a43b", 6, 2); px(m + 50, y - 8, "#e2a43b", 6, 2); px(m + 38, y - 15, "#8a6a2c", 1, 5); px(m + 53, y - 15, "#8a6a2c", 1, 7);
    for (const [a, n] of [[-58, 3], [-52, 5], [-46, 2]]) for (let i = 0; i < n; i++) { px(m + a, y - 2 - i * 2, "#8a6a2c", 5, 2); px(m + a, y - 2 - i * 2, "#ffd76a", 5, 1); }
  }
  /* tono: naranja en la mina, verde de cripta */
  const FUEGO = { mina: ["255,140,50", "#d9482b", "#f08a35", "#ffd76a", "#6f4d35"], cripta: ["90,220,150", "#1f7a55", "#4fd08a", "#d8ffe0", "#dacba8"], runa: ["90,190,255", "#1f5f8a", "#5fc4f0", "#e8fbff", "#5d6a70"], brasero: ["255,120,40", "#c8361f", "#f0702a", "#ffd76a", "#3a2a2c"] };
  function llama(x, y, tono = "mina") {
    const [luz, c0, c1, c2, palo] = FUEGO[tono];
    const v = quieto ? 0 : Math.sin(t / 90) * 1.5 + Math.sin(t / 37);
    cx.globalCompositeOperation = "lighter"; [42 + v, 29, 17].forEach((r) => { cx.fillStyle = `rgba(${luz},.06)`; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill(); }); cx.globalCompositeOperation = "source-over";
    if (tono === "brasero") { /* cuenco de hierro sobre tres patas, con fuego alto */
      const f = quieto ? 0 : Math.floor(t / 110) % 3; for (const [a, b, w2, h2, c] of [[-7, -5, 15, 7, c0], [-5, -10 - f, 4, 7, c0], [2, -12 + f, 4, 8, c0], [-5, -5, 11, 5, c1], [-2, -13 + (f === 1), 4, 9, c1], [-3, -4, 7, 4, c2], [-1, -8 + f, 2, 5, c2]]) px(x + a, y + b, c, w2, h2);
      px(x - 9, y + 2, "#14121c", 19, 7); px(x - 8, y + 2, "#5d5a62", 17, 2); px(x - 8, y + 4, "#3f3c45", 17, 2); px(x - 6, y + 6, "#2c2a32", 13, 2); for (const a of [-6, 0, 6]) px(x + a - 1, y + 8, "#14121c", 3, 17); for (const a of [-6, 0, 6]) px(x + a, y + 8, "#4a4751", 1, 16);
      if (!quieto && Math.random() < 0.12) parts.push({ x: x + azar(-5, 5), y: y - 8, vx: azar(-8, 8), vy: azar(-34, -14), v: 800, c: c1 }); return;
    }
    px(x - 1, y + 2, palo, 3, 5); if (tono === "mina") px(x - 3, y + 3, "#7d8590", 7, 2); px(x - 2, y, c0, 5, 3); px(x - 1, y - 3 - (v > 0), c1, 3, 5); px(x + (v > 1), y - 6 - (v < 0), c1, 1, 3); px(x - 1, y - 1, c2, 3, 3);
    if (!quieto && Math.random() < 0.05) parts.push({ x: x + azar(-2, 2), y: y - 5, vx: azar(-6, 6), vy: azar(-22, -10), v: 800, c: c1 });
  }

  /* ---------- colocar a cada uno ---------- */
  const PUESTOS_H = { 1: [[0, 0]], 2: [[8, 5], [-9, -6]], 3: [[14, 5], [-8, 7], [2, -7]], 4: [[22, 6], [-3, 9], [10, -8], [-16, -5]], 5: [[27, 6], [1, 10], [16, -8], [-19, 3], [-5, -11]] };
  function colocar() {
    const n = heroes.length, e = enemigos.length, bx = n > 2 ? 36 : n > 1 ? 34 : espectros.length || e > 2 ? 28 : Math.max(32, W * 0.2);
    const orden = heroes.map((h, i) => i), bajo = heroes.findIndex((h) => h.clase === "Runista"); /* la enana va delante para que no la tapen */
    if (n > 2 && bajo > 1) { orden[bajo] = 1; orden[1] = bajo; }
    heroes.forEach((h, i) => { const p = (PUESTOS_H[n] || PUESTOS_H[5])[orden[i]] || [0, 0]; h.x = bx + p[0]; h.y = SUELO + p[1]; });
    const paso = e > 3 ? 27 : n > 3 ? 33 : 36, x1 = W - 25;
    enemigos.forEach((q, i) => { const k = e - 1 - i; q.x = e === 1 ? W - Math.max(42, W * 0.24) : x1 - k * paso; q.y = SUELO + (e === 1 ? 0 : i % 2 ? -7 : 5); });
    const jefe = enemigos.findIndex((q) => GRANDE[q.spr]);
    if (jefe >= 0) { let k = 0; enemigos.forEach((q, i) => { if (i === jefe) { q.x = W - GRANDE[q.spr].x; q.y = SUELO + GRANDE[q.spr].y; } else { q.x = W - [104, 66, 128][k % 3]; q.y = SUELO + [4, 7, 0][k % 3]; k++; } }); }
    const hueco = (heroes[0] ? Math.max(...heroes.map((h) => h.x)) : 30), pri = enemigos.length ? Math.min(...enemigos.map((q) => q.x - (GRANDE[q.spr] ? GRANDE[q.spr].frente : 0))) : W - 40;
    espectros.forEach((s, i) => { if (GRANDE[ESPECTRO[s.alma]] && !s.peq) { s.x = Math.round(hueco + Math.max(24, (pri - hueco) * 0.45)); s.y = SUELO - 6; return; } s.x = Math.round(hueco + (pri - hueco) * (espectros.length > 1 ? (i ? 0.62 : 0.4) : 0.5)); s.y = SUELO + (i % 2 ? -8 : 1); });
  }
  /* 0.44: con la Tejedora, los Salones amanecen cubiertos de seda y con bultos colgando */
  let tela = null;
  function telaranas() {
    if (tela && tela.width === W) return tela; const [c, x, r] = lienzoDe(W, ALTO); tela = c; x.globalAlpha = 0.62;
    const hilo = (a, b, d, e, col) => { const n = Math.max(Math.abs(d - a), Math.abs(e - b), 1); for (let i = 0; i <= n; i++) r(col, a + ((d - a) * i) / n, b + ((e - b) * i) / n + Math.sin((i / n) * 3.14) * 2, 1, 1); };
    for (const [ox, oy, k] of [[0, 0, 1], [W - 1, 0, -1]]) { const R = [[78, 0], [70, 22], [52, 42], [26, 54], [0, 60]].map(([a, b]) => [ox + a * k, oy + b]); R.forEach(([a, b]) => hilo(ox, oy, a, b, "#cfc6dd")); for (const f of [0.28, 0.5, 0.72, 0.94]) for (let i = 0; i < 4; i++) hilo(ox + (R[i][0] - ox) * f, oy + (R[i][1] - oy) * f, ox + (R[i + 1][0] - ox) * f, oy + (R[i + 1][1] - oy) * f, "#a79bb8"); }
    x.globalAlpha = 1; for (const [a, l, h] of [[Math.round(W * 0.3), 16, 22], [Math.round(W * 0.47), 30, 26]]) { r("#a79bb8", a, 0, 1, l); for (let j = 0; j < h; j++) { const an = Math.round(Math.sin(((j + 1) / (h + 1)) * 3.14) * 6) + 1; r("#14121c", a - an - 1, l + j, an * 2 + 3, 1); r(j % 4 === 3 ? "#7d728c" : "#b9aec9", a - an, l + j, an * 2 + 1, 1); r("#e4deee", a - an + 1, l + j, 2, 1); r("#8d8299", a + an - 1, l + j, 2, 1); } r("#3a2f45", a - 2, l + 6, 2, 1); r("#3a2f45", a + 2, l + 6, 2, 1); }
    return tela;
  }
  const ojoDe = (e) => [e.x + e.dx - 2, e.y + e.dy - 71], RUNA_X = () => Math.round(W * 0.31);
  const reposo = (e, es) => (e.spr === "Q" && (es || estado).inh ? "abre" : e.spr === "D" && (es || estado).inh ? "inhala" : e.spr === "CO" && (es || estado).mazo ? "alza" : e.spr === "RC" && (es || estado).espejo ? "espejo" : e.spr === "GR" && (es || estado).hondo ? "hundido" : e.apunta ? "carga" : "quieto");
  const actor = (o) => ({ pose: "quieto", dx: 0, dy: 0, flash: 0, ver: true, corte: 0, ...o });
  function foto(s, M) {
    const c = s.combate, g = M.grupo(s);
    return {
      heroes: g.map((h) => ({ clase: h.clase, look: `${h.clase}|${h.traje}`, caido: h.caido, atu: h.aturdido, sil: h.silenciado, seda: h.seda, helado: h.helado })),
      enemigos: c ? c.enemigos.map((e) => ({ spr: e.eco ? "Z" : e.spr, eco: !!e.eco, fig: e.eco ? e.spr : e.spr === "N" && ((s.piso - 1) % 5) + 1 === 4 ? "NO" : e.spr === "D" ? M.dragonDe(s).fig + (c.furiaDragon ? "F" : "") : e.spr, hp: Math.max(0, e.hp), max: e.max, afijo: e.afijo, sang: e.sang > 0, atr: e.atrapado > 0, marca: e.marca > 0, papel: M.capitanDe(s) === e ? "cap" : M.frenteDe(s) === e ? "fre" : "", apunta: !!(e.estados && e.estados.apunta) })) : null,
      espectros: c ? (c.espectros || []).map((x) => ({ alma: x.alma, peq: !!x.pequeno })) : [],
      estado: c ? { ven: c.veneno > 0 && c.venAcum > 0, fue: c.quemado > 0 && c.queAcum > 0, hie: c.hielo > 0 || c.hieloRoto > 0, atu: c.aturdido > 0, grito: c.gritoTurnos > 0, inh: c.cargando > 0, mazo: c.mazo > 0, espejo: c.reina > 0, hondo: c.hondo > 0, marca: c.hondo > 0 ? c.marcado : -1, ...(c.puerta ? { trazos: c.puerta.trazos, fase: c.puerta.fase } : {}) } : {},
      almas: s.clase === "Nigromante" ? s.almas.length : 0,
      trampas: c && s.clase === "Cazadora" ? (c.trampas || []).slice() : [],
      runa: g.map((h) => (h.circulo && h.circulo.t > 0 ? h.circulo.k : null)).find(Boolean) || null,
      canta: g.map((h) => !!h.cancion && !h.caido)
    };
  }
  /* pone la escena tal como quedo la partida */
  function asentar(f) {
    heroes = f.heroes.map((h, i) => Object.assign(heroes[i] && heroes[i].clase === h.clase ? heroes[i] : actor({}), h, { pose: "quieto", dx: 0, dy: 0 }));
    if (f.enemigos) enemigos = f.enemigos.map((e, i) => Object.assign(enemigos[i] || actor({}), e, { pose: reposo(e, f.estado), dx: 0, dy: 0, ver: e.hp > 0, corte: 0 }));
    espectros = f.espectros.map((e, i) => Object.assign(espectros[i] || actor({ esp: true }), e, { pose: "quieto", dx: 0, corte: 0 }));
    estado = f.estado; almas = f.almas; trampas = f.trampas || []; runa = f.runa; heroes.forEach((h, i) => { h.canta = f.canta && f.canta[i]; }); circulo = rayo = bomba = null; tinte = 0; colorTinte = "143,162,255"; colocar();
  }

  /* ---------- dibujar un cuadro ---------- */
  const MITAD = [[0, -1], [3, 0], [3, 1], [0, 2]];
  const sombra = (x, y, r) => { cx.fillStyle = "rgba(8,8,14,.45)"; MITAD.forEach(([d, k]) => cx.fillRect(Math.round(x - r - d), Math.round(y + k), Math.round((r + d) * 2), 1)); };
  /* 0.22: runas del arma. filo = puntos de la hoja en la ultima figura dibujada, contados desde los pies */
  let filo = null;
  const runasDe = (o) => ((o && o.look && o.look.split("|")[2]) || "").split("+").map((r) => window.MD_ARTE_EQUIPO.RUNAS[r]).filter(Boolean);
  function brillaRuna(o) {
    const rs = runasDe(o); if (!rs.length || !filo || !filo.length) return;
    rs.forEach(([a, b, como], k) => {
      const [fx, fy] = filo[Math.floor(Math.random() * filo.length)], x = Math.round(o.x + o.dx) + fx, y = Math.round(o.y + o.dy) + fy, u = Math.random(), c = u < 0.6 ? a : b, p = (q) => parts.push({ x, y, vx: 0, vy: 0, v: 500, c, n: 1, ...q });
      if (como === "orbita") { const m = filo.reduce((q, f) => [q[0] + f[0], q[1] + f[1]], [0, 0]).map((q) => q / filo.length); for (const s of [0, 3.14]) { const q = t / 420 + s + k; px(o.x + o.dx + m[0] + Math.cos(q) * 13, o.y + o.dy + m[1] + Math.sin(q) * 7, "#14121c", 4, 4); px(o.x + o.dx + m[0] + Math.cos(q) * 13 + 1, o.y + o.dy + m[1] + Math.sin(q) * 7 + 1, s ? a : b, 2, 2); } if (Math.random() < 0.05) p({ vy: -10 }); return; }
      const r = Math.random();
      if (como === "llama" && r < 0.3) p({ vx: azar(-5, 5), vy: azar(-36, -16), v: azar(260, 520), n: u < 0.5 ? 2 : 1 });
      else if (como === "nieve" && r < 0.12) p({ vx: azar(-6, 3), vy: azar(8, 18), v: 1100, c: u < 0.4 ? a : b, n: 1 + (u < 0.3) });
      else if (como === "chispa" && r < 0.05) { let q = x, w = y; for (let i = 0; i < 5; i++) { parts.push({ x: q, y: w, vx: 0, vy: 0, v: 110, c: i % 2 ? a : b, n: 2 }); q += azar(-5, 6); w += azar(-5, 5); } }
      else if (como === "gota" && r < 0.07) p({ vy: 4, g: 170, v: 700, c: a, n: 2 });
      else if (como === "hilo" && r < 0.1) p({ vx: (o.x - x) * 1.5, vy: (o.y - 26 - y) * 1.5, v: 640, n: 2 });
      else if (como === "destello" && r < 0.05) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) parts.push({ x: x + i, y: y + j, vx: 0, vy: 0, v: 170, c: i || j ? a : "#ffffff", n: 1 });
      else if (como === "luz" && r < 0.12) p({ vx: azar(-3, 3), vy: azar(-16, -6), v: 900, n: 1 + (u < 0.3) });
      else if (como === "humo" && r < 0.12) p({ vx: azar(-8, 2), vy: azar(-16, -6), v: 750, c: u < 0.75 ? a : b, n: u < 0.5 ? 3 : 2 });
      else if (como === "esquirla" && r < 0.06) p({ vx: azar(-20, 20), vy: azar(-34, -10), g: 180, v: 480, n: 2 });
      else if (como === "estela" && r < 0.16) p({ vx: azar(-70, -35), v: 240, n: 2 });
      else if (como === "nota" && r < 0.02) ef("nota", x, y, 800, { c: a });
    });
  }
  /* al pegar, el golpe suelta el color de la runa; las que roban vida la traen de vuelta */
  function impactoRuna(h, e) {
    runasDe(h).forEach(([a, b, como]) => { son(SON_RUNA[como], { tras: 60 }); const x = e.x - (GRANDE[e.spr] ? 18 : 6), y = e.y - (GRANDE[e.spr] ? 44 : 20); chispas(x, y, [a, b], 9, 60, como === "llama" ? 90 : 40); if (como === "hilo") for (let i = 0; i < 7; i++) parts.push({ x: x + azar(-6, 6), y: y + azar(-8, 8), vx: (h.x - x) * 1.7, vy: (h.y - 28 - y) * 1.7, v: 560, c: i % 2 ? a : b, n: 2 }); });
  }
  function figura(o, quien, md, aura) {
    const p = o.pose, n = quieto ? 0 : Math.floor((t + o.x * 13) / (p === "quieto" ? 230 : 120));
    const v = A.sprite(quien, p, n, estilo, o.flash > 0 ? "golpe" : md, aura), inv = md === "espectro";
    const x = ent(o.x + o.dx), y = ent(o.y + o.dy), a = x - (inv ? v.width - v.ex : v.ex), al = ent(v.height * (1 - o.corte)); if (al < 1) return [x, y];
    cx.save(); if (inv && GRANDE[quien]) { const z = GRANDE[quien].esp, w2 = Math.round(v.width * z), h2 = Math.round(v.height * z); cx.translate(x, y); cx.scale(-1, 1); cx.drawImage(v, 0, 0, v.width, v.height, -Math.round(v.ex * z), -Math.round(v.ey * z) + 2, w2, h2); cx.restore(); return [x, y - 30]; }
    if (o.eco) { const z = GRANDE[quien].esp, w2 = Math.round(v.width * z), h2 = Math.round(v.height * z), v2 = A.sprite(quien, p, n, estilo, "espectro"); cx.globalAlpha = 0.9 * (1 - o.corte); cx.drawImage(v2, 0, 0, v.width, v.height, x - Math.round(v.ex * z), y - Math.round(v.ey * z) + 2, w2, h2); if (o.flash > 0) { cx.globalAlpha = 0.6; cx.drawImage(v, 0, 0, v.width, v.height, x - Math.round(v.ex * z), y - Math.round(v.ey * z) + 2, w2, h2); } cx.restore(); return [x, y - 30]; }
    if (inv) { cx.translate(2 * a + v.width, 0); cx.scale(-1, 1); }
    cx.drawImage(v, 0, 0, v.width, al, a, y - v.ey + v.height - al, v.width, al); cx.restore(); filo = v.filo;
    return [a + (v.orbe ? v.orbe[0] : v.width / 2), y - v.ey + (v.orbe ? v.orbe[1] : 10)];
  }
  const LLAMITA = [["..z..", ".zz..", ".zyz.", ".zyz.", "..z.."], [".z...", "..zz.", ".zyz.", ".zyz.", "..z.."]];
  function alma(x, y, f) { LLAMITA[Math.floor(t / 160 + f) % 2].forEach((l, j) => [...l].forEach((p, i) => { if (p !== ".") px(Math.round(x) + i - 2, Math.round(y) + j - 3, p === "z" ? "#8fa2ff" : "#f2f4ff"); })); }
  const lugarAlma = (i) => { const h = heroes[yo] || heroes[0], a = t / 900 + (i * 6.283) / Math.max(3, almas); return [h.x - 15 + Math.cos(a) * 11, h.y - 58 + Math.sin(a) * 5]; };
  const NUM = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 3, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 2, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], "+": [0, 2, 7, 2, 0] };
  function numero(n) {
    const g = n.g || 2, x0 = ent(Math.max(2, Math.min(W - n.v.length * 4 * g, Math.round(n.x) - n.v.length * 2 * g))), y0 = Math.max(2, ent(n.y - 15 * Math.sin(Math.min(1, n.t / 260) * 1.57)));
    for (const [c, o] of [["#0c0c14", 1], [n.c, 0]]) { cx.fillStyle = c; [...n.v].forEach((d, i) => (NUM[d] || []).forEach((f, j) => { for (let b = 0; b < 3; b++) if (f & (4 >> b)) cx.fillRect(x0 + (i * 4 + b) * g - o, y0 + j * g - o, g + o * 2, g + o * 2); })); }
  }
  const ESTRELLA = ["#ffe08a", "#fff3dc", "#e2a43b"];
  function adornos(e, i, alto) {
    const x = e.x + e.dx, y = e.y;
    if (!quieto && Math.random() < 0.09) {
      if (estado.ven) parts.push({ x: x + azar(-12, 12), y: y - azar(4, 26), vx: 0, vy: -14, v: 600, c: "#8fd16f", n: 2 });
      if (estado.fue) parts.push({ x: x + azar(-12, 12), y: y - azar(2, 24), vx: azar(-4, 4), vy: -30, v: 500, c: Math.random() < 0.5 ? "#ffd76a" : "#f0703a", n: 2 });
      if (e.sang) parts.push({ x: x + azar(-8, 8), y: y - azar(10, 22), vx: 0, vy: 10, g: 120, v: 500, c: "#c0303c", n: 1 });
    }
    if (estado.grito && (e.spr === "O" || e.spr === "RO") && !quieto && Math.random() < 0.16) parts.push({ x: x + azar(-16, 16), y: y - azar(6, alto - 10), vx: 0, vy: -34, v: 420, c: Math.random() < 0.6 ? "#ff5a3a" : "#ffb070", n: 2 });
    if (estado.atu) for (let k = 0; k < 3; k++) { const a = t / 260 + k * 2.09; px(x + Math.cos(a) * 11, y - alto - 1 + Math.sin(a) * 3, ESTRELLA[k], 2, 2); }
    if (e.spr === "D" && !quieto && e.pose !== "duerme") {
      const [bx, by] = bocaDe(e), f = fuegoDe(e);
      if (e.pose === "inhala") { for (let k = 0; k < 2; k++) { const a = azar(1.9, 4.4), r = azar(26, 54); parts.push({ x: bx + Math.cos(a) * r, y: by + Math.sin(a) * r, vx: -Math.cos(a) * r * 2.4, vy: -Math.sin(a) * r * 2.4, v: 400, c: f[Math.floor(azar(0, 3))], n: 2 }); } const p = Math.floor(t / 200) % 2; const ax = bx - 20, ay = Math.max(3, by - 34); px(ax, ay, "#14121c", 6, 14); px(ax + 1, ay + 1, p ? "#ff5a4a" : "#ffd76a", 4, 7); px(ax + 1, ay + 10, p ? "#ff5a4a" : "#ffd76a", 4, 3); }
      else if (Math.random() < 0.08) parts.push({ x: bx - 6 + azar(-2, 2), y: by - 8, vx: azar(-12, -2), vy: azar(-20, -8), v: 900, c: Math.random() < 0.4 ? f[1] : "#6b6570", n: 2 });
    }
    if (e.atr) { for (const k of [-1, 1]) { px(x + (k < 0 ? -13 : 7), y - 1, "#6b7078", 7, 2); for (let d = 0; d < 3; d++) px(x + k * (6 + d * 3) - 1, y - 4, "#dfe2da", 1, 3); } }
    if (e.apunta) { const p = Math.floor(t / 220) % 2; px(x - 1, y - alto - 8, "#14121c", 4, 9); px(x, y - alto - 7, p ? "#ff5a4a" : "#ffd76a", 2, 4); px(x, y - alto - 2, p ? "#ff5a4a" : "#ffd76a", 2, 2); }
    if (e.marca) { const c = "#e8785a"; for (const k of [-1, 1]) for (const h of [0, 1]) { const a = x + k * 19, b = h ? y + 2 : y - alto; px(k < 0 ? a : a - 4, b, c, 5, 1); px(a, h ? b - 4 : b, c, 1, 5); } }
    if (e.papel && !GRANDE[e.spr]) insignia(e, x, y, alto);
    if (estilo !== "ocho") medidor(e, i, alto);
  }
  /* 0.57: el capitan lleva un estandarte a la espalda; el del frente, un escudo clavado en el piso */
  const ESCUDO = ["1111111", "1222331", "1224331", "1244431", "1224331", "1222331", "0122310", "0012100", "0001000"], ESC_C = { 1: "#14121c", 2: "#dbe6ee", 3: "#8fa8bb", 4: "#d0922f" };
  function insignia(e, x, y, alto) {
    const o = quieto ? 0 : Math.round(Math.sin(t / 300));
    if (e.papel === "cap") { const a = Math.min(Math.round(x + 13), W - 5), g = a + 15 > W ? -14 : 0, b = Math.round(y - Math.max(alto, 40) - 9); px(a - 1, b - 1, "#14121c", 3, y - b - 6); px(a, b, "#b98a54", 1, y - b - 8); const f = a + 1 + g; px(f, b, "#14121c", 13, 10); px(f + (g ? 1 : 0), b + 1, "#b8322c", 12, 8); px(f + (g ? 1 : 0), b + 1, "#e0574a", 12, 2); px(g ? f - 1 - o : f + 11 + o, b + 4, "#14121c", 3, 2); px(f + 4, b + 4, "#ffd76a", 1, 3); px(f + 6, b + 3, "#ffd76a", 1, 4); px(f + 8, b + 4, "#ffd76a", 1, 3); px(f + 4, b + 6, "#ffd76a", 5, 1); px(a - 1, b - 2, "#ffd76a", 3, 2); return; }
    const a = Math.round(x - 25), b = Math.round(y - 17); ESCUDO.forEach((f, j) => [...f].forEach((q, k) => { if (q !== "0") px(a + k * 2, b + j * 2, ESC_C[q], 2, 2); }));
  }
  /* vida y flecha de tu objetivo */
  function medidor(e, i, alto) {
    const x = e.x + e.dx, y = e.y; if (GRANDE[e.spr]) { if (i === objetivo) mira(x + GRANDE[e.spr].mira[0], y + GRANDE[e.spr].mira[1]); return; }
    const an = 26, w = Math.round((an - 2) * Math.max(0, e.hp) / e.max), bx = Math.round(x - an / 2), by = Math.round(y + 5); px(bx, by, "#0c0e14", an, 4); px(bx + 1, by + 1, "#4a2326", an - 2, 2); if (w > 0) { px(bx + 1, by + 1, "#d04a50", w, 2); px(bx + 1, by + 1, "#ef8a86", w, 1); }
    if (i === objetivo) mira(x, y - alto - 11);
  }
  /* sobre el heroe: estrellas si esta aturdido, runa muda si el Chaman lo silencio */
  function malestar(o) {
    const x = Math.round(o.x + o.dx), y = Math.round(o.y) - 64;
    if (o.atu) for (let k = 0; k < 3; k++) { const a = (quieto ? 0 : t / 260) + k * 2.09; const p = Math.round(x + Math.cos(a) * 13), b = Math.round(y + Math.sin(a) * 4); px(p - 2, b - 1, "#14121c", 5, 3); px(p - 1, b - 2, "#14121c", 3, 5); px(p - 1, b, ESTRELLA[k], 3, 1); px(p, b - 1, ESTRELLA[k], 1, 3); }
    if (estado.hondo && heroes[estado.marca] === o) { const t = performance.now() / 90, x0 = Math.round(o.x + o.dx); for (let q = 0; q < 7; q++) px(x0 - 16 + q * 5, SUELO + 7 - Math.abs(Math.round(Math.sin(t + q * 1.7) * 3)), q % 2 ? "#a08060" : "#7a5a40", 3, 2); } /* 0.45: el piso tiembla bajo el marcado */
    if (o.helado) { const a = Math.round(o.x + o.dx), b = Math.round(o.y); for (const [q, w, h] of [[-13, 4, 9], [-9, 4, 14], [-4, 3, 7], [3, 4, 11], [8, 4, 16], [12, 3, 8]]) { px(a + q - 1, b - h, "#1d3a52", w + 2, h + 3); px(a + q, b - h + 1, "#8fd4f0", w, h + 1); px(a + q, b - h + 1, "#e6fbff", 1, h); px(a + q + 1, b - h, "#e6fbff", 1, 1); } for (const [q, d] of [[-6, 30], [5, 38], [-2, 22], [7, 24]]) { px(a + q, b - d, "#bfeeff", 3, 3); px(a + q, b - d, "#ffffff", 1, 1); } } /* 0.46 */
    if (o.seda) for (let k = 0; k < 6; k++) { const b = Math.round(o.y - 8 - k * 7), a = Math.round(o.x + o.dx) - 11 + (k % 2) * 2; for (let q = 0; q < 20; q += 2) px(a + q, b + Math.round(Math.sin(q / 3 + k) * 1.4) - (k % 2 ? q : 20 - q) / 5, q % 6 ? "#efeaff" : "#b9aec9", 2, 1); } /* 0.44 */
    if (o.sil) { const b = y - 6 + (quieto ? 0 : Math.round(Math.sin(t / 240) * 1.2)); px(x - 7, b, "#14121c", 15, 10); px(x - 3, b + 10, "#14121c", 4, 2); px(x - 6, b + 1, "#c79bf0", 13, 8); px(x - 2, b + 9, "#c79bf0", 2, 2); for (let k = 0; k < 6; k++) { px(x - 3 + k, b + 2 + k, "#4a1f6e", 2); px(x + 3 - k, b + 2 + k, "#4a1f6e", 2); } }
  }
  /* 0.31: la runa de Thrain en la pared, con sus cinco trazos */
  function runaPared(n) {
    const a = RUNA_X(), L = [[0, 6, 0, 46], [0, 10, 13, 20], [13, 20, 0, 30], [0, 22, -13, 12], [0, 34, -13, 44]], b = quieto ? 0.5 : 0.5 + Math.sin(t / 340) * 0.5;
    L.forEach(([x0, y0, x1, y1], i) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), ok = i < n; for (let k = 0; k <= m; k++) { const x = a + (x1 - x0) * k / m + x0, y = y0 + (y1 - y0) * k / m; if (ok) { cx.fillStyle = `rgba(255,190,80,${0.1 + b * 0.08})`; cx.fillRect(Math.round(x) - 3, Math.round(y) - 3, 8, 8); } px(x, y, ok ? (k % 7 < 2 ? "#fff3c0" : "#ffc83a") : "#3d3258", 2, 2); } });
  }
  const fondoY = (o) => o.y - (GRANDE[o.spr] ? 20 : 0); // el jefe se pinta detras de su tropa
  function barraJefe(e) { if (document.body.classList.contains("piedra")) return; /* 0.50: su vida ya esta en la losa */ const an = 92, x = Math.round(W - 50 - an / 2), y = ALTO - 6, w = Math.round((an - 2) * Math.max(0, e.hp) / e.max); px(x - 1, y - 1, "#14121c", an + 2, 6); px(x, y, "#e2a43b", an, 4); px(x + 1, y + 1, "#4a2326", an - 2, 2); if (w > 0) { px(x + 1, y + 1, "#d04a50", w, 2); px(x + 1, y + 1, "#ef8a86", w, 1); } }
  function mira(x, y) {
    { const b = Math.round(y + (quieto ? 0 : Math.sin(t / 180) * 1.5)); for (let k = 0; k < 4; k++) { px(x - 4 + k, b + k, "#14121c", 9 - k * 2, 2); } for (let k = 0; k < 4; k++) px(x - 3 + k, b + k, "#e2a43b", 7 - k * 2, 1); }
  }
  const ALTURA = { Z: 44, Q: 100, G: 48, GC: 54, L: 28, LS: 18, M: 40, S: 54, SA: 56, N: 66, O: 66, OC: 74, R: 62, RO: 104, CO: 118, TE: 92, RC: 118, GR: 84, K: 72, KA: 66, NO: 78, W: 90, D: 96 };
  function cuadro(dt) {
    t += dt; const q = tiembla > 0 && !quieto ? tiembla : 0; tiembla = Math.max(0, tiembla - dt / 60);
    cx.setTransform(1, 0, 0, 1, ent(azar(-q, q)), ent(azar(-q, q) * 0.6) - sube); if (!fondo) return; const ocho = estilo === "ocho"; cx.drawImage(ocho ? fondo.ocho || (fondo.ocho = window.MD_OCHO.fondo(fondo)) : fondo, 0, 0);
    if (estilo === "brasas") { cx.fillStyle = "rgba(9,10,18,.5)"; cx.fillRect(-6, -6, W + 12, ALTO + 12); }
    lugar("atras"); if (sitio !== "PENUMBRA" || modo === "tienda") fondo.luces.forEach((l) => llama(...l));
    if (fondo.grieta) { cx.globalCompositeOperation = "lighter"; const q = quieto ? 0.5 : 0.5 + Math.sin(t / 520) * 0.5; fondo.grieta.forEach(([a, b, l], i) => { cx.fillStyle = `rgba(${fondo.tonoGrieta},${0.05 + q * 0.05})`; cx.fillRect(a - 7, b - 6, l + 14, 14); cx.fillStyle = `rgba(${fondo.tonoGrieta},${0.12 + q * 0.12})`; cx.fillRect(a - 2, b - 2, l + 4, 5); if (!quieto && Math.random() < 0.006) parts.push({ x: a + azar(0, l), y: b, vx: azar(-3, 3), vy: azar(-34, -14), v: 1300, c: "#b08aff", n: 1 }); }); cx.globalCompositeOperation = "source-over"; }
    if (modo === "tienda") {
      const v = A.sprite("Tobias", !quieto && t % 4200 < 160 ? "guino" : "quieto", Math.floor(t / 420), estilo); cx.drawImage(v, ent(W / 2) - v.ex, 76 - v.ey + 8); mostrador(W, 76);
    } else {
      if (circulo) for (let i = 0; i < 40 * circulo.q; i++) { const a = (i / 40) * 6.283 + t / 500; px(circulo.x + Math.cos(a) * 19, circulo.y + Math.sin(a) * 5, i % 3 ? "#8fa2ff" : "#f2f4ff"); }
      if (estado.trazos !== undefined) runaPared(estado.trazos);
      if (modo === "combate" && enemigos.some((e) => e.spr === "TE")) cx.drawImage(telaranas(), 0, 0);
      if (modo === "pasillo") penumbra(); suelo();
      const todos = [...heroes.map((o, i) => ["h", o, i]), ...espectros.map((o, i) => ["s", o, i]), ...enemigos.map((o, i) => ["e", o, i]), ...cosas.map((o, i) => ["c", o, i])].sort((a, b) => fondoY(a[1]) - fondoY(b[1]));
      let orbe = null;
      for (const [k, o, i] of todos) {
        if (k === "e" && !o.ver) continue;
        if (k === "c") { if (o.dibuja) o.dibuja(o); else { o.flash -= dt; if (o.sombra) sombra(o.x + o.dx, o.y, o.sombra); figura({ ...o, dx: o.dx + (o.inquieto && !quieto && t % 2600 < 240 ? Math.round(Math.sin(t / 18)) : 0) }, o.fig, ""); } continue; }
        o.flash -= dt; if (o.corte < 0.5) sombra(o.x + o.dx, o.y, o.spr === "LS" ? 9 : 13);
        if (k === "h") { if (o.caido || o.velo) { cx.save(); cx.globalAlpha = o.velo || 0.45; if (o.caido) o.pose = "herido"; } const p = figura(o, o.look || o.clase, ""); if (o.caido || o.velo) cx.restore(); if (!o.caido && !quieto && /\|4/.test(o.look) && Math.random() < 0.05) parts.push({ x: p[0] + azar(-7, 7), y: p[1] + azar(-7, 7), vx: azar(-4, 4), vy: azar(-16, -4), v: 600, c: Math.random() < 0.5 ? "#ffe48a" : "#ffffff" }); if (!o.caido && !quieto) brillaRuna(o); if (i === yo) orbe = p; if (!o.caido) malestar(o); }
        else if (k === "s") { const s = { ...o, dy: o.dy + (quieto ? 0 : Math.sin(t / 300 + i) * 1.6) - 2 }; figura(s, o.peq ? "LS" : ESPECTRO[o.alma] || "S", "espectro"); o.flash = s.flash; }
        else { figura(o, o.fig || o.spr, estado.hie ? "hielo" : "", AURA[o.afijo] || ""); adornos(o, i, ALTURA[o.spr] || 48); }
      }
      if (heroes[yo] && !heroes[yo].caido) for (let i = 0; i < almas; i++) alma(...lugarAlma(i), i);
      if (!ocho) enemigos.forEach((e) => { if (GRANDE[e.spr] && e.ver) barraJefe(e); });
      heroes.forEach((h) => { if (h.canta && !quieto && Math.random() < 0.035) efs.push({ k: "nota", x: h.x + azar(-14, 16), y: h.y - 62, t: 0, dur: 1100, c: Math.random() < 0.5 ? "#f0b8ff" : "#ffd76a", f: Math.random() < 0.5 }); });
      efs = efs.filter((e) => { e.t += dt; const q = e.t / e.dur; if (q >= 1) return false; if (q >= 0) EFECTO[e.k](e, q); return true; });
      if (rayo && orbe && enemigos[rayo.i]) { const e = enemigos[rayo.i]; for (let i = 0; i < 46; i++) { const f = (i / 46 + t / 700) % 1, a = e.x - 4 + (orbe[0] - e.x + 4) * f, b = e.y - 22 + (orbe[1] - e.y + 22) * f - Math.sin(f * 3.14) * 14 + Math.sin(f * 16 + t / 90) * 4; px(a, b, i % 4 === 0 ? "#ffd0d8" : i % 2 ? "#d83a52" : "#8a1f3c", i % 3 ? 2 : 3, 2); } }
      if (bomba) { px(bomba.x - 3, bomba.y - 3, "#14121c", 7, 7); px(bomba.x - 2, bomba.y - 2, "#454b5b", 3, 2); px(bomba.x + 2, bomba.y - 6, Math.floor(t / 60) % 2 ? "#ffd76a" : "#f08a35", 2, 3); }
    }
    lugar("delante"); if (fondo.niebla && modo !== "tienda") niebla();
    if (fondo.ceniza && modo !== "tienda" && !quieto && Math.random() < 0.09) parts.push({ x: azar(0, W), y: azar(0, 30), vx: azar(-9, 3), vy: azar(9, 20), v: 3600, c: Math.random() < 0.35 ? "#ff8a3a" : "#6b6f7c" });
    parts = parts.filter((p) => { p.v -= dt; p.x += (p.vx * dt) / 1000; p.y += (p.vy * dt) / 1000; p.vy += ((p.g || 0) * dt) / 1000; if (p.g && p.y > SUELO + 8) { p.y = SUELO + 8; p.vx *= 0.8; p.vy = 0; } if (p.alma) alma(p.x, p.y, p.f || 0); else px(p.x, p.y, p.c, p.n || 1, p.m || p.n || 1); return p.v > 0; });
    if (tinte > 0) { cx.fillStyle = `rgba(${colorTinte},${(Math.round(tinte * 5) / 5) * 0.36})`; cx.fillRect(-6, -6, W + 12, ALTO + 12); }
    if (ocho) { window.MD_OCHO.cuadro(cv, cx); if (modo === "combate") enemigos.forEach((e, i) => { if (!e.ver) return; medidor(e, i, ALTURA[e.spr] || 48); if (GRANDE[e.spr]) barraJefe(e); }); } /* la vida, la flecha y los numeros van despues, para que se lean */
    nums = nums.filter((n) => { if (n.espera > 0) { n.espera -= dt; if (n.espera <= 0) hacerLugar(n); return true; } n.t += dt; numero(n); return n.t < 900; });
  }
  function ciclo(h) { if (!cv.isConnected) { corriendo = false; return; } const d = h - antes; if (d >= 30) { antes = h; cuadro(Math.max(0, Math.min(60, d)) / lento); } requestAnimationFrame(ciclo); }
  function arrancar() { if (!corriendo) { corriendo = true; antes = performance.now() - 40; requestAnimationFrame(ciclo); } }

  /* ---------- efectos sueltos ---------- */
  function chispas(x, y, cols, n = 14, f = 70, g = 160) { for (let i = 0; i < n; i++) { const a = azar(0, 6.283), v = azar(0.3, 1) * f; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * 0.4, g, v: azar(250, 700), c: cols[i % cols.length], n: 1 + (i % 2) }); } }
  /* un numero nuevo empuja hacia arriba a los que ya flotan sobre el mismo, asi no se enciman */
  const hacerLugar = (n) => nums.forEach((m) => { if (m !== n && !(m.espera > 0) && Math.abs(m.x - n.x) < 16 && Math.abs(m.y - n.y) < 40) { m.y -= n.g > 2 ? 17 : 12; } });
  const cartel = (o, v, c, alto, orden = 0, g = 2) => { const n = { x: o.x + o.dx, y: o.y - alto, v: String(v), c, t: 0, espera: orden * 110, g }; if (!orden) hacerLugar(n); nums.push(n); };
  /* donde queda la boca del dragon en la pose que tiene ahora */
  function bocaDe(e) { const v = A.sprite(e.fig || e.spr, e.pose, 0, estilo); return [e.x + e.dx - v.ex + v.orbe[0], e.y + e.dy - v.ey + v.orbe[1]]; }
  const FUEGOS = { DA: ["#5a2fa0", "#a98aff", "#efe4ff", "150,110,255"], DH: ["#3f8fc8", "#9fe8ff", "#ffffff", "140,220,255"], DO: ["#1f7a4c", "#7dffb4", "#eafff0", "110,255,170"] };
  const fuegoDe = (e) => FUEGOS[(e.fig || "").slice(0, 2)] || ["#c8361f", "#ff8a2e", "#fff0a8", "255,130,40"];
  const quienD = (e) => (FRASES[(e.fig || "").slice(0, 2)] ? e.fig.slice(0, 2) : "D"); /* 0.46: cada dragon con su voz */
  /* el que guarda cae: tres sacudidas, el fuego se le escapa y la grieta se lo lleva */
  async function caeDragon(n, e) {
    son("rugido"); son("derrumbe", { tras: 640 });
    const c = fuegoDe(e); for (let k = 0; k < 3; k++) { e.pose = k % 2 ? "herido" : "ruge"; e.flash = 90; tiembla = 9; chispas(e.x + azar(-40, 30), e.y - azar(20, 70), c, 26, 110, 90); if (!(await espera(n, 210))) return; }
    e.pose = "cae"; tiembla = 12; ef("onda", e.x - 10, SUELO + 8, 600, { c: [c[1], "#ffffff"], r: 90, p: 0.2 }); if (!(await espera(n, 520))) return; { const f = final && final.enemigos && final.enemigos[enemigos.indexOf(e)]; if (f && f.hp > 0) return; } for (let i = 0; i < 26; i++) parts.push({ x: e.x + azar(-60, 40), y: e.y - azar(0, 40), vx: azar(-6, 6), vy: azar(-70, -20), v: azar(500, 1300), c: "#b08aff", n: 2 }); destello(n, "255,240,210", 0.9, 520); polvo(e); tiembla = 6; await espera(n, 700);
  }
  function polvo(e) {
    son(GRANDE[e.spr] ? "derrumbe" : "muere");
    const v = A.sprite(e.fig || e.spr, e.spr === "D" ? "cae" : "herido", 0, estilo), paso = GRANDE[e.spr] ? 3 : 2, d = v.getContext("2d").getImageData(0, 0, v.width, v.height).data;
    for (let j = 0; j < v.height; j += paso) for (let i = 0; i < v.width; i += paso) { const n = (j * v.width + i) * 4; if (d[n + 3] && (i + j) % 3) parts.push({ x: e.x + e.dx + i - v.ex, y: e.y + j - v.ey, vx: azar(-10, 14), vy: azar(-46, -8) - (v.height - j) * 0.5, v: azar(300, 950), c: Math.random() < 0.4 ? "#6b6f7c" : `rgb(${d[n]},${d[n + 1]},${d[n + 2]})`, n: paso }); }
    e.ver = false;
  }
  /* 0.27: aviso a la pantalla en el instante del golpe [que: "enemigo" | "heroe"; i: cual; d: cuanto cambia] */
  let hud = () => {};
  async function golpear(n, golpes, cols) {
    golpes.forEach((g) => { if (enemigos[g.i]) hud("enemigo", g.i, -g.d, g); });
    const visto = {}; let fuerte = false; const tipo = golpes[0] && golpes[0].t; son(golpes.some((g) => g.t === "crit") ? "crit" : SON_TIPO[tipo] || "golpe");
    golpes.forEach((g) => { const e = enemigos[g.i]; if (!e) return; const k = (visto[g.i] = (visto[g.i] || 0) + 1) - 1; if (k === 0 && !quieto && (g.t === "golpe" || g.t === "crit") && heroes[g.h]) impactoRuna(heroes[g.h], e); e.hp = Math.max(0, e.hp - g.d); e.flash = 110; if (g.t === "crit") fuerte = true; if (k < 4) cartel(e, g.d, TINTA[g.t] || TINTA.golpe, ALTURA[e.spr] - 4, k, g.t === "crit" ? 3 : 2); if (k === 0) chispas(e.x + e.dx - (GRANDE[e.spr] ? 18 : 6), e.y - (GRANDE[e.spr] ? 44 : 20), cols, fuerte ? 22 : 12, fuerte ? 95 : 70); });
    tiembla = Math.max(tiembla, fuerte ? 5 : 2);
    const ult = enemigos[golpes[golpes.length - 1].i], remate = !quieto && ult && enemigos.length && enemigos.every((e) => e.hp <= 0 || !e.ver);
    if (remate) { camara(ult.spr === "D" ? 1.18 : GRANDE[ult.spr] ? 1.3 : 1.6, ult.x - (GRANDE[ult.spr] ? 30 : 6), ult.y - (GRANDE[ult.spr] ? 46 : 22), 170); son("remate"); if (ult.spr !== "D") lento = 2.1; tiembla = 7; }
    const afect = Object.keys(visto).map((i) => enemigos[i]); afect.forEach((e) => { e.pose = "herido"; });
    await mover(n, 90, (q) => { afect.forEach((e) => { e.dx = 5 * q; }); }); await espera(n, 110);
    const caen = afect.filter((e) => e.hp <= 0 && e.ver); for (const e of caen) { if (e.spr === "D") await caeDragon(n, e); else polvo(e); }
    if (caen.length && heroes.some((h) => h.clase === "Nigromante")) caen.filter((e) => e.spr !== "D").forEach((e) => { const j = heroes.findIndex((h) => h.clase === "Nigromante"), h = heroes[j], p = { alma: 1, x: e.x, y: e.y - 18, vx: 0, vy: 0, v: 1e5 }, x0 = p.x, y0 = p.y; parts.push(p); mover(n, 620, (q) => { p.x = x0 + (h.x - 12 - x0) * q; p.y = y0 + (h.y - 56 - y0) * q - Math.sin(q * 3.14) * 24; }).then(() => { p.v = 0; }); });
    await mover(n, 90, (q) => { afect.forEach((e) => { e.dx = 5 * (1 - q); }); }); afect.forEach((e) => { if (e.pose === "herido") e.pose = reposo(e); });
    if (caen.length) await espera(n, 160);
    if (remate) { lento = 1; camara(1, W / 2, SUELO, 320); await espera(n, 200); }
  }

  /* ---------- efectos con forma: cada uno recibe q de 0 a 1 ---------- */
  const EFECTO = {
    /* chorro de fuego: sale fino de la boca y se abre al llegar; tres capas de color */
    aliento(e, q) {
      const va = Math.min(1, q * 3.4), cola = Math.max(0, (q - 0.72) / 0.28), n = 30;
      [[1, 0], [0.72, 1], [0.4, 2]].forEach(([z, k]) => { cx.fillStyle = e.c[k]; for (let i = 0; i <= n; i++) { const f = i / n; if (f > va || f < cola) continue; const r = (3 + f * 21) * z * (1 - cola * 0.4), s = Math.sin(t / 38 + i * 1.7 + k) * (1 + f * 4), x = e.x + (e.x1 - e.x) * f, y = e.y + (e.y1 - e.y) * (f * 0.6 + f * f * 0.4) + s; cx.fillRect(Math.round(x - r), Math.round(y - r * 0.62), Math.round(r * 2), Math.round(r * 1.24)); cx.fillRect(Math.round(x - r * 0.62), Math.round(y - r), Math.round(r * 1.24), Math.round(r * 2)); } });
      if (cola <= 0) for (let i = 0; i < 2; i++) { const f = azar(0.2, va); parts.push({ x: e.x + (e.x1 - e.x) * f, y: e.y + (e.y1 - e.y) * f, vx: azar(-90, -20), vy: azar(-50, 30), v: 380, c: e.c[1 + Math.round(azar(0, 1))], n: 2 }); }
    },
    /* 0.31: haz de luz de un ojo a su blanco */
    mirada(e, q) { const va = Math.min(1, q * 5), g = q < 0.25 ? 3 : 2 * (1 - q) + 1, m = 40; for (let i = 0; i <= m * va; i++) { const f = i / m; px(e.x + (e.x1 - e.x) * f, e.y + (e.y1 - e.y) * f, i % 3 ? "#ffe08a" : "#ffffff", Math.ceil(g), Math.ceil(g)); } },
    onda(e, q) { const r = 5 + (e.r || 46) * q, m = Math.round(20 + r); for (let i = 0; i < m; i++) if (i % 5 < 4 - q * 3) { const a = (i / m) * 6.283; px(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * (e.p || 0.45), i % 3 ? e.c[0] : e.c[1], q < 0.5 ? 2 : 1, q < 0.5 ? 2 : 1); } },
    arco(e, q) { const r = 8 + 40 * q, m = 16; for (let i = -m; i <= m; i++) { const a = (i / m) * 0.85; px(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, i % 3 ? e.c[0] : e.c[1], 2, 2); } },
    pilar(e, q) { const w = Math.round(18 * (q < 0.2 ? q * 5 : 1 - (q - 0.2) * 1.1)); if (w < 1) return; [[w, 0.22], [w * 0.6, 0.35], [w * 0.25, 0.7]].forEach(([a, f]) => { cx.fillStyle = `rgba(${e.c},${f})`; cx.fillRect(Math.round(e.x - a / 2), -6, Math.max(1, Math.round(a)), Math.round(e.y + 8)); }); },
    tajo(e, q) { const n = 26, v = Math.min(1, q * 2.4), r = e.r || 24; for (let i = 0; i < n * v; i++) { const u = i / n; if (u < (q - 0.35) * 1.5) continue; const a = e.a0 + (e.a1 - e.a0) * u, g = Math.max(1, Math.round(Math.sin(u * 3.14) * 4)); px(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.85, u > 0.6 ? "#ffffff" : e.c, g, g); } },
    humo(e, q) { const r = e.r * (0.4 + q * 0.9); [["#565b68", 0, 0, 1], ["#7a8090", -2, -2, 0.7], ["#a2a8b6", -3, -4, 0.35]].forEach(([c, a, b, f]) => { cx.globalAlpha = q < 0.5 ? 0.9 : 1.8 * (1 - q); cx.fillStyle = c; cx.beginPath(); cx.arc(Math.round(e.x + a), Math.round(e.y - q * 14 + b), Math.max(1, Math.round(r * f)), 0, 7); cx.fill(); }); cx.globalAlpha = 1; },
    glifo(e, q) { const F = { F: ["#....", "#..#.", "#.#..", "##.#.", "#.#..", "##...", "#....", "#...."], H: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#", "#...#"], T: ["..#..", ".###.", "#.#.#", "..#..", "..#..", "..#..", "..#..", "..#.."] }[e.g] || [], z = 3, y = e.y - 12 * Math.min(1, q * 3); cx.globalAlpha = q > 0.7 ? (1 - q) / 0.3 : 1; for (const [d, c] of [[1, "#0c0c14"], [0, q < 0.25 ? "#ffffff" : e.c[0]]]) F.forEach((l, j) => [...l].forEach((p, i) => { if (p === "#") px(e.x - 7 + i * z + d, y - 12 + j * z + d, c, z, z); })); cx.globalAlpha = 1; },
    nota(e, q) { cx.globalAlpha = q > 0.6 ? (1 - q) / 0.4 : 1; const x = e.x + Math.sin(q * 6 + e.x) * 4, y = e.y - q * 26; px(x, y, e.c, 1, 6); px(x - 2, y + 5, e.c, 3, 2); if (e.f) { px(x, y, e.c, 5, 2); px(x + 4, y, e.c, 1, 5); px(x + 2, y + 4, e.c, 3, 2); } else px(x + 1, y + 1, e.c, 2, 1); cx.globalAlpha = 1; },
    hielo(e, q) { const h = Math.min(1, q * 4) * (e.h || 24), f = q > 0.75 ? (1 - q) * 4 : 1; cx.globalAlpha = f; [[-9, 0.6, 4], [-4, 0.95, 5], [2, 0.75, 5], [8, 0.5, 4]].forEach(([a, m, w]) => { const k = Math.round(h * m); for (let j = 0; j < k; j++) { const g = Math.max(1, Math.round(w * (1 - j / k))); px(e.x + a - g / 2, e.y - j, j % 7 === 3 ? "#ffffff" : "#8fcfee", g); px(e.x + a - g / 2, e.y - j, "#dff5ff", 1); } }); cx.globalAlpha = 1; },
    rayo(e, q) { if (Math.floor(q * 8) % 3 === 2) return; const r = semilla(Math.floor(q * 4) + 3); let x = e.x + 10, y = -4; while (y < e.y) { const nx = e.x + (r() - 0.5) * 18 * (1 - y / e.y), ny = y + 9; for (let i = 0; i < 9; i++) { px(x + ((nx - x) * i) / 9, y + i, "#ffe45a", 3); px(x + ((nx - x) * i) / 9 + 1, y + i, "#ffffff"); } x = nx; y = ny; } },
    escudo(e, q) { cx.globalAlpha = q > 0.6 ? (1 - q) / 0.4 : 0.9; const y = e.y - 6 * Math.sin(q * 3.14); [[11, "#14121c"], [9, e.c[0]], [6, e.c[1]]].forEach(([r, c]) => { for (let j = -r; j <= r; j++) { const w = j < 0 ? r : Math.round(r * Math.sqrt(1 - (j / r) ** 2)); px(e.x - w, y + j, c, w * 2); } }); cx.globalAlpha = 1; }
  };
  /* 0.22: cada dibujo trae su sonido. sonido.js decide si suena [ajustes] y no deja que se amontonen */
  const son = (que, o) => { if (que && window.MD_SONIDO) window.MD_SONIDO.sonar(que, o); };
  const SON_EF = { tajo: "tajo", pilar: "luz", humo: "humo", glifo: "glifo", nota: "nota", hielo: "hielo", rayo: "rayo", escudo: "escudo", arco: "arco" };
  const SON_VUELA = { fuego: "fuego", hielo: "hielo", virote: "virote", frasco: "vuela", flecha: "virote", ardiente: "virote", espiritu: "oscuro", brasa: "fuego", moneda: "moneda", gota: "gota", sangre: "sangra", runa: "glifo", trampa: "vuela" };
  const SON_TIPO = { veneno: "veneno", fuego: "fuego", sangrado: "sangra", luz: "luz", reaccion: "cristal", trampa: "pesado", estado: "oscuro", espectro: "oscuro", remate2: "crit", piedra: "pesado" };
  const SON_HORDA = { cura: "apoyo", apunta: "apunta", revive: "almas", roba: "roba", huye: "pasos", pecho: "pesado", grito: "grito", refuerzo: "grito", eco: "oscuro", abre: "inhala", ojos: "mirada", olvido: "silencio", silencia: "silencio", alza: "inhala", mazo: "pesado", mazofalla: "derrumbe", espejo: "inhala", quiebra: "derrumbe", hunde: "derrumbe", salta: "pesado", saltafalla: "derrumbe", seda: "silencio", cola: "vuela", furia: "rugido", inhala: "inhala", aliento: "aliento", esquivado: "aliento", envenena: "veneno" };
  const SON_RUNA = { llama: "fuego", nieve: "hielo", chispa: "rayo", gota: "sangra", hilo: "chupa", orbita: "glifo", luz: "luz", humo: "oscuro", estela: "vuela", nota: "nota", destello: "moneda", esquirla: "escudo" };
  const ef = (k, x, y, dur, extra) => { son(SON_EF[k], extra); return efs.push({ k, x, y, t: -((extra && extra.tras) || 0), dur, ...extra }); };
  /* dibujitos que vuelan */
  const VUELA = {
    fuego(x, y) { px(x - 3, y - 3, "#d9482b", 7, 7); px(x - 2, y - 2, "#ff9a4a", 5, 5); px(x - 1, y - 1, "#ffe9a0", 3, 3); parts.push({ x: x - azar(1, 5), y: y - azar(0, 5), vx: -10, vy: -14, v: 260, c: Math.random() < 0.5 ? "#ff9a4a" : "#d9482b", n: 2 }); },
    hielo(x, y) { px(x - 9, y - 1, "#8fcfee", 16, 3); px(x - 7, y, "#ffffff", 13); px(x + 6, y - 1, "#ffffff", 3, 2); parts.push({ x: x - 8, y: y + azar(-2, 3), vx: -8, vy: 6, v: 260, c: "#dff5ff", n: 1 }); },
    virote(x, y) { px(x - 9, y, "#8a6038", 13); px(x + 3, y - 1, "#dfe2da", 4, 3); px(x - 10, y - 1, "#b5383e", 3, 3); },
    frasco(x, y, c) { px(x - 1, y - 6, "#8a6038", 3, 2); px(x - 1, y - 4, "#c8d0d4", 3, 2); px(x - 3, y - 2, "#14121c", 7, 7); px(x - 2, y - 1, c[0], 5, 5); px(x - 1, y - 1, c[1], 2, 1); },
    flecha(x, y, c) { px(x - 8, y, c ? "#ffd76a" : "#b3a284", 16); px(x - 11, y - 1, "#dfe2da", 4, 3); px(x + 7, y - 1, "#8a3a3a", 3, 3); if (c) { px(x - 8, y + 1, "#e2a43b", 16); parts.push({ x: x + 8, y, vx: 20, vy: azar(-8, 8), v: 260, c: "#ffd76a", n: 2 }); } },
    sangre(x, y) { px(x - 2, y - 2, "#5a0f18", 5, 5); px(x - 1, y - 1, "#d8303c", 3, 3); px(x - 1, y - 1, "#ff8a8a"); },
    gota(x, y) { px(x - 1, y - 2, "#8fdcf8", 3, 4); px(x, y - 1, "#ffffff"); },
    moneda(x, y) { const w = [4, 3, 1, 3][Math.floor((t + x * 9) / 60) % 4]; px(x - 2, y - 2, "#14121c", 6, 6); px(x - 1 + (4 - w) / 2, y - 1, "#ffd76a", w, 4); px(x - 1 + (4 - w) / 2, y - 1, "#fff3c0", 1, 2); },
    ardiente(x, y, c) { px(x - 6, y, "#8a6038", 14); px(x + 7, y - 1, "#dfe2da", 3, 3); px(x - 11, y - 2, "#d9482b", 6, 5); px(x - 13, y - 1, "#ff8a3a", 6, 3); px(x - 11, y, "#ffe9a0", 3); if (c) px(x - 9, y + 3, "#ffd76a", 14, 2); parts.push({ x: x + azar(0, 8), y: y + azar(-2, 2), vx: 24, vy: azar(-14, 4), v: 340, c: Math.random() < 0.5 ? "#ff8a3a" : "#ffd76a", n: 2 }); },
    mudo(x, y) { px(x - 4, y - 4, "#4a1f6e", 9, 9); px(x - 3, y - 3, "#c79bf0", 7, 7); for (let k = 0; k < 5; k++) { px(x - 2 + k, y - 2 + k, "#4a1f6e"); px(x + 2 - k, y - 2 + k, "#4a1f6e"); } parts.push({ x: x + azar(0, 6), y: y + azar(-3, 3), vx: 16, vy: -6, v: 380, c: "#c79bf0", n: 2 }); },
    espiritu(x, y) { px(x - 3, y - 3, "#1f4a3a", 8, 7); px(x - 2, y - 2, "#8cf0b4", 6, 4); px(x - 1, y - 1, "#0c1a14", 1, 2); px(x + 2, y - 1, "#0c1a14", 1, 2); px(x - 1, y + 2, "#8cf0b4"); px(x + 1, y + 2, "#8cf0b4"); parts.push({ x: x + azar(2, 7), y: y + azar(-3, 3), vx: 14, vy: -8, v: 360, c: "#8cf0b4", n: 2 }); },
    brasa(x, y) { px(x - 3, y - 3, "#4a4458", 7, 7); px(x - 2, y - 2, "#d9482b", 5, 5); px(x - 1, y - 1, "#ffd76a", 3, 3); parts.push({ x: x + azar(0, 5), y: y + azar(-3, 3), vx: 12, vy: -12, v: 380, c: Math.random() < 0.5 ? "#6b6f7c" : "#ff9a4a", n: 2 }); },
    runa(x, y, c) { px(x - 2, y - 4, c[0], 2, 9); px(x, y - 2, c[1], 2, 2); px(x + 1, y, c[0], 2, 2); parts.push({ x, y, vx: -6, vy: 0, v: 240, c: c[0], n: 2 }); }
  };
  /* lanza algo desde un punto hasta cada blanco; alto = curva */
  async function lanzar(n, x0, y0, blancos, que, ms, { alto = 0, c = null, escalon = 60 } = {}) {
    await Promise.all(blancos.map(async (d, k) => { if (k) await espera(n, k * escalon); son(SON_VUELA[que]); const v = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9 }; efs.push(v); await mover(n, ms, (q) => { v.x = x0 + (d.x - x0) * q; v.y = y0 + (d.y - 22 - y0) * q - Math.sin(q * 3.14) * alto; v.que = que; v.c = c; }); v.dur = 0; }));
  }
  EFECTO.vuela = (e) => { if (e.que) VUELA[e.que](Math.round(e.x), Math.round(e.y), e.c); };
  const blancosDe = (b) => [...new Set(b.map((g) => g.i))].map((i) => enemigos[i]).filter(Boolean);
  const acercarse = async (n, o, e, sep = 44, ms = 100) => { o.pose = "carga"; await mover(n, 110, (q) => { o.dx = -4 * q; }); const l = Math.max(6, e.x - o.x - sep); await mover(n, ms, (q) => { o.dx = -4 + (l + 4) * q; o.dy = -7 * Math.sin(q * 3.14); }); o.dy = 0; return l; };
  const volver = (n, o, l) => mover(n, 150, (q) => { o.dx = l * (1 - q); });
  const destello = async (n, c, f, ms) => { colorTinte = c; tinte = f; await mover(n, ms, (q) => { tinte = f * (1 - q); }); tinte = 0; };
  const primeroDe = (b) => enemigos[b[0].i];
  const grito = (o, c) => { son(GRANDE.D.grito === c ? "rugido" : "grito"); ef("onda", o.x + 4, o.y - 40, 420, { c, r: 40, p: 0.8 }); ef("onda", o.x + 4, o.y - 40, 420, { c, r: 40, p: 0.8, tras: 120 }); };

  /* ---------- las habilidades de cada clase que golpean ---------- */
  const ATAQUE = {
    Guerrero: {
      async habilidad(n, o, b, op, c) { const l = await acercarse(n, o, { x: W * 0.62 }, 20); for (let k = 0; k < 2; k++) { o.pose = k % 2 ? "carga" : "golpe"; ef("tajo", o.x + o.dx + 14, o.y - 24, 260, { a0: -2.6, a1: 3.4, c: "#ffe9b0", r: 34 }); await espera(n, 90); } o.pose = "golpe"; await golpear(n, b, c); await volver(n, o, l); },
      async hab2(n, o, b) { const l = await acercarse(n, o, primeroDe(b), 38, 80); o.pose = "golpe"; ef("escudo", primeroDe(b).x - 14, o.y - 26, 420, { c: ["#7d8590", "#a06c3c"] }); tiembla = 5; await golpear(n, b, ["#dfe2da", "#ffd76a"]); await volver(n, o, l); },
      async definitiva(n, o, b, op, c) { o.pose = "invoca"; grito(o, ["#ff7a5a", "#ffd76a"]); await espera(n, 260); destello(n, "255,110,70", 0.7, 320); o.pose = "golpe"; blancosDe(b).forEach((e) => ef("tajo", e.x, e.y - 22, 300, { a0: -2.4, a1: 0.6, c: "#ffb08a", r: 22 })); await golpear(n, b, c); }
    },
    Mago: {
      async atacar(n, o, b, op, c) { o.pose = "carga"; await espera(n, 90); o.pose = "golpe"; await lanzar(n, o.x + 32, o.y - 40, [primeroDe(b)], "fuego", 170); await golpear(n, b, c); },
      async habilidad(n, o, b, op, c) { o.pose = "invoca"; await espera(n, 140); colorTinte = "255,120,50"; tinte = 0.4; await Promise.all(blancosDe(b).map((e, k) => espera(n, k * 80).then(async () => { const v = { k: "vuela", x: e.x - 60, y: -10, t: 0, dur: 1e9, que: "fuego" }; efs.push(v); await mover(n, 260, (q) => { v.x = e.x - 60 + 60 * q; v.y = -10 + (e.y - 10) * q * q; }); v.dur = 0; chispas(e.x, e.y - 8, ["#ff9a4a", "#ffe08a", "#d9482b"], 22, 95, 160); }))); tiembla = 5; tinte = 0; o.pose = "golpe"; await golpear(n, b, c); },
      async hab2(n, o, b) { o.pose = "invoca"; await espera(n, 130); o.pose = "golpe"; const e = primeroDe(b); await lanzar(n, o.x + 34, o.y - 40, [e], "hielo", 160); ef("hielo", e.x, e.y + 2, 700, {}); await golpear(n, b, ELEMENTO.H); },
      async definitiva(n, o, b) { o.pose = "invoca"; await espera(n, 150); ef("onda", o.x + 20, o.y, 500, { c: ELEMENTO.H, r: 150, p: 0.18 }); destello(n, "150,215,255", 1, 520); blancosDe(b).forEach((e, k) => ef("hielo", e.x, e.y + 3, 1000, { h: 34, tras: k * 60 })); await espera(n, 160); tiembla = 4; await golpear(n, b, ELEMENTO.H); }
    },
    Picaro: {
      async atacar(n, o, b, op, c) { const e = primeroDe(b), l = await acercarse(n, o, e, 42, 80); o.pose = "golpe"; ef("tajo", e.x - 2, e.y - 22, 220, { a0: -2.2, a1: 0.5, c: "#dfe2da", r: 16 }); ef("tajo", e.x - 2, e.y - 20, 220, { a0: 2.4, a1: -0.4, c: "#dfe2da", r: 16, tras: 80 }); await golpear(n, b, c); await volver(n, o, l); },
      async habilidad(n, o, b, op, c) { o.pose = "carga"; await espera(n, 90); o.pose = "golpe"; const l = W - 8 - o.x; await mover(n, 300, (q) => { o.dx = l * q; o.dy = -16 * Math.sin(q * 3.14 * 3) ** 2; if (Math.random() < 0.7) ef("tajo", o.x + o.dx, o.y - 24, 200, { a0: azar(-3, 0), a1: azar(0.5, 3), c: "#c8e8b0", r: 17 }); }); blancosDe(b).forEach((e) => { for (let k = 0; k < 8; k++) parts.push({ x: e.x, y: e.y - 20, vx: azar(-40, 40), vy: azar(-50, 0), g: 160, v: 600, c: "#8fd16f", n: 2 }); }); await golpear(n, b, c); o.dx = -50; o.dy = 0; o.pose = "quieto"; await mover(n, 170, (q) => { o.dx = -50 * (1 - q); }); },
      async hab2(n, o, b, op, c) { const e = primeroDe(b), l = await acercarse(n, o, e, 36, 60); o.pose = "golpe"; ef("tajo", e.x, e.y - 22, 240, { a0: 3.1, a1: 6.2, c: "#ffffff", r: 9 }); await golpear(n, b, c); await volver(n, o, l); },
      async definitiva(n, o, b) { const e = primeroDe(b); ef("humo", o.x, o.y - 24, 520, { r: 16 }); o.dy = -300; await espera(n, 200); colorTinte = "10,8,18"; tinte = 1.9; o.dx = e.x - o.x + 24; o.dy = 0; ef("humo", e.x + 24, e.y - 24, 480, { r: 14 }); o.pose = "golpe"; await espera(n, 130); ef("tajo", e.x, e.y - 22, 320, { a0: -0.6, a1: 2.9, c: "#ff5a6a", r: 26 }); tiembla = 6; tinte = 0; await golpear(n, b, ["#ff5a6a", "#ffffff"]); ef("humo", o.x + o.dx, o.y - 24, 420, { r: 14 }); o.dx = 0; }
    },
    Paladin: {
      async habilidad(n, o, b, op, c) { const e = primeroDe(b), l = await acercarse(n, o, e, 46, 130); o.pose = "golpe"; ef("pilar", e.x, e.y, 520, { c: "255,232,160" }); ef("onda", e.x, e.y, 360, { c, r: 26, p: 0.3 }); tiembla = 5; await golpear(n, b, c); for (let k = 0; k < 10; k++) parts.push({ x: o.x + o.dx + azar(-12, 12), y: o.y - azar(0, 30), vx: 0, vy: -30, v: 600, c: "#ffe9a8", n: 2 }); await volver(n, o, l); },
      async definitiva(n, o, b, op, c) { o.pose = "invoca"; await espera(n, 160); destello(n, "255,236,170", 1, 560); blancosDe(b).forEach((e, k) => ef("pilar", e.x, e.y, 640, { c: "255,240,190", tras: k * 70 })); heroes.forEach((h) => { if (!h.caido) ef("onda", h.x, h.y, 520, { c, r: 20, p: 0.35 }); }); await espera(n, 180); tiembla = 5; await golpear(n, b, c); }
    },
    Berserker: {
      async habilidad(n, o, b, op, c) { const e = primeroDe(b); o.pose = "carga"; await espera(n, 90); const l = Math.max(6, e.x - o.x - 40); await mover(n, 230, (q) => { o.dx = l * q; o.dy = -36 * Math.sin(q * 3.14); }); o.dy = 0; o.pose = "golpe"; tiembla = 7; ef("onda", e.x - 4, e.y + 2, 380, { c, r: 34, p: 0.25 }); ef("tajo", e.x - 6, e.y - 22, 260, { a0: -2.2, a1: 1.2, c: "#ffb08a", r: 26 }); await golpear(n, b, c); await volver(n, o, l); },
      async hab2(n, o, b, op, c) { const l = await acercarse(n, o, { x: W * 0.62 }, 22); o.pose = "golpe"; ef("tajo", o.x + o.dx + 34, o.y - 22, 320, { a0: -1.9, a1: 1.7, c: "#ff6a5a", r: 38 }); await golpear(n, b, ["#c0303c", "#ff8585"]); await volver(n, o, l); },
      async definitiva(n, o, b) { o.pose = "invoca"; grito(o, ["#ff4a4a", "#ffb0a0"]); await espera(n, 220); destello(n, "190,20,30", 1.3, 520); const l = Math.max(6, W * 0.62 - o.x - 22); await mover(n, 130, (q) => { o.dx = l * q; }); o.pose = "golpe"; blancosDe(b).forEach((e, k) => ef("tajo", e.x, e.y - 22, 280, { a0: -2.3, a1: 0.9, c: "#ff5a5a", r: 24, tras: k * 50 })); tiembla = 6; await golpear(n, b, ["#c0303c", "#ff8585"]); blancosDe(b).forEach((e) => { for (let k = 0; k < 8; k++) { const v = azar(300, 600); parts.push({ x: e.x, y: e.y - 20, vx: ((o.x - e.x) / v) * 1000, vy: azar(-40, 10), v, c: "#d83a52", n: 2 }); } }); await volver(n, o, l); }
    },
    Alquimista: {
      async atacar(n, o, b, op, c) { o.pose = "carga"; await espera(n, 90); o.pose = "golpe"; await lanzar(n, o.x + 26, o.y - 32, [primeroDe(b)], "frasco", 220, { alto: 16, c: ["#b8c0c8", "#ffffff"] }); await golpear(n, b, c); },
      async habilidad(n, o, b, op) { const c = ELEMENTO[op] || ELEMENTO.VEN; o.pose = "carga"; await espera(n, 110); o.pose = "golpe"; const v = blancosDe(b), m = v[Math.floor(v.length / 2)]; await lanzar(n, o.x + 26, o.y - 34, [{ x: m.x, y: m.y + 14 }], "frasco", 300, { alto: 34, c }); v.forEach((e) => { ef("onda", e.x, e.y + 2, 420, { c, r: 24, p: 0.3 }); chispas(e.x, e.y - 8, c, 14, 70, 60); }); tiembla = 3; await golpear(n, b, c); },
      async hab3(n, o, b) { o.pose = "invoca"; for (let k = 0; k < 3; k++) { blancosDe(b).forEach((e) => { e.flash = 50; chispas(e.x, e.y - 18, ["#e6a8f2", "#ffd76a"], 5, 40, 0); }); await espera(n, 80); } destello(n, "220,130,240", 0.9, 360); blancosDe(b).forEach((e) => { ef("onda", e.x, e.y - 18, 380, { c: ["#e6a8f2", "#ffffff"], r: 30, p: 1 }); ef("humo", e.x, e.y - 16, 560, { r: 12, tras: 60 }); }); tiembla = 6; await golpear(n, b, ["#e6a8f2", "#a9d68f", "#ffb36b"]); },
      async definitiva(n, o, b) { o.pose = "invoca"; await espera(n, 120); o.pose = "golpe"; const v = blancosDe(b); await Promise.all(["VEN", "FUE", "ESC"].map((k, i) => espera(n, i * 90).then(async () => { const e = v[i % v.length]; await lanzar(n, o.x + 26, o.y - 34, [e], "frasco", 280, { alto: 36, c: ELEMENTO[k] }); ef("onda", e.x, e.y, 460, { c: ELEMENTO[k], r: 34, p: 0.35 }); chispas(e.x, e.y - 12, ELEMENTO[k], 18, 90, 90); tiembla = 5; }))); await golpear(n, b, ["#8fe06a", "#ffd76a", "#9fdcff"]); }
    },
    Cazadora: {
      async atacar(n, o, b, op, c) { o.pose = "carga"; await espera(n, 130); o.pose = "golpe"; await lanzar(n, o.x + 30, o.y - 32, [primeroDe(b)], "virote", 110); await golpear(n, b, c); },
      async hab2(n, o, b, op, c) { const e = primeroDe(b); o.pose = "carga"; ef("onda", e.x, e.y - 22, 260, { c: ["#e8785a", "#ffffff"], r: 22, p: 1 }); await espera(n, 230); o.pose = "golpe"; o.dx = -3; ef("onda", o.x + 26, o.y - 32, 200, { c, r: 12, p: 1 }); await lanzar(n, o.x + 30, o.y - 32, [e], "virote", 80); tiembla = 4; await golpear(n, b, c); }
    },
    Runista: {
      async habilidad(n, o, b, op) { const e = primeroDe(b), c = ELEMENTO[op] || ELEMENTO.F, l = await acercarse(n, o, e, 40); o.pose = "golpe"; ef("glifo", e.x, e.y - 26, 720, { g: op || "F", c }); if (op === "T") ef("rayo", e.x, e.y - 10, 260, {}); await golpear(n, b, c); await volver(n, o, l); },
      async hab2(n, o, b) { o.pose = "invoca"; const v = blancosDe(b), par = conjuro || "FF"; [...par].forEach((k, i) => ef("glifo", o.x + 12 + i * 20, o.y - 56, 620, { g: k, c: ELEMENTO[k] })); await espera(n, 260); const [x, y] = par; if (/T/.test(par)) v.forEach((e, i) => ef("rayo", e.x, e.y - 8, 300, { tras: i * 60 })); if (/H/.test(par)) v.forEach((e, i) => ef("hielo", e.x, e.y + 3, 800, { h: 30, tras: i * 50 })); if (/F/.test(par)) v.forEach((e) => { ef("onda", e.x, e.y, 440, { c: ELEMENTO.F, r: 26, p: 0.4 }); chispas(e.x, e.y - 6, ELEMENTO.F, 20, 90, -40); }); tiembla = 5; await golpear(n, b, [ELEMENTO[x][0], ELEMENTO[y][0], "#ffffff"]); },
      async definitiva(n, o, b, op, c) { o.pose = "invoca"; ["F", "H", "T"].forEach((k, i) => ef("glifo", W / 2 - 26 + i * 26, 48, 900, { g: k, c: ELEMENTO[k], tras: i * 70 })); await espera(n, 330); o.pose = "golpe"; tiembla = 8; destello(n, "120,220,235", 0.8, 420); ef("onda", o.x + 20, o.y + 2, 520, { c, r: 150, p: 0.14 }); for (let k = 0; k < 26; k++) parts.push({ x: azar(W * 0.35, W), y: SUELO + 6, vx: azar(-20, 20), vy: azar(-150, -50), g: 320, v: 800, c: k % 2 ? "#6b5d57" : "#8a7a70", n: 3 }); await golpear(n, b, c); }
    },
    Cantor: {
      async atacar(n, o, b, op, c) { o.pose = "carga"; await espera(n, 110); o.pose = "golpe"; ef("arco", o.x + 34, o.y - 40, 300, { c }); await espera(n, 130); await golpear(n, b, c); },
      async habilidad(n, o, b, op, c) { o.pose = "golpe"; for (let k = 0; k < 3; k++) ef("arco", o.x + 34, o.y - 40, 420, { c, tras: k * 110 }); for (let k = 0; k < 7; k++) ef("nota", o.x + 40 + k * 16, o.y - 40 + azar(-10, 10), 900, { c: k % 2 ? "#ffd76a" : "#f0b8ff", f: k % 3 === 0, tras: k * 45 }); await espera(n, 300); await golpear(n, b, c); },
      async hab2(n, o, b, op, c) { const e = primeroDe(b); o.pose = "golpe"; ef("arco", o.x + 34, o.y - 40, 240, { c }); await espera(n, 120); ef("tajo", e.x, e.y - 22, 260, { a0: -2.4, a1: 0.8, c: "#f0b8ff", r: 22 }); await golpear(n, b, c); },
      async definitiva(n, o, b, op, c) { o.pose = "invoca"; destello(n, "225,160,240", 0.8, 700); for (let k = 0; k < 4; k++) ef("onda", o.x + 30, o.y - 40, 620, { c, r: 150, p: 0.5, tras: k * 110 }); for (let k = 0; k < 12; k++) ef("nota", azar(20, W - 10), azar(40, 90), 1000, { c: k % 2 ? "#ffd76a" : "#f0b8ff", f: k % 3 === 0, tras: k * 50 }); await espera(n, 420); o.pose = "golpe"; tiembla = 7; await golpear(n, b, c); }
    }
  };
  let conjuro = "", ganado = [];
  const alGrupo = (o, c, k = "onda") => heroes.forEach((h, i) => { if (!h.caido) ef(k, h.x, k === "onda" ? h.y : h.y - 30, 520, { c, r: 18, p: 0.35, tras: i * 60 }); });
  const APOYO = {
    Guerrero: { async hab3(n, o) { grito(o, ["#ffd76a", "#fff4d0"]); ef("escudo", o.x + 22, o.y - 30, 620, { c: ["#7d8590", "#a06c3c"] }); enemigos.forEach((e) => { if (e.ver) mover(n, 260, (q) => { e.dy = -5 * Math.sin(q * 3.14); }); }); await espera(n, 420); } },
    Mago: { async hab3(n, o) { enemigos.forEach((e, k) => { if (e.ver) ef("onda", e.x, e.y - 22, 520, { c: ["#c6b2e6", "#ffffff"], r: 16, p: 1, tras: k * 70 }); }); destello(n, "150,110,210", 0.6, 460); await espera(n, 460); } },
    Picaro: { async hab3(n, o) { o.pose = "golpe"; for (let k = 0; k < 9; k++) ef("humo", azar(W * 0.38, W - 8), SUELO - azar(0, 34), 900, { r: azar(9, 17), tras: k * 40 }); await espera(n, 480); } },
    Paladin: { async hab2(n, o) { const h = heroes[ganado.reduce((m, d, i) => (d > (ganado[m] || 0) ? i : m), heroes.indexOf(o))] || o; ef("pilar", h.x, h.y, 640, { c: "255,240,190" }); for (let k = 0; k < 16; k++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 34), vx: 0, vy: azar(-40, -16), v: 700, c: k % 2 ? "#ffe9a8" : "#9be08a", n: 2 }); await espera(n, 420); },
      async hab3(n, o) { ef("onda", W * 0.68, SUELO + 2, 640, { c: ["#ffe9a8", "#ffffff"], r: 70, p: 0.16 }); ef("onda", W * 0.68, SUELO + 2, 640, { c: ["#ffe9a8", "#ffffff"], r: 70, p: 0.16, tras: 150 }); destello(n, "255,236,170", 0.5, 480); await espera(n, 460); } },
    Berserker: { async hab3(n, o) { grito(o, ["#ff5a4a", "#ffd0a0"]); ef("onda", o.x, o.y, 520, { c: ["#ff5a4a", "#ffd0a0"], r: 90, p: 0.2 }); tiembla = 5; enemigos.forEach((e) => { if (e.ver) mover(n, 320, (q) => { e.dx = 5 * Math.sin(q * 3.14); }); }); await espera(n, 440); } },
    Alquimista: { async hab2(n, o) { const c = ["#8fe06a", "#ffd76a"]; for (let k = 0; k < 16; k++) parts.push({ x: o.x + azar(-12, 12), y: o.y - azar(0, 36), vx: azar(-6, 6), vy: azar(-46, -18), v: azar(400, 800), c: c[k % 2], n: 2 }); ef("onda", o.x, o.y, 460, { c, r: 18, p: 0.35 }); await espera(n, 320); } },
    Cazadora: {
      async habilidad(n, o, op) { await espera(n, 120); const v = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9 }, x1 = Math.max(o.x + 40, enemigos.length ? enemigos[0].x - 30 : W * 0.5); v.que = "trampa"; v.c = op || "CEPO"; efs.push(v); await mover(n, 240, (q) => { v.x = o.x + 20 + (x1 - o.x - 20) * q; v.y = o.y - 14 + 16 * q - Math.sin(q * 3.14) * 18; }); v.dur = 0; trampas = trampas.concat(op || "CEPO"); chispas(x1, SUELO + 4, ["#8a7a70", "#e8c07a"], 8, 40, 200); await espera(n, 120); },
      async hab3(n, o) { const e = enemigos[objetivo] || enemigos.find((x) => x.ver); if (e) { ef("onda", e.x, e.y - 22, 420, { c: ["#e8785a", "#ffffff"], r: 24, p: 1 }); ef("onda", e.x, e.y - 22, 420, { c: ["#e8785a", "#ffffff"], r: 14, p: 1, tras: 120 }); } o.pose = "carga"; await espera(n, 320); },
      async definitiva(n, o) { grito(o, ["#e8c07a", "#ffffff"]); trampas = []; for (let k = 0; k < 6; k++) { const x = W * 0.42 + k * W * 0.1; ef("humo", x, SUELO - 6, 560, { r: 12, tras: k * 60 }); setTimeout(() => { if (vivo(n)) { chispas(x, SUELO, ["#ffd76a", "#f08a35", "#d9482b"], 16, 110, 160); tiembla = 5; } }, k * 60); } await espera(n, 380); }
    },
    Runista: { async hab3(n, o, op) { const c = ELEMENTO[op] || ELEMENTO.F; ef("glifo", o.x + 26, o.y - 54, 700, { g: op || "F", c }); const x = op === "H" ? o.x : W * 0.68; ef("onda", x, SUELO + 3, 600, { c, r: 40, p: 0.25 }); await espera(n, 420); runa = op || "F"; } },
    Cantor: { async hab3(n, o) { o.pose = "golpe"; ef("arco", o.x + 34, o.y - 40, 420, { c: CHISPA.Cantor }); ef("arco", o.x + 34, o.y - 40, 420, { c: CHISPA.Cantor, tras: 120 }); enemigos.forEach((e) => { if (e.ver) mover(n, 360, (q) => { e.dx = 4 * Math.sin(q * 18); }); }); alGrupo(o, ["#9be08a", "#e8ffd8"]); await espera(n, 460); } }
  };

  /* ---------- lo que queda en el suelo: trampas y circulos runicos ---------- */
  const TRAMPA = {
    CEPO(x, y) { px(x - 7, y, "#14121c", 15, 3); px(x - 6, y, "#6b7078", 13, 2); for (const d of [-6, -3, 0, 3, 6]) px(x + d, y - 3, "#dfe2da", 1, 3); },
    MINA(x, y) { px(x - 4, y - 3, "#14121c", 9, 6); px(x - 3, y - 2, "#454b5b", 7, 4); px(x - 2, y - 2, "#8f97a5", 2); px(x, y - 5, Math.floor(t / 240) % 2 ? "#ff5a3a" : "#5a1420", 2, 2); },
    ABROJOS(x, y) { for (const [a, b] of [[-7, 0], [-2, 2], [3, -1], [8, 1]]) { px(x + a - 1, y + b, "#a3a6a4", 3); px(x + a, y + b - 2, "#dfe2da", 1, 3); } },
    RED(x, y) { for (let i = -8; i <= 8; i += 3) { px(x + i, y - 2, "#b98a4c", 1, 5); } for (const j of [-2, 0, 2]) px(x - 8, y + j, "#8a6038", 17); },
    ESCARCHA(x, y) { px(x - 6, y, "#4f8aa3", 13, 2); for (const [d, h] of [[-5, 3], [-1, 5], [3, 4], [6, 2]]) px(x + d, y - h, d === -1 ? "#ffffff" : "#8fcfee", 1, h); },
    SENUELO(x, y) { px(x - 1, y - 16, "#8a6038", 2, 18); px(x - 7, y - 11, "#8a6038", 14, 2); px(x - 4, y - 21, "#14121c", 9, 8); px(x - 3, y - 20, "#c9a36a", 7, 6); px(x - 2, y - 18, "#14121c"); px(x + 2, y - 18, "#14121c"); px(x - 5, y - 10, "#a8433f", 11, 7); }
  };
  VUELA.trampa = (x, y, c) => (TRAMPA[c] || TRAMPA.CEPO)(x, y);
  function suelo() {
    if (runa) { const c = ELEMENTO[runa], x = runa === "H" ? (heroes[0] ? heroes[0].x + 6 : 40) : W * 0.68, r = runa === "H" ? 34 : 56; for (let i = 0; i < 64; i++) { const a = (i / 64) * 6.283 + t / 1600; if (i % 8 < 6) px(x + Math.cos(a) * r, SUELO + 3 + Math.sin(a) * r * 0.2, c[i % 5 ? 0 : 1], 2); if (i % 8 === 0) px(x + Math.cos(a) * r * 0.7, SUELO + 2 + Math.sin(a) * r * 0.13, c[1], 1, 3); } if (!quieto && Math.random() < 0.12) parts.push({ x: x + azar(-r, r), y: SUELO + azar(-4, 8), vx: 0, vy: azar(-34, -12), v: 500, c: c[0], n: 1 }); }
    const x0 = heroes[yo] ? heroes[yo].x + 38 : 70; trampas.forEach((k, i) => (TRAMPA[k] || TRAMPA.CEPO)(Math.round(x0 + i * 19), SUELO + 11 - (i % 2) * 3));
  }

  /* ---------- la secuencia de un turno ---------- */
  const DE_CERCA = ["Guerrero", "Picaro", "Paladin", "Berserker", "Nigromante", "Runista"];
  const SON_ATAQUE = { Guerrero: "espada", Picaro: "daga", Paladin: "martillo", Berserker: "hacha", Nigromante: "guadana", Runista: "cincel", Cantor: "cuerno", Mago: "baston", Alquimista: "corcho", Cazadora: "arcoTensa" };
  /* antes de la definitiva: la camara va a tu heroe, sale el nombre y vuelve abierta para ver a todos */
  async function presenta(n, o) {
    if (quieto) return; const i = window.MD_MOTOR.INFO_CLASE[o.clase]; if (i) rotulo(sinPrisa(i.def), "", 1300); camara(1.55, o.x + 6, o.y - 28, 200); o.pose = "invoca"; await espera(n, 420); camara(1, W / 2, SUELO, 240); await espera(n, 90);
  }
  /* 0.40: una jugada. La camara junta a los dos, un lazo va de quien abrio a quien remato y sale el nombre */
  async function anuncia(n, g) {
    const a = heroes[g.de], b = heroes[g.h], x = window.MD_MOTOR.JUGADAS[g.id] || window.MD_MOTOR.TRIOS[g.id], z = g.trio ? heroes[g.de0] : null, t = enemigos[g.a] || enemigos.find((e) => e.ver); if (!x || !b) return;
    son("talento"); rotulo(x.nombre + (g.n > 1 ? `  x${g.n}` : ""), "", 1500); if (quieto) return;
    const ca = (a && CHISPA[a.clase]) || ["#7ff0d0"], cb = CHISPA[b.clase] || ["#fff4d0"]; b.pose = "invoca"; if (a) a.pose = "invoca";
    if (z) { const cz = CHISPA[z.clase] || ["#ffd76a"]; z.pose = "invoca"; destello(n, "255,214,120", 0.7); [z, a, b].forEach((h, i) => h && ef("onda", h.x, h.y - 6, 620, { c: [(CHISPA[h.clase] || cz)[0], "#ffd76a"], r: 34, p: 0.3, tras: i * 110 })); await mover(n, 260, (q) => { if (a) parts.push({ x: z.x + (a.x - z.x) * q, y: z.y - 30 + (a.y - z.y) * q - Math.sin(q * 3.14) * 20, vx: 0, vy: -6, v: 460, c: cz[0], n: 3 }); }); if (!vivo(n)) return; }
    camara(1.35, a ? (a.x + b.x) / 2 : b.x, b.y - 30, 200); if (a) { ef("onda", a.x, a.y - 26, 380, { c: [ca[0], "#ffffff"], r: 24, p: 0.9 }); }
    ef("onda", b.x, b.y - 26, 380, { c: [cb[0], "#ffffff"], r: 24, p: 0.9 });
    if (a) await mover(n, 320, (q) => { for (let i = 0; i < 2; i++) { const k = Math.min(1, q + i * 0.05); parts.push({ x: a.x + (b.x - a.x) * k, y: a.y - 30 + (b.y - a.y) * k - Math.sin(k * 3.14) * 22, vx: 0, vy: -6, v: 380, c: i ? ca[0] : cb[0], n: 3 }); } }); else await espera(n, 260);
    if (!vivo(n)) return; camara(1, W / 2, SUELO, 180); b.pose = "golpe"; if (t) await mover(n, 170, (q) => { for (let i = 0; i < 3; i++) parts.push({ x: b.x + 10 + (t.x - b.x - 10) * q + azar(-3, 3), y: b.y - 28 + (t.y - 20 - b.y + 28) * q + azar(-4, 4), vx: 0, vy: 0, v: 260, c: i % 2 ? cb[0] : ca[0], n: 3 }); });
    tiembla = 5 + g.n * 2; if (t) chispas(t.x, t.y - 20, [ca[0], cb[0], "#ffffff"], 26 + g.n * 8, 130, 90); if (a) a.pose = "quieto"; b.pose = "quieto"; if (z) z.pose = "quieto";
  }
  const sinPrisa = (x) => (window.MD_UI && window.MD_UI.conTildes ? window.MD_UI.conTildes(x) : x);
  async function ataqueHeroe(n, h, b, primero, accion) {
    const o = heroes[h]; if (!o) return golpear(n, b, ["#fff4d0", "#ffd76a"]);
    const cols = CHISPA[o.clase] || ["#fff4d0", "#ffd76a", "#e2a43b"], e = enemigos[b[0].i], varios = new Set(b.map((g) => g.i)).size > 1;
    if (accion === "definitiva") son("definitiva"); if (o.clase === "Nigromante" && /^hab/.test(accion)) son(/^hab2/.test(accion) ? "chupa" : "almas");
    const nig = o.clase === "Nigromante" && primero && h === yo, propio = primero && ATAQUE[o.clase] && ATAQUE[o.clase][accion.split(":")[0]];
    if (accion === "definitiva" && h === yo && primero) await presenta(n, o);
    if (accion === "atacar") son(SON_ATAQUE[o.clase], { tras: DE_CERCA.includes(o.clase) ? 130 : 60 });
    if (propio && e) { await propio(n, o, b, accion.split(":")[1] || "", cols); if (vivo(n)) { o.dx = o.dy = 0; o.pose = "quieto"; } return; }
    if (nig && /^hab2/.test(accion) && e) { o.pose = "invoca"; await espera(n, 120); rayo = { i: b[0].i }; await espera(n, 420); await golpear(n, b, ["#d83a52", "#ffd0d8"]); rayo = null; o.pose = "quieto"; return; }
    if (nig && /^hab3/.test(accion)) {
      const s = espectros[espectros.length - 1]; o.pose = "carga"; if (s) { for (let i = 0; i < 3; i++) { s.flash = 60; await espera(n, 90); } chispas(s.x, s.y - 20, cols, 34, 130, 90); for (let i = 0; i < 14; i++) parts.push({ x: s.x, y: s.y - 20, vx: azar(40, 210), vy: azar(-130, 10), g: 260, v: azar(700, 1400), c: i % 3 ? "#dacba8" : "#f6ecd0", n: 4, m: 2 }); espectros.pop(); }
      o.pose = "golpe"; tinte = 0.8; tiembla = 6; await mover(n, 150, (q) => { tinte = 0.8 * (1 - q); }); tinte = 0; await golpear(n, b, ["#f6ecd0", "#b3a284"]); o.pose = "quieto"; return;
    }
    if (nig && accion === "definitiva") {
      o.pose = "invoca"; await mover(n, 200, (q) => { tinte = q * 0.7; }); const ps = Array.from({ length: 10 + 7 * almas }, () => { const p = { alma: 1, x: -10 - azar(0, 80), y: SUELO - azar(4, 70), vx: 0, vy: 0, v: 1e5, f: azar(0, 6) }; p.x0 = p.x; p.y0 = p.y; parts.push(p); return p; }); almas = 0;
      const viaje = mover(n, 900, (q) => { ps.forEach((p) => { p.x = p.x0 + (W + 110) * q; p.y = p.y0 + Math.sin(q * 9 + p.f) * 8; }); }); await espera(n, 460); await golpear(n, b, cols); await viaje; ps.forEach((p) => { p.v = 0; }); tinte = 0; o.pose = "quieto"; return;
    }
    if (!varios && e && DE_CERCA.includes(o.clase)) {
      o.pose = "carga"; await mover(n, 110, (q) => { o.dx = -4 * q; }); const l = Math.max(6, e.x - o.x - 44); await mover(n, 100, (q) => { o.dx = -4 + (l + 4) * q; }); o.pose = "golpe"; await golpear(n, b, cols); await mover(n, 150, (q) => { o.dx = l * (1 - q); });
    } else {
      o.pose = primero && accion !== "atacar" ? "invoca" : "carga"; chispas(o.x + 14, o.y - 44, cols, 10, 40, 0); await espera(n, 170); o.pose = "golpe";
      if (e) { const x0 = o.x + 26, y0 = o.y - 26; await mover(n, 160, (q) => { b.slice(0, 3).forEach((g) => { const d = enemigos[g.i]; if (d) for (let k = 0; k < 3; k++) parts.push({ x: x0 + (d.x - x0) * q - k * 3, y: y0 + (d.y - 20 - y0) * q, vx: 0, vy: 0, v: 90, c: cols[k % cols.length], n: 3 }); }); }); }
      await golpear(n, b, cols);
    }
    o.dx = 0; o.pose = "quieto";
  }
  /* accion que no golpea: curas, posturas, trampas, brebajes, esquivar */
  async function apoyo(n, h, a) {
    const o = heroes[h]; if (!o || a === "pasar") return; const [acc, op] = a.split(":");
    if (o.clase === "Nigromante" && acc === "habilidad" && h === yo) return; /* ya salio el espectro */
    if (acc === "esquivar") { son("esquiva"); mover(n, 380, (q) => { o.dx = -13 * Math.sin(q * 3.14); o.dy = -5 * Math.sin(q * 3.14); }); return; }
    const f = !/^(pocion|campo|elixir|antidoto|objeto|activo)/.test(acc) && APOYO[o.clase] && APOYO[o.clase][acc];
    if (acc === "definitiva" && h === yo) await presenta(n, o);
    o.pose = "invoca"; son(f ? (acc === "definitiva" ? "definitiva" : "apoyo") : /^(atacar|hab|definitiva)/.test(acc) ? "humo" : "pocion");
    if (f) await f(n, o, op || "");
    else if (/^(atacar|habilidad|hab2|hab3|definitiva)$/.test(acc)) { o.pose = "herido"; await espera(n, 260); } /* perdio el turno */
    else { for (let k = 0; k < 14; k++) parts.push({ x: o.x + azar(-13, 13), y: o.y - azar(0, 30), vx: 0, vy: azar(-44, -16), v: azar(400, 800), c: k % 3 ? "#9be08a" : "#e8ffd8", n: 2 }); await espera(n, 300); }
    if (vivo(n)) { o.dx = o.dy = 0; o.pose = "quieto"; }
  }
  async function ataqueEspectro(n, b) {
    const s = espectros[0]; if (!s) return golpear(n, b, CHISPA.Nigromante);
    const e = enemigos[b[0].i], l = e ? Math.max(4, e.x - s.x - 26) : 20; s.pose = "carga"; await mover(n, 90, (q) => { s.dx = -4 * q; }); s.pose = "golpe"; await mover(n, 90, (q) => { s.dx = -4 + (l + 4) * q; }); await golpear(n, b, CHISPA.Nigromante); await mover(n, 130, (q) => { s.dx = l * (1 - q); }); s.dx = 0; s.pose = "quieto";
  }
  async function ataqueHorda(n, evs, deltas) {
    const dado = new Set();
    const recibe = (j) => { const h = heroes[j]; if (!h || dado.has(j)) return; dado.add(j); const d = deltas[j]; if (!(d < 0)) return; hud("heroe", j, d); son("dano"); h.flash = 110; h.pose = "herido"; chispas(h.x + 6, h.y - 26, ["#ff9a8a", "#b5383e"], 14); cartel(h, -d, "#ff9a8a", 58 + (heroes.length > 2 ? [0, 22, 11, 30, 6][j % 5] - 20 : 0)); tiembla = 3; mover(n, 260, (q) => { h.dx = -6 * Math.sin(q * 3.14); }).then(() => { if (!h.caido) h.pose = "quieto"; h.dx = 0; }); };
    const uno = async (v, k) => {
      if (k && !(await espera(n, k * 170))) return;
      if (v.t === "eco") { /* un carcelero vencido se levanta de la grieta */
        const f = final && final.enemigos && final.enemigos[v.de]; if (!f) return; son("oscuro"); const q = actor({ ...f, hp: f.max, corte: 1 }); enemigos[v.de] = q; for (let i = 0; i < v.de; i++) if (!enemigos[i]) enemigos[i] = actor({ ...final.enemigos[i], ver: false }); colocar(); if (enemigos[0]) enemigos[0].pose = "invoca";
        ef("onda", q.x, q.y + 1, 700, { c: ["#b08aff", "#ffffff"], r: 28, p: 0.28 }); await mover(n, 620, (z) => { q.corte = 1 - z; if (Math.random() < 0.6) parts.push({ x: q.x + azar(-18, 18), y: q.y, vx: 0, vy: azar(-50, -14), v: 600, c: Math.random() < 0.5 ? "#8fa2ff" : "#b08aff", n: 2 }); }); q.corte = 0; if (enemigos[0]) enemigos[0].pose = "quieto"; return;
      }
      if (v.t === "derrumbe") {
        son("derrumbe"); tiembla = 14; const l = [...heroes.filter((h) => !h.caido), ...enemigos.filter((q) => q.ver)];
        for (let i = 0; i < 26; i++) parts.push({ x: azar(0, W), y: azar(-20, 6), vx: azar(-6, 6), vy: azar(10, 60), g: 260, v: azar(700, 1200), c: ["#6f6a72", "#8d8790", "#4d4952"][i % 3], n: 2 + (i % 3) });
        await Promise.all(l.map((h, i) => { const p = { x: h.x, y: -14, vx: 0, vy: 0, v: 1e5, c: "#8d8790", n: 7 }; parts.push(p); return mover(n, 300 + (i % 3) * 50, (q) => { p.y = -14 + (h.y - 34) * q * q; }).then(() => { p.v = 0; h.flash = 90; chispas(h.x, h.y - 44, ["#b8b2ba", "#6f6a72"], 9, 60, 200); }); })); return;
      }
      if (v.t === "rehace") { /* 0.46: la luz verde late en el piso y los huesos vuelven a juntarse */
        const e = enemigos[v.de], f = final && final.enemigos && final.enemigos[v.de]; if (!e) return; const hp = f ? Math.round(f.max * 0.3) : 1, cx0 = e.x + 14, cy0 = SUELO - 12;
        son("oscuro"); for (let k = 0; k < 3; k++) { ef("onda", cx0, cy0, 460, { c: ["#7dffb4", "#eafff0"], r: 16 + k * 10, p: 0.5 }); destello(n, "110,255,170", 0.4, 300); if (!(await espera(n, 300))) return; }
        son("almas"); tiembla = 6; await mover(n, 760, () => { for (let i = 0; i < 4; i++) { const a = azar(0, 6.28), r = azar(50, 110), x = cx0 + Math.cos(a) * r, y = Math.min(SUELO + 8, e.y - 40 + Math.sin(a) * r * 0.6); parts.push({ x, y, vx: (cx0 - x) * 2.2, vy: (e.y - 40 - y) * 2.2, v: 420, c: ["#ded2b4", "#c2b492", "#7dffb4"][i % 3], n: i % 3 ? 3 : 2 }); } });
        if (!vivo(n)) return; e.hp = hp; hud("enemigo", v.de, hp, {}); e.ver = true; e.dx = e.dy = 0; e.pose = "cae"; e.flash = 160; await espera(n, 220); habla("DO", "rehace"); son("rugido"); e.pose = "ruge"; tiembla = 12; const [a, b] = bocaDe(e); ef("onda", a, b, 560, { c: ["#7dffb4", "#ffffff"], r: 60, p: 0.8 }); chispas(e.x, e.y - 50, ["#7dffb4", "#ded2b4", "#ffffff"], 36, 130, 60); await espera(n, 700); e.pose = "quieto"; return;
      }
      const e = enemigos[v.de]; if (!e || !e.ver) return; son(SON_HORDA[v.t]);
      if (v.t === "cura") { e.pose = "invoca"; enemigos.forEach((x) => { if (x.ver) for (let i = 0; i < 6; i++) parts.push({ x: x.x + azar(-12, 12), y: x.y - azar(0, 20), vx: 0, vy: azar(-36, -14), v: 650, c: "#9be08a", n: 2 }); }); await espera(n, 380); e.pose = "quieto"; return; }
      const o = v.a === "esp" ? espectros[0] : v.a === "sen" ? null : heroes[v.a]; const tx = o ? o.x : W * 0.45, ty = o ? o.y : SUELO;
      if (v.t === "apunta") { e.pose = "carga"; e.apunta = true; ef("onda", e.x - 6, e.y - 34, 420, { c: ["#ff5a4a", "#ffd76a"], r: 14, p: 1 }); await espera(n, 260); return; }
      if (v.t === "revive") {
        const m = enemigos[v.a]; e.pose = "invoca"; await espera(n, 180); if (m) { ef("onda", m.x, m.y + 1, 700, { c: ["#ff9a4a", "#ffd76a"], r: 24, p: 0.28 }); ef("onda", m.x, m.y + 1, 700, { c: ["#ff9a4a", "#ffd76a"], r: 18, p: 0.28, tras: 200 }); m.ver = true; m.hp = Math.round(m.max / 2); m.corte = 1; m.pose = "quieto"; await mover(n, 620, (q) => { m.corte = 1 - q; if (Math.random() < 0.5) parts.push({ x: m.x + azar(-14, 14), y: m.y, vx: 0, vy: azar(-44, -14), v: 600, c: Math.random() < 0.5 ? "#6b6f7c" : "#ff9a4a", n: 2 }); }); m.corte = 0; } e.pose = "quieto"; return;
      }
      if (v.t === "roba") { const h = heroes[v.a]; e.pose = "invoca"; if (h) { cartel(h, v.d, "#ffd76a", 44); await Promise.all([0, 1, 2, 3, 4].map((i) => espera(n, 10 + i * 45).then(() => { const p = { k: "vuela", x: h.x, y: h.y - 24, t: 0, dur: 1e9, que: "moneda" }; efs.push(p); return mover(n, 260, (q) => { p.x = h.x + (e.x + 14 - h.x) * q; p.y = h.y - 24 + (e.y - 34 - h.y + 24) * q - Math.sin(q * 3.14) * 26; }).then(() => { p.dur = 0; }); }))); } e.pose = "quieto"; return; }
      if (v.t === "huye") { e.pose = "corre"; await mover(n, 620, (q) => { e.dx = 90 * q * q; if (Math.random() < 0.4) parts.push({ x: e.x + e.dx, y: e.y - azar(0, 20), vx: -30, vy: azar(-30, 0), g: 200, v: 500, c: "#ffd76a", n: 2 }); }); e.ver = false; e.dx = 0; return; }
      if (v.t === "pecho") { await Promise.all(enemigos.filter((x) => x.ver && x.spr === "O").map(async (x) => { x.pose = "carga"; for (let i = 0; i < 2; i++) { chispas(x.x - 4, x.y - 34, ["#e0b070", "#ffffff"], 5, 40, 60); await espera(n, 130); } x.pose = "quieto"; })); return; }
      if (v.t === "grito") { const os = enemigos.filter((x) => x.ver && x.spr === "O"); os.forEach((x, i) => { x.pose = "invoca"; grito({ x: x.x - 14, y: x.y - 2 }, ["#ff5a3a", "#ffb070"]); }); tiembla = 5; estado.grito = true; await espera(n, 480); os.forEach((x) => { x.pose = "quieto"; }); return; }
      if (v.t === "refuerzo") {
        habla("RO", "refuerzo");
        e.pose = "invoca"; grito({ x: e.x - 20, y: e.y - 38 }, ["#ffd76a", "#ff9a4a"]); tiembla = 6; await espera(n, 260); const f = final && final.enemigos && final.enemigos[v.a]; if (f && !enemigos[v.a]) { const x = actor({ ...f, dx: 120 }); enemigos.push(x); colocar(); await mover(n, 420, (q) => { x.dx = 120 * (1 - q); x.dy = -Math.abs(Math.sin(q * 12)) * 5; }); x.dx = x.dy = 0; }
        e.pose = "quieto"; return;
      }
      if (v.t === "espejo") { /* la Reina junta tres laminas delante de ella */
        habla("RC", "espejo"); e.pose = "invoca"; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, x = e.x - 52, y = e.y - 50; parts.push({ x: x + Math.cos(a) * 46, y: y + Math.sin(a) * 40, vx: -Math.cos(a) * 92, vy: -Math.sin(a) * 80, v: 420, c: i % 2 ? "#ffd3ea" : "#d48fb4", n: 2 }); }
        await espera(n, 420); estado.espejo = true; e.pose = "espejo"; ef("onda", e.x - 52, e.y - 50, 480, { c: ["#ffd3ea", "#ffffff"], r: 34, p: 1 }); chispas(e.x - 52, e.y - 50, ["#ffffff", "#ffd3ea"], 18, 60, 50); await espera(n, 420); return;
      }
      if (v.t === "quiebra") { estado.espejo = false; const x = e.x - 52; tiembla = 7; for (let i = 0; i < 40; i++) parts.push({ x: x + azar(-18, 18), y: e.y - azar(20, 84), vx: azar(-110, 40), vy: azar(-120, 20), g: 340, v: 900, c: ["#ffffff", "#ffd3ea", "#d48fb4"][i % 3], n: i % 4 ? 2 : 3 }); e.pose = "quieto"; await espera(n, 380); return; }
      const tierra = (x, k, f = 170) => { for (let i = 0; i < k; i++) parts.push({ x: x + azar(-22, 22), y: SUELO + 6, vx: azar(-70, 70), vy: azar(-f, -50), g: 380, v: 850, c: ["#7a5a40", "#a08060", "#4a3428"][i % 3], n: i % 5 ? 2 : 3 }); };
      if (v.t === "hunde") { /* Grumm escarba, baja y solo se ve su lampara */
        habla("GR", "hunde"); e.pose = "carga"; await espera(n, 180); tiembla = 5; await mover(n, 420, (q) => { e.dy = 46 * q * q; if (Math.random() < 0.5) tierra(e.x - 10, 3); }); e.dy = 0; estado.hondo = true; estado.marca = v.a; e.pose = "hundido"; tierra(e.x, 16); await espera(n, 420); return;
      }
      if (v.t === "salta" || v.t === "saltafalla") { /* la tierra corre hasta el marcado y Grumm sale debajo */
        const falla = v.t === "saltafalla", h = heroes[v.a], l = -Math.max(10, Math.min(e.x - tx - 54, 96)); estado.hondo = true; e.pose = "hundido"; await mover(n, 260, (q) => { e.dx = l * q; if (Math.random() < 0.6) tierra(e.x + e.dx + 20, 3, 100); });
        if (falla && h) mover(n, 150, (q) => { h.dx = -18 * q; h.dy = -Math.sin(q * 3.14) * 14; }); estado.hondo = false; e.pose = "sale"; tiembla = 12; tierra(tx + 4, 34, 240); ef("onda", tx, SUELO + 6, 460, { c: ["#ffe08a", "#ffffff"], r: 52, p: 0.2 }); await mover(n, 130, (q) => { e.dy = -10 * Math.sin(q * 3.14); });
        if (!falla) { for (const [a, tr] of [[-6, 0], [6, 70]]) ef("tajo", tx + a, ty - 28, 260, { a0: 0.8, a1: -2.2, c: "#fff2d0", r: 22, tras: tr }); if (h && !h.caido) recibe(v.a); }
        await espera(n, 330); if (falla) e.pose = "herido"; await mover(n, 240, (q) => { e.dx = l * (1 - q); if (falla && h) { h.dx = -18 * (1 - q); h.dy = 0; } }); e.dx = e.dy = 0; if (h) h.dx = h.dy = 0; e.pose = "quieto"; return;
      }
      if (v.t === "alza") { /* el Coloso abre el horno y alza los puños: se queda asi hasta su proximo turno */
        habla("CO", "alza"); e.pose = "alza"; estado.mazo = true; tiembla = 5; ef("onda", e.x - 6, e.y - 45, 620, { c: ["#ff8a2e", "#ffe08a"], r: 30, p: 1 }); chispas(e.x - 6, e.y - 45, ["#ff8a2e", "#ffe08a", "#ffffff"], 26, 90, 60); await espera(n, 620); return;
      }
      if (v.t === "mazo" || v.t === "mazofalla") { /* baja los dos puños: la onda recorre el piso entero. Si lo esquivaste, da en vacio */
        const falla = v.t === "mazofalla", h = falla ? heroes[v.a] : null; estado.mazo = false; e.pose = "alza"; if (h) mover(n, 170, (q) => { h.dx = -14 * q; h.dy = -Math.sin(q * 3.14) * 12; }).then(() => mover(n, 240, (q) => { h.dx = -14 * (1 - q); })).then(() => { h.dx = h.dy = 0; });
        await mover(n, 170, (q) => { e.dy = -5 * q; }); await mover(n, 80, (q) => { e.dy = -5 * (1 - q); e.dx = -10 * q; }); e.pose = "mazo"; tiembla = 14; const gx = e.x - 62; for (const [r, tr] of [[60, 0], [100, 90], [140, 180]]) ef("onda", gx, SUELO + 6, 520, { c: ["#ffb070", "#ffffff"], r, p: 0.16, tras: tr }); for (let i = 0; i < 34; i++) parts.push({ x: gx + azar(-70, 24), y: SUELO + 6, vx: azar(-50, 50), vy: azar(-190, -60), g: 380, v: 900, c: ["#6a4a40", "#a08060", "#ff8a2e"][i % 3], n: 3 });
        if (!falla) heroes.forEach((x, j) => { if (!x.caido) recibe(j); }); await espera(n, 360); await mover(n, 220, (q) => { e.dx = -10 * (1 - q); }); e.dx = e.dy = 0; e.pose = "quieto"; return;
      }
      if (v.t === "seda") { /* la Tejedora levanta el abdomen y dispara tres hilos */
        const h = heroes[v.a]; habla("TE", "seda"); e.pose = "invoca"; await espera(n, 240); if (!h) return; const x0 = e.x + 34, y0 = e.y - 62; for (let k = 0; k < 3; k++) mover(n, 260 + k * 60, (q) => { const a = x0 + (h.x - x0) * q, b = y0 + (h.y - 20 - k * 12 - y0) * q - Math.sin(q * 3.14) * (22 + k * 8); parts.push({ x: a, y: b, vx: 0, vy: 0, v: 260, c: k % 2 ? "#b9aec9" : "#efeaff", n: 2 }); });
        await espera(n, 390); h.seda = true; h.flash = 90; ef("onda", h.x, h.y - 26, 380, { c: ["#efeaff", "#b9aec9"], r: 24, p: 1 }); chispas(h.x, h.y - 26, ["#efeaff", "#ffffff"], 14, 50, 40); await espera(n, 260); e.pose = "quieto"; return;
      }
      if (v.t === "silencia") { /* el craneo canta y la voz del heroe se apaga */
        const h = heroes[v.a]; e.pose = "invoca"; ef("onda", e.x - 14, e.y - 58, 420, { c: ["#c79bf0", "#8cf0b4"], r: 20, p: 1 }); await espera(n, 220);
        if (h) { const p = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9, que: "mudo" }, x0 = e.x - 18, y0 = e.y - 56; efs.push(p); await mover(n, 340, (q) => { p.x = x0 + (h.x - x0) * q; p.y = y0 + (h.y - 44 - y0) * q - Math.sin(q * 3.14) * 16; }); p.dur = 0; for (const [r, tr] of [[26, 0], [18, 110]]) ef("onda", h.x, h.y - 44, 420, { c: ["#c79bf0", "#4a1f6e"], r, p: 1, tras: tr }); chispas(h.x, h.y - 44, ["#c79bf0", "#ffffff"], 14, 60, 60); h.sil = true; await espera(n, 260); }
        e.pose = "quieto"; return;
      }
      if (v.t === "escudo") { /* embiste con el escudo por delante */
        const h = heroes[v.a]; if (!h) return; e.pose = "carga"; await mover(n, 130, (q) => { e.dx = 6 * q; }); e.pose = "escudo"; const l = -Math.max(8, Math.min(e.x - h.x - 38, 90)); await mover(n, 110, (q) => { e.dx = 6 + (l - 6) * q; });
        tiembla = 6; son("escudo"); ef("onda", h.x + 8, h.y - 28, 300, { c: ["#ffd76a", "#ffffff"], r: 20, p: 1 }); chispas(h.x + 8, h.y - 28, ["#ffe08a", "#ffffff"], 16, 80, 80); h.pose = "herido"; h.flash = 90; h.atu = true; await mover(n, 200, (q) => { h.dx = -9 * Math.sin(q * 3.14); }); h.dx = 0; if (!h.caido) h.pose = "quieto"; await mover(n, 170, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (v.t === "cola") { /* levanta la maza de la cola y la descarga por encima */
        const h = heroes[v.a]; if (!h) return; e.pose = "alza"; await mover(n, 340, (q) => { e.dx = 8 * q; }); const l = Math.max(-40, Math.min(0, h.x + 92 - e.x)); e.pose = "cola"; await mover(n, 80, (q) => { e.dx = 8 + (l - 8) * q; });
        tiembla = 10; son("pesado"); ef("onda", h.x, SUELO + 5, 420, { c: ["#7fdcff", "#ffffff"], r: 40, p: 0.22 }); chispas(h.x + 4, h.y - 26, ["#7fdcff", "#ffe08a", "#ffffff"], 24, 100, 90); h.pose = "herido"; h.flash = 120; h.atu = true; await mover(n, 260, (q) => { h.dx = -10 * Math.sin(q * 3.14); }); h.dx = 0; if (!h.caido) h.pose = "quieto"; e.pose = "alza"; await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (v.t === "furia") { habla(quienD(e), abismo ? "furiaAbismo" : "furia"); e.pose = "ruge"; e.fig = (e.fig || "D").replace(/F$/, "") + "F"; const [a, b] = bocaDe(e); tiembla = 14; for (const tr of [0, 160, 320]) ef("onda", a - 6, b, 520, { c: ["#ff3a24", "#ffd76a"], r: 60, p: 0.8, tras: tr }); chispas(e.x, e.y - 50, ["#ff5a24", "#ffd76a", "#ff3a24"], 40, 130, 60); destello(n, "255,50,30", 1, 800); await espera(n, 820); e.pose = "quieto"; return; }
      if (v.t === "inhala") { e.pose = "inhala"; estado.inh = true; tiembla = 3; ef("onda", bocaDe(e)[0], bocaDe(e)[1], 620, { c: [fuegoDe(e)[1], fuegoDe(e)[2]], r: 26, p: 1 }); await espera(n, 620); return; }
      if (v.t === "aliento" || v.t === "esquivado") { /* el chorro barre al grupo; si lo esquivaste, pasa por debajo */
        const c = fuegoDe(e), salta = v.t === "esquivado" ? heroes[v.a] : null, fx0 = heroes.length ? heroes.reduce((q, h) => q + h.x, 0) / heroes.length : 36; estado.inh = false; e.pose = "inhala"; await espera(n, 130); e.pose = "aliento"; const [a, b] = bocaDe(e), chorro = { k: "aliento", x: a, y: b, x1: fx0 - 8, y1: SUELO - (salta ? 4 : 16), t: 0, dur: 900, c }; efs.push(chorro); tiembla = 10; colorTinte = c[3]; tinte = 0.8;
        if (salta) mover(n, 620, (q) => { salta.dy = -46 * Math.sin(q * 3.14); salta.dx = -6 * Math.sin(q * 3.14); }).then(() => { salta.dy = salta.dx = 0; });
        await espera(n, 230); if (!salta) if (!salta && quienD(e) === "DH") habla("DH", "aliento"); heroes.forEach((h, j) => { recibe(j); if (final && final.heroes[j] && final.heroes[j].helado) h.helado = true; for (let i = 0; i < 16; i++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 46), vx: azar(-26, 6), vy: azar(-60, -12), v: azar(300, 900), c: c[i % 3], n: 2 }); });
        for (let k = 0; k < 5; k++) { tiembla = 7; for (let i = 0; i < 7; i++) parts.push({ x: fx0 + azar(-34, 44), y: SUELO + azar(-2, 14), vx: azar(-8, 8), vy: azar(-44, -14), v: azar(400, 900), c: c[i % 3], n: 3 }); if (!(await espera(n, 110))) return; }
        await mover(n, 180, (q) => { tinte = 0.8 * (1 - q); }); tinte = 0; e.pose = "quieto"; return;
      }
      if (v.t === "envenena") { const h = heroes[v.a]; if (h) { ef("onda", h.x, h.y - 26, 420, { c: ["#8fd16f", "#d8ffc0"], r: 18, p: 1 }); for (let i = 0; i < 12; i++) parts.push({ x: h.x + azar(-12, 12), y: h.y - azar(6, 40), vx: 0, vy: azar(-26, -8), v: azar(400, 800), c: "#8fd16f", n: 2 }); } await espera(n, 200); return; }
      if (v.t === "bomba") { e.pose = "carga"; await espera(n, 160); e.pose = "golpe"; const x0 = e.x - 12, y0 = e.y - 26; await mover(n, 380, (q) => { bomba = { x: x0 + (tx - x0) * q, y: y0 + (ty - 18 - y0) * q - Math.sin(q * 3.14) * 34 }; }); bomba = null; son("bomba"); e.pose = "quieto"; chispas(tx, ty - 16, ["#ffd76a", "#f08a35", "#d9482b", "#454b5b"], 34, 105, 120); tiembla = 5; if (typeof v.a === "number") recibe(v.a); return; }
      if (v.t === "eco") return; if (e.spr === "Q") { const [ox, oy] = ojoDe(e);
        if (v.t === "trazo") { /* el trazo se enciende en la pared y lo quema */
          estado.trazos = v.n; son("trazo"); destello(n, "255,215,120", 0.55, 420); for (let i = 0; i < 18; i++) parts.push({ x: RUNA_X() + azar(-14, 14), y: azar(10, 44), vx: azar(-30, 70), vy: azar(-40, 20), v: azar(300, 800), c: i % 3 ? "#ffd76a" : "#fff6d8", n: 2 }); ef("onda", RUNA_X(), 26, 460, { c: ["#ffd76a", "#ffffff"], r: 26, p: 1 }); await espera(n, 300); return;
        }
        if (v.t === "fase") { estado.fase = v.n; e.pose = "mira"; tiembla = 14; son("grito"); habla("Q", v.n === 2 ? "voz" : "puerta"); for (const tr of [0, 160, 320]) ef("onda", ox, oy, 620, { c: ["#b08aff", "#ffe08a"], r: 76, p: 0.8, tras: tr }); destello(n, "120,70,220", 1, 800); await espera(n, 900); e.pose = "quieto"; return; }
        if (v.t === "abre") { e.pose = "abre"; estado.inh = true; tiembla = 4; ef("onda", ox, oy, 620, { c: ["#d8c070", "#ffffff"], r: 44, p: 0.9 }); await espera(n, 620); return; }
        if (v.t === "ojos") { /* todos los ojos miran a la vez: un haz por heroe */
          estado.inh = false; e.pose = "mira"; await espera(n, 160); heroes.forEach((h) => { if (!h.caido) for (const [a, b] of [[0, 0], [-26, 16], [22, 22], [-18, -10]]) efs.push({ k: "mirada", x: ox + a, y: oy + b, x1: h.x, y1: h.y - 26, t: 0, dur: 620 }); }); destello(n, "255,225,130", 0.9, 620); tiembla = 9; await espera(n, 170); heroes.forEach((h, j) => recibe(j)); await espera(n, 420); e.pose = "quieto"; return;
        }
        if (v.t === "olvido") { const h = heroes[v.a]; e.pose = "invoca"; if (h) { ef("onda", h.x, h.y - 40, 520, { c: ["#b08aff", "#ffffff"], r: 22, p: 1 }); for (let i = 0; i < 16; i++) { const a = azar(0, 6.28); parts.push({ x: h.x + Math.cos(a) * 9, y: h.y - 44 + Math.sin(a) * 7, vx: azar(20, 70), vy: azar(-34, 4), v: azar(500, 1000), c: i % 2 ? "#b08aff" : "#e8dcff", n: 2 }); } } await espera(n, 460); e.pose = "quieto"; return; }
        /* mano de sombra: se alza y cae sobre su blanco */
        e.pose = "carga"; await mover(n, 300, (q) => { e.dx = 6 * q; }); const l = -Math.max(6, Math.min(e.x - tx - 92, 40)); await mover(n, 90, (q) => { e.dx = 6 + (l - 6) * q; }); e.pose = "golpe"; tiembla = 9; son("pesado"); for (const [r, tr] of [[28, 0], [21, 40], [14, 80]]) ef("tajo", tx + 6, ty - 26, 280, { a0: -2.4, a1: 0.9, c: "#c8aaff", r, tras: tr }); ef("onda", tx, SUELO + 6, 400, { c: ["#8f6fd8", "#ffffff"], r: 38, p: 0.22 });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 230); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "D") { /* zarpazo: levanta la garra y barre */
        e.pose = "carga"; await mover(n, 260, (q) => { e.dx = 8 * q; }); const l = -Math.max(6, Math.min(e.x - tx - 74, 44)); await mover(n, 90, (q) => { e.dx = 8 + (l - 8) * q; }); e.pose = "golpe"; tiembla = 8; for (const [r, tr] of [[30, 0], [23, 40], [16, 80]]) ef("tajo", tx + 8, ty - 28, 280, { a0: -2.3, a1: 1.1, c: "#ffd0a0", r, tras: tr });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 230); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "W") { /* se alza sobre las patas de atras y cae con las fauces abiertas */
        e.pose = "carga"; await mover(n, 280, (q) => { e.dx = 8 * q; }); const l = -Math.max(8, Math.min(e.x - tx - 88, 46)); await mover(n, 100, (q) => { e.dx = 8 + (l - 8) * q; }); e.pose = "golpe"; const gx = e.x + e.dx - 46; tiembla = 8; son("pesado"); ef("onda", gx, SUELO + 6, 400, { c: ["#7fdcff", "#ffffff"], r: 40, p: 0.22 }); ef("tajo", tx + 6, ty - 26, 260, { a0: -2.4, a1: 0.6, c: "#bfeeff", r: 24 }); for (let i = 0; i < 16; i++) parts.push({ x: gx + azar(-16, 16), y: SUELO + 6, vx: azar(-60, 60), vy: azar(-150, -40), g: 360, v: 700, c: i % 2 ? "#3f4a4e" : "#7d8a8c", n: 3 });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 220); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "RC") { /* levanta la mano y lanza tres astillas */
        e.pose = "carga"; estado.espejo = false; await espera(n, 240); e.pose = "golpe"; son("virote"); const x0 = e.x - 52, y0 = e.y - 44; await Promise.all([0, 1, 2].map((k) => espera(n, 1 + k * 55).then(() => mover(n, 170, (q) => { const x = x0 + (tx - x0) * q, y = y0 + (ty - 24 - k * 8 - y0) * q; for (let i = 0; i < 3; i++) parts.push({ x: x + i * 4, y: y - i, vx: 0, vy: 0, v: 70, c: i ? "#d48fb4" : "#ffffff", n: 3 }); }).then(() => chispas(tx, ty - 24 - k * 8, ["#ffffff", "#ffb6dc"], 8, 70, 60)))));
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 180); e.pose = "quieto"; return;
      }
      if (e.spr === "GR") { /* zarpazo doble */
        e.pose = "carga"; await mover(n, 260, (q) => { e.dx = 8 * q; }); const l = -Math.max(10, Math.min(e.x - tx - 72, 58)); await mover(n, 90, (q) => { e.dx = 8 + (l - 8) * q; }); e.pose = "golpe"; tiembla = 8; son("pesado"); for (const [a, tr] of [[-6, 0], [0, 45], [6, 90]]) ef("tajo", tx + a, ty - 26, 260, { a0: -2.4, a1: 0.6, c: "#fff2d0", r: 20, tras: tr }); tierra(e.x + e.dx - 62, 10);
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 220); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "TE") { /* se alza, cae sobre su presa y muerde */
        e.pose = "carga"; await mover(n, 270, (q) => { e.dx = 7 * q; e.dy = -4 * q; }); const l = -Math.max(10, Math.min(e.x - tx - 66, 64)); await mover(n, 90, (q) => { e.dx = 7 + (l - 7) * q; e.dy = -4 * (1 - q); }); e.pose = "golpe"; tiembla = 7; son("pesado"); for (const [a, tr] of [[-5, 0], [5, 60]]) ef("tajo", tx + a, ty - 26, 260, { c: ["#c8f06a", "#ffffff"], r: 16, tras: tr }); chispas(tx, ty - 24, ["#c8f06a", "#e8ffd8"], 16, 70, 60);
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 210); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = e.dy = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "RO" || e.spr === "CO") { /* martillazo: levanta, cae y el piso se abre */
        e.pose = "carga"; await mover(n, 300, (q) => { e.dx = 6 * q; }); const l = -Math.max(10, Math.min(e.x - tx - 62, 60)); await mover(n, 90, (q) => { e.dx = 6 + (l - 6) * q; }); e.pose = "golpe"; const gx = e.x + e.dx - 62; tiembla = 9; son("pesado"); ef("onda", gx, SUELO + 6, 420, { c: ["#ffd76a", "#ffffff"], r: 46, p: 0.22 }); for (let i = 0; i < 18; i++) parts.push({ x: gx + azar(-14, 14), y: SUELO + 6, vx: azar(-60, 60), vy: azar(-170, -50), g: 360, v: 800, c: i % 2 ? "#6a4a40" : "#a08060", n: 3 });
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 14); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 240); await mover(n, 200, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto"; return;
      }
      if (e.spr === "SA" || e.spr === "KA" || e.spr === "N" || e.spr === "OC") { /* a distancia: flecha o brasa del incensario */
        const virote = e.spr === "KA", flecha = e.spr === "SA" || virote, hueso = e.spr === "OC"; e.pose = "carga"; await espera(n, e.apunta || v.c ? 60 : 190); e.pose = "golpe"; e.apunta = false; son(virote || flecha ? "virote" : hueso ? "oscuro" : "fuego"); const p = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9, c: v.c }; efs.push(p); const x0 = e.x - (flecha ? 26 : 30), y0 = e.y - (flecha ? 31 : 46), y1 = ty - 28;
        await mover(n, flecha ? 150 : 260, (q) => { p.x = x0 + (tx - x0) * q; p.y = y0 + (y1 - y0) * q - (flecha ? 0 : Math.sin(q * 3.14) * 10); p.que = virote ? "ardiente" : flecha ? "flecha" : hueso ? "espiritu" : "brasa"; }); p.dur = 0;
        if (v.c) { tiembla = 5; chispas(tx, y1, ["#ffd76a", "#ffffff"], 16, 90, 120); } else if (virote) chispas(tx, y1, ["#ff8a3a", "#ffd76a"], 10, 60, 60); else if (!flecha) chispas(tx, y1, hueso ? ["#8cf0b4", "#e8ffe8"] : ["#ff9a4a", "#6b6f7c"], 14, 60, 60);
        if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 10); } else if (typeof v.a === "number") recibe(v.a);
        await espera(n, 140); e.pose = "quieto"; return;
      }
      e.pose = "carga"; await mover(n, 120, (q) => { e.dx = 5 * q; }); const l = -Math.max(8, Math.min(e.x - tx - 34, 70)); await mover(n, 100, (q) => { e.dx = 5 + (l - 5) * q; e.dy = -Math.sin(q * 3.14) * (e.spr[0] === "L" ? 14 : 3); }); e.pose = "golpe"; e.dy = 0;
      if (v.a === "esp" && o) { o.flash = 100; chispas(o.x, o.y - 20, CHISPA.Nigromante, 10); } else if (typeof v.a === "number") recibe(v.a);
      await espera(n, 90); await mover(n, 170, (q) => { e.dx = l * (1 - q); }); e.dx = 0; e.pose = "quieto";
    };
    const cola = {}; await Promise.all(evs.map((v, k) => (cola[v.de] = cola[v.de] ? cola[v.de].then(() => uno(v, 0)) : uno(v, k)))); await espera(n, 160);
    if (evs.some(duele)) deltas.forEach((d, j) => { if (d < 0) recibe(j); });
  }
  let final = null;
  const duele = (v) => !["furia", "rehace", "esquivado", "alza", "mazofalla", "seda", "espejo", "quiebra", "hunde", "saltafalla", "trazo", "fase", "abre", "olvido", "eco"].includes(v.t);
  async function secuencia(n, s, fin, info) {
    final = fin;
    conjuro = info.conjuro || ""; ganado = info.deltas || []; if (fin.trampas.length < trampas.length && !/^(habilidad|definitiva)/.test(info.accion || "")) trampas = fin.trampas.slice();
    const fx = s.fx || [], VV = s.fxV || [], deltas = info.deltas || [], dado = heroes.map(() => 0), accion = info.accion || "", o = heroes[yo];
    const salen = fin.espectros.length ? fin.espectros : info.alma ? [{ alma: info.alma }] : [], nuevos = salen.length - espectros.length;
    /* levantar un alma: baja del saco, se abre el circulo y sale el espectro */
    if (/^habilidad/.test(accion) && o && o.clase === "Nigromante" && salen.length && (nuevos > 0 || /:/.test(accion))) {
      son("almas"); o.pose = "invoca"; const [ax, ay] = lugarAlma(Math.max(0, almas - 1)); if (almas && !/ESQ/.test(accion)) almas--; if (nuevos <= 0) espectros.shift();
      const sn = actor({ ...salen[salen.length - 1], corte: 1 }); espectros.push(sn); colocar(); const p = { alma: 1, x: ax, y: ay, vx: 0, vy: 0, v: 1e5 }; parts.push(p);
      await mover(n, 300, (q) => { circulo = { x: sn.x, y: sn.y, q }; p.x = ax + (sn.x - ax) * q; p.y = ay + (sn.y - 2 - ay) * q * q - Math.sin(q * 3.14) * 14; }); p.v = 0; tinte = 1; chispas(sn.x, sn.y, CHISPA.Nigromante, 22, 80, 40);
      if (!(await mover(n, 380, (q) => { sn.corte = 1 - q; tinte = 1 - q; }))) return; tinte = 0; circulo = null; o.pose = "quieto";
    }
    /* golpes seguidos del mismo origen van juntos */
    const tandas = []; fx.forEach((f) => { const k = f.t === "accion" || f.t === "jugada" ? f.t : f.i < 0 ? "horda" : ["golpe", "crit", "compa", "reaccion"].includes(f.t) ? "h" + f.h : f.t; const u = tandas[tandas.length - 1]; if (u && u.k === k && k !== "accion") { u.g.push(f); u.b++; } else { const a = u ? u.b : 0; tandas.push({ k, g: [f], a, b: a + 1 }); } });
    /* vida que gano o perdio cada heroe dentro de una tanda; muestra() la dibuja y la descuenta de lo que falta */
    const enTanda = (b, sg) => heroes.map((_, j) => VV.reduce((t, v) => t + (v.h === j && v.n > b.a && v.n <= b.b && Math.sign(v.d) === sg ? v.d : 0), 0));
    const muestra = (j, d) => { const h = heroes[j]; if (!h || !d) return; dado[j] += d; hud("heroe", j, d); cartel(h, d > 0 ? "+" + d : -d, d > 0 ? "#9be08a" : "#ff9a8a", 58); };
    hud("empieza");
    let hizo = null; /* la accion que anuncio cada heroe, hasta que se usa */
    for (const [i, b] of tandas.entries()) {
      if (!vivo(n)) return;
      if (b.k === "accion") {
        hizo = b.g[0]; const sig = tandas[i + 1], pega = sig && sig.k === "h" + hizo.h;
        if (!pega) { await apoyo(n, hizo.h, hizo.a); hizo = null; }
        if (!vivo(n)) return; [1, -1].forEach((sg) => enTanda(b, sg).forEach((d, j) => muestra(j, d)));
        continue;
      }
      if (b.k === "jugada") { await anuncia(n, b.g[0]); if (!vivo(n)) return; continue; }
      if (b.k === "horda") { const quita = enTanda(b, -1); await ataqueHorda(n, b.g, VV.length ? quita : deltas); if (!vivo(n)) return; if (VV.length) { const dio = b.g.some(duele); quita.forEach((d, j) => { if (dio) dado[j] += d; else muestra(j, d); }); enTanda(b, 1).forEach((d, j) => muestra(j, d)); } else deltas.forEach((d, j) => { if (d < 0 && b.g.some(duele)) dado[j] = d; }); continue; }
      if (b.k === "horda") { /* ya */ }
      else if (b.k[0] === "h") { const mio = hizo && hizo.h === +b.k.slice(1); await ataqueHeroe(n, +b.k.slice(1), b.g, mio, mio ? hizo.a : "atacar"); hizo = null; }
      else if (b.k === "espectro") await ataqueEspectro(n, b.g);
      else await golpear(n, b.g, [TINTA[b.k] || "#fff4d0", "#fff4d0"]);
      if (!vivo(n)) return; [1, -1].forEach((sg) => enTanda(b, sg).forEach((d, j) => muestra(j, d)));
    }
    if (!vivo(n)) return;
    deltas.forEach((d, j) => muestra(j, d - dado[j])); /* lo que no tuvo un momento propio [un costo en vida, revivir] */
    await espera(n, 120);
  }

  /* ---------- hacia afuera ---------- */
  const dibujado = (s) => !!s.combate && ZONAS.includes(((s.piso - 1) % 5) + 1) && s.combate.enemigos.every((e) => A.tiene(e.spr));
  function puede(s, graficos) { return graficos !== "texto" && dibujado(s); }
  /* 0.23: en pelea, el dibujo crece hasta llenar el sitio que dejan los botones. ancho = pixeles de la escena que hacen falta para que
   * todos quepan sin encimarse; medida se guarda por pelea y solo puede achicarse, asi el tamano no salta de un turno a otro */
  let medida = { k: "", e: 9 };
  const anchoPelea = (f) => { const n = f.heroes.length, e = f.enemigos.length; return n > 2 || f.enemigos.some((q) => GRANDE[q.spr]) ? 190 : [132, 132, 148, 160, 186][Math.min(4, e)] + (n > 1 ? 18 : 0) + (f.heroes.some((h) => h.clase === "Nigromante") && e < 4 ? 8 : 0); };
  function tamano(nodo, ancho, clv) {
    nodo.style.flex = "9999 1 0px"; const an = nodo.clientWidth || 360, alto = nodo.clientHeight, d = Math.max(1, window.devicePixelRatio || 1), k = [clv, innerWidth, innerHeight].join();
    const menor = document.body.classList.contains("piedra") && alto < ALTO * 1.7 ? (alto < 110 ? 1 : 1.5) : 2; /* 0.50: en un celular chico, mejor un poco mas pequeno que sin cabezas */
    if (medida.k !== k) medida = { k, e: 9 }; medida.e = Math.min(medida.e, Math.max(menor, Math.floor(Math.min(an / ancho, alto / ALTO) * d + 0.01) / d));
    const h = Math.min(alto, ALTO * medida.e); nodo.style.flex = `0 0 ${h}px`; cv.style.marginTop = Math.min(0, h - ALTO * medida.e) + "px"; return medida.e; /* si no hay alto, se recorta el techo */
  }
  function preparar(nodo, md, graficos, abismo, zona = 1, jefe = false, corto = false, exacto = 0) {
    sube = corto && md === "pasillo" ? ALTO - ALTO_CORTO : 0; if (md !== "pasillo") { cosas = []; pas = null; }
    estilo = ESTILO[graficos] || "clasico"; if (!exacto) cv.style.marginTop = ""; const an = nodo.clientWidth || 360, e = exacto || (an > 620 ? 3 : 2), w = Math.ceil(an / e), h = md === "tienda" ? ALTO_TIENDA : corto ? ALTO_CORTO : ALTO, k = [w, h, md, abismo, zona, jefe].join();
    if (fondo && fondo.k === k) { esc = e; } else { W = w; esc = e; cv.width = w; cv.height = h; fondo = md === "tienda" ? fondoTienda(w, h) : FONDO[zona](w, ALTO, abismo, jefe); fondo.k = k; }
    if (modo !== md) { parts = []; nums = []; efs = []; } modo = md; cv.style.width = w * e + "px"; cv.style.height = h * e + "px"; nodo.prepend(cv); arrancar();
  }
  /* despues de cada redibujo: cuelga el lienzo y, si nadie pide animar, deja todo como esta la partida */
  function montar(nodo, s, M, op) {
    sitio = s.combate.puerta ? "" : s.rasgo || ""; const f = foto(s, M), k = [s.piso, s.horda, s.combate.extra, f.heroes.length].join(), antesW = W;
    preparar(nodo, "combate", op.graficos, s.piso > 5, s.combate.puerta ? 6 : ((s.piso - 1) % 5) + 1, s.combate.enemigos.some((e) => GRANDE[e.spr]) && (s.combate.enemigos[0].spr === "D" ? M.dragonDe(s).fig : true), false, nodo.closest(".peleando") ? tamano(nodo, anchoPelea(f), k) : 0); if (antesW !== W) colocar(); yo = s.activo || 0; objetivo = op.objetivo; elegir = op.elegir;
    if (k !== clave) { lento = 1; camara(1, 0, 0, 0); clave = k; ficha++; abismo = s.piso > 5; heroes = []; enemigos = []; espectros = []; parts = []; nums = []; asentar(f); entrar(); return; }
    pend = f; const n = ficha; queueMicrotask(() => { if (pend === f && n === ficha && !animando) { asentar(f); pend = null; } });
  }
  async function muerde(n, e) {
    son("mimico"); e.fig = "COFRE"; for (let k = 0; k < 6; k++) { e.dx = k % 2 ? 1 : -1; if (!(await espera(n, k < 3 ? 90 : 55))) return; } e.dx = 0; e.pose = "entreabre"; if (!(await espera(n, 260))) return;
    e.fig = "M"; e.pose = "golpe"; tiembla = 9; chispas(e.x - 6, e.y - 26, ["#775540", "#dfe2da", "#ffd76a"], 26, 110, 200); ef("onda", e.x - 4, e.y - 24, 420, { c: ["#ff5a4a", "#ffd76a"], r: 34, p: 0.9 }); await mover(n, 260, (q) => { e.dx = -16 * Math.sin(q * 3.14); e.dy = -10 * Math.sin(q * 3.14); }); e.dx = e.dy = 0; e.pose = "quieto";
  }
  /* ---------- el pasillo entre hordas: Nell, altar, fuente, cofre, runa y descanso ---------- */
  const RUNAS_P = { DOBLE: ["#ff6a3a", "#ffd0a0", "#8a2414", "255,110,60"], REGEN: ["#6fdc6a", "#e0ffd0", "#1f6a34", "110,230,110"], INVIS: ["#b07bf0", "#f0e0ff", "#4a1f7a", "170,120,255"], ORO: ["#ffc83a", "#fff3c0", "#8a5a14", "255,200,80"] };
  const luzDe = () => (!pas ? null : pas.tipo === "nell" ? [cosas[0].x - 16, 66, "255,190,90", 1] : pas.tipo === "altar" ? [cosas[0].x, 62, "255,60,60", 0.8 + Math.sin(t / 300) * 0.25] : pas.tipo === "fuente" ? [cosas[0].x, 70, { FTB: "255,215,110", FTC: "95,224,232", FTP: "150,170,60" }[cosas[0].fig] || "90,170,230", 0.8] : pas.tipo === "runa" ? [pas.rx, 74, RUNAS_P[pas.cod][3], pas.gastada ? 0.25 : 1] : pas.tipo === "descanso" ? [pas.fx, 84, "255,150,60", 0.9 + Math.sin(t / 130) * 0.12] : pas.abierto ? [cosas[0].x, 74, pas.luz, 1] : [cosas[0] ? cosas[0].x : W / 2, 74, "200,190,160", 0.35]);
  /* oscurece el fondo y deja un circulo de luz donde pasa algo */
  function penumbra() {
    cx.fillStyle = "rgba(8,8,16,.42)"; cx.fillRect(-6, -6, W + 12, ALTO + 12); const l = luzDe(); if (!l) return;
    cx.globalCompositeOperation = "lighter"; for (const [r, a] of [[62, 0.05], [48, 0.06], [34, 0.07], [20, 0.08]]) { cx.fillStyle = `rgba(${l[2]},${a * l[3]})`; for (let j = -r; j < r; j += 4) { const w = Math.round(Math.sqrt(r * r - j * j) / 2) * 2; cx.fillRect(Math.round(l[0]) - w, Math.round(l[1]) + j, w * 2, 4); } } cx.globalCompositeOperation = "source-over";
  }
  const GLIFO = { DOBLE: ["1...1", "11.11", ".111.", ".111.", "11.11", "1...1", "1...1"], REGEN: ["..1..", "..1..", "11111", "11111", "..1..", "..1..", "....."], INVIS: [".....", ".111.", "1...1", "1.1.1", "1...1", ".111.", "....."], ORO: [".111.", "1.1.1", "111..", ".111.", "..111", "1.1.1", ".111."] };
  /* runa enana: circulo tallado en el suelo y una tablilla que flota encima */
  function runaSuelo(o) {
    const c = RUNAS_P[pas.cod], g = pas.gastada, q = quieto ? 0.5 : 0.5 + Math.sin(t / 380) * 0.5; for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.283; px(o.x + Math.cos(a) * 25, o.y + 3 + Math.sin(a) * 7, g ? "#3a3844" : i % 4 ? c[2] : c[0], 2); if (i % 2) px(o.x + Math.cos(a) * 17, o.y + 3 + Math.sin(a) * 4.6, g ? "#34323e" : c[2], 2); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + (quieto || g ? 0 : t / 1400); px(o.x + Math.cos(a) * 21, o.y + 2 + Math.sin(a) * 5.8, g ? "#4a4854" : c[1], 2, 2); } if (g) { if (pas.aura && pas.cod !== "ORO" && !quieto && Math.random() < 0.2) parts.push({ x: o.x + azar(-16, 16), y: o.y - azar(0, 46), vx: 0, vy: azar(-26, -10), v: 700, c: c[Math.random() < 0.6 ? 0 : 1], n: 1 + (Math.random() < 0.3) }); return; }
    const y = Math.round(o.y - 78 - q * 4), x = Math.round(o.x); [[-7, 18], [-9, 14], [-9, 10]].forEach(([a], i) => px(x + a + i, y - 11 + i, "#14121c", 15 + (2 - i) * -1 + 3, 22 - i * 2)); px(x - 6, y - 10, "#3d4250", 13, 20); px(x - 7, y - 7, "#3d4250", 15, 14); px(x - 6, y - 10, "#666d7d", 13, 1); px(x - 7, y - 7, "#575e6e", 1, 14); GLIFO[pas.cod].forEach((f, j) => [...f].forEach((k, i) => { if (k === "1") { px(x - 5 + i * 2, y - 7 + j * 2, c[0], 2, 2); if (q > 0.6) px(x - 5 + i * 2, y - 7 + j * 2, c[1]); } }));
    if (!quieto && Math.random() < 0.25) parts.push({ x: o.x + azar(-22, 22), y: o.y + azar(-2, 6), vx: 0, vy: azar(-34, -14), v: azar(500, 1000), c: c[Math.random() < 0.5 ? 0 : 1], n: 1 });
  }
  function fogata(o) {
    const x = Math.round(o.x), y = o.y, f = quieto ? 0 : Math.floor(t / 100) % 3; for (const a of [-12, -7, -1, 5, 10]) { px(x + a - 1, y - 1, "#14121c", 6, 5); px(x + a, y, a % 2 ? "#5d5a62" : "#4a4751", 4, 3); px(x + a, y, "#77737c", 3); }
    px(x - 9, y - 4, "#14121c", 19, 4); px(x - 8, y - 4, "#543a30", 17, 2); px(x - 5, y - 6, "#775540", 11, 2); px(x - 8, y - 4, "#9a7453", 2, 2);
    for (const [a, b, w, h, c] of [[-7, -13, 14, 9, "#c8361f"], [-5, -19 - f, 5, 8, "#c8361f"], [1, -22 + f * 2, 5, 11, "#c8361f"], [-5, -12, 11, 8, "#f0702a"], [-1, -19 + f, 4, 9, "#f0702a"], [-3, -10, 7, 6, "#ffd76a"], [-1, -14 + f, 3, 6, "#ffd76a"], [-1, -8, 3, 4, "#fff3c0"]]) px(x + a, y + b, c, w, h);
    if (!quieto && Math.random() < 0.14) parts.push({ x: x + azar(-5, 5), y: y - 16, vx: azar(-8, 8), vy: azar(-40, -18), v: 900, c: Math.random() < 0.6 ? "#ff9a4a" : "#6b6570" });
  }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join();
  const vidaDe = (s) => ({ vida: s.vida, en: s.energia, poc: s.pociones, eli: s.elixires, ant: s.antidotos });
  /* un objeto vuela en arco de un punto a otro */
  async function lanza(n, que, [x0, y0], [x1, y1], ms, h = 22, c) { son(SON_VUELA[que]); const p = { k: "vuela", x: x0, y: y0, t: 0, dur: 1e9, que, c }; efs.push(p); await mover(n, ms, (q) => { p.x = x0 + (x1 - x0) * q; p.y = y0 + (y1 - y0) * q - Math.sin(q * 3.14) * h; }); p.dur = 0; return true; }
  const sube_ = (h, cols, k = 18) => { for (let i = 0; i < k; i++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 40), vx: azar(-4, 4), vy: azar(-52, -18), v: azar(400, 1000), c: cols[i % cols.length], n: 1 + (i % 2) }); };
  const camina = (n, o, desde, ms) => { son("pasos"); o.dx = desde; return mover(n, ms, (q) => { o.dx = desde * (1 - q); o.dy = -Math.abs(Math.sin(q * ms / 90)) * 2; }).then(() => { o.dx = o.dy = 0; }); };
  /* 0.55: cuantas veces se agranda para que el heroe y lo que encuentra llenen el ancho, sin comerse los botones */
  const deCerca = (nodo, n) => { const d = Math.max(1, window.devicePixelRatio || 1), alto = innerWidth > innerHeight ? innerHeight * 0.8 : innerHeight * 0.45; return Math.max(1.5, Math.floor(Math.min((nodo.clientWidth || 360) / (n > 2 ? 178 : n > 1 ? 152 : 130), alto / ALTO) * d + 0.01) / d); };
  /* op.tipo: altar, fuente, nell, cofre, runa, descanso o abierto [cofre ya abierto] */
  function pasillo(nodo, s, M, op) {
    sitio = s.rasgo || ""; const gr = !!nodo.closest(".z-esc.gr"), corto = !gr && (op.tipo === "descanso" || op.tipo === "abierto"), ev = s.evento || {}; cv.style.marginTop = ""; preparar(nodo, "pasillo", op.graficos, s.piso > 5, ((s.piso - 1) % 5) + 1, false, corto, gr ? deCerca(nodo, op.tipo === "descanso" ? M.nGrupo(s) : 1) : 0); clave = ""; animando = false; ultimo = null; estado = {}; enemigos = []; espectros = []; trampas = []; runa = null; almas = 0; objetivo = -1; elegir = null; yo = 0;
    const k = [op.tipo, s.piso, s.horda, s.activo || 0, op.tipo === "abierto" ? op.origen : ""].join(), cx0 = gr ? Math.round(W / 2 + 31) : Math.round(W * 0.68), va = vidaDe(s);
    if (pas && pas.k === k) {
      /* te pusiste lo que salio del cofre: se ve al momento */
      if (heroes.length === 1) { const l = `${s.clase}|${M.aspecto(s)}`, h = heroes[0]; if (h.look !== l) { h.look = l; h.flash = 160; if (!quieto) { ef("onda", h.x, h.y - 28, 480, { c: ["#ffe48a", "#ffffff"], r: 34, p: 1 }); sube_(h, ["#ffe48a", "#ffffff", "#9fd4ff"], 26); } } }
      const antes = pas.va, hecho = pas.hecho, st = pas.stock; pas.va = va; pas.hecho = !!ev.hecho; pas.stock = ev.stock; cambio(op.tipo, ev, antes, va, hecho, st); return; }
    ficha++; const n = ficha; parts = []; nums = []; efs = []; tinte = 0; pas = { k, tipo: op.tipo, va, hecho: !!ev.hecho, stock: ev.stock, fx: cx0, rx: Math.round(W * 0.5), cod: ev.runa || "ORO", luz: op.luz || "255,215,106" };
    heroes = (op.tipo === "descanso" ? M.grupo(s) : [{ clase: s.clase, caido: s.caido, traje: M.aspecto(s) }]).map((h) => actor({ clase: h.clase, look: `${h.clase}|${h.traje}`, caido: h.caido })); colocar(); heroes.forEach((h) => { h.y = Math.min(h.y, SUELO + 6); }); if (heroes.length === 1) heroes[0].x = gr ? Math.round(W / 2 - (op.tipo === "runa" ? 0 : op.tipo === "nell" ? 42 : 36)) : Math.round(W * (op.tipo === "runa" ? 0.5 : op.tipo === "nell" ? 0.26 : 0.3));
    const cosa = (fig, x, extra) => actor({ fig, x, y: SUELO + 4, sombra: 0, ...extra });
    cosas = { altar: () => [cosa("ALTAR", cx0)], fuente: () => [cosa(ev.hecho ? agua(ev) : "FTE", cx0)], nell: () => [cosa("NELL" + Math.min(3, ev.stock), cx0 + 2, { sombra: 22 })], cofre: () => [cosa("COFRE", cx0, { sombra: 18, inquieto: true })], abierto: () => [cosa("COFRE", cx0, { sombra: 18 })], runa: () => [{ x: pas.rx, y: SUELO - 12, dibuja: () => runaSuelo({ x: pas.rx, y: SUELO + 4 }) }], descanso: () => [{ x: cx0, y: SUELO + 6, dibuja: () => fogata({ x: cx0, y: SUELO + 6 }) }] }[op.tipo]();
    if (quieto) { if (op.tipo === "abierto") { cosas[0].pose = "abierto"; pas.abierto = true; } if (op.tipo === "runa") pas.gastada = true; return; }
    llegada(n, op, ev);
  }
  const agua = (ev) => (ev.malo ? "FTP" : /arcana/i.test(ev.resultado || "") ? "FTC" : "FTB");
  async function llegada(n, op, ev) {
    const h = heroes[0], c = cosas[0]; if (op.tipo === "abierto") {
      if (!(await espera(n, 200))) return; for (let k = 0; k < 4; k++) { c.dx = k % 2 ? 1 : -1; await espera(n, 60); } c.dx = 0; c.pose = "entreabre"; if (!(await espera(n, 200)) || !pas) return; c.pose = "abierto"; pas.abierto = true; tiembla = 4; const col = `rgb(${pas.luz})`;
      ef("onda", c.x - 6, c.y - 24, 520, { c: [col, "#ffffff"], r: 40, p: 0.7 }); chispas(c.x - 6, c.y - 26, [col, "#ffd76a", "#ffffff"], 34, 100, 120); for (let i = 0; i < 6; i++) sube_({ x: c.x - 6, y: c.y - 18 }, [col, "#ffffff"], 5), await espera(n, 110); return;
    }
    await Promise.all(heroes.map((x, i) => camina(n, x, -70 - i * 6, 620 + i * 60)));
    if (op.tipo === "nell") { c.pose = "saluda"; for (let i = 0; i < 3; i++) { if (!(await espera(n, 330))) return; } c.pose = "habla"; await espera(n, 700); c.pose = ev.stock > 0 ? "quieto" : "triste"; }
    if (op.tipo === "runa") {
      const q = RUNAS_P[pas.cod]; if (!(await espera(n, 520))) return; h.pose = "invoca"; tiembla = 5; for (const tr of [0, 130, 260]) ef("onda", h.x, h.y - 4, 620, { c: [q[0], q[1]], r: 40, p: 0.28, tras: tr }); sube_(h, q.slice(0, 2), 40); destello(n, q[3], 0.9, 600); if (!(await espera(n, 420))) return; pas.gastada = true;
      if (pas.cod === "ORO") for (let i = 0; i < 8; i++) lanza(n, "moneda", [h.x + azar(-26, 26), h.y - azar(48, 70)], [h.x, h.y - 22], 320 + i * 60, 14);
      await espera(n, 520); h.pose = "quieto"; pas.aura = q; if (pas.cod === "INVIS") h.velo = 0.42;
    }
  }
  /* algo cambio desde el ultimo dibujo: aceptaste el evento, compraste o bebiste */
  async function cambio(tipo, ev, a, b, hecho, st) {
    if (quieto) { if (tipo === "fuente" && ev.hecho) cosas[0].fig = agua(ev); if (tipo === "nell") cosas[0].fig = "NELL" + Math.min(3, ev.stock); return; }
    const h = heroes[0], c = cosas[0], dv = b.vida - a.vida;
    if (tipo === "altar" && ev.hecho && !hecho) {
      ficha++; const n = ficha; h.dx = h.dy = 0; if (ev.malo) { h.pose = "herido"; await camina(n, h, 6, 260); h.pose = "quieto"; return; }
      son("chupa"); son("oscuro", { tras: 900 }); c.pose = "bebe"; h.pose = "herido"; h.flash = 90; cartel(h, -dv, "#ff9a8a", 58); tiembla = 4; for (let i = 0; i < 9; i++) lanza(n, "sangre", [h.x + azar(-6, 8), h.y - azar(20, 40)], [c.x + azar(-12, 12), c.y - 34], 300 + i * 70, 26); if (!(await espera(n, 900))) return;
      tiembla = 8; ef("onda", c.x, c.y - 44, 520, { c: ["#ff4a4a", "#ffd0c0"], r: 40, p: 0.8 }); destello(n, "255,40,40", 0.8, 600); await espera(n, 260);
      const q = /Ataque/.test(ev.resultado) ? ["#ff8a3a", "#ffe0a0"] : /Defensa/.test(ev.resultado) ? ["#7fb8ff", "#ffffff"] : ["#7fe07a", "#e8ffd8"], m = (ev.resultado.match(/Recibes (\+\d+)/) || [])[1]; h.pose = "invoca"; ef("pilar", h.x, h.y, 620, { c: rgb(q[0]) }); sube_(h, q, 30); if (m) cartel(h, m, q[0], 60, 0, 3); await espera(n, 700); h.pose = "quieto"; c.pose = "quieto"; return;
    }
    if (tipo === "fuente" && ev.hecho && !hecho) {
      ficha++; const n = ficha; h.dy = 0; const l = c.x - h.x - 40; await mover(n, 340, (q) => { h.dx = l * q; h.dy = -Math.abs(Math.sin(q * 6.3)) * 2; }); h.pose = "invoca"; for (let i = 0; i < 4; i++) await lanza(n, "gota", [c.x - 6, c.y - 18], [h.x + l + 4, h.y - 36], 120, 6); c.fig = agua(ev); son(ev.malo ? "veneno" : "pocion"); tiembla = ev.malo ? 6 : 2;
      const q = ev.malo ? ["#9ab040", "#4a5a1a", "#d8e070"] : c.fig === "FTC" ? ["#5fe0e8", "#ffffff", "#2a8fb8"] : ["#ffd76a", "#ffffff", "#9be08a"]; if (ev.malo) { h.pose = "herido"; h.flash = 120; } else { ef("pilar", h.x + l, h.y, 620, { c: rgb(q[0]) }); ef("onda", h.x + l, h.y - 26, 520, { c: q, r: 30, p: 1 }); }
      sube_({ x: h.x + l, y: h.y }, q, 34); if (dv) cartel(h, dv > 0 ? "+" + dv : -dv, dv > 0 ? "#9be08a" : "#ff9a8a", 58, 0, 3); if (!(await espera(n, 760))) return; h.pose = "quieto"; await mover(n, 320, (q) => { h.dx = l * (1 - q); }); h.dx = 0; return;
    }
    if (tipo === "nell" && ev.stock < st) {
      ficha++; const n = ficha; h.dx = h.dy = c.dx = 0; efs = efs.filter((e) => e.k !== "vuela"); const q = b.poc > a.poc ? ["P", "#d8404a"] : b.eli > a.eli ? ["E", "#58b8e8"] : ["A", "#6fbf5a"]; h.pose = "invoca"; for (let i = 0; i < 3; i++) lanza(n, "moneda", [h.x + 8, h.y - 28], [c.x - 22, c.y - 26], 260 + i * 80, 18); if (!(await espera(n, 440))) return;
      c.fig = "NELL" + Math.min(3, ev.stock); c.pose = "da" + q[0]; h.pose = "quieto"; if (!(await espera(n, 260))) return; c.pose = "habla"; await lanza(n, "frasco", [c.x - 28, c.y - 32], [h.x + 6, h.y - 28], 380, 30, [q[1], "#ffffff"]); chispas(h.x + 6, h.y - 28, [q[1], "#ffffff"], 12, 50, 60); if (!(await espera(n, 700))) return; c.pose = ev.stock > 0 ? "quieto" : "triste"; return;
    }
    if (tipo === "descanso" && ev.que === "afilar" && !hecho) { son("yunque"); const g = heroes[Math.min(heroes.length - 1, pas.yo || 0)]; for (let i = 0; i < 3; i++) { chispas(g.x + 8, g.y - 24, ["#ffd76a", "#ffffff", "#ff8a3a"], 12, 90, 80); if (!(await espera(ficha, 200))) return; } cartel(g, "+1", "#ffd76a", 58, 0, 3); return; }
    if (tipo === "descanso" && dv > 0) { son("pocion"); const g = heroes[Math.min(heroes.length - 1, pas.yo || 0)]; sube_(g, ["#d8404a", "#9be08a", "#ffffff"], 22); cartel(g, "+" + dv, "#9be08a", 58, 0, 3); }
  }
  /* tocar a Nell: te devuelve el saludo */
  async function saludo() { if (!pas || pas.tipo !== "nell" || quieto) return; const n = ficha, c = cosas[0]; if (c.pose !== "quieto" && c.pose !== "triste") return; const p = c.pose; c.pose = "saluda"; await espera(n, 900); c.pose = p; }
  async function despierta(n, e) {
    e.pose = "duerme"; for (let k = 0; k < 2; k++) { const [a, b] = bocaDe(e); for (let i = 0; i < 6; i++) parts.push({ x: a - 6, y: b - 8, vx: azar(-22, -6), vy: azar(-14, -4), v: azar(500, 1000), c: "#8a8088", n: 2 }); if (!(await espera(n, 420))) return; }
    e.pose = "ruge"; const [a, b] = bocaDe(e); habla(quienD(e), abismo ? "abismo" : "entra"); grito({ x: a - 8, y: b + 40 }, GRANDE.D.grito); tiembla = 12; chispas(a, b, fuegoDe(e), 26, 100, 60); destello(n, fuegoDe(e)[3], 0.7, 700); if (!(await espera(n, 760))) return; e.pose = reposo(e);
  }
  /* no entra: se levanta de la grieta, y abre los ojos uno por uno */
  async function surge(n, e) {
    e.corte = 1; if (!(await espera(n, 350))) return; son("oscuro"); await mover(n, 1300, (q) => { e.corte = 1 - q; tiembla = 2; if (Math.random() < 0.7) parts.push({ x: e.x + azar(-60, 44), y: SUELO + 8, vx: azar(-8, 8), vy: azar(-70, -20), v: 900, c: Math.random() < 0.5 ? "#5a36a8" : "#2a1c44", n: 3 }); }); e.corte = 0;
    e.pose = "abre"; habla("Q", "entra"); const [a, b] = ojoDe(e); grito({ x: a, y: b + 40 }, GRANDE.Q.grito); tiembla = 8; if (!(await espera(n, 800))) return; e.pose = reposo(e);
  }
  function entrar() { if (quieto) return; const n = ficha; enemigos.forEach((e, i) => { if (e.spr === "Q") { surge(n, e); return; } if (e.spr === "D") { despierta(n, e); return; } if (e.spr === "M") { muerde(n, e); return; } if (GRANDE[e.spr]) { e.dx = 110; mover(n, 1100, (q) => { e.dx = 110 * (1 - q); e.dy = -Math.abs(Math.sin(q * 9.42)) * 4; if (Math.abs(Math.sin(q * 9.42)) < 0.12) tiembla = 4; }).then(() => { e.dx = e.dy = 0; e.pose = "invoca"; habla(e.spr, abismo ? "abismo" : "entra"); grito({ x: e.x - (e.spr === "W" ? 54 : 20), y: e.y - (e.spr === "W" ? 6 : e.spr === "Q" ? 50 : 38) }, GRANDE[e.spr].grito); tiembla = 6; return espera(n, 520); }).then(() => { e.pose = "quieto"; }); return; } e.dx = 80; mover(n, 380 + i * 110, (q) => { e.dx = 80 * (1 - q) * (1 - q); }); }); }
  let animando = false, ultimo = null, abismo = false;
  /* info = { accion, deltas: vida ganada o perdida por heroe }. Devuelve una promesa que acaba con la animacion */
  function animar(s, M, info) {
    const f = foto(s, M); if (!f.enemigos) f.enemigos = enemigos.map((e) => ({ ...e, hp: 0 }));
    if (animando && ultimo) asentar(ultimo); /* tocaste antes de que terminara: se salta al resultado */
    hud = (info && info.hud) || (() => {});
    lento = 1; camara(1, 0, 0, 120);
    ultimo = f; ficha++; const n = ficha; pend = null; circulo = rayo = bomba = null; tinte = 0; parts = parts.filter((p) => !p.alma && !(p.v > 5e4)); efs = efs.filter((e) => e.k === "nota");
    if (!cv.isConnected || quieto) { asentar(f); if (quieto && info) (info.deltas || []).forEach((d, j) => { if (d && heroes[j]) cartel(heroes[j], d > 0 ? "+" + d : -d, d > 0 ? "#9be08a" : "#ff9a8a", 58); }); return Promise.resolve(); }
    /* si la anterior quedo a medias, se arranca desde donde iba */
    heroes.forEach((h) => { h.dx = 0; h.pose = "quieto"; }); enemigos.forEach((e) => { e.dx = e.dy = 0; e.pose = reposo(e); if (e.hp <= 0) e.ver = false; }); espectros.forEach((e) => { e.dx = 0; e.corte = 0; });
    animando = true;
    return secuencia(n, s, f, info || {}).then(() => { if (vivo(n)) { animando = false; const vieja = enemigos.map((e) => e.ver); asentar(f); enemigos.forEach((e, i) => { if (e.ver && !vieja[i]) chispas(e.x, e.y - 10, ["#b4ea7e", "#e8ffd8"], 12, 60); }); } });
  }
  function tienda(nodo, graficos) { preparar(nodo, "tienda", graficos, false); clave = ""; }
  /* retratos: el heroe respirando junto a su nombre */
  let latido = 0;
  function retratos(raiz, graficos) {
    const est = ESTILO[graficos] || "clasico", huecos = [...raiz.querySelectorAll("[data-retrato]")]; clearInterval(latido); if (!huecos.length) return;
    const lista = huecos.map((h, i) => { const c = document.createElement("canvas"), am = h.classList.contains("amplio"); c.width = am ? 92 : 70; c.height = am ? 90 : 76; h.replaceChildren(c); return [c, h.dataset.retrato, i, am ? 36 : 28]; });
    const pintar = (k) => lista.forEach(([c, q, i, ox]) => { const x = c.getContext("2d"), v = A.sprite(q, "quieto", k + i, est), pie = c.height - 3; if (["W", "RC", "GR", "RO", "CO", "TE", "D", "DA", "DH", "DO"].includes(q)) { if (c.width !== v.width) { c.width = v.width; c.height = v.height; } x.clearRect(0, 0, c.width, c.height); x.drawImage(v, 0, 0); return; } if (q === "Q") { if (c.width !== 184) { c.width = 184; c.height = 146; } const m = A.sprite("Q", k % 24 > 19 ? "abre" : "quieto", k >> 1, est); x.clearRect(0, 0, 184, 146); x.drawImage(m, 0, -2); return; } x.clearRect(0, 0, c.width, c.height); x.fillStyle = "rgba(8,8,14,.4)"; [[-13, -1, 30], [-16, 0, 36], [-13, 1, 30]].forEach(([a, b, w]) => x.fillRect(ox + a, pie + b, w, 1)); x.drawImage(v, ox - v.ex, pie - v.ey); });
    let k = 0; pintar(0); if (!quieto) latido = setInterval(() => { if (!lista[0][0].isConnected) clearInterval(latido); else pintar(++k); }, 260);
  }
  /* 0.50: un solo retrato quieto, para la medalla ganada */
  function retrato(h, graficos) { if (!h) return; const v = A.sprite(h.dataset.retrato, "quieto", 0, ESTILO[graficos] || "clasico"), c = document.createElement("canvas"); c.width = v.width; c.height = v.height; c.getContext("2d").drawImage(v, 0, 0); h.replaceChildren(c); }
  function olvidar() { lento = 1; camara(1, 0, 0, 0); clave = ""; ficha++; animando = false; }
  cv.addEventListener("click", (ev) => {
    if (modo === "pasillo") { saludo(); return; }
    if (modo !== "combate" || !elegir) return; const r = cv.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * W; let m = -1, d = 40;
    enemigos.forEach((e, i) => { const q = Math.max(0, Math.abs(e.x - x) - (GRANDE[e.spr] ? GRANDE[e.spr].toque : 0)); if (e.ver && q < d) { d = q; m = i; } }); if (m >= 0) elegir(m);
  });
  /* 0.51: los fondos, para js/cuadros.js */
  const fondoSolo = (z, w, h, abismo, jefe) => FONDO[z](w, h, abismo, jefe);
  return { fondo: fondoSolo, retratos, retrato, puede, montar, animar, tienda, pasillo, olvidar, activa: () => cv.isConnected && modo === "combate" };
})();
