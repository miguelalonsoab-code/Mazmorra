"""0.19: Ashkar en pixel art: despierta, garra, inhala, aliento, esquiva, furia, muerte y Dragon del Abismo. Capturas en /tmp/a_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_ashkar.py"""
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
        try: pag.locator(".escena").screenshot(path=f"/tmp/a_{n}.png", timeout=1500)
        except Exception: pass  # la pelea termino y la escena ya no esta
    def serie(n, k=8, cada=110):
        for i in range(k): foto(f"{n}{i}"); pag.wait_for_timeout(cada)
    DRAGON = """([clase, comp, piso, hp, vida]) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" }))); s.abismo = piso > 5; s.piso = piso; M.entrarPiso(s); s.oferta = null; s.nivel = 9;
      for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 6; for (const id of ["hab","a2","a3","def"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vidaMax = s.vida = vida; s.energia = s.energiaMax; });
      if (clase === "Nigromante") s.almas = ["B4"]; s.horda = 0; M.nuevaHorda(s); s.combate.enemigos.forEach((e) => { e.max = 3000; e.hp = hp; });
      localStorage.setItem("md_partida_v1", JSON.stringify(s)); return s.combate.enemigos.map((e) => e.spr).join(); }"""
    def dragon(clase, comp=(), piso=5, hp=3000, vida=900):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print("dragon", clase, piso, pag.evaluate(DRAGON, [clase, list(comp), piso, hp, vida])); pag.reload(); pag.click("[data-accion=continuar]"); assert pag.locator(".escena .lienzo").count() == 1, "sin escena"
    def turno(sel="atacar"):
        b = pag.locator(f"[data-accion={sel}]:not([disabled])")
        if not b.count(): return False
        b.first.click(); return True
    est = lambda: pag.evaluate("(() => { const c = JSON.parse(localStorage.md_partida_v1).combate; return c ? { hp: c.enemigos[0].hp, inh: c.cargando, fur: c.furiaDragon, t: c.turnoJefe } : null; })()")
    vio = dict(garra=0, inhala=0, aliento=0, esquiva=0, furia=0, muerte=0)
    dragon("Guerrero"); pag.wait_for_timeout(250); foto("duerme"); pag.wait_for_timeout(800); foto("ruge0"); pag.wait_for_timeout(200); foto("ruge1"); pag.wait_for_timeout(900); foto("quieto"); pag.screenshot(path="/tmp/a_pantalla.png")
    for k in range(4):
        a = est(); turno("atacar"); d = est(); q = "aliento" if a["inh"] and not d["inh"] else "inhala" if d["inh"] else "garra"; vio[q] = 1
        pag.wait_for_timeout(350); serie(f"{q}{k}_", 22, 45); pag.wait_for_timeout(1200)
        if d["inh"]: foto("inhalando"); pag.screenshot(path="/tmp/a_inhala_pantalla.png")
    # esquivar el aliento
    for _ in range(14):
        dragon("Picaro"); pag.evaluate(CAMBIAR, "s.combate.cargando = 1; s.combate.turnoJefe = 3;"); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(1900); a = est(); turno("esquivar"); d = est()
        if d["hp"] < a["hp"] and not d["inh"]: vio["esquiva"] = 1; serie("esq", 26, 30); pag.wait_for_timeout(900); break
        pag.wait_for_timeout(1500)
    # furia a mitad de vida
    dragon("Mago", hp=1510); pag.wait_for_timeout(1900); turno("atacar"); vio["furia"] = est()["fur"]; pag.wait_for_timeout(300); serie("furia", 24, 50); pag.wait_for_timeout(1500); foto("furioso")
    # caida final y pantalla de victoria
    dragon("Paladin", hp=5); pag.wait_for_timeout(1900); turno("atacar"); serie("cae", 30, 30); pag.wait_for_timeout(3500); vio["muerte"] = int(pag.locator(".escena").count() == 0); pag.screenshot(path="/tmp/a_final.png")
    # grupo de 5, Nigromante con espectro y Dragon del Abismo
    dragon("Cazadora", ["Runista", "Alquimista", "Paladin", "Cantor"]); pag.evaluate(CAMBIAR, "s.combate.cargando = 1; s.combate.turnoJefe = 3;"); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(1900); foto("grupo"); turno(); pag.wait_for_timeout(2500); serie("grupo_al", 40, 90); pag.wait_for_timeout(2500)
    dragon("Nigromante"); pag.wait_for_timeout(1900); pag.click("[data-accion=habilidad]"); pag.click(".hoja [data-valor='habilidad:0']"); pag.wait_for_timeout(3200); foto("espectro")
    dragon("Berserker", [], 10); pag.wait_for_timeout(1900); foto("abismo"); pag.evaluate(CAMBIAR, "s.combate.cargando = 1; s.combate.turnoJefe = 3; s.combate.furiaDragon = 1;"); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(1900); foto("abismo_inh"); turno(); serie("abismo_al", 26, 40); pag.wait_for_timeout(1500)
    dragon("Runista", [], 10, 5); pag.wait_for_timeout(1900); turno(); pag.wait_for_timeout(6500)
    print("vistos:", vio); print("errores:", errores or "ninguno"); nav.close(); assert all(vio.values()) and not errores
