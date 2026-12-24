// Pruebas del grupo de la 0.12 [de 1 a 5 heroes completos]. Uso: node pruebas/probar_grupo.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const ctx = { window: {}, console, Math }; vm.createContext(ctx);
for (const f of ["js/datos.js", "js/motor.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), ctx);
const M = ctx.window.MD_MOTOR; M.usarColeccion(null);
let fallas = 0;
const ok = (c, m) => { if (!c) fallas++; console.log((c ? "OK   " : "FALLA") + " " + m); };
const tiene = (r, t) => (r.log || []).some((l) => l.m.includes(t));
const ia = (k) => ({ clase: k, control: "ia" });
function grupo(clases, nivel = 1) {
  const s = M.nuevaPartida(clases[0], 1, false, false, clases.slice(1).map(ia));
  M.entrarPiso(s); s.oferta = null;
  if (nivel > 1) {
    s.nivel = nivel;
    for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => {
      s.puntosPendientes = nivel - 1;
      for (const id of ["a2", "a3", "a2", "a3", "hab", "def", "pas", "a2"]) if (s.puntosPendientes > 0) M.elegirPunto(s, id);
      while (s.puntosPendientes > 0) M.iaGastarPunto(s);
    });
  }
  return s;
}
function pelea(s, vida = 999) {
  M.nuevaHorda(s);
  s.combate.enemigos.forEach((e) => { e.hp = e.max = vida; e.afijo = null; e.tipo = "B"; e.atk = 1; });
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.vida = s.vidaMax = 9999; });
  M.activar(s, 0);
  return s.combate;
}

