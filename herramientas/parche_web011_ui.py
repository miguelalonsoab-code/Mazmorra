"""Web 0.11 (fase 4): pantalla del Nigromante y descripcion de cada habilidad al tocarla.
Se aplica sobre ui.js, app.js y estilos.css de la 0.10."""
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
    ('Berserker: "Berserker", Alquimista: "Alquimista" };',
     'Berserker: "Berserker", Alquimista: "Alquimista", Nigromante: "Nigromante" };'),
    ('Berserker: "Berserker del norte", Alquimista: "Alquimista del puerto" };',
     'Berserker: "Berserker del norte", Alquimista: "Alquimista del puerto", Nigromante: "Nigromante renegado" };'),
    ('<p class="version">Versión web 0.10 |', '<p class="version">Versión web 0.11 |'),
    ('["Alquimista", "Arsenal del Alquimista"], ["ACC", "Anillos y collares"],',
     '["Alquimista", "Arsenal del Alquimista"], ["Nigromante", "Arsenal del Nigromante"], ["ACC", "Anillos y collares"],'),
    ('''    Rapidas: "Rápidas", Mezcla: "Mezcla", bebeis: "bebéis", Todavia: "Todavía",''',
     '''    Rapidas: "Rápidas", Mezcla: "Mezcla", bebeis: "bebéis", Todavia: "Todavía",
    Guadana: "Guadaña", Raida: "Raída", Tunica: "Túnica", Baston: "Bastón", Legion: "Legión",
    vacio: "vacío", levantarias: "levantarías", haria: "haría",'''),
    # estados del heroe: almas
    ('''      if (c.pocCampo > 0) est.push(`Poción de Campo ×${c.pocCampo}`);
    }''', '''      if (c.pocCampo > 0) est.push(`Poción de Campo ×${c.pocCampo}`);
      if (c.almaGrito > 0) est.push(`Grito de los muertos ${c.almaGrito}`);
      if (c.almaGuardia > 0) est.push(`Guardia de los muertos ${c.almaGuardia}`);
    }
    if (s.clase === "Nigromante") est.push(s.almas.length ? `Almas: ${s.almas.map(M.nombreAlma).join(", ")}` : "Saco de almas vacío");'''),
    # botones de habilidad: siempre se pueden tocar [para leer la descripcion]
    ('''        ${habs.map((h) => boton(h.accion, `${esc(h.nombre)}${h.rango ? ` <span class="rango">${h.rango}</span>` : ""}`,
          esc(h.estado), `habil${h.accion === "definitiva" && h.ok ? " lista" : ""}`, !h.ok || aturdido)).join("")}''',
     '''        ${habs.map((h) => botonHab(h, aturdido)).join("")}'''),
    ('''      ${compaHTML(s)}
      ${heroeHTML(s, golpeado)}''', '''      ${compaHTML(s)}
      ${espectrosHTML(s)}
      ${heroeHTML(s, golpeado)}'''),
    ('''  const nombreBreb = (id) =>''', '''  /* 0.11: boton de habilidad. No se desactiva: si no se puede usar, tocarlo muestra por que */
  function botonHab(h, aturdido) {
    const apagado = !h.ok || aturdido;
    const titulo = `${esc(h.nombre)}${h.rango ? ` <span class="rango">${h.rango}</span>` : ""}`;
    return `<button class="boton habil${h.accion === "definitiva" && h.ok ? " lista" : ""}${apagado ? " apagado" : ""}" data-accion="${h.accion}" data-habil="1"${apagado ? ' aria-disabled="true"' : ""}>${titulo}<span class="detalle">${esc(h.estado)}</span></button>`;
  }

  /* 0.11: que hace cada pieza del kit [al tocar una habilidad, o al mantenerla presionada] */
  function hojaDescripcion(s, pieza, toque) {
    const d = M.descripcion(s, pieza);
    if (!d) return "";
    const usable = ["habilidad", "hab2", "hab3", "definitiva"].includes(pieza);
    const puede = usable && s.combate && d.ok && !s.combate.pjAturdido;
    const filas = [
      d.max ? `<tr><td>Rango</td><td>${d.rango ? `${d.rango} de ${d.max}` : "todavía no la aprendiste"}</td></tr>` : "",
      d.costo ? `<tr><td>Costo</td><td>${esc(d.costo)}</td></tr>` : "",
      d.recarga ? `<tr><td>Recarga</td><td>${esc(d.recarga)}</td></tr>` : "",
      usable && d.estado && d.estado !== d.costo ? `<tr><td>Ahora</td><td>${esc(d.estado)}</td></tr>` : "",
    ].join("");
    return `<div class="velo" data-accion="cerrar"><div class="hoja hoja-desc" role="dialog" aria-label="${esc(d.nombre)}">
      <p class="tipo-pieza">${esc(d.tipo)}</p>
      <h3>${esc(d.nombre)}</h3>
      <p class="cuerpo">${esc(d.texto)}</p>
      ${d.extra ? `<p class="cifra">${esc(d.extra)}</p>` : ""}
      ${filas ? `<table class="tabla-equipo">${filas}</table>` : ""}
      ${usable ? boton("usar_hab", `Usar ${esc(d.nombre)}`, puede ? "" : "No se puede usar ahora", puede ? "principal" : "", !puede, pieza) : ""}
      ${boton("toque", toque ? "Usar con un toque: sí" : "Usar con un toque: no", toque ? "Tocar una habilidad la usa; mantenla presionada para ver esto" : "Tocar una habilidad muestra esta hoja primero", toque ? "lista" : "", false, toque ? "no" : "si")}
      ${boton("kit", "Ver todo tu kit", "Don, activas, pasiva y definitiva")}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  /* 0.11: el Saco de Almas del Nigromante */
  function hojaAlmas(s) {
    const filas = s.almas.map((k, i) => boton("usar", `Espectro de ${esc(M.nombreAlma(k))}`, esc(M.textoAlma(k)), "", false, `habilidad:${i}`)).join("");
    const lleno = s.combate.espectros.length >= (s.tal.legion ? 2 : 1);
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Levantar Alma">
      <h3>Levantar Alma</h3>
      <p class="cifra">El espectro pelea ${M.cfg("esp_turnos")} turnos y golpea con ${M.espDano(s)} de daño. Tiene vida y la horda también lo ataca. Cuesta ${s.costoHab} de energía.${lleno ? " Si levantas otro, el que tienes se va." : ""}</p>
      ${filas || '<p class="cifra">Tu saco está vacío: cada enemigo que muere te deja su alma.</p>'}
      ${boton("usar", "Esqueleto común", "No gasta un alma: solo golpea", "", false, "habilidad:ESQ")}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  /* 0.11: tus espectros, al lado del heroe */
  const SPR_ALMA = { ESQ: "S", B1: "G", C1: "GC", L1: "L", B2: "S", A2: "SA", N2: "N", B3: "O", C3: "OC", R3: "R", B4: "K", A4: "KA", N4: "N", J: "RO", W: "W", X: "M" };
  function espectrosHTML(s) {
    const c = s.combate;
    if (!c || !c.espectros || !c.espectros.length) return "";
    return c.espectros.map((x) => `<section class="espectro" aria-label="${esc(x.nom)}">
      ${pre(M.sprite(SPR_ALMA[x.alma] || "S"))}
      <div class="pila" style="gap:2px">
        <span class="nombre">${esc(x.nom)}</span>
        ${medidor(x.hp, x.max)}
        <span class="cifra">${Math.max(0, x.hp)}/${x.max} | ${x.t} turno${x.t === 1 ? "" : "s"}${x.alma !== "ESQ" ? ` | ${esc(M.textoAlma(x.alma))}` : ""}</span>
      </div>
    </section>`).join("");
  }

  const nombreBreb = (id) =>'''),
    ('''    portada, elegirClase, elegirDificultad, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento, hojaFrasco, hojaBrebaje,''',
     '''    portada, elegirClase, elegirDificultad, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento, hojaFrasco, hojaBrebaje,
    hojaDescripcion, hojaAlmas,'''),
])

