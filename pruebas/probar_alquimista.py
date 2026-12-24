"""Prueba la pantalla del Alquimista [web 0.10, grupo de la 0.12] en Chromium con tamano de celular.
Prepara una partida de nivel 5 con Aldric de companero y usa Frasco, Brebaje, Pocion de Campo y Catalizador.
Uso: python pruebas/probar_alquimista.py [url]  (con un servidor local corriendo)"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
errores = []
PREPARAR = """() => {
  const M = window.MD_MOTOR;
  const s = M.nuevaPartida("Alquimista", 1, false, false, "Guerrero");
  M.entrarPiso(s); s.oferta = null;
  s.nivel = 5; s.puntosPendientes = 4;
  for (const id of ["a2", "a3", "a2", "def"]) M.elegirPunto(s, id);
  M.recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax;
  M.nuevaHorda(s);
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 400; e.tipo = "B"; });
  localStorage.setItem("md_partida_v1", JSON.stringify(s));
}"""


def estado(pag, expr):
    return pag.evaluate(f"(() => {{ const s = JSON.parse(localStorage.getItem('md_partida_v1')); return {expr}; }})()")


with sync_playwright() as p:
    nav = p.chromium.launch()
    ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pag = ctx.new_page()
    pag.on("console", lambda m: m.type == "error" and errores.append(m.text))
    pag.on("pageerror", lambda e: errores.append(str(e)))
    pag.goto(URL)
    pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
    pag.reload()
    pag.wait_for_timeout(600)
    pag.click("text=Nueva partida")
    pag.screenshot(path="/tmp/alq_1_clases.png", full_page=True)
    pag.click("[data-valor=Alquimista]")
    pag.screenshot(path="/tmp/alq_2_kit.png", full_page=True)
    pag.evaluate(PREPARAR)
    pag.reload()
    pag.wait_for_timeout(600)
    pag.click("[data-accion=continuar]")
    pag.wait_for_timeout(300)
    pag.screenshot(path="/tmp/alq_3_combate.png", full_page=True)
    pag.click("[data-accion=habilidad]")
    pag.wait_for_timeout(500)
    pag.screenshot(path="/tmp/alq_4_frasco.png")
    pag.click("[data-valor='habilidad:VEN']")
    pag.wait_for_timeout(1300)
    assert estado(pag, "s.combate.venAcum") >= 1, "el Frasco de Acido no envenena"
    pag.click("[data-accion=hab2]")
    pag.click("[data-accion=breb_dest][data-valor='1']")
    pag.wait_for_timeout(500)
    pag.screenshot(path="/tmp/alq_5_brebaje.png")
    turno = estado(pag, "s.combate.turno")
    pag.click("[data-valor='hab2:FURIA:1']")
    pag.wait_for_timeout(400)
    assert estado(pag, "s.grupo[1]._c.breb && s.grupo[1]._c.breb.tipo") == "FURIA", "Aldric no recibe el brebaje"
    assert estado(pag, "s.combate.turno") == turno, "el Brebaje gasto el turno"
    pag.click("[data-accion=habilidad]")
    pag.click("[data-valor='habilidad:FUE']")
    pag.wait_for_timeout(1300)
    pag.screenshot(path="/tmp/alq_6_estados.png", full_page=True)
    pag.click("[data-accion=objetos]")
    pag.wait_for_timeout(500)
    pag.screenshot(path="/tmp/alq_7_objetos.png")
    pag.click("[data-valor=campo]")
    pag.wait_for_timeout(1300)
    assert estado(pag, "s.combate.pocCampo") == 0, "no se gasto la Pocion de Campo"
    acum = estado(pag, "(s.combate.veneno > 0 ? s.combate.venAcum : 0) + (s.combate.quemado > 0 ? s.combate.queAcum : 0) + s.combate.hielo")
    if acum and estado(pag, "s.combate.a3Cd") == 0:
        pag.click("[data-accion=hab3]")
        pag.wait_for_timeout(250)
        pag.screenshot(path="/tmp/alq_8_catalizador.png", full_page=True)
        pag.wait_for_timeout(1300)
    pag.screenshot(path="/tmp/alq_9_final.png", full_page=True)
    nav.close()
print("errores:", errores or "ninguno")
