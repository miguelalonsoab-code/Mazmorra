"""Motor web 0.5.1 -> 0.6 (igual que el .bat v7.1): Relicario de la Orden, Piedra del Eco, bolsa de runas,
equipo y pasivos del companero, mas Cofres solitarios y mas Piedras Runicas."""
import sys

RUTA = "js/motor.js"
s = open(RUTA, encoding="utf-8").read()


def rep(viejo, nuevo, n=1):
    global s
    c = s.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    s = s.replace(viejo, nuevo)


rep(" * 0.5: modo cooperativo", " * 0.6: Relicario, Piedra del Eco, bolsa de runas, equipo del companero, mas cofres y Piedras [.bat v7.1].\n * 0.5: modo cooperativo")
rep("const VERSION_ESTADO = 5;", "const VERSION_ESTADO = 6;")

# ---------------------------------------------------------------- bolsa de runas
rep("""    s.sinVentajas = sinVentajas;
    s.compa = null;""", """    s.sinVentajas = sinVentajas;
    s.compa = null;
    s.piedras = 0; // bolsa de runas: las Piedras Runicas no ocupan ranura""")
rep("""    if (L.codice) s.inv[0] = { cod: "C_RUNA", cd: 0 };""", """    if (L.codice) s.piedras = 1;""")
rep("""    s.version = 5;
    recalcular(s);
    descubrirEquipo(s);""", """    if (s.version < 6) {
      // Piedras de la mochila a la bolsa; companero de la 0.5 con el equipo que tenia en este piso
      s.piedras = s.piedras || 0;
      s.inv = s.inv.map((x) => { if (x && x.cod === "C_RUNA") { s.piedras += 1; return null; } return x; });
      if (s.compa && !s.compa.arma) equipoCompaLegado(s);
    }
    s.version = 6;
    recalcular(s);
    descubrirEquipo(s);""")
rep("""    descubrir("OBJ_" + cod);
    if (i < 0) { const v = div(o.precio, 2); s.oro += v; return { vendido: v, nombre: o.nombre }; }""",
    """    descubrir("OBJ_" + cod);
    if (cod === "C_RUNA") { s.piedras += 1; return { bolsa: true, nombre: o.nombre }; }
    if (i < 0) { const v = div(o.precio, 2); s.oro += v; return { vendido: v, nombre: o.nombre }; }""")
rep("""      const d = darObjeto(s, "C_RUNA");
      s.recompensa.runa = d.vendido ? `Piedra Runica [mochila llena: Tobias te la compra por ${d.vendido}]` : "Piedra Runica";
    }""", """      darObjeto(s, "C_RUNA");
      s.recompensa.runa = `Piedra Runica [va a tu bolsa: tienes ${s.piedras}]`;
    }
    // v7.1: cada dragon del Abismo deja una Piedra Runica segura
    if (pd(s) === 5 && s.piso > 5) {
      darObjeto(s, "C_RUNA");
      s.recompensa.runa = `Piedra Runica [va a tu bolsa: tienes ${s.piedras}]`;
    }""")
rep("""    const piezas = [r.c1, r.c2].map((cod) => {
      const i = s.inv.findIndex((x, k) => x && x.cod === cod && !usados.has(k));""", """    let bolsa = s.piedras || 0;
    const piezas = [r.c1, r.c2].map((cod) => {
      if (cod === "C_RUNA" && bolsa > 0) { bolsa -= 1; return { cod, ranura: -1, bolsa: true, estado: "tienes", precio: 0 }; }
      const i = s.inv.findIndex((x, k) => x && x.cod === cod && !usados.has(k));""")
rep("""    s.oro -= e.total;
    const ranuras = e.piezas.filter((p) => p.ranura >= 0).map((p) => p.ranura);""", """    s.oro -= e.total;
    s.piedras -= e.piezas.filter((p) => p.bolsa).length;
    const ranuras = e.piezas.filter((p) => p.ranura >= 0).map((p) => p.ranura);""")
