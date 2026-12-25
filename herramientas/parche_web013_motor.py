"""Web 0.13 [= .bat v8.3]: Cazadora, Runista y Cantor de Guerra en el motor. Se aplica sobre la 0.12."""
import re, sys
p = sys.argv[1]
s = open(p).read()


def rep(a, b, n=1):
    global s
    c = s.count(a)
    if c != n:
        raise SystemExit(f"ERROR: esperaba {n} y hay {c}:\n{a[:200]}")
    s = s.replace(a, b)


rep(" * 0.12: cooperativo de 1 a 5", " * 0.13: clases Cazadora [trampas], Runista [runas, conjuros y circulos] y Cantor de Guerra [canciones y Ritmo] [.bat v8.3].\n * 0.12: cooperativo de 1 a 5")
rep("const VERSION_ESTADO = 11;", "const VERSION_ESTADO = 12;")
rep('"Alquimista", "Nigromante"];\n\n  const INFO_CLASE', '"Alquimista", "Nigromante",\n    "Cazadora", "Runista", "Cantor"];\n\n  const INFO_CLASE')
rep('''y usa su habilidad una vez. Sin almas, golpe x1.0 a la horda.",
    },
  };
''', '''y usa su habilidad una vez. Sin almas, golpe x1.0 a la horda.",
    },
    Cazadora: {
      rol: "Prepara el terreno: sus trampas saltan en el turno de la horda y remata a la presa atrapada.",
      don: "Terreno Preparado", donTxt: "Empiezas cada pelea con un Cepo ya puesto.",
      hab: "Poner Trampa", habTxt: "Eliges una trampa y la dejas en el suelo. Salta una por turno, antes de que la horda ataque. Caben 2 [3 en rango 4]. Rango 1: Cepo, Mina y Abrojos. Rango 2: Red. Rango 3: Trampa de Escarcha. Rango 4: Senuelo.",
      a2: "Disparo Certero", a2Txt: "Golpe x1.6 a un enemigo. Si esta atrapado o marcado, es critico seguro.",
      a3: "Senal de Caza", a3Txt: "Marcas a un enemigo 3 turnos y no gasta tu turno: recibe 20/25/30/35% mas dano de todos y tus trampas lo eligen a el.",
      pas: "Instinto de Presa", pasTxt: "+15/30/45% de dano contra enemigos atrapados o que sangran.",
      def: "Campo Minado", defTxt: "Todas tus trampas saltan a la vez con +50% de efecto. Sin trampas, siembras dos Minas que explotan al instante.",
    },
    Runista: {
      rol: "Graba runas en su tablilla, las combina en conjuros o las dibuja en el suelo.",
      don: "Tablilla Viva", donTxt: "Guardas hasta 3 runas, que se quedan entre peleas. Mientras las llevas: cada Fuego te da +7% de dano, cada Hielo -7% de dano recibido y cada Trueno +7% de critico.",
      hab: "Grabar Runa", habTxt: "Golpe a un enemigo con el elemento que elijas y guardas su runa. Fuego quema a la horda, Hielo la escarcha y Trueno salta a otro enemigo por la mitad.",
      a2: "Conjuro Runico", a2Txt: "Gasta las dos runas mas viejas. Dos Fuegos: Incendio. Dos Hielos: Alud. Dos Truenos: Relampago. Fuego y Hielo: Vapor, que cura al grupo. Fuego y Trueno: Tormenta de Brasas. Hielo y Trueno: Prision de Hielo, que atrapa.",
      a3: "Circulo Runico", a3Txt: "Gasta una runa y la dibuja en el suelo 3 turnos. Fuego: la horda sufre 35/45/55/65% de tu ataque por turno. Hielo: el grupo recibe 20/25/30/35% menos dano. Trueno: la horda recibe 20/25/30/35% mas dano.",
      pas: "Eco de la Piedra", pasTxt: "Todo el dano de tus runas sube 10/20/30%.",
      def: "Palabra de la Montana", defTxt: "Golpe a toda la horda, mas fuerte por cada runa de la tablilla, con el efecto de cada elemento. Despues la tablilla se llena.",
    },
    Cantor: {
      rol: "Siempre canta: su cancion ayuda a todo el grupo y crece con el Ritmo hasta el Gran Final.",
      don: "La Cancion No Para", donTxt: "Siempre suena una de tus canciones. Ganas 1 de Ritmo por turno [hasta 5] y cada Ritmo te da +4% de dano y hace mas fuerte la cancion.",
      hab: "Entonar", habTxt: "Golpeas a toda la horda y eliges que cancion suena. Repetir la que suena da 2 de Ritmo; cambiarla deja el Ritmo a la mitad. Rango 1: Marcha, Balada e Himno. Rango 2: Forja. Rango 3: Requiem. Rango 4: Copla.",
      a2: "Acorde Cortante", a2Txt: "Golpe x1.4 a un enemigo, +12% por cada Ritmo, y ganas 1 de Ritmo.",
      a3: "Contrapunto", a3Txt: "La horda pega 20/25/30/35% menos durante 2 turnos y se le quita el veneno a todo el grupo.",
      pas: "Voz de Trueno", pasTxt: "Tus canciones hacen +10/20/30% de efecto.",
      def: "Gran Final", defTxt: "Gastas todo el Ritmo en un golpe a toda la horda y un remate para el grupo segun la cancion: Marcha, +50% de dano 2 turnos; Balada, cura; Himno, la horda pega 40% menos 2 turnos; Forja, energia; Requiem, x1.5 de dano; Copla, critico seguro.",
    },
  };
''')
rep('''  /* Destilacion: tus pociones curan mas */''', '''  /* v8.3: trampas de la Cazadora, runas de la Runista y canciones del Cantor. "rango" = rango de la Activa 1 */
  const TRAMPAS = [
    { id: "CEPO", nombre: "Cepo", rango: 1 },
    { id: "MINA", nombre: "Mina", rango: 1 },
    { id: "ABROJOS", nombre: "Abrojos", rango: 1 },
    { id: "RED", nombre: "Red", rango: 2 },
    { id: "ESCARCHA", nombre: "Trampa de Escarcha", rango: 3 },
    { id: "SENUELO", nombre: "Senuelo", rango: 4 },
  ];
  const RUNAS_R = { F: "Fuego", H: "Hielo", T: "Trueno" };
  const CONJUROS = {
    FF: { nombre: "Incendio", txt: "golpe a toda la horda y fuego x3" },
    HH: { nombre: "Alud", txt: "golpe a toda la horda y escarcha x2" },
    TT: { nombre: "Relampago", txt: "golpe enorme a un enemigo" },
    FH: { nombre: "Vapor", txt: "golpe a toda la horda y cura a todo el grupo" },
    FT: { nombre: "Tormenta de Brasas", txt: "3 golpes al azar y fuego x1" },
    HT: { nombre: "Prision de Hielo", txt: "golpe fuerte a un enemigo, que queda atrapado" },
  };
  const CANCIONES = [
    { id: "MARCHA", nombre: "Marcha de Guerra", rango: 1 },
    { id: "BALADA", nombre: "Balada del Hogar", rango: 1 },
    { id: "HIMNO", nombre: "Himno de Piedra", rango: 1 },
    { id: "FORJA", nombre: "Tonada de la Forja", rango: 2 },
    { id: "REQUIEM", nombre: "Requiem", rango: 3 },
    { id: "COPLA", nombre: "Copla del Valiente", rango: 4 },
  ];
  const nombreTrampa = (id) => (TRAMPAS.find((x) => x.id === id) || {}).nombre || id;
  const nombreCancion = (id) => (CANCIONES.find((x) => x.id === id) || {}).nombre || id;

  /* Destilacion: tus pociones curan mas */''')
