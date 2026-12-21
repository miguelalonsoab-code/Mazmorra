"""Prueba el Nigromante y las descripciones de habilidades [web 0.11] en Chromium con tamano de celular.
Uso: python pruebas/probar_nigromante.py [url]  (con un servidor local corriendo)"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
errores = []
PREPARAR = """() => {
  const M = window.MD_MOTOR;
  const s = M.nuevaPartida("Nigromante", 1);
  M.entrarPiso(s); s.oferta = null;
  s.nivel = 5; s.puntosPendientes = 4;
  for (const id of ["a2", "a3", "a2", "def"]) M.elegirPunto(s, id);
  M.recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax;
  s.almas = ["C1", "B1", "A2"];
  M.nuevaHorda(s);
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 400; e.tipo = "B"; });
  while (s.combate.enemigos.length < 3) s.combate.enemigos.push(JSON.parse(JSON.stringify(s.combate.enemigos[0])));
  localStorage.setItem("md_partida_v1", JSON.stringify(s));
  localStorage.setItem("md_coleccion_v1", JSON.stringify({ ajustes: { vibrar: false } }));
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
    pag.wait_for_timeout(500)
    pag.evaluate(PREPARAR)
    pag.reload()
    pag.wait_for_timeout(500)
    pag.click("[data-accion=continuar]")
    pag.wait_for_timeout(300)
    pag.screenshot(path="/tmp/nig_1_combate.png", full_page=True)
    # tocar una habilidad: primero su descripcion
    pag.click("[data-accion=habilidad]")
    pag.wait_for_timeout(500)
    assert pag.locator(".hoja-desc").count() == 1, "no se abrio la descripcion"
    pag.screenshot(path="/tmp/nig_2_desc.png")
    pag.click("[data-accion=usar_hab]")
    pag.wait_for_timeout(500)
    pag.screenshot(path="/tmp/nig_3_almas.png")
    pag.click("[data-valor='habilidad:0']")
    pag.wait_for_timeout(1300)
    assert estado(pag, "s.combate.espectros.length") >= 1, "no aparecio el espectro"
    assert estado(pag, "s.almas.length") == 2, "no se gasto el alma"
    pag.screenshot(path="/tmp/nig_4_espectro.png", full_page=True)
    # una habilidad que no se puede usar muestra por que
    pag.click("[data-accion=definitiva]")
    pag.wait_for_timeout(500)
    assert pag.locator(".hoja-desc").count() == 1, "la definitiva no muestra descripcion"
    pag.screenshot(path="/tmp/nig_5_desc_def.png")
    # usar con un toque
    pag.click("[data-accion=toque]")
    pag.wait_for_timeout(300)
    pag.click("[data-accion=cerrar].boton")
    pag.wait_for_timeout(300)
    turno = estado(pag, "s.combate.turno")
    pag.click("[data-accion=hab2]")
    pag.wait_for_timeout(1300)
    assert estado(pag, "s.combate && s.combate.turno") == turno + 1, "con un toque la habilidad no se uso"
    # mantener presionado muestra la descripcion sin usarla
    caja = pag.locator("[data-accion=hab3]").bounding_box()
    pag.mouse.move(caja["x"] + 20, caja["y"] + 20)
    pag.mouse.down()
    pag.wait_for_timeout(700)
    pag.mouse.up()
    pag.wait_for_timeout(300)
    assert pag.locator(".hoja-desc").count() == 1, "mantener presionado no abrio la descripcion"
    pag.screenshot(path="/tmp/nig_6_presionar.png")
    nav.close()
print("errores:", errores or "ninguno")
