"""Web 0.8 (igual que el .bat v7.2): estados acumulables.
Veneno y quemado se separan; sangrado por enemigo con acumulaciones que bajan si dejas de golpear;
escarcha que resta dano a la horda y la deja hecha hielo; veneno acumulable sobre ti."""
import sys

p = sys.argv[1]
s = open(p, encoding="utf-8").read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    s = s.replace(old, new)


rep("const VERSION_ESTADO = 6;", "const VERSION_ESTADO = 7;")

# ---------------------------------------------------------------- migracion
rep("""    s.version = 6;
    recalcular(s);""", """    if (s.version < 7 && s.combate) {
      const c = s.combate;
      c.venAcum = c.veneno > 0 ? 1 : 0;
      c.quemado = 0; c.queAcum = 0; c.hielo = 0; c.hieloF = 0; c.hieloRoto = 0;
      c.venPjAcum = c.venenoPj > 0 ? 1 : 0;
      c.enemigos.forEach((e) => { e.sang = e.sang > 0 ? 1 : 0; e.sangF = 0; });
    }
    s.version = 7;
    recalcular(s);""")

# ---------------------------------------------------------------- textos de runas
rep("SANG: `sangrado ${v} por turno, 3 turnos`",
    "SANG: `sangrado ${v} por acumulacion, se acumula al golpear seguido`")
rep("ESCAR: `${v}% de aturdir a la horda`", "ESCAR: `${v}% de escarchar a la horda`")

# ---------------------------------------------------------------- estado del combate
rep("furia: 0, sed: 0, defCd: 0, veneno: 0, aturdido: 0, inmuneAturdir: 0,\n      venenoPj: 0,",
    "furia: 0, sed: 0, defCd: 0, veneno: 0, venAcum: 0, quemado: 0, queAcum: 0, aturdido: 0, inmuneAturdir: 0,\n"
    "      hielo: 0, hieloF: 0, hieloRoto: 0, venPjAcum: 0,\n      venenoPj: 0,")
rep("desarme: 0, sang: 0, afijo: null", "desarme: 0, sang: 0, sangF: 0, afijo: null", 4)

# ---------------------------------------------------------------- ayudantes
rep("""  function aturdirHorda(s, turnos, forzar, log) {""", """  /* Estados acumulables: si en la horda hay un jefe, los topes quedan a la mitad */
  const hayJefe = (s) => vivos(s).some(esJefe);
  const topeHorda = (s, nombre) => (hayJefe(s) ? div(cfg("tope_" + nombre) + 1, 2) : cfg("tope_" + nombre));
  const topeSangrado = (e) => (esJefe(e) ? div(cfg("tope_sangrado") + 1, 2) : cfg("tope_sangrado"));
  function envenenarHorda(s, n, log, texto) {
    const c = s.combate;
    c.venAcum = Math.min(topeHorda(s, "veneno"), c.venAcum + n);
    c.veneno = cfg("dur_veneno");
    if (texto) log.push({ t: "bien", m: texto.replace("{n}", c.venAcum).replace("{d}", c.venAcum * cfg("dano_veneno")) });
  }
  function quemarHorda(s, n, turnos, log, texto) {
    const c = s.combate;
    c.queAcum = Math.min(topeHorda(s, "quemado"), c.queAcum + n);
    c.quemado = Math.max(c.quemado, turnos);
    if (texto) log.push({ t: "bien", m: texto.replace("{n}", c.queAcum).replace("{d}", c.queAcum * cfg("dano_quemado")) });
  }
  function sangrar(s, e, valor, n) {
    const c = s.combate;
    if (e.hp <= 0) return;
    e.sang = Math.min(topeSangrado(e), (e.sang || 0) + n);
    e.sangF = 1;
    c.sangVal = Math.max(c.sangVal, valor);
  }
  /* Hecho hielo: la horda pierde un turno y tu proximo golpe hace mas dano */
  function hechaHielo(s, log) {
    const c = s.combate;
    c.hielo = 0; c.hieloF = 0; c.hieloRoto = 2;
    log.push({ t: "bien", m: `La horda queda hecha hielo: tu proximo golpe hace +${cfg("hielo_bono")}%.` });
  }
  function escarchar(s, n, log) {
    const c = s.combate;
    if (pd(s) === 5) { log.push({ t: "info", m: "El calor de Ashkar derrite la escarcha." }); return; }
    c.hielo = Math.min(topeHorda(s, "hielo"), c.hielo + n);
    c.hieloF = 1;
    if (c.hielo >= cfg("tope_hielo")) { hechaHielo(s, log); aturdirHorda(s, 1, true, log); }
    else log.push({ t: "bien", m: `Escarcha x${c.hielo}: la horda pega ${c.hielo * cfg("hielo_red")}% menos.` });
  }

  function aturdirHorda(s, turnos, forzar, log) {""")