rep("""    const i = s.inv.findIndex((x) => x && x.cod === "C_RUNA");
    if (i < 0) return "Sin Piedra Runica no hay runa, muchacho.";
    s.inv[i] = null;""", """    if (!s.piedras) return "Sin Piedra Runica no hay runa, muchacho.";
    s.piedras -= 1;""")

# ---------------------------------------------------------------- Relicario y Piedra del Eco
rep("""    const t = { fue: 0, agi: 0, int: 0, atk: 0, def: 0, vida: 0, crit: 0, robo: 0, regen: 0, reduc: 0, sobre: 0, reloj: 0, foco: 0, claro: 0 };""",
    """    const t = { fue: 0, agi: 0, int: 0, atk: 0, def: 0, vida: 0, crit: 0, robo: 0, regen: 0, reduc: 0, sobre: 0, reloj: 0, foco: 0, claro: 0, amp: 0, eco: 0 };""")
rep("""      if (o.cod === "P_CLARO" || o.cod === "A_CAMPANARIO") t.claro = 1;""", """      if (o.cod === "P_CLARO" || o.cod === "A_CAMPANARIO") t.claro = 1;
      if (o.cod === "P_RELICARIO") t.amp = cfg("relicario"); // no se suma con otro igual
      if (o.cod === "P_ECO") t.eco = cfg("eco");""")
rep("""  function curar(s, n, log, origen) {""", """  /* Relicario de la Orden: tus habilidades curan +cfg_relicario % [no pociones ni robo de vida] */
  const amplificar = (s, n) => (s.itm && s.itm.amp ? div(n * (100 + s.itm.amp), 100) : n);

  function curar(s, n, log, origen) {""")
rep("""      if (c.sed > 0) curar(s, div(r * cfg("sed"), 100), log, "Sed de Sangre");""",
    """      if (c.sed > 0) curar(s, amplificar(s, div(r * cfg("sed"), 100)), log, "Sed de Sangre");""", 2)
rep("""      curar(s, cura, log, "Martillo Sagrado");""", """      cura = amplificar(s, cura);
      curar(s, cura, log, "Martillo Sagrado");""")
rep("""      if (s.corona) curar(s, div(s.vidaMax * 20, 100), log, "Corona Runica");""",
    """      if (s.corona) curar(s, amplificar(s, div(s.vidaMax * 20, 100)), log, "Corona Runica");""")
rep("""      curar(s, cura, log, "Juicio Divino");""", """      cura = amplificar(s, cura);
      curar(s, cura, log, "Juicio Divino");""")
rep("""        case "ESCAR": if (pct(v)) {""", """        case "ESCAR": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) {""")
rep("""        case "TRUENO": if (pct(v)) {""", """        case "TRUENO": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) {""")
rep("""  /* Efectos de las runas del arma despues de un golpe directo [ataque, contraataque, habilidad de un objetivo] */
  function efectosArma(s, e, d, log, opciones = {}) {
    const c = s.combate;""", """  /* Efectos de las runas del arma despues de un golpe directo [ataque, contraataque, habilidad de un objetivo] */
  function efectosArma(s, e, d, log, opciones = {}) {
    const c = s.combate;
    // Piedra del Eco: si el arma ya aturde [Escarcha o Atronador], solo sube esa runa
    if (s.itm.eco && !tieneRuna(s, "ESCAR") && !tieneRuna(s, "TRUENO") && pct(s.itm.eco)) {
      log.push({ t: "bien", m: "Piedra del Eco: el golpe resuena por toda la galeria." });
      aturdirHorda(s, 1, false, log);
    }""")

# ---------------------------------------------------------------- mas Cofres solitarios y mas Piedras en el cofre del piso
rep("""    const tipo = ["altar", "fuente", "nell", "cofre", "runa"][azar(5)];""",
    """    // v7.1: el Cofre solitario sale el doble que los demas eventos
    const tipo = ["altar", "fuente", "nell", "cofre", "runa", "cofre"][azar(6)];""")
