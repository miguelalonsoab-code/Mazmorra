"""Web 0.11 (fase 4 del re-work): clase Nigromante y descripciones de habilidades.
Mismas reglas y valores cfg_ que el .bat v8.2. Se aplica sobre el motor 0.10."""
import sys

p = sys.argv[1]
s = open(p).read()


def rep(old, new, count=1):
    global s
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    s = s.replace(old, new)


rep(''' * 0.10: clase Alquimista''', ''' * 0.11: clase Nigromante [almas, espectros con vida, Marea de Almas], Corvin y descripciones de habilidades [.bat v8.2].
 * 0.10: clase Alquimista''')
rep('const CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista"];',
    'const CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista", "Nigromante"];')
rep('const VERSION_ESTADO = 9;', 'const VERSION_ESTADO = 10;')

rep('''      def: "Gran Mezcla", defTxt: "Dano a toda la horda y le pones veneno x2, fuego x2 y escarcha x1.",
    },
  };''', '''      def: "Gran Mezcla", defTxt: "Dano a toda la horda y le pones veneno x2, fuego x2 y escarcha x1.",
    },
    Nigromante: {
      rol: "Guarda las almas de los caidos y las levanta para que peleen a su lado.",
      don: "Saco de Almas", donTxt: "Guardas el alma de cada enemigo que muere, hasta 3. Se quedan entre hordas y pisos.",
      hab: "Levantar Alma", habTxt: "Eliges un alma [o un esqueleto comun] y su espectro pelea 3 turnos con la habilidad de ese enemigo. Golpea con el 80/90/100/110% de tu ataque; tiene vida y la horda tambien lo ataca.",
      a2: "Drenar Vida", a2Txt: "Golpe x1.4 a un enemigo y te curas la mitad del dano. Tu espectro dura 1 turno mas.",
      a3: "Estallido de Huesos", a3Txt: "Tu espectro explota y golpea a toda la horda con el 90/120/150/180% de tu ataque. Necesita un espectro.",
      pas: "Cosecha", pasTxt: "Cada enemigo que muere te cura 4/6/8% de tu vida y te da 5/10/15 de energia.",
      def: "Marea de Almas", defTxt: "Sueltas todas las almas del saco: cada una golpea a toda la horda con el 60% de tu ataque y usa su habilidad una vez. Sin almas, golpe x1.0 a la horda.",
    },
  };''')
rep('''    Alquimista: { quien: "Aprendiz del taller del puerto.",''', '''    Nigromante: { quien: "Desertor del Culto, callado y leal.", hab: "Levantar Muerto", habTxt: "Levanta un espectro que golpea 3 turnos.",
      def: "Marea de Almas", defTxt: "Golpea a toda la horda." },
    Alquimista: { quien: "Aprendiz del taller del puerto.",''')
rep('Berserker: "Hacha", Alquimista: "Alambique" };', 'Berserker: "Hacha", Alquimista: "Alambique", Nigromante: "Guadana" };')
rep('''      LEG_Alquimista: `cada enemigo''', '''      LEG_Nigromante: `cuando un espectro termina o estalla, ${cfg("filacteria")}% de que su alma vuelva al saco`,
      LEG_Alquimista: `cada enemigo''')

# --- estado nuevo ---
rep('''    s.piedras = 0; // bolsa de runas: las Piedras Runicas no ocupan ranura''', '''    s.piedras = 0; // bolsa de runas: las Piedras Runicas no ocupan ranura
    s.almas = []; // v8.2: Saco de Almas del Nigromante [codigos de alma_nom_]''')
rep('''    if (s.combate) {
      const c = s.combate;
      if (c.breb === undefined) c.breb = null;''', '''    if (!s.almas) s.almas = [];
    if (s.combate) {
      const c = s.combate;
      if (!c.espectros) c.espectros = [];
      if (c.almaGrito === undefined) { c.almaGrito = 0; c.almaGuardia = 0; }
      if (c.breb === undefined) c.breb = null;''')
rep('''      breb: null, brebC: null,''', '''      espectros: [], almaGrito: 0, almaGuardia: 0,
      breb: null, brebC: null,''')
