// Juega partidas completas con una IA sencilla para probar el motor sin pantalla.
// Uso: node pruebas/simular_motor.js [partidas]
const fs = require("fs"), vm = require("vm"), path = require("path");
const raiz = path.join(__dirname, "..");
const ctx = { window: {}, console, Math };
vm.createContext(ctx);
for (const f of ["js/datos.js", "js/motor.js"]) vm.runInContext(fs.readFileSync(path.join(raiz, f), "utf8"), ctx);
const M = ctx.window.MD_MOTOR;
const N = +process.argv[2] || 300;
const usoObjetos = {};
const GUARDIAN = 0.5;
const stats = { atascadas: 0, guardian: 0, corona: 0, frag: 0, eventos: {} };

/* v8.0: cuando usa la IA las activas 2 y 3 */
const SIN_NUEVAS = !!(process.env && process.env.NOA);
const nv = (s) => M.vivos(s).length;
function usarA2(s) {
  const k = s.clase, n = nv(s);
  if (k === "Paladin") return s.vida < s.vidaMax * 0.5 || (s.compa && !s.compa.caido && s.compa.vida < s.compa.vidaMax * 0.4);
  if (k === "Berserker") return s.vida > s.vidaMax * 0.6 && n >= 2;
  if (k === "Picaro") return s.combate.venAcum > 0 || n === 1;
  if (k === "Nigromante") return s.vida < s.vidaMax * 0.7 || n === 1;
  if (k === "Alquimista") return !(s.combate.breb && s.combate.breb.t > 0) || (s.compa && !s.compa.caido && !(s.combate.brebC && s.combate.brebC.t > 0));
  return n === 1 || !M.puedeHabilidad(s);
}
function usarA3(s) {
  const k = s.clase, n = nv(s);
  if (k === "Guerrero") return s.vida < s.vidaMax * 0.5 && n >= 2;
  if (k === "Mago") return M.vivos(s).some((e) => e.tipo === "C");
  if (k === "Picaro") return s.vida < s.vidaMax * 0.5 && n >= 2;
  if (k === "Paladin") return n >= 2;
  if (k === "Nigromante") return s.combate.espectros.length > 0 && (s.combate.espectros[0].t <= 1 || s.combate.espectros[0].hp < s.combate.espectros[0].max * 0.35);
  if (k === "Alquimista") return M.acumHorda(s) >= 3 || M.vivos(s).some((e) => e.hp <= M.danoCatal(s));
  return n >= 2 && s.energia < s.costoDef;
}
/* Orden en que la IA gasta los puntos: definitiva, habilidad principal, activa 2, pasiva, activa 3 */
const ORDEN_PUNTOS = SIN_NUEVAS ? ["def", "hab", "pas", "attr"] : ["def", "hab", "pas", "a2", "a3", "attr"];
function gastarPunto(s) {
  const ops = M.opcionesPunto(s).filter((o) => o.ok);
  const orden = s.clase === "Alquimista" && !SIN_NUEVAS ? ["def", "a3", "hab", "pas", "a2", "attr"]
    : s.clase === "Nigromante" && !SIN_NUEVAS ? ["def", "hab", "a3", "pas", "a2", "attr"] : ORDEN_PUNTOS;
  const o = orden.map((id) => ops.find((x) => x.id === id)).find(Boolean) || ops.find((x) => x.id === "attr") || ops[0];
  M.elegirPunto(s, o.id);
}

/* v8.2: el Nigromante elige alma, guarda la definitiva para cuando tiene almas */
function nigromante(s, a) {
  const c = s.combate;
  const jefe = M.vivos(s).some((e) => ["J", "W", "D"].includes(e.tipo));
  if (a === "definitiva" && s.almas.length < Math.min(2, M.maxAlmas(s)) && !jefe && M.vivos(s).length < 3) a = M.puedeHabilidad(s) && !c.espectros.length ? "habilidad" : "atacar";
  if (a === "atacar" && !c.espectros.length && M.puedeHabilidad(s)) a = "habilidad";
  if (a === "habilidad" && c.espectros.length >= (s.tal.legion ? 2 : 1) && c.espectros[0].t > 1) a = "atacar";
  if (a !== "habilidad") return a;
  const pref = s.vida < s.vidaMax * 0.5 ? ["C3", "C1", "N4", "N2", "B4"] : jefe ? ["J", "W", "X", "A4", "A2", "B3", "B4"] : M.vivos(s).length >= 3 ? ["B1", "B3", "J", "A4", "A2"] : ["J", "X", "A4", "A2", "B3", "B4", "N4"];
  for (const k of pref) { const i = s.almas.indexOf(k); if (i >= 0) return "habilidad:" + i; }
  return s.almas.length >= M.maxAlmas(s) ? "habilidad:0" : "habilidad:ESQ";
}