# ---------------------------------------------------------------- runas del arma
rep("""        case "SANG": if (e.hp > 0) { e.sang = 3; c.sangVal = Math.max(c.sangVal, v); log.push({ t: "bien", m: `${e.nombre} sangra ${v} por turno.` }); } break;""",
    """        case "SANG": if (e.hp > 0) { sangrar(s, e, v, 1); log.push({ t: "bien", m: `${e.nombre} sangra x${e.sang}: ${c.sangVal * e.sang} por turno.` }); } break;""")
rep("""        case "IGNEO": if (pct(v)) { c.veneno = Math.max(c.veneno, 2); log.push({ t: "bien", m: "Igneo: la horda arde 2 turnos." }); } break;""",
    """        case "IGNEO": if (pct(v)) quemarHorda(s, 1, cfg("dur_quemado"), log, "Igneo: la horda arde x{n}, {d} por turno."); break;""")
rep("""        case "ESCAR": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) { log.push({ t: "bien", m: "Escarcha: el hielo se extiende." }); aturdirHorda(s, 1, false, log); } break;""",
    """        case "ESCAR": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) escarchar(s, 1, log); break;""")
rep("""          if (s.clase === "Mago" && c.veneno > 0) p *= 2;""", """          if (s.clase === "Mago" && c.queAcum > 0) p *= 2;""")
rep("""    vivos(s).forEach((e) => { e.sang = 3; });
    c.sangVal = Math.max(c.sangVal, valor);
    log.push({ t: "combo", m: texto.replace("{v}", c.sangVal) });""",
    """    vivos(s).forEach((e) => sangrar(s, e, valor, 1));
    log.push({ t: "combo", m: texto.replace("{v}", c.sangVal) });""")

# ---------------------------------------------------------------- habilidades
rep("""      c.veneno = s.fragmento ? 4 : 3;
      log.unshift({ t: "yo", m: `Lluvia de Meteoros: ${d} de dano a toda la horda, que arde ${c.veneno} turnos.` });""",
    """      quemarHorda(s, s.fragmento ? 3 : 2, cfg("dur_quemado") + (s.fragmento ? 1 : 0), log);
      log.unshift({ t: "yo", m: `Lluvia de Meteoros: ${d} de dano a toda la horda, que arde x${c.queAcum}: ${c.queAcum * cfg("dano_quemado")} por turno.` });""")
rep("""      c.veneno = 3;
      s.oro += robo;
      log.unshift({ t: "yo", m: `Danza de Dagas: ${d} a toda la horda, la envenenas y robas ${robo} de oro.` });
      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por turno.");""",
    """      envenenarHorda(s, 2, log);
      s.oro += robo;
      log.unshift({ t: "yo", m: `Danza de Dagas: ${d} a toda la horda, veneno x${c.venAcum} [${c.venAcum * cfg("dano_veneno")} por turno] y robas ${robo} de oro.` });
      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por acumulacion.");""")
rep("""      log.unshift({ t: "yo", m: `Congelar: ${d} de dano a toda la horda.` });
      aturdirHorda(s, s.corona ? 3 : 2, true, log);""",
    """      log.unshift({ t: "yo", m: `Congelar: ${d} de dano a toda la horda.` });
      aturdirHorda(s, s.corona ? 3 : 2, true, log);
      if (pd(s) !== 5 && !hayJefe(s)) hechaHielo(s, log);""")
