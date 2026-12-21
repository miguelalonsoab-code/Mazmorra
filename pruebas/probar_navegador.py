"""Prueba la PWA en Chromium con tamano de celular: carga, elige clase, pelea y revisa errores.
Uso: python pruebas/probar_navegador.py [url]  (con un servidor local corriendo)"""
import sys
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
errores = []
with sync_playwright() as p:
    nav = p.chromium.launch()
    ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pag = ctx.new_page()
    pag.on("console", lambda m: m.type == "error" and errores.append(m.text))
    pag.on("pageerror", lambda e: errores.append(str(e)))
    pag.goto(URL)
    pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))")
    pag.reload()
    pag.wait_for_timeout(800)
    pag.screenshot(path="/tmp/cap_1_portada.png")
    pag.click("text=Nueva partida")
    pag.screenshot(path="/tmp/cap_2_clases.png", full_page=True)
    pag.click("[data-valor=Paladin]")
    pag.click("[data-accion=dificultad][data-valor='1']")
    pag.screenshot(path="/tmp/cap_3b_modo.png")
    pag.click("[data-accion=modo][data-valor=solo]")
    pag.screenshot(path="/tmp/cap_3_piso.png")
    pag.click("text=Entrar al combate")
    pag.wait_for_timeout(300)
    pag.screenshot(path="/tmp/cap_12_contrato.png")
    pag.click("[data-accion=contrato][data-valor=si]")
    pag.wait_for_timeout(300)
    pag.screenshot(path="/tmp/cap_4_combate.png")
    vistos = set()
    turnos = 0
    visto_taller = False
    visto_objetos = False
    while turnos < 1500:
        esc = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')||'{}').escena")
        pag.wait_for_timeout(40)
        if pag.locator("button[disabled]").count() and pag.locator("button:not([disabled])").count() == 0:
            pag.wait_for_timeout(300); continue
        if pag.locator("[data-accion=cerrar_pagina]").count():
            if "pagina" not in vistos: vistos.add("pagina"); pag.screenshot(path="/tmp/cap_15_pagina.png")
            pag.click("[data-accion=cerrar_pagina]"); continue
        if pag.locator("[data-accion=abismo]").count():
            pag.screenshot(path="/tmp/cap_16_victoria.png", full_page=True); pag.click("[data-accion=abismo]"); continue
        piso_actual = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')||'{}').piso") or 0
        if piso_actual >= 7 and pag.locator("[data-accion=avanzar]").count():
            pag.screenshot(path="/tmp/cap_17_abismo_tienda.png", full_page=True); break
        if pag.locator("[data-accion=talento]").count():
            pag.screenshot(path="/tmp/cap_13_talento.png"); pag.locator("[data-accion=talento]").first.click(); continue
        if pag.locator("[data-accion=punto]:not([disabled])").count():
            pag.locator("[data-accion=punto]:not([disabled])").first.click(); continue
        if pag.locator("[data-accion=salir_intro]").count():
            pag.click("[data-accion=salir_intro]"); continue
        if pag.locator("[data-accion=contrato]").count():
            pag.click("[data-accion=contrato][data-valor=si]"); continue
        if pag.locator("[data-accion=guardian]").count():
            pag.screenshot(path="/tmp/cap_14_guardian.png"); pag.click("[data-accion=guardian][data-valor=si]"); continue
        if pag.locator("[data-accion=evento], [data-accion=cerrar_evento]").count():
            tipo = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')).evento?.tipo")
            if tipo and tipo not in vistos:
                vistos.add(tipo); pag.screenshot(path=f"/tmp/cap_ev_{tipo}.png", full_page=True)
            if pag.locator("[data-accion=evento][data-valor=si]").count():
                pag.click("[data-accion=evento][data-valor=si]")
            elif pag.locator("[data-accion=nell]:not([disabled])").count():
                pag.locator("[data-accion=nell]:not([disabled])").first.click(); pag.click("[data-accion=cerrar_evento]")
            else:
                pag.click("[data-accion=cerrar_evento]")
            continue
        if pag.locator("[data-accion=pelear]").count():
            if turnos > 5 and not pag.evaluate("window.__capHorda"): 
                pag.screenshot(path="/tmp/cap_5_entre.png"); pag.evaluate("window.__capHorda=1")
            pag.click("[data-accion=pelear]"); continue
        if pag.locator("[data-accion=cofre]").count():
            pag.screenshot(path="/tmp/cap_6_cofre.png"); pag.locator("[data-accion=cofre]").first.click(); continue
        if pag.locator("[data-accion=avanzar]").count():
            pag.screenshot(path="/tmp/cap_7_tienda.png", full_page=True)
            if pag.locator("[data-accion=comprar][data-valor=pocion]:not([disabled])").count():
                pag.click("[data-accion=comprar][data-valor=pocion]")
            if not visto_taller:
                visto_taller = True
                pag.click("[data-accion=taller]"); pag.screenshot(path="/tmp/cap_10_taller.png", full_page=True)
                for sec in ["componentes", "mochila", "runas"]:
                    pag.click(f"[data-accion=seccion][data-valor={sec}]")
                pag.screenshot(path="/tmp/cap_11_runas.png", full_page=True)
                pag.click("[data-accion=seccion][data-valor=recetas]")
                if pag.locator("[data-accion=forjar]:not([disabled])").count():
                    pag.locator("[data-accion=forjar]:not([disabled])").first.click()
                pag.click("[data-accion=tienda]")
            pag.click("[data-accion=avanzar]"); continue
        if pag.locator("text=Caíste en las Fauces").count() or pag.locator("text=Ashkar ha caído").count():
            pag.screenshot(path="/tmp/cap_8_final.png"); break
        if pag.locator("[data-accion=habilidad]:not([disabled]):not([aria-disabled])").count() and turnos % 3 == 0:
            pag.click("[data-accion=habilidad]")
        elif pag.locator("[data-accion=atacar]:not([disabled])").count():
            pag.click("[data-accion=atacar]")
        else:
            pag.wait_for_timeout(300)
        turnos += 1
        if turnos >= 3 and not visto_objetos and pag.locator("[data-accion=objetos]").count():
            visto_objetos = True
            pag.screenshot(path="/tmp/cap_4b_combate.png")
            pag.click("[data-accion=objetos]"); pag.screenshot(path="/tmp/cap_9_objetos.png"); pag.click(".hoja [data-accion=cerrar]")
        pag.wait_for_timeout(60)
    # Colecciones desde la portada
    pag.goto("http://localhost:8765/"); pag.wait_for_timeout(600)
    pag.screenshot(path="/tmp/cap_18_portada.png", full_page=True)
    pag.click("[data-accion=ver][data-valor=codice]"); pag.wait_for_timeout(200)
    pag.click("[data-accion=categoria][data-valor=BES]")
    if pag.locator("details.entrada summary").count(): pag.locator("details.entrada summary").first.click()
    pag.screenshot(path="/tmp/cap_19_bestiario.png", full_page=True)
    pag.click("[data-accion=volver]")
    pag.click("[data-accion=ver][data-valor=cronicas]")
    if pag.locator("details.entrada summary").count(): pag.locator("details.entrada summary").first.click()
    pag.screenshot(path="/tmp/cap_20_cronicas.png", full_page=True)
    pag.click("[data-accion=volver]")
    pag.click("[data-accion=ver][data-valor=logros]")
    pag.screenshot(path="/tmp/cap_21_logros.png", full_page=True)
    pag.click("[data-accion=volver]")
    col = pag.evaluate("JSON.parse(localStorage.getItem('md_coleccion_v1')||'{}')")
    print("coleccion:", len(col.get("vistos", {})), "entradas,", len(col.get("paginas", {})), "paginas, logros:", list(col.get("logros", {}).keys()))
    final = pag.evaluate("JSON.parse(localStorage.getItem('md_partida_v1')||'null')")
    sw = pag.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!r)")
    print("eventos vistos:", sorted(vistos))
    print("turnos:", turnos, "| piso:", final and final.get("piso"), "| nivel:", final and final.get("nivel"), "| service worker:", sw)
    print("errores de consola:", errores or "ninguno")
    nav.close()
