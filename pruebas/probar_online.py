"""Cooperativo online 0.12 con tres pestanas [transporte local ?red=local]: crear sala, unirse dos personas,
sumar un companero IA, jugar por turnos, que cada uno abra su cofre y compre lo suyo, ver el equipo de otro,
y que la IA tome el lugar de quien se desconecta.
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


def hojas(pag):
    """Talentos, puntos y paginas: cada uno elige lo suyo"""
    if not hay(pag, ".velo"):
        return False
    if hay(pag, ".hoja [data-accion=talento]"): clic(pag, ".hoja [data-accion=talento]")
    elif hay(pag, ".hoja [data-accion=punto]:not([disabled])"): clic(pag, ".hoja [data-accion=punto]:not([disabled])")
    elif hay(pag, "[data-accion=cerrar_pagina]"): clic(pag, "[data-accion=cerrar_pagina]")
    else: clic(pag, ".hoja [data-accion=cerrar]")
    return True


def jugar_turno(pag):
    for sel in ("[data-accion=definitiva]:not([aria-disabled])", "[data-accion=habilidad]:not([aria-disabled])", "[data-accion=atacar]"):
        if hay(pag, sel) and clic(pag, sel):
            if hay(pag, ".hoja [data-accion=usar]:not([disabled])"):
                clic(pag, ".hoja [data-accion=usar]:not([disabled])")
            return True
    return False


with sync_playwright() as p:
    nav = p.chromium.launch()
    ctx = nav.new_context(viewport={"width": 390, "height": 844})
    errores = []
    A, B, C = ctx.new_page(), ctx.new_page(), ctx.new_page()
    for nombre, pag in (("anfitrion", A), ("invitado1", B), ("invitado2", C)):
        pag.on("pageerror", lambda e, n=nombre: errores.append(f"{n}: {e}"))
        pag.on("console", lambda m, n=nombre: errores.append(f"{n}: {m.text}") if m.type == "error" else None)
    A.goto(URL); A.evaluate("localStorage.clear()"); A.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))"); A.reload(); A.wait_for_timeout(400)
    B.goto(URL); C.goto(URL); B.wait_for_timeout(300)

    # --- el anfitrion crea la sala
    clic(A, "[data-accion=online]")
    A.fill("[data-campo=nombre]", "Miguel")
    clic(A, "[data-accion=crear_sala]")
    clic(A, "[data-accion=clase][data-valor=Paladin]")
    clic(A, "[data-accion=dificultad][data-valor='1']")
    A.wait_for_selector(".codigo-sala", timeout=5000)
    codigo = A.locator(".codigo-sala").inner_text().strip()
    print("sala creada:", codigo)

    # --- entran dos personas con el codigo
    for pag, nombre, clase in ((B, "Dagi", "Mago"), (C, "Lu", "Picaro")):
        clic(pag, "[data-accion=online]")
        pag.fill("[data-campo=nombre]", nombre)
        clic(pag, "[data-accion=ir_unirse]")
        pag.fill("[data-campo=codigo]", codigo.lower())
        clic(pag, f"[data-accion=clase_inv][data-valor={clase}]")
        clic(pag, "[data-accion=unirse]")
        pag.wait_for_timeout(700)
    B.screenshot(path="/tmp/on_2_invitado_sala.png", full_page=True)
    # --- el anfitrion suma un companero IA
    clic(A, "[data-accion=sumar_ia][data-valor=Guerrero]")
    A.wait_for_timeout(400)
    A.wait_for_selector("[data-accion=empezar_online]:not([disabled])", timeout=5000)
    A.screenshot(path="/tmp/on_3_sala.png", full_page=True)
    print("en la sala:", A.locator(".lista-sala li").count(), "heroes")
    clic(A, "[data-accion=empezar_online]")
    B.wait_for_timeout(800)
    print("invitado ve:", debug(B))
    B.screenshot(path="/tmp/on_4_invitado_intro.png", full_page=True)

    # --- jugar hasta Tobias: cada uno en su pestana
    turnos = {"A": 0, "B": 0, "C": 0}
    fotos = set()
    for paso in range(700):
        d = debug(A)
        if d["miEscena"] == "tienda" and debug(B)["miEscena"] == "tienda" and debug(C)["miEscena"] == "tienda":
            break
        hizo = False
        for k, pag in (("A", A), ("B", B), ("C", C)):
            if hojas(pag):
                hizo = True
                continue
            dk = debug(pag)
            e = dk["miEscena"]
            if e == "combate" and not dk["espera"]:
                if "turno_" + k not in fotos and k != "A":
                    fotos.add("turno_" + k); pag.screenshot(path=f"/tmp/on_5_turno_{k}.png", full_page=True)
                if jugar_turno(pag):
                    turnos[k] += 1; hizo = True
                    pag.wait_for_timeout(250)
            elif e == "combate" and k == "A" and "espera" not in fotos:
                fotos.add("espera"); A.screenshot(path="/tmp/on_6_anfitrion_espera.png", full_page=True)
            elif e == "cofre":
                if "cofre_" + k not in fotos:
                    fotos.add("cofre_" + k); pag.screenshot(path=f"/tmp/on_7_cofre_{k}.png", full_page=True)
                hizo = clic(pag, "[data-accion=cofre]") or hizo
            elif e == "evento":
                hizo = clic(pag, "[data-accion=evento][data-valor=no]") or clic(pag, "[data-accion=cerrar_evento]") or hizo
            elif e == "espera" and "espera_" + k not in fotos:
                fotos.add("espera_" + k); pag.screenshot(path=f"/tmp/on_8_espera_{k}.png", full_page=True)
            elif k == "A" and e in ("intro_piso", "contrato", "guardian", "entre_hordas"):
                for sel in ("[data-accion=salir_intro]", "[data-accion=contrato][data-valor=no]", "[data-accion=guardian][data-valor=no]", "[data-accion=pelear]"):
                    if hay(A, sel) and clic(A, sel):
                        hizo = True; break
            elif k != "A" and e == "entre_hordas" and "pasillo_" + k not in fotos:
                fotos.add("pasillo_" + k); pag.screenshot(path=f"/tmp/on_9_pasillo_{k}.png", full_page=True)
        A.wait_for_timeout(120 if hizo else 300)
    print(f"turnos: {turnos} | anfitrion: {debug(A)} | invitado: {debug(B)}")

    # --- en la tienda cada uno compra con su oro y toca Listo
    oro_antes = B.evaluate("(() => { const d = MD_APP_DEBUG(); return document.querySelector('.resumen .oro').textContent; })()")
    clic(B, "[data-accion=comprar][data-valor=pocion]")
    B.wait_for_timeout(600)
    oro_despues = B.evaluate("document.querySelector('.resumen .oro').textContent")
    print(f"oro del invitado: {oro_antes} -> {oro_despues}")
    B.screenshot(path="/tmp/on_10_tienda_invitado.png", full_page=True)
    clic(B, "[data-accion=equipo]")
    clic(B, "[data-accion=ver_heroe][data-valor='0']")
    B.wait_for_timeout(300)
    B.screenshot(path="/tmp/on_11_equipo_de_otro.png")
    clic(B, ".hoja [data-accion=cerrar]")
    clic(B, "[data-accion=avanzar]")
    B.wait_for_timeout(500)
    B.screenshot(path="/tmp/on_12_listo.png", full_page=True)
    clic(C, "[data-accion=avanzar]")
    C.wait_for_timeout(500)
    piso_antes = debug(A)["piso"]
    clic(A, "[data-accion=avanzar]")
    A.wait_for_timeout(800)
    print(f"piso: {piso_antes} -> {debug(A)['piso']} | invitado: {debug(B)['piso']}")

    # --- una invitada se desconecta en la pelea: la IA juega por ella
    for _ in range(8):
        for sel in ("[data-accion=salir_intro]", "[data-accion=contrato][data-valor=no]", "[data-accion=guardian][data-valor=no]"):
            if hay(A, sel): clic(A, sel)
        A.wait_for_timeout(250)
    C.close(run_before_unload=True)
    A.wait_for_timeout(1200)
    for _ in range(30):
        if hojas(A) or hojas(B):
            continue
        if debug(A)["miEscena"] != "combate":
            break
        if not debug(A)["espera"]:
            jugar_turno(A)
        elif not debug(B)["espera"]:
            jugar_turno(B)
        A.wait_for_timeout(350)
    A.screenshot(path="/tmp/on_13_desconexion.png", full_page=True)
    print("tras la desconexion:", debug(A))
    print("errores de consola:", errores or "ninguno")
    nav.close()
