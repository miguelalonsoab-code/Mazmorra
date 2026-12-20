"""Web 0.9 = .bat v8.0 (fase 3 del re-work, aprobada por Miguel el 20/12).
Cada clase: Don (desde el nivel 1) + Activa 1 (la de siempre), Activa 2 y Activa 3 con recarga,
Pasiva con 3 rangos y Definitiva con 3 rangos. Talentos nuevos. Las partidas viejas devuelven los puntos."""
import sys

p = sys.argv[1]
s = open(p, encoding="utf-8").read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    s = s.replace(old, new)


rep("const VERSION_ESTADO = 7;", "const VERSION_ESTADO = 8;")

# ---------------------------------------------------------------- textos de clase
ini = s.index("  const INFO_CLASE = {")
fin = s.index("  /* Companeros del cooperativo")
s = s[:ini] + '''  const INFO_CLASE = {
    Guerrero: {
      rol: "Aguanta golpes, aturde y obliga a la horda a pegarle a el.",
      don: "Mano Dura", donTxt: "Tus golpes a un enemigo aturdido o desarmado hacen +25%.",
      hab: "Torbellino", habTxt: "Golpea a toda la horda y la aturde 1 turno.",
      a2: "Golpe de Escudo", a2Txt: "Golpe x1.5 a un enemigo y lo desarma 1 turno.",
      a3: "Desafio", a3Txt: "3 turnos: recibes 40/45/50/55% menos dano y la horda solo te ataca a ti.",
      pas: "Piel de Hierro", pasTxt: "Recibes 17/22/27% menos dano. En rango 3, una vez por pelea sobrevives con 1 HP.",
      def: "Grito de Guerra", defTxt: "Golpe a toda la horda y +50% de dano 3 turnos.",
    },
    Mago: {
      rol: "Fragil, pero domina hordas enteras con fuego y escarcha.",
      don: "Mente Arcana", donTxt: "+10 de energia cada turno.",
      hab: "Meteoros", habTxt: "Dano a toda la horda y le suma fuego x2.",
      a2: "Lanza de Escarcha", a2Txt: "Golpe x1.8 a un enemigo y escarcha x1 a la horda [x2 en rango 4].",
      a3: "Silencio Arcano", a3Txt: "La horda no usa habilidades 1/2/2/3 turnos [jefes 1].",
      pas: "Escudo de Mana", pasTxt: "Tu energia absorbe 15/20/25% del dano que recibes.",
      def: "Congelar", defTxt: "Dano a toda la horda, pierde 2 turnos y queda hecha hielo.",
    },
    Picaro: {
      rol: "Golpea primero, envenena y roba oro.",
      don: "Evasion Instintiva", donTxt: "10% de evitar un ataque por completo.",
      hab: "Danza de Dagas", habTxt: "Dano a toda la horda, veneno x2 y robas oro.",
      a2: "Punalada", a2Txt: "Golpe x1.4 a un enemigo; si esta envenenado, es critico seguro.",
      a3: "Bomba de Humo", a3Txt: "La horda falla 25/30/35/40% de sus ataques durante 3 turnos.",
      pas: "Golpe Furtivo", pasTxt: "Tu primer golpe de cada horda es critico y tus criticos hacen +5/10/15%.",
      def: "Asesinato", defTxt: "Mata al objetivo si tiene menos del 30% de vida; si no, dano x2.",
    },
    Paladin: {
      rol: "Pega, se cura y cura a los demas.",
      don: "Egida", donTxt: "El primer golpe de cada horda te hace la mitad.",
      hab: "Martillo Sagrado", habTxt: "Golpe x1.5 a un enemigo y te curas.",
      a2: "Luz Sanadora", a2Txt: "Cura 30/35/40/45% de su vida al mas herido del grupo y le quita el veneno.",
      a3: "Consagrar", a3Txt: "Cada turno, durante 3 turnos, la horda sufre 30/40/50/60% de tu ataque como dano de luz.",
      pas: "Fe", pasTxt: "Recuperas 3/5/7 HP despues de cada turno enemigo.",
      def: "Juicio Divino", defTxt: "Dano a toda la horda y te curas 30% de tu vida.",
    },
    Berserker: {
      rol: "Paga con su vida para pegar mas fuerte.",
      don: "Imparable", donTxt: "No te pueden aturdir.",
      hab: "Golpe Salvaje", habTxt: "Golpe x2.2 a un enemigo; cuesta 15% de tu vida.",
      a2: "Tajo Desgarrador", a2Txt: "Golpe x1.2 a toda la horda y sangrado x1 [x2 en rango 4]; cuesta 7% de tu vida.",
      a3: "Rugido de Sangre", a3Txt: "La horda pega 15/20/25/30% menos 2 turnos y ganas 20 de Ira.",
      pas: "Furia Creciente", pasTxt: "Hasta +45/55/65% de dano cuanta menos vida tengas.",
      def: "Sed de Sangre", defTxt: "Dano a toda la horda y te curas 40% del dano durante 3 turnos.",
    },
  };

''' + s[fin:]

