"""Parche web 0.4 -> 0.4.1 (igual que el .bat v7.0.2):
1. Presion del Abismo: desde el piso 6 la vida y el ataque enemigos suben PRESION % acumulado por piso,
   y las elites +5% de probabilidad cada 5 pisos.
2. Sin ventajas: opcion al elegir dificultad para jugar sin los premios de los logros [record con estrella].
3. La horda se cansa: desde el turno 8 las curaciones enemigas curan la mitad; desde el 12, nada."""
import sys

PRESION = int(sys.argv[1]) if len(sys.argv) > 1 else 6


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


# ================================================================ motor
m = abrir("js/motor.js")
m = rep(m, " * 0.4: Codice,", " * 0.4.1: Presion del Abismo, modo Sin ventajas y La horda se cansa.\n * 0.4: Codice,")

# ---- 1. Presion del Abismo
m = rep(m, """  /* Como :datos_piso del .bat: en el Abismo la vida y el ataque dependen del piso, no del tipo */
  function datosPiso(s) {
    const base = D.pisos[String(pd(s))];
    if (s.piso <= 5) return base;
    const p = { ...base };
    if (pd(s) === 5) {
      return Object.assign(p, { tipo_en: "Dragon del Abismo", piso_nombre: "Abismo - Nido de un carcelero caido",
        hp_base: 320 + (s.piso - 5) * 60, atk_base: 32 + (s.piso - 5) * 4, xp_drop: 300 + s.piso * 40 });
    }""", """  /* Presion del Abismo: desde el piso 6, cada piso suma cfg_presion_abismo % a la vida y el ataque
     enemigos, y se acumula [piso 15 = x1.8, piso 25 = x3.2 con 6%]. Mismo calculo entero que el .bat. */
  function presionAbismo(piso) {
    let p = 100;
    for (let i = 6; i <= piso; i++) p = div(p * (100 + cfg("presion_abismo")), 100);
    return p;
  }

  /* Como :datos_piso del .bat: en el Abismo la vida y el ataque dependen del piso, no del tipo */
  function datosPiso(s) {
    const base = D.pisos[String(pd(s))];
    if (s.piso <= 5) return base;
    const p = { ...base };
    const pr = presionAbismo(s.piso);
    const presion = (v) => div(v * pr, 100);
    if (pd(s) === 5) {
      return Object.assign(p, { tipo_en: "Dragon del Abismo", piso_nombre: "Abismo - Nido de un carcelero caido",
        hp_base: presion(320 + (s.piso - 5) * 60), atk_base: presion(32 + (s.piso - 5) * 4), xp_drop: 300 + s.piso * 40 });
    }""")
m = rep(m, """    const esc = (v, f) => div(v * f, 100);""", """    const esc = (v, f) => presion(div(v * f, 100));""")
m = rep(m, """    if (permitirElite && s.piso >= 2 && pd(s) < 5 && pct(cfg("prob_elite") + multDif(s).elite)) {""",
        """    const eliteAbismo = s.piso > 5 ? div(s.piso - 1, 5) * cfg("elite_abismo") : 0;
    if (permitirElite && s.piso >= 2 && pd(s) < 5 && pct(cfg("prob_elite") + multDif(s).elite + eliteAbismo)) {""")

# ---- 2. Sin ventajas
m = rep(m, """  function nuevaPartida(clase, dificultad, vista = false) {""", """  function nuevaPartida(clase, dificultad, vista = false, sinVentajas = false) {""")
m = rep(m, """    if (vista) { recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax; return s; }""",
        """    s.sinVentajas = sinVentajas;
    if (vista) { recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax; return s; }
    const L = sinVentajas ? {} : COL.logros;""")
for k in ["horda", "legendario", "nivel", "dragon", "codice"]:
    m = rep(m, f"    if (COL.logros.{k})", f"    if (L.{k})")
m = rep(m, """    if (COL.logros.bestias) xp = div(xp * 110, 100);""", """    if (COL.logros.bestias && !s.sinVentajas) xp = div(xp * 110, 100);""")
m = rep(m, """    const txt = `${s.clase} nivel ${s.nivel} | ${DIFICULTAD[s.dificultad].nombre}`;""",
        """    const txt = `${s.sinVentajas ? "★ " : ""}${s.clase} nivel ${s.nivel} | ${DIFICULTAD[s.dificultad].nombre}${s.sinVentajas ? " sin ventajas" : ""}`;""")

# ---- 3. La horda se cansa
m = rep(m, """  function turnoHorda(s, log) {
    const c = s.combate;""", """  /* La horda se cansa: % que curan los enemigos segun el turno [evita peleas sin fin] */
  function factorCuracion(s, log) {
    const c = s.combate;
    if (c.turno >= cfg("cansancio_total")) {
      if (!c.avisoCansancio2) { c.avisoCansancio2 = 1; log.push({ t: "bien", m: "La horda esta agotada: ya no puede curarse." }); }
      return 0;
    }
    if (c.turno >= cfg("cansancio_mitad")) {
      if (!c.avisoCansancio1) { c.avisoCansancio1 = 1; log.push({ t: "bien", m: "La horda se cansa: desde ahora sus curaciones curan la mitad." }); }
      return 50;
    }
    return 100;
  }

  function turnoHorda(s, log) {
    const c = s.combate;""")
