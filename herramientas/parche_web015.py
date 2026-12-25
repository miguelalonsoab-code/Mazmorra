"""0.15: los otros 9 heroes en pixel art y un efecto para cada habilidad. Se aplica una vez sobre la 0.14
[los dibujos estan en js/arte_heroes.js y js/arte.js]."""
import re
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:100]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [("    if (!fxSigue) s.fx = [];\n", "    if (!fxSigue) s.fx = [];\n    s.fx.push({ i: -1, t: \"accion\", h: activoDe(s), a: accion }); // que hizo cada heroe, para la escena\n")])

parche("js/escena.js", [
 ('  const CHISPA = { Nigromante: ["#8fa2ff", "#f2f4ff"], Mago: ["#ff9a4a", "#ffe08a"], Paladin: ["#ffe9a8", "#ffffff"], Alquimista: ["#a9d68f", "#e6a8f2"], Runista: ["#6fd0d8", "#e8fbff"], Cantor: ["#e0a0ea", "#fff0ff"], Berserker: ["#ff6a4a", "#ffd0a0"] };',
  '''  const CHISPA = { Nigromante: ["#8fa2ff", "#f2f4ff"], Mago: ["#ff9a4a", "#ffe08a"], Paladin: ["#ffe9a8", "#ffffff"], Alquimista: ["#a9d68f", "#e8ffd8"], Runista: ["#6fd0d8", "#e8fbff"], Cantor: ["#e0a0ea", "#fff0ff"], Berserker: ["#ff6a4a", "#ffd0a0"], Cazadora: ["#e8c07a", "#fff3dc"], Picaro: ["#dfe2da", "#9fe07a"], Guerrero: ["#fff4d0", "#ffd76a"] };
  const ELEMENTO = { F: ["#ff8a3a", "#ffd76a"], H: ["#9fdcff", "#f2fbff"], T: ["#ffe45a", "#ffffff"], VEN: ["#8fe06a", "#d8ffc0"], FUE: ["#ff8a3a", "#ffd76a"], ESC: ["#9fdcff", "#f2fbff"] };'''),
 ("circulo = null, rayo = null, bomba = null, tiembla = 0, tinte = 0,", "efs = [], circulo = null, rayo = null, bomba = null, tiembla = 0, tinte = 0, colorTinte = \"143,162,255\", trampas = [], runa = null,"),
 # estado que se ve en el suelo
 ("      almas: s.clase === \"Nigromante\" ? s.almas.length : 0\n", "      almas: s.clase === \"Nigromante\" ? s.almas.length : 0,\n      trampas: c && s.clase === \"Cazadora\" ? (c.trampas || []).slice() : [],\n      runa: g.map((h) => (h.circulo && h.circulo.t > 0 ? h.circulo.k : null)).find(Boolean) || null,\n      canta: g.map((h) => !!h.cancion && !h.caido)\n"),
 ("estado = f.estado; almas = f.almas;", "estado = f.estado; almas = f.almas; trampas = f.trampas || []; runa = f.runa; heroes.forEach((h, i) => { h.canta = f.canta && f.canta[i]; });"),
 ("tinte = 0; colocar();\n", "tinte = 0; colorTinte = \"143,162,255\"; colocar();\n"),
 ("cx.fillStyle = `rgba(143,162,255,${", "cx.fillStyle = `rgba(${colorTinte},${"),
 ("      const todos = [...heroes", "      suelo();\n      const todos = [...heroes"),
 ("      if (rayo && orbe", "      heroes.forEach((h) => { if (h.canta && !quieto && Math.random() < 0.035) efs.push({ k: \"nota\", x: h.x + azar(-14, 16), y: h.y - 62, t: 0, dur: 1100, c: Math.random() < 0.5 ? \"#f0b8ff\" : \"#ffd76a\", f: Math.random() < 0.5 }); });\n      efs = efs.filter((e) => { e.t += dt; const q = e.t / e.dur; if (q >= 1) return false; if (q >= 0) EFECTO[e.k](e, q); return true; });\n      if (rayo && orbe"),
 ("    const cols = CHISPA[o.clase] || [\"#fff4d0\", \"#ffd76a\", \"#e2a43b\"], e = enemigos[b[0].i], varios = new Set(b.map((g) => g.i)).size > 1;\n    const nig = o.clase === \"Nigromante\" && primero && h === yo;\n",
  "    const cols = CHISPA[o.clase] || [\"#fff4d0\", \"#ffd76a\", \"#e2a43b\"], e = enemigos[b[0].i], varios = new Set(b.map((g) => g.i)).size > 1;\n    const nig = o.clase === \"Nigromante\" && primero && h === yo, propio = primero && ATAQUE[o.clase] && ATAQUE[o.clase][accion.split(\":\")[0]];\n    if (propio && e) { await propio(n, o, b, accion.split(\":\")[1] || \"\", cols); if (vivo(n)) { o.dx = o.dy = 0; o.pose = \"quieto\"; } return; }\n"),
 ('  const DE_CERCA = ["Guerrero", "Picaro", "Paladin", "Berserker", "Nigromante"];\n', '  const DE_CERCA = ["Guerrero", "Picaro", "Paladin", "Berserker", "Nigromante", "Runista"];\n'),
 ("circulo = rayo = bomba = null; tinte = 0; parts = parts.filter((p) => !p.alma);", "circulo = rayo = bomba = null; tinte = 0; parts = parts.filter((p) => !p.alma && !(p.v > 5e4)); efs = efs.filter((e) => e.k === \"nota\");"),
 ("if (modo !== md) { parts = []; nums = []; }", "if (modo !== md) { parts = []; nums = []; efs = []; }"),
 ("tanda_vieja", "") if False else ("    let primero = true;\n", "    let hizo = null; /* la accion que anuncio cada heroe, hasta que se usa */\n"),
 ("    const tandas = []; fx.forEach((f) => { const k = f.i < 0 ? \"horda\"", "    const tandas = []; fx.forEach((f) => { const k = f.t === \"accion\" ? \"accion\" : f.i < 0 ? \"horda\""),
 ('["golpe", "crit", "compa", "reaccion", "luz"].includes(f.t) ? "h" + f.h', '["golpe", "crit", "compa", "reaccion"].includes(f.t) ? "h" + f.h'),
 ("if (u && u.k === k) u.g.push(f);", "if (u && u.k === k && k !== \"accion\") u.g.push(f);"),
 ("    for (const b of tandas) {\n      if (!vivo(n)) return;\n", "    for (const [i, b] of tandas.entries()) {\n      if (!vivo(n)) return;\n      if (b.k === \"accion\") {\n        hizo = b.g[0]; const sig = tandas[i + 1], pega = sig && sig.k === \"h\" + hizo.h, trampa = sig && sig.k === \"trampa\" && hizo.a === \"definitiva\";\n        if (!pega) { await apoyo(n, hizo.h, hizo.a, trampa); hizo = null; }\n        continue;\n      }\n"),
 ("{ await ataqueHeroe(n, +b.k.slice(1), b.g, primero, primero ? accion : \"atacar\"); primero = false; }", "{ const mio = hizo && hizo.h === +b.k.slice(1); await ataqueHeroe(n, +b.k.slice(1), b.g, mio, mio ? hizo.a : \"atacar\"); hizo = null; }"),
])
s = open("js/escena.js", encoding="utf-8").read()
# la rama vieja de "accion sin golpe" pasa a apoyo()
i = s.index("    } else if (!fx.some((f) => f.i >= 0 && f.h === yo)"); j = s.index("    /* golpes seguidos del mismo origen")
s = s[:i] + "    }\n" + s[j:]
s = s.replace("  async function ataqueEspectro(n, b) {", '''  /* accion que no golpea: curas, posturas, trampas, brebajes, esquivar */
  async function apoyo(n, h, a, trampa) {
    const o = heroes[h]; if (!o || a === "pasar") return; const [acc, op] = a.split(":");
    if (o.clase === "Nigromante" && acc === "habilidad" && h === yo) return; /* ya salio el espectro */
    if (acc === "esquivar") { mover(n, 380, (q) => { o.dx = -13 * Math.sin(q * 3.14); o.dy = -5 * Math.sin(q * 3.14); }); return; }
    const f = !/^(pocion|campo|elixir|antidoto|objeto|activo)/.test(acc) && APOYO[o.clase] && APOYO[o.clase][acc];
    o.pose = "invoca";
    if (f) await f(n, o, op || "", trampa); else { for (let k = 0; k < 14; k++) parts.push({ x: o.x + azar(-13, 13), y: o.y - azar(0, 30), vx: 0, vy: azar(-44, -16), v: azar(400, 800), c: k % 3 ? "#9be08a" : "#e8ffd8", n: 2 }); await espera(n, 300); }
    if (vivo(n)) { o.dx = o.dy = 0; o.pose = "quieto"; }
  }
  async function ataqueEspectro(n, b) {''', 1)