rep('''    Alquimista: { quien: "Aprendiz del taller del puerto.",''', '''    Cazadora: { quien: "Trampera de las laderas, de pocas palabras.", hab: "Cepo", habTxt: "Atrapa al enemigo que mas pega.",
      def: "Lluvia de Virotes", defTxt: "Golpea a toda la horda." },
    Runista: { quien: "Cantera terca que lee las paredes.", hab: "Circulo de Fuego", habTxt: "Quema a la horda 3 turnos.",
      def: "Palabra de la Montana", defTxt: "Golpea a toda la horda y la quema." },
    Cantor: { quien: "Viejo amigo de Aldric, voz de trueno.", hab: "Marcha", habTxt: "Sube tu dano 3 turnos, o te cura si estas mal.",
      def: "Gran Final", defTxt: "Golpea a toda la horda y te da energia." },
    Alquimista: { quien: "Aprendiz del taller del puerto.",''')
rep('"piedras", "almas", "vida",', '"piedras", "almas", "tablilla", "cancion", "vida",')
rep('"pocCampo", "critSeguro", "fueCrit", "pjInmune", "espejo", "golpesBasicos"];', '"pocCampo", "critSeguro", "fueCrit", "pjInmune", "espejo", "golpesBasicos",\n    "trampas", "circulo", "ritmo", "cancion2", "contra", "himnoFin"];')
rep('''      critSeguro: 0, fueCrit: 0, pjInmune: 0, espejo: 0, golpesBasicos: 0 };''', '''      critSeguro: 0, fueCrit: 0, pjInmune: 0, espejo: 0, golpesBasicos: 0,
      trampas: h.clase === "Cazadora" ? ["CEPO"] : [], circulo: null,
      ritmo: h.clase === "Cantor" ? Math.min(cfg("ritmo_max"), 1 + ((h.tal && h.tal.compas) || 0)) : 0,
      cancion2: null, contra: 0, himnoFin: 0 };''')
rep('''espectros: (hc.espectros || []).length, breb:''', '''espectros: (hc.espectros || []).length, trampas: (hc.trampas || []).length,
        cancion: h.clase === "Cantor" && c ? h.cancion : null, ritmo: hc.ritmo || 0, circulo: hc.circulo || null, breb:''')
rep('Alquimista: "Alambique", Nigromante: "Guadana"', 'Alquimista: "Alambique", Nigromante: "Guadana",\n    Cazadora: "Arco", Runista: "Cincel", Cantor: "Cuerno"')
rep('''      LEG_Alquimista: `cada enemigo''', '''      LEG_Cazadora: `cada trampa que salta tiene ${cfg("colmillo")}% de dejar un Cepo nuevo`,
      LEG_Runista: `${cfg("escritura")}% de que Grabar Runa grabe la runa dos veces`,
      LEG_Cantor: `${cfg("coro")}% de ganar 1 de Ritmo mas cada turno`,
      LEG_Alquimista: `cada enemigo''')
rep('''      almas: [], // v8.2: Saco de Almas del Nigromante [codigos de alma_nom_]
''', '''      almas: [], // v8.2: Saco de Almas del Nigromante [codigos de alma_nom_]
      tablilla: [], // v8.3: runas de la Runista [F, H, T], la mas vieja primero
      cancion: "MARCHA", // v8.3: la cancion que suena [Cantor]
''')
rep('''    s.version = VERSION_ESTADO;
    recalcular(s);
    descubrirEquipo(s);''', '''    if (s.version < 12) {
      // 0.13: campos de la Cazadora, la Runista y el Cantor
      const poner = (h) => { if (!h) return; h.tablilla = h.tablilla || []; h.cancion = h.cancion || "MARCHA"; };
      poner(s);
      (s.grupo || []).forEach((h) => { poner(h); if (h && h._c) h._c = { ...combateHeroeBase(h), ...h._c }; });
      if (s.combate) {
        const b = combateHeroeBase(s);
        Object.keys(b).forEach((k) => { if (s.combate[k] === undefined) s.combate[k] = b[k]; });
        s.combate.abrojos = 0; s.combate.senuelo = 0;
      }
    }
    s.version = VERSION_ESTADO;
    recalcular(s);
    descubrirEquipo(s);''')
rep('''      ESPDUR: 0, SACO4: 0, ESPDMG: 0, DRENAJE: 0, LEGION: 0, MAREA: 0 };''', '''      ESPDUR: 0, SACO4: 0, ESPDMG: 0, DRENAJE: 0, LEGION: 0, MAREA: 0,
      TRAMPDMG: 0, CERTCOSTO: 0, MUELLE: 0, MARCACRIT: 0, CAMPO: 0, PRESA: 0,
      GRABCOSTO: 0, TABLA4: 0, CONJURO: 0, CIRCDUR: 0, ECORUNA: 0, PALABRA: 0,
      COMPAS: 0, ENTCOSTO: 0, PULMON: 0, ACORDE: 0, DUETO: 0, FINAL: 0 };''')
rep('''legion: tal.LEGION, marea: tal.MAREA };''', '''legion: tal.LEGION, marea: tal.MAREA,
      trampdmg: tal.TRAMPDMG, muelle: tal.MUELLE, marcacrit: tal.MARCACRIT, campo: tal.CAMPO, presa: tal.PRESA,
      tabla4: tal.TABLA4, conjuro: tal.CONJURO, circdur: tal.CIRCDUR, ecoruna: tal.ECORUNA, palabra: tal.PALABRA,
      compas: tal.COMPAS, pulmon: tal.PULMON, acorde: tal.ACORDE, dueto: tal.DUETO, final: tal.FINAL };
    if (tal.CAMPO || tal.PALABRA || tal.FINAL) s.tal.enfr += 1;''')
rep('''s.costoHab = cfg("hab_" + s.clase) - tal.HABCOSTO;''', '''s.costoHab = cfg("hab_" + s.clase) - tal.HABCOSTO - tal.GRABCOSTO - tal.ENTCOSTO;''')
rep('''tal.A2COSTO) - tal.BREBCOSTO);''', '''tal.A2COSTO) - tal.BREBCOSTO - tal.CERTCOSTO);''')