rep('''    if (s.compa) Object.assign(s.compa, { provoca: 0, marca: -1, marcaT: 0, escudo: 0, furia: 0, defCd: 0 });''',
    '''    if (s.compa) Object.assign(s.compa, { provoca: 0, marca: -1, marcaT: 0, escudo: 0, furia: 0, defCd: 0, espT: 0 });''')

# --- talentos ---
rep('''      FRASCO2: 0, BREBCOSTO: 0, CADENA: 0, MEZCLA2: 0, VOLATIL: 0, BOLSILLO2: 0 };''',
    '''      FRASCO2: 0, BREBCOSTO: 0, CADENA: 0, MEZCLA2: 0, VOLATIL: 0, BOLSILLO2: 0,
      ESPDUR: 0, SACO4: 0, ESPDMG: 0, DRENAJE: 0, LEGION: 0, MAREA: 0 };''')
rep('''      frasco2: tal.FRASCO2, cadena: tal.CADENA, mezcla2: tal.MEZCLA2, volatil: tal.VOLATIL, bolsillo2: tal.BOLSILLO2 };
    if (tal.VOLATIL) s.tal.enfr += 1;''', '''      frasco2: tal.FRASCO2, cadena: tal.CADENA, mezcla2: tal.MEZCLA2, volatil: tal.VOLATIL, bolsillo2: tal.BOLSILLO2,
      espdur: tal.ESPDUR, saco4: tal.SACO4, espdmg: tal.ESPDMG, drenaje: tal.DRENAJE, legion: tal.LEGION, marea: tal.MAREA };
    if (tal.VOLATIL) s.tal.enfr += 1;
    if (tal.MAREA) s.tal.enfr += 1;''')

# --- dano: origen "espectro" [sin tus runas] ---
rep('''    if (origen !== "estado" && origen !== "compa" && valorDe(s, "EJECUT")''', '''    if (origen !== "estado" && origen !== "compa" && origen !== "espectro" && valorDe(s, "EJECUT")''')
rep('''    if (origen !== "estado" && origen !== "compa" && s.combate && s.combate.hieloRoto === 1)''', '''    if (origen !== "estado" && origen !== "compa" && origen !== "espectro" && s.combate && s.combate.hieloRoto === 1)''')
rep('''    if (s.clase === "Guerrero" && origen !== "estado" && origen !== "compa" && s.combate''', '''    if (s.clase === "Guerrero" && origen !== "estado" && origen !== "compa" && origen !== "espectro" && s.combate''')
rep('''      const rompe = origen === "compa" ? 0 : valorDe(s, "ROMPE");''', '''      const rompe = origen === "compa" || origen === "espectro" ? 0 : valorDe(s, "ROMPE");''')
rep('''    if (e.afijo === "ESPIN" && origen === "compa" && d > 0) {''', '''    if (e.afijo === "ESPIN" && origen === "espectro") {
      // el espectro no siente las espinas
    } else if (e.afijo === "ESPIN" && origen === "compa" && d > 0) {''')
rep('''      const t = fxTipo || (origen === "compa" ? "compa" : origen === "estado" ? "estado" : s.fxCrit ? "crit" : "golpe");''',
    '''      const t = fxTipo || (origen === "compa" ? "compa" : origen === "espectro" ? "espectro" : origen === "estado" ? "estado" : s.fxCrit ? "crit" : "golpe");''')

# --- al morir: alma y Cosecha ---
rep('''  function alMorir(s, e, log) {
    s.estadisticas.enemigos += 1;
    log.push({ t: "muerte", m: `${e.nombre} cae.` });''', '''  function alMorir(s, e, log) {
    s.estadisticas.enemigos += 1;
    log.push({ t: "muerte", m: `${e.nombre} cae.` });
    if (s.clase === "Nigromante") { capturarAlma(s, e, log); cosecha(s, log); }''')

