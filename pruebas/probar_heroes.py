"""0.15: cada clase usa sus 4 habilidades y su ataque en la escena, sin errores de consola. Deja capturas en /tmp/h_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_heroes.py [Clase ...]"""
import sys
from playwright.sync_api import sync_playwright
URL = "http://localhost:8765/"
OPC = {"Alquimista": {"habilidad": "habilidad:FUE", "hab2": "hab2:FURIA:yo"}, "Cazadora": {"habilidad": "habilidad:MINA"}, "Runista": {"habilidad": "habilidad:T", "hab3": "hab3:H"}, "Cantor": {"habilidad": "habilidad:HIMNO"}, "Nigromante": {"habilidad": "habilidad:0"}}
CLASES = sys.argv[1:] or ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista", "Nigromante", "Cazadora", "Runista", "Cantor"]
ARMAR = """(clase) => { const M = MD_MOTOR; const s = M.nuevaPartida(clase, 1, false, false, []); M.entrarPiso(s); s.oferta = null; s.nivel = 9; s.puntosPendientes = 8;
  for (const id of ["hab","a2","a3","def","hab"]) M.elegirPunto(s, id); while (s.puntosPendientes > 0) M.iaGastarPunto(s); while (M.talentoPendiente(s)) M.elegirTalento(s, M.talentoPendiente(s), 1);
  if (clase === "Nigromante") s.almas = ["B1", "L1"]; if (clase === "Runista") s.tablilla = ["F", "H", "T"];
  for (let k = 0; k < 400; k++) { s.horda = 0; M.nuevaHorda(s); if (s.combate.enemigos.map((e) => e.spr).join() === "G,G,L") break; }
  s.combate.enemigos.forEach((e) => { e.hp = e.max = 5000; e.afijo = null; e.atk = 3; }); s.vida = s.vidaMax; localStorage.setItem("md_partida_v1", JSON.stringify(s)); }"""
LLENAR = """() => { const s = JSON.parse(localStorage.md_partida_v1); s.vida = Math.round(s.vidaMax * 0.7); s.energia = s.energiaMax; s.combate.pjAturdido = 0; s.combate.a2Cd = s.combate.a3Cd = s.combate.defCd = 0; if (s.clase === "Runista" && s.tablilla.length < 2) s.tablilla = ["F", "H", "T"];
  if (s.clase === "Alquimista") Object.assign(s.combate, { venAcum: 2, veneno: 3, queAcum: 1, quemado: 2 }); localStorage.md_partida_v1 = JSON.stringify(s); }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); pag = nav.new_page(viewport={"width": 390, "height": 844}); errores = []
    pag.on("pageerror", lambda e: errores.append(str(e))); pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    for clase in CLASES:
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))"); pag.evaluate(ARMAR, clase)
        for acc in ["atacar", "habilidad", "hab2", "hab3", "definitiva"]:
            if acc != "atacar": pag.evaluate(LLENAR)
            pag.reload(); pag.click("[data-accion=continuar]"); pag.wait_for_timeout(520)
            pag.click(f"[data-accion={acc}]"); v = OPC.get(clase, {}).get(acc)
            if v and pag.locator(".hoja").count(): (pag.locator(f".hoja [data-valor='{v}']").first if pag.locator(f".hoja [data-valor='{v}']").count() else pag.locator(f".hoja [data-valor^='{acc}:']").first).click()
            elif pag.locator(".hoja").count(): errores.append(f"{clase} {acc}: quedo una hoja abierta")
            for k, ms in enumerate([330, 230]):
                pag.wait_for_timeout(ms); pag.locator(".escena").screenshot(path=f"/tmp/h_{clase}_{acc}_{k}.png")
            pag.wait_for_timeout(1500)
        print(clase, "ok" if not errores else errores[-1])
    print("errores:", errores or "ninguno"); nav.close()