rep("""    const auto = [];
    const cola = [];
    for (let i = 0; i < n; i++) {
      const it = itemCofre(s);""", """    const auto = [];
    const cola = [];
    if (origen === "piso" && pct(cfg("prob_piedra_cofre"))) {
      darObjeto(s, "C_RUNA");
      auto.push(`Una Piedra Runica: va a tu bolsa [tienes ${s.piedras}].`);
    }
    for (let i = 0; i < n; i++) {
      const it = itemCofre(s);""")
rep("""        const d = darObjeto(s, it.cod);
        auto.push(d.vendido ? `${d.nombre} [mochila llena: Tobias te lo compra por ${d.vendido} de oro].` : `${d.nombre} va a tu mochila.`);""",
    """        const d = darObjeto(s, it.cod);
        auto.push(d.bolsa ? `${d.nombre}: va a tu bolsa [tienes ${s.piedras}].`
          : d.vendido ? `${d.nombre} [mochila llena: Tobias te lo compra por ${d.vendido} de oro].` : `${d.nombre} va a tu mochila.`);""")

# ---------------------------------------------------------------- equipo del companero
rep("""  function prepararCompa(s, clase) {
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
    k.crit = b[4] + div(agi, cfg("crit_por_agi"));""", """  function prepararCompa(s, clase) {
    s.compa = { clase, nom: T["compa_nom_" + clase], vida: 1, en: 0, caido: false,
      provoca: 0, marca: -1, marcaT: 0, escudo: 0, furia: 0, defCd: 0 };
    equipoCompaInicial(s);
  }
  /* v7.1: el companero empieza con un equipo basico [igual al que antes tenia en el piso 1] */
  function equipoCompaInicial(s) {
    const k = s.compa;
    k.arma = { nombre: `${ARMA_COFRE[k.clase]} de ${k.nom}`, dano: 16 };
    k.casco = { nombre: `Casco de ${k.nom}`, def: 1 };
    k.pechera = { nombre: `Armadura de ${k.nom}`, def: 2 };
    k.botas = { nombre: `Botas de ${k.nom}`, def: 2 };
    k.obj = [null, null];
  }
  /* Partida cooperativa de la 0.5: equipo igual al que tenia en este piso */
  function equipoCompaLegado(s) {
    equipoCompaInicial(s);
    s.compa.arma.dano = 13 + s.piso * 3;
    s.compa.pechera.def = s.piso * 2;
  }
  /* Pasivos que le sirven al companero: estadisticas y efectos simples [no activos] */
  const NO_SIRVE_COMPA = ["P_SOBRE", "P_RELOJ", "P_FOCO", "P_CLARO", "C_RUNA"];
  function sirveCompa(cod) {
    const o = objeto(cod);
    return !!o && o.tipo !== "A" && !NO_SIRVE_COMPA.includes(cod);
  }
  function sumarObjetosCompa(k) {
    const t = { fue: 0, agi: 0, int: 0, atk: 0, def: 0, vida: 0, crit: 0, robo: 0, regen: 0, reduc: 0, amp: 0, eco: 0 };
    (k.obj || []).forEach((cod) => {
      const o = cod && objeto(cod);
      if (!o) return;
      ["fue", "agi", "int", "atk", "def", "vida", "crit"].forEach((x) => { t[x] += o[x]; });
      if (cod === "P_VAMP") t.robo += 12;
      if (cod === "P_REGEN") t.regen += 5;
      if (cod === "R_BALUARTE") t.reduc += 10;
      if (cod === "P_RELICARIO") t.amp = cfg("relicario");
      if (cod === "P_ECO") t.eco = cfg("eco");
    });
    return t;
  }
  function darObjCompa(s, i) {
    const k = s.compa;
    const slot = s.inv[i];
    if (!k || !slot) return "Esa ranura de tu mochila esta vacia.";
    const o = objeto(slot.cod);
    if (!sirveCompa(slot.cod)) return `A ${k.nom} no le sirve ${o.nombre}: es un activo o un pasivo que solo funciona contigo.`;
    const j = k.obj.findIndex((x) => !x);
    if (j < 0) return `${k.nom} ya lleva 2 objetos: quitale uno primero.`;
    k.obj[j] = slot.cod;
    s.inv[i] = null;
    recalcular(s);
    return null;
  }
  function quitarObjCompa(s, j) {
    const k = s.compa;
    if (!k || !k.obj[j]) return "Esa ranura esta vacia.";
    const i = hueco(s);
    if (i < 0) return "Tu mochila esta llena: vende algo primero.";
    s.inv[i] = { cod: k.obj[j], cd: 0 };
    k.obj[j] = null;
    recalcular(s);
    return null;
  }
  /* Como :calc_compa: mismas tablas de clase a tu nivel; v7.1: su equipo es el que le das */
  function calcCompa(s) {
    const k = s.compa;
    if (!k) return;
    if (!k.arma) equipoCompaLegado(s);
    const co = sumarObjetosCompa(k);
    k.efectos = co;
    const a = T["attr_" + k.clase].split(" ");
    const n = s.nivel - 1;
    const fue = +a[0] + div(n * +a[1], 10) + co.fue;
    const agi = +a[2] + div(n * +a[3], 10) + co.agi;
    const int = +a[4] + div(n * +a[5], 10) + co.int;
    const b = T["base6_" + k.clase].split(" ").map(Number);
    const p = { FUE: fue, AGI: agi, INT: int }[a[6]];
    k.int = int;
    k.vidaMax = b[0] + fue * cfg("vida_por_fue") + s.piso * cfg("coop_vida_piso") + co.vida;
    k.atk = div((b[1] + p + k.arma.dano + co.atk) * cfg("coop_poder"), 100);
    k.def = b[2] + div(agi, cfg("def_por_agi")) + k.casco.def + k.pechera.def + k.botas.def + co.def;
    k.crit = b[4] + div(agi, cfg("crit_por_agi")) + co.crit;""")
