"""Web 0.10 (fase 4 del re-work): clase Alquimista en el motor.
Mismas reglas y valores cfg_ que el .bat v8.1. Se aplica sobre el motor 0.9."""
import sys

p = sys.argv[1]
s = open(p).read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    s = s.replace(old, new)


rep(''' * 0.7: el companero puede ser otra persona [cooperativo online por salas].''',
    ''' * 0.10: clase Alquimista [Frasco, Brebaje, Catalizador, Destilacion, Gran Mezcla] y su companera Ilse [.bat v8.1].
 * 0.7: el companero puede ser otra persona [cooperativo online por salas].''')
rep('const CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker"];',
    'const CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista"];')

rep('''      def: "Sed de Sangre", defTxt: "Dano a toda la horda y te curas 40% del dano durante 3 turnos.",
    },
  };''', '''      def: "Sed de Sangre", defTxt: "Dano a toda la horda y te curas 40% del dano durante 3 turnos.",
    },
    Alquimista: {
      rol: "Llena a la horda de estados, los hace estallar y prepara brebajes para el grupo.",
      don: "Bolsillo de Nell", donTxt: "Empiezas cada pelea con una Pocion de Campo: cura 35% de la vida a ti o a tu companero.",
      hab: "Frasco", habTxt: "Dano a toda la horda y le pones Acido [veneno], Brasa [fuego] o Escarcha x1 [x2 en rango 4].",
      a2: "Brebaje", a2Txt: "Mejora a ti o a tu companero 3 turnos y no gasta tu turno. Rango 1: Furia, Piel de Piedra y Tonico. Rango 2: Presteza. Rango 3: Ojo de Halcon. Rango 4: Claridad.",
      a3: "Catalizador", a3Txt: "Detona los estados de la horda: cada acumulacion de veneno, fuego o escarcha hace 55/70/85/100% de tu ataque a cada enemigo, y se gasta.",
      pas: "Destilacion", pasTxt: "Tus pociones y tu Pocion de Campo curan +20/35/50%.",
      def: "Gran Mezcla", defTxt: "Dano a toda la horda y le pones veneno x2, fuego x2 y escarcha x1.",
    },
  };

  /* v8.1: brebajes del Alquimista. "rango" = rango de la Activa 2 que lo desbloquea */
  const BREBAJES = [
    { id: "FURIA", nombre: "Furia Embotellada", rango: 1 },
    { id: "PIEL", nombre: "Piel de Piedra", rango: 1 },
    { id: "TONICO", nombre: "Tonico Vital", rango: 1 },
    { id: "PRESTEZA", nombre: "Presteza", rango: 2 },
    { id: "HALCON", nombre: "Ojo de Halcon", rango: 3 },
    { id: "CLARIDAD", nombre: "Claridad", rango: 4 },
  ];
  const valorBreb = (id, r) => cfg(`breb_${id.toLowerCase()}_base`) + r * cfg(`breb_${id.toLowerCase()}_rango`);
  function textoBrebaje(id, r) {
    const v = valorBreb(id, r);
    return {
      FURIA: `+${v}% de dano`,
      PIEL: `-${v}% de dano recibido`,
      TONICO: `cura ${v}% de la vida por turno`,
      PRESTEZA: `${v}% de golpear 2 veces con el ataque normal [y ${cfg("breb_presteza3_base") + r * cfg("breb_presteza3_rango")}% de un tercer golpe]`,
      HALCON: `+${v}% de critico`,
      CLARIDAD: `+${v} de energia por turno`,
    }[id];
  }
  /* El brebaje que tiene cada uno: c.breb [tu] y c.brebC [companero] = { tipo, r, t } */
  const brebDe = (b, id) => (b && b.t > 0 && b.tipo === id ? valorBreb(id, b.r) : 0);
  const brebYo = (s, id) => (s.combate ? brebDe(s.combate.breb, id) : 0);
  const brebCompa = (s, id) => (s.combate ? brebDe(s.combate.brebC, id) : 0);
  /* Acumulaciones que puede detonar el Catalizador [veneno, fuego y escarcha de la horda] */
  function acumHorda(s) {
    const c = s.combate;
    if (!c) return 0;
    return (c.veneno > 0 ? c.venAcum : 0) + (c.quemado > 0 ? c.queAcum : 0) + c.hielo;
  }
  const pctCatal = (s) => cfg("catal_base") + s.a3R * cfg("catal_rango");
  const danoCatal = (s) => furia(s, div(s.ataque * pctCatal(s) * acumHorda(s), 100));
  /* Destilacion: tus pociones curan mas */
  const destilar = (s, n) => (s.clase === "Alquimista" && s.pasR > 0 ? div(n * (100 + pasiva(s, "destil")), 100) : n);''')