# ---------------------------------------------------------------- estado nuevo
rep("      bonusAttr: 0, habR: 1, defR: 1,", "      bonusAttr: 0, habR: 1, a2R: 0, a3R: 0, pasR: 1, defR: 1,")
rep("      venenoPj: 0, pjAturdido: 0, aturdirCd: 0, golpeFurtivo: 1, egida: 1, bastion: 1,",
    "      venenoPj: 0, pjAturdido: 0, aturdirCd: 0, golpeFurtivo: 1, egida: 1, bastion: 1,\n"
    "      a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0, consagrar: 0, rugido: 0,")
rep("""    if (s.clase === "Berserker") s.energia = Math.max(s.energia, cfg("ira_inicial"));
    s.escena = "combate";""", """    if (s.clase === "Berserker") s.energia = Math.max(s.energia, cfg("ira_inicial"));
    if (s.clase === "Paladin" && s.tal.donx) s.combate.egida = 2;
    s.escena = "combate";""")

# migracion: las partidas viejas devuelven todos los puntos y los talentos
rep("""    if (s.version < 7 && s.combate) {""", """    if (s.version < 8) {
      // v8.0: sistema nuevo de habilidades. Se devuelven todos los puntos y se eligen de nuevo los talentos.
      Object.assign(s, { habR: 1, a2R: 0, a3R: 0, pasR: 1, defR: 1, bonusAttr: 0, talentos: { 3: 0, 5: 0, 7: 0 } });
      s.puntosPendientes = Math.max(0, s.nivel - 1);
      if (s.combate) Object.assign(s.combate, { a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0, consagrar: 0, rugido: 0 });
    }
    if (s.version < 7 && s.combate) {""")
rep("""    s.version = 7;
    recalcular(s);""", """    s.version = 8;
    recalcular(s);""")

# ---------------------------------------------------------------- talentos
rep("""    const t = { VIDA: 0, ATK: 0, DEF: 0, CRIT: 0, ENMAX: 0, GANA: 0, HABCOSTO: 0, ESQ: 0, HABDMG: 0, ENFR: 0, ROBO: 0 };""",
    """    const t = { VIDA: 0, ATK: 0, DEF: 0, CRIT: 0, ENMAX: 0, GANA: 0, HABCOSTO: 0, ESQ: 0, HABDMG: 0, ENFR: 0, ROBO: 0,
      DESARME: 0, REFLEJO: 0, ATURDE2: 0, MANODURA: 0, A2COSTO: 0, A2CD: 0, A2PCT: 0, A3DUR: 0, A3PCT: 0, A3IRA: 0,
      A1ACUM: 0, A1ATURDE: 0, A1SANG: 0, AFINIDAD: 0, DONPCT: 0, DONX: 0, PASPCT: 0 };""")
rep("""    s.tal = { habdmg: tal.HABDMG, enfr: tal.ENFR, robo: tal.ROBO + itm.robo };""",
    """    s.tal = { habdmg: tal.HABDMG, enfr: tal.ENFR, robo: tal.ROBO + itm.robo, desarme: tal.DESARME, reflejo: tal.REFLEJO,
      aturde2: tal.ATURDE2, manodura: tal.MANODURA, a2costo: tal.A2COSTO, a2cd: tal.A2CD, a2pct: tal.A2PCT, a3dur: tal.A3DUR,
      a3pct: tal.A3PCT, a3ira: tal.A3IRA, a1acum: tal.A1ACUM, a1aturde: tal.A1ATURDE, a1sang: tal.A1SANG,
      afinidad: tal.AFINIDAD, donpct: tal.DONPCT, donx: tal.DONX, paspct: tal.PASPCT };""")
