"""Web 0.9: pantalla del sistema nuevo de habilidades [Don + 3 activas + pasiva + definitiva]."""
import sys

raiz = sys.argv[1]


def abrir(rel):
    return open(f"{raiz}/{rel}", encoding="utf-8").read()


def guardar(rel, txt):
    open(f"{raiz}/{rel}", "w", encoding="utf-8").write(txt)


def rep(s, old, new, count=1):
    n = s.count(old)
    if n != count:
        raise SystemExit(f"ERROR: se esperaban {count} y hay {n}:\n{old[:300]}")
    return s.replace(old, new)


u = abrir("js/ui.js")
# Ficha de clase al elegir: Don y habilidad principal
u = rep(u, """        <span class="detalle">${esc(i.hab)}: ${esc(i.habTxt)}</span>
      </button>`;""", """        <span class="detalle"><span class="oro">Don, ${esc(i.don)}:</span> ${esc(i.donTxt)}</span>
        <span class="detalle">${esc(i.hab)}: ${esc(i.habTxt)}</span>
      </button>`;""")
# Pantalla de dificultad: el kit completo
u = rep(u, """        <p><span class="oro">Habilidad:</span> ${esc(i.hab)}. ${esc(i.habTxt)}</p>
        <p><span class="oro">Definitiva [nivel 3]:</span> ${esc(i.def)}. ${esc(i.defTxt)}</p>
        <p><span class="oro">Pasiva:</span> ${esc(i.pas1)}</p>
        <p><span class="oro">Pasiva [nivel 4]:</span> ${esc(i.pas2)}</p>""", """        ${kitHTML(i)}""")
u = rep(u, """  function elegirDificultad(clase, sinVentajas) {""", """  /* Las 6 piezas de cada clase: Don, 3 activas, pasiva y definitiva */
  function kitHTML(i, s) {
    const r = (campo, max) => (s ? ` <span class="tenue">rango ${s[campo]}/${max}</span>` : "");
    return `<dl class="kit">
      <dt><span class="oro">Don</span> ${esc(i.don)}</dt><dd>${esc(i.donTxt)}</dd>
      <dt><span class="oro">Activa 1</span> ${esc(i.hab)}${r("habR", 4)}</dt><dd>${esc(i.habTxt)}</dd>
      <dt><span class="oro">Activa 2</span> ${esc(i.a2)}${s ? r("a2R", 4) : ' <span class="tenue">desde el nivel 2</span>'}</dt><dd>${esc(i.a2Txt)}</dd>
      <dt><span class="oro">Activa 3</span> ${esc(i.a3)}${s ? r("a3R", 4) : ' <span class="tenue">desde el nivel 3</span>'}</dt><dd>${esc(i.a3Txt)}</dd>
      <dt><span class="oro">Pasiva</span> ${esc(i.pas)}${r("pasR", 3)}</dt><dd>${esc(i.pasTxt)}</dd>
      <dt><span class="oro">Definitiva</span> ${esc(i.def)}${s ? r("defR", 3) : ' <span class="tenue">desde el nivel 3</span>'}</dt><dd>${esc(i.defTxt)}</dd>
    </dl>`;
  }

  function elegirDificultad(clase, sinVentajas) {""")
