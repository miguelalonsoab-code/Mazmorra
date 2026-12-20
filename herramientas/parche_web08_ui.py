"""Web 0.8: efectos de combate y ambiente.
- El motor anota cada golpe en s.fx [enemigo, dano, tipo] para que la pantalla muestre un numero por golpe.
- Estados de la horda como chips con sus acumulaciones; sangrado en cada enemigo.
- Golpe: el enemigo tiembla y parpadea; la barra deja un rastro; al morir el sprite se desarma.
- Color propio por familia de enemigo y fondo que cambia con la profundidad.
- Los avisos del Codice y del Bestiario esperan a que termine la pelea y se juntan en uno."""
import sys

raiz = sys.argv[1]


def abrir(rel):
    return open(f"{raiz}/{rel}", encoding="utf-8").read()


def guardar(rel, txt):
    open(f"{raiz}/{rel}", "w", encoding="utf-8").write(txt)


def rep(s, old, new, count=1):
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    return s.replace(old, new)


# ================================================================ motor
m = abrir("js/motor.js")
m = rep(m, '  const cfg = (n) => T["cfg_" + n];\n',
        '  const cfg = (n) => T["cfg_" + n];\n'
        '  /* Tipo del golpe que se anota para la pantalla [veneno, fuego, sangrado]; null = segun el origen */\n'
        '  let fxTipo = null;\n')
m = rep(m, """    if (e.hp === 0) alMorir(s, e, log);
    return d;""", """    if (s.fx && d > 0) {
      const t = fxTipo || (origen === "compa" ? "compa" : origen === "estado" ? "estado" : s.fxCrit ? "crit" : "golpe");
      s.fx.push({ i: s.combate ? s.combate.enemigos.indexOf(e) : -1, d, t });
    }
    if (e.hp === 0) alMorir(s, e, log);
    return d;""")
m = rep(m, """  function accionJugador(s, accion, idx) {
    const c = s.combate;
    const log = [];
""", """  function accionJugador(s, accion, idx) {
    const c = s.combate;
    const log = [];
    s.fx = [];
    s.fxCrit = 0;
""")
m = rep(m, """    if (!c || !c.esperaCompa) return { log: [{ t: "info", m: "No es el turno de tu companero." }], sinTurno: true };
    const log = [];
""", """    if (!c || !c.esperaCompa) return { log: [{ t: "info", m: "No es el turno de tu companero." }], sinTurno: true };
    const log = [];
    s.fx = [];
""")
m = rep(m, "    let hubo = 0;\n    vivos(s).forEach((e) => {\n", "    let hubo = 0;\n    fxTipo = \"sangrado\";\n    vivos(s).forEach((e) => {\n")
m = rep(m, "    if (hubo) log.push({ t: \"bien\", m: `Sangrado: la horda pierde ${hubo} HP en total.` });\n",
        "    fxTipo = null;\n    if (hubo) log.push({ t: \"bien\", m: `Sangrado: la horda pierde ${hubo} HP en total.` });\n")
m = rep(m, """      const d = cfg("dano_veneno") * c.venAcum;
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));""", """      const d = cfg("dano_veneno") * c.venAcum;
      fxTipo = "veneno";
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      fxTipo = null;""")
m = rep(m, """      const d = cfg("dano_quemado") * c.queAcum;
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));""", """      const d = cfg("dano_quemado") * c.queAcum;
      fxTipo = "fuego";
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      fxTipo = null;""")
m = rep(m, "    sprite: (cod) =>", "    cfg,\n    sprite: (cod) =>")
m = rep(m, "      c.fueCrit = 1;\n", "      c.fueCrit = 1;\n      s.fxCrit = 1;\n")
guardar("js/motor.js", m)