NIGRO = r'''
  /* ------------------------------------------------------------ v8.2: NIGROMANTE */
  /* Codigo del alma: tipo + tipo de piso [B1 Goblin, C3 Chaman Orco...], o J W X para los jefes */
  function codigoAlma(s, e) {
    if (e.tipo === "D") return null;
    const k = ["J", "W", "X"].includes(e.tipo) ? e.tipo : e.tipo + pd(s);
    return T["alma_nom_" + k] ? k : null;
  }
  const nombreAlma = (k) => T["alma_nom_" + k] || k;
  const textoAlma = (k) => T["alma_txt_" + k] || "";
  const maxAlmas = (s) => cfg("saco") + s.tal.saco4;
  function capturarAlma(s, e, log) {
    const k = codigoAlma(s, e);
    if (!k || e.almaTomada) return;
    e.almaTomada = 1;
    s.almas.push(k);
    let perdida = null;
    while (s.almas.length > maxAlmas(s)) perdida = s.almas.shift();
    log.push({ t: "bien", m: `Guardas el alma de ${nombreAlma(k)} en tu saco.${perdida ? ` Se pierde la de ${nombreAlma(perdida)}.` : ""}` });
  }
  function cosecha(s, log) {
    if (s.pasR <= 0 || s.vida <= 0) return;
    const v = div(s.vidaMax * (cfg("cosecha_vida_base") + s.pasR * cfg("cosecha_vida_rango")), 100);
    const en = s.pasR * cfg("cosecha_en_rango");
    s.vida = Math.min(s.vidaMax, s.vida + v);
    ganarEnergia(s, en);
    log.push({ t: "bien", m: `Cosecha: recuperas ${v} HP y ${en} de energia.` });
  }
  const espDano = (s) => div(div(s.ataque * (cfg("esp_base") + s.habR * cfg("esp_rango")), 100) * (100 + s.tal.espdmg), 100);
  const espectroCon = (s, ks) => !!(s.combate && s.combate.espectros && s.combate.espectros.some((x) => ks.includes(x.alma)));
  function nuevoEspectro(s, k, t, hp, nom) {
    return { alma: k, nom: nom || (k === "ESQ" ? "Esqueleto" : `Espectro de ${nombreAlma(k)}`), t, hp, max: hp, pequeno: !!nom };
  }
  function levantar(s, k, log) {
    const c = s.combate;
    const t = cfg("esp_turnos") + (s.habR >= 4 ? 1 : 0) + s.tal.espdur + (k === "W" ? 1 : 0);
    const hp = Math.max(1, div(s.vidaMax * cfg("esp_vida"), 100));
    if (c.espectros.length >= (s.tal.legion ? 2 : 1)) {
      const viejo = c.espectros.shift();
      log.push({ t: "info", m: `${viejo.nom} se desvanece para dejarle lugar al nuevo.` });
    }
    const esp = nuevoEspectro(s, k, t, hp);
    c.espectros.push(esp);
    log.unshift({ t: "yo", m: `Levantar Alma: ${esp.nom} se alza a tu lado [${t} turnos, ${hp} de vida]. ${k === "ESQ" ? "" : `Habilidad: ${textoAlma(k)}.`}` });
    if (k === "W") aturdirHorda(s, 1, false, log);
    if (s.fragmento) {
      const d = espDano(s);
      danarTodos(s, d, log, "espectro");
      log.push({ t: "combo", m: `Fragmento: ${esp.nom} golpea a toda la horda al aparecer, ${d} de dano.` });
    }
  }
  /* Cura del alma del Chaman: al mas herido de los dos */
  function curaAlma(s, log, quien) {
    const k = s.compa;
    const pj = div(s.vida * 100, s.vidaMax);
    if (compaActivo(s) && div(k.vida * 100, k.vidaMax) < pj) {
      const n = curarCompa(s, div(k.vidaMax * cfg("alma_cura"), 100));
      if (n) log.push({ t: "bien", m: `${quien} cura a ${k.nom}: +${n} HP.`, compa: -n });
    } else curar(s, div(s.vidaMax * cfg("alma_cura"), 100), log, quien);
  }
  function golpeEspectro(s, esp, e, d, log) {
    const r = danar(s, e, d, log, "espectro");
    log.push({ t: "compa", m: `${esp.nom} golpea a ${e.nombre}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });
    return r;
  }
  /* Turno de tus espectros: despues de tu accion y antes del companero y de la horda */
  function turnoEspectros(s, log) {
    const c = s.combate;
    c.espectros.slice().forEach((esp) => {
      if (!vivos(s).length || esp.hp <= 0) return;
      const k = esp.alma;
      const v = vivos(s);
      const e = k === "X" ? v.reduce((m, x) => (!m || x.hp > m.hp ? x : m), null) : v.reduce((m, x) => (!m || x.hp < m.hp ? x : m), null);
      let d = espDano(s) + azar(3);
      if (k === "B1") {
        const r = danarTodos(s, div(d, 2), log, "espectro");
        log.push({ t: "compa", m: `${esp.nom} lanza una bomba: ${div(d, 2)} a toda la horda.` });
        return r;
      }
      if (k === "J" || k === "X") d *= 2;
      const r = golpeEspectro(s, esp, e, d, log);
      if ((k === "A2" || k === "A4") && vivos(s).length) {
        const e2 = e.hp > 0 ? e : vivos(s)[0];
        golpeEspectro(s, esp, e2, d, log);
      }
      if (k === "B2" && e.hp > 0 && !esJefe(e) && pct(cfg("alma_desarma"))) { e.desarme = Math.max(e.desarme, 1); log.push({ t: "bien", m: `${esp.nom} le rompe los huesos del brazo: ${e.nombre} queda desarmado.` }); }
      if (k === "C1" || k === "C3") curaAlma(s, log, esp.nom);
      if (k === "N2" || k === "N4") curar(s, Math.max(1, div(r * cfg("alma_drena"), 100)), log, `${esp.nom} drena`);
      if (k === "R3") { const o = cfg("alma_oro") + s.piso; s.oro += o; log.push({ t: "oro", m: `${esp.nom} te trae ${o} de oro.` }); }
      return r;
    });
  }
  /* Un espectro termina [turnos, muerte o estallido]: el Slime se divide y la Filacteria puede guardar el alma */
  function finEspectro(s, esp, log, porque) {
    const c = s.combate;
    c.espectros = c.espectros.filter((x) => x !== esp);
    log.push({ t: "info", m: `${esp.nom} ${porque}.` });
    if (esp.pequeno) return;
    if (esp.alma === "L1") {
      const peq = nuevoEspectro(s, "ESQ", cfg("alma_slime"), Math.max(1, div(esp.max, 2)), "Slime espectral pequeno");
      c.espectros.push(peq);
      log.push({ t: "bien", m: `El espectro del Slime se divide: queda un ${peq.nom} ${peq.t} turnos.` });
    }
    if (esp.alma !== "ESQ" && tieneRuna(s, "LEG_Nigromante") && pct(cfg("filacteria"))) {
      s.almas.push(esp.alma);
      while (s.almas.length > maxAlmas(s)) s.almas.shift();
      log.push({ t: "combo", m: `Filacteria: el alma de ${nombreAlma(esp.alma)} vuelve a tu saco.` });
    }
  }
  /* La horda golpea a tu espectro */
  function golpearEspectro(s, n, log) {
    const c = s.combate;
    const esp = c.espectros[0];
    if (!esp || n <= 0) return;
    esp.hp -= n;
    log.push({ t: "dano", m: `${esp.nom} recibe ${n} de dano.` });
    if (esp.hp <= 0) finEspectro(s, esp, log, "se deshace");
  }
  const espectroBlanco = (s) => !!(s.combate && s.combate.espectros && s.combate.espectros.length) && !(s.combate.desafio > 0) && pct(cfg("esp_blanco"));
  /* Marea de Almas: el efecto de cada alma una vez */
  function mareaAlma(s, k, d, log) {
    const c = s.combate;
    if (!vivos(s).length) return;
    const nom = nombreAlma(k);
    if (k === "J") d *= 2;
    danarTodos(s, d, log);
    let extra = "";
    if (k === "B1" && vivos(s).length) { danarTodos(s, div(d, 2), log); extra = " y una bomba"; }
    if ((k === "A2" || k === "A4") && vivos(s).length) { danarTodos(s, d, log); extra = " dos veces"; }
    if (k === "X" && vivos(s).length) { const e = vivos(s).reduce((m, x) => (!m || x.hp > m.hp ? x : m), null); danar(s, e, d * 2, log); extra = ` y muerde a ${e.nombre}`; }
    log.push({ t: "combo", m: `El alma de ${nom} pasa sobre la horda${extra}: ${d} de dano.` });
    if (k === "C1" || k === "C3") curaAlma(s, log, `El alma de ${nom}`);
    if (k === "N2" || k === "N4") curar(s, Math.max(1, div(d * cfg("alma_drena"), 100)), log, `El alma de ${nom}`);
    if (k === "B2") vivos(s).forEach((e) => { if (!esJefe(e) && pct(cfg("alma_desarma"))) e.desarme = Math.max(e.desarme, 1); });
    if (k === "B3" || k === "J") { c.almaGrito = cfg("marea_turnos"); log.push({ t: "bien", m: `Grito de los muertos: tu dano sube ${cfg("alma_grito")}% durante ${cfg("marea_turnos")} turnos.` }); }
    if (k === "B4") { c.almaGuardia = cfg("marea_turnos"); log.push({ t: "bien", m: `Guardia de los muertos: recibes ${cfg("alma_guardia")}% menos dano durante ${cfg("marea_turnos")} turnos.` }); }
    if (k === "R3") { const o = cfg("alma_oro") + s.piso; s.oro += o; log.push({ t: "oro", m: `El alma del Ladron te trae ${o} de oro.` }); }
    if (k === "W") aturdirHorda(s, 1, false, log);
    if (k === "L1" && c.espectros.length < 2) c.espectros.push(nuevoEspectro(s, "ESQ", cfg("alma_slime"), Math.max(1, div(s.vidaMax * cfg("esp_vida"), 200)), "Slime espectral pequeno"));
  }
  function mareaDeAlmas(s, log) {
    const c = s.combate;
    const almas = s.almas.splice(0);
    if (!almas.length) {
      const d = modDef(s, furia(s, div(s.ataque * cfg("marea_vacia"), 100)));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Marea de Almas: tu saco esta vacio, pero la ceniza golpea a toda la horda por ${d}.` });
    } else {
      let d = modDef(s, furia(s, div(s.ataque * cfg("marea"), 100)));
      if (s.tal.marea) d = div(d * (100 + s.tal.marea), 100);
      log.unshift({ t: "yo", m: `Marea de Almas: sueltas ${almas.length} alma${almas.length > 1 ? "s" : ""} sobre la horda.` });
      almas.forEach((k) => mareaAlma(s, k, d, log));
    }
    if (s.corona && c.espectros.length < 2) {
      c.espectros.push(nuevoEspectro(s, "ESQ", 2, Math.max(1, div(s.vidaMax * cfg("esp_vida"), 100)), "Esqueleto de la Corona"));
      log.push({ t: "combo", m: "Corona Runica: un esqueleto se queda a pelear 2 turnos." });
    }
  }
  /* Corvin, el Nigromante companero: su espectro golpea al final de su turno */
  function corvinEspectro(s, log) {
    const k = s.compa;
    if (!k || k.clase !== "Nigromante" || !(k.espT > 0) || !vivos(s).length) return;
    const e = compaObjetivo(s);
    const d = compaDano(s, 60);
    const r = danar(s, e, d, log, "compa");
    log.push({ t: "compa", m: `El espectro de ${k.nom} golpea a ${e.nombre}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });
    k.espT -= 1;
  }
'''
rep('''  /* ------------------------------------------------------------ ACCIONES DEL JUGADOR */''', NIGRO + '''
  /* ------------------------------------------------------------ ACCIONES DEL JUGADOR */''')