rep("""    s.costoDef = cfg("def_" + s.clase);""", """    s.costoDef = cfg("def_" + s.clase);
    s.costoA2 = Math.max(0, cfg("a2_" + s.clase) - (s.clase === "Berserker" ? 0 : tal.A2COSTO));
    s.costoA3 = cfg("a3_" + s.clase);""")
rep("""  const pasiva2 = (s) => s.nivel >= cfg("nivel_pasiva2");""",
    """  /* Valor de la pasiva segun su rango: base + rango x paso [0 si no la aprendiste] */
  const pasiva = (s, nombre) => (s.pasR > 0 ? cfg(nombre + "_base") + s.pasR * cfg(nombre + "_rango") : 0);""")

# ---------------------------------------------------------------- dano
rep("""  function modDef(s, d) { return div(d * (100 + (s.defR - 1) * cfg("def_por_rango")), 100); }""",
    """  function modDef(s, d) { return div(d * (100 + (s.defR - 1) * cfg("def_por_rango")), 100); }
  const modA = (s, r, d) => div(d * (100 + (r - 1) * cfg("hab_por_rango")), 100);""")
rep("""    if (s.clase === "Berserker" && s.vida > 0) {
      const pv = div(s.vida * 100, s.vidaMax);
      if (pv < 100) d = div(d * (100 + div(100 - pv, 2)), 100);
    }""", """    if (s.clase === "Berserker" && s.vida > 0 && s.pasR > 0) {
      const pv = div(s.vida * 100, s.vidaMax);
      const tope = pasiva(s, "furia") + s.tal.paspct;
      if (pv < 100) d = div(d * (100 + div((100 - pv) * tope, 100)), 100);
    }""")
rep("""    if (s.clase === "Picaro" && c.golpeFurtivo) { prob = 100; log.push({ t: "info", m: "Golpe Furtivo: atacas desde las sombras." }); }
    c.golpeFurtivo = 0;
    if (pct(prob)) {
      c.fueCrit = 1;
      s.fxCrit = 1;
      const x = tieneRuna(s, "LEG_Picaro") ? 3 : 2;
      log.push({ t: "crit", m: x === 3 ? "Critico de Sombra Eterna: dano x3." : "Golpe critico." });
      return d * x;
    }""", """    if (s.clase === "Picaro" && c.golpeFurtivo && s.pasR > 0) { prob = 100; log.push({ t: "info", m: "Golpe Furtivo: atacas desde las sombras." }); }
    if (c.critSeguro) { prob = 100; c.critSeguro = 0; }
    c.golpeFurtivo = 0;
    if (pct(prob)) {
      c.fueCrit = 1;
      s.fxCrit = 1;
      const x = tieneRuna(s, "LEG_Picaro") ? 3 : 2;
      log.push({ t: "crit", m: x === 3 ? "Critico de Sombra Eterna: dano x3." : "Golpe critico." });
      if (s.clase === "Picaro" && s.pasR > 0) return div(d * x * (100 + s.pasR * cfg("furtivo_rango")), 100);
      return d * x;
    }""")
# Don del Guerrero: Mano Dura
rep("""    if (origen !== "estado" && origen !== "compa" && s.combate && s.combate.hieloRoto === 1) d = div(d * (100 + cfg("hielo_bono")), 100);""",
    """    if (origen !== "estado" && origen !== "compa" && s.combate && s.combate.hieloRoto === 1) d = div(d * (100 + cfg("hielo_bono")), 100);
    if (s.clase === "Guerrero" && origen !== "estado" && origen !== "compa" && s.combate && (s.combate.aturdido > 0 || e.desarme > 0))
      d = div(d * (100 + cfg("mano_dura") + s.tal.manodura), 100);""")

