"""Web 0.10 (fase 4): pantalla del Alquimista. Se aplica sobre ui.js, app.js y estilos.css de la 0.9."""
import sys

raiz = sys.argv[1]


def parche(ruta, cambios):
    s = open(ruta).read()
    for old, new in cambios:
        n = s.count(old)
        if n != 1:
            raise SystemExit(f"ERROR en {ruta}: se esperaba 1 y hay {n}:\n{old[:300]}")
        s = s.replace(old, new)
    open(ruta, "w").write(s)


parche(raiz + "/js/ui.js", [
    ('''    sobrevivirias: "sobrevivirías", Cuidate: "Cuídate", ahi: "ahí", Bebela: "Bébela", Mimic: "Mímico",
''', '''    sobrevivirias: "sobrevivirías", Cuidate: "Cuídate", ahi: "ahí", Bebela: "Bébela", Mimic: "Mímico",
    Acido: "Ácido", acido: "ácido", Tonico: "Tónico", Halcon: "Halcón", Destilacion: "Destilación", Catalizador: "Catalizador",
    Reaccion: "Reacción", Formula: "Fórmula", Volatil: "Volátil", detono: "detonó", mama: "mamá", guarde: "guardé",
    acumulacion: "acumulación", acumulaciones: "acumulaciones", vacias: "vacías", Transmutacion: "Transmutación",
    Rapidas: "Rápidas", Mezcla: "Mezcla", bebeis: "bebéis", Todavia: "Todavía",
'''),
    ('const NOMBRE_CLASE = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker" };',
     'const NOMBRE_CLASE = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker", Alquimista: "Alquimista" };'),
    ('    Paladin: "Paladín del Alba", Berserker: "Berserker del norte" };',
     '    Paladin: "Paladín del Alba", Berserker: "Berserker del norte", Alquimista: "Alquimista del puerto" };'),
    ('<p class="version">Versión web 0.9 |', '<p class="version">Versión web 0.10 |'),
    ('''    ["Paladin", "Arsenal del Paladín"], ["Berserker", "Arsenal del Berserker"], ["ACC", "Anillos y collares"],''',
     '''    ["Paladin", "Arsenal del Paladín"], ["Berserker", "Arsenal del Berserker"], ["Alquimista", "Arsenal del Alquimista"], ["ACC", "Anillos y collares"],'''),
    # estados del heroe y del companero
    ('''      if (c.invisible) est.push("Invisible");
    }''', '''      if (c.invisible) est.push("Invisible");
      if (c.breb && c.breb.t > 0) est.push(`${nombreBreb(c.breb.tipo)} ${c.breb.t}`);
      if (c.pocCampo > 0) est.push(`Poción de Campo ×${c.pocCampo}`);
    }'''),
    ('''    if (k.furia > 0) est.push(`Furia ${k.furia}`);
    if (!k.caido && k.defCd''', '''    if (k.furia > 0) est.push(`Furia ${k.furia}`);
    if (s.combate && s.combate.brebC && s.combate.brebC.t > 0) est.push(`${nombreBreb(s.combate.brebC.tipo)} ${s.combate.brebC.t}`);
    if (!k.caido && k.defCd'''),
    ('''  function compaHTML(s, golpeado) {''', '''  const nombreBreb = (id) => (M.BREBAJES.find((b) => b.id === id) || {}).nombre || id;

  /* v8.1: el Frasco del Alquimista [elige el estado] */
  function hojaFrasco(s) {
    const c = s.combate;
    const n = (k) => (k === "VEN" ? (c.veneno > 0 ? c.venAcum : 0) : k === "FUE" ? (c.quemado > 0 ? c.queAcum : 0) : c.hielo);
    const tope = { VEN: M.cfg("tope_veneno"), FUE: M.cfg("tope_quemado"), ESC: M.cfg("tope_hielo") };
    const que = { VEN: "Veneno: daño cada turno durante varios turnos", FUE: "Fuego: más daño por turno, dura menos", ESC: "Escarcha: la horda pega menos; con 3 queda hecha hielo" };
    const piso5 = M.tipoPiso(s) === 5;
    const filas = Object.entries(M.FRASCOS).map(([k, nom]) =>
      boton("usar", `Frasco de ${nom}`, `${que[k]} | ahora x${n(k)} de ${tope[k]}${k === "ESC" && piso5 ? " | el calor de Ashkar la derrite" : ""}`, "", false, `habilidad:${k}`)).join("");
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Frasco">
      <h3>Frasco</h3>
      <p class="cifra">Daño a toda la horda y una acumulación del estado que elijas. Cuesta ${s.costoHab} de energía.</p>
      ${filas}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  /* v8.1: el Brebaje [elige cual y para quien] */
  function hojaBrebaje(s, dest) {
    const k = s.compa;
    const conCompa = k && !k.caido;
    const d = conCompa ? dest : "yo";
    const quien = conCompa ? `<div class="pestanas" role="group" aria-label="Para quién">
        <button class="pestana${d === "yo" ? " activa" : ""}" data-accion="breb_dest" data-valor="yo" aria-pressed="${d === "yo"}">Para ti</button>
        <button class="pestana${d === "compa" ? " activa" : ""}" data-accion="breb_dest" data-valor="compa" aria-pressed="${d === "compa"}">Para ${esc(k.nom)}</button>
      </div>` : "";
    const filas = M.brebajesDisponibles(s).map((b) =>
      boton("usar", esc(b.nombre), b.ok ? esc(b.txt) : `se aprende con la Activa 2 en rango ${b.rango}`, "", !b.ok, `hab2:${b.id}:${d}`)).join("");
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Brebaje">
      <h3>Brebaje</h3>
      <p class="cifra">Dura ${M.cfg("breb_turnos")} turnos, cuesta ${s.costoA2} de energía y no gasta tu turno. Si ya tenía uno, lo reemplaza.</p>
      ${quien}
      ${filas}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  function compaHTML(s, golpeado) {'''),
    # mochila: Pocion de Campo
    ('''      ${boton("usar", `Poción de Vida ×${s.pociones}`, "Recupera 50 de vida. Gasta tu turno.", "", s.pociones <= 0, "pocion")}''',
     '''      ${s.clase === "Alquimista" ? boton("usar", `Poción de Campo ×${s.combate.pocCampo}`, `Bolsillo de Nell: recuperas ${M.cfg("poc_campo")}% de tu vida. Una por pelea. Gasta tu turno.`, s.combate.pocCampo ? "lista" : "", !s.combate.pocCampo, "campo") : ""}
      ${s.clase === "Alquimista" && s.compa ? boton("usar", `Poción de Campo para ${esc(s.compa.nom)}`, s.compa.caido ? "Lo levanta. Gasta tu turno." : `Le cura ${M.cfg("poc_campo")}% de su vida. Gasta tu turno.`, "", !s.combate.pocCampo, "campo_compa") : ""}
      ${boton("usar", `Poción de Vida ×${s.pociones}`, `Recupera ${s.clase === "Alquimista" && s.pasR ? "más de " : ""}50 de vida. Gasta tu turno.`, "", s.pociones <= 0, "pocion")}'''),
    ('''    portada, elegirClase, elegirDificultad, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento,''',
     '''    portada, elegirClase, elegirDificultad, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento, hojaFrasco, hojaBrebaje,'''),
])