rep("""  const compaActivo = (s) => s.compa && !s.compa.caido;""", """  const compaActivo = (s) => s.compa && !s.compa.caido;
  const ampCompa = (s, n) => (s.compa.efectos && s.compa.efectos.amp ? div(n * (100 + s.compa.efectos.amp), 100) : n);""")
rep("""    const r = danar(s, e, d, log, "compa");
    log.push({ t: "compa", m: `${s.compa.nom} golpea a ${e.nombre}${crit ? " con un critico" : ""}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });""",
    """    const r = danar(s, e, d, log, "compa");
    log.push({ t: "compa", m: `${s.compa.nom} golpea a ${e.nombre}${crit ? " con un critico" : ""}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });
    const ef = s.compa.efectos || {};
    if (ef.robo) curarCompa(s, Math.max(1, div(r * ef.robo, 100)));
    if (ef.eco && pct(ef.eco)) {
      log.push({ t: "bien", m: `Piedra del Eco: el golpe de ${s.compa.nom} resuena por la galeria.` });
      aturdirHorda(s, 1, false, log);
    }""")
rep("""    if (k.defCd > 0) k.defCd -= 1;
    if (k.provoca > 0) k.provoca -= 1;""", """    if (k.efectos && k.efectos.regen) curarCompa(s, k.efectos.regen);
    if (k.defCd > 0) k.defCd -= 1;
    if (k.provoca > 0) k.provoca -= 1;""")