# ---------------------------------------------------------------- habilidades nuevas
rep("""  function puedeDefinitiva(s) { return s.nivel >= 3 && s.combate.defCd <= 0 && s.energia >= s.costoDef; }""",
    """  function puedeDefinitiva(s) { return s.nivel >= 3 && s.defR >= 1 && s.combate.defCd <= 0 && s.energia >= s.costoDef; }
  /* v8.0: Activas 2 y 3 [necesitan un rango, tienen recarga y costo] */
  const costoTajo = (s) => div(s.vidaMax * Math.max(0, cfg("a2_Berserker") - s.tal.a2costo), 100);
  function puedeHab2(s) {
    const c = s.combate;
    if (!c || s.a2R < 1 || c.a2Cd > 0 || c.pjAturdido) return false;
    if (s.clase === "Berserker") return s.vida > costoTajo(s);
    return s.energia >= s.costoA2;
  }
  function puedeHab3(s) {
    const c = s.combate;
    if (!c || s.a3R < 1 || c.a3Cd > 0 || c.pjAturdido) return false;
    return s.energia >= s.costoA3;
  }
  const necesitaObjetivo2 = (s) => s.clase === "Guerrero" || s.clase === "Mago" || s.clase === "Picaro";
  /* Lista para la pantalla: las 3 activas y la definitiva, con su estado */
  function habilidades(s) {
    const c = s.combate || {};
    const i = INFO_CLASE[s.clase];
    const ener = s.clase === "Berserker" ? "ira" : "energia";
    const fila = (accion, nombre, rango, max, costo, cd, ok, nivelMin) => {
      let estado;
      if (rango < 1) estado = s.nivel >= nivelMin ? "aprendela con un punto" : `se aprende en el nivel ${nivelMin}`;
      else if (s.nivel < nivelMin) estado = `se desbloquea en el nivel ${nivelMin}`;
      else if (cd > 0) estado = `lista en ${cd} turno${cd > 1 ? "s" : ""}`;
      else estado = costo;
      return { accion, nombre, rango, max, estado, ok, cd: cd || 0 };
    };
    const costo1 = s.clase === "Berserker" ? `${costoSalvaje(s)} de vida` : `${s.costoHab} de ${ener}`;
    const costo2 = s.clase === "Berserker" ? `${costoTajo(s)} de vida` : `${s.costoA2} de ${ener}`;
    const costo3 = s.costoA3 ? `${s.costoA3} de ${ener}` : `gratis, +${cfg("rugido_ira") + s.tal.a3ira} de ira`;
    return [
      fila("habilidad", i.hab, s.habR, 4, costo1, 0, !!s.combate && puedeHabilidad(s), 1),
      fila("hab2", i.a2, s.a2R, 4, costo2, c.a2Cd, !!s.combate && puedeHab2(s), 2),
      fila("hab3", i.a3, s.a3R, 4, costo3, c.a3Cd, !!s.combate && puedeHab3(s), 3),
      fila("definitiva", i.def, s.defR, 3, `${s.costoDef} de ${ener}`, c.defCd, !!s.combate && puedeDefinitiva(s), 3),
    ];
  }""")

rep("""    } else if (accion === "definitiva") {
      if (!puedeDefinitiva(s)) return { log: [{ t: "info", m: "Tu definitiva no esta lista." }], sinTurno: true };""",
    """    } else if (accion === "hab2") {
      if (!puedeHab2(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a2} no esta lista.` }], sinTurno: true };
      habilidad2(s, objetivo(), log);
    } else if (accion === "hab3") {
      if (!puedeHab3(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a3} no esta lista.` }], sinTurno: true };
      habilidad3(s, log);
    } else if (accion === "definitiva") {
      if (!puedeDefinitiva(s)) return { log: [{ t: "info", m: "Tu definitiva no esta lista." }], sinTurno: true };""")