rep("""      if (c.veneno > 0) { umbral += cfg("combo_asesinato"); log.push({ t: "combo", m: "Combo: el veneno debilita a tu presa." }); }""",
    """      if (c.venAcum > 0) { umbral += cfg("combo_asesinato"); log.push({ t: "combo", m: "Combo: el veneno debilita a tu presa." }); }""")
rep("""          if (c.veneno < 2) c.veneno = 2;
          log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde 2 turnos.` });""",
    """          quemarHorda(s, 1, cfg("dur_quemado"), log);
          log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde x${c.queAcum}.` });""")
rep("""        if (c.veneno < 2) c.veneno = 2;
        log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde 2 turnos.` });""",
    """        quemarHorda(s, 1, cfg("dur_quemado"), log);
        log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde x${c.queAcum}.` });""")

# ---------------------------------------------------------------- antidotos
rep("""      c.venenoPj = 0;
      log.push({ t: "bien", m: "Bebes el Antidoto: el veneno desaparece." });""",
    """      c.venenoPj = 0; c.venPjAcum = 0;
      log.push({ t: "bien", m: "Bebes el Antidoto: el veneno desaparece." });""")
rep("""case "A_PURGA": c.venenoPj = 0; ganarEnergia""", """case "A_PURGA": c.venenoPj = 0; c.venPjAcum = 0; ganarEnergia""")

# ---------------------------------------------------------------- dano: hielo roto
rep("""    if (origen !== "estado" && origen !== "compa" && valorDe(s, "EJECUT") && div(e.hp * 100, e.max) < 30) d = div(d * (100 + valorDe(s, "EJECUT")), 100);""",
    """    if (origen !== "estado" && origen !== "compa" && valorDe(s, "EJECUT") && div(e.hp * 100, e.max) < 30) d = div(d * (100 + valorDe(s, "EJECUT")), 100);
    if (origen !== "estado" && origen !== "compa" && s.combate && s.combate.hieloRoto === 1) d = div(d * (100 + cfg("hielo_bono")), 100);""")

# ---------------------------------------------------------------- fin de turno
rep("""    // Sangrado de cada enemigo
    let hubo = false;
    vivos(s).forEach((e) => { if (e.sang > 0) { danar(s, e, c.sangVal, log, "estado"); e.sang -= 1; hubo = true; } });
    if (hubo) log.push({ t: "bien", m: `Sangrado: ${c.sangVal} de dano a quien sangra.` });
    // Veneno o fuego sobre la horda
    if (c.veneno > 0 && vivos(s).length) {
      c.veneno -= 1;
      vivos(s).forEach((e) => danar(s, e, cfg("dano_veneno"), log, "estado"));
      log.push({ t: "bien", m: `Veneno y fuego: ${cfg("dano_veneno")} de dano a cada enemigo.` });
    }
""", """    // Sangrado de cada enemigo: si no lo golpeaste este turno, pierde una acumulacion
    let hubo = 0;
    vivos(s).forEach((e) => {
      if (e.sang > 0) {
        hubo += danar(s, e, c.sangVal * e.sang, log, "estado");
        if (e.sangF) e.sangF = 0; else e.sang -= 1;
      }
    });
    if (hubo) log.push({ t: "bien", m: `Sangrado: la horda pierde ${hubo} HP en total.` });
    // Veneno y quemado sobre la horda, cada uno con sus acumulaciones
    if (c.veneno > 0 && c.venAcum > 0 && vivos(s).length) {
      const d = cfg("dano_veneno") * c.venAcum;
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      log.push({ t: "bien", m: `Veneno x${c.venAcum}: ${d} de dano a cada enemigo.` });
      c.veneno -= 1;
      if (c.veneno === 0) c.venAcum = 0;
    }
    if (c.quemado > 0 && c.queAcum > 0 && vivos(s).length) {
      const d = cfg("dano_quemado") * c.queAcum;
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      log.push({ t: "bien", m: `Fuego x${c.queAcum}: ${d} de dano a cada enemigo.` });
      c.quemado -= 1;
      if (c.quemado === 0) c.queAcum = 0;
    }
    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion
    if (c.hieloF) c.hieloF = 0; else if (c.hielo > 0) c.hielo -= 1;
    if (c.hieloRoto > 0) c.hieloRoto -= 1;
""")