rep('''    Berserker: { quien: "Superviviente de otro clan del norte.", hab: "Grito de Sangre", habTxt: "Te da 30 de energia y el entra en furia.",
      def: "Sed de Sangre", defTxt: "Golpea a toda la horda y se cura." },
  };''', '''    Berserker: { quien: "Superviviente de otro clan del norte.", hab: "Grito de Sangre", habTxt: "Te da 30 de energia y el entra en furia.",
      def: "Sed de Sangre", defTxt: "Golpea a toda la horda y se cura." },
    Alquimista: { quien: "Aprendiz del taller del puerto.", hab: "Brebaje", habTxt: "Te da Furia Embotellada [+30% de dano], o Piel de Piedra [-30% de dano] si tienes poca vida. Si la horda tiene 4 estados o mas, los detona.",
      def: "Gran Mezcla", defTxt: "Golpea a toda la horda y le pone veneno y fuego." },
  };''')
rep('const ARMA_COFRE = { Guerrero: "Mandoble", Mago: "Baculo", Picaro: "Dagas Gemelas", Paladin: "Martillo", Berserker: "Hacha" };',
    'const ARMA_COFRE = { Guerrero: "Mandoble", Mago: "Baculo", Picaro: "Dagas Gemelas", Paladin: "Martillo", Berserker: "Hacha", Alquimista: "Alambique" };')
rep('''      LEG_Berserker: "Golpe Salvaje cuesta la mitad de vida",
    }[r.cod] || "";''', '''      LEG_Berserker: "Golpe Salvaje cuesta la mitad de vida",
      LEG_Alquimista: `cada enemigo que muere por el Catalizador te devuelve ${cfg("transmutacion")} de energia`,
    }[r.cod] || "";''')

# --- companero: brebajes que recibe y su IA ---
rep('''  function compaDano(s, mult) {
    let d = div(s.compa.atk * mult, 100) + azar(5);
    if (s.compa.furia > 0) d = div(d * 150, 100);
    return d;
  }
  function compaGolpe(s, e, mult, log) {
    let d = compaDano(s, mult);
    const crit = pct(s.compa.crit);''', '''  function compaDano(s, mult) {
    let d = div(s.compa.atk * mult, 100) + azar(5);
    if (s.compa.furia > 0) d = div(d * 150, 100);
    if (brebCompa(s, "FURIA")) d = div(d * (100 + brebCompa(s, "FURIA")), 100);
    return d;
  }
  function compaGolpe(s, e, mult, log) {
    let d = compaDano(s, mult);
    const crit = pct(s.compa.crit + brebCompa(s, "HALCON"));''')
rep('''  function compaAtacar(s, log) {
    compaGolpe(s, compaObjetivo(s), 100, log);
    s.compa.en = Math.min(s.compa.enMax, s.compa.en + s.compa.gana);
  }''', '''  function compaAtacar(s, log) {
    compaGolpe(s, compaObjetivo(s), 100, log);
    presteza(s, log, true);
    s.compa.en = Math.min(s.compa.enMax, s.compa.en + s.compa.gana);
  }
  /* Presteza: golpes extra del ataque normal [2 y, a veces, 3] */
  function presteza(s, log, compa) {
    const c = s.combate;
    const b = compa ? c.brebC : c.breb;
    if (!b || b.t <= 0 || b.tipo !== "PRESTEZA") return;
    const p2 = valorBreb("PRESTEZA", b.r);
    const p3 = cfg("breb_presteza3_base") + b.r * cfg("breb_presteza3_rango");
    for (let n = 2; n <= 3; n++) {
      if (!vivos(s).length || !pct(n === 2 ? p2 : p3)) return;
      log.push({ t: "combo", m: `Presteza: ${n === 2 ? "segundo" : "tercer"} golpe.` });
      if (compa) compaGolpe(s, compaObjetivo(s), 100, log);
      else {
        const e = vivos(s)[0];
        let d = s.ataque + azar(6) - 2;
        d = critico(s, d, log);
        d = furia(s, d);
        const r = danar(s, e, d, log);
        log.push({ t: "yo", m: `Golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
        golpeDirecto(s, e, log);
        efectosArma(s, e, r, log);
      }
    }
  }''')