rep("""  function definitiva(s, e, log) {""", """  /* ------------------------------------------------------------ v8.0: ACTIVA 2 */
  function habilidad2(s, e, log) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a2R;
    c.a2Cd = Math.max(1, cfg("rec_a2") - (k === "Picaro" ? s.tal.a2cd : 0)) + 1;
    if (k === "Berserker") {
      const costo = costoTajo(s);
      s.vida -= costo;
      const d = modA(s, r, furia(s, div(s.ataque * cfg("tajo"), 100)));
      danarTodos(s, d, log);
      vivos(s).forEach((x) => sangrar(s, x, cfg("tajo_sangrado"), r >= 4 ? 2 : 1));
      log.unshift({ t: "yo", m: `Tajo Desgarrador: pagas ${costo} HP, golpeas a toda la horda por ${d} y la haces sangrar.` });
      if (c.sed > 0) curar(s, amplificar(s, div(d * cfg("sed"), 100)), log, "Sed de Sangre");
      return;
    }
    s.energia -= s.costoA2;
    if (k === "Guerrero") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("golpe_escudo"), 100)));
      const hecho = danar(s, e, d, log);
      const t = esJefe(e) ? 1 : 1 + (r >= 4 ? 1 : 0) + s.tal.desarme;
      if (e.hp > 0) e.desarme = Math.max(e.desarme, t);
      log.unshift({ t: "yo", m: `Golpe de Escudo: golpeas a ${e.nombre} por ${hecho}${e.hp > 0 ? ` y lo desarmas ${t} turno${t > 1 ? "s" : ""}` : ""}.`, obj: c.enemigos.indexOf(e) });
      efectosArma(s, e, hecho, log);
    } else if (k === "Mago") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("lanza"), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Lanza de Escarcha: atraviesas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      if (vivos(s).length) escarchar(s, r >= 4 ? 2 : 1, log);
    } else if (k === "Picaro") {
      if (c.venAcum > 0) { c.critSeguro = 1; log.push({ t: "combo", m: "Combo: el veneno abre la guardia, critico seguro." }); }
      let d = modA(s, r, div(s.ataque * cfg("punalada"), 100));
      d = critico(s, d, log);
      d = furia(s, d);
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Punalada: hundes la daga en ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    } else if (k === "Paladin") {
      const pctCura = cfg("luz_base") + r * cfg("luz_rango") + s.tal.a2pct;
      const k2 = s.compa;
      const compaMasHerido = compaActivo(s) && div(k2.vida * 100, k2.vidaMax) < div(s.vida * 100, s.vidaMax);
      if (compaMasHerido) {
        const n = curarCompa(s, amplificar(s, div(k2.vidaMax * pctCura, 100)));
        log.unshift({ t: "yo", m: `Luz Sanadora: ${k2.nom} recupera ${n} HP.`, compa: -n });
      } else {
        log.unshift({ t: "yo", m: "Luz Sanadora: la luz te envuelve." });
        curar(s, amplificar(s, div(s.vidaMax * pctCura, 100)), log, "Luz Sanadora");
        if (c.venenoPj > 0) { c.venenoPj = 0; c.venPjAcum = 0; log.push({ t: "bien", m: "La luz te limpia el veneno." }); }
      }
    }
  }

  /* ------------------------------------------------------------ v8.0: ACTIVA 3 */
  function habilidad3(s, log) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a3R;
    c.a3Cd = cfg("rec_a3") + 1;
    s.energia -= s.costoA3;
    if (k === "Guerrero") {
      c.desafio = cfg("desafio_turnos") + 1;
      const p = cfg("desafio_base") + r * cfg("desafio_rango");
      log.unshift({ t: "yo", m: `Desafio: golpeas el escudo y retas a la horda. ${cfg("desafio_turnos")} turnos recibes ${p}% menos dano${compaActivo(s) ? " y todos te atacan a ti" : ""}.` });
    } else if (k === "Mago") {
      let t = 1 + div(r, 2) + s.tal.a3dur;
      if (hayJefe(s)) t = 1;
      c.hordaSil = Math.max(c.hordaSil, t);
      log.unshift({ t: "yo", m: `Silencio Arcano: la horda no podra usar habilidades durante ${t} turno${t > 1 ? "s" : ""}.` });
    } else if (k === "Picaro") {
      c.humo = cfg("humo_turnos") + 1;
      log.unshift({ t: "yo", m: `Bomba de Humo: la horda falla ${humoPct(s)}% de sus ataques durante ${cfg("humo_turnos")} turnos.` });
    } else if (k === "Paladin") {
      c.consagrar = cfg("consagrar_turnos") + s.tal.a3dur;
      log.unshift({ t: "yo", m: `Consagrar: el suelo arde de luz. La horda sufre ${consagrarDano(s)} cada turno durante ${c.consagrar} turnos.` });
    } else if (k === "Berserker") {
      c.rugido = cfg("rugido_turnos") + 1;
      const ira = cfg("rugido_ira") + s.tal.a3ira;
      s.energia = Math.min(s.energiaMax, s.energia + ira);
      log.unshift({ t: "yo", m: `Rugido de Sangre: la horda pega ${rugidoPct(s)}% menos ${cfg("rugido_turnos")} turnos y ganas ${ira} de Ira.` });
    }
  }
  const humoPct = (s) => cfg("humo_base") + s.a3R * cfg("humo_rango") + s.tal.a3pct;
  const consagrarDano = (s) => Math.max(1, div(s.ataque * (cfg("consagrar_base") + s.a3R * cfg("consagrar_rango")), 100));
  const rugidoPct = (s) => cfg("rugido_base") + s.a3R * cfg("rugido_rango");

  function definitiva(s, e, log) {""")

