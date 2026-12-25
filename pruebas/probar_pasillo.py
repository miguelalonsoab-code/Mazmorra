"""0.20: el pasillo en pixel art: Nell, altar, fuente, cofre, runa, descanso, cofre abierto y Mimico. Capturas en /tmp/p_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_pasillo.py"""
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
ARMAR = """([clase, comp, sprs, piso]) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" }))); s.piso = piso; M.entrarPiso(s); s.oferta = null; s.nivel = 7;
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 6; for (const id of ["hab","a2","a3","def"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vida = s.vidaMax; s.energia = s.energiaMax; });
  if (clase === "Nigromante") s.almas = ["A2", "N2"]; let v = "";
  for (let k = 0; k < 900; k++) { s.horda = 0; M.nuevaHorda(s); v = s.combate.enemigos.map((e) => e.spr).join(); if (v === sprs) break; }
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 400; e.atk = 9; }); localStorage.setItem("md_partida_v1", JSON.stringify(s)); return v; }"""
CAMBIAR = "(f) => { const s = JSON.parse(localStorage.md_partida_v1); (new Function('s', f))(s); localStorage.md_partida_v1 = JSON.stringify(s); }"
with sync_playwright() as p:
    nav = p.chromium.launch(); pag = nav.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2); errores = []
    pag.on("pageerror", lambda e: errores.append(str(e))); pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    def preparar(clase, comp=(), sprs="K,KA,N", piso=4, cambio=""):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print(clase, piso, pag.evaluate(ARMAR, [clase, list(comp), sprs, piso]))
        if cambio: pag.evaluate(CAMBIAR, cambio)
        pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(900); assert pag.locator(".escena .lienzo").count() == 1, "sin escena"
    def foto(n):
        try: pag.locator(".escena").screenshot(path=f"/tmp/p_{n}.png", timeout=1500)
        except Exception: pass  # la pelea termino y la escena ya no esta
    def serie(n, k=8, cada=110):
        for i in range(k): foto(f"{n}{i}"); pag.wait_for_timeout(cada)
    def turno(sel="atacar"):
        b = pag.locator(f"[data-accion={sel}]:not([disabled])")
        if not b.count(): return False
        b.first.click(); return True
    est = lambda: pag.evaluate("(() => { const c = JSON.parse(localStorage.md_partida_v1).combate; return c ? { hp: c.enemigos[0].hp, inh: c.cargando, fur: c.furiaDragon, t: c.turnoJefe } : null; })()")
    PONER = """([clase, piso, tipo, extra, comp]) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, (comp || []).map((k) => ({ clase: k, control: "ia" }))); s.abismo = piso > 5; s.piso = piso; M.entrarPiso(s); s.oferta = null; s.horda = 1; s.combate = null; s.oro = 900; s.vida = Math.round(s.vidaMax * 0.5);
      s.recompensa = { oro: 20, xp: 30 }; s.escena = "entre_hordas";
      if (tipo !== "descanso") { const r = Math.random; if (extra.rr !== undefined) Math.random = () => (extra.rr + 0.1) / 4; s.evento = M.crearEvento ? M.crearEvento(s, tipo) : null; Math.random = r; s.escena = "evento"; }
      new Function("s", "M", extra.js || "")(s, M); localStorage.setItem("md_partida_v1", JSON.stringify(s)); return s.evento && s.evento.tipo; }"""
    def poner(clase, piso, tipo, js="", rr=None, comp=(), azar=None):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        ex = {"js": js}
        if rr is not None: ex["rr"] = rr
        pag.evaluate(PONER, [clase, piso, tipo, ex, list(comp)]); pag.reload(); pag.click("[data-accion=continuar]"); assert pag.locator(".escena .lienzo").count() == 1, tipo
        if azar is not None: pag.evaluate(f"window.__r = Math.random; Math.random = () => {azar}")
    suelta = lambda: pag.evaluate("Math.random = window.__r")
    # Nell: saluda, vende los 3 y se queda sin nada
    poner("Guerrero", 1, "nell"); pag.wait_for_timeout(500); foto("nell_llega"); pag.wait_for_timeout(700); foto("nell_saluda"); pag.wait_for_timeout(1500); foto("nell"); pag.screenshot(path="/tmp/p_nell_pantalla.png")
    for k, q in enumerate(["pocion", "elixir", "antidoto"]):
        pag.click(f"[data-accion=nell][data-valor={q}]"); serie(f"compra{k}_", 14, 60); pag.wait_for_timeout(700)
    pag.wait_for_timeout(600); foto("nell_vacia"); assert "Le quedan<b>0" in pag.inner_html("#app").replace(" ", "").replace("Lequedan", "Le quedan"); pag.locator(".escena .lienzo").click(); pag.wait_for_timeout(300); foto("nell_toque")
    pag.click("[data-accion=cerrar_evento]"); pag.wait_for_timeout(1000); foto("descanso"); pag.screenshot(path="/tmp/p_descanso_pantalla.png"); pag.click("[data-accion=pocion_pasillo]"); pag.wait_for_timeout(200); foto("bebe")
    # altar: tres premios
    for k, a in enumerate([0.1, 0.5, 0.9]):
        poner("Nigromante", 2, "altar"); pag.wait_for_timeout(1000)
        if not k: foto("altar"); pag.screenshot(path="/tmp/p_altar_pantalla.png")
        pag.evaluate(f"window.__r = Math.random; Math.random = () => {a}"); pag.click("[data-accion=evento][data-valor=si]"); suelta(); serie(f"altar{k}_", 20, 60)
    # fuente: bendita, arcana y podrida
    for k, a in enumerate([0.2, 0.7, 0.95]):
        poner("Mago", 3 if k < 2 else 4, "fuente"); pag.wait_for_timeout(1000)
        if not k: foto("fuente")
        pag.evaluate(f"window.__r = Math.random; Math.random = () => {a}"); pag.click("[data-accion=evento][data-valor=si]"); suelta(); serie(f"fuente{k}_", 20, 60)
    # las cuatro runas
    for k in range(4): poner("Cazadora", [1, 2, 4, 5][k], "runa", rr=k); pag.wait_for_timeout(350); serie(f"runa{k}_", 16, 60)
    # cofre normal, Mimico y cofre de fin de piso
    poner("Berserker", 2, "cofre"); pag.wait_for_timeout(1100); foto("cofre"); pag.evaluate("window.__r = Math.random; Math.random = () => 0.999"); pag.click("[data-accion=evento][data-valor=si]"); suelta(); assert pag.locator("[data-tipo=abierto]").count(), "no abrio"; serie("abre", 16, 60); pag.wait_for_timeout(700); foto("abierto"); pag.screenshot(path="/tmp/p_cofre_pantalla.png")
    poner("Picaro", 2, "cofre"); pag.wait_for_timeout(1100); pag.evaluate("window.__r = Math.random; Math.random = () => 0.001"); pag.click("[data-accion=evento][data-valor=si]"); suelta(); assert pag.locator("[data-escena=combate]").count(), "no hay Mimico"; serie("mimico", 18, 50); pag.wait_for_timeout(800); foto("mimico")
    # grupo, Abismo y modo texto
    poner("Paladin", 3, "descanso", comp=["Runista", "Alquimista", "Cantor", "Mago"]); pag.wait_for_timeout(1400); foto("grupo"); poner("Runista", 10, "nell"); pag.wait_for_timeout(2300); foto("abismo")
    pag.evaluate("(() => { const c = JSON.parse(localStorage.md_coleccion_v1); c.ajustes.graficos = 'texto'; localStorage.md_coleccion_v1 = JSON.stringify(c); })()"); pag.reload(); pag.click("[data-accion=continuar]"); assert pag.locator(".escena").count() == 0; pag.screenshot(path="/tmp/p_texto.png")
    print("errores:", errores or "ninguno"); nav.close(); assert not errores
