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
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 999; e.afijo = null; });
  s.vida = s.vidaMax = 9999; s.energia = s.energiaMax = 999;
  return s;
}
const s0 = M.nuevaPartida("Mago", 1);
ok(s0.habR === 1 && s0.pasR === 1 && s0.defR === 1 && s0.a2R === 0 && s0.a3R === 0, "partida nueva: Activa 1, pasiva y definitiva en rango 1");
ok(M.opcionesPunto(s0).find((o) => o.id === "a2").nivel === 2, "la Activa 2 se aprende en el nivel 2");
for (const k of M.CLASES) {
  const s = pelea(k);
  ok(s.a2R >= 1 && s.a3R >= 1, `${k}: aprendio las activas 2 y 3 [rangos ${s.a2R} y ${s.a3R}]`);
  let r = M.accionJugador(s, "hab2", 0);
  ok(!r.sinTurno && s.combate && s.combate.a2Cd > 0, `${k}: usa ${M.INFO_CLASE[k].a2} y queda en recarga [${s.combate.a2Cd}]`);
  r = M.accionJugador(s, "hab2", 0);
  ok(r.sinTurno, `${k}: la Activa 2 no se repite mientras recarga`);
  r = M.accionJugador(s, "hab3", 0);
  ok(!r.sinTurno, `${k}: usa ${M.INFO_CLASE[k].a3}`);
  const h = M.habilidades(s);
  ok(h.length === 4 && h[1].cd > 0, `${k}: la pantalla recibe 4 habilidades con su recarga`);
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
ok(m.puntosPendientes === 5 && m.habR === 1 && m.bonusAttr === 0 && m.talentos[3] === 0 && m.version === 8, "partida vieja: devuelve 5 puntos y los talentos");
console.log(fallas ? `${fallas} fallas` : "todo bien");
