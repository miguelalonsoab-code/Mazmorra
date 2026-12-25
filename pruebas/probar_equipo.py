"""0.21: equipo visible. 1] con el equipo inicial, las 10 clases se ven igual que en la 0.20 [si existe /tmp/web020]; 2] rareza segun el nombre; 3] cofre con vista previa, equipar en vivo, hoja de Equipo, combate y grupo. Capturas en /tmp/e_*.png
Uso: PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers python3 pruebas/probar_equipo.py"""
import os
from playwright.sync_api import sync_playwright
URL = os.environ.get("URL", "http://localhost:8765/"); errores = []
VER = """async (vieja) => { const huella = (v) => { const c = document.createElement("canvas"); c.width = c.height = 260; const x = c.getContext("2d"); x.drawImage(v, 130 - v.ex, 200 - v.ey); let h = 5381; const d = x.getImageData(0, 0, 260, 260).data; for (let i = 0; i < d.length; i++) h = ((h * 33) ^ d[i]) >>> 0; return h; };
  const A = MD_ARTE, r = {}; for (const q of ["Guerrero","Mago","Picaro","Paladin","Berserker","Alquimista","Nigromante","Cazadora","Runista","Cantor"]) for (const p of ["quieto","carga","golpe","invoca","herido"]) for (let n = 0; n < 4; n++) for (const e of ["clasico","brasas"]) r[[q,p,n,e]] = huella(A.sprite(q + (vieja ? "" : "|0000"), p, n, e)); return r; }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); pag = nav.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pag.on("pageerror", lambda e: errores.append(str(e))); pag.on("console", lambda m: errores.append(m.text) if m.type == "error" else None)
    pag.goto(URL); nueva = pag.evaluate(VER, False)
    if os.path.exists("/tmp/web020/js/arte.js"):
        q = nav.new_page(); q.set_content("<body></body>"); q.add_script_tag(path="/tmp/web020/js/arte_heroes.js"); q.add_script_tag(path="/tmp/web020/js/arte.js"); vieja = q.evaluate(VER, True); q.close()
        dif = [k for k in vieja if vieja[k] != nueva[k]]; cortados = {("Guerrero", "herido"), ("Paladin", "herido"), ("Berserker", "herido"), ("Nigromante", "golpe")}  # en la 0.20 la punta del arma se salia del lienzo
        print(f"equipo inicial igual a la 0.20: {len(vieja) - len(dif)} de {len(vieja)} dibujos; el resto son 4 poses donde el arma antes se cortaba")
        assert all(tuple(k.split(",")[:2]) in cortados for k in dif), dif
    r = pag.evaluate("""() => { const M = MD_MOTOR, n = (x) => M.nivelVisible({ nombre: x }); return [n("Espada Oxidada [Comun]"), n("Peto de Cuero"), n("Mandoble Comun"), n("Casco Raro de Mago"), n("Guadana Epico"), n("Botas Legendario de Paladin"), M.aspecto(M.nuevaPartida("Mago", 1, false, false, []))]; }"""); print("rareza:", r); assert r == [0, 0, 1, 2, 3, 4, "0000"]
    t = pag.evaluate("""() => { const i = performance.now(); for (const e of ["1234","4321","4444","3333"]) for (const p of ["quieto","golpe"]) MD_ARTE.sprite("Paladin|" + e, p, 0); return (performance.now() - i) / 8; }"""); print(f"dibujar un sprite nuevo: {t:.1f} ms")
    PONER = """([clase, tr, js, comp]) => { const M = MD_MOTOR, R = ["", "Comun", "Raro", "Epico", "Legendario"]; const s = M.nuevaPartida(clase, 1, false, false, (comp || []).map((k) => ({ clase: k, control: "ia" }))); s.piso = 2; M.entrarPiso(s); s.oferta = null;
      for (let i = 0; i < M.nGrupo(s); i++) M.como(s, i, () => { const t = i ? String((i * 1111) % 5555).padStart(4, "0").replace(/[5-9]/g, "4") : tr; ["arma", "casco", "pechera", "botas"].forEach((k, j) => { const n = +t[j]; if (n) s[k] = { ...s[k], nombre: k === "arma" ? "Arma " + R[n] : `${k} ${R[n]} de ${s.clase}` }; }); });
      s.horda = 0; M.nuevaHorda(s); new Function("s", "M", js || "")(s, M); localStorage.setItem("md_partida_v1", JSON.stringify(s)); }"""
    def poner(clase, tr, js="", comp=()):
        pag.goto(URL); pag.evaluate("localStorage.clear()"); pag.evaluate("localStorage.setItem('md_coleccion_v1', JSON.stringify({ajustes:{vibrar:false,toque:true}}))"); pag.evaluate(PONER, [clase, tr, js, list(comp)]); pag.reload(); pag.click("[data-accion=continuar]")
    foto = lambda n: pag.locator(".escena").screenshot(path=f"/tmp/e_{n}.png")
    COFRE = """s.combate = null; s.escena = "cofre"; const e = (k, n, d) => ({ clase: "equipo", pieza: k, item: { nombre: n, [k === "arma" ? "dano" : "def"]: d, runa: { cod: "NADA", val: 0, niv: 0 } }, rz: { nombre: n.split(" ")[1], tier: 3 }, desguace: 30 });
      s.cofre = { total: 2, auto: [], volver: "entre_hordas", origen: "pasillo", cola: [e("arma", "Guadana Legendario", 40), e("casco", "Casco Epico de Nigromante", 9)] };"""
    poner("Nigromante", "0000", COFRE); pag.wait_for_timeout(5200); assert pag.locator(".comparar canvas").count() == 2; foto("cofre_antes"); pag.screenshot(path="/tmp/e_cofre.png")
    b = pag.locator("[data-accion=cofre][data-valor=equipar]").bounding_box(); print("boton Equipar termina en", round(b["y"] + b["height"]), "de 844")
    pag.click("[data-accion=cofre][data-valor=equipar]"); pag.wait_for_timeout(120); foto("equipa"); pag.wait_for_timeout(800); foto("cofre_despues"); pag.click("[data-accion=cofre][data-valor=equipar]"); pag.wait_for_timeout(900); foto("cofre_dos")
    poner("Runista", "4344"); pag.wait_for_timeout(1500); foto("combate"); pag.click("[data-accion=atacar]"); pag.wait_for_timeout(260); foto("ataque"); pag.wait_for_timeout(1800); pag.click("[data-accion=equipo]"); pag.wait_for_timeout(500); assert pag.locator(".hoja .retrato canvas").count() == 1; pag.screenshot(path="/tmp/e_hoja.png")
    poner("Guerrero", "4321", "", ["Mago", "Berserker", "Cazadora", "Paladin"]); pag.wait_for_timeout(1500); foto("grupo"); pag.click("[data-accion=equipo]"); pag.wait_for_timeout(300); pag.locator("[data-accion=ver_heroe]").nth(2).click(); pag.wait_for_timeout(300); pag.screenshot(path="/tmp/e_hoja_otro.png")
    print("errores:", errores or "ninguno"); nav.close(); assert not errores
