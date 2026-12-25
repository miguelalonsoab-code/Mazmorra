"""Pantallas de la Cazadora, la Runista y el Cantor [0.13] a nivel 9 y una partida corta de cada una desde cero.
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_clases013.py [url]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
ARMAR = """([clase, comp]) => {
  const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" })));
  M.entrarPiso(s); s.oferta = null; s.nivel = 9;
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 8; for (const id of ["hab","a2","hab","a3","hab","def","a2","a3"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s);
    while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vida = s.vidaMax; s.energia = s.energiaMax; });
  M.nuevaHorda(s); s.combate.enemigos.forEach((e) => { e.hp = e.max = 900; e.tipo = "B"; e.afijo = null; e.atk = 12; });
  localStorage.setItem("md_partida_v1", JSON.stringify(s)); }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); pag = nav.new_page(viewport={"width": 390, "height": 844}); errores = []
    pag.on("pageerror", lambda e: errores.append(str(e))); pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    def preparar(clase, comp=()):
        pag.goto(URL); pag.evaluate("localStorage.clear()")
        pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
        pag.evaluate(ARMAR, [clase, list(comp)]); pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(250)
    def foto(n): pag.screenshot(path=f"/tmp/c13_{n}.png", full_page=True)
    def usar(v): pag.click(f".hoja [data-valor='{v}']"); pag.wait_for_timeout(350)
    def cuando_pueda(accion):
        """Ataca hasta tener energia y recarga, y usa la habilidad"""
        for _ in range(12):
            if pag.locator(f"[data-accion={accion}]:not([aria-disabled])").count(): break
            if pag.locator("[data-accion=atacar]").count(): pag.click("[data-accion=atacar]")
            pag.wait_for_timeout(150)
        if not pag.locator(f"[data-accion={accion}]").count(): pag.screenshot(path="/tmp/c13_fallo.png"); print("SIN BOTON", accion, texto()[:700], errores); raise SystemExit(1)
        pag.click(f"[data-accion={accion}]"); pag.wait_for_timeout(300)
    texto = lambda: pag.inner_text("#app")
    # Cazadora
    preparar("Cazadora"); assert "Cepo" in texto(), "falta el Cepo del Don"
    cuando_pueda("habilidad"); foto("caz_trampas"); usar("habilidad:MINA")
    cuando_pueda("hab3"); pag.wait_for_timeout(300); assert "marcado" in texto(); foto("caz_marca")
    cuando_pueda("hab2"); pag.wait_for_timeout(300)
    cuando_pueda("definitiva"); pag.wait_for_timeout(300); foto("caz_campo")
    # Runista
    preparar("Runista"); cuando_pueda("habilidad"); foto("run_grabar"); usar("habilidad:F")
    cuando_pueda("habilidad"); usar("habilidad:H"); foto("run_dos"); assert "Vapor" in texto()
    cuando_pueda("habilidad"); usar("habilidad:T")
    cuando_pueda("hab3"); foto("run_circulo"); usar("hab3:F"); assert "Círculo de Fuego" in texto()
    cuando_pueda("hab2"); pag.wait_for_timeout(300); foto("run_conjuro")
    # Cantor en grupo
    preparar("Cantor", ["Cazadora", "Runista", "Guerrero"]); cuando_pueda("habilidad"); foto("can_canciones"); usar("habilidad:REQUIEM")
    pag.wait_for_timeout(400); foto("can_grupo"); assert "Réquiem" in texto()
    cuando_pueda("definitiva"); pag.wait_for_timeout(400); foto("can_final")
    # Descripciones con la hoja [sin un toque]
    print("escena tras el grupo:", pag.evaluate("JSON.parse(localStorage.md_partida_v1).escena")); preparar("Cantor")
    pag.evaluate("(() => { const c = JSON.parse(localStorage.md_coleccion_v1); c.ajustes.toque = false; localStorage.md_coleccion_v1 = JSON.stringify(c); })()")
    pag.reload(); pag.click("[data-accion=continuar]"); pag.click("[data-accion=hab2]", force=True); pag.wait_for_timeout(200); foto("can_desc")
    # Elegir clase
    pag.goto(URL); pag.click("[data-accion=nueva]"); foto("clases"); pag.click("[data-accion=clase][data-valor=Runista]"); foto("run_kit")
    print("errores:", errores or "ninguno"); nav.close()
