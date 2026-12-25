// Juega partidas completas con la IA del motor para probar el balance sin pantalla.
// Uso: node pruebas/simular_motor.js [partidas] [grupo]
//   grupo: cuantos heroes [1 = solitario, 2 a 5 = cooperativo con companeros al azar]
// 0.12: la IA vive en el motor [M.iaAccion, M.iaCofre, M.iaTienda...] y es la misma que juega
// a los companeros del grupo en la web.
const fs = require("fs"), vm = require("vm"), path = require("path");
const raiz = path.join(__dirname, "..");
const ctx = { window: {}, console, Math };
vm.createContext(ctx);
for (const f of ["js/datos.js", "js/motor.js"]) vm.runInContext(fs.readFileSync(path.join(raiz, f), "utf8"), ctx);
const M = ctx.window.MD_MOTOR;
const N = +process.argv[2] || 300;
const GRUPO = +process.argv[3] || 1;
const GUARDIAN = 0.5;
const stats = { atascadas: 0, guardian: 0, eventos: {} };

/* companeros: lista de clases [o null para jugar solo] */
function jugar(clase, dif, abismo = false, conLogros = false, companeros = null) {
  if (!conLogros) M.usarColeccion(null);
  const lista = typeof companeros === "string" ? [companeros] : companeros || [];
  const s = M.nuevaPartida(clase, dif, false, false, lista.map((k) => ({ clase: k, control: "ia" })));
  const n = M.nGrupo(s);
  const cada = (fn) => { for (let i = 0; i < n; i++) M.como(s, i, () => fn(i)); };
  const gastar = () => cada(() => { while (s.puntosPendientes > 0) M.iaGastarPunto(s); });
  let acciones = 0;
  while (acciones < 6000) {
    let tp = 0;
    for (let i = 0; i < n && !tp; i++) M.como(s, i, () => { tp = M.talentoPendiente(s); if (tp) M.elegirTalento(s, tp, 1 + (Math.random() < 0.5)); });
    if (tp) continue;
    if (s.escena === "intro_piso") M.salirIntro(s);
    else if (s.escena === "contrato") M.decidirContrato(s, true);
    else if (s.escena === "guardian") { const si = Math.random() < GUARDIAN; stats.guardian += si; M.decidirGuardian(s, si); }
    else if (s.escena === "evento" || s.escena === "cofre") {
      // cada heroe con algo pendiente da un paso [como el .bat: un objeto o un evento por vez]
      let hizo = false;
      for (let i = 0; i < n && !hizo && !s.combate; i++) M.como(s, i, () => {
        const e = M.escenaDe(s);
        if (e === "cofre") { M.iaCofre(s); hizo = true; }
        else if (e === "evento") {
          const ev = s.evento;
          stats.eventos[ev.tipo] = (stats.eventos[ev.tipo] || 0) + 1;
          if (ev.tipo === "nell") { M.comprarNell(s, "pocion"); M.cerrarEvento(s); }
          else if (ev.hecho) M.cerrarEvento(s);
          else { M.resolverEvento(s, ev.tipo === "altar" && s.vida < s.vidaMax * 0.6 ? "no" : "si"); if (s.evento && M.escenaDe(s) === "evento") M.cerrarEvento(s); }
          hizo = true;
        }
      });
      if (!hizo && !s.combate) throw new Error("escena sin nadie pendiente " + s.escena);
    }
    else if (s.escena === "entre_hordas") { cada(() => { if (s.vida < s.vidaMax * 0.5) M.pocionPasillo(s); }); M.nuevaHorda(s); }
    else if (s.escena === "combate") {
      acciones++;
      const r = M.jugarIA(s, () => true);
      if (r.fin === "derrota") return { gana: false, piso: s.piso, nivel: s.nivel };
      if (!s.combate && s.escena === "combate") throw new Error("combate sin estado");
      if (r.fin === "victoria_final") { if (!abismo) return { gana: true, piso: 5, nivel: s.nivel }; M.descenderAbismo(s); continue; }
      gastar();
    } else if (s.escena === "tienda") {
      cada(() => M.iaTienda(s));
      if (abismo && s.piso >= 40) return { gana: true, piso: s.piso, nivel: s.nivel };
      cada(() => M.avanzarPiso(s));
    } else throw new Error("escena desconocida " + s.escena);
  }
  stats.atascadas++; return { gana: false, atascada: true, piso: s.piso, nivel: s.nivel };
}
module.exports = { jugar, M, stats, D: ctx.window.MD_DATOS };

if (require.main === module) {
  const companeros = () => Array.from({ length: GRUPO - 1 }, () => M.CLASES[Math.floor(Math.random() * M.CLASES.length)]);
  for (const dif of [1, 2]) {
    console.log(`Dificultad ${M.DIFICULTAD[dif].nombre}${GRUPO > 1 ? ` | grupo de ${GRUPO}` : ""}:`);
    for (const c of M.CLASES) {
      const res = Array.from({ length: N }, () => jugar(c, dif, false, false, companeros()));
      const g = res.filter((r) => r.gana).length / N * 100;
      const nv = res.reduce((a, r) => a + r.nivel, 0) / N;
      console.log(`  ${c.padEnd(10)} gana ${g.toFixed(1).padStart(5)}%   nivel final medio ${nv.toFixed(1)}`);
    }
  }
  for (const dif of [1, 2, 3]) for (const c of M.CLASES) {
    const res = Array.from({ length: Math.min(N, 40) }, () => jugar(c, dif, true, false, companeros()));
    const pisos = res.map((r) => r.piso).sort((a, b) => a - b);
    console.log(`  Abismo ${M.DIFICULTAD[dif].nombre.padEnd(9)} ${c.padEnd(10)} piso mediano ${pisos[pisos.length >> 1]}  maximo ${pisos[pisos.length - 1]}`);
  }
  M.usarColeccion(null);
  for (let i = 0; i < 40; i++) jugar(M.CLASES[i % M.CLASES.length], 2, true, true, companeros());
  const col = M.contarColeccion();
  console.log(`Coleccion: codice ${col.codice}/${col.codiceTotal}, bestiario ${col.bes}/${col.besTotal}, paginas ${col.paginas}/15, logros ${Object.keys(M.coleccion().logros).join(",")}, records ${JSON.stringify(M.coleccion().records)}`);
  console.log("Peleas sin fin [curacion > dano]:", stats.atascadas);
  console.log("Guardian aceptado:", stats.guardian, "| Eventos:", JSON.stringify(stats.eventos));
}
