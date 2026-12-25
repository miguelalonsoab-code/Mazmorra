"""Web 0.13: pantallas de la Cazadora, la Runista y el Cantor. Se aplica sobre la 0.12 [ui.js, app.js, estilos.css, sw.js]."""
import sys
base = sys.argv[1]


class F:
    def __init__(self, n): self.p = f"{base}/{n}"; self.s = open(self.p).read()
    def rep(self, a, b, n=1):
        c = self.s.count(a)
        if c != n: raise SystemExit(f"{self.p}: esperaba {n} y hay {c}:\n{a[:200]}")
        self.s = self.s.replace(a, b)
    def fin(self): open(self.p, "w").write(self.s)


u = F("js/ui.js")
u.rep('''    vacio: "vacío", levantarias:''', '''    Montana: "Montaña", Senal: "Señal", senal: "señal", Senuelo: "Señuelo", senuelo: "señuelo", muneco: "muñeco",
    cancion: "canción", Cancion: "Canción", Circulo: "Círculo", circulo: "círculo", Relampago: "Relámpago", Prision: "Prisión",
    Requiem: "Réquiem", Detonacion: "Detonación", Ovacion: "Ovación", Compas: "Compás", compas: "compás", punteria: "puntería",
    pequena: "pequeña", anos: "años", manana: "mañana", ultima: "última", Ultima: "Última", buho: "búho", Pulmones: "Pulmones",
    Compania: "Compañía", cancionero: "cancionero", Dedicacion: "Dedicación", respiracion: "respiración", devocion: "devoción", atencion: "atención",
    vacio: "vacío", levantarias:''')
u.rep('const t = (txt) => String(txt).replace(RE_TILDES, (w) => TILDES[w]);',
      'const t = (txt) => String(txt).replace(RE_TILDES, (w) => TILDES[w])\n    .replace(/\\besta (atrapad|desarmad|aturdid|silenciad|agotad)/g, "está $1");')
u.rep('Alquimista: "Alquimista", Nigromante: "Nigromante" };', 'Alquimista: "Alquimista", Nigromante: "Nigromante",\n    Cazadora: "Cazadora", Runista: "Runista", Cantor: "Cantor de Guerra" };')
u.rep('Nigromante: "Nigromante renegado" };', 'Nigromante: "Nigromante renegado",\n    Cazadora: "Cazadora de las Fauces", Runista: "Runista de Valdren", Cantor: "Cantor de la compañía perdida" };')
u.rep('''    [/\\b(L|l)evantas\\b/g, "levanta"],''', '''    [/\\b(D|d)ejas\\b/g, "deja"], [/\\b(M|m)arcas a\\b/g, "marca a"], [/\\brompes\\b/g, "rompe"], [/\\b(G|g)rabas\\b/g, "graba"], [/\\bencierras\\b/g, "encierra"], [/\\brecoges\\b/g, "recoge"],
    [/\\b(L|l)evantas\\b/g, "levanta"],''')
u.rep('''      if (h.breb) est.push(''', '''      if (h.trampas) est.push(`${h.trampas} trampa${h.trampas > 1 ? "s" : ""}`);
      if (h.cancion) est.push(`${t(M.nombreCancion(h.cancion))} ${h.ritmo}`);
      if (h.breb) est.push(''')
