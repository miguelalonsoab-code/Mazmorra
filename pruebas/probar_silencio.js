// 0.18: Silencio del Chaman, igual que :intentar_silencio del .bat. Uso: node pruebas/probar_silencio.js
const { M } = require("./simular_motor.js");
let mal = 0; const ok = (si, t) => { console.log(`${si ? "OK   " : "FALLA"} ${t}`); if (!si) mal++; };
const real = Math.random;
function pelea(clase, piso, quiere) {
  const s = M.nuevaPartida(clase, 1, false, false, []); s.piso = piso; M.entrarPiso(s); s.oferta = null; s.nivel = 7;
  s.puntosPendientes = 6; ["hab", "a2", "a3", "def"].forEach((id) => M.elegirPunto(s, id)); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1);
  for (let k = 0; k < 900; k++) { s.horda = 0; M.nuevaHorda(s); if (s.combate.enemigos.some((e) => e.tipo === quiere)) break; }
  s.vida = s.vidaMax = 1e6; s.energia = s.energiaMax; s.combate.enemigos.forEach((e) => { e.hp = e.max = 1e6; }); return s;
}
function turnos(s, n) { let v = 0, seguidos = 0; for (let k = 0; k < n; k++) { s.combate.enemigos.forEach((e) => { e.hp = e.max; }); s.vida = s.vidaMax; M.accionJugador(s, "atacar", 0); if (s.combate.pjSilencio) v++; } return v; }
let s = pelea("Guerrero", 3, "C"); const v = turnos(s, 4000);
ok(v > 880 && v < 1120, `el Chaman Orco silencia cerca del 25% de los turnos [${(v / 40).toFixed(1)}%]`);
s.combate.pjSilencio = 1; s.energia = s.energiaMax; s.combate.defCd = s.combate.a2Cd = s.combate.a3Cd = 0;
const e0 = s.energia, r = ["habilidad", "hab2", "hab3", "definitiva"].map((a) => M.accionJugador(s, a, 0));
ok(r.every((x) => x.sinTurno && /SILENCIADO/.test(x.log[0].m)) && s.energia === e0, "silenciado: ni activas ni definitiva, sin gastar turno ni energia");
ok(M.habilidades(s).every((h) => !h.ok && h.estado === "silenciado este turno"), "los 4 botones dicen por que estan apagados");
Math.random = () => 0.99; M.accionJugador(s, "atacar", 0); ok(!s.combate.pjSilencio, "dura un solo turno"); Math.random = real;
s = pelea("Guerrero", 3, "C"); s.casco.runa = { cod: "LUCIDEZ", val: 1 }; const cascoVale = turnos(s, 400); s.casco.runa = null;
ok(cascoVale === 0, "el casco de Lucidez lo evita"); s.itm.claro = 1; ok(turnos(s, 400) === 0, "el Sello de Claridad lo evita");
s = pelea("Guerrero", 1, "C"); ok(turnos(s, 400) === 0, "el Chaman Goblin del piso 1 no silencia");
s = pelea("Mago", 8, "C"); ok(turnos(s, 400) > 50, "en el Abismo [piso 8] tambien silencia");
s = pelea("Guerrero", 3, "C"); s.combate.hordaSil = 1e6; ok(turnos(s, 400) === 0, "con la horda silenciada el Chaman no puede");
console.log(mal ? `${mal} fallas` : "todo bien"); process.exit(mal ? 1 : 0);
