"""Pantallas web 0.6: bolsa de runas, equipo y pasivos del companero [pestana del taller y cofres]."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


u = abrir("js/ui.js")
u = rep(u, '    pocion: "poción", Rapidas: "Rápidas",', '''    pocion: "poción", Rapidas: "Rápidas", galeria: "galería", quitale: "quítale",''')

# ---------------------------------------------------------------- mochila con bolsa de runas
u = rep(u, '''    return `<table class="tabla-equipo">${filas}</table>`;
  }''', '''    return `<table class="tabla-equipo">${filas}<tr><td>Bolsa de runas: ${s.piedras || 0} Piedra${s.piedras === 1 ? "" : "s"} Rúnica${s.piedras === 1 ? "" : "s"}</td><td class="tenue">no ocupan ranura</td></tr></table>`;
  }

  /* Equipo y objetos del companero [hoja de Equipo y taller] */
  function equipoCompaHTML(s) {
    const k = s.compa;
    const fila = (p, u) => `<tr><td>${esc(k[p].nombre)}</td><td>+${p === "arma" ? k[p].dano : k[p].def} ${u}</td></tr>`;
    const obj = k.obj.map((cod, j) => {
      const o = cod && M.objeto(cod);
      return `<tr><td>Objeto ${j + 1}: ${o ? esc(o.nombre) : '<span class="tenue">vacío</span>'}${o ? `<span class="cifra" style="display:block">${esc(o.desc)}</span>` : ""}</td><td>${o ? "pasivo" : ""}</td></tr>`;
    }).join("");
    return `<table class="tabla-equipo">${fila("arma", "ataque")}${fila("casco", "defensa")}${fila("pechera", "defensa")}${fila("botas", "defensa")}${obj}</table>`;
  }''')
u = rep(u, '''      <p class="cifra">Te levanta con 25% de vida una vez por pelea si caes y él sigue en pie.</p>` : ""}''',
        '''      <p class="cifra">Te levanta con 25% de vida una vez por pelea si caes y él sigue en pie.</p>
      ${equipoCompaHTML(s)}
      <p class="cifra">Su equipo sale de los cofres; sus 2 objetos se los das en el Taller de Tobías.</p>` : ""}''')

# ---------------------------------------------------------------- cofre: equipo para el companero
u = rep(u, '''    } else if (it.clase === "equipo") {
      const actual = s[it.pieza];''', '''    } else if (it.clase === "equipo" && it.paraCompa) {
      const k = s.compa;
      const actual = k[it.pieza];
      const esArma = it.pieza === "arma";
      const vN = esArma ? it.item.dano : it.item.def;
      const vA = esArma ? actual.dano : actual.def;
      const u = esArma ? "ataque" : "defensa";
      const dif = vN - vA;
      decision = `<div class="comparar">
          <div class="nuevo"><span class="etiqueta">Para ${esc(k.nom)} [${esc(it.rz.nombre)}]</span><p>${esc(it.item.nombre)}</p><p class="${dif > 0 ? "mejor" : "peor"}">+${vN} ${u}</p></div>
          <div><span class="etiqueta">Lleva</span><p>${esc(actual.nombre)}</p><p>+${vA} ${u}</p></div>
        </div>
        <p class="cifra">Es de su clase: tú no puedes usarlo. El equipo de tu compañero no trae runas.</p>
        ${boton("cofre", `Dárselo a ${esc(k.nom)}`, dif >= 0 ? `+${dif} de ${u}` : `${dif} de ${u}`, dif > 0 ? "principal" : "", false, "equipar")}
        ${boton("cofre", `Desguazar por ${it.desguace} de oro`, "Tobías te lo compra en piezas", dif > 0 ? "" : "principal", false, "desguazar")}`;
    } else if (it.clase === "equipo") {
      const actual = s[it.pieza];''')

# ---------------------------------------------------------------- taller: piedras de la bolsa y pestana del companero
u = rep(u, '''    const tabs = [["recetas", "Recetas"], ["componentes", "Piezas"], ["mochila", "Mochila"], ["runas", "Runas"]]''',
        '''    const tabs = [["recetas", "Recetas"], ["componentes", "Piezas"], ["mochila", "Mochila"], ["runas", "Runas"]]
      .concat(s.compa ? [["compa", esc(s.compa.nom)]] : [])''')
u = rep(u, '''${p.estado === "tienes" ? "[la tienes]" :''', '''${p.bolsa ? "[en tu bolsa]" : p.estado === "tienes" ? "[la tienes]" :''')
u = rep(u, '''    } else {
      const piedras = s.inv.filter((x) => x && x.cod === "C_RUNA").length;
      cuerpo = `<p class="tobias">"Tráeme una Piedra Rúnica y repaso la runa de tu pieza. Cada pasada la sube un nivel, hasta el V. Oro no quiero."</p>
        <p class="cifra">Piedras Rúnicas en tu mochila: ${piedras}. Las sueltan Gorrash y los cofres épicos.</p>` +''', '''    } else if (seccion === "compa" && s.compa) {
      const k = s.compa;
      const libres = k.obj.filter((x) => !x).length;
      cuerpo = `<p class="cifra">${esc(k.nom)} lleva 2 objetos pasivos. Le sirven sus estadísticas y estos efectos: Colmillo Vampírico, Corazón Latente, Baluarte Enano, Relicario de la Orden y Piedra del Eco. No usa activos ni los pasivos que solo funcionan contigo.</p>
        ${equipoCompaHTML(s)}
        ${k.obj.map((cod, j) => cod ? boton("quitar_compa", `Quitarle ${esc(M.objeto(cod).nombre)}`, "Vuelve a tu mochila", "", !s.inv.some((x) => !x), j) : "").join("")}
        <h3>Darle de tu mochila</h3>` +
        (s.inv.some(Boolean) ? s.inv.map((slot, i) => {
          if (!slot) return "";
          const o = M.objeto(slot.cod);
          const sirve = M.sirveCompa(slot.cod);
          return boton("dar_compa", `${esc(o.nombre)}`, sirve ? (libres ? `${esc(o.desc)}${cambiosHTML(compararDar(s, i))}` : `${esc(k.nom)} ya lleva 2 objetos`) : "No le sirve: es un activo o solo funciona contigo", "", !sirve || !libres, i);
        }).join("") : '<p class="cifra">Tu mochila está vacía.</p>');
    } else {
      const piedras = s.piedras || 0;
      cuerpo = `<p class="tobias">"Tráeme una Piedra Rúnica y repaso la runa de tu pieza. Cada pasada la sube un nivel, hasta el V. Oro no quiero."</p>
        <p class="cifra">Piedras Rúnicas en tu bolsa: ${piedras}. Las sueltan Gorrash, el Guardián, los dragones del Abismo, los cofres de cada piso [a veces] y los cofres épicos.</p>` +''')
u = rep(u, '''  /* ------------------------------------------------------------ TALLER DE TOBIAS */''', '''  /* Cambio de estadisticas del companero si le das el objeto de la ranura i */
  function compararDar(s, i) {
    const k = s.compa;
    const copia = JSON.parse(JSON.stringify(s));
    M.darObjCompa(copia, i);
    return [["vidaMax", "Vida"], ["atk", "Ataque"], ["def", "Defensa"], ["crit", "Crítico"]]
      .filter(([x]) => copia.compa[x] !== k[x]).map(([x, n]) => ({ nombre: n, antes: k[x], despues: copia.compa[x] }));
  }

  /* ------------------------------------------------------------ TALLER DE TOBIAS */''')
u = rep(u, '<p class="version">Versión web 0.5.1 |', '<p class="version">Versión web 0.6 |')
open("js/ui.js", "w", encoding="utf-8").write(u)

a = abrir("js/app.js")
a = rep(a, """    grabar(v) {""", """    dar_compa(v) { mensajeTaller = M.darObjCompa(s, +v) || `${s.compa.nom} se guarda el objeto.`; guardar(); },
    quitar_compa(v) { mensajeTaller = M.quitarObjCompa(s, +v) || "Recuperas el objeto: vuelve a tu mochila."; guardar(); },
    grabar(v) {""")
open("js/app.js", "w", encoding="utf-8").write(a)

c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.6: pestana del companero en el taller */
.pestanas:not(.categorias) { grid-template-columns: repeat(auto-fit, minmax(68px, 1fr)); }
"""
open("css/estilos.css", "w", encoding="utf-8").write(c)
print("ui 0.6 ok")