rep('''  function ticksCompa(s) {
    const k = s.compa;
    if (k.efectos && k.efectos.regen) curarCompa(s, k.efectos.regen);''', '''  function ticksCompa(s) {
    const k = s.compa;
    if (k.efectos && k.efectos.regen) curarCompa(s, k.efectos.regen);
    if (brebCompa(s, "TONICO")) curarCompa(s, div(k.vidaMax * brebCompa(s, "TONICO"), 100));
    if (brebCompa(s, "CLARIDAD")) k.en = Math.min(k.enMax, k.en + brebCompa(s, "CLARIDAD"));''')
rep('''  function golpearCompa(s, n, log, texto) {
    const k = s.compa;
    k.vida -= n;''', '''  function golpearCompa(s, n, log, texto) {
    const k = s.compa;
    if (brebCompa(s, "PIEL")) n = Math.max(1, div(n * (100 - brebCompa(s, "PIEL")), 100));
    k.vida -= n;''')

ILSE = '''      case "Alquimista": {
        const sinBreb = !(c.breb && c.breb.t > 0);
        if (compaDefLista(s)) {
          compaGastaDef(s);
          ilseMezcla(s, log);
        } else if (k.en >= costoHab && acumHorda(s) >= 4) {
          k.en -= costoHab;
          ilseCatalizador(s, log);
        } else if (k.en >= costoHab && sinBreb) {
          k.en -= costoHab;
          ilseBrebaje(s, log);
        } else compaAtacar(s, log);
        break;
      }
      default: compaAtacar(s, log);'''
rep('''      default: compaAtacar(s, log);
    }
    if (k.en > k.enMax) k.en = k.enMax;
  }''', ILSE + '''
    }
    if (k.en > k.enMax) k.en = k.enMax;
  }
  /* Ilse, la Alquimista companera */
  function ilseBrebaje(s, log) {
    const c = s.combate;
    const tipo = s.vida < div(s.vidaMax, 2) ? "PIEL" : "FURIA";
    c.breb = { tipo, r: 2, t: cfg("breb_turnos") };
    log.push({ t: "compa", m: `${s.compa.nom} te lanza un frasco: ${BREBAJES.find((b) => b.id === tipo).nombre}, ${textoBrebaje(tipo, 2)} durante ${cfg("breb_turnos")} turnos.` });
  }
  function ilseCatalizador(s, log) {
    const n = acumHorda(s);
    const d = compaDano(s, 20 * n);
    gastarEstados(s, 0);
    fxTipo = "reaccion";
    danarTodos(s, d, log, "compa");
    fxTipo = null;
    log.push({ t: "compa", m: `${s.compa.nom} lanza un catalizador: ${n} estados estallan y hacen ${d} a toda la horda.` });
  }
  function ilseMezcla(s, log) {
    const d = compaArea(s, 100, log);
    envenenarHorda(s, 1, log);
    quemarHorda(s, 1, cfg("dur_quemado"), log);
    log.push({ t: "compa", m: `${s.compa.nom} vacia su bolsa de frascos: Gran Mezcla, ${d} a toda la horda, que queda envenenada y ardiendo.` });
  }''')

rep('''    if (k.clase === "Berserker") return k.furia <= 0;
    return true;
  }''', '''    if (k.clase === "Berserker") return k.furia <= 0;
    if (k.clase === "Alquimista") return acumHorda(s) >= 4 || !(s.combate.breb && s.combate.breb.t > 0);
    return true;
  }''')
rep('''      } else if (k.clase === "Berserker") {
        ganarEnergia(s, 30);
        k.furia = 2;
        log.push({ t: "compa", m: `${nom} ruge: Grito de Sangre. Su companero recupera 30 de energia y ${nom} entra en furia.` });
      }''', '''      } else if (k.clase === "Berserker") {
        ganarEnergia(s, 30);
        k.furia = 2;
        log.push({ t: "compa", m: `${nom} ruge: Grito de Sangre. Su companero recupera 30 de energia y ${nom} entra en furia.` });
      } else if (k.clase === "Alquimista") {
        if (acumHorda(s) >= 4) ilseCatalizador(s, log); else ilseBrebaje(s, log);
      }''')