# biblioteca de efectos
s = s.replace("  /* ---------- la secuencia de un turno ---------- */\n", r'''  /* ---------- efectos con forma: cada uno recibe q de 0 a 1 ---------- */
  const EFECTO = {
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
  const ef = (k, x, y, dur, extra) => efs.push({ k, x, y, t: -((extra && extra.tras) || 0), dur, ...extra });
  /* dibujitos que vuelan */
  const VUELA = {
    fuego(x, y) { px(x - 3, y - 3, "#d9482b", 7, 7); px(x - 2, y - 2, "#ff9a4a", 5, 5); px(x - 1, y - 1, "#ffe9a0", 3, 3); parts.push({ x: x - azar(1, 5), y: y - azar(0, 5), vx: -10, vy: -14, v: 260, c: Math.random() < 0.5 ? "#ff9a4a" : "#d9482b", n: 2 }); },
    hielo(x, y) { px(x - 9, y - 1, "#8fcfee", 16, 3); px(x - 7, y, "#ffffff", 13); px(x + 6, y - 1, "#ffffff", 3, 2); parts.push({ x: x - 8, y: y + azar(-2, 3), vx: -8, vy: 6, v: 260, c: "#dff5ff", n: 1 }); },
    virote(x, y) { px(x - 9, y, "#8a6038", 13); px(x + 3, y - 1, "#dfe2da", 4, 3); px(x - 10, y - 1, "#b5383e", 3, 3); },
    frasco(x, y, c) { px(x - 1, y - 6, "#8a6038", 3, 2); px(x - 1, y - 4, "#c8d0d4", 3, 2); px(x - 3, y - 2, "#14121c", 7, 7); px(x - 2, y - 1, c[0], 5, 5); px(x - 1, y - 1, c[1], 2, 1); },
    runa(x, y, c) { px(x - 2, y - 4, c[0], 2, 9); px(x, y - 2, c[1], 2, 2); px(x + 1, y, c[0], 2, 2); parts.push({ x, y, vx: -6, vy: 0, v: 240, c: c[0], n: 2 }); }
  };
  /* lanza algo desde un punto hasta cada blanco; alto = curva */
  async function lanzar(n, x0, y0, blancos, que, ms, { alto = 0, c = null, escalon = 60 } = {}) {
    await Promise.all(blancos.map(async (d, k) => { if (k) await espera(n, k * escalon); const v = { k: "vuela", x: 0, y: 0, t: 0, dur: 1e9 }; efs.push(v); await mover(n, ms, (q) => { v.x = x0 + (d.x - x0) * q; v.y = y0 + (d.y - 22 - y0) * q - Math.sin(q * 3.14) * alto; v.que = que; v.c = c; }); v.dur = 0; }));
  }
  EFECTO.vuela = (e) => { if (e.que) VUELA[e.que](Math.round(e.x), Math.round(e.y), e.c); };
  const blancosDe = (b) => [...new Set(b.map((g) => g.i))].map((i) => enemigos[i]).filter(Boolean);
  const acercarse = async (n, o, e, sep = 44, ms = 100) => { o.pose = "carga"; await mover(n, 110, (q) => { o.dx = -4 * q; }); const l = Math.max(6, e.x - o.x - sep); await mover(n, ms, (q) => { o.dx = -4 + (l + 4) * q; o.dy = -7 * Math.sin(q * 3.14); }); o.dy = 0; return l; };
  const volver = (n, o, l) => mover(n, 150, (q) => { o.dx = l * (1 - q); });
  const destello = async (n, c, f, ms) => { colorTinte = c; tinte = f; await mover(n, ms, (q) => { tinte = f * (1 - q); }); tinte = 0; };
  const primeroDe = (b) => enemigos[b[0].i];
  const grito = (o, c) => { ef("onda", o.x + 4, o.y - 40, 420, { c, r: 40, p: 0.8 }); ef("onda", o.x + 4, o.y - 40, 420, { c, r: 40, p: 0.8, tras: 120 }); };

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
      async hab2(n, o, b, op, c) { const e = primeroDe(b); o.pose = "carga"; ef("onda", e.x, e.y - 22, 260, { c: ["#e8785a", "#ffffff"], r: -4 + 26, p: 1 }); await espera(n, 230); o.pose = "golpe"; o.dx = -3; ef("onda", o.x + 26, o.y - 32, 200, { c, r: 12, p: 1 }); await lanzar(n, o.x + 30, o.y - 32, [e], "virote", 80); tiembla = 4; await golpear(n, b, c); }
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
  let conjuro = "";
  const alGrupo = (o, c, k = "onda") => heroes.forEach((h, i) => { if (!h.caido) ef(k, h.x, k === "onda" ? h.y : h.y - 30, 520, { c, r: 18, p: 0.35, tras: i * 60 }); });
  const APOYO = {
    Guerrero: { async hab3(n, o) { grito(o, ["#ffd76a", "#fff4d0"]); ef("escudo", o.x + 22, o.y - 30, 620, { c: ["#7d8590", "#a06c3c"] }); enemigos.forEach((e) => { if (e.ver) mover(n, 260, (q) => { e.dy = -5 * Math.sin(q * 3.14); }); }); await espera(n, 420); } },
    Mago: { async hab3(n, o) { enemigos.forEach((e, k) => { if (e.ver) ef("onda", e.x, e.y - 22, 520, { c: ["#c6b2e6", "#ffffff"], r: 16, p: 1, tras: k * 70 }); }); destello(n, "150,110,210", 0.6, 460); await espera(n, 460); } },
    Picaro: { async hab3(n, o) { o.pose = "golpe"; for (let k = 0; k < 9; k++) ef("humo", azar(W * 0.38, W - 8), SUELO - azar(0, 34), 900, { r: azar(9, 17), tras: k * 40 }); await espera(n, 480); } },
    Paladin: { async hab2(n, o) { const h = heroes.reduce((m, x) => m, o); ef("pilar", h.x, h.y, 640, { c: "255,240,190" }); for (let k = 0; k < 16; k++) parts.push({ x: h.x + azar(-14, 14), y: h.y - azar(0, 34), vx: 0, vy: azar(-40, -16), v: 700, c: k % 2 ? "#ffe9a8" : "#9be08a", n: 2 }); await espera(n, 420); },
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
''', 1)
s = s.replace('''    const nuevos''', '''    const nuevos''')
s = s.replace("  async function secuencia(n, s, fin, info) {\n", "  async function secuencia(n, s, fin, info) {\n    conjuro = info.conjuro || \"\"; if (fin.trampas.length < trampas.length && !/^(habilidad|definitiva)/.test(info.accion || \"\")) trampas = fin.trampas.slice();\n", 1)
s = s.replace("  const ALTURA = { G: 48, GC: 54, L: 28, LS: 18, M: 40, S: 54 };", "  const ALTURA = { G: 48, GC: 54, L: 28, LS: 18, M: 40, S: 54 };", 1)
open("js/escena.js", "w", encoding="utf-8").write(s)