u.rep('''  /* 0.11: el Saco de Almas del Nigromante */''', '''  /* 0.13: hoja generica para elegir una opcion de una habilidad */
  const hojaOpciones = (titulo, intro, filas, extra = "") => `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="${titulo}">
      <h3>${titulo}</h3>
      <p class="cifra">${intro}</p>
      ${extra}
      ${filas}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;

  /* 0.13: Cazadora. Cada trampa tiene su dibujo ASCII, como los sprites */
  const DIB_TRAMPA = { CEPO: ">v<", MINA: "(*)", ABROJOS: "xXx", RED: "#=#", ESCARCHA: "*.*", SENUELO: "\\\\o/" };
  function hojaTrampas(s) {
    const c = s.combate;
    const lleno = c.trampas.length >= M.trampasMax(s);
    const filas = M.trampasDisponibles(s).map((x) => boton("usar", `<span class="dib" aria-hidden="true">${esc(DIB_TRAMPA[x.id])}</span> ${esc(x.nombre)}`,
      x.ok ? esc(x.txt) : `se aprende con la Activa 1 en rango ${x.rango}`, "", !x.ok, `habilidad:${x.id}`)).join("");
    return hojaOpciones("Poner Trampa", `Salta una por turno, la más vieja, antes de que la horda ataque. Tienes ${c.trampas.length} de ${M.trampasMax(s)}${lleno ? ": si pones otra, recoges la más vieja" : ""}. Cuesta ${s.costoHab} de energía.`, filas);
  }

  /* 0.13: Runista. Los glifos se dibujan con trazos para que se vean en cualquier celular */
  const TRAZO = { F: "M15 3 L6 12 L15 21", H: "M12 2 L12 22", T: "M8 2 L8 22 M8 6 L17 12 L8 18" };
  const glifo = (k) => `<svg class="glifo gl-${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${TRAZO[k]}"/></svg>`;
  const QUE_RUNA = {
    F: () => `quema a la horda | en la tablilla: +${M.cfg("runa_fuego")}% de daño`,
    H: () => `escarcha a la horda | en la tablilla: -${M.cfg("runa_hielo")}% de daño recibido`,
    T: () => `salta a otro enemigo por la mitad | en la tablilla: +${M.cfg("runa_trueno")}% de crítico`,
  };
  function tablillaHTML(s) {
    const max = M.tablillaMax(s);
    const huecos = Array.from({ length: max }, (_, i) => `<span class="hueco${s.tablilla[i] ? "" : " vacio"}${i < 2 && s.tablilla.length >= 2 ? " prox" : ""}">${s.tablilla[i] ? glifo(s.tablilla[i]) : ""}</span>`).join("");
    const sig = s.tablilla.length >= 2 ? `Conjuro listo: ${esc(M.CONJUROS[M.claveConjuro(s)].nombre)}` : `Graba ${2 - s.tablilla.length} runa${s.tablilla.length ? "" : "s"} para un conjuro`;
    return `<div class="tablilla" role="img" aria-label="Tablilla: ${s.tablilla.map((k) => M.RUNAS_R[k]).join(", ") || "vacía"}"><span class="huecos">${huecos}</span><span class="cifra">${sig}</span></div>`;
  }
  function hojaRunas(s) {
    const max = M.tablillaMax(s);
    const filas = ["F", "H", "T"].map((k) => {
      const q = s.tablilla.concat([k]).slice(-max);
      const cj = q.length >= 2 ? `Siguiente conjuro: ${esc(M.CONJUROS[q.slice(0, 2).sort().join("")].nombre)}` : "Primera runa";
      return boton("usar", `${glifo(k)} Runa de ${M.RUNAS_R[k]}`, `${QUE_RUNA[k]()}. <b>${cj}</b>`, "", false, `habilidad:${k}`);
    }).join("");
    return hojaOpciones("Grabar Runa", `Golpeas al objetivo y guardas la runa. El conjuro usa las dos más viejas${s.tablilla.length >= max ? "; la tablilla está llena, así que la más vieja se borra" : ""}. Cuesta ${s.costoHab} de energía.`, filas, tablillaHTML(s));
  }
  function hojaCirculo(s) {
    const filas = ["F", "H", "T"].map((k) => { const n = M.contarRuna(s, k);
      return boton("usar", `${glifo(k)} Círculo de ${M.RUNAS_R[k]}`, n ? esc(M.textoCirculo(s, k)) : "no tienes esa runa", "", !n, `hab3:${k}`); }).join("");
    return hojaOpciones("Círculo Rúnico", `Gasta una runa de tu tablilla y la dibuja en el suelo ${M.cfg("circulo_turnos") + s.tal.circdur} turnos. Solo puede haber un círculo tuyo. Cuesta ${s.costoA3} de energía.`, filas, tablillaHTML(s));
  }

  /* 0.13: Cantor. El Ritmo se ve como barras que crecen */
  const ritmoHTML = (n) => `<span class="ritmo" role="img" aria-label="Ritmo ${n} de ${M.cfg("ritmo_max")}">${Array.from({ length: M.cfg("ritmo_max") }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</span>`;
  function cancionHTML(s) {
    const c = s.combate;
    return `<div class="cancion">${ritmoHTML(c.ritmo)}<span class="cifra"><b>${esc(M.nombreCancion(s.cancion))}</b>: ${esc(M.textoCancion(s, s.cancion))}${c.cancion2 && s.tal.dueto ? ` | a la mitad: ${esc(M.nombreCancion(c.cancion2))}` : ""}</span></div>`;
  }
  function hojaCanciones(s) {
    const filas = M.cancionesDisponibles(s).map((x) => boton("usar", `${esc(x.nombre)}${x.suena ? " [suena ahora]" : ""}`,
      x.ok ? `${esc(x.txt)}${x.suena ? ` | repetirla da ${M.cfg("entonar_ritmo")} de Ritmo` : ""}` : `se aprende con la Activa 1 en rango ${x.rango}`, x.suena ? "lista" : "", !x.ok, `habilidad:${x.id}`)).join("");
    return hojaOpciones("Entonar", `Golpeas a toda la horda y eliges la canción. Cambiarla deja el Ritmo a la mitad. Los números son con tu Ritmo de ahora. Cuesta ${s.costoHab} de energía.`, filas, cancionHTML(s));
  }

  /* 0.13: lo que hay en el suelo, entre la horda y tu grupo: trampas y circulos */
  function sueloHTML(s) {
    const piezas = [];
    for (let i = 0; i < M.nGrupo(s); i++) {
      const hc = M.combateDe(s, i);
      (hc.trampas || []).forEach((id, k) => piezas.push(`<span class="trampa${k ? "" : " sigue"}"><span class="dib" aria-hidden="true">${esc(DIB_TRAMPA[id])}</span> ${esc(M.nombreTrampa(id))}</span>`));
      if (hc.circulo) piezas.push(`<span class="circulo gl-${hc.circulo.k}">${glifo(hc.circulo.k)} Círculo de ${M.RUNAS_R[hc.circulo.k]} <b>${hc.circulo.t}</b></span>`);
    }
    return piezas.length ? `<div class="suelo" aria-label="En el suelo">${piezas.join("")}</div>` : "";
  }

  /* 0.11: el Saco de Almas del Nigromante */''')