parche(raiz + "/js/app.js", [
    ('''Berserker: "Berserker", Alquimista: "Alquimista" };''', '''Berserker: "Berserker", Alquimista: "Alquimista", Nigromante: "Nigromante" };'''),
    ('const VERSION_RED = "0.10";', 'const VERSION_RED = "0.11";'),
    ('''      else if (hoja === "brebaje" && s.combate) html += UI.hojaBrebaje(s, brebDest);''',
     '''      else if (hoja === "brebaje" && s.combate) html += UI.hojaBrebaje(s, brebDest);
      else if (hoja === "almas" && s.combate) html += UI.hojaAlmas(s);
      else if (hoja === "desc" && s.combate) html += UI.hojaDescripcion(s, piezaDesc, usarConToque());'''),
    ('''    habilidad() { if (s.clase === "Alquimista") { hoja = "frasco"; return; } jugar("habilidad"); return true; },
    hab2() { if (s.clase === "Alquimista") { hoja = "brebaje"; return; } jugar("hab2"); return true; },''',
     '''    habilidad(v, directo) {
      if (!directo && mostrarDescripcion("habilidad")) return;
      if (s.clase === "Alquimista") { hoja = "frasco"; return; }
      if (s.clase === "Nigromante") { hoja = "almas"; return; }
      jugar("habilidad"); return true;
    },
    hab2(v, directo) {
      if (!directo && mostrarDescripcion("hab2")) return;
      if (s.clase === "Alquimista") { hoja = "brebaje"; return; }
      jugar("hab2"); return true;
    },
    hab3(v, directo) { if (!directo && mostrarDescripcion("hab3")) return; jugar("hab3"); return true; },
    definitiva(v, directo) { if (!directo && mostrarDescripcion("definitiva")) return; jugar("definitiva"); return true; },
    usar_hab(v) { hoja = null; return acciones[v](null, true); },
    toque(v) { M.coleccion().ajustes.toque = v === "si"; guardarColeccion(); },
    kit() { hoja = "equipo"; },'''),
    ('''    hab3() { jugar("hab3"); return true; },
    definitiva() { jugar("definitiva"); return true; },
''', ''),
    ('''    const yaDibujo = fn(el.dataset.valor);''', '''    if (suprimirClic) { suprimirClic = false; return; }
    const yaDibujo = fn(el.dataset.valor);'''),
])