# Combate: Atacar y Esquivar arriba, las 4 habilidades en 2x2, Objetos y Equipo abajo
u = rep(u, """    const habCosto = s.clase === "Berserker" ? `cuesta ${M.costoSalvaje(s)} de vida` : `${s.costoHab} de energía`;
    let defDetalle;
    if (s.nivel < 3) defDetalle = "se desbloquea en el nivel 3";
    else if (c.defCd > 0) defDetalle = `lista en ${c.defCd} turno${c.defCd > 1 ? "s" : ""}`;
    else if (s.energia < s.costoDef) defDetalle = `${s.costoDef} de ${s.clase === "Berserker" ? "ira" : "energía"}`;
    else defDetalle = "lista";
""", """    const habs = M.habilidades(s);
""")
u = rep(u, """        ${boton("atacar", aturdido ? "Recuperarte" : "Atacar", aturdido ? "Estás aturdido" : `+${s.ganaAtk} de ${s.clase === "Berserker" ? "ira" : "energía"}`)}
        ${boton("habilidad", esc(i.hab), habCosto, M.puedeHabilidad(s) ? "" : "", !M.puedeHabilidad(s) || aturdido)}
        ${boton("definitiva", esc(i.def), defDetalle, M.puedeDefinitiva(s) ? "lista" : "", !M.puedeDefinitiva(s) || aturdido)}
        ${boton("objetos", "Objetos", `${consumibles} en la mochila`, "", aturdido)}
        ${boton("esquivar", "Esquivar", `${Math.round((1 - 1 / s.probEsquiva) * 100)}% | contraataque`, "", aturdido)}
        ${boton("equipo", "Equipo", "tus estadísticas")}""",
          """        ${boton("atacar", aturdido ? "Recuperarte" : "Atacar", aturdido ? "Estás aturdido" : `+${s.ganaAtk} de ${s.clase === "Berserker" ? "ira" : "energía"}`)}
        ${boton("esquivar", "Esquivar", `${Math.round((1 - 1 / s.probEsquiva) * 100)}% y contraataque`, "", aturdido)}
        ${habs.map((h) => boton(h.accion, `${esc(h.nombre)}${h.rango ? ` <span class="rango">${h.rango}</span>` : ""}`,
          esc(h.estado), `habil${h.accion === "definitiva" && h.ok ? " lista" : ""}`, !h.ok || aturdido)).join("")}
        ${boton("objetos", "Objetos", `${consumibles} en la mochila`, "", aturdido)}
        ${boton("equipo", "Equipo", "tus estadísticas")}""")
# Hoja de equipo: rangos de las 6 piezas
u = rep(u, """        <tr><td>${esc(i.hab)} | ${esc(i.def)}</td><td>rango ${s.habR} | ${s.defR}</td></tr>
      </table>
      <p class="cifra">${esc(i.pas1)}</p>
      <p class="cifra">${s.nivel >= 4 ? "" : "[nivel 4] "}${esc(i.pas2)}</p>""", """      </table>
      <h3>Habilidades</h3>
      ${kitHTML(i, s)}""")
# Hoja de nivel: rangos y nivel que pide cada uno
u = rep(u, """      ${s.nivel === 4 ? `<p class="aviso">Nueva pasiva: ${esc(M.INFO_CLASE[s.clase].pas2)}</p>` : ""}
      ${ops.map((o) => boton("punto", esc(o.txt), o.ok ? "" : "todavía no", "", !o.ok, o.id)).join("")}""",
          """      ${ops.map((o) => boton("punto", esc(o.txt), o.id === "attr" ? "" : o.rango >= o.max ? "completa" : o.ok ? `rango ${o.rango} de ${o.max}` : `desde el nivel ${o.nivel}`, "", !o.ok, o.id)).join("")}""")
guardar("js/ui.js", u)

a = abrir("js/app.js")
a = rep(a, """    habilidad() { jugar("habilidad"); return true; },""", """    habilidad() { jugar("habilidad"); return true; },
    hab2() { jugar("hab2"); return true; },
    hab3() { jugar("hab3"); return true; },""")
guardar("js/app.js", a)

c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.9: Don + 3 activas + pasiva + definitiva */
.acciones .boton { min-height: 50px; }
.acciones .boton .rango {
  display: inline-block;
  min-width: 1.3em;
  margin-left: 4px;
  padding: 0 4px;
  border: 1px solid var(--veta);
  border-radius: 3px;
  font-size: 0.78rem;
  line-height: 1.35;
  text-align: center;
  color: var(--oro);
}
.acciones .boton.habil { border-left: 3px solid #6f5a2c; }
.acciones .boton.habil.lista { border-color: var(--oro); }
.kit { margin: 0; display: grid; gap: 2px 0; }
.kit dt { font-weight: 700; margin-top: var(--s2); }
.kit dt:first-child { margin-top: 0; }
.kit dd { margin: 0; color: var(--hueso-tenue); font-size: 0.92rem; }
.flota.fx-luz { color: #f6e3a1; font-size: 1rem; }
.kit dt .tenue { font-weight: 400; }
"""
guardar("css/estilos.css", c)
print("ui 0.9 lista")