# estado comun de la horda
rep('''      hordaSil: 0, sangVal: 0,
''', '''      hordaSil: 0, sangVal: 0, abrojos: 0, senuelo: 0,
''')
# dano
rep('''    if (gritoEquipo(s)) d = div(d * (100 + cfg("alma_grito")), 100);
''', '''    if (gritoEquipo(s)) d = div(d * (100 + cfg("alma_grito")), 100);
    const marcha = cancionEquipo(s, "MARCHA");
    if (marcha) d = div(d * (100 + marcha), 100);
    if (s.clase === "Cantor" && c.ritmo > 0) d = div(d * (100 + c.ritmo * cfg("ritmo_dano")), 100);
    if (s.clase === "Runista") d = div(d * (100 + contarRuna(s, "F") * cfg("runa_fuego")), 100);
''')
rep('''  function critico(s, d, log) {
    const c = s.combate;
    let prob = s.critico + brebYo(s, "HALCON");''', '''  function critico(s, d, log, e = null) {
    const c = s.combate;
    let prob = s.critico + brebYo(s, "HALCON") + cancionEquipo(s, "COPLA");
    if (s.clase === "Runista") prob += contarRuna(s, "T") * cfg("runa_trueno");
    if (s.tal.marcacrit && e && e.marca > 0) prob += s.tal.marcacrit;''')
rep('''  /* origen: "jugador" (golpe directo), "area", "estado" (veneno, sangrado, espinas) o "espectro" */
  function danar(s, e, d, log, origen = "jugador") {''', '''  /* origen: "jugador" (golpe directo), "area", "estado" (veneno, sangrado, espinas), "espectro" o "trampa"
     [los dos ultimos no usan las runas del arma ni sufren las espinas] */
  function danar(s, e, d, log, origen = "jugador") {
    const trampa = origen === "trampa";
    if (trampa) origen = "espectro";
    if (origen !== "estado") {
      if (e.marca > 0) d = div(d * (100 + e.marcaP), 100);
      const ct = circuloEquipo(s, "T");
      if (ct) d = div(d * (100 + ct), 100);
      if (s.clase === "Cazadora" && s.pasR > 0 && (e.atrapado > 0 || e.sang > 0)) d = div(d * (100 + pasiva(s, "presa")), 100);
    }''')
rep('''fxTipo || (origen === "espectro" ? "espectro"''', '''fxTipo || (trampa ? "trampa" : origen === "espectro" ? "espectro"''')
rep('''    const c = s.combate;
    if (e.tipo === "L" && !e.dividido) {''', '''    const c = s.combate;
    // Presa Eterna: la Senal de Caza pasa al enemigo con mas vida
    if (e.marca > 0 && e.marcaPasa) {
      const otro = vivos(s).sort((a, b) => b.hp - a.hp)[0];
      if (otro && !(otro.marca > 0)) {
        otro.marca = e.marca; otro.marcaP = e.marcaP; otro.marcaPasa = true;
        log.push({ t: "combo", m: `Presa Eterna: la Senal pasa a ${otro.nombre}.` });
      }
      e.marca = 0;
    }
    if (e.tipo === "L" && !e.dividido) {''')
rep('''    if (guardiaEquipo(s)) d = div(d * (100 - cfg("alma_guardia")), 100);
''', '''    if (guardiaEquipo(s)) d = div(d * (100 - cfg("alma_guardia")), 100);
    const himno = cancionEquipo(s, "HIMNO");
    if (himno) d = Math.max(1, div(d * (100 - himno), 100));
    const cHielo = circuloEquipo(s, "H");
    if (cHielo) d = Math.max(1, div(d * (100 - cHielo), 100));
    if (s.clase === "Runista" && contarRuna(s, "H")) d = Math.max(1, div(d * (100 - contarRuna(s, "H") * cfg("runa_hielo")), 100));
''')

# disponibilidad y textos
rep('''    if (s.clase === "Berserker") return s.vida > costoTajo(s);
    return s.energia >= s.costoA2;''', '''    if (s.clase === "Berserker") return s.vida > costoTajo(s);
    if (s.clase === "Runista" && s.tablilla.length < 2) return false;
    return s.energia >= s.costoA2;''')
rep('''    if (s.clase === "Nigromante" && !c.espectros.length) return false;
''', '''    if (s.clase === "Nigromante" && !c.espectros.length) return false;
    if (s.clase === "Runista" && !s.tablilla.length) return false;
''')
rep('''    const costo2 = s.clase''', '''    let costo2 = s.clase''')
rep('''    if (s.clase === "Alquimista" && s.combate) costo3 =''', '''    if (s.clase === "Runista" && s.combate) {
      costo2 = s.tablilla.length < 2 ? "necesita 2 runas" : `${CONJUROS[claveConjuro(s)].nombre} | ${s.costoA2} de ${ener}`;
      if (!s.tablilla.length) costo3 = "necesita una runa";
    }
    if (s.clase === "Alquimista" && s.combate) costo3 =''')
rep('''      d = critico(s, d, log);
      d = furia(s, d);
      if (s.itm.sobre) {''', '''      d = critico(s, d, log, e);
      d = furia(s, d);
      if (s.itm.sobre) {''')
rep('''      if (!puedeHabilidad(s)) return { log: [{ t: "info", m: "No puedes usar tu habilidad ahora." }], sinTurno: true };
''', '''      if (!puedeHabilidad(s)) return { log: [{ t: "info", m: "No puedes usar tu habilidad ahora." }], sinTurno: true };
      if (s.clase === "Cazadora" && !opcionValida(s, TRAMPAS, opc[0] || "CEPO")) return { log: [{ t: "info", m: "Todavia no sabes armar esa trampa." }], sinTurno: true };
      if (s.clase === "Cantor" && !opcionValida(s, CANCIONES, opc[0] || s.cancion)) return { log: [{ t: "info", m: "Todavia no te sabes esa cancion." }], sinTurno: true };
''')
rep('''      habilidad3(s, log);
    } else''', '''      if (s.clase === "Runista" && opc[0] && !s.tablilla.includes(opc[0])) return { log: [{ t: "info", m: "No tienes esa runa en la tablilla." }], sinTurno: true };
      habilidad3(s, log, objetivo(), opc);
      if (s.clase === "Cazadora") return { log, sinTurno: true };
    } else''')
