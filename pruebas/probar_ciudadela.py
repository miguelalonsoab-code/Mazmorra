"""0.18: piso 4 en pixel art [caballero, ballestero, sumo sacerdote], el Guardian y el silencio del Chaman. Capturas en /tmp/c_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_ciudadela.py"""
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
        try: pag.locator(".escena").screenshot(path=f"/tmp/c_{n}.png", timeout=1500)
        except Exception: pass  # la pelea termino y la escena ya no esta
    def serie(n, k=8, cada=110):
        for i in range(k): foto(f"{n}{i}"); pag.wait_for_timeout(cada)
    GUARDIAN = """([clase, comp, piso]) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" }))); s.piso = piso; M.entrarPiso(s); s.oferta = null; s.nivel = 9;
      for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 6; for (const id of ["hab","a2","a3","def"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vidaMax = 900; s.vida = 900; s.energia = s.energiaMax; });
      if (clase === "Nigromante") s.almas = ["J", "W"];
      s.oferta = { guardian: true }; M.decidirGuardian(s, true); s.combate.enemigos.forEach((e) => { e.hp = e.max = 3000; });
      localStorage.setItem("md_partida_v1", JSON.stringify(s)); return s.combate.enemigos.map((e) => e.spr).join(); }"""
    def guardian(clase, comp=(), piso=4):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print("guardian", clase, piso, pag.evaluate(GUARDIAN, [clase, list(comp), piso])); pag.reload(); pag.click("[data-accion=continuar]")
    def turno(sel="atacar"):
        b = pag.locator(f"[data-accion={sel}]:not([disabled])")
        if not b.count(): return False
        b.first.click(); return True
    est = lambda: pag.evaluate("(() => { const c = JSON.parse(localStorage.md_partida_v1).combate; return c ? { en: c.enemigos.map((e) => e.spr + (e.hp > 0 ? '' : 'x')).join(), atu: c.pjAturdido || 0, sil: c.pjSilencio || 0 } : null; })()")
    VIDA = "s.vidaMax = s.vida = 900;"
    preparar("Paladin", cambio=VIDA); pag.screenshot(path="/tmp/c_pantalla.png")
    vio = {"escudo": 0, "cola": 0, "silencio": 0}
    for k in range(10):
        if not turno("esquivar" if k % 2 else "atacar"): break
        e = est(); toca = bool(e and e["atu"] and not vio["escudo"])
        pag.wait_for_timeout(420); serie("escudo" if toca else f"t{k}_" if k < 3 else "resto", 16 if toca else 9, 50); pag.wait_for_timeout(1300)
        if toca: vio["escudo"] = 1; foto("aturdido"); pag.screenshot(path="/tmp/c_aturdido_pantalla.png")
    # el sumo sacerdote levanta a un caballero
    for _ in range(12):
        preparar("Mago", cambio=VIDA + "s.combate.enemigos[0].hp = 0;"); pag.click("[data-accion=atacar]"); pag.wait_for_timeout(60)
        if est()["en"].startswith("K,"): serie("rev", 8, 110); break
    preparar("Cazadora", ["Runista", "Alquimista", "Paladin", "Cantor"]); foto("grupo"); turno(); pag.wait_for_timeout(6500)
    preparar("Picaro", [], "K,KA", 9); foto("abismo")
    # el Guardian
    guardian("Guerrero"); pag.wait_for_timeout(500); foto("entra"); pag.wait_for_timeout(1900); foto("guardian"); pag.screenshot(path="/tmp/c_guardian_pantalla.png")
    for k in range(12):
        if not turno("atacar"): break
        e = est(); toca = bool(e and e["atu"] and not vio["cola"])
        pag.wait_for_timeout(420); serie("cola" if toca else f"g{k}_" if k < 1 else "resto", 26 if toca else 14 if k < 1 else 1, 45); pag.wait_for_timeout(1700)
        if toca: vio["cola"] = 1; break
    guardian("Nigromante"); pag.wait_for_timeout(2300); pag.click("[data-accion=habilidad]"); pag.click(".hoja [data-valor='habilidad:0']"); pag.wait_for_timeout(2600); foto("alma_gorrash")
    pag.evaluate(CAMBIAR, "s.energia = s.energiaMax; s.combate.pjAturdido = 0; s.combate.espectros = [];"); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(2300); pag.click("[data-accion=habilidad]"); pag.click(".hoja [data-valor='habilidad:0']"); pag.wait_for_timeout(2600); foto("alma_guardian")
    guardian("Mago", ["Berserker", "Picaro"]); pag.wait_for_timeout(2300); foto("guardian_grupo")
    guardian("Paladin", [], 9); pag.wait_for_timeout(2300); foto("guardian_abismo")
    # el silencio del Chaman Orco
    preparar("Mago", [], "O,OC", 3, VIDA)
    for k in range(25):
        if not turno("atacar"): break
        if est()["sil"]:
            pag.wait_for_timeout(300); serie("sil", 26, 50); pag.wait_for_timeout(900); foto("silenciado"); pag.screenshot(path="/tmp/c_silencio_pantalla.png"); vio["silencio"] = 1
            antes = pag.evaluate("JSON.parse(localStorage.md_partida_v1).energia"); pag.evaluate("document.querySelector('[data-accion=definitiva]').click()"); pag.wait_for_timeout(300)
            assert pag.locator(".hoja-desc").count() == 1, "la definitiva no deberia usarse"; pag.screenshot(path="/tmp/c_silencio_hoja.png"); pag.locator(".hoja [data-accion=cerrar]").last.click()
            assert pag.evaluate("JSON.parse(localStorage.md_partida_v1).energia") == antes; break
        pag.wait_for_timeout(1500)
    print("vistos:", vio); print("errores:", errores or "ninguno"); nav.close()