rep('''      } else if (k.clase === "Berserker") {
        const d = compaArea(s, 130, log);
        const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 20, 100)));
        log.push({ t: "compa", m: `${nom} se lanza contra todos: Sed de Sangre, ${d} a toda la horda. Recupera ${n} HP.` });
      }
    } else if (accion === "pocion") {''', '''      } else if (k.clase === "Berserker") {
        const d = compaArea(s, 130, log);
        const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 20, 100)));
        log.push({ t: "compa", m: `${nom} se lanza contra todos: Sed de Sangre, ${d} a toda la horda. Recupera ${n} HP.` });
      } else if (k.clase === "Alquimista") ilseMezcla(s, log);
    } else if (accion === "pocion") {''')
rep('''    if (accion === "atacar") compaGolpe(s, enemigo(), 100, log), k.en = Math.min(k.enMax, k.en + k.gana);''',
    '''    if (accion === "atacar") compaGolpe(s, enemigo(), 100, log), presteza(s, log, true), k.en = Math.min(k.enMax, k.en + k.gana);''')

# --- migracion: nada que devolver, solo campos nuevos del combate ---
rep('''    if (s.version < 7 && s.combate) {''', '''    if (s.combate) {
      const c = s.combate;
      if (c.breb === undefined) c.breb = null;
      if (c.brebC === undefined) c.brebC = null;
      if (c.pocCampo === undefined) c.pocCampo = 0;
    }
    if (s.version < 7 && s.combate) {''')

# --- talentos nuevos ---
rep('''      A1ACUM: 0, A1ATURDE: 0, A1SANG: 0, AFINIDAD: 0, DONPCT: 0, DONX: 0, PASPCT: 0 };''',
    '''      A1ACUM: 0, A1ATURDE: 0, A1SANG: 0, AFINIDAD: 0, DONPCT: 0, DONX: 0, PASPCT: 0,
      FRASCO2: 0, BREBCOSTO: 0, CADENA: 0, MEZCLA2: 0, VOLATIL: 0, BOLSILLO2: 0 };''')
rep('''      afinidad: tal.AFINIDAD, donpct: tal.DONPCT, donx: tal.DONX, paspct: tal.PASPCT };''',
    '''      afinidad: tal.AFINIDAD, donpct: tal.DONPCT, donx: tal.DONX, paspct: tal.PASPCT,
      frasco2: tal.FRASCO2, cadena: tal.CADENA, mezcla2: tal.MEZCLA2, volatil: tal.VOLATIL, bolsillo2: tal.BOLSILLO2 };
    if (tal.VOLATIL) s.tal.enfr += 1;''')
rep('''    s.costoA2 = Math.max(0, cfg("a2_" + s.clase) - (s.clase === "Berserker" ? 0 : tal.A2COSTO));''',
    '''    s.costoA2 = Math.max(0, cfg("a2_" + s.clase) - (s.clase === "Berserker" ? 0 : tal.A2COSTO) - tal.BREBCOSTO);''')

# --- horda nueva: brebajes y Pocion de Campo ---
rep('''      a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0, consagrar: 0, rugido: 0,
      gritoCont: 0,''', '''      a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0, consagrar: 0, rugido: 0,
      breb: null, brebC: null, pocCampo: s.clase === "Alquimista" ? 1 + s.tal.bolsillo2 : 0,
      gritoCont: 0,''')

# --- dano: Furia Embotellada y Ojo de Halcon ---
rep('''    if (c.runa === "DOBLE" && c.runaTurnos > 0) d *= 2;
    if (s.clase === "Berserker" && s.vida > 0 && s.pasR > 0) {''', '''    if (c.runa === "DOBLE" && c.runaTurnos > 0) d *= 2;
    if (brebYo(s, "FURIA")) d = div(d * (100 + brebYo(s, "FURIA")), 100);
    if (s.clase === "Berserker" && s.vida > 0 && s.pasR > 0) {''')
rep('''    let prob = s.critico;
    c.fueCrit = 0;''', '''    let prob = s.critico + brebYo(s, "HALCON");
    c.fueCrit = 0;''')

