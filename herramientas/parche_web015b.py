"""0.15: retratos de las clases al elegir heroe, dificultad y companeros. Va despues de parche_web015.py."""
def parche(p, cambios):
    s = open(p, encoding="utf-8").read()
    for a, b in cambios:
        assert s.count(a) == 1, (p, s.count(a), a[:100]); s = s.replace(a, b)
    open(p, "w", encoding="utf-8").write(s)
parche("js/ui.js", [
 ("  const boton = (accion, titulo,", "  /* 0.15: hueco que MD_ESCENA.retratos llena con el dibujo de la clase */\n  const retrato = (c, extra = \"\") => (graficos() === \"texto\" ? \"\" : `<span class=\"retrato ${extra}\" data-retrato=\"${c}\" aria-hidden=\"true\"></span>`);\n  const boton = (accion, titulo,"),
 ("      return `<button class=\"boton clase\" data-accion=\"clase\" data-valor=\"${c}\">\n", "      return `<button class=\"boton clase\" data-accion=\"clase\" data-valor=\"${c}\">\n        ${retrato(c)}\n"),
 ("      <h2>${NOMBRE_CLASE[clase]}</h2>\n      <div class=\"cuerpo pila\">\n        ${kitHTML(i)}", "      <h2>${NOMBRE_CLASE[clase]}</h2>\n      ${retrato(clase, \"grande\")}\n      <div class=\"cuerpo pila\">\n        ${kitHTML(i)}"),
 ("data-accion=\"compa\" data-valor=\"${k}\"${lleno ? \" disabled\" : \"\"}>\n", "data-accion=\"compa\" data-valor=\"${k}\"${lleno ? \" disabled\" : \"\"}>\n        ${retrato(k, \"chico\")}\n"),
])
parche("js/escena.js", [
 ("  function olvidar() {", '''  /* retratos: el heroe respirando junto a su nombre */
  let latido = 0;
  function retratos(raiz, graficos) {
    const est = graficos === "oscuro" ? "brasas" : "clasico", huecos = [...raiz.querySelectorAll("[data-retrato]")]; clearInterval(latido); if (!huecos.length) return;
    const lista = huecos.map((h, i) => { const c = document.createElement("canvas"); c.width = 70; c.height = 76; h.replaceChildren(c); return [c, h.dataset.retrato, i]; });
    const pintar = (k) => lista.forEach(([c, q, i]) => { const x = c.getContext("2d"), v = A.sprite(q, "quieto", k + i, est); x.clearRect(0, 0, 70, 76); x.fillStyle = "rgba(8,8,14,.4)"; [[15, 72, 30], [12, 73, 36], [15, 74, 30]].forEach(([a, b, w]) => x.fillRect(a, b, w, 1)); x.drawImage(v, 28 - v.ex, 73 - v.ey); });
    let k = 0; pintar(0); if (!quieto) latido = setInterval(() => { if (!lista[0][0].isConnected) clearInterval(latido); else pintar(++k); }, 260);
  }
  function olvidar() {'''),
 ("  return { puede, montar,", "  return { retratos, puede, montar,"),
])
parche("js/app.js", [("  function montarEscena() {\n", "  function montarEscena() {\n    MD_ESCENA.retratos(app, UI.graficos());\n")])
open("css/estilos.css", "a", encoding="utf-8").write('''
/* ---------------------------------------------------------------- 0.15: retratos de las clases */
.retrato canvas { display: block; width: 140px; height: 152px; image-rendering: pixelated; }
.retrato.chico canvas { width: 70px; height: 76px; }
.retrato.grande { display: grid; justify-items: center; padding: var(--s3) 0 var(--s2); background: rgba(15, 19, 24, 0.55); border: 1px solid var(--veta); }
.retrato.grande canvas { width: 210px; height: 228px; }
.boton.clase:has(.retrato) { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--s3); align-items: start; align-content: start; }
.boton.clase:has(.retrato) > * { grid-column: 1; }
.boton.clase:has(.retrato) > .retrato { grid-column: 2; grid-row: 1 / span 3; margin: -6px -10px 0 0; align-self: center; }
.boton.clase:has(.retrato) > .detalle { grid-column: 1 / -1; }
.boton.clase .retrato:not(.chico) ~ .numeros { display: grid; grid-template-columns: auto auto; justify-content: start; gap: 2px var(--s4); }
''')