rep('''      levantar(s, alma, log);
    }
  }
''', '''      levantar(s, alma, log);
    } else if (k === "Cazadora") ponerTrampa(s, opc[0] || "CEPO", log);
    else if (k === "Runista") grabarRunaR(s, e, RUNAS_R[opc[0]] ? opc[0] : "F", log);
    else if (k === "Cantor") entonar(s, opc[0] || s.cancion, log);
  }
''')
rep('''      if (c.espectros.length) log.push({ t: "bien", m: "Tu espectro se alimenta: dura 1 turno mas." });
      efectosArma(s, e, hecho, log);
    }
  }
''', '''      if (c.espectros.length) log.push({ t: "bien", m: "Tu espectro se alimenta: dura 1 turno mas." });
      efectosArma(s, e, hecho, log);
    } else if (k === "Cazadora") {
      if (e.atrapado > 0 || e.marca > 0) { c.critSeguro = 1; log.push({ t: "combo", m: `Combo: ${e.nombre} no puede escapar, critico seguro.` }); }
      let d = modA(s, r, div(s.ataque * cfg("certero"), 100));
      d = critico(s, d, log, e);
      d = furia(s, d);
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Disparo Certero: atraviesas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    } else if (k === "Runista") conjuro(s, e, log);
    else if (k === "Cantor") {
      const d = modA(s, r, furia(s, div(s.ataque * (cfg("acorde") + c.ritmo * cfg("acorde_ritmo") + s.tal.acorde), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Acorde Cortante: golpeas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      sumarRitmo(s, 1);
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    }
  }
''')
rep('''  function habilidad3(s, log) {''', '''  function habilidad3(s, log, e = null, opc = []) {''')
rep('''    } else if (k === "Nigromante") {
      const esp = c.espectros[0];''', '''    } else if (k === "Cazadora") {
      const v = cfg("senal_base") + r * cfg("senal_rango");
      const t = cfg("senal_turnos") + s.tal.presa;
      vivos(s).forEach((x) => { x.marca = 0; });
      e.marca = t; e.marcaP = v; e.marcaPasa = !!s.tal.presa;
      log.unshift({ t: "yo", m: `Senal de Caza: marcas a ${e.nombre}. Recibe ${v}% mas de dano durante ${t} turnos. No gastas el turno.`, obj: c.enemigos.indexOf(e) });
    } else if (k === "Runista") {
      const q = opc[0] && s.tablilla.includes(opc[0]) ? opc[0] : s.tablilla[0];
      s.tablilla.splice(s.tablilla.indexOf(q), 1);
      trazarCirculo(s, q, cfg("circulo_turnos") + s.tal.circdur, log);
    } else if (k === "Cantor") {
      c.contra = cfg("contra_turnos") + 1;
      log.unshift({ t: "yo", m: `Contrapunto: rompes el paso de la horda, que pega ${contraPctDe(s)}% menos durante ${cfg("contra_turnos")} turnos.` });
      cadaHeroe(s, () => {
        const hc = s.combate;
        if (hc.venenoPj > 0) { hc.venenoPj = 0; hc.venPjAcum = 0; log.push({ t: "bien", m: "El contrapunto te limpia el veneno." }); }
      }, true);
    } else if (k === "Nigromante") {
      const esp = c.espectros[0];''')
rep('''    } else if (k === "Nigromante") {
      mareaDeAlmas(s, log);''', '''    } else if (k === "Cazadora") campoMinado(s, log);
    else if (k === "Runista") palabraMontana(s, log);
    else if (k === "Cantor") granFinal(s, log);
    else if (k === "Nigromante") {
      mareaDeAlmas(s, log);''')
rep('''    if (!enGrupo(s)) return;
    const yo = s.clase;
''', '''    if (!enGrupo(s) || s.clase === "Cantor") return; // el Gran Final ya es para todos
    const yo = s.clase;
''')