# --- acciones con opcion: "habilidad:VEN", "hab2:FURIA:compa" ---
rep('''    const objetivo = () => {
      const v = vivos(s);
      return c.enemigos[idx] && c.enemigos[idx].hp > 0 ? c.enemigos[idx] : v[0];
    };
''', '''    const objetivo = () => {
      const v = vivos(s);
      return c.enemigos[idx] && c.enemigos[idx].hp > 0 ? c.enemigos[idx] : v[0];
    };
    let opc = [];
    if (/^(habilidad|hab2|hab3|definitiva):/.test(accion)) { opc = accion.split(":").slice(1); accion = accion.split(":")[0]; }
''')
rep('''      if (s.itm.sobre) {
        c.golpesBasicos += 1;
        if (c.golpesBasicos % 4 === 0) { d *= 2; log.push({ t: "crit", m: "Guantelete del Herrero: cuarto golpe, dano doble." }); }
      }
      ganarEnergia(s, s.ganaAtk);
      const r = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, r, log);
      if (s.tal.robo) curar(s, Math.max(1, div(r * s.tal.robo, 100)), log, "Robo de vida");
      if (c.sed > 0) curar(s, amplificar(s, div(r * cfg("sed"), 100)), log, "Sed de Sangre");''', '''      if (s.itm.sobre) {
        c.golpesBasicos += 1;
        if (c.golpesBasicos % 4 === 0) { d *= 2; log.push({ t: "crit", m: "Guantelete del Herrero: cuarto golpe, dano doble." }); }
      }
      ganarEnergia(s, s.ganaAtk);
      const r = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, r, log);
      if (s.tal.robo) curar(s, Math.max(1, div(r * s.tal.robo, 100)), log, "Robo de vida");
      if (c.sed > 0) curar(s, amplificar(s, div(r * cfg("sed"), 100)), log, "Sed de Sangre");
      presteza(s, log, false);''')
rep('''      if (!puedeHabilidad(s)) return { log: [{ t: "info", m: "No puedes usar tu habilidad ahora." }], sinTurno: true };
      habilidad(s, objetivo(), log);''', '''      if (!puedeHabilidad(s)) return { log: [{ t: "info", m: "No puedes usar tu habilidad ahora." }], sinTurno: true };
      habilidad(s, objetivo(), log, opc);''')
rep('''      if (!puedeHab2(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a2} no esta lista.` }], sinTurno: true };
      habilidad2(s, objetivo(), log);''', '''      if (!puedeHab2(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a2} no esta lista.` }], sinTurno: true };
      if (s.clase === "Alquimista" && !brebajeValido(s, opc[0])) return { log: [{ t: "info", m: "Todavia no sabes preparar ese brebaje." }], sinTurno: true };
      habilidad2(s, objetivo(), log, opc);
      if (s.clase === "Alquimista") return { log, sinTurno: true };''')
rep('''      curar(s, 50 + acc(s, "CALQUIMIA"), log, "Pocion");
    } else if (accion === "pocion_compa") {''', '''      curar(s, destilar(s, 50 + acc(s, "CALQUIMIA")), log, "Pocion");
    } else if (accion === "campo" || accion === "campo_compa") {
      if (!c.pocCampo) return { log: [{ t: "info", m: "Ya usaste tu Pocion de Campo en esta pelea." }], sinTurno: true };
      if (accion === "campo_compa" && !s.compa) return { log: [{ t: "info", m: "No tienes companero." }], sinTurno: true };
      c.pocCampo -= 1;
      pocionCampo(s, accion === "campo_compa", log);
    } else if (accion === "pocion_compa") {''')

# --- Activa 1: Frasco ---
rep('''  function habilidad(s, e, log) {
    const c = s.combate;
    const k = s.clase;''', '''  function habilidad(s, e, log, opc = []) {
    const c = s.combate;
    const k = s.clase;''')
