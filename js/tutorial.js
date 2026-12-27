/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - TUTORIAL [0.25]
 * Globos cortos en la primera pelea. No bloquean: se puede jugar con el globo abierto, y nunca tapan los botones de accion.
 *   MD_TUTORIAL.mostrar({ paso, clase, enemigos })  dibuja el globo del paso, o lo quita si paso es null
 *   MD_TUTORIAL.avanza(paso, accion)                paso siguiente segun lo que hizo el jugador */
(function () {
  "use strict";
  const PASOS = [
    { marca: ".escena[data-escena=combate], .horda-lista", txt: (o) => (o.enemigos > 1 ? "Estos son tus enemigos. El que tiene la flecha recibe tu golpe: toca a otro para cambiar." : "Este es tu enemigo. Cuando haya varios, toca al que quieras golpear.") },
    { marca: "[data-accion=atacar]", txt: (o) => `Atacar no cuesta nada y te da ${o.recurso}. Pruébalo: toca Atacar.`, hasta: /^atacar/ },
    { marca: ".heroe .barras", txt: (o) => `Cuando actúas, la horda responde. Si tu vida llega a cero, la partida termina. Con ${o.recurso} pagas tus habilidades.` },
    { marca: ".fila-hab [data-accion=habilidad]", txt: () => "Toca una habilidad para leer qué hace y cuánto cuesta. Ahí mismo puedes usarla.", hasta: /^(habilidad|hab2|hab3|definitiva|leer)/ },
    { marca: "[data-accion=esquivar], [data-accion=objetos]", txt: () => "¿Viene un golpe fuerte? Esquivar puede librarte y además contraatacas. Tus pociones están en Objetos." },
    { marca: "", txt: () => "Vence a todas las hordas del piso para abrir un cofre y comprarle a Tobías. ¡Suerte allá abajo!", fin: "A pelear" },
  ];
  let caja = null, ahora = null;
  function quitar() { if (caja) caja.remove(); caja = null; ahora = null; }
  function colocar() {
    if (!caja || !ahora) return; const p = PASOS[ahora.paso], globo = caja.querySelector(".globo"), acc = document.querySelector(".acciones"), mando = document.querySelector(".mando"); if (!acc || !mando) return quitar();
    caja.querySelectorAll(".anillo").forEach((a) => a.remove()); const a = acc.getBoundingClientRect(), m = mando.getBoundingClientRect(); let techo = a.top;
    (p.marca ? [...document.querySelectorAll(p.marca)] : []).forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width) return; const d = document.createElement("div"); d.className = "anillo"; Object.assign(d.style, { left: r.left - 3 + "px", top: r.top - 3 + "px", width: r.width + 6 + "px", height: r.height + 6 + "px" }); caja.prepend(d); if (e.closest(".heroe")) techo = Math.min(techo, r.top); });
    const ancho = Math.min(420, m.width - 24); Object.assign(globo.style, { width: ancho + "px", left: m.left + (m.width - ancho) / 2 + "px" }); globo.style.top = Math.max(8, techo - 12 - globo.offsetHeight) + "px";
  }
  function mostrar(o) {
    if (!o || o.paso === null || !PASOS[o.paso]) return quitar();
    const p = PASOS[o.paso], igual = caja && ahora && ahora.paso === o.paso; ahora = o;
    if (!igual) {
      if (caja) caja.remove(); caja = document.createElement("div"); caja.className = "tutor";
      const g = document.createElement("div"); g.className = "globo"; g.setAttribute("role", "status");
      const t = document.createElement("p"); t.textContent = p.txt(o); const f = document.createElement("div"); f.className = "pasos"; const c = document.createElement("span"); c.textContent = `${o.paso + 1} de ${PASOS.length}`; f.append(c);
      const b = (que, txt, cl) => { const x = document.createElement("button"); x.type = "button"; x.dataset.tutor = que; x.className = cl; x.textContent = txt; f.append(x); };
      if (!p.fin) b("saltar", "Saltar tutorial", "tenue"); if (!p.hasta) b("sigue", p.fin || "Siguiente", "sigue"); g.append(t, f); caja.append(g); document.body.append(caja);
    }
    colocar();
  }
  const avanza = (paso, accion) => (PASOS[paso] && PASOS[paso].hasta && PASOS[paso].hasta.test(accion) ? paso + 1 : paso);
  addEventListener("resize", () => setTimeout(colocar, 220));
  window.MD_TUTORIAL = { mostrar, avanza, quitar, total: PASOS.length };
})();