rep("""            const n = div(s.vidaMax * 25, 100);
            s.vida = Math.min(s.vidaMax, s.vida + n);
            log.push({ t: "compa", m: `${nom} te envuelve en Luz Sanadora: recuperas ${n} HP.` });""", """            const n = ampCompa(s, div(s.vidaMax * 25, 100));
            s.vida = Math.min(s.vidaMax, s.vida + n);
            log.push({ t: "compa", m: `${nom} te envuelve en Luz Sanadora: recuperas ${n} HP.` });""")
rep("""            const n = curarCompa(s, div(k.vidaMax * 25, 100));""", """            const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 25, 100)));""")
rep("""          s.vida = Math.min(s.vidaMax, s.vida + div(s.vidaMax * 15, 100));
          curarCompa(s, div(k.vidaMax * 15, 100));""", """          s.vida = Math.min(s.vidaMax, s.vida + ampCompa(s, div(s.vidaMax * 15, 100)));
          curarCompa(s, ampCompa(s, div(k.vidaMax * 15, 100)));""")
rep("""          const n = curarCompa(s, div(k.vidaMax * 20, 100));
          log.push({ t: "compa", m: `${nom} se lanza contra todos""", """          const n = curarCompa(s, ampCompa(s, div(k.vidaMax * 20, 100)));
          log.push({ t: "compa", m: `${nom} se lanza contra todos""")
rep("""      if (s.compa.provoca > 0) dc = div(dc * 70, 100);
      if (dc > 0) golpearCompa(s, dc, log, `${s.compa.nom} recibe {d} de dano.`);""", """      if (s.compa.provoca > 0) dc = div(dc * 70, 100);
      if (s.compa.efectos && s.compa.efectos.reduc) dc = div(dc * (100 - s.compa.efectos.reduc), 100);
      if (dc > 0) golpearCompa(s, dc, log, `${s.compa.nom} recibe {d} de dano.`);""")

# la mitad del equipo de los cofres es para el companero
rep("""    const tipo = azar(6);
    if (tipo <= 3) {
      const pieza = ["arma", "casco", "pechera", "botas"][tipo];
      let item;""", """    const tipo = azar(6);
    if (tipo <= 3 && s.compa && pct(50)) {
      // v7.1: en el cooperativo, la mitad del equipo es para la clase de tu companero [sin runas]
      const pieza = ["arma", "casco", "pechera", "botas"][tipo];
      const k = s.compa;
      let item;
      if (pieza === "arma") item = { nombre: `${ARMA_COFRE[k.clase]} ${rz.nombre}`, dano: 8 + 3 * s.piso + rz.bono };
      else {
        const nom = { casco: "Casco", pechera: "Armadura", botas: "Botas" }[pieza];
        item = { nombre: `${nom} ${rz.nombre} de ${k.clase}`, def: (pieza === "pechera" ? 2 : 1) + s.piso + div(rz.bono, 2) };
      }
      return { clase: "equipo", paraCompa: true, pieza, item, rz, desguace: 10 + s.piso * 5 + rz.bono * 2 };
    }
    if (tipo <= 3) {
      const pieza = ["arma", "casco", "pechera", "botas"][tipo];
      let item;""")
rep("""        if (it.clase === "equipo") {
          const k = it.pieza""", """        if (it.clase === "equipo" && it.paraCompa) {
          // sin Codice: es equipo de la clase de tu companero
        } else if (it.clase === "equipo") {
          const k = it.pieza""")
rep("""      if (equipar) { s[it.pieza] = it.item; recalcular(s); }""", """      if (equipar && it.paraCompa) { s.compa[it.pieza] = it.item; recalcular(s); }
      else if (equipar) { s[it.pieza] = it.item; recalcular(s); }""")

rep("""    descenderAbismo, terminarPartida, presionAbismo, COMPANEROS,""", """    descenderAbismo, terminarPartida, presionAbismo, COMPANEROS, sirveCompa, darObjCompa, quitarObjCompa,""")
open(RUTA, "w", encoding="utf-8").write(s)
print("motor 0.6 ok")