rep('''      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por acumulacion.");
    }
  }''', '''      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por acumulacion.");
    } else if (k === "Alquimista") frasco(s, opc[0] || "VEN", log);
  }

  /* Frasco: VEN [Acido, veneno], FUE [Brasa, fuego] o ESC [Escarcha] */
  const FRASCOS = { VEN: "Acido", FUE: "Brasa", ESC: "Escarcha" };
  function frasco(s, tipo, log) {
    const c = s.combate;
    if (!FRASCOS[tipo]) tipo = "VEN";
    const d = modHab(s, furia(s, div(s.ataque * cfg("frasco"), 100)));
    danarTodos(s, d, log);
    let n = 1 + s.tal.frasco2 + (s.habR >= 4 ? 1 : 0) + (s.fragmento ? 1 : 0);
    if (tipo === "ESC" && tieneRuna(s, "ESCAR")) n += 1;
    log.unshift({ t: "yo", m: `Frasco de ${FRASCOS[tipo]}: ${d} de dano a toda la horda.` });
    if (!vivos(s).length) return;
    if (tipo === "VEN") envenenarHorda(s, n, log, "La horda queda envenenada x{n}: {d} por turno.");
    else if (tipo === "FUE") quemarHorda(s, n, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    else escarchar(s, n, log);
    if (compaActivo(s)) {
      s.compa.en = Math.min(s.compa.enMax, s.compa.en + cfg("duo_frasco"));
      log.push({ t: "combo", m: `Duo: ${s.compa.nom} aprovecha tu frasco: +${cfg("duo_frasco")} de energia.` });
    }
  }
  /* Quita los estados de la horda [el Catalizador]; con Reaccion en Cadena deja "queda" de cada uno */
  function gastarEstados(s, queda) {
    const c = s.combate;
    if (c.venAcum > 0) { c.venAcum = Math.min(queda, c.venAcum); if (!c.venAcum) c.veneno = 0; }
    if (c.queAcum > 0) { c.queAcum = Math.min(queda, c.queAcum); if (!c.queAcum) c.quemado = 0; }
    if (c.hielo > 0) { c.hielo = Math.min(queda, c.hielo); if (!c.hielo) c.hieloF = 0; }
  }
  function brebajeValido(s, id) {
    const b = BREBAJES.find((x) => x.id === (id || "FURIA"));
    return !!b && s.a2R >= b.rango;
  }
  function brebajesDisponibles(s) {
    return BREBAJES.map((b) => ({ ...b, ok: s.a2R >= b.rango, txt: textoBrebaje(b.id, Math.max(b.rango, s.a2R)) }));
  }
  function pocionCampo(s, alCompa, log) {
    const k = s.compa;
    if (alCompa && k) {
      const n = destilar(s, div(k.vidaMax * cfg("poc_campo"), 100));
      if (k.caido) {
        k.caido = false;
        k.vida = n;
        log.push({ t: "bien", m: `Le das la Pocion de Campo a ${k.nom} y se levanta con ${n} HP.`, compa: -n });
      } else log.push({ t: "bien", m: `Le das la Pocion de Campo a ${k.nom}: recupera ${curarCompa(s, n)} HP.`, compa: -n });
      return;
    }
    curar(s, destilar(s, div(s.vidaMax * cfg("poc_campo"), 100)), log, "Pocion de Campo");
  }''')

# --- Activa 2: Brebaje ---
rep('''  function habilidad2(s, e, log) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a2R;''', '''  function habilidad2(s, e, log, opc = []) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a2R;''')
rep('''        if (c.venenoPj > 0) { c.venenoPj = 0; c.venPjAcum = 0; log.push({ t: "bien", m: "La luz te limpia el veneno." }); }
      }
    }
  }''', '''        if (c.venenoPj > 0) { c.venenoPj = 0; c.venPjAcum = 0; log.push({ t: "bien", m: "La luz te limpia el veneno." }); }
      }
    } else if (k === "Alquimista") brebaje(s, opc[0] || "FURIA", opc[1] === "compa", log);
  }

  function brebaje(s, tipo, alCompa, log) {
    const c = s.combate;
    const r = s.a2R;
    const b = BREBAJES.find((x) => x.id === tipo);
    const hayCompa = compaActivo(s);
    const turnos = cfg("breb_turnos") + (s.tal.mezcla2 && !hayCompa ? 2 : 0);
    const nuevo = () => ({ tipo, r, t: turnos });
    const paraMi = !alCompa || !hayCompa || s.tal.mezcla2;
    const paraCompa = hayCompa && (alCompa || s.tal.mezcla2);
    if (paraMi) {
      c.breb = nuevo();
      if (c.venenoPj > 0 && c.venPjAcum > 0) {
        c.venPjAcum -= 1;
        if (!c.venPjAcum) c.venenoPj = 0;
        log.push({ t: "bien", m: "El brebaje te quita una acumulacion de veneno." });
      }
    }
    if (paraCompa) c.brebC = nuevo();
    const quien = paraMi && paraCompa ? `tu y ${s.compa.nom} bebeis` : paraCompa ? `${s.compa.nom} bebe` : "bebes";
    log.unshift({ t: "yo", m: `Brebaje: ${quien} ${b.nombre}, ${textoBrebaje(tipo, r)} durante ${turnos} turnos. No gastas el turno.` });
  }''')

