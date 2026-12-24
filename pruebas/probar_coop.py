"""Grupo sin conexion [0.12]: tu heroe y 4 companeros IA con su kit completo, en Chromium con tamano de celular.
Juega hasta el piso 4 tocando la pantalla como una persona: pelea, cofres, eventos, Tobias y Listo.
Revisa que no quede trabado en ninguna pantalla y que no haya errores.
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_coop.py [url]"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"

with sync_playwright() as p:
    nav = p.chromium.launch()
    pag = nav.new_page(viewport={"width": 390, "height": 844})
    errores = []
    pag.on("pageerror", lambda e: errores.append(str(e)))
    pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    pag.goto(URL); pag.evaluate("localStorage.clear()")
    pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))"); pag.reload(); pag.wait_for_timeout(300)

    def clic(sel):
        try:
            pag.locator(sel).first.click(timeout=2000)
            return True
        except Exception:
            return False

    clic("[data-accion=nueva]"); clic("[data-accion=clase][data-valor=Berserker]"); clic("[data-accion=dificultad][data-valor='1']")
    clic("[data-accion=modo][data-valor=coop]")
    for c in ["Paladin", "Alquimista", "Nigromante", "Mago"]:
        clic(f"[data-accion=compa][data-valor={c}]")
    pag.screenshot(path="/tmp/coop_1_compas.png", full_page=True)
    clic("[data-accion=empezar_grupo]")
    fotos, quieto, ultimo, pociones_aliado = set(), 0, None, 0
    for paso in range(1500):
        d = pag.evaluate("MD_APP_DEBUG()")
        e = d["miEscena"]
        clave = (e, d["piso"], d["turno"])
        quieto = quieto + 1 if clave == ultimo else 0
        ultimo = clave
        if quieto > 60:
            raise SystemExit(f"trabado en {d}")
        if e not in fotos:
            fotos.add(e); pag.screenshot(path=f"/tmp/coop_{e}.png", full_page=True)
        if pag.locator(".velo .hoja").count():
            if not (clic(".hoja [data-accion=talento]") or clic(".hoja [data-accion=punto]:not([disabled])") or clic(".hoja [data-accion=cerrar_pagina]")):
                clic(".hoja [data-accion=cerrar]")
            continue
        if e == "combate":
            # si un aliado cayo, darle una pocion
            if pag.locator(".ficha.caido").count() and clic("[data-accion=objetos]"):
                if clic(".hoja [data-valor^='pocion:']:not([disabled])"):
                    pociones_aliado += 1
                else:
                    clic(".hoja [data-accion=cerrar]")
            elif not (clic("[data-accion=definitiva]:not([aria-disabled])") or clic("[data-accion=atacar]")):
                pag.wait_for_timeout(100)
        elif e == "intro_piso": clic("[data-accion=salir_intro]")
        elif e == "contrato": clic("[data-accion=contrato][data-valor=si]")
        elif e == "guardian": clic("[data-accion=guardian][data-valor=no]")
        elif e == "entre_hordas": clic("[data-accion=pelear]")
        elif e == "evento": clic("[data-accion=evento][data-valor=si]") or clic("[data-accion=cerrar_evento]")
        elif e == "cofre": clic("[data-accion=cofre]")
        elif e == "tienda": clic("[data-accion=comprar][data-valor=pocion]:not([disabled])"); clic("[data-accion=avanzar]")
        elif e in ("derrota", "victoria_final"): break
        pag.wait_for_timeout(25)
        if d["piso"] and d["piso"] >= 4:
            break
    final = pag.evaluate("MD_APP_DEBUG()")
    pag.screenshot(path="/tmp/coop_final.png", full_page=True)
    s = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1') || 'null')")
    if s:
        grupo = [s] + [h for h in s["grupo"] if h]
        print("piso", s["piso"], "| nivel", s["nivel"], "|", ", ".join(f"{h.get('nom') or 'Tu'} {h['clase']} {h['vida']}/{h['vidaMax']} oro {h['oro']}" for h in grupo))
    print("escena final:", final["miEscena"], "| pociones a aliados:", pociones_aliado, "| pantallas vistas:", sorted(x for x in fotos if x))
    print("errores de consola:", errores or "ninguno")
    nav.close()
