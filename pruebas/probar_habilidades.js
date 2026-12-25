// Pruebas del sistema de habilidades v8.0 [web 0.9]. Uso: node pruebas/probar_habilidades.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { window: {}, console, Math }; vm.createContext(ctx);
for (const f of ["js/datos.js", "js/motor.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx);
const M = ctx.window.MD_MOTOR; M.usarColeccion(null);
let fallas = 0;
const ok = (c, m) => { if (!c) fallas++; console.log((c ? "OK   " : "FALLA") + " " + m); };
const tiene = (r, t) => (r.log || []).some((l) => l.m.includes(t));
function pelea(clase, nivel = 9) {
  const s = M.nuevaPartida(clase, 1); M.entrarPiso(s); s.oferta = null;
  s.nivel = nivel; s.puntosPendientes = nivel - 1;
  for (const id of ["a2", "a3", "a2", "a3", "hab", "def", "pas", "a2", "a3"]) M.elegirPunto(s, id);
  M.nuevaHorda(s);
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 999; e.afijo = null; e.tipo = "B"; });
  s.vida = s.vidaMax = 9999; s.energia = s.energiaMax = 999;
  return s;
}
const s0 = M.nuevaPartida("Mago", 1);
ok(s0.habR === 1 && s0.pasR === 1 && s0.defR === 1 && s0.a2R === 0 && s0.a3R === 0, "partida nueva: Activa 1, pasiva y definitiva en rango 1");
ok(M.opcionesPunto(s0).find((o) => o.id === "a2").nivel === 2, "la Activa 2 se aprende en el nivel 2");
for (const k of M.CLASES) {
  const s = pelea(k);
  ok(s.a2R >= 1 && s.a3R >= 1, `${k}: aprendio las activas 2 y 3 [rangos ${s.a2R} y ${s.a3R}]`);
  if (k === "Alquimista") { s.combate.venAcum = 2; s.combate.veneno = 3; }
  if (k === "Runista") s.tablilla = ["F", "H", "T"];
  let r = M.accionJugador(s, "hab2", 0);
  ok((k === "Alquimista" ? r.sinTurno : !r.sinTurno) && s.combate && s.combate.a2Cd > 0, `${k}: usa ${M.INFO_CLASE[k].a2} y queda en recarga [${s.combate.a2Cd}]`);
  r = M.accionJugador(s, "hab2", 0);
  ok(r.sinTurno, `${k}: la Activa 2 no se repite mientras recarga`);
  if (k === "Nigromante") { M.accionJugador(s, "habilidad:ESQ", 0); s.combate.a3Cd = 0; }
  r = M.accionJugador(s, "hab3", 0);
  ok(k === "Cazadora" ? r.sinTurno : !r.sinTurno, `${k}: usa ${M.INFO_CLASE[k].a3}`);
  const h = M.habilidades(s);
  ok(h.length === 4 && (h[1].cd > 0 || h[2].cd > 0), `${k}: la pantalla recibe 4 habilidades con su recarga`);
}
let r; let s = pelea("Guerrero");
r = M.accionJugador(s, "hab2", 0);
ok(tiene(r, "lo desarmas") && tiene(r, "desarmado y no ataca"), "Golpe de Escudo desarma y el enemigo no ataca");
s = pelea("Picaro"); s.combate.venAcum = 2; s.combate.veneno = 3;
r = M.accionJugador(s, "hab2", 0);
ok(tiene(r, "critico seguro"), "Punalada: critico seguro si esta envenenado");
s = pelea("Paladin"); M.accionJugador(s, "hab3", 0);
ok(s.combate.consagrar > 0, "Consagrar deja el suelo ardiendo");
s = pelea("Mago"); M.accionJugador(s, "hab3", 0);
ok(s.combate.hordaSil > 0, "Silencio Arcano silencia a la horda");
s = pelea("Berserker"); const ira = s.energia = 10; M.accionJugador(s, "hab3", 0);
ok(s.energia > 10 && s.combate.rugido > 0, "Rugido de Sangre da Ira y baja el dano de la horda");
// migracion: devuelve todos los puntos y los talentos
const v = JSON.parse(JSON.stringify(M.nuevaPartida("Guerrero", 1)));
Object.assign(v, { version: 7, nivel: 6, habR: 3, defR: 2, bonusAttr: 4, talentos: { 3: 1, 5: 2, 7: 0 }, puntosPendientes: 0 });
delete v.a2R; delete v.a3R; delete v.pasR;
const m = M.migrar(v);
ok(m.puntosPendientes === 5 && m.habR === 1 && m.bonusAttr === 0 && m.talentos[3] === 0 && m.version >= 8, "partida vieja: devuelve 5 puntos y los talentos");
// ---------------- v8.1: Alquimista
s = pelea("Alquimista");
let c = s.combate;
M.accionJugador(s, "habilidad:VEN", 0);
ok(c.venAcum >= 1 && c.veneno > 0, `Frasco de Acido envenena a la horda [x${c.venAcum}]`);
M.accionJugador(s, "habilidad:FUE", 0);
ok(c.queAcum >= 1 && c.quemado > 0, `Frasco de Brasa quema a la horda [x${c.queAcum}]`);
const hielo0 = c.hielo; M.accionJugador(s, "habilidad:ESC", 0);
ok(c.hielo > hielo0 || c.hieloRoto > 0, `Frasco de Escarcha escarcha a la horda [x${c.hielo}]`);
s = pelea("Alquimista"); c = s.combate;
c.venAcum = 3; c.veneno = 3; c.queAcum = 2; c.quemado = 2; c.hielo = 1;
const esperado = Math.trunc(s.ataque * (M.cfg("catal_base") + s.a3R * M.cfg("catal_rango")) * 6 / 100);
ok(M.danoCatal(s) === esperado, `el Catalizador anuncia ${esperado} de dano con 6 acumulaciones`);
const hp0 = c.enemigos[0].hp;
r = M.accionJugador(s, "hab3", 0);
ok(hp0 - c.enemigos[0].hp >= esperado && c.venAcum === 0 && c.queAcum === 0 && c.hielo === 0, "el Catalizador hace su dano y gasta los estados");
ok(!M.puedeHab3(s), "sin estados en la horda no se puede usar el Catalizador");
s = pelea("Alquimista"); s.talentos = { 3: 1, 5: 1, 7: 1 }; M.recalcular(s); c = s.combate;
c.venAcum = 3; c.veneno = 3; c.queAcum = 2; c.quemado = 2;
M.accionJugador(s, "hab3", 0);
ok(c.venAcum === 1 && c.queAcum === 1, "Reaccion en Cadena deja 1 acumulacion de cada estado");
s = pelea("Alquimista"); c = s.combate;
r = M.accionJugador(s, "hab2:PIEL:yo", 0);
ok(r.sinTurno && c.breb && c.breb.tipo === "PIEL", "el Brebaje no gasta el turno");
s = pelea("Alquimista", 2); c = s.combate; s.energia = 999;
ok(s.a2R === 1, "en el nivel 2 la Activa 2 esta en rango 1");
r = M.accionJugador(s, "hab2:PRESTEZA:yo", 0);
ok(!c.breb && tiene(r, "Todavia no sabes"), "Presteza se desbloquea en el rango 2");
ok(M.brebajesDisponibles(s).filter((b) => b.ok).length === 3, "en el rango 1 hay 3 brebajes");
s = pelea("Alquimista"); c = s.combate;
M.accionJugador(s, "hab2:FURIA:yo", 0);
const conFuria = M.cfg("breb_furia_base") + s.a2R * M.cfg("breb_furia_rango");
ok(c.breb.tipo === "FURIA" && conFuria === 20 + 5 * s.a2R, `Furia Embotellada: +${conFuria}% de dano`);
s = pelea("Alquimista"); c = s.combate; s.vida = 100; s.vidaMax = 1000; c.aturdido = 9;
r = M.accionJugador(s, "campo", 0);
const cura = Math.trunc(Math.trunc(1000 * M.cfg("poc_campo") / 100) * (100 + M.cfg("destil_base") + s.pasR * M.cfg("destil_rango")) / 100);
ok(s.vida - 100 >= cura - 1 && s.vida <= 100 + cura + 200, `Pocion de Campo con Destilacion cura ${cura}`);
r = M.accionJugador(s, "campo", 0);
ok(r.sinTurno && tiene(r, "Ya usaste"), "solo hay una Pocion de Campo por pelea");
s = pelea("Alquimista"); c = s.combate;
M.accionJugador(s, "definitiva", 0);
ok(c.venAcum >= 2 && c.queAcum >= 2, `Gran Mezcla envenena x${c.venAcum} y quema x${c.queAcum}`);
// Presteza: con 100% de probabilidad golpeas 3 veces
s = pelea("Alquimista"); c = s.combate;
c.breb = { tipo: "PRESTEZA", r: 4, t: 3 };
const bak = [M.cfg("breb_presteza_base"), M.cfg("breb_presteza3_base")];
window_set(100);
r = M.accionJugador(s, "atacar", 0);
ok(tiene(r, "segundo golpe") && tiene(r, "tercer golpe"), "Presteza: segundo y tercer golpe");
window_set(null, bak);
// 0.12: Ilse es una heroina completa del grupo: le da su brebaje a quien no tiene
s = M.nuevaPartida("Guerrero", 1, false, false, "Alquimista"); M.entrarPiso(s); s.oferta = null;
M.como(s, 1, () => { s.nivel = 9; s.puntosPendientes = 8; for (const id of ["a2", "a2", "a3", "hab", "def", "pas", "a2", "a3"]) M.elegirPunto(s, id); });
M.nuevaHorda(s);
s.combate.enemigos.forEach((e) => { e.hp = e.max = 999; e.afijo = null; e.tipo = "B"; });
s.vida = s.vidaMax = 9999;
M.como(s, 1, () => { s.combate.defCd = 9; s.energia = 999; });
r = M.accionJugador(s, "atacar", 0);
M.jugarIA(s); M.activar(s, 0);
ok(s.combate.breb && s.combate.breb.t > 0, `Ilse te da un brebaje [${s.combate.breb && s.combate.breb.tipo}]`);
// ---------------- v8.2: Nigromante
const tres = (s) => { const c = s.combate; while (c.enemigos.length < 3) c.enemigos.push(JSON.parse(JSON.stringify(c.enemigos[0]))); c.enemigos.forEach((e) => { e.hp = e.max = 999; }); return c; };
s = pelea("Nigromante"); c = tres(s);
s.almas = [];
c.enemigos[0].hp = 1;
M.accionJugador(s, "atacar", 0);
ok(s.almas.length === 1 && s.almas[0] === "B1", `matar a un enemigo deja su alma en el saco [${s.almas}]`);
s.almas = ["B3", "C1", "A2"];
r = M.accionJugador(s, "habilidad:0", 0);
ok(c.espectros.length === 1 && c.espectros[0].alma === "B3" && s.almas.length === 2, "Levantar Alma usa el alma elegida y la saca del saco");
ok(tiene(r, "golpea a"), "el espectro golpea en el mismo turno");
const t0 = c.espectros[0].t;
s.combate.a2Cd = 0; M.accionJugador(s, "hab2", 0);
ok(c.espectros[0] && c.espectros[0].t >= t0, "Drenar Vida alarga al espectro");
c.a3Cd = 0; const hpE = c.enemigos.map((e) => e.hp);
r = M.accionJugador(s, "hab3", 0);
ok(tiene(r, "Estallido de Huesos") && c.enemigos[1].hp < hpE[1], "Estallido de Huesos golpea a toda la horda");
ok(!M.puedeHab3(s) || c.espectros.length > 0, "sin espectro no hay Estallido");
s = pelea("Nigromante"); c = tres(s); s.almas = ["B1", "B4", "C3"];
r = M.accionJugador(s, "definitiva", 0);
ok(s.almas.length === 0 && c.almaGuardia > 0 && tiene(r, "pasa sobre la horda"), "Marea de Almas suelta todas las almas y deja la guardia");
s = pelea("Nigromante"); c = tres(s); s.almas = ["B2", "B3", "B4"];
c.enemigos[0].hp = 1;
M.accionJugador(s, "atacar", 0);
ok(s.almas.length === M.maxAlmas(s) && s.almas[0] === "B3", `con el saco lleno se pierde el alma mas vieja [${s.almas}]`);
s = pelea("Nigromante"); c = tres(s); s.almas = [];
M.accionJugador(s, "habilidad:ESQ", 0);
const esp = c.espectros[0];
ok(esp && esp.hp > 0, `el esqueleto comun tiene vida [${esp && esp.hp}]`);
const d = M.descripcion(s, "hab3");
ok(d && d.nombre === "Estallido de Huesos" && d.costo, "descripcion de una activa con su costo");
ok(M.CLASES.every((k) => ["don", "habilidad", "hab2", "hab3", "pas", "definitiva"].every((p) => M.descripcion(M.nuevaPartida(k, 1, true), p))), "las 7 clases tienen descripcion de sus 6 piezas");
// 0.12: Corvin levanta espectros con el kit completo del Nigromante
s = M.nuevaPartida("Guerrero", 1, false, false, "Nigromante"); M.entrarPiso(s); s.oferta = null; M.nuevaHorda(s);
s.combate.enemigos.forEach((e) => { e.hp = e.max = 999; e.afijo = null; e.tipo = "B"; });
s.vida = s.vidaMax = 9999;
r = M.accionJugador(s, "atacar", 0);
const rc = M.jugarIA(s);
ok(M.combateDe(s, 1).espectros.length > 0 || rc.log.some((l) => l.m.includes("Levantar Alma")), "Corvin levanta un espectro");
function window_set(v, b) {
  const T = ctx.window.MD_DATOS.tablas;
  if (v !== null) { T.cfg_breb_presteza_base = v; T.cfg_breb_presteza3_base = v; }
  else { T.cfg_breb_presteza_base = b[0]; T.cfg_breb_presteza3_base = b[1]; }
}
console.log(fallas ? `${fallas} fallas` : "todo bien");
