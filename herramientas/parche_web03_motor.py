"""Parche del motor web 0.2 -> 0.3: talentos, Corona, Fragmento, eventos de pasillo,
contratos, Guardian, Mimic, botin de horda, ultimo golpe, Huesos Rotos, combo del Guerrero.
Cada reemplazo exige un numero exacto de coincidencias para no tocar lo que no es."""
import sys

RUTA = "js/motor.js"
s = open(RUTA, encoding="utf-8").read()


def rep(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    s = s.replace(viejo, nuevo)


rep(" * 0.2: runas de equipo,", " * 0.3: talentos, Corona y Fragmento, eventos de pasillo, contratos, Guardian y Mimic.\n * 0.2: runas de equipo,")
rep("const VERSION_ESTADO = 2;", "const VERSION_ESTADO = 3;")

# ---------------------------------------------------------------- estado nuevo
rep("""      forjas: 0,
      piso: 1, horda: 0, hordasTotal: 0,""", """      forjas: 0,
      talentos: { 3: 0, 5: 0, 7: 0 },
      corona: false, fragmento: false, escama: false,
      bonusAtk: 0, bonusDef: 0, bonusVida: 0,
      contrato: null, oferta: null, runaActiva: null, evento: null,
      piso: 1, horda: 0, hordasTotal: 0,""")

rep("""      s.version = 2;
    }
    recalcular(s);""", """      s.version = 2;
    }
    if (s.version < 3) {
      Object.assign(s, { talentos: { 3: 0, 5: 0, 7: 0 }, corona: false, fragmento: false, escama: false,
        bonusAtk: 0, bonusDef: 0, bonusVida: 0, contrato: null, oferta: null, runaActiva: null, evento: null });
      if (s.cofre && !s.cofre.volver) s.cofre.volver = "tienda";
      if (s.combate && s.combate.extra === undefined) s.combate.extra = null;
      s.version = 3;
    }
    recalcular(s);""")

# ---------------------------------------------------------------- talentos en las estadisticas
rep("""  function recalcular(s) {
    const b = T["base6_" + s.clase].split(" ").map(Number);""", """  /* Talentos de nivel 3, 5 y 7: "COD valor Nombre: texto" en tal_<Clase>_<nivel>_<1|2> */
  function talento(clase, n, k) {
    const v = T[`tal_${clase}_${n}_${k}`];
    if (!v) return null;
    const p = v.split(" ");
    return { cod: p[0], val: +p[1], texto: p.slice(2).join(" ") };
  }
  function sumarTalentos(s) {
    const t = { VIDA: 0, ATK: 0, DEF: 0, CRIT: 0, ENMAX: 0, GANA: 0, HABCOSTO: 0, ESQ: 0, HABDMG: 0, ENFR: 0, ROBO: 0 };
    [3, 5, 7].forEach((n) => {
      const k = s.talentos && s.talentos[n];
      const tl = k ? talento(s.clase, n, k) : null;
      if (tl && t[tl.cod] !== undefined) t[tl.cod] += tl.val;
    });
    return t;
  }
  function talentoPendiente(s) {
    return [3, 5, 7].find((n) => s.nivel >= n && !s.talentos[n]) || 0;
  }
  function elegirTalento(s, n, k) {
    if (talentoPendiente(s) !== n || (k !== 1 && k !== 2)) return false;
    s.talentos[n] = k;
    const antes = s.vidaMax;
    recalcular(s);
    if (s.vidaMax > antes) s.vida += s.vidaMax - antes;
    return true;
  }

  function recalcular(s) {
    const b = T["base6_" + s.clase].split(" ").map(Number);""")

rep("""    s.itm = itm;
    const a = atributos(s, itm);""", """    s.itm = itm;
    const tal = sumarTalentos(s);
    s.tal = { habdmg: tal.HABDMG, enfr: tal.ENFR, robo: tal.ROBO + itm.robo };
    const a = atributos(s, itm);""")
rep("""    s.vidaMax = b[0] + a.fue * cfg("vida_por_fue") + itm.vida + acc(s, "CVIDA");
    s.ataque = b[1] + s.arma.dano + principal + itm.atk + acc(s, "RFUERZA");
    s.defensa = b[2] + s.casco.def + s.pechera.def + s.botas.def + div(a.agi, cfg("def_por_agi")) + itm.def;
    s.critico = b[4] + div(a.agi, cfg("crit_por_agi")) + itm.crit + acc(s, "RCAZADOR") + valorDe(s, "LETAL");
    s.energiaMax = s.clase === "Berserker" ? 100 : b[3] + a.int * cfg("en_por_int");
    s.costoHab = cfg("hab_" + s.clase);
    if (itm.foco) s.costoHab = div(s.costoHab * (100 - cfg("foco_pct")), 100);
    s.costoDef = cfg("def_" + s.clase);
    s.ganaAtk = cfg("engana_" + s.clase);
    s.probEsquiva = D.clases[s.clase].prob_esquiva + armadura(s, "botas", "EVASION");""",
    """    s.vidaMax = b[0] + a.fue * cfg("vida_por_fue") + itm.vida + acc(s, "CVIDA") + tal.VIDA + (s.bonusVida || 0);
    s.ataque = b[1] + s.arma.dano + principal + itm.atk + acc(s, "RFUERZA") + tal.ATK + (s.bonusAtk || 0);
    s.defensa = b[2] + s.casco.def + s.pechera.def + s.botas.def + div(a.agi, cfg("def_por_agi")) + itm.def + tal.DEF + (s.bonusDef || 0);
    s.critico = b[4] + div(a.agi, cfg("crit_por_agi")) + itm.crit + acc(s, "RCAZADOR") + valorDe(s, "LETAL") + tal.CRIT;
    s.energiaMax = s.clase === "Berserker" ? 100 : b[3] + a.int * cfg("en_por_int") + tal.ENMAX;
    s.costoHab = cfg("hab_" + s.clase) - tal.HABCOSTO;
    if (s.fragmento && s.clase === "Mago") s.costoHab -= 15;
    if (itm.foco) s.costoHab = div(s.costoHab * (100 - cfg("foco_pct")), 100);
    s.costoHab = Math.max(0, s.costoHab);
    s.costoDef = cfg("def_" + s.clase);
    s.ganaAtk = cfg("engana_" + s.clase) + tal.GANA;
    s.probEsquiva = D.clases[s.clase].prob_esquiva + armadura(s, "botas", "EVASION") + tal.ESQ;""")

rep("""      desarmar: precio(s, cfg("desarme_oro")),
    };""", """      desarmar: precio(s, cfg("desarme_oro")),
      fragmento: precio(s, cfg("precio_fragmento")),
    };""")

# ---------------------------------------------------------------- contratos y Guardian al entrar al piso
rep("""  function entrarPiso(s) {
    s.horda = 0;
    s.hordasTotal = s.piso >= 5 ? 1 : s.piso >= 3 ? cfg("hordas_pisos_altos") : cfg("hordas_pisos_bajos");
    s.escena = "intro_piso";
  }""", """  const CONTRATOS = {
    1: "Cazador de Elites: derrota al menos 1 elite en este piso",
    2: "Sin Pociones: no bebas ninguna pocion en este piso",
    3: "Golpe Rapido: gana cada horda en {t} turnos o menos",
    4: "Intocable: termina el piso con mas del 50% de tu vida",
  };
  const textoContrato = (c) => CONTRATOS[c].replace("{t}", cfg("contrato_turnos"));

  function entrarPiso(s) {
    s.horda = 0;
    s.hordasTotal = s.piso >= 5 ? 1 : s.piso >= 3 ? cfg("hordas_pisos_altos") : cfg("hordas_pisos_bajos");
    s.contrato = null;
    s.registroPiso = { elites: 0, pociones: 0, lento: false };
    s.oferta = { contrato: 0, guardian: s.piso === 4 && !s.escama };
    if (s.piso < 5) {
      let c = azar(4) + 1;
      if (s.piso === 1 && c === 1) c = 2; // en el piso 1 no hay elites
      s.oferta.contrato = c;
      s.oferta.oro = cfg("contrato_oro_base") + s.piso * cfg("contrato_oro_piso");
    }
    s.escena = "intro_piso";
  }

  /* Despues del texto del piso: tablon del Gremio, cueva del Guardian y la primera horda */
  function salirIntro(s) {
    if (s.oferta && s.oferta.contrato) { s.escena = "contrato"; return []; }
    if (s.oferta && s.oferta.guardian) { s.escena = "guardian"; return []; }
    return nuevaHorda(s);
  }
  function decidirContrato(s, acepta) {
    if (acepta) s.contrato = { tipo: s.oferta.contrato, oro: s.oferta.oro, txt: textoContrato(s.oferta.contrato) };
    s.oferta.contrato = 0;
    return salirIntro(s);
  }
  function decidirGuardian(s, acepta) {
    s.oferta.guardian = false;
    return acepta ? nuevaHorda(s, "guardian") : nuevaHorda(s);
  }
  function evaluarContrato(s) {
    const k = s.contrato;
    if (!k) return null;
    const r = s.registroPiso;
    let ok = true;
    if (k.tipo === 1 && r.elites < 1) ok = false;
    if (k.tipo === 2 && r.pociones > 0) ok = false;
    if (k.tipo === 3 && r.lento) ok = false;
    if (k.tipo === 4 && div(s.vida * 100, s.vidaMax) <= 50) ok = false;
    if (ok) s.oro += k.oro;
    s.contrato = null;
    return { ok, txt: k.txt, oro: k.oro };
  }""")

# ---------------------------------------------------------------- hordas: Gorrash solo, Mimic, Guardian, runa del pasillo
rep("""  function nuevaHorda(s) {
    s.horda += 1;
    const p = datosPiso(s);
    const enemigos = [];
    const log = [];
    if (s.piso === 5) {""", """  function nuevaHorda(s, extra = null) {
    if (!extra) s.horda += 1;
    const p = datosPiso(s);
    let enemigos = [];
    const log = [];
    const m = multDif(s).enemigo;
    const solo = (tipo, nombre, spr, pv, pa) => {
      const hp = div(div(p.hp_base * m, 100) * pv, 100);
      return { tipo, nombre, hp, max: hp, atk: div(div(p.atk_base * m, 100) * pa, 100), spr,
        estados: { apunta: 0, guardia: 0 }, turnos: 0, desarme: 0, sang: 0, afijo: null };
    };
    if (extra === "mimic") {
      enemigos.push(solo("X", "Mimic", "M", cfg("mimic_vida"), cfg("mimic_atk")));
      log.push({ t: "jefe", m: "El cofre abre una boca llena de dientes: es un Mimic." });
    } else if (extra === "guardian") {
      enemigos.push(solo("W", "Guardian de la Cueva", "W", cfg("guardian_vida"), cfg("guardian_atk")));
      log.push({ t: "jefe", m: "El Guardian despierta. La reja con las runas de Thrain se abre sola." });
    } else if (s.piso === 5) {""")
rep("""      if (s.piso === 3 && s.horda === s.hordasTotal) {
        const m = multDif(s).enemigo;
        const hp = div(div(p.hp_base * m, 100) * cfg("jefe_vida"), 100);
        enemigos[0] = { tipo: "J", nombre: "Gorrash, Rey Orco", hp, max: hp, atk: div(div(p.atk_base * m, 100) * cfg("jefe_atk"), 100),
          spr: "RO", estados: {}, turnos: 0, desarme: 0, sang: 0, afijo: null };
        log.push({ t: "jefe", m: "Gorrash se levanta de su trono de huesos: \\"Otro enano perdido. Que bien.\\"" });
      }""", """      // La ultima horda del piso 3 es Gorrash solo: llama refuerzos cada 3 turnos
      if (s.piso === 3 && s.horda === s.hordasTotal) {
        enemigos = [solo("J", "Gorrash, Rey Orco", "RO", cfg("jefe_vida"), cfg("jefe_atk"))];
        log.push({ t: "jefe", m: "Gorrash se levanta de su trono de huesos: \\"Otro enano perdido. Que bien.\\"" });
      }""")
rep("""      hordaSil: 0, sangVal: 0, pjInmune: 0, espejo: 0, golpesBasicos: 0,
      log,
    };
    s.escena = "combate";""", """      hordaSil: 0, sangVal: 0, pjInmune: 0, espejo: 0, golpesBasicos: 0,
      extra, runa: s.runaActiva, runaTurnos: 0, invisible: 0,
      log,
    };
    const c = s.combate;
    if (c.runa === "DOBLE") c.runaTurnos = cfg("runa_doble_turnos");
    if (c.runa === "REGEN") c.runaTurnos = cfg("runa_regen_turnos");
    if (c.runa === "INVIS") c.invisible = 1;
    if (c.runa) log.push({ t: "bien", m: `La runa del pasillo despierta: ${{ DOBLE: "haces dano x2", REGEN: "te regeneras", INVIS: "la horda no te encuentra" }[c.runa]}.` });
    s.runaActiva = null;
    if (s.clase === "Berserker") s.energia = Math.max(s.energia, cfg("ira_inicial"));
    s.escena = "combate";""")
rep("""  const esJefe = (e) => e.tipo === "J" || e.tipo === "D";""", """  const esJefe = (e) => e.tipo === "J" || e.tipo === "D" || e.tipo === "W";""")

# ---------------------------------------------------------------- dano
rep("""  function modHab(s, d) { return div(d * (100 + (s.habR - 1) * cfg("hab_por_rango")), 100); }""",
    """  function modHab(s, d) {
    d = div(d * (100 + (s.habR - 1) * cfg("hab_por_rango")), 100);
    if (s.tal.habdmg) d = div(d * (100 + s.tal.habdmg), 100);
    return d;
  }""")
rep("""    if (c.furia > 0) d = div(d * 3, 2);
    if (s.clase === "Berserker" && s.vida > 0) {""", """    if (c.furia > 0) d = div(d * 3, 2);
    if (c.runa === "DOBLE" && c.runaTurnos > 0) d *= 2;
    if (s.clase === "Berserker" && s.vida > 0) {""")

# ---------------------------------------------------------------- ataque basico: robo de talentos, ultimo golpe, Huesos Rotos
rep("""      efectosArma(s, e, r, log);
      if (s.itm.robo) curar(s, Math.max(1, div(r * s.itm.robo, 100)), log, "Colmillo Vampirico");
      if (c.sed > 0) curar(s, div(r * cfg("sed"), 100), log, "Sed de Sangre");""", """      golpeDirecto(s, e, log);
      efectosArma(s, e, r, log);
      if (s.tal.robo) curar(s, Math.max(1, div(r * s.tal.robo, 100)), log, "Robo de vida");
      if (c.sed > 0) curar(s, div(r * cfg("sed"), 100), log, "Sed de Sangre");""")
rep("""        log.unshift({ t: "yo", m: `Esquivas y contraatacas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
        efectosArma(s, e, r, log);""", """        log.unshift({ t: "yo", m: `Esquivas y contraatacas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
        golpeDirecto(s, e, log);
        efectosArma(s, e, r, log);""")
rep("""  /* ------------------------------------------------------------ ACCIONES DEL JUGADOR */""", """  /* Despues de un ataque basico o un contraataque */
  function golpeDirecto(s, e, log) {
    const c = s.combate;
    if (c.fueCrit && s.piso === 2 && e.tipo === "B" && e.hp > 0) {
      e.desarme = Math.max(e.desarme, 1);
      log.push({ t: "bien", m: `Huesos Rotos: el critico desarma a ${e.nombre}, que pierde su proximo ataque.` });
    }
    if (e.hp <= 0) {
      const oro = cfg("ultimo_golpe_base") + s.piso * cfg("ultimo_golpe_piso");
      s.oro += oro;
      log.push({ t: "oro", m: `Ultimo golpe: +${oro} de oro.` });
    }
  }
  function sangrarHorda(s, valor, log, texto) {
    const c = s.combate;
    vivos(s).forEach((e) => { e.sang = 3; });
    c.sangVal = Math.max(c.sangVal, valor);
    log.push({ t: "combo", m: texto.replace("{v}", c.sangVal) });
  }

  /* ------------------------------------------------------------ ACCIONES DEL JUGADOR */""")

rep("""      s.pociones -= 1;
      curar(s, 50 + acc(s, "CALQUIMIA"), log, "Pocion");""", """      s.pociones -= 1;
      if (s.registroPiso) s.registroPiso.pociones += 1;
      curar(s, 50 + acc(s, "CALQUIMIA"), log, "Pocion");""")
rep("""      c.defCd = Math.max(2, cfg("def_enfriamiento") + 1 - s.itm.reloj);""",
    """      c.defCd = Math.max(2, cfg("def_enfriamiento") + 1 - s.itm.reloj - s.tal.enfr);""")

# ---------------------------------------------------------------- habilidades con Fragmento de Runa
rep("""      log.unshift({ t: "yo", m: `Golpe Salvaje: pagas ${costo} HP y golpeas a ${e.nombre} por ${r}.` });
      efectosArma(s, e, r, log);""", """      log.unshift({ t: "yo", m: `Golpe Salvaje: pagas ${costo} HP y golpeas a ${e.nombre} por ${r}.` });
      if (s.fragmento) {
        const otros = vivos(s).filter((x) => x !== e);
        if (otros.length) { otros.forEach((x) => danar(s, x, div(d, 2), log, "area")); log.push({ t: "combo", m: `Fragmento: el golpe alcanza al resto por ${div(d, 2)}.` }); }
      }
      efectosArma(s, e, r, log);""")
rep("""      curar(s, cura, log, "Martillo Sagrado");
      efectosArma(s, e, r, log, { martillo: true });""", """      curar(s, cura, log, "Martillo Sagrado");
      if (s.fragmento) { log.push({ t: "combo", m: "Fragmento: el martillo retumba sobre toda la horda." }); aturdirHorda(s, 1, false, log); }
      efectosArma(s, e, r, log, { martillo: true });""")
rep("""      log.unshift({ t: "yo", m: `Torbellino: golpeas a toda la horda por ${d}.` });
      aturdirHorda(s, 1, false, log);""", """      log.unshift({ t: "yo", m: `Torbellino: golpeas a toda la horda por ${d}.` });
      aturdirHorda(s, 1, false, log);
      if (c.furia > 0 || s.fragmento) sangrarHorda(s, cfg("combo_sangrado"), log, "Combo: el Torbellino desgarra a la horda, que sangra {v} por turno.");""")
rep("""      danarTodos(s, d, log);
      c.veneno = 3;
      log.unshift({ t: "yo", m: `Lluvia de Meteoros: ${d} de dano a toda la horda, que arde 3 turnos.` });""", """      danarTodos(s, d, log);
      c.veneno = s.fragmento ? 4 : 3;
      log.unshift({ t: "yo", m: `Lluvia de Meteoros: ${d} de dano a toda la horda, que arde ${c.veneno} turnos.` });""")
rep("""      log.unshift({ t: "yo", m: `Danza de Dagas: ${d} a toda la horda, la envenenas y robas ${robo} de oro.` });""",
    """      log.unshift({ t: "yo", m: `Danza de Dagas: ${d} a toda la horda, la envenenas y robas ${robo} de oro.` });
      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por turno.");""")

# ---------------------------------------------------------------- definitivas con Corona Runica
rep("""      c.furia = 4;
      const d = modDef(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Grito de Guerra: golpeas a toda la horda por ${d}. Tu dano sube x1.5 durante 3 turnos.` });""",
    """      c.furia = s.corona ? 6 : 4;
      const d = modDef(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Grito de Guerra: golpeas a toda la horda por ${d}. Tu dano sube x1.5 durante ${c.furia - 1} turnos.` });
      if (s.corona) curar(s, div(s.vidaMax * 20, 100), log, "Corona Runica");""")
rep("""      log.unshift({ t: "yo", m: `Congelar: ${d} de dano a toda la horda.` });
      aturdirHorda(s, 2, true, log);""", """      log.unshift({ t: "yo", m: `Congelar: ${d} de dano a toda la horda.` });
      aturdirHorda(s, s.corona ? 3 : 2, true, log);""")
rep("""      log.unshift({ t: "yo", m: `Juicio Divino: la luz cae sobre la horda por ${d}.` });
      curar(s, cura, log, "Juicio Divino");""", """      log.unshift({ t: "yo", m: `Juicio Divino: la luz cae sobre la horda por ${d}.` });
      if (s.corona) aturdirHorda(s, 1, true, log);
      curar(s, cura, log, "Juicio Divino");""")
rep("""      c.sed = 4;""", """      c.sed = s.corona ? 6 : 4;""")
rep("""      let umbral = s.piso === 5 || e.tipo === "J" ? 15 : 30;
      if (c.veneno > 0) { umbral += cfg("combo_asesinato"); log.push({ t: "combo", m: "Combo: el veneno debilita a tu presa." }); }
      if (div(e.hp * 100, e.max) < umbral) {
        e.hp = 0;
        log.unshift({ t: "yo", m: `Asesinato: eliminas a ${e.nombre} de un solo golpe.` });
        alMorir(s, e, log);""", """      let umbral = s.piso === 5 || e.tipo === "J" || e.tipo === "W" ? 15 : 30;
      if (c.veneno > 0) { umbral += cfg("combo_asesinato"); log.push({ t: "combo", m: "Combo: el veneno debilita a tu presa." }); }
      if (s.corona) umbral += 15;
      if (div(e.hp * 100, e.max) < umbral) {
        e.hp = 0;
        log.unshift({ t: "yo", m: `Asesinato: eliminas a ${e.nombre} de un solo golpe.` });
        alMorir(s, e, log);
        if (s.corona) { c.defCd = 1; log.push({ t: "combo", m: "Corona Runica: la muerte recarga tu Asesinato al instante." }); }""")

# ---------------------------------------------------------------- turno: runa del pasillo e invisibilidad
rep("""    if (!vivos(s).length) return victoria(s, log);
    if (c.aturdido > 0) {""", """    if (!vivos(s).length) return victoria(s, log);
    if (c.runaTurnos > 0) {
      if (c.runa === "REGEN") {
        curar(s, div(s.vidaMax * cfg("runa_regen_pct"), 100), log, "Runa de Regeneracion");
        ganarEnergia(s, 10);
      }
      c.runaTurnos -= 1;
    }
    if (c.invisible) {
      c.invisible = 0;
      log.push({ t: "bien", m: "Runa de Invisibilidad: los enemigos te buscan sin encontrarte y pierden su turno." });
      tickJugador(s, log);
      if (s.vida <= 0) return derrota(s, log);
      return { log };
    }
    if (c.aturdido > 0) {""")

# ---------------------------------------------------------------- golpe de cola del Guardian
rep("""    if (c.hordaSil > 0) c.hordaSil -= 1;
    tickJugador(s, log);
  }

  function turnoDragon(s, log) {""", """    if (!sil && c.extra === "guardian" && vivos(s).length && !c.pjAturdido && pct(cfg("prob_golpe_guardian"))) {
      if (armadura(s, "casco", "LUCIDEZ")) log.push({ t: "info", m: "El Guardian te barre con la cola, pero tu casco te mantiene lucido." });
      else if (s.clase === "Berserker" && pasiva2(s)) log.push({ t: "info", m: "El Guardian te barre con la cola, pero eres Imparable." });
      else { c.pjAturdido = 1; log.push({ t: "malo", m: "El Guardian te golpea con la cola: quedas aturdido 1 turno." }); }
    }
    if (c.hordaSil > 0) c.hordaSil -= 1;
    tickJugador(s, log);
  }

  function turnoDragon(s, log) {""")

# ---------------------------------------------------------------- victoria
rep("""    let bono = 100 + c.elites * cfg("elite_recompensa");
    if (c.enemigos.some((e) => e.tipo === "J")) bono += 100;""", """    let bono = 100 + c.elites * cfg("elite_recompensa");
    if (c.enemigos.some((e) => e.tipo === "J")) bono += 100;
    if (c.extra === "mimic") bono += 100;
    if (c.extra === "guardian") bono += 200;
    if (s.registroPiso) {
      s.registroPiso.elites += c.elites;
      if (!c.extra && c.turno > cfg("contrato_turnos")) s.registroPiso.lento = true;
    }""")
rep("""    s.recompensa = { oro, xp, elites: c.elites };
    if (c.enemigos.some((e) => e.tipo === "J")) {
      darObjeto(s, "C_RUNA");
      s.recompensa.runa = true;
    }""", """    s.recompensa = { oro, xp, elites: c.elites, extra: c.extra };
    // Botin al azar: 1 de cada 6 hordas suelta una pocion, un elixir o un antidoto
    const drop = azar(6);
    if (drop < 3) {
      const que = ["pociones", "elixires", "antidotos"][drop];
      s[que] += 1;
      s.recompensa.botin = ["1 Pocion", "1 Elixir", "1 Antidoto"][drop];
    }
    const piedra = c.enemigos.some((e) => e.tipo === "J") || c.extra === "guardian" || (c.extra === "mimic" && pct(cfg("prob_runa_mimic")));
    if (piedra) {
      const d = darObjeto(s, "C_RUNA");
      s.recompensa.runa = d.vendido ? `Piedra Runica [mochila llena: Tobias te la compra por ${d.vendido}]` : "Piedra Runica";
    }
    if (c.extra === "guardian") s.escama = true;""")
rep("""    s.combate = null;
    if (s.horda >= s.hordasTotal) { s.cofre = generarCofre(s); s.escena = "cofre"; }
    else s.escena = "entre_hordas";
    log.push({ t: "oro", m: `Horda derrotada: +${oro} de oro y +${xp} XP.` });""", """    const extra = c.extra;
    s.combate = null;
    if (extra === "mimic") { s.cofre = generarCofre(s, 1, "entre_hordas", "mimic"); s.escena = "cofre"; }
    else if (extra === "guardian") s.escena = "entre_hordas";
    else if (s.horda >= s.hordasTotal) {
      const k = evaluarContrato(s);
      s.cofre = generarCofre(s, 0, "tienda", "piso", k && k.ok ? 1 : 0);
      s.cofre.contrato = k;
      s.escena = "cofre";
    } else if (pct(cfg("prob_evento"))) {
      s.evento = crearEvento(s);
      s.escena = "evento";
    } else s.escena = "entre_hordas";
    log.push({ t: "oro", m: `Horda derrotada: +${oro} de oro y +${xp} XP.` });""")

rep("""  function derrota(s, log) {
    s.escena = "derrota";""", """  function derrota(s, log) {
    if (s.escama) {
      s.escama = false;
      s.vida = s.vidaMax;
      log.push({ t: "jefe", m: "La Escama del Guardian se rompe en mil pedazos: vuelves a ponerte de pie con toda tu vida." });
      return { log };
    }
    s.escena = "derrota";""")

# ---------------------------------------------------------------- recetas: la Corona
rep("""    .filter((r) => r.res !== "CORONA"); // la Corona llega con los talentos""", "")
rep("""  function estadoReceta(s, r) {""", """  const objetoReceta = (s, cod) => (cod === "CORONA"
    ? { cod, nombre: "Corona Runica de Thrain", desc: T["corona_txt_" + s.clase], precio: 0 }
    : objeto(cod));
  function estadoReceta(s, r) {""")
rep("""    const necesitaHueco = piezas.every((p) => p.ranura < 0);
    return { r, piezas, oroForja, total, falta: falta ? objeto(falta.cod).nombre : null, sinLugar: necesitaHueco && hueco(s) < 0 };""",
    """    const necesitaHueco = r.res !== "CORONA" && piezas.every((p) => p.ranura < 0);
    return { r, piezas, oroForja, total, falta: falta ? objeto(falta.cod).nombre : null, sinLugar: necesitaHueco && hueco(s) < 0,
      yaTiene: r.res === "CORONA" && s.corona };""")
rep("""    const e = estadoReceta(s, r);
    if (e.falta) return `Te falta ${e.falta}: sale de cofres o de jefes.`;""", """    const e = estadoReceta(s, r);
    if (e.yaTiene) return "Ya tienes la Corona Runica.";
    if (e.falta) return `Te falta ${e.falta}: sale de cofres o de jefes.`;""")
rep("""    ranuras.forEach((i) => { s.inv[i] = null; });
    const destino = ranuras.length ? ranuras[0] : hueco(s);""", """    ranuras.forEach((i) => { s.inv[i] = null; });
    if (r.res === "CORONA") { s.corona = true; recalcular(s); return null; }
    const destino = ranuras.length ? ranuras[0] : hueco(s);""")

# ---------------------------------------------------------------- cofres pequenos y extra del contrato
rep("""  function generarCofre(s) {
    const r = azar(100);
    let n = 4;
    if (r < cfg("cofre_1") + cfg("cofre_2") + cfg("cofre_3")) n = 3;
    if (r < cfg("cofre_1") + cfg("cofre_2")) n = 2;
    if (r < cfg("cofre_1")) n = 1;""", """  /* fijo: cuantos objetos [0 = al azar de 1 a 4]; volver: escena al terminar; extraItems: premio del contrato */
  function generarCofre(s, fijo = 0, volver = "tienda", origen = "piso", extraItems = 0) {
    const r = azar(100);
    let n = 4;
    if (r < cfg("cofre_1") + cfg("cofre_2") + cfg("cofre_3")) n = 3;
    if (r < cfg("cofre_1") + cfg("cofre_2")) n = 2;
    if (r < cfg("cofre_1")) n = 1;
    if (fijo) n = fijo;
    n += extraItems;""")
rep("""    return { total: n, auto, cola };
  }""", """    return { total: n, auto, cola, volver, origen };
  }""")
rep("""    if (!cf.cola.length) { s.cofre = null; s.escena = "tienda"; }""", """    if (!cf.cola.length) { s.cofre = null; s.escena = cf.volver || "tienda"; }""")

# ---------------------------------------------------------------- eventos de pasillo, Nell y Fragmento
rep("""  /* ------------------------------------------------------------ TIENDA */""", """  /* ------------------------------------------------------------ EVENTOS DE PASILLO */
  function crearEvento(s) {
    const tipo = ["altar", "fuente", "nell", "cofre", "runa"][azar(5)];
    const ev = { tipo, hecho: false, resultado: "" };
    if (tipo === "altar") ev.costo = div(s.vidaMax * cfg("altar_costo"), 100);
    if (tipo === "nell") {
      const p = precios(s);
      const pct60 = (x) => div(x * cfg("ambulante_pct"), 100);
      ev.precios = { pocion: pct60(p.pocion), elixir: pct60(p.elixir), antidoto: pct60(p.antidoto) };
      ev.stock = cfg("ambulante_stock");
      ev.frase = T["nellf_" + (azar(6) + 1)];
    }
    if (tipo === "runa") {
      const rr = azar(4);
      ev.hecho = true;
      if (rr === 3) {
        const oro = cfg("runa_oro_base") + s.piso * cfg("runa_oro_piso");
        s.oro += oro;
        ev.runa = "ORO";
        ev.resultado = `Runa de Recompensa: se deshace en ${oro} monedas de oro.`;
      } else {
        s.runaActiva = ["DOBLE", "REGEN", "INVIS"][rr];
        ev.runa = s.runaActiva;
        ev.resultado = {
          DOBLE: `Runa de Doble Dano: en la proxima horda haces dano x2 durante ${cfg("runa_doble_turnos")} turnos.`,
          REGEN: `Runa de Regeneracion: en la proxima horda recuperas ${cfg("runa_regen_pct")}% de vida y 10 de energia cada turno, durante ${cfg("runa_regen_turnos")} turnos.`,
          INVIS: "Runa de Invisibilidad: en la proxima horda los enemigos no te encuentran y pierden su primer turno.",
        }[ev.runa];
      }
    }
    return ev;
  }

  /* accion: "si" acepta el evento [ofrecer sangre, beber, abrir]; devuelve un log si empieza una pelea */
  function resolverEvento(s, accion) {
    const ev = s.evento;
    if (!ev || ev.hecho) return null;
    if (accion !== "si") { cerrarEvento(s); return null; }
    ev.hecho = true;
    if (ev.tipo === "altar") {
      if (s.vida <= ev.costo) { ev.resultado = "No sobrevivirias al ritual. Te alejas."; ev.malo = true; return null; }
      s.vida -= ev.costo;
      const r = azar(3);
      if (r === 0) { s.bonusAtk += cfg("altar_atk"); ev.resultado = `+${cfg("altar_atk")} de Ataque permanente`; }
      else if (r === 1) { s.bonusDef += cfg("altar_def"); ev.resultado = `+${cfg("altar_def")} de Defensa permanente`; }
      else { s.bonusVida += cfg("altar_vida"); ev.resultado = `+${cfg("altar_vida")} de Vida maxima permanente`; }
      ev.resultado = `El altar bebe tu sangre: pierdes ${ev.costo} HP. Recibes ${ev.resultado}.`;
      recalcular(s);
    } else if (ev.tipo === "fuente") {
      const r = azar(100);
      if (r < 55) { const c = div(s.vidaMax * 30, 100); s.vida = Math.min(s.vidaMax, s.vida + c); ev.resultado = `Agua bendita: recuperas ${c} HP.`; }
      else if (r < 80) { const c = div(s.vidaMax * 15, 100); s.vida = Math.min(s.vidaMax, s.vida + c); s.energia = s.energiaMax; ev.resultado = `Agua arcana: recuperas ${c} HP y toda tu energia.`; }
      else { const p = div(s.vidaMax * 10, 100); s.vida = Math.max(1, s.vida - p); ev.resultado = `El agua estaba podrida. Pierdes ${p} HP.`; ev.malo = true; }
    } else if (ev.tipo === "cofre") {
      if (pct(cfg("prob_mimic"))) { s.evento = null; return nuevaHorda(s, "mimic"); }
      s.evento = null;
      s.cofre = generarCofre(s, 1, "entre_hordas", "pasillo");
      s.escena = "cofre";
    }
    return null;
  }
  function comprarNell(s, que) {
    const ev = s.evento;
    if (!ev || ev.tipo !== "nell") return "";
    if (ev.stock <= 0) return "Ya no me queda nada. Cuidate ahi abajo, de verdad.";
    const p = ev.precios[que];
    if (s.oro < p) return "Con eso no me alcanza. Junta un poco mas y vuelve.";
    s.oro -= p;
    s[{ pocion: "pociones", elixir: "elixires", antidoto: "antidotos" }[que]] += 1;
    ev.stock -= 1;
    ev.frase = T[`nellp_${{ pocion: "P", elixir: "E", antidoto: "A" }[que]}${azar(2) + 1}`];
    return null;
  }
  function cerrarEvento(s) { s.evento = null; s.escena = "entre_hordas"; }
  function pocionPasillo(s) {
    if (s.pociones <= 0 || s.vida >= s.vidaMax) return 0;
    s.pociones -= 1;
    if (s.registroPiso) s.registroPiso.pociones += 1;
    const antes = s.vida;
    s.vida = Math.min(s.vidaMax, s.vida + 50 + acc(s, "CALQUIMIA"));
    return s.vida - antes;
  }
  function comprarFragmento(s) {
    if (s.fragmento) return "Ya tienes el Fragmento de Runa.";
    const p = precios(s).fragmento;
    if (s.oro < p) return "Te falta oro.";
    s.oro -= p;
    s.fragmento = true;
    recalcular(s);
    return null;
  }

  /* Vista previa para comparar: aplica un cambio sobre una copia y devuelve que estadisticas cambian */
  const STATS = [["vidaMax", "Vida"], ["ataque", "Ataque"], ["defensa", "Defensa"], ["critico", "Critico"], ["energiaMax", "Energia"]];
  function comparar(s, cambio) {
    const copia = JSON.parse(JSON.stringify(s));
    copia.inv = copia.inv.slice();
    cambio(copia);
    recalcular(copia);
    return STATS.filter(([k]) => copia[k] !== s[k]).map(([k, n]) => ({ nombre: n, antes: s[k], despues: copia[k] }));
  }
  function compararObjeto(s, cod) {
    return comparar(s, (c) => { const i = c.inv.findIndex((x) => !x); if (i >= 0) c.inv[i] = { cod, cd: 0 }; else c.inv.push({ cod, cd: 0 }); });
  }
  function compararReceta(s, k) {
    const r = recetas()[k];
    if (r.res === "CORONA") return [];
    return comparar(s, (c) => {
      [r.c1, r.c2].forEach((cod) => { const i = c.inv.findIndex((x) => x && x.cod === cod); if (i >= 0) c.inv[i] = null; });
      const i = c.inv.findIndex((x) => !x);
      if (i >= 0) c.inv[i] = { cod: r.res, cd: 0 }; else c.inv.push({ cod: r.res, cd: 0 });
    });
  }

  /* ------------------------------------------------------------ TIENDA */""")

rep("""    nuevaPartida, migrar, recalcular,""", """    talento, talentoPendiente, elegirTalento, salirIntro, decidirContrato, decidirGuardian, textoContrato,
    resolverEvento, comprarNell, cerrarEvento, pocionPasillo, comprarFragmento, compararObjeto, compararReceta, objetoReceta,
    nuevaPartida, migrar, recalcular,""")

open(RUTA, "w", encoding="utf-8").write(s)
print("motor 0.3 ok")