# --- Activa 3: Catalizador ---
rep('''  function puedeHab3(s) {
    const c = s.combate;
    if (!c || s.a3R < 1 || c.a3Cd > 0 || c.pjAturdido) return false;
    return s.energia >= s.costoA3;
  }''', '''  function puedeHab3(s) {
    const c = s.combate;
    if (!c || s.a3R < 1 || c.a3Cd > 0 || c.pjAturdido) return false;
    if (s.clase === "Alquimista" && !acumHorda(s)) return false;
    return s.energia >= s.costoA3;
  }''')
rep('''    } else if (k === "Berserker") {
      c.rugido = cfg("rugido_turnos") + 1;
      const ira = cfg("rugido_ira") + s.tal.a3ira;
      s.energia = Math.min(s.energiaMax, s.energia + ira);
      log.unshift({ t: "yo", m: `Rugido de Sangre: la horda pega ${rugidoPct(s)}% menos ${cfg("rugido_turnos")} turnos y ganas ${ira} de Ira.` });
    }
  }''', '''    } else if (k === "Berserker") {
      c.rugido = cfg("rugido_turnos") + 1;
      const ira = cfg("rugido_ira") + s.tal.a3ira;
      s.energia = Math.min(s.energiaMax, s.energia + ira);
      log.unshift({ t: "yo", m: `Rugido de Sangre: la horda pega ${rugidoPct(s)}% menos ${cfg("rugido_turnos")} turnos y ganas ${ira} de Ira.` });
    } else if (k === "Alquimista") {
      const n = acumHorda(s);
      const d = danoCatal(s);
      const antes = vivos(s).length;
      gastarEstados(s, s.tal.cadena ? 1 : 0);
      fxTipo = "reaccion";
      danarTodos(s, d, log);
      fxTipo = null;
      log.unshift({ t: "yo", m: `Catalizador: ${n} acumulacion${n > 1 ? "es" : ""} estallan y hacen ${d} a cada enemigo.` });
      if (s.tal.cadena) log.push({ t: "combo", m: "Reaccion en Cadena: queda 1 acumulacion de cada estado." });
      const muertos = antes - vivos(s).length;
      if (muertos > 0 && tieneRuna(s, "LEG_Alquimista")) {
        ganarEnergia(s, muertos * cfg("transmutacion"));
        log.push({ t: "combo", m: `Transmutacion: recuperas ${muertos * cfg("transmutacion")} de energia.` });
      }
    }
  }''')

# --- Definitiva: Gran Mezcla ---
rep('''    } else if (k === "Berserker") {
      c.sed = s.corona ? 6 : 4;''', '''    } else if (k === "Alquimista") {
      let d = modDef(s, furia(s, div(s.ataque * cfg("mezcla"), 100)));
      if (s.tal.volatil) d = div(d * (100 + s.tal.volatil), 100);
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Gran Mezcla: vacias todos tus frascos sobre la horda, ${d} a cada enemigo.` });
      if (!vivos(s).length) return;
      envenenarHorda(s, 2, log);
      quemarHorda(s, 2, cfg("dur_quemado"), log);
      escarchar(s, 1, log);
      log.push({ t: "bien", m: `La horda queda envenenada x${c.venAcum} y ardiendo x${c.queAcum}.` });
      if (s.corona) aturdirHorda(s, 1, true, log);
    } else if (k === "Berserker") {
      c.sed = s.corona ? 6 : 4;''')

# --- turno: duracion de los brebajes, Claridad, Tonico y Piel de Piedra ---
rep('''    if (c.rugido > 0) c.rugido -= 1;
    if (c.inmuneAturdir > 0) c.inmuneAturdir -= 1;''', '''    if (c.rugido > 0) c.rugido -= 1;
    if (brebYo(s, "CLARIDAD")) ganarEnergia(s, s.clase === "Berserker" ? cfg("breb_claridad_ira") : brebYo(s, "CLARIDAD"));
    if (c.inmuneAturdir > 0) c.inmuneAturdir -= 1;''')