# talentos de la Activa 1
rep("""      quemarHorda(s, s.fragmento ? 3 : 2, cfg("dur_quemado") + (s.fragmento ? 1 : 0), log);""",
    """      quemarHorda(s, (s.fragmento ? 3 : 2) + s.tal.a1acum, cfg("dur_quemado") + (s.fragmento ? 1 : 0), log);""")
rep("""      envenenarHorda(s, 2, log);
      s.oro += robo;""", """      envenenarHorda(s, 2 + s.tal.a1acum, log);
      s.oro += robo;""")
rep("""      log.unshift({ t: "yo", m: `Torbellino: golpeas a toda la horda por ${d}.` });
      aturdirHorda(s, 1, false, log);""", """      log.unshift({ t: "yo", m: `Torbellino: golpeas a toda la horda por ${d}.` });
      aturdirHorda(s, s.tal.aturde2 && !hayJefe(s) ? 2 : 1, false, log);""")
rep("""      if (s.fragmento) { log.push({ t: "combo", m: "Fragmento: el martillo retumba sobre toda la horda." }); aturdirHorda(s, 1, false, log); }""",
    """      if (s.fragmento) { log.push({ t: "combo", m: "Fragmento: el martillo retumba sobre toda la horda." }); aturdirHorda(s, 1, false, log); }
      else if (s.tal.a1aturde) aturdirHorda(s, 1, false, log);""")
rep("""      log.unshift({ t: "yo", m: `Golpe Salvaje: pagas ${costo} HP y golpeas a ${e.nombre} por ${r}.` });""",
    """      log.unshift({ t: "yo", m: `Golpe Salvaje: pagas ${costo} HP y golpeas a ${e.nombre} por ${r}.` });
      if (s.tal.a1sang && e.hp > 0) { sangrar(s, e, cfg("tajo_sangrado"), s.tal.a1sang); log.push({ t: "bien", m: `${e.nombre} sangra x${e.sang}.` }); }""")

# Afinidad Elemental [talento del Mago]: fuego y escarcha duran 1 turno mas
rep("""    c.quemado = Math.max(c.quemado, turnos);""",
    """    c.quemado = Math.max(c.quemado, turnos + (s.clase === "Mago" ? s.tal.afinidad : 0));""")
rep("""    c.hielo = Math.min(topeHorda(s, "hielo"), c.hielo + n);
    c.hieloF = 1;""", """    c.hielo = Math.min(topeHorda(s, "hielo"), c.hielo + n);
    c.hieloF = 1 + (s.clase === "Mago" ? s.tal.afinidad : 0);""")
rep("""    if (c.hieloF) c.hieloF = 0; else if (c.hielo > 0) c.hielo -= 1;""",
    """    if (c.hieloF) c.hieloF -= 1; else if (c.hielo > 0) c.hielo -= 1;""")

# ---------------------------------------------------------------- fin de turno
rep("""    if (c.defCd > 0) c.defCd -= 1;
    if (c.inmuneAturdir > 0) c.inmuneAturdir -= 1;""", """    if (c.defCd > 0) c.defCd -= 1;
    if (c.a2Cd > 0) c.a2Cd -= 1;
    if (c.a3Cd > 0) c.a3Cd -= 1;
    if (c.desafio > 0) c.desafio -= 1;
    if (c.humo > 0) c.humo -= 1;
    if (c.rugido > 0) c.rugido -= 1;
    if (c.inmuneAturdir > 0) c.inmuneAturdir -= 1;""")