# ================================================================ ui
u = abrir("js/ui.js")
u = rep(u, """  function enemigoHTML(s, e, i, objetivo) {""", """  /* Familia de cada sprite: le da su color en pantalla */
  const FAMILIA = { G: "goblin", GC: "goblin", L: "slime", LS: "slime", S: "hueso", SA: "hueso", N: "nigro", O: "orco", OC: "orco",
    RO: "orco", R: "ladron", K: "caballero", KA: "caballero", M: "mimic", W: "guardian", D: "dragon" };

  /* Estados de toda la horda, con sus acumulaciones */
  function hordaEstadosHTML(s) {
    const c = s.combate;
    if (!c) return "";
    const ch = [];
    if (c.venAcum > 0 && c.veneno > 0) ch.push(["veneno", `Veneno x${c.venAcum}`, `${c.venAcum * M.cfg("dano_veneno")} por turno, ${c.veneno} turno${c.veneno > 1 ? "s" : ""}`]);
    if (c.queAcum > 0 && c.quemado > 0) ch.push(["fuego", `Fuego x${c.queAcum}`, `${c.queAcum * M.cfg("dano_quemado")} por turno, ${c.quemado} turno${c.quemado > 1 ? "s" : ""}`]);
    if (c.hielo > 0) ch.push(["hielo", `Escarcha x${c.hielo}`, `pega ${c.hielo * M.cfg("hielo_red")}% menos`]);
    if (c.hieloRoto === 1) ch.push(["hielo", "Hecha hielo", `tu próximo golpe +${M.cfg("hielo_bono")}%`]);
    if (c.aturdido > 0) ch.push(["aturdido", "Aturdida", `pierde ${c.aturdido} turno${c.aturdido > 1 ? "s" : ""}`]);
    if (c.hordaSil > 0) ch.push(["silencio", "Silenciada", "sin habilidades"]);
    if (!ch.length) return "";
    return `<div class="chips horda-estados" aria-label="Estados de la horda">${ch.map(([k, t, d]) =>
      `<span class="chip ch-${k}"><b>${esc(t)}</b> ${esc(d)}</span>`).join("")}</div>`;
  }

  function enemigoHTML(s, e, i, objetivo) {""")
u = rep(u, "    if (e.sang > 0) etq.push(`sangra ${e.sang}`);\n", "")
u = rep(u, """    return `<button class="enemigo${caido ? " caido" : ""}${i === objetivo && !caido ? " objetivo" : ""}" data-accion="objetivo\"""",
        """    const sangra = e.sang > 0 && !caido && s.combate
      ? `<span class="chips"><span class="chip ch-sangrado"><b>Sangra x${e.sang}</b> ${s.combate.sangVal * e.sang} por turno</span></span>` : "";
    return `<button class="enemigo en-${FAMILIA[e.spr] || "otro"}${caido ? " caido" : ""}${i === objetivo && !caido ? " objetivo" : ""}" data-accion="objetivo\"""")
u = rep(u, """        ${etq.length && !caido ? `<span class="etiquetas">${esc(etq.join(" | "))}</span>` : ""}
      </div>""", """        ${etq.length && !caido ? `<span class="etiquetas">${esc(etq.join(" | "))}</span>` : ""}
        ${sangra}
      </div>""")
u = rep(u, """      if (c.venenoPj > 0) est.push(`Envenenado ${c.venenoPj}`);""",
        """      if (c.venenoPj > 0) est.push(`Envenenado x${Math.max(1, c.venPjAcum || 0)}: ${Math.max(1, c.venPjAcum || 0) * M.cfg("veneno_jugador")} por turno, ${c.venenoPj} turno${c.venenoPj > 1 ? "s" : ""}`);""")
u = rep(u, """      if (c.aturdido > 0) est.push(`Horda aturdida ${c.aturdido}`);
      if (c.veneno > 0) est.push(`Horda ardiendo ${c.veneno}`);
""", "")
u = rep(u, """      if (c.hordaSil > 0) est.push(`Horda silenciada ${c.hordaSil}`);
""", "")
u = rep(u, """.map((e, i) => enemigoHTML(s, e, i, r.objetivo)).join("")}</section>""",
        """.map((e, i) => enemigoHTML(s, e, i, r.objetivo)).join("")}</section>
      ${hordaEstadosHTML(s)}""")
