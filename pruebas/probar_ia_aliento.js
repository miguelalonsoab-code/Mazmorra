// 0.20: los companeros IA deciden esquivar cuando el dragon carga el aliento, en todos los pisos de dragon. Uso: node pruebas/probar_ia_aliento.js
const { M } = require("./simular_motor.js"); let mal = 0;
for (const [piso, cargando, espera] of [[5, 1, true], [10, 1, true], [15, 1, true], [10, 0, false]]) {
  let esquivan = 0; const N = 200;
  for (let k = 0; k < N; k++) {
    const s = M.nuevaPartida("Mago", 1, false, false, [{ clase: "Paladin", control: "ia" }]); s.abismo = piso > 5; s.piso = piso; M.entrarPiso(s); s.oferta = null; s.horda = 0; M.nuevaHorda(s); s.combate.cargando = cargando;
    M.como(s, 1, () => { if (M.iaAccion(s) === "esquivar") esquivan++; });
  }
  const ok = esquivan === (espera ? N : 0); if (!ok) mal++; console.log(`${ok ? "OK   " : "FALLA"} piso ${piso}, ${cargando ? "con" : "sin"} aliento cargado: deciden esquivar ${esquivan} de ${N}`);
}
process.exit(mal ? 1 : 0);
