// Reglas de la Cazadora, la Runista y el Cantor [0.13]. Uso: node pruebas/probar_clases013.js
const { M, D } = require("./simular_motor.js"); M.usarColeccion(null);
let fallas = 0; const ok = (c, m) => { if (!c) fallas++; console.log((c ? "OK   " : "FALLA") + " " + m); };
const T = D.tablas; T.cfg_prob_bomba = 0; // sin bombas al azar
const PUNTOS = ["hab", "a2", "hab", "a3", "hab", "def", "a2", "a3"];
function pelea(clases, n = 3, atk = 40, tal = {}) {
  const s = M.nuevaPartida(clases[0], 1, false, false, clases.slice(1).map((k) => ({ clase: k, control: "ia" })));
  M.entrarPiso(s); s.oferta = null; s.nivel = 9;
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 8; PUNTOS.forEach((p) => M.elegirPunto(s, p)); [3, 5, 7].forEach((n) => { if (!i && tal[7]) M.elegirTalento(s, n, tal[n] || 1); }); s.critico = 0; });
  M.nuevaHorda(s); const c = s.combate; const base = c.enemigos[0];
  c.enemigos = Array.from({ length: n }, (_, i) => ({ ...base, estados: { apunta: 0, guardia: 0 }, nombre: "E" + i, tipo: "B", afijo: null, hp: 5000, max: 5000, atk, desarme: 0, sang: 0, sangF: 0 }));
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.vida = s.vidaMax = 9000; s.energia = s.energiaMax = 900; s.critico = 0; s.defensa = 0; });
  M.activar(s, 0); return s;
}
const dano = (s, i) => 5000 - s.combate.enemigos[i].hp;
const jugar = (s, a, i = 0) => M.accionJugador(s, a, i);
// ---------------- Cazadora
let s = pelea(["Cazadora"]), c = s.combate;
ok(c.trampas.join() === "CEPO", "Don: empiezas con un Cepo");
jugar(s, "habilidad:MINA");
ok(c.trampas.join() === "MINA" && dano(s, 0) > 0 && c.enemigos[0].sang > 0, "salta la mas vieja [Cepo] y queda la Mina");
ok(c.enemigos[0].atrapado > 0 && 9000 - s.vida === 80, `el atrapado no ataca: solo pegan 2 [perdiste ${9000 - s.vida}]`);
let r = jugar(s, "hab3", 2);
ok(r.sinTurno && c.enemigos[2].marca === 3 && c.enemigos[2].marcaP === 25, "Senal de Caza marca 3 turnos y no gasta el turno");
r = jugar(s, "hab2", 2);
ok(r.log.some((l) => l.t === "crit"), "Disparo Certero al marcado es critico seguro");
s = pelea(["Cazadora"]); c = s.combate; c.trampas = ["RED"]; jugar(s, "atacar");
ok(c.enemigos.filter((e) => e.atrapado > 0).length === 2 && 9000 - s.vida === 40, "Red atrapa a 2");
jugar(s, "atacar"); ok(9000 - s.vida === 80, "y el segundo turno siguen atrapados");
s = pelea(["Cazadora"]); c = s.combate; c.trampas = ["SENUELO"]; jugar(s, "esquivar_nada");
ok(s.vida === 9000 && dano(s, 1) === 60, `Senuelo: no te tocan y devuelve la mitad [${dano(s, 1)}]`);
s = pelea(["Cazadora"]); c = s.combate; c.trampas = ["ABROJOS"]; jugar(s, "atacar");
ok(9000 - s.vida === 102 && c.abrojos === 1 && c.enemigos.every((e) => e.sang > 0), `Abrojos: pegan 15% menos [${9000 - s.vida}] y sangran`);
s = pelea(["Cazadora"]); c = s.combate; c.trampas = ["ESCARCHA"]; jugar(s, "atacar"); ok(c.hielo === 2, "Trampa de Escarcha x2");
s = pelea(["Cazadora"]); c = s.combate; c.trampas = ["CEPO", "MINA"]; jugar(s, "definitiva");
ok(c.trampas.length === 0 && dano(s, 0) > dano(s, 1) && dano(s, 1) > 0 && 9000 - s.vida === 80, "Campo Minado: saltan todas y el atrapado no ataca");
s = pelea(["Cazadora"], 3, 40, { 7: 2 }); c = s.combate; c.trampas = []; jugar(s, "hab3", 1); c.enemigos[1].hp = 1; jugar(s, "atacar", 1);
ok(c.enemigos.some((e) => e.hp > 0 && e.marca > 0), "Presa Eterna: la Senal pasa a otro");
s = pelea(["Cazadora", "Guerrero"]); c = s.combate; c.trampas = ["SENUELO"]; jugar(s, "atacar"); M.como(s, 1, () => jugar(s, "atacar"));
ok(M.grupo(s).every((h) => h.vida === 9000), "en grupo, el Senuelo protege a todos");
s = pelea(["Cazadora"], 1); c = s.combate; c.enemigos[0].tipo = "J"; c.trampas = ["CEPO", "CEPO"]; jugar(s, "atacar"); const v1 = s.vida; jugar(s, "atacar");
ok(v1 === 9000 && s.vida < v1, "un jefe no puede quedar atrapado dos turnos seguidos");
s = pelea(["Cazadora"]); s.habR = 1; ok(jugar(s, "habilidad:RED").sinTurno, "la Red pide rango 2");
// ---------------- Runista
s = pelea(["Runista"]); c = s.combate; jugar(s, "habilidad:F"); const q1 = c.queAcum; jugar(s, "habilidad:H");
ok(s.tablilla.join() === "F,H" && q1 > 0 && c.hielo > 0, "Grabar Runa: la guarda y deja su elemento");
s.vida = 1000; const antes = s.vida; r = jugar(s, "hab2"); ok(r.log.some((l) => l.m.startsWith("Vapor")) && s.tablilla.length === 0 && s.vida > antes, "Fuego y Hielo = Vapor: dana y cura");
const efecto = { FF: () => c.queAcum >= 3 - 1, HH: () => c.hielo + (c.hieloRoto || 0) > 0, TT: () => dano(s, 0) > 0 && dano(s, 1) === 0, FT: () => c.queAcum > 0, HT: () => 9000 - s.vida <= 80 };
for (const q of ["FF", "HH", "TT", "FT", "HT"]) { s = pelea(["Runista"]); c = s.combate; s.tablilla = q.split(""); r = jugar(s, "hab2"); ok(r.log[0].m.startsWith(M.CONJUROS[q].nombre) && efecto[q](), `${q} = ${M.CONJUROS[q].nombre}`); }
s = pelea(["Runista"]); c = s.combate; s.tablilla = ["F"]; ok(jugar(s, "hab2").sinTurno, "un conjuro necesita 2 runas");
s = pelea(["Runista", "Guerrero"]); c = s.combate; s.tablilla = ["T", "H"]; jugar(s, "hab3:H"); M.como(s, 1, () => jugar(s, "atacar")); M.activar(s, 0);
ok(s.tablilla.join() === "T" && c.circulo.k === "H" && M.grupo(s).reduce((a, h) => a + 9000 - h.vida, 0) < 3 * 40 * 0.8, "Circulo de Hielo: gasta esa runa y protege a todo el grupo");
s = pelea(["Runista"]); c = s.combate; s.tablilla = ["F"]; jugar(s, "hab3:F"); ok(dano(s, 2) > 0 && c.circulo.t === 2, "Circulo de Fuego dana cada turno");
s = pelea(["Runista"]); c = s.combate; jugar(s, "definitiva"); ok(s.tablilla.length === 3 && dano(s, 1) > 0, "Palabra de la Montana llena la tablilla");
s = pelea(["Runista"]); s.tablilla = ["F", "H", "T"]; jugar(s, "habilidad:F"); ok(s.tablilla.join() === "H,T,F", "con la tablilla llena se borra la mas vieja");
// ---------------- Cantor
s = pelea(["Cantor"]); c = s.combate; ok(c.ritmo === 1 && s.cancion === "MARCHA", "Don: empieza sonando una cancion con 1 de Ritmo");
jugar(s, "atacar"); ok(c.ritmo === 2, "+1 de Ritmo por turno");
jugar(s, "habilidad:MARCHA"); ok(c.ritmo === 5, "repetir la cancion da 2 mas");
jugar(s, "habilidad:HIMNO"); ok(s.cancion === "HIMNO" && c.ritmo === 3, "cambiarla deja el Ritmo a la mitad");
s = pelea(["Cantor", "Mago"]); c = s.combate; s.cancion = "HIMNO"; const hp0 = M.cancionEquipo(s, "HIMNO"); jugar(s, "atacar"); M.como(s, 1, () => jugar(s, "atacar"));
const perd = M.grupo(s).reduce((a, h) => a + 9000 - h.vida, 0); ok(hp0 > 0 && perd < 120, `Himno protege a todo el grupo [${perd} de 120]`);
s = pelea(["Cantor", "Mago"]); c = s.combate; s.cancion = "BALADA"; M.como(s, 1, () => { s.vida = 3000; }); jugar(s, "atacar"); M.como(s, 1, () => jugar(s, "atacar")); ok(M.heroeDe(s, 1).vida > 3000, "Balada cura a los aliados");
s = pelea(["Cantor"]); c = s.combate; s.cancion = "REQUIEM"; jugar(s, "nada"); ok(dano(s, 2) > 0, "Requiem dana a la horda cada turno");
s = pelea(["Cantor"]); c = s.combate; jugar(s, "hab3"); ok(9000 - s.vida < 120 && c.contra === 2, "Contrapunto: la horda pega menos");
for (const x of M.CANCIONES) { s = pelea(["Cantor", "Guerrero"]); c = s.combate; s.cancion = x.id; c.ritmo = 5; M.como(s, 1, () => { s.vida = 1000; s.energia = 0; }); r = jugar(s, "definitiva"); const h = M.heroeDe(s, 1), hc = M.combateDe(s, 1);
  const bien = { MARCHA: hc.furia === 3, BALADA: h.vida > 1000, HIMNO: M.combateDe(s, 0).himnoFin === 2, FORJA: h.energia > 0, REQUIEM: r.log[0].m.includes("Requiem"), COPLA: hc.critSeguro === 1 }[x.id]; ok(bien && M.combateDe(s, 0).ritmo === 0, `Gran Final de ${x.nombre}`); }
// ---------------- descripciones y migracion
for (const k of ["Cazadora", "Runista", "Cantor"]) { s = pelea([k]); ok(["don", "habilidad", "hab2", "hab3", "pas", "definitiva"].every((q) => { const d = M.descripcion(s, q); return d && d.texto && !/undefined|NaN/.test(JSON.stringify(d)); }), `descripciones de ${k}`); }
s = M.nuevaPartida("Mago", 1, false, false, ["Guerrero"].map((k) => ({ clase: k, control: "ia" }))); M.entrarPiso(s); M.nuevaHorda(s); s.version = 11;
[s, ...s.grupo].forEach((h) => { if (h) { delete h.tablilla; delete h.cancion; if (h._c) { delete h._c.trampas; delete h._c.ritmo; } } }); delete s.combate.trampas; delete s.combate.contra;
M.migrar(s); ok(s.version === 12 && Array.isArray(s.combate.trampas) && Array.isArray(s.tablilla), "una pelea guardada de la 0.12 se convierte"); M.activar(s, 0); M.accionJugador(s, "atacar", 0); M.jugarIA(s);
console.log(fallas ? `${fallas} fallas` : "todo bien");