u.rep('''    if (c.hordaSil > 0) ch.push(''', '''    if (c.abrojos > 0) ch.push(["sangrado", "Abrojos", `pega ${M.cfg("abrojos")}% menos, ${c.abrojos} turno${c.abrojos > 1 ? "s" : ""}`]);
    if (c.hordaSil > 0) ch.push(''')
u.rep('''    if (e.desarme > 0) etq.push("desarmado");''', '''    if (e.desarme > 0) etq.push("desarmado");
    if (e.atrapado > 0) etq.push("atrapado: no ataca");
    if (e.marca > 0) etq.push(`marcado: +${e.marcaP}% de daño, ${e.marca} turno${e.marca > 1 ? "s" : ""}`);''')
u.rep('''${i === objetivo && !caido ? " objetivo" : ""}" data-accion="objetivo"''', '''${i === objetivo && !caido ? " objetivo" : ""}${e.marca > 0 && !caido ? " marcado" : ""}${e.atrapado > 0 && !caido ? " atrapado" : ""}" data-accion="objetivo"''')
u.rep('''    if (s.clase === "Nigromante") est.push(s.almas''', '''    if (c && c.contra > 0) est.push(`Contrapunto ${c.contra}`);
    if (c && c.himnoFin > 0) est.push(`Himno final ${c.himnoFin}`);
    if (c && c.critSeguro) est.push("Próximo golpe crítico");
    if (s.clase === "Nigromante") est.push(s.almas''')
u.rep('''      <span class="estados">${esc(est.join(" | "))}</span>
    </section>`;
  }

  function combate(''', '''      ${s.clase === "Runista" ? tablillaHTML(s) : ""}
      ${c && s.clase === "Cantor" ? cancionHTML(s) : ""}
      <span class="estados">${esc(est.join(" | "))}</span>
    </section>`;
  }

  function combate(''')
u.rep('''      ${espectrosHTML(s)}
      ${heroeHTML(s, golpeado)}''', '''      ${sueloHTML(s)}
      ${espectrosHTML(s)}
      ${heroeHTML(s, golpeado)}''')
u.rep('["Nigromante", "Arsenal del Nigromante"], ["ACC"', '["Nigromante", "Arsenal del Nigromante"],\n    ["Cazadora", "Arsenal de la Cazadora"], ["Runista", "Arsenal de la Runista"], ["Cantor", "Arsenal del Cantor"], ["ACC"')
u.rep("espera, grupoHTML, enTercera,", "espera, grupoHTML, enTercera, hojaTrampas, hojaRunas, hojaCirculo, hojaCanciones,")
u.rep("Versión web 0.12 | datos", "Versión web 0.13 | datos")
u.fin()

a = F("js/app.js")
a.rep('Nigromante: "Nigromante" };', 'Nigromante: "Nigromante",\n      Cazadora: "Cazadora", Runista: "Runista", Cantor: "Cantor de Guerra" };')
a.rep('''      else if (hoja === "desc" && s.combate)''', '''      else if (hoja === "trampas" && s.combate) html += UI.hojaTrampas(s);
      else if (hoja === "runas" && s.combate) html += UI.hojaRunas(s);
      else if (hoja === "circulo" && s.combate) html += UI.hojaCirculo(s);
      else if (hoja === "canciones" && s.combate) html += UI.hojaCanciones(s);
      else if (hoja === "desc" && s.combate)''')
a.rep('''      if (s.clase === "Nigromante") { hoja = "almas"; return; }''', '''      const h1 = { Nigromante: "almas", Cazadora: "trampas", Runista: "runas", Cantor: "canciones" }[s.clase];
      if (h1) { hoja = h1; return; }''')
