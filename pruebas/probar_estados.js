// Pruebas de los estados acumulables [0.8]. Uso: node pruebas/probar_estados.js desde la carpeta de la web
const fs = require("fs"), vm = require("vm");
const ctx = { window: {}, console, Math }; vm.createContext(ctx);
for (const f of ["js/datos.js", "js/motor.js"]) vm.runInContext(fs.readFileSync(f, "utf8"), ctx);
const M = ctx.window.MD_MOTOR; M.usarColeccion(null);
const ok = (c, m) => console.log((c ? "OK   " : "FALLA") + " " + m);
const tiene = (r, t) => (r.log || []).some((l) => l.m.includes(t));
function pelea(clase) {
  const s = M.nuevaPartida(clase, 1); M.entrarPiso(s); s.oferta = null; M.nuevaHorda(s);
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 999; e.afijo = null; });
  s.vida = s.vidaMax = 9999;
  return s;
}
let s = pelea("Guerrero"), c = s.combate;
c.venAcum = 3; c.veneno = 1;
let r = M.accionJugador(s, "atacar", 0);
ok(tiene(r, "Veneno x3: 9 de dano"), "veneno x3 hace 9 a cada enemigo");
ok(c.venAcum === 0 && c.veneno === 0, "al terminar la duracion se pierden las acumulaciones");
c.queAcum = 2; c.quemado = 2;
r = M.accionJugador(s, "atacar", 0);
ok(tiene(r, "Fuego x2: 10 de dano"), "fuego x2 hace 10 a cada enemigo");
ok(c.queAcum === 2 && c.quemado === 1, "el fuego sigue un turno mas");
const e = c.enemigos[0]; e.sang = 2; e.sangF = 0; c.sangVal = 5;
r = M.accionJugador(s, "atacar", 0);
ok(tiene(r, "Sangrado: la horda pierde 10 HP"), "sangrado x2 [5 c/u] hace 10");
ok(e.sang === 1, "y baja a x1 si no lo renuevas");
// escarcha: -15% por acumulacion sobre el golpe de la horda
s = pelea("Guerrero"); c = s.combate; s.defensa = 0; c.enemigos.forEach((x) => { x.atk = 100; });
c.hielo = 2; c.hieloF = 1;
r = M.accionJugador(s, "atacar", 0);
const golpe = (r.log || []).find((l) => l.m.startsWith("La horda te golpea"));
console.log("     ", golpe && golpe.m);
ok(c.hielo === 2, "la escarcha renovada este turno no baja");
r = M.accionJugador(s, "atacar", 0);
ok(c.hielo === 1, "sin renovarla baja una acumulacion");
// Congelar: hecha hielo y +50% en el siguiente golpe
s = pelea("Mago"); c = s.combate; s.nivel = 3; s.energia = s.energiaMax;
r = M.accionJugador(s, "definitiva", 0);
ok(c.hieloRoto === 1 && tiene(r, "hecha hielo"), "Congelar deja a la horda hecha hielo");
let e2 = M.vivos(s)[0], h = e2.hp; c.fueCrit = 0;
r = M.accionJugador(s, "atacar", 0);
console.log("      golpe con hielo:", h - e2.hp, "| ataque base:", s.ataque);
ok(c.hieloRoto === 0, "el bono se consume en tu siguiente accion");
// veneno sobre ti x3
s = pelea("Guerrero"); c = s.combate; c.venPjAcum = 3; c.venenoPj = 2;
r = M.accionJugador(s, "atacar", 0);
ok(tiene(r, "El veneno x3 te quita 15 HP"), "veneno x3 sobre ti quita 15");
// jefes: tope a la mitad
s = pelea("Picaro"); c = s.combate; c.enemigos[0].tipo = "J"; c.venAcum = 4; c.veneno = 3;
s.nivel = 1; s.energia = s.energiaMax;
r = M.accionJugador(s, "habilidad", 0);
ok(c.venAcum === 3, "con un jefe el veneno no pasa de x3 [" + c.venAcum + "]");
// migracion
const viejo = JSON.parse(JSON.stringify(pelea("Picaro"))); viejo.version = 6; viejo.combate.veneno = 2; viejo.combate.venenoPj = 2;
delete viejo.combate.venAcum; viejo.combate.enemigos[0].sang = 3;
const m = M.migrar(viejo);
ok(m.combate.venAcum === 1 && m.combate.venPjAcum === 1 && m.combate.enemigos[0].sang === 1 && m.version >= 7, "migracion de partidas guardadas a la version 7 o mayor");
