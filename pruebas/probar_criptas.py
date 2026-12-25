"""0.16: piso 2 en pixel art: arquero que apunta, nigromante que revive, veneno y todos los golpes. Capturas en /tmp/k_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_criptas.py"""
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
    def preparar(clase, comp=(), sprs="S,SA,N", piso=2, cambio=""):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        print(clase, piso, pag.evaluate(ARMAR, [clase, list(comp), sprs, piso]))
        if cambio: pag.evaluate(CAMBIAR, cambio)
        pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(900); assert pag.locator(".escena .lienzo").count() == 1, "sin escena"
    foto = lambda n: pag.locator(".escena").screenshot(path=f"/tmp/k_{n}.png")
    # azar fijo: Math.random bajo = todo ocurre
    preparar("Nigromante"); pag.screenshot(path="/tmp/k_pantalla.png")
    pag.click("[data-accion=habilidad]"); pag.click(".hoja [data-valor='habilidad:0']"); pag.wait_for_timeout(1300); foto("espectro"); pag.wait_for_timeout(2300)
    # el arquero apunta y despues suelta el tiro cargado
    preparar("Guerrero", cambio="const a = s.combate.enemigos.find((e) => e.spr === 'SA'); a.estados.apunta = 1;"); foto("apunta")
    pag.click("[data-accion=esquivar]"); pag.wait_for_timeout(500)
    for k in range(4): foto(f"tiro{k}"); pag.wait_for_timeout(90)
    pag.wait_for_timeout(1800)
    # el nigromante levanta a un caido
    visto = False
    for _ in range(12):
        preparar("Paladin", cambio="s.combate.enemigos[0].hp = 0;"); pag.click("[data-accion=atacar]"); pag.wait_for_timeout(60)
        if pag.evaluate("JSON.parse(localStorage.md_partida_v1).combate.enemigos[0].hp") > 0:
            for k in range(8): foto(f"rev{k}"); pag.wait_for_timeout(130)
            visto = True; break
    print("revivio:", visto)
    preparar("Cazadora", ["Runista", "Alquimista", "Paladin", "Cantor"], "S,SA,N"); foto("grupo"); pag.click("[data-accion=atacar]"); pag.wait_for_timeout(6500)
    preparar("Mago", [], "S,SA", 7); foto("abismo")
    for _ in range(30):
        b = pag.locator("[data-accion=atacar]:not([disabled])")
        if not b.count(): break
        b.click(); pag.wait_for_timeout(150)
    pag.wait_for_timeout(3500); print("errores:", errores or "ninguno"); nav.close()
