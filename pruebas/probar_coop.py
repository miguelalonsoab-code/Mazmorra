"""Partida cooperativa en el navegador (390x844): Mago + Seraphine hasta el piso 4 o 600 acciones.
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_coop.py [url]"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"


def visible(pag, sel):
    return pag.locator(sel).count() > 0



def clic(pag, sel):
    try:
        pag.locator(sel).first.click(timeout=2500)
    except Exception:
        pag.wait_for_timeout(300)


with sync_playwright() as p:
    nav = p.chromium.launch()
    pag = nav.new_page(viewport={"width": 390, "height": 844})
    errores = []
    pag.on("pageerror", lambda e: errores.append(str(e)))
    pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    pag.goto(URL)
    pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
    pag.reload()
    pag.wait_for_timeout(500)
    pag.click("[data-accion=nueva]")
    pag.click("[data-accion=clase][data-valor=Mago]")
    pag.click("[data-accion=dificultad][data-valor='1']")
    pag.screenshot(path="/tmp/coop_1_modo.png", full_page=True)
    pag.click("[data-accion=modo][data-valor=coop]")
    pag.screenshot(path="/tmp/coop_2_compa.png", full_page=True)
    pag.click("[data-accion=compa][data-valor=Paladin]")
    acciones, pociones_compa, fotos = 0, 0, set()
    while acciones < 600:
        acciones += 1
        piso = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')||'{}').piso") or 0
        if piso >= 4:
            break
        if visible(pag, ".velo") and not visible(pag, "[data-accion=talento], [data-accion=punto], [data-accion=cerrar_pagina]"):
            print("hoja inesperada:", pag.locator(".velo").first.inner_text()[:300].replace("\n", " | "))
            pag.screenshot(path="/tmp/coop_x_velo.png"); break
        if visible(pag, "[data-accion=talento]"):
            clic(pag, "[data-accion=talento]"); continue
        if visible(pag, "[data-accion=punto]:not([disabled])"):
            pag.locator("[data-accion=punto]:not([disabled])").first.click(); continue
        if visible(pag, "[data-accion=cerrar_pagina]"):
            clic(pag, "[data-accion=cerrar_pagina]"); continue
        if visible(pag, "[data-accion=salir_intro]"):
            clic(pag, "[data-accion=salir_intro]"); continue
        if visible(pag, "[data-accion=contrato]"):
            clic(pag, "[data-accion=contrato][data-valor=no]"); continue
        if visible(pag, "[data-accion=guardian]"):
            clic(pag, "[data-accion=guardian][data-valor=no]"); continue
        if visible(pag, "[data-accion=evento][data-valor=no]"):
            clic(pag, "[data-accion=evento][data-valor=no]"); continue
        if visible(pag, "[data-accion=cerrar_evento]"):
            clic(pag, "[data-accion=cerrar_evento]"); continue
        if visible(pag, "[data-accion=cofre]"):
            if visible(pag, ".comparar") and "Para " in pag.locator(".comparar").first.inner_text() and "cofre_compa" not in fotos:
                fotos.add("cofre_compa"); pag.screenshot(path="/tmp/coop_8_cofre_compa.png", full_page=True)
            clic(pag, "[data-accion=cofre]"); continue
        if visible(pag, "[data-accion=avanzar]") and "taller" not in fotos:
            fotos.add("taller")
            clic(pag, "[data-accion=taller]")
            clic(pag, "[data-accion=seccion][data-valor=compa]")
            pag.screenshot(path="/tmp/coop_6_taller_compa.png", full_page=True)
            if visible(pag, "[data-accion=dar_compa]:not([disabled])"):
                clic(pag, "[data-accion=dar_compa]:not([disabled])")
                pag.screenshot(path="/tmp/coop_7_dado.png", full_page=True)
            clic(pag, "[data-accion=tienda]")
            continue
        if visible(pag, ".comparar") and "Para " in pag.locator(".comparar").first.inner_text() and "cofre_compa" not in fotos:
            fotos.add("cofre_compa"); pag.screenshot(path="/tmp/coop_8_cofre_compa.png", full_page=True)
        if visible(pag, "[data-accion=avanzar]"):
            if visible(pag, "[data-accion=comprar][data-valor=descanso]:not([disabled])"):
                clic(pag, "[data-accion=comprar][data-valor=descanso]")
            clic(pag, "[data-accion=avanzar]"); continue
        if visible(pag, "[data-accion=pelear]"):
            pag.wait_for_timeout(1500)
            if visible(pag, ".velo"):
                continue
            if "pasillo" not in fotos:
                fotos.add("pasillo"); pag.screenshot(path="/tmp/coop_5_pasillo.png", full_page=True)
            clic(pag, "[data-accion=pelear]"); continue
        if visible(pag, "[data-accion=nueva]") and visible(pag, ".resumen"):
            print("derrota en el piso", piso); break
        if visible(pag, ".compa-panel"):
            if "combate" not in fotos and pag.locator(".enemigo").count() >= 2:
                fotos.add("combate"); pag.screenshot(path="/tmp/coop_3_combate.png")
            caido = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')).compa.caido")
            if caido and visible(pag, "[data-accion=objetos]:not([disabled])"):
                clic(pag, "[data-accion=objetos]")
                if "objetos" not in fotos:
                    fotos.add("objetos"); pag.screenshot(path="/tmp/coop_4_objetos.png")
                if visible(pag, "[data-valor=pocion_compa]:not([disabled])"):
                    clic(pag, "[data-valor=pocion_compa]"); pociones_compa += 1
                else:
                    clic(pag, ".hoja [data-accion=cerrar]")
                pag.wait_for_timeout(200); continue
            if visible(pag, "[data-accion=definitiva]:not([disabled]):not([aria-disabled])"):
                clic(pag, "[data-accion=definitiva]")
            elif visible(pag, "[data-accion=habilidad]:not([disabled]):not([aria-disabled])"):
                clic(pag, "[data-accion=habilidad]")
            elif visible(pag, "[data-accion=atacar]:not([disabled])"):
                clic(pag, "[data-accion=atacar]")
            pag.wait_for_timeout(80); continue
        pag.wait_for_timeout(300)
    s = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')||'null')")
    if s:
        k = s["compa"]
        print(f"piso {s['piso']} | nivel {s['nivel']} | {k['nom']} vida {k['vida']}/{k['vidaMax']} atk {k['atk']} | pociones al companero: {pociones_compa}")
    print("errores de consola:", errores or "ninguno")
    nav.close()
