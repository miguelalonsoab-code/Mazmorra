"""Parche de pantallas web 0.2 -> 0.3: tablon del Gremio, cueva del Guardian, eventos de pasillo,
talentos, Corona y Fragmento, comparacion de estadisticas en el taller y vibracion."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


# ================================================================ ui.js
u = abrir("js/ui.js")
u = rep(u, '    Igneo: "Ígneo", Lucidez: "Lucidez", Sabiduria: "Sabiduría", Regeneracion: "Regeneración",',
        '''    Igneo: "Ígneo", Lucidez: "Lucidez", Sabiduria: "Sabiduría", Regeneracion: "Regeneración",
    Rapidas: "Rápidas", Devocion: "Devoción", Maxima: "Máxima", basicos: "básicos",
    sobrevivirias: "sobrevivirías", Cuidate: "Cuídate", ahi: "ahí", Bebela: "Bébela", Mimic: "Mímico",''')

# ---------------------------------------------------------------- piso: Gremio y Guardian
u = rep(u, '''      ${boton("pelear", "Entrar al combate", "", "principal")}
    </section>`;
  }''', '''      ${boton("salir_intro", "Entrar al combate", "", "principal")}
    </section>`;
  }

  function contrato(s) {
    const o = s.oferta;
    return `<section class="relato">
      <p class="tenue">Piso ${s.piso}</p>
      <h2>Tablón del Gremio</h2>
      <p class="cuerpo">El Gremio de Aventureros clavó un encargo nuevo en la pared:</p>
      <p class="aviso">${esc(M.textoContrato(o.contrato))}</p>
      <div class="resumen"><div>Recompensa<b class="oro">${o.oro} oro</b></div><div>Y además<b>+1 objeto</b></div><div>Si fallas<b>nada</b></div></div>
      <p class="cifra">El objeto extra aparece en el cofre al final del piso. Si no lo cumples, no pierdes nada.</p>
      ${boton("contrato", "Aceptar el contrato", "", "principal", false, "si")}
      ${boton("contrato", "Ignorarlo", "", "", false, "no")}
    </section>`;
  }

  function guardian(s) {
    return `<section class="relato">
      <h2>La Cueva del Guardián</h2>
      ${pre(M.sprite("W"))}
      <p class="cuerpo">Detrás de una reja con runas de Thrain duerme la bestia que protegía a los reyes de Valdren.</p>
      <p class="aviso">Si lo derrotas, ganas la Escama del Guardián: la próxima vez que caigas, te levantas con toda tu vida. También suelta una Piedra Rúnica.</p>
      <p class="cifra">Es mucho más fuerte que cualquier enemigo del piso y puede aturdirte con la cola.</p>
      ${boton("guardian", "Desafiarlo", "Vida x4 y ataque x1.5 del piso", "principal", false, "si")}
      ${boton("guardian", "Dejarlo dormir", "", "", false, "no")}
    </section>`;
  }''')

# ---------------------------------------------------------------- enemigos y heroe
u = rep(u, '''    if (e.tipo === "A") etq.push("ignora tu defensa");''', '''    if (e.tipo === "A") etq.push("ignora tu defensa");
    if (e.tipo === "W") etq.push("puede aturdirte");
    if (e.tipo === "J") etq.push("llama refuerzos");''')
u = rep(u, '''      if (c.espejo) est.push("Espejo listo");
    }''', '''      if (c.espejo) est.push("Espejo listo");
      if (c.runaTurnos > 0) est.push(`Runa ${{ DOBLE: "de daño doble", REGEN: "de regeneración" }[c.runa]} ${c.runaTurnos}`);
      if (c.invisible) est.push("Invisible");
    }
    if (s.escama) est.push("Escama del Guardián");''')

# ---------------------------------------------------------------- hoja de equipo: talentos, Corona, Fragmento
u = rep(u, '''      <p class="cifra">${esc(i.pas1)}</p>
      <p class="cifra">${s.nivel >= 4 ? "" : "[nivel 4] "}${esc(i.pas2)}</p>
      <h3>Mochila</h3>''', '''      <p class="cifra">${esc(i.pas1)}</p>
      <p class="cifra">${s.nivel >= 4 ? "" : "[nivel 4] "}${esc(i.pas2)}</p>
      <h3>Talentos</h3>
      ${[3, 5, 7].map((n) => {
        const k = s.talentos[n];
        return `<p class="cifra">Nivel ${n}: ${k ? `<span class="talento">${esc(M.talento(s.clase, n, k).texto)}</span>` : '<span class="tenue">todavía no</span>'}</p>`;
      }).join("")}
      <h3>Reliquias</h3>
      <p class="cifra">Fragmento de Runa: ${s.fragmento ? `<span class="talento">${esc(window.MD_DATOS.tablas["frag_txt_" + s.clase])}</span>` : '<span class="tenue">no lo tienes [Tobías lo vende]</span>'}</p>
      <p class="cifra">Corona Rúnica: ${s.corona ? `<span class="talento">${esc(M.objetoReceta(s, "CORONA").desc)}</span>` : '<span class="tenue">no la tienes [receta: Piedra Rúnica + Tomo Arcano]</span>'}</p>
      ${s.escama ? '<p class="cifra">Escama del Guardián: <span class="talento">la próxima vez que caigas, te levantas con toda tu vida</span></p>' : ""}
      ${s.bonusAtk || s.bonusDef || s.bonusVida ? `<p class="cifra">Altar de Sangre: +${s.bonusAtk} ataque, +${s.bonusDef} defensa, +${s.bonusVida} vida</p>` : ""}
      <h3>Mochila</h3>''')

# ---------------------------------------------------------------- hoja de talento
u = rep(u, '''  function hojaNivel(s) {''', '''  function hojaTalento(s) {
    const n = M.talentoPendiente(s);
    const op = [1, 2].map((k) => M.talento(s.clase, n, k));
    return `<div class="velo"><div class="hoja" role="dialog" aria-label="Talento de nivel ${n}">
      <h3>Talento de nivel ${n}</h3>
      <p class="cifra">Elige uno. Es para toda la partida.</p>
      ${op.map((t, i) => {
        const [nombre, ...resto] = t.texto.split(": ");
        return boton("talento", esc(nombre), esc(resto.join(": ")), "", false, `${n}:${i + 1}`);
      }).join("")}
    </div></div>`;
  }

  function hojaNivel(s) {''')

# ---------------------------------------------------------------- pasillo
a = u.index("  function entreHordas(s, historial) {")
b = u.index("  function cofre(s) {")
u = u[:a] + '''  function estadoPiso(s) {
    const lineas = [];
    if (s.contrato) lineas.push(`Contrato: ${esc(s.contrato.txt)}`);
    if (s.runaActiva) lineas.push(`Runa lista para la próxima horda: ${{ DOBLE: "daño doble", REGEN: "regeneración", INVIS: "invisibilidad" }[s.runaActiva]}`);
    return lineas.length ? `<div class="aviso pila" style="gap:4px">${lineas.map((l) => `<span>${l}</span>`).join("")}</div>` : "";
  }

  function entreHordas(s, historial, mensaje) {
    const r = s.recompensa || { oro: 0, xp: 0 };
    const guardian = r.extra === "guardian";
    const extras = [];
    if (r.botin) extras.push(`Botín: ${esc(r.botin)}.`);
    if (r.runa) extras.push(`Entre los restos brilla una ${esc(r.runa)}.`);
    if (r.elites) extras.push(`Bono por ${r.elites} élite${r.elites > 1 ? "s" : ""}: +50% de oro y experiencia cada una.`);
    if (r.extra === "mimic") extras.push("Bono por el Mímico: +100%.");
    if (guardian) extras.push("Bono por el Guardián: +200%.");
    return `<section class="relato">
      <h2>${guardian ? "La Escama del Guardián" : "Horda derrotada"}</h2>
      <div class="resumen">
        <div>Oro<b>+${r.oro}</b></div>
        <div>Experiencia<b>+${r.xp}</b></div>
        <div>Vida<b>${s.vida}/${s.vidaMax}</b></div>
      </div>
      ${extras.length ? `<div class="aviso pila" style="gap:4px">${extras.map((x) => `<span>${x}</span>`).join("")}</div>` : ""}
      ${guardian ? '<p class="cuerpo">Entre los restos de la bestia brilla una escama dorada. La próxima vez que caigas, te levantas con toda tu vida. Se rompe al usarse.</p>'
        : '<p class="cuerpo">Recuperas el aliento en el pasillo. No hay mercader hasta que limpies el piso: administra bien tus pociones.</p>'}
      ${estadoPiso(s)}
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      ${boton("pelear", `Seguir: horda ${s.horda + 1} de ${s.hordasTotal}`, "", "principal")}
      ${boton("pocion_pasillo", `Beber una Poción | te quedan ${s.pociones}`, s.contrato && s.contrato.tipo === 2 ? "Rompe tu contrato Sin Pociones" : `+${50} de vida antes de seguir`, "", s.pociones <= 0 || s.vida >= s.vidaMax)}
      ${boton("equipo", "Ver equipo")}
    </section>`;
  }

  const EVENTOS = {
    altar: { titulo: "Altar de Sangre", texto: "Un altar del Culto de la Ceniza late como un corazón. Una voz susurra: \\"Dame tu sangre y te daré poder.\\"", si: "Ofrecer tu sangre", no: "Alejarte" },
    fuente: { titulo: "Fuente misteriosa", texto: "Agua cristalina brota de una grieta en la roca. Huele a hierbas... o a algo peor.", si: "Beber", no: "Seguir de largo" },
    cofre: { titulo: "Cofre solitario", texto: "Un cofre en medio del pasillo, sin trampas a la vista. Demasiado fácil.", si: "Abrirlo", no: "Dejarlo" },
    runa: { titulo: "Una runa enana brilla en el suelo", texto: "Las líneas de Thrain se encienden al pisarlas." },
    nell: { titulo: "Nell, la aprendiz de Tobías", texto: "\\"Mi tío ya no baja de su puesto, así que yo traigo lo que sobra. Aquí abajo nadie me cobra alquiler: por eso te lo dejo más barato.\\"" },
  };

  function evento(s, mensaje) {
    const ev = s.evento;
    const d = EVENTOS[ev.tipo];
    let cuerpo = "";
    if (ev.tipo === "nell") {
      const p = ev.precios;
      cuerpo = `<p class="tobias">Nell: ${esc(ev.frase)}</p>
        <div class="resumen"><div>Oro<b class="oro">${s.oro}</b></div><div>Le quedan<b>${ev.stock}</b></div><div>Pociones<b>${s.pociones}</b></div></div>
        ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
        ${boton("nell", `Poción de Vida | ${p.pocion} oro`, "", "", ev.stock <= 0 || s.oro < p.pocion, "pocion")}
        ${boton("nell", `Elixir | ${p.elixir} oro`, "", "", ev.stock <= 0 || s.oro < p.elixir, "elixir")}
        ${boton("nell", `Antídoto | ${p.antidoto} oro`, "", "", ev.stock <= 0 || s.oro < p.antidoto, "antidoto")}
        ${boton("cerrar_evento", "Seguir tu camino", "", "principal")}`;
    } else if (ev.hecho) {
      cuerpo = `<p class="aviso${ev.malo ? " malo" : ""}">${esc(ev.resultado)}</p>${boton("cerrar_evento", "Seguir", "", "principal")}`;
    } else {
      const extra = ev.tipo === "altar"
        ? `<div class="resumen"><div>Cuesta<b>${ev.costo} HP</b></div><div>Tu vida<b>${s.vida}/${s.vidaMax}</b></div><div>Ganas<b>al azar</b></div></div>
           <p class="cifra">Recompensa permanente: +2 de ataque, +1 de defensa o +10 de vida máxima.</p>` : "";
      cuerpo = `${extra}${boton("evento", d.si, "", "principal", false, "si")}${boton("evento", d.no, "", "", false, "no")}`;
    }
    return `<section class="relato">
      <p class="tenue">Evento del pasillo</p>
      <h2>${d.titulo}</h2>
      ${ev.tipo === "cofre" && !ev.hecho ? pre(M.sprite("M"), false) : ""}
      <p class="cuerpo">${d.texto}</p>
      ${cuerpo}
    </section>`;
  }

''' + u[b:]

# ---------------------------------------------------------------- cofre: origen y contrato
u = rep(u, '''    if (!it) {
      decision = boton("cofre", "Seguir hacia Tobías", "", "principal", false, "seguir");''', '''    if (!it) {
      decision = boton("cofre", cf.volver === "tienda" ? "Seguir hacia Tobías" : "Volver al pasillo", "", "principal", false, "seguir");''')
u = rep(u, '''    return `<section class="relato">
      <h2>Un cofre enano</h2>
      <p class="cuerpo">Detrás de la última horda, un cofre con las runas de Valdren todavía cerradas. Trae''', '''    const k = cf.contrato;
    const contratoTxt = k ? `<p class="aviso${k.ok ? "" : " malo"}">${k.ok ? `Contrato cumplido: +${k.oro} de oro y 1 objeto extra en este cofre.` : "Contrato fallido: esta vez no hay recompensa."}<br><span class="cifra">${esc(k.txt)}</span></p>` : "";
    const origen = { piso: "Detrás de la última horda, un cofre con las runas de Valdren todavía cerradas.",
      pasillo: "Es un cofre normal. Por esta vez.", mimic: "Entre los dientes del Mímico queda algo que no alcanzó a tragarse." }[cf.origen || "piso"];
    return `<section class="relato">
      <h2>${cf.origen === "mimic" ? "El estómago del Mímico" : "Un cofre enano"}</h2>
      ${contratoTxt}
      <p class="cuerpo">${origen} Trae''')

# ---------------------------------------------------------------- tienda: Fragmento
u = rep(u, '''        ${boton("taller", "Taller de Tobías", "Componentes, recetas, mochila y runas", "")}''', '''        ${s.fragmento ? "" : boton("fragmento", `Fragmento de Runa | ${p.fragmento} oro`, esc(window.MD_DATOS.tablas["frag_txt_" + s.clase]), "", s.oro < p.fragmento)}
        ${boton("taller", "Taller de Tobías", "Componentes, recetas, mochila y runas", "")}''')

# ---------------------------------------------------------------- taller: Corona y comparacion
u = rep(u, '''  /* ------------------------------------------------------------ TALLER DE TOBIAS */''', '''  /* "Ataque 40 → 50 | Vida 125 → 165" en verde si sube, granate si baja */
  function cambiosHTML(lista) {
    if (!lista.length) return "";
    return `<br><span class="cambios">${lista.map((c) => `${esc(c.nombre)} ${c.antes} → <b class="${c.despues > c.antes ? "sube" : "baja"}">${c.despues}</b>`).join(" | ")}</span>`;
  }

  /* ------------------------------------------------------------ TALLER DE TOBIAS */''')
u = rep(u, '''          const o = M.objeto(r.res);
          const piezas''', '''          const o = M.objetoReceta(s, r.res);
          const piezas''')
u = rep(u, '''          const estado = e.falta ? "falta una pieza" : s.oro < e.total''', '''          const estado = e.yaTiene ? "ya la tienes" : e.falta ? "falta una pieza" : s.oro < e.total''')
u = rep(u, '''          return boton("forjar", `${esc(o.nombre)} | ${e.total} oro`, `${esc(o.desc)}<br>${piezas} + forja ${e.oroForja}<br><span class="oro">${estado}</span>`, estado === "lista" ? "lista" : "", estado !== "lista", k);''',
        '''          return boton("forjar", `${esc(o.nombre)} | ${e.total} oro`, `${esc(o.desc)}${cambiosHTML(M.compararReceta(s, k))}<br>${piezas} + forja ${e.oroForja}<br><span class="oro">${estado}</span>`, estado === "lista" ? "lista" : "", estado !== "lista", k);''')
u = rep(u, '''        return boton("pieza", `${esc(o.nombre)} | ${p} oro`, esc(o.desc), "", s.oro < p, cod);''',
        '''        return boton("pieza", `${esc(o.nombre)} | ${p} oro`, esc(o.desc) + cambiosHTML(M.compararObjeto(s, cod)), "", s.oro < p, cod);''')

u = rep(u, '''      <p class="tenue">El Abismo y el cooperativo llegan en las próximas versiones web.</p>''', '''      <p class="tenue">El Abismo, el Códice y el cooperativo llegan en las próximas versiones web.</p>''')
u = rep(u, '''    portada, elegirClase, elegirDificultad, introPiso, combate, hojaObjetos, hojaEquipo, hojaNivel,
    entreHordas, cofre, tienda, taller, derrota, victoriaFinal, t,''', '''    portada, elegirClase, elegirDificultad, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento,
    entreHordas, cofre, tienda, taller, derrota, victoriaFinal, t,''')
u = rep(u, '<p class="version">Versión web 0.2 |', '<p class="version">Versión web 0.3 |')
open("js/ui.js", "w", encoding="utf-8").write(u)

# ================================================================ app.js
a = abrir("js/app.js")
a = rep(a, '''  let mensajeTaller = "";''', '''  let mensajeTaller = "";
  let mensajePasillo = "";''')
a = rep(a, '''        case "intro_piso": html = UI.introPiso(s); break;''', '''        case "intro_piso": html = UI.introPiso(s); break;
        case "contrato": html = UI.contrato(s); break;
        case "guardian": html = UI.guardian(s); break;
        case "evento": html = UI.evento(s, mensajePasillo); break;''')
a = rep(a, '''        case "entre_hordas": html = UI.entreHordas(s, historial); break;''', '''        case "entre_hordas": html = UI.entreHordas(s, historial, mensajePasillo); break;''')
a = rep(a, '''      if (s.puntosPendientes > 0 && s.escena !== "combate" && s.escena !== "derrota") html += UI.hojaNivel(s);''',
        '''      const fueraDeCombate = s.escena !== "combate" && s.escena !== "derrota";
      if (fueraDeCombate && M.talentoPendiente(s)) html += UI.hojaTalento(s);
      else if (fueraDeCombate && s.puntosPendientes > 0) html += UI.hojaNivel(s);''')
# vibracion: critico corto, golpe fuerte o aliento de fuego largo
a = rep(a, '''    if (critico && !matchMedia("(prefers-reduced-motion: reduce)").matches) {''', '''    vibrar(critico, vidaAntes - s.vida);
    if (critico && !matchMedia("(prefers-reduced-motion: reduce)").matches) {''')
a = rep(a, '''  function flotar(el, n) {''', '''  /* Solo en celulares que la soportan; un golpe fuerte es el que quita mas del 20% de tu vida */
  function vibrar(critico, perdida) {
    if (!navigator.vibrate) return;
    if (perdida > s.vidaMax * 0.2) navigator.vibrate([90, 50, 140]);
    else if (critico) navigator.vibrate(35);
  }
  function flotar(el, n) {''')
a = rep(a, '''    pelear() {
      historial = [];
      nuevas = M.nuevaHorda(s);
      objetivo = primerVivo();
      guardar();
    },''', '''    pelear() { empezar(M.nuevaHorda(s)); mensajePasillo = ""; },
    salir_intro() { empezar(M.salirIntro(s)); },
    contrato(v) { empezar(M.decidirContrato(s, v === "si")); },
    guardian(v) { empezar(M.decidirGuardian(s, v === "si")); },
    evento(v) { const log = M.resolverEvento(s, v); mensajePasillo = ""; if (log) empezar(log); else guardar(); },
    nell(v) { mensajePasillo = M.comprarNell(s, v) || ""; guardar(); },
    cerrar_evento() { M.cerrarEvento(s); mensajePasillo = ""; guardar(); },
    pocion_pasillo() { const c = M.pocionPasillo(s); mensajePasillo = c ? `Bebes una Poción: recuperas ${c} HP.` : ""; guardar(); },
    talento(v) { const [n, k] = v.split(":").map(Number); M.elegirTalento(s, n, k); guardar(); },
    fragmento() {
      mensajeTienda = M.comprarFragmento(s) || "Tobías te entrega un Fragmento de Runa. Al tocarlo, se funde con tu arma.";
      guardar();
    },''')
a = rep(a, '''  /* ------------------------------------------------------------ combate */''', '''  /* ------------------------------------------------------------ combate */
  function empezar(log) {
    historial = [];
    nuevas = log || [];
    if (s.combate) objetivo = primerVivo();
    guardar();
  }''')
open("js/app.js", "w", encoding="utf-8").write(a)

# ================================================================ estilos
c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.3: talentos, eventos y comparacion */
.talento { color: #b9a3dc; }
.cambios { color: var(--hueso); }
.cambios .sube { color: #8cc9bf; }
.cambios .baja { color: #ff8f93; }
.aviso.malo { border-color: var(--granate); background: #3a2326; }
"""
open("css/estilos.css", "w", encoding="utf-8").write(c)
print("ui 0.3 ok")