// ---------------- armado del grupo
let s = grupo(["Paladin", "Guerrero", "Mago", "Alquimista", "Nigromante"]);
ok(M.nGrupo(s) === 5, "un grupo de 5 heroes");
ok(M.grupo(s).every((h) => h.oro === 40 && h.pociones === M.cfg("pociones_iniciales")), "cada uno empieza con su oro y sus pociones");
ok(M.heroeDe(s, 1).nom === ctx.window.MD_DATOS.tablas.compa_nom_Guerrero, "los companeros IA llevan el nombre del .bat");
const s6 = M.nuevaPartida("Mago", 1, false, false, ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker"].map(ia));
ok(M.nGrupo(s6) === 5, "nunca mas de 5");
M.como(s, 2, () => { M.comprar(s, "pocion"); });
ok(M.heroeDe(s, 2).oro < 40 && M.heroeDe(s, 0).oro === 40, "lo que compra uno sale de su oro, no del de los demas");
const copia = M.vistaDe(s, 3);
ok(copia.clase === "Alquimista" && s.clase === "Paladin", "vistaDe muestra a otro heroe sin tocar la partida");
M.activar(s, 4); M.activar(s, 0);
ok(s.clase === "Paladin" && M.heroeDe(s, 4).clase === "Nigromante", "activar va y vuelve sin mezclar heroes");

// ---------------- turnos en orden
s = grupo(["Paladin", "Guerrero", "Mago"]);
let c = pelea(s);
let r = M.accionJugador(s, "atacar", 0);
ok(r.turnoDe === 1 && c.turnoDe === 1, "despues de ti le toca al segundo");
M.activar(s, 0);
r = M.accionJugador(s, "atacar", 0);
ok(r.sinTurno && tiene(r, "Espera"), "no puedes jugar fuera de tu turno");
const rondaAntes = c.turno;
const ri = M.jugarIA(s);
ok(c.turnoDe === 0 && c.turno === rondaAntes + 1, "la IA juega a los dos y despues ataca la horda; vuelve a ti");
ok(ri.log.some((l) => l.h === 1) && ri.log.some((l) => l.h === 2), "cada linea de la cronica sabe de que heroe es");

// ---------------- victoria: oro de cada uno, experiencia compartida
s = grupo(["Paladin", "Guerrero", "Mago"]);
c = pelea(s, 1);
M.como(s, 1, () => { s.oro = 0; });
const xp0 = s.xp;
r = M.accionJugador(s, "atacar", 0);
if (s.combate) { M.jugarIA(s); M.activar(s, 0); }
ok(!s.combate && s.xp > xp0, "la victoria da experiencia al grupo");
const oros = M.grupo(s).map((h) => h.recompensa);
const g = M.grupo(s);
ok(M.heroeDe(s, 0).recompensa.oro === M.heroeDe(s, 2).recompensa.oro && M.heroeDe(s, 1).oro >= M.heroeDe(s, 1).recompensa.oro, "cada uno gana el mismo oro que ganaria solo");
void oros; void g;

// ---------------- nivel: cada uno elige su punto
s = grupo(["Paladin", "Guerrero"]);
s.xp = s.xpSig - 1;
c = pelea(s, 1);
M.accionJugador(s, "atacar", 0);
if (s.combate) { M.jugarIA(s); M.activar(s, 0); }
ok(s.nivel === 2 && M.heroeDe(s, 0).puntosPendientes === 1 && M.heroeDe(s, 1).puntosPendientes === 1, "al subir de nivel todos suben juntos y cada uno tiene su punto");

// ---------------- cofres: cada uno el suyo, se sigue cuando terminan todos
s = grupo(["Paladin", "Guerrero"]);
s.horda = s.hordasTotal - 1;
c = pelea(s, 1);
M.accionJugador(s, "atacar", 0);
if (s.combate) { M.jugarIA(s); M.activar(s, 0); }
ok(s.escena === "cofre" && M.heroeDe(s, 0).cofre && M.heroeDe(s, 1).cofre, "al final del piso cada heroe tiene su propio cofre");
while (s.cofre) M.resolverCofre(s, false);
ok(s.escena === "cofre" && M.escenaDe(s) === "espera", "si terminas antes, esperas a los demas");
M.iaGrupoFuera(s);
M.activar(s, 0);
ok(s.escena === "tienda", "cuando todos abrieron su cofre se va a Tobias");
// ---------------- tienda: Listo
ok(M.heroeDe(s, 1).listo, "la IA compra y queda lista");
const piso = s.piso;
M.como(s, 0, () => M.avanzarPiso(s));
ok(s.piso === piso + 1 && !M.heroeDe(s, 0).listo && !M.heroeDe(s, 1).listo, "se baja cuando estan todos listos");
s = grupo(["Paladin", "Guerrero", "Mago"]);
s.escena = "tienda";
M.como(s, 0, () => M.avanzarPiso(s));
ok(s.piso === 1 && s.escena === "tienda", "si falta alguien, no se baja");
ok(M.pendientes(s).length === 2, `pendientes: ${M.pendientes(s)}`);

// ---------------- ayudas al equipo
s = grupo(["Alquimista", "Guerrero"], 4);
c = pelea(s);
r = M.accionJugador(s, "hab2:FURIA:1", 0);
ok(r.sinTurno && M.combateDe(s, 1).breb && M.combateDe(s, 1).breb.tipo === "FURIA" && !(c.breb && c.breb.t > 0), "el Brebaje se le puede dar a un aliado");
s = grupo(["Paladin", "Guerrero"], 4);
c = pelea(s);
M.como(s, 1, () => { s.vida = 1000; s.combate.venenoPj = 3; s.combate.venPjAcum = 2; });
r = M.accionJugador(s, "hab2", 0);
ok(M.heroeDe(s, 1).vida > 1000 && M.combateDe(s, 1).venenoPj === 0, "Luz Sanadora cura al mas herido del grupo y le quita el veneno");
s = grupo(["Guerrero", "Mago", "Picaro"], 4);
c = pelea(s);
c.enemigos.forEach((e) => { e.atk = 50; });
for (let i = 0; i < 3; i++) M.como(s, i, () => { s.vida = s.vidaMax = 9999; });
c.a3Cd = 0;
r = M.accionJugador(s, "hab3", 0);
const vidas = M.grupo(s).map((h) => h.vida);
M.como(s, 1, () => M.accionJugador(s, "atacar", 0));
M.como(s, 2, () => M.accionJugador(s, "atacar", 0));
const despues = M.grupo(s).map((h) => h.vida);
ok(despues[1] >= vidas[1] && despues[2] >= vidas[2] && despues[0] < vidas[0], "Desafio: la horda solo ataca al Guerrero");
s = grupo(["Picaro", "Mago"], 4);
c = pelea(s);
c.enemigos.forEach((e) => { e.atk = 30; });
const bak = M.cfg("humo_base"), bakB = M.cfg("prob_bomba");
ctx.window.MD_DATOS.tablas.cfg_humo_base = 100;
ctx.window.MD_DATOS.tablas.cfg_prob_bomba = 0;
c.a3Cd = 0;
M.accionJugador(s, "hab3", 0);
const v1 = M.heroeDe(s, 1).vida;
const rh = M.como(s, 1, () => M.accionJugador(s, "atacar", 0));
ctx.window.MD_DATOS.tablas.cfg_humo_base = bak;
ctx.window.MD_DATOS.tablas.cfg_prob_bomba = bakB;
ok(M.heroeDe(s, 1).vida === v1 && tiene(rh, "entre el humo"), "la Bomba de Humo protege a todo el grupo");

// ---------------- caer, levantar y perder
s = grupo(["Paladin", "Guerrero"]);
c = pelea(s);
M.como(s, 1, () => { s.vida = 0; s.caido = true; });
r = M.accionJugador(s, "atacar", 0);
ok(c.turnoDe === 0, "un heroe caido no juega su turno");
r = M.accionJugador(s, "pocion:1", 0);
ok(!M.heroeDe(s, 1).caido && M.heroeDe(s, 1).vida > 0, "una Pocion levanta a un aliado caido");
s = grupo(["Paladin", "Guerrero"]);
c = pelea(s);
c.enemigos.forEach((e) => { e.atk = 99999; e.hp = e.max = 99999; });
M.como(s, 1, () => { s.vida = 1; });
s.vida = 1;
let rf = { fin: null };
for (let k = 0; k < 20 && rf.fin !== "derrota"; k++) rf = M.jugarIA(s, () => true);
ok(rf.fin === "derrota" && s.escena === "derrota", "si caen todos, se pierde la partida");
s = grupo(["Paladin", "Guerrero"]);
c = pelea(s, 1);
c.enemigos.splice(1);
M.como(s, 1, () => { s.vida = 0; s.caido = true; });
M.accionJugador(s, "atacar", 0);
ok(!s.combate && !M.heroeDe(s, 1).caido && M.heroeDe(s, 1).vida === Math.trunc(M.heroeDe(s, 1).vidaMax * 25 / 100), "al terminar la pelea el caido se levanta con 25%");

// ---------------- el Nigromante guarda almas de cualquiera
s = grupo(["Guerrero", "Nigromante"]);
c = pelea(s, 1);
M.como(s, 1, () => { s.almas = []; });
c.enemigos.forEach((e, i) => { if (i) e.hp = 999; });
M.accionJugador(s, "atacar", 0);
ok(M.heroeDe(s, 1).almas.length === 1, `el saco del Nigromante guarda la muerte que hizo un aliado [${M.heroeDe(s, 1).almas}]`);

// ---------------- la horda crece con el grupo
const s1 = grupo(["Guerrero"]); M.nuevaHorda(s1);
const s3 = grupo(["Guerrero", "Mago", "Picaro"]); M.nuevaHorda(s3);
ok(M.ESCALA_GRUPO.vida[2] > 100 && M.ESCALA_GRUPO.golpes[4] > 1, "la horda tiene mas vida en grupo y en grupos grandes golpea a varios");

// ---------------- partidas guardadas de la 0.11 con companero
const vieja = M.nuevaPartida("Mago", 1);
delete vieja.grupo; delete vieja.activo;
vieja.version = 10; vieja.nivel = 4;
vieja.compa = { clase: "Paladin", nom: "Seraphine", vida: 50, en: 0, arma: { nombre: "x", dano: 40 } };
M.migrar(vieja);
ok(M.nGrupo(vieja) === 2 && M.heroeDe(vieja, 1).clase === "Paladin" && M.heroeDe(vieja, 1).puntosPendientes === 3 && !vieja.compa,
  "una partida de la 0.11 con companero pasa a un grupo de 2");

console.log(fallas ? `${fallas} fallas` : "todo bien");