rep("""    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion""",
    """    // Consagrar [Paladin]: dano de luz a toda la horda cada turno
    if (c.consagrar > 0 && vivos(s).length) {
      const d = consagrarDano(s);
      fxTipo = "luz";
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      fxTipo = null;
      log.push({ t: "bien", m: `Consagrar: ${d} de dano de luz a cada enemigo.` });
      c.consagrar -= 1;
    }
    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion""")
rep("""    if (s.vida <= 0 && s.clase === "Guerrero" && pasiva2(s) && c.bastion) {""",
    """    if (s.vida <= 0 && s.clase === "Guerrero" && s.pasR >= 3 && c.bastion) {""")
rep("""    if (s.clase === "Paladin" && s.vida < s.vidaMax) curar(s, cfg("fe"), log, "Fe");""",
    """    if (s.clase === "Paladin" && s.pasR > 0 && s.vida < s.vidaMax) curar(s, pasiva(s, "fe"), log, "Fe");""")
rep("""          if (s.clase === "Berserker" && pasiva2(s)) log.push({ t: "info", m: "Intentan aturdirte, pero eres Imparable." });""",
    """          if (s.clase === "Berserker") log.push({ t: "info", m: "Intentan aturdirte, pero eres Imparable." });""")
rep("""      else if (s.clase === "Berserker" && pasiva2(s)) log.push({ t: "info", m: "El Guardian te barre con la cola, pero eres Imparable." });""",
    """      else if (s.clase === "Berserker") log.push({ t: "info", m: "El Guardian te barre con la cola, pero eres Imparable." });""")

# ---------------------------------------------------------------- turno de la horda
rep("""      if (e.desarme > 0) {
        e.desarme -= 1;
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} esta desarmado y no ataca.` });
        return;
      }""", """      if (e.desarme > 0) {
        e.desarme -= 1;
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} esta desarmado y no ataca.` });
        return;
      }
      // Bomba de Humo [Picaro]: el enemigo puede fallar entre el humo
      if (c.humo > 0 && e.tipo !== "R" && pct(humoPct(s))) {
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} ataca a ciegas entre el humo y falla.` });
        return;
      }""")
rep("""    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {""", """    // Rugido de Sangre [Berserker]: la horda pega menos
    if (c.rugido > 0) {
      const f = 100 - rugidoPct(s);
      fis = div(fis * f, 100); arq = div(arq * f, 100); cFis = div(cFis * f, 100); cArq = div(cArq * f, 100);
    }
    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {""")
rep("""  const compaEsBlanco = (s) => compaActivo(s) && (s.compa.provoca > 0 || pct(cfg("coop_blanco")));""",
    """  const compaEsBlanco = (s) => compaActivo(s) && !(s.combate && s.combate.desafio > 0) && (s.compa.provoca > 0 || pct(cfg("coop_blanco")));""")

# ---------------------------------------------------------------- dano que recibes
rep("""    if (s.clase === "Guerrero") d = div(d * (100 - cfg("piel_hierro")), 100);
    if (!pasiva2(s)) return d;
    if (s.clase === "Picaro" && pct(cfg("evasion_instintiva"))) { log.push({ t: "bien", m: "Evasion Instintiva: el golpe no te toca." }); return 0; }
    if (s.clase === "Paladin" && c.egida) { c.egida = 0; log.push({ t: "bien", m: "Egida: el primer golpe te hace la mitad." }); return div(d, 2); }
    if (s.clase === "Mago" && s.energia > 0) {
      const abs = Math.min(s.energia, div(d * cfg("escudo_mana"), 100));""",
    """    if (s.clase === "Guerrero" && s.pasR > 0) d = div(d * (100 - pasiva(s, "piel")), 100);
    if (s.clase === "Guerrero" && c.desafio > 0) {
      d = div(d * (100 - cfg("desafio_base") - s.a3R * cfg("desafio_rango")), 100);
      const ref = div(d * s.tal.reflejo, 100);
      const e = vivos(s)[0];
      if (ref > 0 && e) { danar(s, e, ref, log, "estado"); log.push({ t: "bien", m: `Desafio Espinoso: ${e.nombre} recibe ${ref} de dano.` }); }
    }
    if (s.clase === "Picaro" && pct(cfg("evasion_don") + s.tal.donpct)) { log.push({ t: "bien", m: "Evasion Instintiva: el golpe no te toca." }); return 0; }
    if (s.clase === "Paladin" && c.egida > 0) { c.egida -= 1; log.push({ t: "bien", m: "Egida: el golpe te hace la mitad." }); return div(d, 2); }
    if (s.clase === "Mago" && s.pasR > 0 && s.energia > 0) {
      const abs = Math.min(s.energia, div(d * pasiva(s, "mana"), 100));""")