rep('''    if (s.itm.regen && s.vida < s.vidaMax) curar(s, s.itm.regen, log, "Corazon Latente");''',
    '''    if (s.itm.regen && s.vida < s.vidaMax) curar(s, s.itm.regen, log, "Corazon Latente");
    if (brebYo(s, "TONICO") && s.vida < s.vidaMax) curar(s, div(s.vidaMax * brebYo(s, "TONICO"), 100), log, "Tonico Vital");''')
rep('''    if (acc(s, "CGUARDIA")) d = div(d * (100 - acc(s, "CGUARDIA")), 100);''',
    '''    if (acc(s, "CGUARDIA")) d = div(d * (100 - acc(s, "CGUARDIA")), 100);
    if (brebYo(s, "PIEL")) d = Math.max(1, div(d * (100 - brebYo(s, "PIEL")), 100));''')

# --- pociones con Destilacion ---
rep('''    s.vida = Math.min(s.vidaMax, s.vida + 50 + acc(s, "CALQUIMIA"));''',
    '''    s.vida = Math.min(s.vidaMax, s.vida + destilar(s, 50 + acc(s, "CALQUIMIA")));''')
rep('''    if (k.caido) {
      k.caido = false;
      k.vida = div(k.vidaMax * 40, 100);
      log.push({ t: "bien", m: `Le das una Pocion a ${k.nom} y se levanta con ${k.vida} HP.`, compa: -k.vida });
    } else {
      const n = curarCompa(s, div(k.vidaMax, 2));''', '''    if (k.caido) {
      k.caido = false;
      k.vida = Math.min(k.vidaMax, destilar(s, div(k.vidaMax * 40, 100)));
      log.push({ t: "bien", m: `Le das una Pocion a ${k.nom} y se levanta con ${k.vida} HP.`, compa: -k.vida });
    } else {
      const n = curarCompa(s, destilar(s, div(k.vidaMax, 2)));''')

rep('''  /* El resto del turno: estados, veneno, horda y tu regeneracion */
  function restoTurno(s, log) {''', '''  /* v8.1: los brebajes cuentan rondas completas [tu accion + la horda] */
  function restoTurno(s, log) {
    const r = restoRonda(s, log);
    const c = s.combate;
    if (c) {
      if (c.breb && c.breb.t > 0) c.breb.t -= 1;
      if (c.brebC && c.brebC.t > 0) c.brebC.t -= 1;
    }
    return r;
  }
  /* El resto del turno: estados, veneno, horda y tu regeneracion */
  function restoRonda(s, log) {''')

# --- lista de habilidades para la pantalla ---
rep('''    const costo3 = s.costoA3 ? `${s.costoA3} de ${ener}` : `gratis, +${cfg("rugido_ira") + s.tal.a3ira} de ira`;''',
    '''    let costo3 = s.costoA3 ? `${s.costoA3} de ${ener}` : `gratis, +${cfg("rugido_ira") + s.tal.a3ira} de ira`;
    if (s.clase === "Alquimista" && s.combate) costo3 = acumHorda(s) ? `${s.costoA3} de ${ener} | ${danoCatal(s)} a cada uno` : "la horda no tiene estados";''')
rep('''    habilidades, puedeHab2, puedeHab3, opcionesPuntoNivel: NIVEL_RANGO,''',
    '''    habilidades, puedeHab2, puedeHab3, opcionesPuntoNivel: NIVEL_RANGO,
    BREBAJES, FRASCOS, brebajesDisponibles, textoBrebaje, acumHorda, danoCatal,''')
rep('const VERSION_ESTADO = 8;', 'const VERSION_ESTADO = 9;')
rep('''    s.version = 8;
    recalcular(s);''', '''    s.version = VERSION_ESTADO;
    recalcular(s);''')

# --- Nell reconoce el mandil del Alquimista y le regala una pocion [una vez por partida] ---
rep('''      ev.frase = T["nellf_" + (azar(6) + 1)];
    }''', '''      ev.frase = T["nellf_" + (azar(6) + 1)];
      if (s.clase === "Alquimista" && !s.regaloNell) {
        s.regaloNell = 1;
        s.pociones += 1;
        ev.frase = `${T.nellf_ALQ} [+1 Pocion]`;
      }
    }''')

open(p, "w").write(s)
print("OK motor 0.10")