# --- grito y guardia de las almas ---
rep('''    if (brebYo(s, "FURIA")) d = div(d * (100 + brebYo(s, "FURIA")), 100);''', '''    if (brebYo(s, "FURIA")) d = div(d * (100 + brebYo(s, "FURIA")), 100);
    if (c.almaGrito > 0 || espectroCon(s, ["B3", "J"])) d = div(d * (100 + cfg("alma_grito")), 100);''')
rep('''    if (brebYo(s, "PIEL")) d = Math.max(1, div(d * (100 - brebYo(s, "PIEL")), 100));''', '''    if (brebYo(s, "PIEL")) d = Math.max(1, div(d * (100 - brebYo(s, "PIEL")), 100));
    if (c.almaGuardia > 0 || espectroCon(s, ["B4"])) d = div(d * (100 - cfg("alma_guardia")), 100);''')
rep('''    if (brebCompa(s, "PIEL")) n = Math.max(1, div(n * (100 - brebCompa(s, "PIEL")), 100));''', '''    if (brebCompa(s, "PIEL")) n = Math.max(1, div(n * (100 - brebCompa(s, "PIEL")), 100));
    if (s.combate && (s.combate.almaGuardia > 0 || espectroCon(s, ["B4"]))) n = Math.max(1, div(n * (100 - cfg("alma_guardia")), 100));''')