/* v8.1: el Alquimista elige el estado del Frasco y el brebaje */
function alquimista(s, a) {
  const c = s.combate;
  if (c.pocCampo > 0 && s.vida < s.vidaMax * 0.5) return "campo";
  if (c.pocCampo > 0 && s.compa && !s.compa.caido && s.compa.vida < s.compa.vidaMax * 0.35) return "campo_compa";
  if (a === "habilidad") {
    if (!(c.veneno > 0 && c.venAcum > 0)) return "habilidad:VEN";
    if (!(c.quemado > 0 && c.queAcum > 0)) return "habilidad:FUE";
    return M.tipoPiso(s) === 5 ? "habilidad:VEN" : "habilidad:ESC";
  }
  if (a === "hab2") {
    const yoSin = !(c.breb && c.breb.t > 0);
    const dest = s.compa && !s.compa.caido && !(c.brebC && c.brebC.t > 0) && !yoSin ? "compa" : "yo";
    let t = "FURIA";
    if (dest === "yo" && s.vida < s.vidaMax * 0.5) t = s.a2R >= 1 ? "PIEL" : "FURIA";
    else if (dest === "yo" && s.a2R >= 3) t = "HALCON";
    if (dest === "compa" && s.a2R >= 2) t = "PRESTEZA";
    return `hab2:${t}:${dest}`;
  }
  return a;
}

