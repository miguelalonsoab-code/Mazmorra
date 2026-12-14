"""Parche del motor web 0.3 -> 0.4: Codice y Bestiario coleccionables (entre partidas), Cronicas de
Valdren (15 paginas), logros permanentes, records del Abismo, modo Abismo infinito y resumen de piso."""
import sys

RUTA = "js/motor.js"
s = open(RUTA, encoding="utf-8").read()


def rep(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    s = s.replace(viejo, nuevo)


rep(" * 0.3: talentos,", " * 0.4: Codice, Bestiario y Cronicas (se guardan entre partidas), logros, records y el Abismo.\n * 0.3: talentos,")
rep("const VERSION_ESTADO = 3;", "const VERSION_ESTADO = 4;")

# ---------------------------------------------------------------- coleccion entre partidas
rep("""  /* ------------------------------------------------------------ TABLAS DEL .BAT */""", """  /* ------------------------------------------------------------ COLECCION ENTRE PARTIDAS
   * Como codice.sav, cronicas.sav, logros.sav y records.sav del .bat. El motor solo la modifica;
   * app.js la guarda en localStorage. "recientes" junta los avisos que la pantalla muestra. */
  const nuevaColeccion = () => ({ vistos: {}, paginas: {}, logros: {}, records: [], ajustes: { vibrar: true }, recientes: [] });
  let COL = nuevaColeccion();
  function usarColeccion(c) {
    COL = Object.assign(nuevaColeccion(), c || {});
    COL.recientes = [];
    return COL;
  }
  const CLAVES_LORE = Object.keys(D.lore);
  const TOTAL_BES = CLAVES_LORE.filter((k) => k.startsWith("BES_")).length;
  const TOTAL_CODICE = CLAVES_LORE.length - TOTAL_BES;
  function contarColeccion() {
    const v = Object.keys(COL.vistos);
    const bes = v.filter((k) => k.startsWith("BES_")).length;
    return { codice: v.length - bes, bes, codiceTotal: TOTAL_CODICE, besTotal: TOTAL_BES,
      paginas: Object.keys(COL.paginas).length };
  }
  const LOGROS = {
    horda: { nombre: "Cazador de Hordas", premio: "+15 de vida al empezar", como: "Vence una horda de 3 enemigos" },
    legendario: { nombre: "Cazatesoros", premio: "+50 de oro al empezar", como: "Consigue un objeto Legendario" },
    nivel: { nombre: "Veterano", premio: "+3 de ataque al empezar", como: "Alcanza el nivel 3 con un heroe" },
    dragon: { nombre: "Matadragones", premio: "+3 de defensa al empezar", como: "Derrota a Ashkar" },
    codice: { nombre: "Archivista", premio: "Empiezas cada partida con una Piedra Runica", como: `Descubre ${cfg("logro_codice")} objetos del Codice` },
    bestias: { nombre: "Cazador de Bestias", premio: "+10% de experiencia", como: "Completa el Bestiario" },
  };
  function logro(id) {
    if (COL.logros[id]) return;
    COL.logros[id] = 1;
    COL.recientes.push({ tipo: "logro", txt: `Logro: ${LOGROS[id].nombre}. ${LOGROS[id].premio}.` });
  }
  function descubrir(clave) {
    if (!clave || !D.lore[clave] || COL.vistos[clave]) return;
    COL.vistos[clave] = 1;
    COL.recientes.push({ tipo: clave.startsWith("BES_") ? "bestiario" : "codice", txt: D.lore[clave].nombre });
    const n = contarColeccion();
    if (n.codice >= cfg("logro_codice")) logro("codice");
    if (n.bes >= TOTAL_BES) logro("bestias");
  }
  function registrarRecord(s) {
    const txt = `${s.clase} nivel ${s.nivel} | ${DIFICULTAD[s.dificultad].nombre}`;
    COL.records.push({ piso: s.piso, txt });
    COL.records.sort((a, b) => b.piso - a.piso);
    COL.records = COL.records.slice(0, 5);
    const pos = COL.records.findIndex((r) => r.piso === s.piso && r.txt === txt);
    return pos >= 0 ? pos + 1 : 0;
  }
  /* Las paginas salen en orden; las notas de Thrain [11-15] solo en el Abismo */
  function encontrarPagina(s) {
    const n = [...Array(15).keys()].map((i) => i + 1).find((k) => !COL.paginas[k]);
    if (!n || (n > 10 && s.piso <= 5)) return 0;
    COL.paginas[n] = 1;
    s.paginaNueva = n;
    return n;
  }

  /* ------------------------------------------------------------ TABLAS DEL .BAT */""")

rep("""  const valorRuna = (cod, niv) => (niv ? +String(T["encn_" + cod] || "0").split(" ")[niv - 1] || 0 : 0);""",
    """  /* En el Abismo las runas de vida [runa_plana_] suman (piso - 5) / 2 */
  function valorRuna(cod, niv, piso = 1) {
    if (!niv) return 0;
    let v = +String(T["encn_" + cod] || "0").split(" ")[niv - 1] || 0;
    if (T["runa_plana_" + cod] && piso > 5) v += Math.trunc((piso - 5) / 2);
    return v;
  }""")

# ---------------------------------------------------------------- partida nueva: logros y equipo descubierto
rep("""    recalcular(s);
    s.vida = s.vidaMax;
    s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    return s;
  }""", """    // Logros permanentes [como :aplicar_logros del .bat]
    if (COL.logros.horda) s.bonusVida += 15;
    if (COL.logros.legendario) s.oro += 50;
    if (COL.logros.nivel) s.bonusAtk += 3;
    if (COL.logros.dragon) s.bonusDef += 3;
    if (COL.logros.codice) s.inv[0] = { cod: "C_RUNA", cd: 0 };
    recalcular(s);
    s.vida = s.vidaMax;
    s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    descubrirEquipo(s);
    return s;
  }

  function claveEquipo(s, pieza) {
    const it = s[pieza];
    const c = D.clases[s.clase];
    if (pieza === "arma") {
      if (it.runa && it.runa.cod.startsWith("LEG_")) return "ENC_LEG_" + s.clase;
      return (it.nombre === c.arma ? "AI_" : "AC_") + s.clase;
    }
    const pre = { casco: "C", pechera: "P", botas: "B" }[pieza];
    return pre + (it.nombre === c[pieza] ? "I_" : "C_") + s.clase;
  }
  function descubrirPieza(s, pieza) {
    descubrir(claveEquipo(s, pieza));
    [s[pieza].runa, s[pieza].runa2].forEach((r) => { if (r && r.cod !== "NADA" && !r.cod.startsWith("LEG_")) descubrir("ENC_" + r.cod); });
  }
  function descubrirEquipo(s) {
    ["arma", "casco", "pechera", "botas"].forEach((p) => descubrirPieza(s, p));
    ["anillo", "collar"].forEach((p) => { if (s[p]) descubrir("ACC_" + s[p].cod); });
    s.inv.forEach((x) => { if (x) descubrir("OBJ_" + x.cod); });
    ["CON_POCION", "CON_ELIXIR", "CON_ANTIDOTO"].forEach(descubrir);
    if (s.fragmento) descubrir("REL_FRAG");
    if (s.corona) descubrir("REL_CORONA");
    if (s.escama) descubrir("REL_ESCAMA");
  }
  function descubrirEnemigo(s, e) {
    let k = T["bes_" + e.tipo + pd(s)];
    if (e.tipo === "D") k = s.piso > 5 ? "DRAGON_ABISMO" : "ASHKAR";
    if (e.tipo === "J") k = "GORRASH";
    if (e.tipo === "X") k = "MIMIC";
    if (e.tipo === "W") k = "GUARDIAN";
    if (k) descubrir("BES_" + k);
    if (e.afijo) descubrir("BES_ELITES");
  }""")

rep("""    if (s.version < 3) {""", """    if (s.version < 4) {
      // (se completa despues de la 0.3, mas abajo)
    }
    if (s.version < 3) {""")
rep("""      s.version = 3;
    }
    recalcular(s);""", """      s.version = 3;
    }
    if (s.version < 4) {
      s.abismo = s.abismo || false;
      s.paginaNueva = 0;
      if (s.registroPiso) Object.assign(s.registroPiso, { oro: s.registroPiso.oro || 0, enemigos: s.registroPiso.enemigos || 0 });
      s.version = 4;
    }
    recalcular(s);
    descubrirEquipo(s);""")
rep("""    if (s.version < 4) {
      // (se completa despues de la 0.3, mas abajo)
    }
""", "")

# ---------------------------------------------------------------- pisos del Abismo
rep("""  function datosPiso(s) { return D.pisos[String(Math.min(s.piso, 5))]; }""", """  /* Tipo de piso: en el Abismo se repite en ciclo de 5 [6 = Goblins ... 10 = Dragon] */
  const pd = (s) => (s.piso > 5 ? ((s.piso - 1) % 5) + 1 : s.piso);
  const esFinal = (s) => pd(s) === 5 && !s.abismo;

  /* Como :datos_piso del .bat: en el Abismo la vida y el ataque dependen del piso, no del tipo */
  function datosPiso(s) {
    const base = D.pisos[String(pd(s))];
    if (s.piso <= 5) return base;
    const p = { ...base };
    if (pd(s) === 5) {
      return Object.assign(p, { tipo_en: "Dragon del Abismo", piso_nombre: "Abismo - Nido de un carcelero caido",
        hp_base: 320 + (s.piso - 5) * 60, atk_base: 32 + (s.piso - 5) * 4, xp_drop: 300 + s.piso * 40 });
    }
    const fHp = div((30 + s.piso * 22) * 100, base.hp_base);
    const fAtk = div((6 + s.piso * 4) * 100, base.atk_base);
    const esc = (v, f) => div(v * f, 100);
    return Object.assign(p, {
      hp_base: esc(base.hp_base, fHp), atk_base: esc(base.atk_base, fAtk),
      esp_hp: esc(base.esp_hp, fHp), esp_atk: esc(base.esp_atk, fAtk),
      esp2_hp: esc(base.esp2_hp, fHp), esp2_atk: esc(base.esp2_atk, fAtk),
      cura_esp: esc(base.cura_esp || 0, fHp), xp_drop: 40 + s.piso * 25,
      tipo_en: base.tipo_en + " Abisal", esp_nom: base.esp_nom + " Abisal", esp2_nom: base.esp2_nom + " Abisal",
      piso_nombre: "Abismo - " + base.piso_nombre,
    });
  }""")
rep("""    s.hordasTotal = s.piso >= 5 ? 1 : s.piso >= 3 ? cfg("hordas_pisos_altos") : cfg("hordas_pisos_bajos");""",
    """    s.hordasTotal = pd(s) === 5 ? 1 : s.piso >= 3 ? cfg("hordas_pisos_altos") : cfg("hordas_pisos_bajos");""")
rep("""    s.registroPiso = { elites: 0, pociones: 0, lento: false };
    s.oferta = { contrato: 0, guardian: s.piso === 4 && !s.escama };
    if (s.piso < 5) {""", """    s.registroPiso = { elites: 0, pociones: 0, lento: false, oro: 0, enemigos: 0 };
    s.oferta = { contrato: 0, guardian: pd(s) === 4 && !s.escama };
    if (pd(s) < 5) {""")
rep("""    if (permitirElite && s.piso >= 2 && s.piso < 5 && pct(""", """    if (permitirElite && s.piso >= 2 && pd(s) < 5 && pct(""")
rep("""    } else if (s.piso === 5) {
      const m = multDif(s).enemigo;
      const hp = div(p.hp_base * m, 100);
      enemigos.push({ tipo: "D", nombre: "Ashkar, el Dragon", hp, max: hp,""", """    } else if (pd(s) === 5) {
      const m = multDif(s).enemigo;
      const hp = div(p.hp_base * m, 100);
      enemigos.push({ tipo: "D", nombre: s.piso > 5 ? "Dragon del Abismo" : "Ashkar, el Dragon", hp, max: hp,""")
rep("""      log.push({ t: "jefe", m: "Ashkar abre los ojos. La grieta entera tiembla bajo sus garras." });""",
    """      log.push({ t: "jefe", m: s.piso > 5 ? "Otro carcelero despierta bajo la grieta. Es mas viejo que Ashkar." : "Ashkar abre los ojos. La grieta entera tiembla bajo sus garras." });""")
rep("""      if (s.piso === 3 && s.horda === s.hordasTotal) {
        enemigos = [solo("J", "Gorrash, Rey Orco", "RO", cfg("jefe_vida"), cfg("jefe_atk"))];""", """      if (pd(s) === 3 && s.horda === s.hordasTotal) {
        enemigos = [solo("J", s.piso > 5 ? "Gorrash Abisal" : "Gorrash, Rey Orco", "RO", cfg("jefe_vida"), cfg("jefe_atk"))];""")
rep("""    const elites = enemigos.filter((e) => e.afijo).length;""", """    enemigos.forEach((e) => descubrirEnemigo(s, e));
    const elites = enemigos.filter((e) => e.afijo).length;""")
rep("""    if (s.piso === 5 && c.furiaDragon) { log.push""", """    if (pd(s) === 5 && c.furiaDragon) { log.push""")
rep("""    if (c.fueCrit && s.piso === 2 && e.tipo === "B" && e.hp > 0) {""", """    if (c.fueCrit && pd(s) === 2 && e.tipo === "B" && e.hp > 0) {""")
rep("""        if (s.piso === 5 && c.cargando) {""", """        if (pd(s) === 5 && c.cargando) {""")
rep("""      let umbral = s.piso === 5 || e.tipo === "J" || e.tipo === "W" ? 15 : 30;""", """      let umbral = pd(s) === 5 || e.tipo === "J" || e.tipo === "W" ? 15 : 30;""")
rep("""    if (s.piso === 5 && !c.furiaDragon) {""", """    if (pd(s) === 5 && !c.furiaDragon) {""")
rep("""    if (s.piso === 5) return turnoDragon(s, log);""", """    if (pd(s) === 5) return turnoDragon(s, log);""")
rep("""    if (!sil && s.piso === 1 && nBase && pct(cfg("prob_bomba"))) {""", """    if (!sil && pd(s) === 1 && nBase && pct(cfg("prob_bomba"))) {""")
rep("""    if (!sil && s.piso === 3 && nBase) {""", """    if (!sil && pd(s) === 3 && nBase) {""")
rep("""          const nuevo = crearEnemigo(s, p, "B", false);""", """          const nuevo = crearEnemigo(s, p, "B", false);
          descubrirEnemigo(s, nuevo);""")

# ---------------------------------------------------------------- victoria: final, paginas, logros, resumen
rep("""    if (s.piso === 5) {
      s.escena = "victoria_final";""", """    if (esFinal(s)) {
      s.escena = "victoria_final";
      logro("dragon");
      encontrarPagina(s);""")
rep("""    if (armadura(s, "casco", "SABIDURIA")) xp = div(xp * (100 + armadura(s, "casco", "SABIDURIA")), 100);""",
    """    if (armadura(s, "casco", "SABIDURIA")) xp = div(xp * (100 + armadura(s, "casco", "SABIDURIA")), 100);
    if (COL.logros.bestias) xp = div(xp * 110, 100);
    if (c.cant === 3) logro("horda");""")
rep("""    if (s.registroPiso) {
      s.registroPiso.elites += c.elites;""", """    if (s.registroPiso) {
      s.registroPiso.elites += c.elites;
      s.registroPiso.enemigos += c.enemigos.length;""")
rep("""    s.oro += oro;
    s.xp += xp;
    s.estadisticas.oroTotal += oro;""", """    s.oro += oro;
    s.xp += xp;
    s.estadisticas.oroTotal += oro;
    if (s.registroPiso) s.registroPiso.oro += oro;""")
rep("""    if (c.extra === "guardian") s.escama = true;""", """    if (c.extra === "guardian") { s.escama = true; descubrir("REL_ESCAMA"); }
    if (c.enemigos.some((e) => e.tipo === "J") || c.extra === "guardian") encontrarPagina(s);""")
rep("""      s.puntosPendientes += 1;""", """      s.puntosPendientes += 1;
      if (s.nivel >= 3) logro("nivel");""")
rep("""      s.cofre = generarCofre(s, 0, "tienda", "piso", k && k.ok ? 1 : 0);
      s.cofre.contrato = k;""", """      if (pct(cfg("prob_pagina"))) encontrarPagina(s);
      s.cofre = generarCofre(s, 0, "tienda", "piso", k && k.ok ? 1 : 0);
      s.cofre.contrato = k;
      s.cofre.resumen = { ...s.registroPiso, hordas: s.hordasTotal };""")

rep("""    s.escena = "derrota";""", """    s.escena = "derrota";
    s.puestoRecord = registrarRecord(s);""")
rep("""  /* ------------------------------------------------------------ NIVEL */""", """  /* Tras vencer a Ashkar: bajar al Abismo con el mismo heroe [cofre, Tobias y piso 6] o terminar */
  function descenderAbismo(s) {
    s.abismo = true;
    s.cofre = generarCofre(s, 0, "tienda", "piso");
    s.escena = "cofre";
  }
  function terminarPartida(s) { return registrarRecord(s); }

  /* ------------------------------------------------------------ NIVEL */""")

# ---------------------------------------------------------------- objetos y cofres descubiertos
rep("""    if (i < 0) { const v = div(o.precio, 2); s.oro += v; return { vendido: v, nombre: o.nombre }; }
    s.inv[i] = { cod, cd: 0 };""", """    descubrir("OBJ_" + cod);
    if (i < 0) { const v = div(o.precio, 2); s.oro += v; return { vendido: v, nombre: o.nombre }; }
    s.inv[i] = { cod, cd: 0 };""")
rep("""    if (r.res === "CORONA") { s.corona = true; recalcular(s); return null; }
    const destino = ranuras.length ? ranuras[0] : hueco(s);
    s.inv[destino] = { cod: r.res, cd: 0 };""", """    if (r.res === "CORONA") { s.corona = true; descubrir("REL_CORONA"); recalcular(s); return null; }
    const destino = ranuras.length ? ranuras[0] : hueco(s);
    s.inv[destino] = { cod: r.res, cd: 0 };
    descubrir("OBJ_" + r.res);""")
rep("""    s.fragmento = true;
    recalcular(s);""", """    s.fragmento = true;
    descubrir("REL_FRAG");
    recalcular(s);""")
rep("""    r.niv += 1;
    r.val = valorRuna(r.cod, r.niv);""", """    r.niv += 1;
    r.val = valorRuna(r.cod, r.niv, s.piso);""")
rep("""    for (const x of RAREZAS) { sum += x.prob; if (r < sum) return x; }""", """    for (const x of RAREZAS) { sum += x.prob; if (r < sum) { if (x.tier === 3) logro("legendario"); return x; } }""")
rep("""  function runaPara(s, pieza, rz) {
    if (rz.tier === 0) return sinRuna();
    if (pieza === "arma" && rz.tier === 3) return { cod: "LEG_" + s.clase, val: 1, niv: 0 };
    const lista = String(T[pieza === "arma" ? "encl_" + s.clase : "encl_" + pieza]).split(" ");
    const cod = elegir(lista);
    const niv = Math.min(rz.tier, cfg("runa_niv_max"));
    return { cod, val: valorRuna(cod, niv), niv };
  }""", """  /* En el Abismo las runas suben 1 nivel cada cfg_runa_piso_paso pisos [11, 21, 31...] */
  const nivProfundidad = (s) => (s.piso > 5 ? div(s.piso - 1, cfg("runa_piso_paso")) : 0);
  function tirarRuna(s, pieza, niv) {
    const lista = String(T[pieza === "arma" ? "encl_" + s.clase : "encl_" + pieza]).split(" ");
    const cod = elegir(lista);
    niv = Math.min(niv, cfg("runa_niv_max"));
    return { cod, val: valorRuna(cod, niv, s.piso), niv };
  }
  function runaPara(s, pieza, rz) {
    if (rz.tier === 0) return sinRuna();
    if (pieza === "arma" && rz.tier === 3) return { cod: "LEG_" + s.clase, val: 1, niv: 0 };
    return tirarRuna(s, pieza, rz.tier + nivProfundidad(s));
  }""")
rep("""      item.runa = runaPara(s, pieza, rz);""", """      item.runa = runaPara(s, pieza, rz);
      // Arma legendaria del Abismo: trae tambien una runa normal de tu clase [nivel II + profundidad]
      if (pieza === "arma" && rz.tier === 3 && s.piso > 5) item.runa2 = tirarRuna(s, "arma", 2 + nivProfundidad(s));""")
rep("""      } else if (it.clase === "inventario") {""", """      } else if (it.clase === "inventario") {
        // (descubrir lo hace darObjeto)""")
rep("""        else { s[it.que] += it.cant; const n""", """        else { s[it.que] += it.cant; descubrir({ pociones: "CON_POCION", elixires: "CON_ELIXIR", antidotos: "CON_ANTIDOTO" }[it.que]); const n""")
rep("""      } else cola.push(it);
    }""", """      } else {
        if (it.clase === "equipo") {
          const k = it.pieza === "arma" ? (it.item.runa.cod.startsWith("LEG_") ? "ENC_LEG_" + s.clase : "AC_" + s.clase)
            : { casco: "CC_", pechera: "PC_", botas: "BC_" }[it.pieza] + s.clase;
          descubrir(k);
          [it.item.runa, it.item.runa2].forEach((r) => { if (r && r.cod !== "NADA" && !r.cod.startsWith("LEG_")) descubrir("ENC_" + r.cod); });
        } else descubrir("ACC_" + it.item.cod);
        cola.push(it);
      }
    }""")

rep("""    nuevaPartida, migrar, recalcular,""", """    usarColeccion, coleccion: () => COL, contarColeccion, LOGROS, descubrir, encontrarPagina, registrarRecord,
    descenderAbismo, terminarPartida, tipoPiso: pd, esFinal,
    nuevaPartida, migrar, recalcular,""")

open(RUTA, "w", encoding="utf-8").write(s)
print("motor 0.4 ok")