s = open(raiz + "/js/app.js").read()
i = s.index("  let ")
s = s[:i] + '''  let piezaDesc = null; // 0.11: habilidad cuya descripcion se esta mostrando
  let suprimirClic = false; // despues de mantener presionado no se usa la habilidad
''' + s[i:]
# funciones de ayuda: mostrar la descripcion y mantener presionado
j = s.index("  function jugar(accion)")
s = s[:j] + '''  /* 0.11: tocar una habilidad muestra que hace [salvo con "usar con un toque" y si se puede usar] */
  const usarConToque = () => !!M.coleccion().ajustes.toque;
  function mostrarDescripcion(pieza) {
    const h = M.habilidades(s).find((x) => x.accion === pieza);
    const puede = h && h.ok && s.combate && !s.combate.pjAturdido;
    if (usarConToque() && puede) return false;
    piezaDesc = pieza;
    hoja = "desc";
    return true;
  }
  let temporizador = null;
  app.addEventListener("pointerdown", (ev) => {
    const el = ev.target.closest("[data-habil]");
    if (!el || pantalla !== "juego" || !s || !s.combate) return;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      suprimirClic = true;
      piezaDesc = el.dataset.accion;
      hoja = "desc";
      if (navigator.vibrate && M.coleccion().ajustes.vibrar) navigator.vibrate(15);
      dibujar();
    }, 450);
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((t) => app.addEventListener(t, () => clearTimeout(temporizador)));
  app.addEventListener("contextmenu", (ev) => { if (ev.target.closest("[data-habil]")) ev.preventDefault(); });

''' + s[j:]
open(raiz + "/js/app.js", "w").write(s)

with open(raiz + "/css/estilos.css", "a") as f:
    f.write('''
/* ---------------------------------------------------------------- 0.11: Nigromante y descripciones */
.acciones .boton.apagado { opacity: 0.5; }
.acciones .boton.habil { -webkit-touch-callout: none; user-select: none; }
.hoja-desc .tipo-pieza { margin: 0; color: var(--oro); font-size: 0.85rem; }
.hoja-desc h3 { margin-top: 2px; }
.espectro {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--s2);
  align-items: center;
  padding: 6px 10px;
  border: 1px dashed #6f7f99;
  border-radius: 6px;
  background: rgba(120, 140, 180, 0.08);
}
.espectro .sprite { color: #b9c7e6; opacity: 0.8; font-size: 0.62rem; text-shadow: 0 0 6px #8aa0d6; }
.espectro .nombre { color: #c9d5f0; font-weight: 700; }
.flota.fx-espectro { color: #b9c7e6; }
''')
print("OK ui 0.11")