parche("js/app.js", [
 ("    accionEscena = accion;\n", "    accionEscena = accion;\n    conjuroEscena = s.clase === \"Runista\" && accion === \"hab2\" ? (s.tablilla || []).slice(0, 2).join(\"\") : \"\";\n"),
 ("  let accionEscena = \"\", almaEscena = \"\";\n", "  let accionEscena = \"\", almaEscena = \"\", conjuroEscena = \"\";\n"),
 ("MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena }).then", "MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena, conjuro: conjuroEscena }).then"),
 ("MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena });", "MD_ESCENA.animar(s, M, { accion, deltas, alma: almaEscena, conjuro: conjuroEscena });"),
])
parche("js/ui.js", [("Versión web 0.14", "Versión web 0.15"), ("Por ahora el pixel art está en el piso 1 y en el puesto de Tobías. Lo demás sigue con los dibujos de texto.", "Por ahora el pixel art está en el piso 1 y en el puesto de Tobías, con las 10 clases dibujadas. Los pisos 2 a 5 siguen con los dibujos de texto.")])
parche("index.html", [("  <script src=\"js/arte.js\"></script>\n", "  <script src=\"js/arte_heroes.js\"></script>\n  <script src=\"js/arte.js\"></script>\n")])
parche("sw.js", [("mazmorra-web-0.14", "mazmorra-web-0.15"), ("  \"js/arte.js\",\n", "  \"js/arte_heroes.js\",\n  \"js/arte.js\",\n")])
