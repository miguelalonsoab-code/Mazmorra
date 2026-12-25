"""0.18a: Silencio del Chaman, igual que :intentar_silencio del .bat [cfg_prob_silencio]. Se aplica una vez sobre la 0.17."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:110]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)

parche("js/motor.js", [
 ('"venPjAcum", "pjAturdido", "golpeFurtivo", "egida",', '"venPjAcum", "pjAturdido", "pjSilencio", "golpeFurtivo", "egida",'),
 ("venPjAcum: 0, pjAturdido: 0, golpeFurtivo: 1,", "venPjAcum: 0, pjAturdido: 0, pjSilencio: 0, golpeFurtivo: 1,"),
 ("aturdido: !!hc.pjAturdido, veneno:", "aturdido: !!hc.pjAturdido, silenciado: !!hc.pjSilencio, veneno:"),
 # silenciado: ni activas ni definitiva; atacar, esquivar y objetos siguen
 ("return s.nivel >= 3 && s.defR >= 1 && s.combate.defCd <= 0 && s.energia >= s.costoDef; }", "return s.nivel >= 3 && s.defR >= 1 && s.combate.defCd <= 0 && !s.combate.pjSilencio && s.energia >= s.costoDef; }"),
 ("if (!c || s.a2R < 1 || c.a2Cd > 0 || c.pjAturdido) return false;", "if (!c || s.a2R < 1 || c.a2Cd > 0 || c.pjAturdido || c.pjSilencio) return false;"),
 ("if (!c || s.a3R < 1 || c.a3Cd > 0 || c.pjAturdido) return false;", "if (!c || s.a3R < 1 || c.a3Cd > 0 || c.pjAturdido || c.pjSilencio) return false;"),
 ("    if (s.combate.pjAturdido) return false;\n    if (s.clase === \"Berserker\") return s.vida > costoSalvaje(s);", "    if (s.combate.pjAturdido || s.combate.pjSilencio) return false;\n    if (s.clase === \"Berserker\") return s.vida > costoSalvaje(s);"),
 ("      else if (cd > 0) estado = `lista en", "      else if (c.pjSilencio) estado = \"silenciado este turno\";\n      else if (cd > 0) estado = `lista en"),
 ("    let opc = [];\n    if (/^(habilidad|hab2|hab3|definitiva):/.test(accion)) {", "    let opc = [];\n    if (c.pjSilencio && /^(habilidad|hab2|hab3|definitiva)/.test(accion)) return { log: [{ t: \"info\", m: \"Estas SILENCIADO: este turno solo puedes atacar, esquivar o usar objetos.\" }], sinTurno: true };\n    if (/^(habilidad|hab2|hab3|definitiva):/.test(accion)) {"),
 # dura un turno: se limpia al cerrar la ronda, antes de que la horda pueda volver a lanzarlo
 ("    const c = s.combate;\n    if (c.furia > 0) c.furia -= 1;\n    if (c.sed > 0)", "    const c = s.combate;\n    c.pjSilencio = 0;\n    if (c.furia > 0) c.furia -= 1;\n    if (c.sed > 0)"),
 ("c.circulo = null; c.pjAturdido = 0; c.venenoPj = 0;", "c.circulo = null; c.pjAturdido = 0; c.pjSilencio = 0; c.venenoPj = 0;"),
 ("      c.enemigos.filter((e) => e.hp > 0 && e.tipo === \"N\").forEach((nigro) => {", "      if (nCham && pd(s) >= 3) intentarSilencio(s, log);\n      c.enemigos.filter((e) => e.hp > 0 && e.tipo === \"N\").forEach((nigro) => {"),
 ("  function turnoDragon(s, log) {", '''  /* Chamanes desde el piso 3 [:intentar_silencio del .bat]: un heroe se queda un turno sin habilidades ni definitiva */
  function intentarSilencio(s, log) {
    if (!pct(cfg("prob_silencio"))) return;
    conHeroe(s, alAzarGrupo(s), () => {
      if (armadura(s, "casco", "LUCIDEZ")) log.push({ t: "info", m: "El Chaman intenta silenciarte, pero tu casco te mantiene lucido." });
      else if (s.itm.claro) log.push({ t: "info", m: "El Chaman intenta silenciarte, pero tu Sello de Claridad lo impide." });
      else {
        s.combate.pjSilencio = 1;
        fxHorda(s, "silencia", vivos(s).find((e) => e.tipo === "C"), activoDe(s));
        log.push({ t: "malo", m: "El Chaman lanza SILENCIO: tu proximo turno no podras usar habilidades." });
      }
    });
  }

  function turnoDragon(s, log) {'''),
])
parche("js/ui.js", [
 ("      if (h.aturdido) est.push(\"aturdido\");", "      if (h.aturdido) est.push(\"aturdido\");\n      if (h.silenciado) est.push(\"silenciado\");"),
 ("      if (c.pjAturdido) est.push(\"Aturdido: pierdes este turno\");", "      if (c.pjAturdido) est.push(\"Aturdido: pierdes este turno\");\n      if (c.pjSilencio) est.push(\"Silenciado: este turno sin habilidades\");"),
 ("if (e.tipo === \"C\") etq.push(\"cura a la horda\");", "if (e.tipo === \"C\") etq.push(s.combate && ((s.piso - 1) % 5) + 1 >= 3 ? \"cura y puede silenciarte\" : \"cura a la horda\");"),
])
