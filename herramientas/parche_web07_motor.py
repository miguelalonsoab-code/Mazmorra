"""Motor web 0.6 -> 0.7: el companero puede ser una persona [cooperativo online].
Con s.compa.humano, despues de tu accion el motor se detiene (c.esperaCompa) hasta que llegue
accionCompa(s, accion, valor); despues sigue el resto del turno igual que siempre."""
import sys

RUTA = "js/motor.js"
s = open(RUTA, encoding="utf-8").read()


def rep(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    s = s.replace(viejo, nuevo)


rep(" * 0.6: Relicario,", " * 0.7: el companero puede ser otra persona [cooperativo online por salas].\n * 0.6: Relicario,")

# ---------------------------------------------------------------- separar los ticks de la IA
rep("""  function turnoCompa(s, log) {
    const k = s.compa;
    const c = s.combate;
    if (!k || k.caido || !vivos(s).length) return;
    if (k.efectos && k.efectos.regen) curarCompa(s, k.efectos.regen);
    if (k.defCd > 0) k.defCd -= 1;
    if (k.provoca > 0) k.provoca -= 1;
    if (k.marcaT > 0) k.marcaT -= 1;
    if (k.furia > 0) k.furia -= 1;
    const costoHab = cfg("coop_costo_hab");""", """  /* Lo que pasa al empezar el turno del companero, lo maneje la IA o una persona */
  function ticksCompa(s) {
    const k = s.compa;
    if (k.efectos && k.efectos.regen) curarCompa(s, k.efectos.regen);
    if (k.defCd > 0) k.defCd -= 1;
    if (k.provoca > 0) k.provoca -= 1;
    if (k.marcaT > 0) k.marcaT -= 1;
    if (k.furia > 0) k.furia -= 1;
  }
  function turnoCompa(s, log) {
    const k = s.compa;
    if (!k || k.caido || !vivos(s).length) return;
    ticksCompa(s);
    iaCompa(s, log);
  }
  function iaCompa(s, log) {
    const k = s.compa;
    const c = s.combate;
    const costoHab = cfg("coop_costo_hab");""")

# ---------------------------------------------------------------- acciones de una persona
rep("""  /* Tu definitiva y tu Martillo tambien ayudan al companero [:duo_definitiva, :duo_martillo] */""", """  /* ------------------------------------------------------------ COMPANERO HUMANO [online]
   * Mismos efectos que la IA, pero eligiendo la persona. Costos: cfg_coop_costo_hab / _def. */
  function puedeHabCompa(s) {
    const k = s.compa;
    if (!k || k.caido || k.en < cfg("coop_costo_hab")) return false;
    if (k.clase === "Guerrero") return k.provoca <= 0;
    if (k.clase === "Mago") return k.escudo <= 0;
    if (k.clase === "Berserker") return k.furia <= 0;
    return true;
  }
  const puedeDefCompa = (s) => !!s.compa && !s.compa.caido && s.compa.defCd <= 0 && s.compa.en >= cfg("coop_costo_def");
  /* Para la pantalla: que hace cada boton del companero */
  function textosCompa(s) {
    const info = COMPANEROS[s.compa.clase];
    return { hab: info.hab, habTxt: info.habTxt, def: info.def, defTxt: info.defTxt,
      habObjetivo: s.compa.clase === "Picaro", habQuien: s.compa.clase === "Paladin", defObjetivo: s.compa.clase === "Picaro" };
  }

  /* accion: atacar | habilidad | definitiva | pocion | ia. valor: indice del enemigo, o "heroe"/"yo" para Luz Sanadora */
  function accionCompa(s, accion, valor) {
    const c = s.combate;
    const k = s.compa;
    if (!c || !c.esperaCompa) return { log: [{ t: "info", m: "No es el turno de tu companero." }], sinTurno: true };
    const log = [];
    const nom = k.nom;
    const enemigo = () => {
      const e = c.enemigos[+valor];
      return e && e.hp > 0 ? e : compaObjetivo(s);
    };
    if (accion === "atacar") compaGolpe(s, enemigo(), 100, log), k.en = Math.min(k.enMax, k.en + k.gana);
    else if (accion === "habilidad") {
      if (!puedeHabCompa(s)) return { log: [{ t: "info", m: "No tienes energia para tu habilidad." }], sinTurno: true };
      k.en -= cfg("coop_costo_hab");
      if (k.clase === "Guerrero") {
        k.provoca = 2;
        log.push({ t: "compa", m: `${nom} golpea su escudo y grita: Provocar. La horda solo le atacara a ${nom} durante 2 turnos.` });
      } else if (k.clase === "Mago") {
        k.escudo = 20 + k.int * 3 + s.piso * 4;
        log.push({ t: "compa", m: `${nom} traza runas alrededor de su companero: Escudo Arcano. Absorbera ${k.escudo} de dano.` });
      } else if (k.clase === "Picaro") {
        const e = enemigo();
        k.marca = c.enemigos.indexOf(e);
        k.marcaT = 3;
        log.push({ t: "compa", m: `${nom} senala a ${e.nombre}: marcado. Los dos le haceis +${cfg("coop_marca")}% de dano 3 turnos.` });
      } else if (k.clase === "Paladin") {
        if (valor === "yo") {
          const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 25, 100)));
          log.push({ t: "compa", m: `${nom} reza en voz baja: Luz Sanadora. Se cura ${n} HP.` });
        } else {
          const n = ampCompa(s, div(s.vidaMax * 25, 100));
          s.vida = Math.min(s.vidaMax, s.vida + n);
          log.push({ t: "compa", m: `${nom} te envuelve en Luz Sanadora: recuperas ${n} HP.` });
        }
      } else if (k.clase === "Berserker") {
        ganarEnergia(s, 30);
        k.furia = 2;
        log.push({ t: "compa", m: `${nom} ruge: Grito de Sangre. Su companero recupera 30 de energia y ${nom} entra en furia.` });
      }
    } else if (accion === "definitiva") {
      if (!puedeDefCompa(s)) return { log: [{ t: "info", m: "Tu definitiva no esta lista." }], sinTurno: true };
      compaGastaDef(s);
      if (k.clase === "Guerrero") {
        const d = compaArea(s, 120, log);
        log.push({ t: "compa", m: `${nom} gira con su espada: Torbellino de Acero, ${d} a toda la horda.` });
      } else if (k.clase === "Mago") {
        const d = compaArea(s, 130, log);
        if (c.veneno < 2) c.veneno = 2;
        log.push({ t: "compa", m: `${nom} alza su baculo: Lluvia de Meteoros, ${d} a toda la horda, que arde 2 turnos.` });
      } else if (k.clase === "Picaro") {
        const e = enemigo();
        log.push({ t: "compa", m: `${nom} desaparece entre las sombras: Asesinato.` });
        if (!esJefe(e) && div(e.hp * 100, e.max) < 30) {
          danar(s, e, e.hp, log, "compa");
          log.push({ t: "compa", m: `${nom} remata a ${e.nombre} de un solo golpe.` });
        } else compaGolpe(s, e, 220, log);
      } else if (k.clase === "Paladin") {
        const d = compaArea(s, 110, log);
        s.vida = Math.min(s.vidaMax, s.vida + ampCompa(s, div(s.vidaMax * 15, 100)));
        curarCompa(s, ampCompa(s, div(k.vidaMax * 15, 100)));
        log.push({ t: "compa", m: `${nom} clava su martillo en el suelo: Juicio del Alba, ${d} a toda la horda y os cura a los dos.` });
      } else if (k.clase === "Berserker") {
        const d = compaArea(s, 130, log);
        const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 20, 100)));
        log.push({ t: "compa", m: `${nom} se lanza contra todos: Sed de Sangre, ${d} a toda la horda. Recupera ${n} HP.` });
      }
    } else if (accion === "pocion") {
      if (s.pociones <= 0 || k.vida >= k.vidaMax) return { log: [{ t: "info", m: "No hay pociones o ya tienes toda tu vida." }], sinTurno: true };
      s.pociones -= 1;
      if (s.registroPiso) s.registroPiso.pociones += 1;
      const n = curarCompa(s, div(k.vidaMax, 2));
      log.push({ t: "bien", m: `${nom} bebe una Pocion: recupera ${n} HP.`, compa: -n });
    } else if (accion === "ia") {
      // el anfitrion pidio que este turno lo juegue la IA [el invitado no responde]
      iaCompa(s, log);
    } else return { log: [{ t: "info", m: "Accion desconocida." }], sinTurno: true };
    if (k.en > k.enMax) k.en = k.enMax;
    c.esperaCompa = false;
    if (!vivos(s).length) return victoria(s, log);
    return restoTurno(s, log);
  }

  /* Tu definitiva y tu Martillo tambien ayudan al companero [:duo_definitiva, :duo_martillo] */""")

# ---------------------------------------------------------------- el turno se detiene para la persona
rep("""  function finTurnoJugador(s, log) {
    const c = s.combate;
    if (s.compa) {
      turnoCompa(s, log);
      if (!vivos(s).length) return victoria(s, log);
    }
    c.turno += 1;""", """  function finTurnoJugador(s, log) {
    const c = s.combate;
    if (s.compa && s.compa.humano && compaActivo(s) && vivos(s).length) {
      // cooperativo online: el turno sigue cuando el invitado elija su accion [accionCompa]
      ticksCompa(s);
      c.esperaCompa = true;
      c.idTurno = (c.idTurno || 0) + 1;
      log.push({ t: "info", m: `Turno de ${s.compa.nom}.` });
      return { log, esperaCompa: true };
    }
    if (s.compa) {
      turnoCompa(s, log);
      if (!vivos(s).length) return victoria(s, log);
    }
    return restoTurno(s, log);
  }
  /* El resto del turno: estados, veneno, horda y tu regeneracion */
  function restoTurno(s, log) {
    const c = s.combate;
    c.turno += 1;""")
rep("""    if (c.pjAturdido && accion !== "pasar") {""", """    if (c.esperaCompa) return { log: [{ t: "info", m: `Espera: es el turno de ${s.compa.nom}.` }], sinTurno: true };
    if (c.pjAturdido && accion !== "pasar") {""")

rep("""    descenderAbismo, terminarPartida, presionAbismo, COMPANEROS, sirveCompa, darObjCompa, quitarObjCompa,""",
    """    descenderAbismo, terminarPartida, presionAbismo, COMPANEROS, sirveCompa, darObjCompa, quitarObjCompa,
    accionCompa, puedeHabCompa, puedeDefCompa, textosCompa,""")
open(RUTA, "w", encoding="utf-8").write(s)
print("motor 0.7 ok")