NUEVAS = r'''  /* ------------------------------------------------------------ v8.3: CAZADORA */
  const opcionValida = (s, lista, id) => { const x = lista.find((y) => y.id === id); return !!x && s.habR >= x.rango; };
  const trampasMax = (s) => cfg("trampa_max") + (s.habR >= 4 ? 1 : 0);
  function danoTrampa(s, p, mult = 100) {
    const d = modHab(s, furia(s, div(s.ataque * p, 100)));
    return div(div(d * (100 + s.tal.trampdmg + (s.fragmento ? cfg("trampa_frag") : 0)), 100) * mult, 100);
  }
  function textoTrampa(s, id) {
    return {
      CEPO: `golpe de ${cfg("cepo")}% de tu ataque y sangrado x2 al que lo pisa, que queda atrapado y no ataca`,
      MINA: `${cfg("mina")}% de tu ataque a toda la horda`,
      ABROJOS: `toda la horda sangra x1 y pega ${cfg("abrojos")}% menos ${cfg("abrojos_turnos")} turnos`,
      RED: `atrapa a los 2 enemigos con mas ataque ${cfg("red_turnos") + s.tal.muelle} turnos [jefes 1]`,
      ESCARCHA: "escarcha x2 a toda la horda",
      SENUELO: `un turno, la horda golpea al senuelo, que le devuelve ${cfg("senuelo")}% del dano`,
    }[id];
  }
  const trampasDisponibles = (s) => TRAMPAS.map((x) => ({ ...x, ok: s.habR >= x.rango, txt: textoTrampa(s, x.id) }));
  function ponerTrampa(s, id, log) {
    const c = s.combate;
    c.trampas.push(id);
    log.push({ t: "yo", m: `Poner Trampa: dejas ${id === "MINA" || id === "RED" || id === "ESCARCHA" ? "una" : id === "ABROJOS" ? "unos" : "un"} ${nombreTrampa(id)} en el suelo.` });
    if (c.trampas.length > trampasMax(s)) log.push({ t: "info", m: `No caben mas: recoges ${nombreTrampa(c.trampas.shift())}.` });
  }
  /* El enemigo atrapado no ataca, pero recibe dano. Un jefe se suelta en 1 turno y despues tarda en volver a caer.
     propio = se atrapa en tu turno: tiene que durar hasta el ataque de la horda */
  function atrapar(s, e, t, propio, log) {
    if (e.hp <= 0) return;
    if (esJefe(e)) {
      if (e.libre > 0) { log.push({ t: "info", m: `${e.nombre} ya conoce el truco y no se deja atrapar.` }); return; }
      t = 1;
      e.libre = cfg("atrapar_jefe") + 1;
    }
    e.atrapado = Math.max(e.atrapado || 0, t + (propio ? 1 : 0));
    log.push({ t: "bien", m: `${e.nombre} queda atrapado${t > 1 ? ` ${t} turnos` : ""}: no puede atacar.` });
  }
  function saltarTrampa(s, id, log, mult = 100, propio = false) {
    const v = vivos(s);
    if (!v.length) return;
    const c = s.combate;
    const presa = v.find((e) => e.marca > 0) || v[0];
    if (id === "CEPO") {
      const r = danar(s, presa, danoTrampa(s, cfg("cepo"), mult), log, "trampa");
      log.push({ t: "yo", m: `Cepo: ${presa.nombre} lo pisa y recibe ${r}.`, obj: c.enemigos.indexOf(presa) });
      sangrar(s, presa, cfg("trampa_sangrado"), 2);
      atrapar(s, presa, 1 + s.tal.muelle, propio, log);
    } else if (id === "MINA") {
      const d = danoTrampa(s, cfg("mina"), mult);
      danarTodos(s, d, log, "trampa");
      log.push({ t: "yo", m: `Mina: explota y hace ${d} a toda la horda.` });
      if (s.fragmento) vivos(s).forEach((e) => sangrar(s, e, cfg("trampa_sangrado"), 1));
    } else if (id === "ABROJOS") {
      v.forEach((e) => sangrar(s, e, cfg("trampa_sangrado"), 1));
      c.abrojos = Math.max(c.abrojos || 0, cfg("abrojos_turnos"));
      log.push({ t: "yo", m: `Abrojos: la horda sangra y pega ${cfg("abrojos")}% menos.` });
    } else if (id === "RED") {
      log.push({ t: "yo", m: "Red: cae sobre los que mas pegan." });
      v.slice().sort((a, b) => b.atk - a.atk).slice(0, 2).forEach((e) => atrapar(s, e, cfg("red_turnos") + s.tal.muelle, propio, log));
    } else if (id === "ESCARCHA") {
      log.push({ t: "yo", m: "Trampa de Escarcha: el suelo se congela bajo la horda." });
      escarchar(s, 2, log);
    } else if (id === "SENUELO") {
      c.senuelo = 1;
      log.push({ t: "yo", m: "Senuelo: la horda se lanza contra un muneco de trapo." });
    }
    if (tieneRuna(s, "LEG_Cazadora") && pct(cfg("colmillo"))) {
      c.trampas.push("CEPO");
      if (c.trampas.length > trampasMax(s)) c.trampas.shift();
      log.push({ t: "combo", m: "Colmillo de la Presa: donde estaba la trampa aparece un Cepo." });
    }
  }
  function campoMinado(s, log) {
    const c = s.combate;
    const ts = c.trampas.length ? c.trampas.splice(0) : ["MINA", "MINA"];
    const m = modDef(s, cfg("campo") + s.tal.campo);
    log.push({ t: "yo", m: `Campo Minado: ${ts.length === 1 ? "tu trampa salta" : `${ts.length} trampas saltan`} a la vez.` });
    ts.forEach((id) => saltarTrampa(s, id, log, m, true));
    if (s.corona) { c.trampas.push("CEPO"); if (c.trampas.length > trampasMax(s)) c.trampas.shift(); log.push({ t: "combo", m: "Corona Runica: queda un Cepo nuevo en el suelo." }); }
  }

  /* ------------------------------------------------------------ v8.3: RUNISTA */
  const contarRuna = (s, k) => (s.tablilla || []).filter((x) => x === k).length;
  const tablillaMax = (s) => cfg("tablilla") + s.tal.tabla4;
  const conEco = (s, d) => div(d * (100 + pasiva(s, "eco")), 100);
  const claveConjuro = (s) => s.tablilla.slice(0, 2).sort().join("");
  function guardarRuna(s, k, log) {
    s.tablilla.push(k);
    if (s.tablilla.length > tablillaMax(s)) s.tablilla.shift();
    if (log) log.push({ t: "bien", m: `Grabas ${RUNAS_R[k]} en la tablilla: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` });
  }
  function grabarRunaR(s, e, k, log) {
    const c = s.combate;
    const d = conEco(s, modHab(s, furia(s, div(s.ataque * cfg("grabar"), 100))));
    const r = danar(s, e, d, log);
    log.unshift({ t: "yo", m: `Runa de ${RUNAS_R[k]}: golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
    const otros = vivos(s).filter((x) => x !== e);
    if (s.fragmento && otros.length) { otros.forEach((x) => danar(s, x, div(d, 2), log, "area")); log.push({ t: "combo", m: `Fragmento: la runa alcanza al resto por ${div(d, 2)}.` }); }
    if (k === "F" && vivos(s).length) quemarHorda(s, 1, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    else if (k === "H" && vivos(s).length) escarchar(s, 1, log);
    else if (k === "T") {
      const x = vivos(s).find((y) => y !== e);
      if (x) { const m = danar(s, x, div(d * cfg("grabar_salto"), 100), log, "area"); log.push({ t: "bien", m: `El rayo salta a ${x.nombre} por ${m}.` }); }
    }
    guardarRuna(s, k, log);
    if (tieneRuna(s, "LEG_Runista") && pct(cfg("escritura"))) { log.push({ t: "combo", m: "Escritura Primera: la piedra repite tu runa." }); guardarRuna(s, k, log); }
    golpeDirecto(s, e, log);
    efectosArma(s, e, r, log);
  }
  function conjuro(s, e, log) {
    const c = s.combate;
    const q = claveConjuro(s);
    const d = div(conEco(s, modA(s, s.a2R, furia(s, div(s.ataque * cfg("conj_" + q), 100)))) * (100 + s.tal.conjuro), 100);
    if (s.tal.ecoruna && pct(s.tal.ecoruna)) log.push({ t: "combo", m: "Runa Viva: las runas siguen brillando en la tablilla." });
    else s.tablilla.splice(0, 2);
    const di = (m, ob) => log.unshift({ t: "yo", m: `${CONJUROS[q].nombre}: ${m}`, ...(ob ? { obj: c.enemigos.indexOf(ob) } : {}) });
    if (q === "FF") { danarTodos(s, d, log); di(`${d} de dano a toda la horda.`); if (vivos(s).length) quemarHorda(s, 3, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno."); }
    else if (q === "HH") { danarTodos(s, d, log); di(`${d} de dano a toda la horda.`); if (vivos(s).length) escarchar(s, 2, log); }
    else if (q === "TT") { const r = danar(s, e, d, log); di(`el cielo de piedra se abre sobre ${e.nombre} por ${r}.`, e); golpeDirecto(s, e, log); }
    else if (q === "FH") {
      danarTodos(s, d, log); di(`${d} de dano a toda la horda.`);
      cadaHeroe(s, () => curar(s, amplificar(s, div(s.vidaMax * cfg("vapor_cura"), 100)), log, "Vapor"), true);
    } else if (q === "FT") {
      let total = 0;
      for (let k = 0; k < 3 && vivos(s).length; k++) total += danar(s, elegir(vivos(s)), d, log, "area");
      di(`3 brasas caen sobre la horda y hacen ${total} en total.`);
      if (vivos(s).length) quemarHorda(s, 1, cfg("dur_quemado"), log);
    } else { const r = danar(s, e, d, log); di(`encierras a ${e.nombre} en hielo por ${r}.`, e); atrapar(s, e, s.a2R >= 4 ? 2 : 1, true, log); golpeDirecto(s, e, log); }
  }
  function textoCirculo(s, k, r = Math.max(1, s.a3R)) {
    const v = cfg(`circ_${k}_base`) + r * cfg(`circ_${k}_rango`);
    return { F: `la horda sufre ${v}% de tu ataque cada turno`, H: `el grupo recibe ${v}% menos dano`, T: `la horda recibe ${v}% mas dano` }[k];
  }
  function trazarCirculo(s, k, t, log) {
    s.combate.circulo = { k, t };
    log.unshift({ t: "yo", m: `Circulo de ${RUNAS_R[k]}: ${textoCirculo(s, k)} durante ${t} turnos.` });
  }
  const valorCirculo = (h, hc, k) => (hc.circulo && hc.circulo.t > 0 && hc.circulo.k === k ? cfg(`circ_${k}_base`) + Math.max(1, h.a3R) * cfg(`circ_${k}_rango`) : 0);
  const circuloEquipo = (s, k) => (s.combate ? mejorDe(s, (hc, h) => valorCirculo(h, hc, k)) : 0);
  function palabraMontana(s, log) {
    const c = s.combate;
    const n = s.tablilla.length;
    let d = conEco(s, modDef(s, furia(s, div(s.ataque * (cfg("palabra") + n * cfg("palabra_runa")), 100))));
    if (s.tal.palabra) d = div(d * (100 + s.tal.palabra), 100);
    danarTodos(s, d, log);
    log.unshift({ t: "yo", m: `Palabra de la Montana: ${n} runa${n === 1 ? "" : "s"} responden y golpean a toda la horda por ${d}.` });
    if (contarRuna(s, "F") && vivos(s).length) quemarHorda(s, 2, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    if (contarRuna(s, "H") && vivos(s).length) escarchar(s, 1, log);
    if (contarRuna(s, "T") && vivos(s).length) {
      const e = vivos(s).sort((a, b) => b.hp - a.hp)[0];
      log.push({ t: "bien", m: `El Trueno cae otra vez sobre ${e.nombre} por ${danar(s, e, div(d, 2), log, "area")}.` });
    }
    for (const k of ["F", "H", "T"]) if (!s.tablilla.includes(k) && s.tablilla.length < tablillaMax(s)) s.tablilla.push(k);
    log.push({ t: "bien", m: `La tablilla queda llena: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` });
    if (s.corona) { c.circulo = { k: "F", t: 3 }; log.push({ t: "combo", m: `Corona Runica: queda un Circulo de Fuego, ${textoCirculo(s, "F")}.` }); }
  }

  /* ------------------------------------------------------------ v8.3: CANTOR DE GUERRA */
  function valorCancionDe(h, ritmo, id) {
    const v = cfg(`canc_${id}_base`) + h.habR * cfg(`canc_${id}_rango`) + div(ritmo * cfg(`canc_${id}_ritmo`), 10);
    return div(v * (100 + (h.pasR > 0 ? cfg("voz_base") + h.pasR * cfg("voz_rango") : 0) + ((h.tal && h.tal.pulmon) || 0)), 100);
  }
  /* Lo que da una cancion ahora mismo, si algun Cantor en pie la esta cantando */
  const cancionEquipo = (s, id) => (s.combate ? mejorDe(s, (hc, h) => {
    if (h.clase !== "Cantor") return 0;
    if (h.cancion === id) return valorCancionDe(h, hc.ritmo || 0, id);
    return hc.cancion2 === id && h.tal.dueto ? div(valorCancionDe(h, hc.ritmo || 0, id) * h.tal.dueto, 100) : 0;
  }) : 0);
  function textoCancion(s, id, ritmo = s.combate ? s.combate.ritmo : 1) {
    const v = valorCancionDe(s, ritmo, id);
    return { MARCHA: `+${v}% de dano`, BALADA: `cura ${v}% de la vida cada turno`, HIMNO: `-${v}% de dano recibido`,
      FORJA: `+${v} de energia cada turno`, REQUIEM: `la horda sufre ${v}% de tu ataque cada turno`, COPLA: `+${v}% de critico` }[id];
  }
  const cancionesDisponibles = (s) => CANCIONES.map((x) => ({ ...x, ok: s.habR >= x.rango, suena: s.cancion === x.id, txt: textoCancion(s, x.id) }));
  function sumarRitmo(s, n) { s.combate.ritmo = Math.min(cfg("ritmo_max"), s.combate.ritmo + n); }
  function entonar(s, id, log) {
    const c = s.combate;
    const d = modHab(s, furia(s, div(s.ataque * cfg("entonar"), 100)));
    danarTodos(s, d, log);
    if (id === s.cancion) sumarRitmo(s, cfg("entonar_ritmo"));
    else {
      if (s.tal.dueto) c.cancion2 = s.cancion;
      s.cancion = id;
      c.ritmo = div(c.ritmo, 2);
    }
    log.unshift({ t: "yo", m: `Entonar: ${d} a toda la horda. Suena ${nombreCancion(id)}, ${textoCancion(s, id)}.` });
    if (s.fragmento) cadaHeroe(s, () => curar(s, div(s.vidaMax * 5, 100), log, "Fragmento de Runa"), true);
  }
  const contraPctDe = (h) => cfg("contra_base") + h.a3R * cfg("contra_rango");
  /* Lo que la horda pega de menos por el Contrapunto, el final del Himno y los Abrojos */
  function menosHorda(s) {
    const c = s.combate;
    const m = mejorDe(s, (hc, h) => (hc.himnoFin > 0 ? cfg("final_himno") : hc.contra > 0 ? contraPctDe(h) : 0));
    return { m, ab: c.abrojos > 0 ? cfg("abrojos") : 0 };
  }
  function granFinal(s, log) {
    const c = s.combate;
    const n = c.ritmo;
    const id = s.cancion;
    let d = modDef(s, furia(s, div(s.ataque * (cfg("final") + n * cfg("final_ritmo")), 100)));
    if (s.tal.final) d = div(d * (100 + s.tal.final), 100);
    if (id === "REQUIEM") d = div(d * 3, 2);
    danarTodos(s, d, log);
    log.unshift({ t: "yo", m: `Gran Final de ${nombreCancion(id)}: gastas ${n} de Ritmo y golpeas a toda la horda por ${d}.` });
    c.ritmo = s.corona ? 3 : 0;
    if (id === "HIMNO") { c.himnoFin = 2; log.push({ t: "combo", m: `El Himno retumba: la horda pega ${cfg("final_himno")}% menos durante 2 turnos.` }); return; }
    if (id === "REQUIEM") return;
    if (id === "MARCHA") log.push({ t: "combo", m: "La Marcha enciende al grupo: +50% de dano durante 2 turnos." });
    if (id === "COPLA") log.push({ t: "combo", m: "La Copla afina la punteria: el proximo golpe de cada uno es critico." });
    const pc = cfg("final_balada") + n * cfg("final_balada_ritmo");
    const en = cfg("final_forja") + n * cfg("final_forja_ritmo");
    if (id === "FORJA") log.push({ t: "combo", m: `La Forja aviva a todos: +${en} de energia.` });
    cadaHeroe(s, () => {
      const hc = s.combate;
      if (id === "MARCHA") hc.furia = Math.max(hc.furia, 3);
      else if (id === "COPLA") hc.critSeguro = 1;
      else if (id === "FORJA") ganarEnergia(s, en);
      else if (id === "BALADA") curar(s, amplificar(s, div(s.vidaMax * pc, 100)), log, "Gran Final");
    }, true);
  }

'''
rep('''  /* ------------------------------------------------------------ v8.2: NIGROMANTE */''', NUEVAS + '''  /* ------------------------------------------------------------ v8.2: NIGROMANTE */''')