u = rep(u, """.map((e, k) => enemigoHTML(s, e, k, objetivo)).join("")}</section>""",
        """.map((e, k) => enemigoHTML(s, e, k, objetivo)).join("")}</section>
      ${hordaEstadosHTML(s)}""")
# un aviso por tipo: "Nuevo en el Bestiario: Goblin, Slime"
u = rep(u, """    return `<div class="avisos" role="status">${lista.slice(-3).map((a) =>""", """    const juntos = [];
    lista.forEach((a) => {
      const previo = (a.tipo === "codice" || a.tipo === "bestiario") && juntos.find((x) => x.tipo === a.tipo);
      if (previo) previo.nombres.push(a.txt); else juntos.push({ ...a, nombres: [a.txt] });
    });
    juntos.forEach((a) => {
      const n = a.nombres;
      a.txt = n.length > 3 ? `${n.slice(0, 2).join(", ")} y ${n.length - 2} más` : n.join(", ");
    });
    return `<div class="avisos" role="status">${juntos.slice(-2).map((a) =>""")
u = rep(u, '    const est = [];\n    if (c) {\n', '    const est = [];\n    if (c) {\n', 1)
guardar("js/ui.js", u)

# ================================================================ app
a = abrir("js/app.js")
# Avisos del Codice y del Bestiario: esperan a que termine la pelea
a = rep(a, """    const col = M.coleccion();
    if (col.recientes.length) {
      avisosVisibles = avisosVisibles.concat(col.recientes).slice(-3);
      col.recientes = [];""", """    const col = M.coleccion();
    const peleando = pantalla === "juego" && s && s.escena === "combate";
    if (col.recientes.length) { avisosEnEspera = avisosEnEspera.concat(col.recientes); col.recientes = []; }
    const deColeccion = (x) => x.tipo === "codice" || x.tipo === "bestiario";
    if (peleando && avisosVisibles.some(deColeccion)) {
      avisosEnEspera = avisosVisibles.filter(deColeccion).concat(avisosEnEspera);
      avisosVisibles = avisosVisibles.filter((x) => !deColeccion(x));
    }
    if (avisosEnEspera.length && !peleando) {
      avisosVisibles = avisosVisibles.concat(avisosEnEspera).slice(-6);
      avisosEnEspera = [];""")
a = rep(a, "  function avisar(tipo, txt) {", "  let avisosEnEspera = [];\n  function avisar(tipo, txt) {")
# Fondo segun la profundidad
a = rep(a, """    app.innerHTML = html + UI.avisos(avisosVisibles);""", """    app.innerHTML = html + UI.avisos(avisosVisibles);
    ponerZona();""")
a = rep(a, """  /* ------------------------------------------------------------ combate */
  function empezar(log) {""", """  /* El fondo cambia con la profundidad: cada piso tiene su luz y el Abismo su niebla */
  function ponerZona() {
    const base = pantalla === "juego_inv" ? estadoInv : pantalla === "juego" ? s : null;
    const b = document.body;
    if (base && base.piso) {
      b.dataset.zona = String(M.tipoPiso(base));
      b.dataset.abismo = base.piso > 5 ? "1" : "0";
    } else { delete b.dataset.zona; delete b.dataset.abismo; }
  }

  /* ------------------------------------------------------------ combate */
  function empezar(log) {""")