# --- la horda tambien ataca al espectro ---
rep('''    let cFis = 0, cArq = 0;
    vivos(s).forEach((e) => {
      const f0 = fis, a0 = arq;
      unEnemigo(e);
      if ((fis !== f0 || arq !== a0) && compaEsBlanco(s)) {
        cFis += fis - f0; cArq += arq - a0;
        fis = f0; arq = a0;
      }
    });''', '''    let cFis = 0, cArq = 0, eDano = 0;
    vivos(s).forEach((e) => {
      const f0 = fis, a0 = arq;
      unEnemigo(e);
      if ((fis !== f0 || arq !== a0) && compaEsBlanco(s)) {
        cFis += fis - f0; cArq += arq - a0;
        fis = f0; arq = a0;
      } else if ((fis !== f0 || arq !== a0) && espectroBlanco(s)) {
        eDano += fis - f0 + arq - a0;
        fis = f0; arq = a0;
      }
    });''')
rep('''    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {
      const f = 100 - c.hielo * cfg("hielo_red");
      fis = div(fis * f, 100); arq = div(arq * f, 100); cFis = div(cFis * f, 100); cArq = div(cArq * f, 100);
    }''', '''    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {
      const f = 100 - c.hielo * cfg("hielo_red");
      fis = div(fis * f, 100); arq = div(arq * f, 100); cFis = div(cFis * f, 100); cArq = div(cArq * f, 100);
    }
    if (eDano > 0) {
      if (c.rugido > 0) eDano = div(eDano * (100 - rugidoPct(s)), 100);
      if (c.hielo > 0) eDano = div(eDano * (100 - c.hielo * cfg("hielo_red")), 100);
      golpearEspectro(s, eDano, log);
    }''')

