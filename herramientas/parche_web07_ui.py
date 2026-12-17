"""Pantallas web 0.7: cooperativo online por salas [crear, unirse, sala de espera, vista del invitado]
y el aviso de turno del companero en el combate del anfitrion."""
import sys


def abrir(ruta):
    return open(ruta, encoding="utf-8").read()


def rep(txt, viejo, nuevo, n=1):
    c = txt.count(viejo)
    if c != n:
        sys.exit(f"Ancla con {c} coincidencias (esperaba {n}):\n{viejo[:160]}")
    return txt.replace(viejo, nuevo)


u = abrir("js/ui.js")
u = rep(u, '''        ${boton("nueva", "Nueva partida", "Elige clase y dificultad", hayGuardado ? "" : "principal")}''',
        '''        ${boton("nueva", "Nueva partida", "Elige clase y dificultad", hayGuardado ? "" : "principal")}
        ${boton("online", "Cooperativo online", "Juega con otra persona desde su celular")}''')

# ---------------------------------------------------------------- combate del anfitrion: turno del companero
u = rep(u, '''      <nav class="acciones" aria-label="Acciones">
        ${boton("atacar", aturdido ? "Recuperarte" : "Atacar",''', '''      ${c.esperaCompa ? `<div class="espera-turno" role="status">
        <p>Turno de <b>${esc(s.compa.nom)}</b>: está eligiendo qué hacer.</p>
        ${boton("ia_compa", "Que juegue la IA este turno", "Si tu compañero no responde")}
        ${boton("equipo", "Equipo", "tus estadísticas")}
      </div>` : `<nav class="acciones" aria-label="Acciones">
        ${boton("atacar", aturdido ? "Recuperarte" : "Atacar",''')
u = rep(u, '''        ${boton("equipo", "Equipo", "tus estadísticas")}
      </nav>
      </div>`;
  }''', '''        ${boton("equipo", "Equipo", "tus estadísticas")}
      </nav>`}
      </div>`;
  }''')