# descripciones
rep('''    if (s.clase === "Alquimista" && pieza === "hab3" && s.combate) extra.push(''', '''    if (s.clase === "Cazadora" && s.combate && (pieza === "habilidad" || pieza === "don" || pieza === "definitiva"))
      extra.push(c.trampas.length ? `En el suelo: ${c.trampas.map(nombreTrampa).join(", ")}.` : "No tienes trampas en el suelo.");
    if (s.clase === "Runista" && pieza !== "pas") {
      extra.push(s.tablilla.length ? `Tu tablilla: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` : "Tu tablilla esta vacia.");
      if (pieza === "hab2" && s.tablilla.length >= 2) extra.push(`Ahora saldria ${CONJUROS[claveConjuro(s)].nombre}: ${CONJUROS[claveConjuro(s)].txt}.`);
    }
    if (s.clase === "Cantor" && s.combate) extra.push(`Suena ${nombreCancion(s.cancion)}, ${textoCancion(s, s.cancion)}. Ritmo ${c.ritmo} de ${cfg("ritmo_max")}.`);
    if (s.clase === "Alquimista" && pieza === "hab3" && s.combate) extra.push(''')
rep('''    if (pieza === "hab3") base.costo = s.costoA3 ? `${s.costoA3} de ${ener}` : "gratis";''', '''    if (pieza === "hab3") base.costo = s.costoA3 ? `${s.costoA3} de ${ener}${s.clase === "Cazadora" ? ", no gasta tu turno" : ""}` : "gratis";''')

