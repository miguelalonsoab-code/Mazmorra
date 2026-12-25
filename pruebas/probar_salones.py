"""0.17: piso 3 en pixel art: grito de guerra, robo, huida y Gorrash con refuerzos. Capturas en /tmp/o_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_salones.py"""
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
    def preparar(clase, comp=(), sprs="O,OC,R", piso=3, cambio=""):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print(clase, piso, pag.evaluate(ARMAR, [clase, list(comp), sprs, piso]))
        if cambio: pag.evaluate(CAMBIAR, cambio)
        pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(900); assert pag.locator(".escena .lienzo").count() == 1, "sin escena"
    def foto(n):
        try: pag.locator(".escena").screenshot(path=f"/tmp/o_{n}.png", timeout=1500)
        except Exception: pass  # la pelea termino y la escena ya no esta
    def serie(n, k=8, cada=110):
        for i in range(k): foto(f"{n}{i}"); pag.wait_for_timeout(cada)
    JEFE = """([clase, comp, piso]) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" }))); s.piso = piso; M.entrarPiso(s); s.oferta = null; s.nivel = 9;
      for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 6; for (const id of ["hab","a2","a3","def"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vidaMax = 900; s.vida = 900; s.energia = s.energiaMax; });
      let v = ""; for (let h = 0; h < 12 && !v.includes("RO"); h++) { s.horda = h; M.nuevaHorda(s); v = s.combate.enemigos.map((e) => e.spr).join(); } s.combate.enemigos.forEach((e) => { e.hp = e.max = 3000; });
      localStorage.setItem("md_partida_v1", JSON.stringify(s)); return v; }"""
    def jefe(clase, comp=(), piso=3):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print("jefe", clase, piso, pag.evaluate(JEFE, [clase, list(comp), piso])); pag.reload(); pag.click("[data-accion=continuar]")
    def turno(sel="atacar"):
        b = pag.locator(f"[data-accion={sel}]:not([disabled])")
        if not b.count(): return False
        b.first.click(); return True
    est = lambda: pag.evaluate("(() => { const c = JSON.parse(localStorage.md_partida_v1).combate; return c ? [c.enemigos.map((e) => [e.spr, e.hp > 0]), c.gritoTurnos || 0, c.turnoJefe || 0] : null; })()")
    preparar("Guerrero", cambio="s.vidaMax = s.vida = 900; s.oro = 500;"); pag.screenshot(path="/tmp/o_pantalla.png")
    for k in range(9):
        antes = est()
        if not turno("esquivar" if k % 2 else "atacar"): break
        pag.wait_for_timeout(420); serie(f"t{k}_", 22, 40); pag.wait_for_timeout(1000); print(k, est())
    jefe("Nigromante"); pag.wait_for_timeout(350); foto("entra0"); pag.wait_for_timeout(500); foto("entra1"); pag.wait_for_timeout(1400); foto("jefe"); pag.screenshot(path="/tmp/o_jefe_pantalla.png")
    for k in range(6):
        if not turno("atacar"): break
        pag.wait_for_timeout(500); serie(f"j{k}_", 12, 60); pag.wait_for_timeout(2300); print("jefe", k, est())
    foto("jefe_tropa")
    jefe("Cazadora", ["Runista", "Alquimista", "Paladin", "Cantor"]); pag.wait_for_timeout(2300); foto("jefe_grupo"); turno(); pag.wait_for_timeout(7000); foto("jefe_grupo2")
    jefe("Mago", [], 8); pag.wait_for_timeout(2300); foto("jefe_abismo")
    # muerte del jefe
    jefe("Berserker"); pag.evaluate(CAMBIAR, "s.combate.enemigos.forEach((e) => { e.hp = 1; });"); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(2300); turno(); pag.wait_for_timeout(350); serie("muere", 8, 60); pag.wait_for_timeout(3000)
    print("errores:", errores or "ninguno"); nav.close()
