"""Cooperativo online con dos pestanas [transporte local ?red=local]: crear sala, unirse, jugar por turnos
y que la IA tome el lugar del invitado si se desconecta.
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_online.py [url]"""
import sys
from playwright.sync_api import sync_playwright

URL = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/") + "?red=local"


def hay(pag, sel):
    return pag.locator(sel).count() > 0


def clic(pag, sel):
    try:
        pag.locator(sel).first.click(timeout=2500)
        return True
    except Exception:
        pag.wait_for_timeout(250)
        return False


def debug(pag):
    return pag.evaluate("window.MD_APP_DEBUG && window.MD_APP_DEBUG()")


with sync_playwright() as p:
    nav = p.chromium.launch()
    ctx = nav.new_context(viewport={"width": 390, "height": 844})
    errores = []
    A, B = ctx.new_page(), ctx.new_page()
    for nombre, pag in (("anfitrion", A), ("invitado", B)):
        pag.on("pageerror", lambda e, n=nombre: errores.append(f"{n}: {e}"))
        pag.on("console", lambda m, n=nombre: errores.append(f"{n}: {m.text}") if m.type == "error" else None)
    A.goto(URL); A.evaluate("localStorage.clear()"); A.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))"); A.reload(); A.wait_for_timeout(400)
    B.goto(URL); B.wait_for_timeout(400)

    # --- el anfitrion crea la sala
    clic(A, "[data-accion=online]")
    A.fill("[data-campo=nombre]", "Miguel")
    A.screenshot(path="/tmp/on_1_online.png", full_page=True)
    clic(A, "[data-accion=crear_sala]")
    clic(A, "[data-accion=clase][data-valor=Paladin]")
    clic(A, "[data-accion=dificultad][data-valor='1']")
    A.wait_for_selector(".codigo-sala", timeout=5000)
    codigo = A.locator(".codigo-sala").inner_text().strip()
    print("sala creada:", codigo)

    # --- el invitado entra con el codigo
    clic(B, "[data-accion=online]")
    B.fill("[data-campo=nombre]", "Dagi")
    clic(B, "[data-accion=ir_unirse]")
    B.fill("[data-campo=codigo]", codigo.lower())
    clic(B, "[data-accion=clase_inv][data-valor=Mago]")
    B.screenshot(path="/tmp/on_2_unirse.png", full_page=True)
    clic(B, "[data-accion=unirse]")
    B.wait_for_timeout(600)
    A.wait_for_selector("[data-accion=empezar_online]:not([disabled])", timeout=5000)
    A.screenshot(path="/tmp/on_3_sala.png", full_page=True)
    clic(A, "[data-accion=empezar_online]")
    B.wait_for_timeout(600)
    print("invitado ve:", debug(B))
    B.screenshot(path="/tmp/on_4_invitado_fuera.png", full_page=True)

    # --- jugar por turnos hasta terminar el piso 1
    turnos_inv, acciones, fotos = 0, 0, set()
    while acciones < 400:
        acciones += 1
        d = debug(A)
        if d["escena"] == "tienda" or (d["escena"] and d["escena"] != "combate" and acciones > 300):
            break
        if hay(A, ".velo"):
            if hay(A, "[data-accion=talento]"): clic(A, "[data-accion=talento]")
            elif hay(A, "[data-accion=punto]:not([disabled])"): clic(A, "[data-accion=punto]:not([disabled])")
            elif hay(A, "[data-accion=cerrar_pagina]"): clic(A, "[data-accion=cerrar_pagina]")
            else: clic(A, ".hoja [data-accion=cerrar]")
            continue
        if d["escena"] == "combate":
            if d["espera"]:
                B.wait_for_timeout(250)
                if "espera" not in fotos:
                    fotos.add("espera"); A.screenshot(path="/tmp/on_5_anfitrion_espera.png"); B.screenshot(path="/tmp/on_6_invitado_turno.png")
                for sel in ("[data-accion=compa_def]:not([disabled])", "[data-accion=compa_hab]:not([disabled])", "[data-accion=compa_atacar]"):
                    if hay(B, sel):
                        clic(B, sel); turnos_inv += 1; break
                A.wait_for_timeout(300)
            else:
                for sel in ("[data-accion=definitiva]:not([disabled]):not([aria-disabled])", "[data-accion=habilidad]:not([disabled]):not([aria-disabled])", "[data-accion=atacar]:not([disabled])"):
                    if hay(A, sel):
                        clic(A, sel); break
                A.wait_for_timeout(200)
            continue
        A.wait_for_timeout(1500)
        for sel in ("[data-accion=salir_intro]", "[data-accion=contrato][data-valor=no]", "[data-accion=guardian][data-valor=no]",
                    "[data-accion=evento][data-valor=no]", "[data-accion=cerrar_evento]", "[data-accion=pelear]", "[data-accion=cofre]"):
            if hay(A, sel):
                clic(A, sel); break
    print(f"turnos del invitado: {turnos_inv} | anfitrion: {debug(A)} | invitado: {debug(B)}")
    B.screenshot(path="/tmp/on_7_invitado_tienda.png", full_page=True)

    # --- el invitado se desconecta a mitad de una pelea: la IA juega por el
    clic(A, "[data-accion=avanzar]")
    A.wait_for_timeout(500)
    for _ in range(6):
        for sel in ("[data-accion=salir_intro]", "[data-accion=contrato][data-valor=no]", "[data-accion=guardian][data-valor=no]"):
            if hay(A, sel): clic(A, sel)
        A.wait_for_timeout(300)
    if hay(A, "[data-accion=atacar]:not([disabled])"):
        clic(A, "[data-accion=atacar]")
        A.wait_for_timeout(400)
        antes = debug(A)["espera"]
        B.close(run_before_unload=True)
        A.wait_for_timeout(1200)
        d = debug(A)
        print(f"esperaba al invitado: {antes} | tras desconectarse sigue esperando: {d['espera']}")
        A.screenshot(path="/tmp/on_8_desconexion.png")
    print("errores de consola:", errores or "ninguno")
    nav.close()
