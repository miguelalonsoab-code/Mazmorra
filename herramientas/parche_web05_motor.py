"""Parche del motor web 0.4.1 -> 0.5: modo cooperativo con companero controlado por el juego,
copiado del .bat v7.0 (:calc_compa, :turno_compa, :ia_compa_<Clase>, :atk_enemigo_coop, :dano_compa,
:rescate_compa, :duo_definitiva, :duo_martillo, :compa_fin_horda, :escalar_coop)."""
import sys

RUTA = "js/motor.js"
s = open(RUTA, encoding="utf-8").read()


def rep(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    s = s.replace(viejo, nuevo)


rep(" * 0.4.1: Presion del Abismo,", " * 0.5: modo cooperativo con companero controlado por el juego [como el .bat v7.0].\n * 0.4.1: Presion del Abismo,")
rep("const VERSION_ESTADO = 4;", "const VERSION_ESTADO = 5;")

# ---------------------------------------------------------------- datos de los companeros
rep("""  const DIFICULTAD = {""", """  /* Companeros del cooperativo: nombre de compa_nom_<Clase> en el .bat */
  const COMPANEROS = {
    Guerrero: { quien: "Sargento de una compania perdida.", hab: "Provocar", habTxt: "La horda le ataca solo a el 2 turnos y le hace 30% menos.",
      def: "Torbellino de Acero", defTxt: "Golpea a toda la horda." },
    Mago: { quien: "Aprendiz de la Academia, curiosa y valiente.", hab: "Escudo Arcano", habTxt: "Te pone un escudo que absorbe dano cuando te queda poca vida.",
      def: "Lluvia de Meteoros", defTxt: "Golpea a toda la horda y la deja ardiendo." },
    Picaro: { quien: "Viejo socio de la Hermandad del Tunel.", hab: "Marca", habTxt: "Marca al enemigo mas duro: los dos le haceis +25% de dano 3 turnos.",
      def: "Asesinato", defTxt: "Remata al que tenga menos del 30% de vida; si no, golpe x2.2." },
    Paladin: { quien: "Hermana de la Orden del Alba.", hab: "Luz Sanadora", habTxt: "Cura 25% al mas herido de los dos.",
      def: "Juicio del Alba", defTxt: "Golpea a toda la horda y os cura a los dos." },
    Berserker: { quien: "Superviviente de otro clan del norte.", hab: "Grito de Sangre", habTxt: "Te da 30 de energia y el entra en furia.",
      def: "Sed de Sangre", defTxt: "Golpea a toda la horda y se cura." },
  };

  const DIFICULTAD = {""")

# ---------------------------------------------------------------- partida nueva con companero
rep("""  function nuevaPartida(clase, dificultad, vista = false, sinVentajas = false) {""",
    """  function nuevaPartida(clase, dificultad, vista = false, sinVentajas = false, compaClase = null) {""")
rep("""    s.sinVentajas = sinVentajas;""", """    s.sinVentajas = sinVentajas;
    s.compa = null;""")
rep("""    recalcular(s);
    s.vida = s.vidaMax;
    s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    descubrirEquipo(s);
    return s;
  }""", """    if (compaClase) prepararCompa(s, compaClase);
    recalcular(s);
    s.vida = s.vidaMax;
    s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    if (s.compa) { s.compa.vida = s.compa.vidaMax; s.compa.en = div(s.compa.enMax, 2); }
    descubrirEquipo(s);
    return s;
  }

  /* ------------------------------------------------------------ COMPANERO [cooperativo] */
  function prepararCompa(s, clase) {
    s.compa = { clase, nom: T["compa_nom_" + clase], vida: 1, en: 0, caido: false,
      provoca: 0, marca: -1, marcaT: 0, escudo: 0, furia: 0, defCd: 0 };
  }
  /* Como :calc_compa: mismas tablas de clase a tu nivel, con un equipo implicito que mejora con el piso */
  function calcCompa(s) {
    const k = s.compa;
    if (!k) return;
    const a = T["attr_" + k.clase].split(" ");
    const n = s.nivel - 1;
    const fue = +a[0] + div(n * +a[1], 10);
    const agi = +a[2] + div(n * +a[3], 10);
    const int = +a[4] + div(n * +a[5], 10);
    const b = T["base6_" + k.clase].split(" ").map(Number);
    const p = { FUE: fue, AGI: agi, INT: int }[a[6]];
    k.int = int;
    k.vidaMax = b[0] + fue * cfg("vida_por_fue") + s.piso * cfg("coop_vida_piso");
    k.atk = div((b[1] + p + 13 + s.piso * 3) * cfg("coop_poder"), 100);
    k.def = b[2] + div(agi, cfg("def_por_agi")) + 3 + s.piso * 2;
    k.crit = b[4] + div(agi, cfg("crit_por_agi"));
    k.enMax = k.clase === "Berserker" ? 100 : b[3] + int * cfg("en_por_int");
    k.gana = cfg("engana_" + k.clase) + 5;
    if (k.vida > k.vidaMax) k.vida = k.vidaMax;
    if (k.en > k.enMax) k.en = k.enMax;
  }
  const compaActivo = (s) => s.compa && !s.compa.caido;
  function curarCompa(s, n) {
    const k = s.compa;
    if (!k || k.caido) return 0;
    const antes = k.vida;
    k.vida = Math.min(k.vidaMax, k.vida + n);
    return k.vida - antes;
  }
  function golpearCompa(s, n, log, texto) {
    const k = s.compa;
    k.vida -= n;
    log.push({ t: "dano", m: texto.replace("{d}", n), compa: n });
    if (k.vida <= 0) {
      k.vida = 0; k.caido = true; k.provoca = 0;
      log.push({ t: "malo", m: `${k.nom} cae. Puedes levantarlo con una Pocion [Objetos].` });
    }
  }
  /* :atk_enemigo_coop: cada enemigo ataca al companero con cfg_coop_blanco %, siempre si provoca */
  const compaEsBlanco = (s) => compaActivo(s) && (s.compa.provoca > 0 || pct(cfg("coop_blanco")));

  function compaObjetivo(s) {
    const v = vivos(s);
    let obj = v.reduce((m, e) => (!m || e.hp < m.hp ? e : m), null);
    const k = s.compa;
    if (k.marcaT > 0 && s.combate.enemigos[k.marca] && s.combate.enemigos[k.marca].hp > 0) obj = s.combate.enemigos[k.marca];
    return obj;
  }
  function compaDano(s, mult) {
    let d = div(s.compa.atk * mult, 100) + azar(5);
    if (s.compa.furia > 0) d = div(d * 150, 100);
    return d;
  }
  function compaGolpe(s, e, mult, log) {
    let d = compaDano(s, mult);
    const crit = pct(s.compa.crit);
    if (crit) d *= 2;
    const r = danar(s, e, d, log, "compa");
    log.push({ t: "compa", m: `${s.compa.nom} golpea a ${e.nombre}${crit ? " con un critico" : ""}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });
    return r;
  }
  function compaArea(s, mult, log) {
    const d = compaDano(s, mult);
    danarTodos(s, d, log, "compa");
    return d;
  }
  function compaDefLista(s) {
    const k = s.compa;
    if (k.defCd > 0 || k.en < cfg("coop_costo_def")) return false;
    return vivos(s).length >= 2 || vivos(s).some(esJefe);
  }
  function compaGastaDef(s) { s.compa.en -= cfg("coop_costo_def"); s.compa.defCd = cfg("def_enfriamiento") + 1; }
  function compaAtacar(s, log) {
    compaGolpe(s, compaObjetivo(s), 100, log);
    s.compa.en = Math.min(s.compa.enMax, s.compa.en + s.compa.gana);
  }

  /* :turno_compa: despues de tu accion y antes de la horda */
  function turnoCompa(s, log) {
    const k = s.compa;
    const c = s.combate;
    if (!k || k.caido || !vivos(s).length) return;
    if (k.defCd > 0) k.defCd -= 1;
    if (k.provoca > 0) k.provoca -= 1;
    if (k.marcaT > 0) k.marcaT -= 1;
    if (k.furia > 0) k.furia -= 1;
    const costoHab = cfg("coop_costo_hab");
    const nom = k.nom;
    switch (k.clase) {
      case "Guerrero":
        if (compaDefLista(s)) {
          compaGastaDef(s);
          const d = compaArea(s, 120, log);
          log.push({ t: "compa", m: `${nom} gira con su espada: Torbellino de Acero, ${d} a toda la horda.` });
        } else if (k.provoca <= 0 && k.en >= costoHab && (s.vida < div(s.vidaMax, 2) || vivos(s).length >= 3)) {
          k.en -= costoHab;
          k.provoca = 2;
          log.push({ t: "compa", m: `${nom} golpea su escudo y grita: Provocar. La horda le atacara solo a el 2 turnos.` });
        } else compaAtacar(s, log);
        break;
      case "Mago":
        if (compaDefLista(s)) {
          compaGastaDef(s);
          const d = compaArea(s, 130, log);
          if (c.veneno < 2) c.veneno = 2;
          log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde 2 turnos.` });
        } else if (k.escudo <= 0 && k.en >= costoHab && s.vida < div(s.vidaMax * 60, 100)) {
          k.en -= costoHab;
          k.escudo = 20 + k.int * 3 + s.piso * 4;
          log.push({ t: "compa", m: `${nom} traza runas a tu alrededor: Escudo Arcano. Absorbera ${k.escudo} de dano.` });
        } else compaAtacar(s, log);
        break;
      case "Picaro":
        if (k.defCd <= 0 && k.en >= cfg("coop_costo_def")) {
          compaGastaDef(s);
          const e = compaObjetivo(s);
          log.push({ t: "compa", m: `${nom} desaparece entre las sombras: Asesinato.` });
          if (!esJefe(e) && div(e.hp * 100, e.max) < 30) {
            danar(s, e, e.hp, log, "compa");
            log.push({ t: "compa", m: `${nom} remata a ${e.nombre} de un solo golpe.` });
          } else compaGolpe(s, e, 220, log);
        } else if (k.marcaT <= 0 && k.en >= costoHab) {
          k.en -= costoHab;
          const e = vivos(s).reduce((m, x) => (!m || x.hp > m.hp ? x : m), null);
          k.marca = c.enemigos.indexOf(e);
          k.marcaT = 3;
          log.push({ t: "compa", m: `${nom} senala a ${e.nombre}: marcado. Los dos le haceis +${cfg("coop_marca")}% de dano 3 turnos.` });
        } else compaAtacar(s, log);
        break;
      case "Paladin": {
        const pj = div(s.vida * 100, s.vidaMax);
        const pc = div(k.vida * 100, k.vidaMax);
        if (k.en >= costoHab && (pj < 50 || pc < 50)) {
          k.en -= costoHab;
          if (pj <= pc) {
            const n = div(s.vidaMax * 25, 100);
            s.vida = Math.min(s.vidaMax, s.vida + n);
            log.push({ t: "compa", m: `${nom} te envuelve en Luz Sanadora: recuperas ${n} HP.` });
          } else {
            const n = curarCompa(s, div(k.vidaMax * 25, 100));
            log.push({ t: "compa", m: `${nom} reza en voz baja: Luz Sanadora. Se cura ${n} HP.` });
          }
        } else if (compaDefLista(s)) {
          compaGastaDef(s);
          const d = compaArea(s, 110, log);
          s.vida = Math.min(s.vidaMax, s.vida + div(s.vidaMax * 15, 100));
          curarCompa(s, div(k.vidaMax * 15, 100));
          log.push({ t: "compa", m: `${nom} clava su martillo en el suelo: Juicio del Alba, ${d} a toda la horda y os cura a los dos.` });
        } else compaAtacar(s, log);
        break;
      }
      case "Berserker":
        if (compaDefLista(s)) {
          compaGastaDef(s);
          const d = compaArea(s, 130, log);
          const n = curarCompa(s, div(k.vidaMax * 20, 100));
          log.push({ t: "compa", m: `${nom} se lanza contra todos: Sed de Sangre, ${d} a toda la horda. Recupera ${n} HP.` });
        } else if (k.furia <= 0 && k.en >= costoHab && s.energia < div(s.energiaMax, 2)) {
          k.en -= costoHab;
          ganarEnergia(s, 30);
          k.furia = 2;
          log.push({ t: "compa", m: `${nom} ruge: Grito de Sangre. Recuperas 30 de ${s.clase === "Berserker" ? "ira" : "energia"} y el entra en furia.` });
        } else compaAtacar(s, log);
        break;
      default: compaAtacar(s, log);
    }
    if (k.en > k.enMax) k.en = k.enMax;
  }

  /* Tu definitiva y tu Martillo tambien ayudan al companero [:duo_definitiva, :duo_martillo] */
  function duoDefinitiva(s, log) {
    const k = s.compa;
    if (!k) return;
    if (s.clase === "Paladin") {
      if (k.caido) {
        k.caido = false;
        k.vida = div(k.vidaMax * 30, 100);
        log.push({ t: "combo", m: `Duo: la luz del Juicio levanta a ${k.nom} con ${k.vida} HP.` });
      } else log.push({ t: "combo", m: `Duo: la luz del Juicio tambien cura a ${k.nom}: +${curarCompa(s, div(k.vidaMax * 20, 100))} HP.` });
      return;
    }
    if (k.caido) return;
    if (s.clase === "Guerrero" || s.clase === "Berserker") {
      k.furia = 3;
      log.push({ t: "combo", m: `Duo: ${k.nom} se enciende contigo: +50% de dano 3 turnos.` });
    } else {
      k.en = Math.min(k.enMax, k.en + 30);
      log.push({ t: "combo", m: `Duo: ${k.nom} aprovecha tu golpe: +30 de energia.` });
    }
  }
  function duoMartillo(s, cura, log) {
    if (!compaActivo(s)) return;
    log.push({ t: "combo", m: `Duo: el Martillo Sagrado tambien cura a ${s.compa.nom}: +${curarCompa(s, div(cura, 2))} HP.` });
  }

  /* Pocion para el companero: lo cura la mitad o lo levanta con 40%. Gasta tu turno. */
  function pocionCompa(s, log) {
    const k = s.compa;
    if (!k || s.pociones <= 0) return false;
    s.pociones -= 1;
    if (s.registroPiso) s.registroPiso.pociones += 1;
    if (k.caido) {
      k.caido = false;
      k.vida = div(k.vidaMax * 40, 100);
      log.push({ t: "bien", m: `Le das una Pocion a ${k.nom} y se levanta con ${k.vida} HP.`, compa: -k.vida });
    } else {
      const n = curarCompa(s, div(k.vidaMax, 2));
      log.push({ t: "bien", m: `Le das una Pocion a ${k.nom}: recupera ${n} HP.`, compa: -n });
    }
    return true;
  }
  function compaFinHorda(s, log) {
    const k = s.compa;
    if (!k) return;
    if (k.caido) {
      k.caido = false;
      k.vida = div(k.vidaMax * 25, 100);
      log.push({ t: "compa", m: `${k.nom} se levanta despues de la pelea con ${k.vida} HP.` });
    } else curarCompa(s, div(k.vidaMax * 20, 100));
  }""")

rep("""    if (s.version < 4) {
      s.abismo = s.abismo || false;""", """    if (s.version < 5) {
      s.compa = s.compa || null;
    }
    if (s.version < 4) {
      s.abismo = s.abismo || false;""")
rep("""      s.version = 4;
    }
    recalcular(s);
    descubrirEquipo(s);""", """      s.version = 4;
    }
    s.version = 5;
    recalcular(s);
    descubrirEquipo(s);""")

# ---------------------------------------------------------------- estadisticas: el companero sigue tu nivel y el piso
rep("""    if (s.vida > s.vidaMax) s.vida = s.vidaMax;
    if (s.energia > s.energiaMax) s.energia = s.energiaMax;
  }""", """    if (s.vida > s.vidaMax) s.vida = s.vidaMax;
    if (s.energia > s.energiaMax) s.energia = s.energiaMax;
    calcCompa(s);
  }""")

# ---------------------------------------------------------------- hordas: escalado y estado de pelea
rep("""    enemigos.forEach((e) => descubrirEnemigo(s, e));""", """    enemigos.forEach((e) => descubrirEnemigo(s, e));
    // Cooperativo [:escalar_coop]: el dano de la horda se reparte entre los dos
    if (s.compa) enemigos.forEach((e) => {
      e.max = div(e.max * cfg("coop_vida"), 100); e.hp = e.max;
      e.atk = div(e.atk * cfg("coop_atk"), 100);
    });
    if (s.compa) Object.assign(s.compa, { provoca: 0, marca: -1, marcaT: 0, escudo: 0, furia: 0, defCd: 0 });""")
rep("""      extra, runa: s.runaActiva, runaTurnos: 0, invisible: 0,""", """      extra, runa: s.runaActiva, runaTurnos: 0, invisible: 0, rescateUsado: 0,""")
rep("""          const nuevo = crearEnemigo(s, p, "B", false);
          descubrirEnemigo(s, nuevo);""", """          const nuevo = crearEnemigo(s, p, "B", false);
          if (s.compa) nuevo.atk = div(nuevo.atk * cfg("coop_atk"), 100);
          descubrirEnemigo(s, nuevo);""")

# ---------------------------------------------------------------- dano: marca de Vex y golpes del companero
rep("""  function danar(s, e, d, log, origen = "jugador") {
    if (e.estados && e.estados.guardia && origen !== "estado") d = div(d, 2);
    if (origen !== "estado" && valorDe(s, "EJECUT") && div(e.hp * 100, e.max) < 30) d = div(d * (100 + valorDe(s, "EJECUT")), 100);
    if (e.afijo) {
      const rompe = valorDe(s, "ROMPE");""", """  /* origen "compa": golpe del companero [sin tus runas; el rebote espinoso es para el] */
  function danar(s, e, d, log, origen = "jugador") {
    const k = s.compa;
    if (e.estados && e.estados.guardia && origen !== "estado") d = div(d, 2);
    if (k && k.marcaT > 0 && s.combate && s.combate.enemigos[k.marca] === e && origen !== "estado") d = div(d * (100 + cfg("coop_marca")), 100);
    if (origen !== "estado" && origen !== "compa" && valorDe(s, "EJECUT") && div(e.hp * 100, e.max) < 30) d = div(d * (100 + valorDe(s, "EJECUT")), 100);
    if (e.afijo) {
      const rompe = origen === "compa" ? 0 : valorDe(s, "ROMPE");""")
rep("""    if (e.afijo === "ESPIN" && origen !== "estado" && d > 0) {
      const reb = Math.max(1, div(d * cfg("espinoso_rebote"), 100));
      s.vida -= reb;""", """    if (e.afijo === "ESPIN" && origen === "compa" && d > 0) {
      k.vida = Math.max(1, k.vida - div(d * cfg("espinoso_rebote"), 100));
    } else if (e.afijo === "ESPIN" && origen !== "estado" && d > 0) {
      const reb = Math.max(1, div(d * cfg("espinoso_rebote"), 100));
      s.vida -= reb;""")

# ---------------------------------------------------------------- duo en tus habilidades y pocion al companero
rep("""      log.unshift({ t: "yo", m: `Martillo Sagrado: golpeas a ${e.nombre} por ${r}.` });
      curar(s, cura, log, "Martillo Sagrado");""", """      log.unshift({ t: "yo", m: `Martillo Sagrado: golpeas a ${e.nombre} por ${r}.` });
      curar(s, cura, log, "Martillo Sagrado");
      duoMartillo(s, cura, log);""")
rep("""      c.defCd = Math.max(2, cfg("def_enfriamiento") + 1 - s.itm.reloj - s.tal.enfr);
      definitiva(s, objetivo(), log);""", """      c.defCd = Math.max(2, cfg("def_enfriamiento") + 1 - s.itm.reloj - s.tal.enfr);
      definitiva(s, objetivo(), log);
      duoDefinitiva(s, log);""")
rep("""    } else if (accion === "elixir") {""", """    } else if (accion === "pocion_compa") {
      if (!pocionCompa(s, log)) return { log: [{ t: "info", m: "No tienes pociones." }], sinTurno: true };
    } else if (accion === "elixir") {""")

# ---------------------------------------------------------------- turno: el companero actua antes que la horda
rep("""  function finTurnoJugador(s, log) {
    const c = s.combate;
    c.turno += 1;""", """  function finTurnoJugador(s, log) {
    const c = s.combate;
    if (s.compa) {
      turnoCompa(s, log);
      if (!vivos(s).length) return victoria(s, log);
    }
    c.turno += 1;""")

# ---------------------------------------------------------------- la horda reparte sus ataques
rep("""    let fis = 0, arq = 0, nBase = 0, nCham = 0;
    vivos(s).forEach((e) => {
      e.turnos += 1;""", """    let fis = 0, arq = 0, nBase = 0, nCham = 0;
    const unEnemigo = (e) => {
      e.turnos += 1;""")
rep("""      if (e.estados.guardia) e.estados.guardia = 0;
      fis += e.atk;
    });""", """      if (e.estados.guardia) e.estados.guardia = 0;
      fis += e.atk;
    };
    let cFis = 0, cArq = 0;
    vivos(s).forEach((e) => {
      const f0 = fis, a0 = arq;
      unEnemigo(e);
      if ((fis !== f0 || arq !== a0) && compaEsBlanco(s)) {
        cFis += fis - f0; cArq += arq - a0;
        fis = f0; arq = a0;
      }
    });""")
rep("""    if (dano > 0) golpearJugador(s, dano, log, "La horda te golpea: pierdes {d} HP.");""",
    """    if (dano > 0) golpearJugador(s, dano, log, "La horda te golpea: pierdes {d} HP.");
    // :dano_compa
    if (compaActivo(s) && (cFis > 0 || cArq > 0)) {
      let dc = cFis > 0 ? Math.max(2, cFis - s.compa.def) : 0;
      dc += cArq;
      if (s.compa.provoca > 0) dc = div(dc * 70, 100);
      if (dc > 0) golpearCompa(s, dc, log, `${s.compa.nom} recibe {d} de dano.`);
    }""")
rep("""      golpearJugador(s, d.atk * 2 + 10, log, "ALIENTO DE FUEGO: las llamas atraviesan tu armadura y te quitan {d} HP.");""",
    """      golpearJugador(s, d.atk * 2 + 10, log, "ALIENTO DE FUEGO: las llamas atraviesan tu armadura y te quitan {d} HP.");
      if (compaActivo(s)) golpearCompa(s, d.atk * 2 + 10, log, `Las llamas alcanzan tambien a ${s.compa.nom}: pierde {d} HP.`);""")
rep("""        else golpearJugador(s, Math.max(2, d.atk - s.defensa), log, "Ashkar te desgarra con sus garras: pierdes {d} HP.");""",
    """        else if (compaEsBlanco(s)) {
          let dc = Math.max(2, d.atk - s.compa.def);
          if (s.compa.provoca > 0) dc = div(dc * 70, 100);
          golpearCompa(s, dc, log, `${d.nombre} desgarra a ${s.compa.nom} y le quita {d} HP.`);
        } else golpearJugador(s, Math.max(2, d.atk - s.defensa), log, "Ashkar te desgarra con sus garras: pierdes {d} HP.");""")

# ---------------------------------------------------------------- Escudo Arcano de Lysa
rep("""  function golpearJugador(s, dano, log, texto) {
    const c = s.combate;
    dano = reducirDano(s, dano, log);
    if (dano <= 0) return 0;""", """  function golpearJugador(s, dano, log, texto) {
    const c = s.combate;
    dano = reducirDano(s, dano, log);
    if (dano > 0 && s.compa && s.compa.escudo > 0) {
      const abs = Math.min(s.compa.escudo, dano);
      s.compa.escudo -= abs;
      dano -= abs;
      log.push({ t: "bien", m: `El Escudo Arcano absorbe ${abs} de dano.` });
    }
    if (dano <= 0) return 0;""")

# ---------------------------------------------------------------- rescate y fin de horda
rep("""  function derrota(s, log) {
    if (s.escama) {""", """  function derrota(s, log) {
    // :rescate_compa: si caes y tu companero sigue en pie, te levanta una vez por pelea
    if (compaActivo(s) && s.combate && !s.combate.rescateUsado) {
      s.combate.rescateUsado = 1;
      s.vida = div(s.vidaMax * 25, 100);
      log.push({ t: "compa", m: `${s.compa.nom} te arrastra fuera del peligro y te levanta con ${s.vida} HP [una vez por pelea].` });
      if (!vivos(s).length) return victoria(s, log);
      return { log };
    }
    if (s.escama) {""")
rep("""    const extra = c.extra;
    s.combate = null;""", """    const extra = c.extra;
    compaFinHorda(s, log);
    s.combate = null;""")
rep("""    if (que === "descanso") { s.vida = s.vidaMax; s.energia = s.energiaMax; }""",
    """    if (que === "descanso") {
      s.vida = s.vidaMax; s.energia = s.energiaMax;
      if (s.compa) Object.assign(s.compa, { caido: false, vida: s.compa.vidaMax, en: s.compa.enMax });
    }""")
rep("""    const txt = `${s.sinVentajas ? "★ " : ""}${s.clase} nivel ${s.nivel}""", """    const txt = `${s.sinVentajas ? "★ " : ""}${s.clase}${s.compa ? ` y ${s.compa.nom}` : ""} nivel ${s.nivel}""")

rep("""    descenderAbismo, terminarPartida, presionAbismo,""", """    descenderAbismo, terminarPartida, presionAbismo, COMPANEROS,""")
open(RUTA, "w", encoding="utf-8").write(s)
print("motor 0.5 ok")