function jugar(clase, dif, abismo = false, conLogros = false) {
  if (!conLogros) M.usarColeccion(null);
  const s = M.nuevaPartida(clase, dif);
  let acciones = 0;
  while (acciones < 6000) {
    const tp = M.talentoPendiente(s);
    if (tp) { M.elegirTalento(s, tp, 1 + (Math.random() < 0.5)); continue; }
    if (s.escena === "intro_piso") M.salirIntro(s);
    else if (s.escena === "contrato") M.decidirContrato(s, true);
    else if (s.escena === "guardian") { const si = Math.random() < GUARDIAN; stats.guardian += si; M.decidirGuardian(s, si); }
    else if (s.escena === "evento") { stats.eventos[s.evento.tipo] = (stats.eventos[s.evento.tipo] || 0) + 1;
      if (s.evento.tipo === "nell") { M.comprarNell(s, "pocion"); M.cerrarEvento(s); }
      else if (s.evento.hecho) M.cerrarEvento(s);
      else { M.resolverEvento(s, s.evento.tipo === "altar" && s.vida < s.vidaMax * 0.6 ? "no" : "si"); if (s.escena === "evento") M.cerrarEvento(s); } }
    else if (s.escena === "entre_hordas") { if (s.vida < s.vidaMax * 0.5) M.pocionPasillo(s); M.nuevaHorda(s); }
    else if (s.escena === "combate") {
      acciones++;
      let a = "atacar";
      const activo = s.inv.findIndex((x) => x && x.cd === 0 && M.objeto(x.cod).tipo === "A" && !["A_TAMBOR", "A_CLEPSIDRA"].includes(x.cod));
      if (s.vida < s.vidaMax * 0.35 && s.pociones > 0) a = "pocion";
      else if (activo >= 0 && M.vivos(s).length >= 2) { a = "activo:" + activo; usoObjetos[s.inv[activo].cod] = (usoObjetos[s.inv[activo].cod] || 0) + 1; }
      else if (M.puedeDefinitiva(s)) a = "definitiva";
      else if (!SIN_NUEVAS && !(process.env && process.env.NOA3) && M.puedeHab3 && M.puedeHab3(s) && usarA3(s)) a = "hab3";
      else if (!SIN_NUEVAS && !(process.env && process.env.NOA2) && M.puedeHab2 && M.puedeHab2(s) && usarA2(s)) a = "hab2";
      else if (M.puedeHabilidad(s) && (s.clase !== "Berserker" || s.vida > s.vidaMax * 0.5)) a = "habilidad";
      if (s.clase === "Alquimista") a = alquimista(s, a);
      if (s.clase === "Nigromante") a = nigromante(s, a);
      if (s.piso === 5 && s.combate.cargando) a = "esquivar";
      const r = M.accionJugador(s, a, 0);
      if (r.fin === "derrota") return { gana: false, piso: s.piso, nivel: s.nivel };
      if (!s.combate && s.escena === "combate") throw new Error("combate sin estado");
      if (r.fin === "victoria_final") { if (!abismo) return { gana: true, piso: 5, nivel: s.nivel }; M.descenderAbismo(s); continue; }
      while (s.puntosPendientes > 0) gastarPunto(s);
    } else if (s.escena === "cofre") {
      const it = s.cofre.cola[0];
      if (!it) { M.resolverCofre(s, false); continue; }
      let mejor;
      const dueno = it.paraCompa ? s.compa : s;
      if (it.clase === "equipo") mejor = it.pieza === "arma" ? it.item.dano >= dueno.arma.dano : it.item.def >= dueno[it.pieza].def;
      else mejor = !s[it.pieza] || it.item.tier >= s[it.pieza].tier;
      M.resolverCofre(s, mejor);
    } else if (s.escena === "tienda") {
      while (s.puntosPendientes > 0) gastarPunto(s);
      M.comprar(s, "descanso");
      const rs = M.recetas();
      for (let k = 0; k < rs.length; k++) if (!M.forjarReceta(s, k)) { if (rs[k].res === "CORONA") stats.corona++; break; }
      if (!s.fragmento && s.oro > M.precios(s).fragmento + 60) { M.comprarFragmento(s); stats.frag++; }
      if (s.pociones < 4) while (!M.comprar(s, "pocion") && s.pociones < 4);
      ["arma", "casco", "pechera", "botas"].forEach((p) => M.grabarRuna(s, p));
      if (abismo && s.piso >= 40) return { gana: true, piso: s.piso, nivel: s.nivel };
      M.avanzarPiso(s);
    } else throw new Error("escena desconocida " + s.escena);
  }
  stats.atascadas++; return { gana: false, atascada: true, piso: s.piso, nivel: s.nivel };
}

for (const dif of [1, 2]) {
  console.log(`Dificultad ${M.DIFICULTAD[dif].nombre}:`);
  for (const c of M.CLASES) {
    const res = Array.from({ length: N }, () => jugar(c, dif));
    const g = res.filter((r) => r.gana).length / N * 100;
    const nv = res.reduce((a, r) => a + r.nivel, 0) / N;
    console.log(`  ${c.padEnd(10)} gana ${g.toFixed(1).padStart(5)}%   nivel final medio ${nv.toFixed(1)}`);
  }
}
for (const dif of [1, 2, 3]) for (const c of M.CLASES) {
  const res = Array.from({ length: Math.min(N, 40) }, () => jugar(c, dif, true));
  const pisos = res.map((r) => r.piso).sort((a, b) => a - b);
  console.log(`  Abismo ${M.DIFICULTAD[dif].nombre.padEnd(9)} ${c.padEnd(10)} piso mediano ${pisos[pisos.length >> 1]}  maximo ${pisos[pisos.length - 1]}`);
}
M.usarColeccion(null);
for (let i = 0; i < 40; i++) jugar(M.CLASES[i % M.CLASES.length], 2, true, true);
const col = M.contarColeccion();
console.log(`Coleccion: codice ${col.codice}/${col.codiceTotal}, bestiario ${col.bes}/${col.besTotal}, paginas ${col.paginas}/15, logros ${Object.keys(M.coleccion().logros).join(",")}, records ${JSON.stringify(M.coleccion().records)}`);
console.log("Peleas sin fin [curacion > dano]:", stats.atascadas);
console.log("Guardian aceptado:", stats.guardian, "| Coronas:", stats.corona, "| Fragmentos:", stats.frag, "| Eventos:", JSON.stringify(stats.eventos));
console.log("Activos usados:", Object.entries(usoObjetos).map(([k, v]) => `${k} ${v}`).join(", "));