m = rep(m, """    // Elites vampiricas se curan con lo que golpean
    vivos(s).forEach((e) => {
      if (e.afijo === "VAMPE" && e.desarme <= 0 && e.hp < e.max) { e.hp = Math.min(e.max, e.hp + e.atk); log.push({ t: "enemigo", m: `${e.nombre} bebe tu sangre y se cura ${e.atk} HP.` }); }
    });""", """    // Elites vampiricas se curan con lo que golpean
    const fc = factorCuracion(s, log);
    vivos(s).forEach((e) => {
      const cura = div(e.atk * fc, 100);
      if (e.afijo === "VAMPE" && e.desarme <= 0 && e.hp < e.max && cura > 0) { e.hp = Math.min(e.max, e.hp + cura); log.push({ t: "enemigo", m: `${e.nombre} bebe tu sangre y se cura ${cura} HP.` }); }
    });""")
m = rep(m, """      if (nCham) {
        const cura = (p.cura_esp || 0) * nCham;
        vivos(s).forEach((e) => { e.hp = Math.min(e.max, e.hp + cura); });
        log.push({ t: "enemigo", m: `El Chaman cura ${cura} HP a cada enemigo.` });""", """      const curaCham = div((p.cura_esp || 0) * nCham * fc, 100);
      if (nCham && curaCham > 0) {
        const cura = curaCham;
        vivos(s).forEach((e) => { e.hp = Math.min(e.max, e.hp + cura); });
        log.push({ t: "enemigo", m: `El Chaman cura ${cura} HP a cada enemigo.` });""")
m = rep(m, """    descenderAbismo, terminarPartida,""", """    descenderAbismo, terminarPartida, presionAbismo,""")
open("js/motor.js", "w", encoding="utf-8").write(m)

# ================================================================ datos: valores nuevos del .bat v7.0.2
d = abrir("js/datos.js")
if '"cfg_presion_abismo"' not in d:
    sys.exit("Faltan cfg_presion_abismo y compania en datos.js: regenera con el .bat v7.0.2")

# ================================================================ ui y app
u = abrir("js/ui.js")
u = rep(u, """  function elegirDificultad(clase) {""", """  function elegirDificultad(clase, sinVentajas) {""")
u = rep(u, """        ${boton("dificultad", "Pesadilla", "Enemigos +60%, precios +50%", "", false, 3)}
        ${boton("nueva", "Elegir otra clase")}""", """        ${boton("dificultad", "Pesadilla", "Enemigos +60%, precios +50%", "", false, 3)}
        ${Object.keys(M.coleccion().logros).length ? boton("sin_ventajas", `Sin ventajas: ${sinVentajas ? "sí" : "no"}`,
          sinVentajas ? "Juegas sin los premios de tus logros. El récord lleva ★" : "Tus logros te dan ventajas. Actívalo para el reto puro", sinVentajas ? "lista" : "", false, sinVentajas ? "no" : "si") : ""}
        ${boton("nueva", "Elegir otra clase")}""")
u = rep(u, """      ${s.piso > 5 && M.coleccion().records.length ? `<p class="cifra">Tu récord: piso ${M.coleccion().records[0].piso}</p>` : ""}""",
        """      ${s.piso > 5 ? `<p class="cifra">Presión del Abismo: enemigos x${(M.presionAbismo(s.piso) / 100).toFixed(1)}${M.coleccion().records.length ? ` | tu récord: piso ${M.coleccion().records[0].piso}` : ""}</p>` : ""}
      ${s.sinVentajas ? '<p class="cifra">★ Partida sin ventajas</p>' : ""}""")
u = rep(u, '<p class="version">Versión web 0.4 |', '<p class="version">Versión web 0.4.1 |')
open("js/ui.js", "w", encoding="utf-8").write(u)

a = abrir("js/app.js")
a = rep(a, """      s = M.nuevaPartida(claseElegida, +v);""", """      s = M.nuevaPartida(claseElegida, +v, false, sinVentajas);""")
a = rep(a, """    clase(v) { claseElegida = v; pantalla = "dificultad"; },""", """    clase(v) { claseElegida = v; pantalla = "dificultad"; },
    sin_ventajas(v) { sinVentajas = v === "si"; },""")
a = rep(a, """  let relojAvisos = null;""", """  let relojAvisos = null;
  let sinVentajas = false;""")
a = rep(a, "UI.elegirDificultad(claseElegida)", "UI.elegirDificultad(claseElegida, sinVentajas)")
open("js/app.js", "w", encoding="utf-8").write(a)
print(f"web 0.4.1 ok (presion {PRESION}%)")