rep("""    if (c.venenoPj > 0) {
      c.venenoPj -= 1;
      s.vida -= cfg("veneno_jugador");
      log.push({ t: "malo", m: `El veneno te quita ${cfg("veneno_jugador")} HP.`, pj: cfg("veneno_jugador") });
    }""", """    if (c.venenoPj > 0) {
      const n = Math.max(1, c.venPjAcum || 0);
      const d = cfg("veneno_jugador") * n;
      c.venenoPj -= 1;
      if (c.venenoPj === 0) c.venPjAcum = 0;
      s.vida -= d;
      log.push({ t: "malo", m: `El veneno x${n} te quita ${d} HP.`, pj: d });
    }""")

# ---------------------------------------------------------------- turno de la horda
rep("""    let dano = 0;
    if (fis > 0) dano = Math.max(2, fis - s.defensa);""", """    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {
      const f = 100 - c.hielo * cfg("hielo_red");
      fis = div(fis * f, 100); arq = div(arq * f, 100); cFis = div(cFis * f, 100); cArq = div(cArq * f, 100);
    }
    let dano = 0;
    if (fis > 0) dano = Math.max(2, fis - s.defensa);""")
rep("""        if (c.veneno > 0 && pct(cfg("prob_limpiar"))) { c.veneno = 0; log.push({ t: "enemigo", m: "El Chaman purifica a la horda: el veneno desaparece." }); }""",
    """        if ((c.venAcum > 0 || c.queAcum > 0) && pct(cfg("prob_limpiar"))) {
          const q = cfg("chaman_limpia");
          c.venAcum = Math.max(0, c.venAcum - q); c.queAcum = Math.max(0, c.queAcum - q);
          if (!c.venAcum) c.veneno = 0;
          if (!c.queAcum) c.quemado = 0;
          log.push({ t: "enemigo", m: `El Chaman purifica a la horda: quita ${q} acumulaciones de veneno y de fuego.` });
        }""")
rep("""      if (p.hab_piso === "V" && nBase && c.venenoPj <= 0 && pct(cfg("prob_envenenar"))) {
        if (inmuneVeneno) log.push({ t: "info", m: `Un ${p.tipo_en} intenta envenenarte, pero estas protegido.` });
        else { c.venenoPj = 3; log.push({ t: "malo", m: `Un ${p.tipo_en} te envenena: pierdes ${cfg("veneno_jugador")} HP por turno durante 3 turnos.` }); }""",
    """      if (p.hab_piso === "V" && nBase && pct(cfg("prob_envenenar"))) {
        if (inmuneVeneno) log.push({ t: "info", m: `Un ${p.tipo_en} intenta envenenarte, pero estas protegido.` });
        else {
          c.venPjAcum = Math.min(cfg("tope_veneno_pj"), (c.venPjAcum || 0) + 1);
          c.venenoPj = 3;
          log.push({ t: "malo", m: `Un ${p.tipo_en} te envenena [x${c.venPjAcum}]: pierdes ${c.venPjAcum * cfg("veneno_jugador")} HP por turno durante 3 turnos.` });
        }""")

# ---------------------------------------------------------------- textos
rep('habTxt: "Dano a toda la horda y la quema 3 turnos."', 'habTxt: "Dano a toda la horda y le suma fuego, que se acumula."')
rep('defTxt: "Dano a toda la horda y pierde 2 turnos."', 'defTxt: "Dano a toda la horda, pierde 2 turnos y queda hecha hielo."')
rep('habTxt: "Dano a toda la horda, la envenena y robas oro."', 'habTxt: "Dano a toda la horda, veneno que se acumula y robas oro."')
rep('"Combo: el Torbellino desgarra a la horda, que sangra {v} por turno."', '"Combo: el Torbellino desgarra a la horda, que sangra {v} por acumulacion."')

open(p, "w", encoding="utf-8").write(s)
print("motor 0.8 listo")