# ronda
rep('''    if (c.rugido > 0) c.rugido -= 1;
    if (brebYo(s, "CLARIDAD"))''', '''    if (c.rugido > 0) c.rugido -= 1;
    if (c.contra > 0) c.contra -= 1;
    if (cancionEquipo(s, "FORJA")) ganarEnergia(s, cancionEquipo(s, "FORJA"));
    if (brebYo(s, "CLARIDAD"))''')
rep('''        if (c.almaGuardia > 0) c.almaGuardia -= 1;
''', '''        if (c.almaGuardia > 0) c.almaGuardia -= 1;
        if (c.himnoFin > 0) c.himnoFin -= 1;
        if (c.circulo) { c.circulo.t -= 1; if (c.circulo.t <= 0) c.circulo = null; }
        if (s.clase === "Cantor" && !s.caido) sumarRitmo(s, 1 + (tieneRuna(s, "LEG_Cantor") && pct(cfg("coro")) ? 1 : 0));
''')
rep('''    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion''', '''    // Circulo de Fuego [Runista] y Requiem [Cantor]: dano a toda la horda cada turno
    cadaHeroe(s, () => {
      const hc = s.combate;
      const golpe = (d, tipo, m) => {
        if (d <= 0 || !vivos(s).length) return;
        fxTipo = tipo;
        vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
        fxTipo = null;
        log.push({ t: "bien", m: `${m}: ${d} de dano a cada enemigo.` });
      };
      if (s.clase === "Runista") golpe(conEco(s, div(s.ataque * valorCirculo(s, hc, "F"), 100)), "fuego", "Circulo de Fuego");
      if (s.clase === "Cantor") golpe(div(s.ataque * cancionEquipo(s, "REQUIEM"), 100), "luz", "Requiem");
    }, true);
    // Los atrapados se van soltando y la Senal de Caza se apaga
    c.enemigos.forEach((e) => {
      if (e.atrapado > 0) e.atrapado -= 1;
      if (e.libre > 0) e.libre -= 1;
      if (e.marca > 0) e.marca -= 1;
    });
    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion''')
rep('''    turnoHorda(s, log);
    const fin = revisarCaidas(s, log, true);''', '''    // Trampas de la Cazadora: salta una por turno, la mas vieja, antes de que la horda ataque
    cadaHeroe(s, () => { const hc = s.combate; if (hc.trampas.length && vivos(s).length) saltarTrampa(s, hc.trampas.shift(), log); }, true);
    if (!vivos(s).length) return victoria(s, log);
    turnoHorda(s, log);
    c.senuelo = 0;
    if (c.abrojos > 0) c.abrojos -= 1;
    const fin = revisarCaidas(s, log, true);''')
rep('''    if (brebYo(s, "TONICO") && s.vida < s.vidaMax)''', '''    if (s.vida < s.vidaMax && cancionEquipo(s, "BALADA")) curar(s, div(s.vidaMax * cancionEquipo(s, "BALADA"), 100), log, "Balada del Hogar");
    if (brebYo(s, "TONICO") && s.vida < s.vidaMax)''')
# horda: atrapados, senuelo, menos dano
rep('''  function blancosHorda(s, conEspectro = true) {
    const v = vivosGrupo(s);''', '''  function blancosHorda(s, conEspectro = true) {
    if (s.combate.senuelo) return ["sen"];
    const v = vivosGrupo(s);''')
rep('''      // Bomba de Humo [Picaro]: el enemigo puede fallar entre el humo
      if (humo > 0''', '''      if (e.atrapado > 0) {
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} esta atrapado y no ataca.` });
        return;
      }
      // Bomba de Humo [Picaro]: el enemigo puede fallar entre el humo
      if (humo > 0''')
rep('''    let eDano = 0;
    vivos(s)''', '''    let eDano = 0, sDano = 0;
    vivos(s)''')
rep('''          if (b === "esp") eDano += df + da;''', '''          if (b === "sen") sDano += df + da;
          else if (b === "esp") eDano += df + da;''')
rep('''      const j = blancoHorda(s, false);
      golpes[j].bomba += b;
      conHeroe(s, j, () =>''', '''      const j = blancoHorda(s, false);
      if (c.senuelo) { sDano += b; log.push({ t: "enemigo", m: "Un Goblin le tira una bomba casera al senuelo." }); }
      else golpes[j].bomba += b;
      if (!c.senuelo) conHeroe(s, j, () =>''')
rep('''    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {''', '''    // Contrapunto, final del Himno y Abrojos: la horda pega menos
    const mh = menosHorda(s);
    [mh.m, mh.ab].forEach((q) => { if (q > 0) { golpes.forEach((g) => { g.fis = div(g.fis * (100 - q), 100); g.arq = div(g.arq * (100 - q), 100); }); eDano = div(eDano * (100 - q), 100); } });
    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {''')
rep('''    golpes.forEach((g, i) => {
      if (!(g.fis > 0''', '''    if (c.senuelo) romperSenuelo(s, sDano, log);
    golpes.forEach((g, i) => {
      if (!(g.fis > 0''')
rep('''  function turnoHorda(s, log) {''', '''  /* El senuelo recibio los golpes: devuelve una parte a toda la horda */
  function romperSenuelo(s, dano, log) {
    const d = div(dano * cfg("senuelo"), 100);
    if (d <= 0) { log.push({ t: "bien", m: "El senuelo aguanta de pie: nadie lo toco." }); return; }
    log.push({ t: "bien", m: `El senuelo recibe ${dano} de dano en tu lugar y le devuelve ${d} a cada enemigo.` });
    danarTodos(s, d, log, "estado");
  }
  function turnoHorda(s, log) {''')
# dragon
m = re.search(r"  function turnoDragon\(s, log\) \{.*?\n  \}\n", s, re.S)
blk = m.group(0)
viejo = '''        else blancosHorda(s, false).forEach((b) => conHeroe(s, b, () => golpearJugador(s, Math.max(2, d.atk - s.defensa), log, "Ashkar te desgarra con sus garras: pierdes {d} HP.")));'''
assert blk.count(viejo) == 1
blk2 = blk.replace(viejo, '''        else if (d.atrapado > 0) log.push({ t: "bien", m: "Ashkar tira de la trampa y no alcanza a nadie." });
        else {
          const mh = menosHorda(s);
          const atk = div(div(d.atk * (100 - mh.m), 100) * (100 - mh.ab), 100);
          if (c.senuelo) romperSenuelo(s, atk, log);
          else blancosHorda(s, false).forEach((b) => conHeroe(s, b, () => golpearJugador(s, Math.max(2, atk - s.defensa), log, "Ashkar te desgarra con sus garras: pierdes {d} HP.")));
        }''')