# ---------------------------------------------------------------- pantallas online
u = rep(u, '''  /* ------------------------------------------------------------ MODO Y COMPANERO */''', '''  /* ------------------------------------------------------------ COOPERATIVO ONLINE */
  function campo(id, etiqueta, valor, extra = "") {
    return `<label class="campo"><span>${etiqueta}</span><input data-campo="${id}" value="${esc(valor || "")}" ${extra}></label>`;
  }
  function online(r) {
    return `<section class="relato">
      <h2>Cooperativo online</h2>
      <p class="cuerpo">Uno crea la sala y elige su héroe y la dificultad. El otro entra con el código de 4 letras y juega como su compañero desde su propio celular.</p>
      ${r.sinRed ? `<p class="aviso malo">Falta configurar Firebase: pega tu <b>firebaseConfig</b> en <b>js/firebase-config.js</b> y vuelve a subir la web.</p>` : ""}
      ${r.local ? '<p class="aviso">Modo de prueba: las salas solo se ven en otras pestañas de este mismo navegador.</p>' : ""}
      ${campo("nombre", "Tu nombre", r.nombre, 'maxlength="12" autocomplete="nickname"')}
      ${r.mensaje ? `<p class="aviso">${esc(r.mensaje)}</p>` : ""}
      <div class="pila">
        ${boton("crear_sala", "Crear una sala", "Tú eliges el héroe, la dificultad y decides fuera del combate", "principal", r.sinRed || r.conectando)}
        ${boton("ir_unirse", "Unirme con un código", "Juegas como el compañero de quien creó la sala", "", r.sinRed || r.conectando)}
        ${boton("portada", "Volver")}
      </div>
    </section>`;
  }
  function unirse(r) {
    const clases = M.CLASES.map((k) => {
      const info = M.COMPANEROS[k];
      return `<button class="boton clase compa${r.clase === k ? " elegida" : ""}" data-accion="clase_inv" data-valor="${k}" aria-pressed="${r.clase === k}">
        <h3>${NOMBRE_CLASE[k]}</h3>
        <span class="detalle"><span class="oro">${esc(info.hab)}:</span> ${esc(info.habTxt)}</span>
        <span class="detalle"><span class="oro">${esc(info.def)}:</span> ${esc(info.defTxt)}</span>
      </button>`;
    }).join("");
    return `<section class="relato">
      <h2>Unirme a una sala</h2>
      ${campo("codigo", "Código de la sala", r.codigo, 'maxlength="4" autocapitalize="characters" autocomplete="off" inputmode="text"')}
      ${campo("nombre", "Tu nombre", r.nombre, 'maxlength="12" autocomplete="nickname"')}
      <h3>Elige tu clase</h3>
      <div class="pila">${clases}</div>
      ${r.mensaje ? `<p class="aviso malo">${esc(r.mensaje)}</p>` : ""}
      ${boton("unirse", "Entrar a la sala", "", "principal", r.conectando)}
      ${boton("online", "Volver")}
    </section>`;
  }
  function salaAnfitrion(r) {
    const u = r.unido;
    return `<section class="relato">
      <h2>Tu sala</h2>
      <p class="codigo-sala" aria-label="Código de la sala">${esc(r.codigo)}</p>
      <p class="cuerpo">Pásale este código a tu compañero. Él lo escribe en <b>Cooperativo online → Unirme con un código</b>.</p>
      <div class="resumen"><div>Tu héroe<b>${NOMBRE_CLASE[r.clase]}</b></div><div>Dificultad<b>${esc(M.DIFICULTAD[r.dif].nombre)}</b></div><div>Compañero<b>${u ? esc(u.nombre) : "..."}</b></div></div>
      ${u ? `<p class="aviso">${esc(u.nombre)} se unió como ${NOMBRE_CLASE[u.clase]}.${r.invitadoPresente ? "" : " Ahora no está conectado."}</p>`
        : '<p class="tenue">Esperando a tu compañero...</p>'}
      <p class="cifra">Los enemigos tienen +60% de vida y +40% de ataque, como en el cooperativo con IA. Tú decides los cofres, la tienda y los eventos; tu compañero juega su turno en cada pelea.</p>
      ${boton("empezar_online", "Empezar la partida", u ? "" : "Primero tiene que unirse tu compañero", "principal", !u || !r.invitadoPresente)}
      ${boton("cerrar_sala", "Cerrar la sala")}
    </section>`;
  }
  function salaInvitado(r) {
    return `<section class="relato">
      <h2>Sala ${esc(r.codigo)}</h2>
      <p class="cuerpo">Estás dentro como ${NOMBRE_CLASE[r.clase]}. Esperando a que ${esc(r.anfitrion || "tu compañero")} empiece la partida...</p>
      ${r.anfitrionPresente === false ? '<p class="aviso malo">Quien creó la sala no está conectado.</p>' : ""}
      ${boton("salir_sala", "Salir de la sala")}
    </section>`;
  }

  const LUGAR = {
    intro_piso: "está leyendo la entrada del piso", contrato: "está leyendo el Tablón del Gremio", guardian: "está frente a la Cueva del Guardián",
    evento: "encontró algo en el pasillo", entre_hordas: "recupera el aliento en el pasillo", cofre: "está abriendo un cofre",
    tienda: "está con Tobías en su puesto", derrota: "cayó en la oscuridad de las Fauces", victoria_final: "derrotó a Ashkar",
  };
  /* El invitado ve la partida del anfitrion; solo actua en su turno de cada pelea */
  function vistaInvitado(s, r) {
    const k = s.compa;
    const banner = r.anfitrionPresente === false ? `<p class="aviso malo">${esc(r.anfitrion)} se desconectó. Si vuelve, la partida sigue donde quedó.</p>` : "";
    if (s.escena !== "combate" || !s.combate) {
      return `<section class="relato">
        <p class="tenue">Sala ${esc(r.codigo)} | Piso ${s.piso}${s.piso > 5 ? " del Abismo" : ""}</p>
        <h2>${esc(r.anfitrion)} ${LUGAR[s.escena] || "sigue su camino"}</h2>
        ${banner}
        <div class="resumen"><div>Tu vida<b>${k.vida}/${k.vidaMax}</b></div><div>Pociones<b>${s.pociones}</b></div><div>Oro del grupo<b class="oro">${s.oro}</b></div></div>
        <p class="cuerpo">Fuera del combate decide ${esc(r.anfitrion)}. Cuando empiece la próxima pelea, te toca.</p>
        <h3>Tu equipo</h3>
        <table class="tabla-equipo">
          <tr><td>${esc(k.arma.nombre)}</td><td>+${k.arma.dano} ataque</td></tr>
          <tr><td>${esc(k.casco.nombre)}</td><td>+${k.casco.def} defensa</td></tr>
          <tr><td>${esc(k.pechera.nombre)}</td><td>+${k.pechera.def} defensa</td></tr>
          <tr><td>${esc(k.botas.nombre)}</td><td>+${k.botas.def} defensa</td></tr>
          ${k.obj.map((cod, j) => `<tr><td>Objeto ${j + 1}: ${cod ? esc(M.objeto(cod).nombre) : '<span class="tenue">vacío</span>'}</td><td></td></tr>`).join("")}
          <tr><td>Ataque | Defensa | Crítico</td><td>${k.atk} | ${k.def} | ${k.crit}%</td></tr>
        </table>
        ${boton("salir_sala", "Salir de la sala")}
      </section>`;
    }
    const c = s.combate;
    const p = M.datosPiso(s);
    const t = M.textosCompa(s);
    const miTurno = c.esperaCompa && !k.caido && !r.enviado;
    const costoHab = window.MD_DATOS.tablas.cfg_coop_costo_hab;
    const costoDef = window.MD_DATOS.tablas.cfg_coop_costo_def;
    let botones;
    if (!miTurno) {
      botones = `<div class="espera-turno" role="status"><p>${k.caido ? `Estás caído: ${esc(r.anfitrion)} puede levantarte con una Poción.` : r.enviado ? "Enviado. Esperando la respuesta..." : `Turno de <b>${esc(r.anfitrion)}</b>.`}</p></div>`;
    } else {
      const hab = t.habQuien
        ? `${boton("compa_hab", `${esc(t.hab)}: a ${esc(r.anfitrion)}`, `${costoHab} de energía`, "", !M.puedeHabCompa(s), "heroe")}
           ${boton("compa_hab", `${esc(t.hab)}: a ti`, `${costoHab} de energía`, "", !M.puedeHabCompa(s), "yo")}`
        : boton("compa_hab", esc(t.hab), `${costoHab} de energía${t.habObjetivo ? " | a tu objetivo" : ""}`, "", !M.puedeHabCompa(s));
      botones = `<nav class="acciones" aria-label="Tus acciones">
        ${boton("compa_atacar", "Atacar", `a tu objetivo | +${k.gana} de energía`)}
        ${hab}
        ${boton("compa_def", esc(t.def), k.defCd > 0 ? `lista en ${k.defCd} turno${k.defCd > 1 ? "s" : ""}` : `${costoDef} de energía`, M.puedeDefCompa(s) ? "lista" : "", !M.puedeDefCompa(s))}
        ${boton("compa_pocion", `Poción ×${s.pociones}`, "Te cura la mitad de tu vida", "", s.pociones <= 0 || k.vida >= k.vidaMax)}
      </nav>`;
    }
    return `<header class="barra-piso">
        <h2>${esc(p.piso_nombre)}</h2>
        <span class="horda">${s.combate.extra ? "pelea extra" : `horda ${s.horda} de ${s.hordasTotal}`} | sala ${esc(r.codigo)}</span>
      </header>
      ${banner}
      <section class="horda-lista" aria-label="Enemigos">${c.enemigos.map((e, i) => enemigoHTML(s, e, i, r.objetivo)).join("")}</section>
      ${cronicaHTML(r.historial, [])}
      <div class="mando">
      ${heroeHTML(s, false).replace(`<h3>${NOMBRE_CLASE[s.clase]}</h3>`, `<h3>${esc(r.anfitrion)} | ${NOMBRE_CLASE[s.clase]}</h3>`).replace('aria-label="Tu héroe"', 'aria-label="Tu compañero"')}
      <section class="compa-panel yo${k.caido ? " caido" : ""}" aria-label="Tú">
        <span class="nombre">Tú: ${esc(k.nom)}</span>
        <span class="medidor-compa">${medidor(k.vida, k.vidaMax)}</span>
        <span class="cifra">${k.vida}/${k.vidaMax}</span>
        <span class="medidor-compa en">${medidor(k.en, k.enMax, "energia")}</span>
        <span class="cifra">${k.en}/${k.enMax}</span>
        <span class="estados">${[k.provoca > 0 ? `Provocando ${k.provoca}` : "", k.escudo > 0 ? `Escudo ${k.escudo}` : "", k.furia > 0 ? `Furia ${k.furia}` : "",
          k.marcaT > 0 && c.enemigos[k.marca] ? `Marca: ${c.enemigos[k.marca].nombre}` : ""].filter(Boolean).map(esc).join(" | ")}</span>
      </section>
      ${botones}
      </div>`;
  }

  /* ------------------------------------------------------------ MODO Y COMPANERO */''')