# --- turno: espectros antes del companero; duracion al final de la ronda ---
rep('''  function finTurnoJugador(s, log) {
    const c = s.combate;''', '''  function finTurnoJugador(s, log) {
    const c = s.combate;
    if (c.espectros && c.espectros.length) {
      turnoEspectros(s, log);
      if (!vivos(s).length) return victoria(s, log);
    }''')
rep('''    if (c) {
      if (c.breb && c.breb.t > 0) c.breb.t -= 1;
      if (c.brebC && c.brebC.t > 0) c.brebC.t -= 1;
    }
    return r;''', '''    if (c) {
      if (c.breb && c.breb.t > 0) c.breb.t -= 1;
      if (c.brebC && c.brebC.t > 0) c.brebC.t -= 1;
      if (c.almaGrito > 0) c.almaGrito -= 1;
      if (c.almaGuardia > 0) c.almaGuardia -= 1;
      const fin = [];
      (c.espectros || []).forEach((x) => { x.t -= 1; if (x.t <= 0) fin.push(x); });
      fin.forEach((x) => finEspectro(s, x, r.log || log, "termina su tiempo y vuelve a la oscuridad"));
    }
    return r;''')

# --- acciones ---
rep('''    } else if (k === "Alquimista") frasco(s, opc[0] || "VEN", log);
  }''', '''    } else if (k === "Alquimista") frasco(s, opc[0] || "VEN", log);
    else if (k === "Nigromante") {
      const i = opc[0] === undefined || opc[0] === "ESQ" ? -1 : +opc[0];
      const alma = i >= 0 && i < s.almas.length ? s.almas.splice(i, 1)[0] : "ESQ";
      levantar(s, alma, log);
    }
  }''')
rep('''    } else if (k === "Alquimista") brebaje(s, opc[0] || "FURIA", opc[1] === "compa", log);
  }''', '''    } else if (k === "Alquimista") brebaje(s, opc[0] || "FURIA", opc[1] === "compa", log);
    else if (k === "Nigromante") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("drenar"), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Drenar Vida: le arrancas ${hecho} de vida a ${e.nombre}.`, obj: c.enemigos.indexOf(e) });
      curar(s, amplificar(s, Math.max(1, div(hecho * (cfg("drenar_cura") + s.tal.drenaje), 100))), log, "Drenar Vida");
      c.espectros.forEach((x) => { x.t += 1; });
      if (c.espectros.length) log.push({ t: "bien", m: "Tu espectro se alimenta: dura 1 turno mas." });
      efectosArma(s, e, hecho, log);
    }
  }''')