# atributos: +1 por nivel ademas del punto
rep("""    itm = itm || { fue: 0, agi: 0, int: 0 };
    return {""", """    itm = itm || { fue: 0, agi: 0, int: 0 };
    const extraNivel = n * (cfg("attr_por_nivel") || 0);
    return {""")
rep("""      fue: +a[0] + div(n * +a[1], 10) + s.bonusAttr + itm.fue,
      agi: +a[2] + div(n * +a[3], 10) + s.bonusAttr + itm.agi,
      int: +a[4] + div(n * +a[5], 10) + s.bonusAttr + itm.int,""", """      fue: +a[0] + div(n * +a[1], 10) + s.bonusAttr + extraNivel + itm.fue,
      agi: +a[2] + div(n * +a[3], 10) + s.bonusAttr + extraNivel + itm.agi,
      int: +a[4] + div(n * +a[5], 10) + s.bonusAttr + extraNivel + itm.int,""")

# ---------------------------------------------------------------- puntos de nivel
rep("""  function opcionesPunto(s) {
    return [
      { id: "hab", ok: s.habR < 4 && s.nivel >= s.habR * 2, txt: `Mejorar habilidad a rango ${s.habR + 1} [+25% de dano]` },
      { id: "def", ok: s.nivel >= 3 && s.defR < 3 && s.nivel >= 3 + s.defR * 3, txt: `Mejorar definitiva a rango ${s.defR + 1} [+30%]` },
      { id: "attr", ok: true, txt: "+2 a Fuerza, Agilidad e Inteligencia" },
    ];
  }""", """  /* v8.0: nivel que pide cada rango [Activa 1: 1/3/5/7, Activa 2: 2/4/6/8, Activa 3: 3/5/7/9, Pasiva: 2/4/6, Definitiva: 3/6/9] */
  const NIVEL_RANGO = { hab: (r) => 2 * r - 1, a2: (r) => 2 * r, a3: (r) => 2 * r + 1, pas: (r) => 2 * r, def: (r) => 3 * r };
  const MAX_RANGO = { hab: 4, a2: 4, a3: 4, pas: 3, def: 3 };
  const CAMPO_RANGO = { hab: "habR", a2: "a2R", a3: "a3R", pas: "pasR", def: "defR" };
  function opcionesPunto(s) {
    const i = INFO_CLASE[s.clase];
    const nombre = { hab: i.hab, a2: i.a2, a3: i.a3, pas: i.pas, def: i.def };
    const ops = ["hab", "a2", "a3", "pas", "def"].map((id) => {
      const r = s[CAMPO_RANGO[id]];
      const sig = r + 1;
      const lleno = r >= MAX_RANGO[id];
      const nivel = lleno ? 0 : NIVEL_RANGO[id](sig);
      const txt = lleno ? `${nombre[id]}: rango maximo` : r === 0 ? `Aprender ${nombre[id]}` : `${nombre[id]} a rango ${sig}`;
      return { id, ok: !lleno && s.nivel >= nivel, txt, rango: r, max: MAX_RANGO[id], nivel };
    });
    ops.push({ id: "attr", ok: true, txt: "+2 a Fuerza, Agilidad e Inteligencia" });
    return ops;
  }""")
rep("""    if (id === "hab") s.habR += 1;
    if (id === "def") s.defR += 1;""", """    if (CAMPO_RANGO[id]) s[CAMPO_RANGO[id]] += 1;""")

# ---------------------------------------------------------------- exportar
rep("    cfg,\n", "    cfg,\n    habilidades, puedeHab2, puedeHab3, opcionesPuntoNivel: NIVEL_RANGO,\n")
open(p, "w", encoding="utf-8").write(s)
print("motor 0.9 listo")