parche(raiz + "/js/app.js", [
    ('''    const nombres = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker" };''',
     '''    const nombres = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker", Alquimista: "Alquimista" };'''),
    ('''      else if (hoja === "objetos" && s.combate) html += UI.hojaObjetos(s);''',
     '''      else if (hoja === "objetos" && s.combate) html += UI.hojaObjetos(s);
      else if (hoja === "frasco" && s.combate) html += UI.hojaFrasco(s);
      else if (hoja === "brebaje" && s.combate) html += UI.hojaBrebaje(s, brebDest);'''),
    ('''    habilidad() { jugar("habilidad"); return true; },
    hab2() { jugar("hab2"); return true; },''', '''    habilidad() { if (s.clase === "Alquimista") { hoja = "frasco"; return; } jugar("habilidad"); return true; },
    hab2() { if (s.clase === "Alquimista") { hoja = "brebaje"; return; } jugar("hab2"); return true; },
    breb_dest(v) { brebDest = v; },'''),
    ('''        if (!quieto) { t.classList.remove("golpeado"); void t.offsetWidth; t.classList.add("golpeado"); }''',
     '''        if (!quieto) { t.classList.remove("golpeado", "reaccion"); void t.offsetWidth; t.classList.add("golpeado"); }
        if (!quieto && golpes && golpes.some((f) => f.t === "reaccion")) t.classList.add("reaccion");'''),
])
# variable de estado de la hoja de brebajes
s = open(raiz + "/js/app.js").read()
i = s.index("  let ")
s = s[:i] + '  let brebDest = "yo"; // v8.1: para quien es el proximo Brebaje del Alquimista\n' + s[i:]
open(raiz + "/js/app.js", "w").write(s)

with open(raiz + "/css/estilos.css", "a") as f:
    f.write('''
/* ---------------------------------------------------------------- 0.10: Alquimista */
.flota.fx-reaccion { color: #e6a8f2; font-size: 1.3rem; }
.hoja .pestanas { margin-bottom: var(--s2); }
@media (prefers-reduced-motion: no-preference) {
  .enemigo.golpeado.reaccion .sprite { animation: reaccion 520ms ease; }
  @keyframes reaccion { 0% { color: #e6a8f2; text-shadow: 0 0 10px #b45fd0; } 60% { color: #a9d68f; } 100% { text-shadow: none; } }
}
''')
print("OK ui 0.10")