rep('''    if (s.clase === "Alquimista" && !acumHorda(s)) return false;
    return s.energia >= s.costoA3;''', '''    if (s.clase === "Alquimista" && !acumHorda(s)) return false;
    if (s.clase === "Nigromante" && !c.espectros.length) return false;
    return s.energia >= s.costoA3;''')
rep('''    } else if (k === "Alquimista") {
      const n = acumHorda(s);''', '''    } else if (k === "Nigromante") {
      const esp = c.espectros[0];
      const d = furia(s, div(s.ataque * (cfg("estallido_base") + r * cfg("estallido_rango")), 100));
      finEspectro(s, esp, log, "estalla en una lluvia de huesos");
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Estallido de Huesos: ${esp.nom} explota y golpea a toda la horda por ${d}.` });
    } else if (k === "Alquimista") {
      const n = acumHorda(s);''')
rep('''    } else if (k === "Alquimista") {
      let d = modDef(s, furia(s, div(s.ataque * cfg("mezcla"), 100)));''', '''    } else if (k === "Nigromante") {
      mareaDeAlmas(s, log);
    } else if (k === "Alquimista") {
      let d = modDef(s, furia(s, div(s.ataque * cfg("mezcla"), 100)));''')
rep('''    if (s.clase === "Alquimista" && s.combate) costo3 = acumHorda(s)''', '''    if (s.clase === "Nigromante" && s.combate && !c.espectros.length) costo3 = "necesita un espectro";
    if (s.clase === "Alquimista" && s.combate) costo3 = acumHorda(s)''')

# --- Corvin ---
rep('''      case "Alquimista": {
        const sinBreb = !(c.breb && c.breb.t > 0);''', '''      case "Nigromante":
        if (compaDefLista(s)) {
          compaGastaDef(s);
          const d = compaArea(s, 120, log);
          log.push({ t: "compa", m: `${nom} abre su saco: Marea de Almas, ${d} a toda la horda.` });
        } else if (!(k.espT > 0) && k.en >= costoHab) {
          k.en -= costoHab;
          k.espT = 3;
          log.push({ t: "compa", m: `${nom} murmura entre dientes: Levantar Muerto. Un espectro se alza a su lado 3 turnos.` });
        } else compaAtacar(s, log);
        corvinEspectro(s, log);
        break;
      case "Alquimista": {
        const sinBreb = !(c.breb && c.breb.t > 0);''')
rep('''    if (k.clase === "Alquimista") return acumHorda(s) >= 4''', '''    if (k.clase === "Nigromante") return !(k.espT > 0);
    if (k.clase === "Alquimista") return acumHorda(s) >= 4''')
rep('''      } else if (k.clase === "Alquimista") {
        if (acumHorda(s) >= 4) ilseCatalizador(s, log); else ilseBrebaje(s, log);
      }''', '''      } else if (k.clase === "Alquimista") {
        if (acumHorda(s) >= 4) ilseCatalizador(s, log); else ilseBrebaje(s, log);
      } else if (k.clase === "Nigromante") {
        k.espT = 3;
        log.push({ t: "compa", m: `${nom} murmura entre dientes: Levantar Muerto. Un espectro se alza a su lado 3 turnos.` });
      }''')
rep('''      } else if (k.clase === "Alquimista") ilseMezcla(s, log);
    } else if (accion === "pocion") {''', '''      } else if (k.clase === "Alquimista") ilseMezcla(s, log);
      else if (k.clase === "Nigromante") {
        const d = compaArea(s, 120, log);
        log.push({ t: "compa", m: `${nom} abre su saco: Marea de Almas, ${d} a toda la horda.` });
      }
    } else if (accion === "pocion") {''')
rep('''    if (k.en > k.enMax) k.en = k.enMax;
    c.esperaCompa = false;''', '''    if (k.en > k.enMax) k.en = k.enMax;
    if (accion !== "ia") corvinEspectro(s, log);
    c.esperaCompa = false;''')