u = rep(u, '''    hojaPagina, cronicas, codice, logros, avisos, elegirModo, elegirCompa,''', '''    hojaPagina, cronicas, codice, logros, avisos, elegirModo, elegirCompa,
    online, unirse, salaAnfitrion, salaInvitado, vistaInvitado,''')
u = rep(u, '<p class="version">Versión web 0.6 |', '<p class="version">Versión web 0.7 |')
open("js/ui.js", "w", encoding="utf-8").write(u)

c = abrir("css/estilos.css")
c += """
/* ---------------------------------------------------------------- 0.7: cooperativo online */
.campo { display: grid; gap: 4px; }
.campo span { font-size: 0.8rem; color: var(--hueso-tenue); }
.campo input {
  min-height: 48px;
  padding: 0 var(--s3);
  background: var(--basalto);
  color: var(--hueso);
  border: 1px solid var(--veta);
  border-radius: 3px;
  font: inherit;
  font-size: 1.05rem;
}
.campo input:focus-visible { outline: 2px solid var(--oro); outline-offset: 1px; border-color: var(--oro); }
.campo input[data-campo=codigo] { text-transform: uppercase; letter-spacing: 0.3em; font-size: 1.4rem; text-align: center; }
.codigo-sala {
  margin: var(--s2) 0;
  font-family: "Grenze Gotisch", serif;
  font-size: 3.4rem;
  letter-spacing: 0.25em;
  text-align: center;
  color: var(--oro);
}
.espera-turno {
  display: grid;
  gap: var(--s2);
  padding: var(--s3);
  border: 1px dashed var(--veta);
  border-radius: 3px;
  background: var(--piedra);
}
.espera-turno p { margin: 0; }
.boton.clase.elegida { border-color: var(--oro); background: #3a3426; }
.compa-panel.yo { border-left-color: var(--oro); }
.compa-panel.yo .nombre { color: var(--oro); }
.compa-panel .medidor-compa.en .medidor { height: 6px; }
"""
open("css/estilos.css", "w", encoding="utf-8").write(c)
print("ui 0.7 ok")