a.rep('''    hab3(v, directo) { if (!directo && mostrarDescripcion("hab3")) return; jugar("hab3"); return true; },''', '''    hab3(v, directo) {
      if (!directo && mostrarDescripcion("hab3")) return;
      if (s.clase === "Runista") { hoja = "circulo"; return; }
      jugar("hab3"); return true;
    },''')
a.rep('const VERSION_RED = "0.12";', 'const VERSION_RED = "0.13";')
# 0.13: el anfitrion confirma cada accion [ack]. Antes, una accion que no gasta turno dejaba esperando 6 segundos al invitado
a.rep('''    if (txt + log === ultimoPublicado) return;
    ultimoPublicado = txt + log;''', '''    const ack = JSON.stringify(ultimas);
    if (txt + log + ack === ultimoPublicado) return;
    ultimoPublicado = txt + log + ack;''')
a.rep('''anfitrion: campos.nombre || "Anfitrión", hora''', '''ack, anfitrion: campos.nombre || "Anfitrión", hora''')
a.rep('''        if (!s.combate || s.combate.turnoDe !== i || typeof args[0] !== "string") return;''', '''        if (!s.combate || s.combate.turnoDe !== i || typeof args[0] !== "string") { publicar(); return; }''')
a.rep('''    if (!c || c.turnoDe !== yo || c.idTurno !== enviado) enviado = false;''', '''    let ack = {};
    try { ack = JSON.parse(v.ack || "{}"); } catch (e) { ack = {}; }
    if (!c || c.turnoDe !== yo || c.idTurno !== enviado || (ack[uid] || 0) >= idAccion) enviado = false;''')
a.fin()

w = F("sw.js"); w.rep('"mazmorra-web-0.12"', '"mazmorra-web-0.13"'); w.fin()
c = F("css/estilos.css")
c.s += '''
/* ---------------------------------------------------------------- 0.13: Cazadora, Runista y Cantor */
.flota.fx-trampa { color: #d9b47a; }
.dib { font-family: var(--mono); color: var(--oro); white-space: pre; }
/* El suelo: lo que esta puesto entre la horda y tu grupo */
.suelo { display: flex; flex-wrap: wrap; gap: 6px; }
.suelo > span {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 3px 8px;
  background: rgba(0, 0, 0, 0.25);
  border-bottom: 2px solid #7a6238;
  font-size: 0.8rem;
}
.suelo .trampa.sigue { border-bottom-color: var(--oro); }
.suelo .trampa:not(.sigue) { opacity: 0.75; }
.suelo .circulo { border-bottom-color: currentColor; }
.glifo { width: 1.15em; height: 1.15em; flex: none; vertical-align: -0.2em; }
.glifo path { fill: none; stroke: currentColor; stroke-width: 3; stroke-linecap: square; stroke-linejoin: miter; }
.gl-F { color: #ff9d57; }
.gl-H { color: #9fd6ee; }
.gl-T { color: #e9dd7a; }
.tablilla, .cancion { display: flex; align-items: center; gap: var(--s2); margin-top: 6px; }
.tablilla .huecos { display: inline-flex; gap: 3px; padding: 3px; background: #15191f; border: 1px solid var(--veta); }
.tablilla .hueco { display: grid; place-items: center; width: 26px; height: 28px; background: var(--piedra-alta, #38424e); font-size: 1.05rem; }
.tablilla .hueco.vacio { background: transparent; outline: 1px dashed var(--veta); outline-offset: -3px; }
.tablilla .hueco.prox { box-shadow: 0 -2px 0 var(--oro) inset; }
.ritmo { display: inline-flex; align-items: flex-end; gap: 3px; height: 22px; }
.ritmo i { width: 6px; background: var(--veta); }
.ritmo i:nth-child(1) { height: 36%; } .ritmo i:nth-child(2) { height: 52%; } .ritmo i:nth-child(3) { height: 68%; }
.ritmo i:nth-child(4) { height: 84%; } .ritmo i:nth-child(5) { height: 100%; }
.ritmo i.on { background: var(--oro); }
.hoja .tablilla, .hoja .cancion { margin-bottom: var(--s2); }
/* Enemigo marcado: una mira en las esquinas; atrapado: el sprite se queda en el suelo */
.enemigo.marcado .sprite { outline: 2px dashed #e8785a; outline-offset: 3px; }
.enemigo.atrapado .sprite { opacity: 0.65; }
.enemigo.atrapado { border-bottom: 3px double #d9b47a; }
@media (prefers-reduced-motion: no-preference) {
  .ritmo i.on { transition: background 200ms ease; }
}
'''
c.fin()
print("OK ui 0.13")