# --- Nell ---
rep('''      if (s.clase === "Alquimista" && !s.regaloNell) {''', '''      if (s.clase === "Nigromante" && pct(50)) ev.frase = T.nellf_NIG;
      if (s.clase === "Alquimista" && !s.regaloNell) {''')

# --- descripciones de habilidades [para la pantalla] ---
DESC = r'''
  /* ------------------------------------------------------------ DESCRIPCIONES [0.11] */
  /* pieza: don | habilidad | hab2 | hab3 | pas | definitiva */
  function descripcion(s, pieza) {
    const i = INFO_CLASE[s.clase];
    const c = s.combate || {};
    const ener = s.clase === "Berserker" ? "ira" : "energia";
    const h = Object.fromEntries(habilidades(s).map((x) => [x.accion, x]));
    const base = {
      don: { tipo: "Don", nombre: i.don, texto: i.donTxt, rango: 0, max: 0, costo: "siempre activo", recarga: "" },
      habilidad: { tipo: "Activa 1", nombre: i.hab, texto: i.habTxt, rango: s.habR, max: 4 },
      hab2: { tipo: "Activa 2", nombre: i.a2, texto: i.a2Txt, rango: s.a2R, max: 4, recarga: `recarga ${cfg("rec_a2")} turnos` },
      hab3: { tipo: "Activa 3", nombre: i.a3, texto: i.a3Txt, rango: s.a3R, max: 4, recarga: `recarga ${cfg("rec_a3")} turnos` },
      pas: { tipo: "Pasiva", nombre: i.pas, texto: i.pasTxt, rango: s.pasR, max: 3, costo: "siempre activa", recarga: "" },
      definitiva: { tipo: "Definitiva", nombre: i.def, texto: i.defTxt, rango: s.defR, max: 3,
        recarga: `recarga ${Math.max(2, cfg("def_enfriamiento") - s.itm.reloj - s.tal.enfr)} turnos` },
    }[pieza];
    if (!base) return null;
    if (h[pieza]) Object.assign(base, { estado: h[pieza].estado, ok: h[pieza].ok, cd: h[pieza].cd });
    if (pieza === "habilidad") base.costo = s.clase === "Berserker" ? `${costoSalvaje(s)} de vida` : `${s.costoHab} de ${ener}`;
    if (pieza === "hab2") base.costo = s.clase === "Berserker" ? `${costoTajo(s)} de vida` : `${s.costoA2} de ${ener}${s.clase === "Alquimista" ? ", no gasta tu turno" : ""}`;
    if (pieza === "hab3") base.costo = s.costoA3 ? `${s.costoA3} de ${ener}` : "gratis";
    if (pieza === "definitiva") base.costo = `${s.costoDef} de ${ener}`;
    const extra = [];
    if (s.clase === "Nigromante" && (pieza === "habilidad" || pieza === "don" || pieza === "definitiva"))
      extra.push(s.almas.length ? `Tu saco: ${s.almas.map(nombreAlma).join(", ")}.` : "Tu saco esta vacio: levantarias un esqueleto comun.");
    if (s.clase === "Alquimista" && pieza === "hab3" && s.combate) extra.push(acumHorda(s) ? `Ahora haria ${danoCatal(s)} a cada enemigo.` : "La horda no tiene estados para detonar.");
    if (pieza === "pas" && s.clase === "Picaro") extra.push(`Don y pasiva se suman: ${cfg("evasion_don") + s.tal.donpct}% de evitar golpes.`);
    base.extra = extra.join(" ");
    return base;
  }
'''
rep('''  /* Objetos activos de la mochila. Devuelve "turno", "sin_turno" o "no" */''', DESC + '''
  /* Objetos activos de la mochila. Devuelve "turno", "sin_turno" o "no" */''')

rep('''    BREBAJES, FRASCOS, brebajesDisponibles, textoBrebaje, acumHorda, danoCatal,''',
    '''    BREBAJES, FRASCOS, brebajesDisponibles, textoBrebaje, acumHorda, danoCatal,
    descripcion, nombreAlma, textoAlma, maxAlmas, espDano,''')

rep('''  function costoSalvaje(s) {
    if (s.combate.sed > 0) return 0;''', '''  function costoSalvaje(s) {
    if (s.combate && s.combate.sed > 0) return 0;''')
open(p, "w").write(s)
print("OK motor 0.11")
