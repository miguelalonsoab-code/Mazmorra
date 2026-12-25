"""0.14: escena en pixel art. Pelea del piso 1 con varias clases, puesto de Tobias, ajuste de graficos y toques rapidos.
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_escena.py [url]"""
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
ARMAR = """([clase, comp, sprs, nivel, duros]) => {
  const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, comp.map((k) => ({ clase: k, control: "ia" })));
  M.entrarPiso(s); s.oferta = null; s.nivel = nivel;
  for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { s.puntosPendientes = 8; for (const id of ["hab","a2","a3","def","hab"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s);
    while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1); s.vida = s.vidaMax; s.energia = s.energiaMax; });
  if (clase === "Nigromante") s.almas = ["B1", "L1"];
  for (let k = 0; k < 400; k++) { s.horda = 0; M.nuevaHorda(s); if (s.combate.enemigos.map((e) => e.spr).join() === sprs) break; }
  if (duros) s.combate.enemigos.forEach((e) => { e.hp = e.max = 260; });
  localStorage.setItem("md_partida_v1", JSON.stringify(s)); return s.combate.enemigos.map((e) => e.spr).join(); }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); pag = nav.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2); errores = []
    pag.on("pageerror", lambda e: errores.append(str(e))); pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    def preparar(clase, comp=(), sprs="GC,L,G", nivel=9, graf="clasico", duros=True):
        pag.goto(URL); pag.evaluate("localStorage.clear()")
        pag.evaluate("(g) => localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true,graficos:g}}))", graf)
        print(clase, pag.evaluate(ARMAR, [clase, list(comp), sprs, nivel, duros])); pag.reload(); pag.click("[data-accion=continuar]")
    def foto(n): pag.screenshot(path=f"/tmp/e_{n}.png")
    escena = lambda: pag.locator(".escena .lienzo").count()
    preparar("Nigromante"); pag.wait_for_timeout(1100); assert escena() == 1, "falta la escena"; foto("inicio")
    pag.click("[data-accion=habilidad]"); pag.click(".hoja [data-valor='habilidad:0']"); pag.wait_for_timeout(420); foto("levantar"); pag.wait_for_timeout(2600); foto("espectro")
    pag.click("[data-accion=hab2]"); pag.wait_for_timeout(520); foto("drenar"); pag.wait_for_timeout(900); foto("horda"); pag.wait_for_timeout(1800)
    if pag.locator("[data-accion=hab3]:not([aria-disabled])").count(): pag.click("[data-accion=hab3]"); pag.wait_for_timeout(650); foto("estallido"); pag.wait_for_timeout(2500)
    # tocar al enemigo en la escena cambia el objetivo
    if pag.locator("[data-accion=atacar]").count():
        c = pag.locator(".lienzo").bounding_box(); pag.mouse.click(c["x"] + c["width"] - 50, c["y"] + 170); pag.wait_for_timeout(150); foto("objetivo")
    # toques rapidos sin esperar la animacion
    for _ in range(40):
        b = pag.locator("[data-accion=atacar]:not([disabled])")
        if not b.count(): break
        b.click(); pag.wait_for_timeout(120)
    pag.wait_for_timeout(3600); foto("final"); print("tras tocar rapido:", pag.evaluate("JSON.parse(localStorage.md_partida_v1).escena"))
    preparar("Berserker", ["Mago", "Runista", "Cazadora", "Cantor"], "G,GC,G", 5); pag.wait_for_timeout(900); foto("grupo")
    pag.click("[data-accion=atacar]"); pag.wait_for_timeout(1500); foto("grupo2"); pag.wait_for_timeout(4500)
    preparar("Guerrero", [], "G,L", 3, "oscuro"); pag.wait_for_timeout(900); pag.click("[data-accion=atacar]"); pag.wait_for_timeout(330); foto("oscuro"); pag.wait_for_timeout(1500)
    preparar("Mago", [], "G,L", 3, "texto"); pag.wait_for_timeout(300); assert escena() == 0 and pag.locator(".enemigo .sprite").count() == 2; foto("texto")
    # tienda
    preparar("Nigromante", [], "G", 4)
    pag.evaluate("() => { const s = JSON.parse(localStorage.md_partida_v1); s.escena = 'tienda'; s.combate = null; s.oro = 200; localStorage.md_partida_v1 = JSON.stringify(s); }")
    pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(400); assert escena() == 1; foto("tienda")
    print("errores:", errores or "ninguno"); nav.close()
