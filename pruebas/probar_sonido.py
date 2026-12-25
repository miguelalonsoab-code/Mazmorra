"""0.22: runa visible en el arma, sonidos y musica. Uso: python3 -m http.server 8765 en pwa/ y python3 pruebas/probar_sonido.py"""
import os, sys
from playwright.sync_api import sync_playwright
U = "http://localhost:8765/index.html"; E = []
def ver(c, t):
    print(("ok   " if c else "MAL  ") + t); c or E.append(t)
with sync_playwright() as p:
    n = p.chromium.launch(); cx = n.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block"); g = cx.new_page(); g.on("pageerror", lambda e: E.append(str(e))); g.goto(U); g.wait_for_timeout(400)
    est = lambda: g.evaluate("MD_SONIDO.estado()"); oye = lambda: g.evaluate("MD_SONIDO.lista.splice(0)")
    ver(est()["vivo"] is False, "nada suena antes del primer toque"); g.screenshot(path="/tmp/s_portada.png")
    g.click('[data-accion="nueva"]'); g.wait_for_timeout(500); e = est(); ver(e["vivo"] == "running" and e["pista"] == "portada", f"al tocar arranca el tema de portada {e['pista']}"); ver("toque" in oye(), "el boton suena")
    g.click('[data-accion="clase"][data-valor="Mago"]'); g.click('[data-accion="dificultad"]'); g.click('[data-accion="modo"][data-valor="solo"]') if g.query_selector('[data-accion="modo"][data-valor="solo"]') else g.click('[data-accion="modo"] >> nth=0'); g.wait_for_timeout(300)
    ver(est()["pedida"] == ["zona1", 0], "en el piso 1 suena su tema en calma")
    for _ in range(6):
        if g.query_selector(".enemigo"): break
        b = g.query_selector('[data-accion="salir_intro"], [data-accion="contrato"][data-valor="no"], [data-accion="contrato"], [data-accion="pelear"]'); b.click(); g.wait_for_timeout(250)
    ver(est()["pedida"] == ["zona1", 1], "al pelear sube a la version de combate"); oye()
    # runas: guardado con cada runa y se dibuja la escena
    g.evaluate("window.__azar=Math.random")
    g.click('[data-accion="atacar"]'); g.wait_for_timeout(1500); o = oye(); ver(any(x in o for x in ("golpe", "crit")) and "fuego" in o, f"atacar suena: {o}")
    # altavoz y ajustes
    g.wait_for_timeout(1500); g.screenshot(path="/tmp/s_pelea.png"); g.click('.altavoz'); g.wait_for_timeout(150); ver(est()["silencio"] and est()["pista"] is None and g.query_selector(".altavoz.mudo") is not None, "el altavoz calla todo")
    g.click('[data-accion="equipo"]'); g.wait_for_timeout(200); g.click('[data-accion="musica"]'); g.wait_for_timeout(300); e = est(); ver(e["musica"] and not e["efectos"] and not e["silencio"] and e["pista"] == "zona1", "encender solo la musica deja los efectos apagados")
    ver(g.evaluate("MD_SONIDO.sonar('golpe')") is False, "con efectos apagados no suena ninguno")
    g.click('[data-accion="efectos"]'); g.click('[data-accion="musica"]'); g.wait_for_timeout(200); e = est(); ver(e["efectos"] and not e["musica"] and e["pista"] is None and g.evaluate("MD_SONIDO.sonar('crit')"), "encender efectos y apagar musica")
    g.click('[data-accion="volumen"]'); ver(est()["volumen"] == "alto", "volumen pasa a alto"); g.wait_for_timeout(700); g.evaluate("document.querySelector('[data-accion=efectos]').scrollIntoView({block:'center'})"); al = g.evaluate("[...document.querySelectorAll('.hoja .boton')].filter(b=>b.scrollHeight>b.clientHeight+2).length"); ver(al == 0, f'botones aplastados en la hoja: {al}'); g.screenshot(path="/tmp/s_ajustes.png")
    g.reload(); g.wait_for_timeout(400); e = est(); ver(e["volumen"] == "alto" and not e["musica"] and e["efectos"], "los ajustes se recuerdan al recargar")
    # todas las recetas y pistas se hornean y no saturan
    m = g.evaluate("""async()=>{const o={};for(const k of MD_SONIDO.efectos){const r=await MD_SONIDO.medir(k,3);o[k]=r.pico}for(const k of MD_SONIDO.pistas){const r=await MD_SONIDO.medir(k,8,1);o[k]=r.pico}return o}""")
    ver(all(0.03 < v < 1.35 for v in m.values()), f"{len(m)} sonidos con volumen sano: min {min(m.values())}, max {max(m.values())}")
    # runas: cada codigo se dibuja distinto y sin runa queda igual que antes
    r = g.evaluate("""()=>{const A=MD_ARTE,R=MD_ARTE_EQUIPO.RUNAS,px=(q)=>{const v=A.sprite(q,"quieto",0);return Array.from(v.getContext("2d").getImageData(0,0,v.width,v.height).data).join()};
      const T=MD_MOTOR,cod=Object.keys(R),v=new Set(cod.map(c=>px("Guerrero|2222|"+c)));const D=MD_DATOS.lore||{};
      return {n:cod.length,distintas:v.size,sin:px("Guerrero|2222")!==px("Guerrero|2222|SANG"),doble:px("Mago|4444|LEG_Mago+ESCAR")!==px("Mago|4444|LEG_Mago")}}""")
    ver(r["n"] == r["distintas"] and r["sin"] and r["doble"], f"{r['n']} runas y todas se ven distintas; la doble tambien")
    cx.close()
    # escena con runas, una por clase
    for k, (cl, ru) in enumerate([("Mago", "IGNEO"), ("Guerrero", "SANG"), ("Runista", "ESCAR"), ("Nigromante", "VIDA"), ("Paladin", "TRUENO")]):
        cx = n.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, service_workers="block"); g = cx.new_page(); g.on("pageerror", lambda e: E.append(str(e))); g.goto(U)
        g.evaluate(f"""()=>{{const M=MD_MOTOR;window.__s=M.nuevaPartida("{cl}",2);__s.arma.nombre=__s.arma.nombre+" Epico";__s.arma.runa={{cod:"{ru}",val:10,niv:2}};window.__a=M.aspecto(__s)}}"""); a = g.evaluate("__a"); ver(a.endswith("|" + ru), f"{cl}: aspecto {a}")
        g.evaluate("""()=>{const M=MD_MOTOR;__s.vida=__s.vidaMax=900;M.salirIntro&&M.salirIntro(__s);if(!__s.combate){__s.escena="entre_hordas";M.nuevaHorda(__s)}document.getElementById("app").innerHTML='<div id=h></div>';MD_ESCENA.montar(document.getElementById("h"),__s,M,{objetivo:0,graficos:"clasico",elegir(){}})}""")
        g.wait_for_timeout(1600); g.locator("#h").screenshot(path=f"/tmp/r_{k}.png"); g.evaluate("()=>{const r=MD_MOTOR.accionJugador(__s,'atacar',0);MD_ESCENA.animar(__s,MD_MOTOR,{accion:'atacar',deltas:[0]})}"); g.wait_for_timeout(420); g.locator("#h").screenshot(path=f"/tmp/r_{k}b.png"); cx.close()
    n.close()
print("ERRORES:", E); sys.exit(bool(E))