# Numeros por golpe, temblor, rastro de la barra y muerte que se desarma
a = rep(a, """  function mostrarNumeros(antes, vidaAntes, critico, compaAntes) {
    const tarjetas = app.querySelectorAll(".enemigo");
    antes.forEach((hp, i) => {
      const e = s.combate && s.combate.enemigos[i];
      const ahora = e ? Math.max(0, e.hp) : 0;
      const dif = ahora - hp;
      if (dif && tarjetas[i]) flotar(tarjetas[i], dif);
    });
    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);""", """  function mostrarNumeros(antes, vidaAntes, critico, compaAntes, maxAntes) {
    const tarjetas = app.querySelectorAll(".enemigo");
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const porEnemigo = {};
    (s.fx || []).forEach((f) => { if (f.i >= 0) (porEnemigo[f.i] = porEnemigo[f.i] || []).push(f); });
    antes.forEach((hp, i) => {
      const e = s.combate && s.combate.enemigos[i];
      const ahora = e ? Math.max(0, e.hp) : 0;
      const t = tarjetas[i];
      if (!t) return;
      const golpes = porEnemigo[i];
      if (golpes && golpes.length) golpes.slice(0, 5).forEach((f, k) => flotar(t, -f.d, f.t, k));
      else if (ahora !== hp) flotar(t, ahora - hp);
      if (ahora < hp) {
        rastro(t.querySelector(".medidor"), hp, ahora, (e && e.max) || maxAntes[i] || 1);
        if (!quieto) { t.classList.remove("golpeado"); void t.offsetWidth; t.classList.add("golpeado"); }
        if (ahora === 0 && hp > 0 && !quieto) desarmar(t.querySelector(".sprite"));
      }
    });
    const heroe = app.querySelector(".heroe");
    if (heroe && s.vida !== vidaAntes) flotar(heroe, s.vida - vidaAntes);
    if (heroe && s.vida < vidaAntes) rastro(heroe.querySelector(".medidor"), vidaAntes, Math.max(0, s.vida), s.vidaMax);""")
a = rep(a, """  function flotar(el, n) {
    const f = document.createElement("span");
    f.className = "flota " + (n < 0 ? "pierde" : "gana");""", """  /* La barra baja de golpe y deja una franja clara que se vacia despues */
  function rastro(medidor, antes, ahora, max) {
    if (!medidor) return;
    const r = document.createElement("i");
    r.className = "rastro";
    r.style.width = `${Math.max(0, Math.min(100, (antes / max) * 100))}%`;
    medidor.prepend(r);
    requestAnimationFrame(() => requestAnimationFrame(() => { r.style.width = `${Math.max(0, (ahora / max) * 100)}%`; }));
    setTimeout(() => r.remove(), 1400);
  }
  /* Al morir, los caracteres del sprite se caen */
  function desarmar(pre) {
    if (!pre) return;
    const txt = pre.textContent;
    pre.textContent = "";
    let k = 0;
    for (const ch of txt) {
      if (ch === "\\n" || ch === " ") { pre.append(ch); continue; }
      const sp = document.createElement("span");
      sp.className = "cae";
      sp.style.setProperty("--k", String(k++ % 9));
      sp.textContent = ch;
      pre.append(sp);
    }
  }
  function flotar(el, n, tipo = "", orden = 0) {
    const f = document.createElement("span");
    f.className = "flota " + (n < 0 ? "pierde" : "gana") + (tipo ? ` fx-${tipo}` : "");
    if (orden) { f.style.setProperty("--orden", String(orden)); }""")
a = rep(a, """    el.appendChild(f);
    setTimeout(() => f.remove(), 1100);
  }""", """    el.appendChild(f);
    setTimeout(() => f.remove(), 1100 + orden * 140);
  }""")
a = rep(a, """    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];""",
        """    const hpAntes = s.combate ? s.combate.enemigos.map((e) => Math.max(0, e.hp)) : [];
    const maxAntes = s.combate ? s.combate.enemigos.map((e) => e.max) : [];""")
a = rep(a, """    if (s.combate || r.fin) mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"), compaAntes);""",
        """    if (s.combate || r.fin) mostrarNumeros(hpAntes, vidaAntes, r.log.some((l) => l.t === "crit"), compaAntes, maxAntes);""")
guardar("js/app.js", a)
print("ui 0.8 listo")