s = s.replace(blk, blk2)
# caer: se pierden trampas y circulo
rep('''c.espectros = []; c.pjAturdido = 0;''', '''c.espectros = []; c.trampas = []; c.circulo = null; c.pjAturdido = 0;''')
rep('''      if (s.clase === "Nigromante" && pct(50)) ev.frase = T.nellf_NIG;''', '''      if (s.clase === "Nigromante" && pct(50)) ev.frase = T.nellf_NIG;
      const nk = { Cazadora: "CAZ", Runista: "RUN", Cantor: "CAN" }[s.clase];
      if (nk && pct(50)) ev.frase = T["nellf_" + nk];''')

# IA
rep('''    if (k === "Alquimista") return !(s.combate.breb && s.combate.breb.t > 0) || iaSinBrebaje(s) >= 0;''', '''    if (k === "Alquimista") return !(s.combate.breb && s.combate.breb.t > 0) || iaSinBrebaje(s) >= 0;
    if (k === "Cazadora") return vivos(s).some((e) => e.atrapado > 0 || e.marca > 0) || n === 1;
    if (k === "Runista") return true;
    if (k === "Cantor") return n === 1 || s.combate.ritmo >= 3;''')
rep('''    if (k === "Alquimista") return acumHorda(s) >= 3''', '''    if (k === "Cazadora") return !vivos(s).some((e) => e.marca > 0);
    if (k === "Runista") return !s.combate.circulo && (vivos(s).some(esJefe) || n >= 2) && s.tablilla.length >= 1;
    if (k === "Cantor") return n >= 2 || vivos(s).some(esJefe);
    if (k === "Alquimista") return acumHorda(s) >= 3''')
rep('''"nigro_marca_inexistente"''', "", 0)
rep('''      : s.clase === "Nigromante" ? ["def", "hab", "a3", "pas", "a2", "attr"] : IA_PUNTOS;''', '''      : s.clase === "Nigromante" ? ["def", "hab", "a3", "pas", "a2", "attr"]
        : ["Cazadora", "Runista", "Cantor"].includes(s.clase) ? ["def", "a2", "hab", "pas", "a3", "attr"] : IA_PUNTOS;''')
rep('''  /* La accion de pelea del heroe activo */''', '''  function iaCazadora(s, a) {
    const c = s.combate;
    const v = vivos(s);
    const jefe = v.some(esJefe);
    if (a === "hab2") {
      const i = c.enemigos.findIndex((e) => e.hp > 0 && (e.atrapado > 0 || e.marca > 0));
      return { a, i: Math.max(0, i) };
    }
    if (a === "hab3") {
      const m = v.slice().sort((x, y) => y.hp - x.hp)[0];
      return { a, i: c.enemigos.indexOf(m) };
    }
    if (a === "definitiva" && c.trampas.length < 2 && !jefe && v.length < 3 && s.energia < s.energiaMax) a = puedeHabilidad(s) ? "habilidad" : "atacar";
    if (a === "habilidad") {
      if (c.trampas.length >= trampasMax(s)) return { a: "atacar", i: 0 };
      if (s.habR >= 4 && s.vida < s.vidaMax * 0.5 && !c.trampas.includes("SENUELO")) return { a: "habilidad:SENUELO", i: 0 };
      if (v.length >= 3) return { a: "habilidad:MINA", i: 0 };
      if (v.length === 2 && s.habR >= 2 && !c.trampas.includes("RED") && c.trampas.length) return { a: "habilidad:RED", i: 0 };
      return { a: jefe && c.trampas.includes("CEPO") ? "habilidad:MINA" : "habilidad:CEPO", i: 0 };
    }
    return { a, i: 0 };
  }
  function iaRunista(s, a) {
    const v = vivos(s);
    const jefe = v.some(esJefe);
    const falta = (k) => s.tablilla.includes(k);
    if (a === "definitiva" && !jefe && v.length < 2 && s.energia < s.energiaMax) a = "habilidad";
    if (a === "hab3") return s.vida < s.vidaMax * 0.6 && falta("H") ? "hab3:H" : falta("F") && v.length >= 2 ? "hab3:F" : falta("T") ? "hab3:T" : "hab3";
    if (a === "habilidad") {
      const u = s.tablilla[s.tablilla.length - 1];
      if (s.vida < s.vidaMax * 0.5) return u === "F" ? "habilidad:H" : "habilidad:F"; // Vapor
      if (v.length >= 2) return "habilidad:F";
      return pd(s) === 5 || !u || u === "T" ? "habilidad:T" : "habilidad:H";
    }
    return a;
  }
  function iaCantor(s, a) {
    const c = s.combate;
    const mal = s.vida < s.vidaMax * 0.5 || iaAliadoMal(s, 50) >= 0;
    if (a === "definitiva" && c.ritmo < 3) a = puedeHabilidad(s) ? "habilidad" : "atacar";
    if (a === "habilidad") {
      const quiere = mal ? "BALADA" : enGrupo(s) || nv(s) === 1 ? "MARCHA" : s.habR >= 3 ? "REQUIEM" : "MARCHA";
      return "habilidad:" + (c.ritmo >= 4 && !mal ? s.cancion : quiere);
    }
    return a;
  }
  /* A que enemigo apunta la IA [la Cazadora elige; las demas, el primero] */
  function iaObjetivo(s, a) {
    if (s.clase !== "Cazadora" || (a !== "hab2" && a !== "hab3")) return 0;
    return iaCazadora(s, a).i;
  }
  /* La accion de pelea del heroe activo */''')
rep('''    if (s.clase === "Nigromante") a = iaNigromante(s, a);
    if (s.piso''', '''    if (s.clase === "Nigromante") a = iaNigromante(s, a);
    if (s.clase === "Cazadora") a = iaCazadora(s, a).a;
    if (s.clase === "Runista") a = iaRunista(s, a);
    if (s.clase === "Cantor") a = iaCantor(s, a);
    if (s.piso''')
rep('''        r = accionJugador(s, a, 0);''', '''        r = accionJugador(s, a, iaObjetivo(s, a));''')
rep('''cancelarListo, como: conHeroe,''', '''TRAMPAS, RUNAS_R, CONJUROS, CANCIONES, nombreTrampa, nombreCancion, trampasDisponibles, trampasMax, tablillaMax, claveConjuro,
    textoCirculo, textoCancion, cancionesDisponibles, cancionEquipo, contarRuna, iaObjetivo,
    cancelarListo, como: conHeroe,''')
# recarga mostrada: las habilidades que no gastan turno mostraban un turno de mas
rep('costo2, c.a2Cd, !!s.combate', 'costo2, Math.min(c.a2Cd || 0, cfg("rec_a2")), !!s.combate')
rep('costo3, c.a3Cd, !!s.combate', 'costo3, Math.min(c.a3Cd || 0, cfg("rec_a3")), !!s.combate')
open(p, "w").write(s)
print("OK motor 0.13")
