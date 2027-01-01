/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon - pantallas.
 * Cada escena del motor tiene su funcion de dibujo. Los botones llevan data-accion
 * y app.js decide que hacer con cada uno.
 */
(function () {
  "use strict";
  const M = window.MD_MOTOR;

  /* Los datos vienen del .bat, que solo admite ASCII. Aqui se devuelven las tildes. */
  const TILDES = {
    tio: "tío", mama: "mamá", acercaria: "acercaría", rapido: "rápido", estan: "están", Bebela: "Bébela", Tomalo: "Tómalo", persiguelos: "persíguelos", Aprovechalos: "Aprovéchalos",
    Desafio: "Desafío", Punalada: "Puñalada", Chaman: "Chamán", Ladron: "Ladrón", Galerias: "Galerías", Dragon: "Dragón", DRAGON: "DRAGÓN",
    Picaro: "Pícaro", Paladin: "Paladín", Caida: "Caída", pequeno: "pequeño", Pocion: "Poción",
    Pociones: "Pociones", Antidoto: "Antídoto",  Baculo: "Báculo", Comun: "Común",
    Epico: "Épico", Mana: "Maná", energia: "energía", dano: "daño", Dano: "Daño", critico: "crítico",
    Critico: "Crítico", Evasion: "Evasión", Egida: "Égida", Ultimo: "Último", Bastion: "Bastión",
    mas: "más", Mas: "Más", todavia: "todavía", proximo: "próximo", Tobias: "Tobías", aqui: "aquí",
    tambien: "también", despues: "después", gritaran: "gritarán", escupira: "escupirá", Jubon: "Jubón",
    Tunica: "Túnica", Fragil: "Frágil", Criticos: "Críticos",
    alli: "allí", Dificil: "Difícil", dificil: "difícil",

    jamas: "jamás", ultimo: "último", rapido: "rápido", Rapido: "Rápido",
    Vampirico: "Vampírico", Antidotos: "Antídotos", Pociones: "Pociones", Runica: "Rúnica", Runicas: "Rúnicas", Runico: "Rúnico", Guardian: "Guardián",
    Polvora: "Pólvora", Purificacion: "Purificación", Caliz: "Cáliz", Renovacion: "Renovación", Talisman: "Talismán",
    Concentracion: "Concentración", Cinturon: "Cinturón", Titan: "Titán", Corazon: "Corazón", Agiles: "Ágiles",
    elites: "élites", elite: "élite", Elite: "Élite", maxima: "máxima", Energia: "Energía", Ira: "Ira",
    Igneo: "Ígneo", Lucidez: "Lucidez", Sabiduria: "Sabiduría", Regeneracion: "Regeneración",
    pocion: "poción", Rapidas: "Rápidas", galeria: "galería", quitale: "quítale", baculo: "báculo", senala: "señala", haceis: "hacéis", Os: "Os", os: "os",
    Tunel: "Túnel", compania: "compañía", atacara: "atacará", Companero: "Compañero", companero: "compañero", Seraphine: "Seraphine", Cronicas: "Crónicas", Codice: "Códice", Abisal: "Abisal",
    Excavacion: "Excavación", montana: "montaña", runico: "rúnico", supersticion: "superstición", dia: "día",
    Pagina: "Página", pagina: "página", heroe: "héroe", Matadragones: "Matadragones", Durgan: "Durgan", Devocion: "Devoción", Maxima: "Máxima", basicos: "básicos",
    sobrevivirias: "sobrevivirías", Cuidate: "Cuídate", ahi: "ahí", Bebela: "Bébela", Mimic: "Mímico",
    Acido: "Ácido", acido: "ácido", Tonico: "Tónico", Halcon: "Halcón", Destilacion: "Destilación", Catalizador: "Catalizador",
    Reaccion: "Reacción", Formula: "Fórmula", Volatil: "Volátil", detono: "detonó", mama: "mamá", guarde: "guardé",
    acumulacion: "acumulación", acumulaciones: "acumulaciones", vacias: "vacías", Transmutacion: "Transmutación",
    Rapidas: "Rápidas", Mezcla: "Mezcla", bebeis: "bebéis", Todavia: "Todavía",
    Guadana: "Guadaña", Raida: "Raída", Tunica: "Túnica", Baston: "Bastón", Legion: "Legión",
    Montana: "Montaña", Senal: "Señal", senal: "señal", Senuelo: "Señuelo", senuelo: "señuelo", muneco: "muñeco",
    cancion: "canción", Cancion: "Canción", Circulo: "Círculo", circulo: "círculo", Relampago: "Relámpago", Prision: "Prisión",
    Requiem: "Réquiem", Detonacion: "Detonación", Ovacion: "Ovación", Compas: "Compás", compas: "compás", punteria: "puntería",
    pequena: "pequeña", anos: "años", manana: "mañana", ultima: "última", Ultima: "Última", buho: "búho", Pulmones: "Pulmones",
    Compania: "Compañía", cancionero: "cancionero", Dedicacion: "Dedicación", respiracion: "respiración", devocion: "devoción", atencion: "atención",
    vacio: "vacío", levantarias: "levantarías", haria: "haría",
    volvera: "volverá", empezo: "empezó", Vacios: "Vacíos", unico: "único", formula: "fórmula", pedia: "pedía", punado: "puñado", compartias: "compartías", decia: "decía", oyo: "oyó", dormia: "dormía", dragon: "dragón", frio: "frío",
    servia: "servía", Cerre: "Cerré", encontro: "encontró", extranas: "extrañas", lucido: "lúcido", miraran: "mirarán",

  };
  const RE_TILDES = new RegExp("\\b(" + Object.keys(TILDES).join("|") + ")\\b", "g");
  const t = (txt) => String(txt).replace(RE_TILDES, (w) => TILDES[w])
    .replace(/\besta (atrapad|desarmad|aturdid|silenciad|agotad|vací)/g, "está $1")
    /* 0.31: tildes que dependen de la frase */
    .replace(/\by tu le pusiste/g, "y tú le pusiste").replace(/\bTu pones/g, "Tú pones").replace(/la de el también/g, "la de él también").replace(/decía como volver/g, "decía cómo volver").replace(/Entonces si servía/g, "Entonces sí servía").replace(/a quien esperar/g, "a quién esperar").replace(/Ahora si puede/g, "Ahora sí puede").replace(/Olvidas como se/g, "Olvidas cómo se").replace(/recuerdas como se/g, "recuerdas cómo se").replace(/"Nell, eres tu\?"/g, "\"Nell, ¿eres tú?\"")
    /* 0.30: la rareza concuerda con la pieza: Guadaña Épica, Botas Raras. El nombre guardado no cambia */
    .replace(/\b(Guadaña|Hacha|Armadura|Poción) (\[?)(Rar|Épic|Legendari)o\b/g, "$1 $2$3a").replace(/\b(Dagas Gemelas|Botas|Pociones) (\[?)(Rar|Épic|Legendari)o\b/g, "$1 $2$3as").replace(/\b(Elixires|Antídotos) (\[?)(Rar|Épic|Legendari)o\b/g, "$1 $2$3os").replace(/\b(Dagas Gemelas|Botas|Pociones|Elixires|Antídotos) (\[?)Común/g, "$1 $2Comunes");
  const esc = (txt) => t(txt).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const NOMBRE_CLASE = { Guerrero: "Guerrero", Mago: "Mago", Picaro: "Pícaro", Paladin: "Paladín", Berserker: "Berserker", Alquimista: "Alquimista", Nigromante: "Nigromante",
    Cazadora: "Cazadora", Runista: "Runista", Cantor: "Cantor de Guerra" };
  const NOMBRE_HEROE = { Guerrero: "Guerrero de la compañía", Mago: "Aprendiz de la Academia", Picaro: "Pícaro del puerto",
    Paladin: "Paladín del Alba", Berserker: "Berserker del norte", Alquimista: "Alquimista del puerto", Nigromante: "Nigromante renegado",
    Cazadora: "Cazadora de las Fauces", Runista: "Runista de Valdren", Cantor: "Cantor de la compañía perdida" };
  const INTRO_PISO = {
    1: "Los túneles donde los mineros de Valdren cantaban al picar. Ahora solo se oyen goblins.",
    2: "Borin enterró aquí a los suyos. El Culto de la Ceniza no los deja descansar.",
    3: "Los tronos de los generales enanos.", /* 0.44: el resto lo dice quien este sentado: M.reyDe(s).intro */
    4: "La guardia real sigue haciendo la ronda, aunque ya no recuerda a quién protege.",
    5: "El calor te seca los ojos. Al fondo, algo enorme respira.",
  };
  const SPRITE_PUERTA = ["   .-~~~~~~~~~-.   ", " .~ o  (@) o  o~. ", "(  (o)  o  (o)   )", "/_~\\_~~_~~~_~~_/~\\"];
  const SPRITE_DRAGON = ["   __      __    ", " _/  \\____/  \\_  ", "<_   (o)(o)   _> ", "  \\__/VVVV\\__/   "];
  const SPRITE_PORTADA = [
    "        /\\                 /\\        ",
    "       /  \\_____     _____/  \\       ",
    "      /   /     \\___/     \\   \\      ",
    "     |   |   (o)     (o)   |   |     ",
    "      \\   \\      VVV      /   /      ",
    "       \\___\\_____/ \\_____/___/       ",
  ];

  const medidor = (v, max, tipo = "") =>
    `<div class="medidor ${tipo}" role="meter" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.max(0, v)}"><span style="width:${Math.max(0, Math.min(100, (v / max) * 100))}%"></span></div>`;
  const pre = (lineas, vivo = true) => `<pre class="sprite${vivo ? " vivo" : ""}" aria-hidden="true">${lineas.map(esc).join("\n")}</pre>`;
  /* 0.15: hueco que MD_ESCENA.retratos llena con el dibujo de la clase */
  /* 0.41: la clase con el aspecto que lleva puesto en este celular */
  const vestido = (c) => (M.llevaAspecto(c) ? `${c}|0000||1` : c);
  const faltaAspecto = (k) => (!M.completo() ? "Con el juego completo" : M.ASPECTOS[k].reto ? "Vence a Ashkar en Difícil con este héroe" : !M.completo() ? "Con el juego completo" : `Vence a Ashkar con ${{ Guerrero: "el Guerrero", Mago: "el Mago", Picaro: "el Pícaro" }[k]}`);
  /* dos botones con el dibujo de cada uno. h: el heroe en partida, para verlo con su equipo */
  function selectorAspecto(k, h = null) {
    const x = M.ASPECTOS[k]; if (!x) return ""; const va = h ? !!h.asp : M.llevaAspecto(k), tiene = M.tieneAspecto(k), eq = h ? M.aspecto({ ...h, asp: 0 }) : "0000", con = eq.includes("|") ? `${eq}|1` : `${eq}||1`;
    const b = (v, dib, nom, det) => `<button class="boton aspecto${(v === 1) === va ? " elegida" : ""}${v && !tiene ? " cerrado" : ""}" data-accion="aspecto" data-valor="${k}:${v}" aria-pressed="${(v === 1) === va}">${retrato(`${k}|${dib}`, "amplio")}<span class="nom">${nom}</span>${det ? `<span class="detalle">${det}</span>` : ""}</button>`;
    return `<div class="aspectos" role="group" aria-label="Aspecto">${b(0, eq, "De siempre", "")}${b(1, con, esc(x.nombre), tiene ? "" : esc(faltaAspecto(k)))}</div>`;
  }
  const retrato = (c, extra = "") => (graficos() === "texto" ? "" : `<span class="retrato ${extra}${(M.coleccion().hazanas || {}).PUERTA ? " sellado" : ""}" data-retrato="${c}" aria-hidden="true"></span>`);
  const boton = (accion, titulo, detalle = "", extra = "", desactivado = false, valor = "") =>
    `<button class="boton ${extra}" data-accion="${accion}"${valor !== "" ? ` data-valor="${valor}"` : ""}${desactivado ? " disabled" : ""}>${titulo}${detalle ? `<span class="detalle">${detalle}</span>` : ""}</button>`;

  /* ------------------------------------------------------------ GRUPO [0.12]
   * ctx: { yo, mando, online, enviado, anfitrion } lo arma app.js. mando = puede decidir por el grupo
   * [solitario o quien creo la sala]. Las lineas de la cronica que hablan de otro heroe se pasan
   * a tercera persona y llevan su nombre. */
  const CTX0 = { yo: 0, mando: true, online: false };
  const nomHeroe = (h, i) => h.nom || (i === 0 ? "Tú" : NOMBRE_CLASE[h.clase]);
  const TERCERA = [
    [/\bte niegas\b/g, "se niega"], [/\bTe curas\b/g, "se cura"], [/\bte regeneras\b/g, "se regenera"],
    [/\bponerte\b/g, "ponerse"], [/\baturdirte\b/g, "aturdirlo"], [/\benvenenarte\b/g, "envenenarlo"],
    [/\btodos te atacan a ti\b/g, "todos le atacan a él"], [/\bcontigo\b/g, "con él"],
    [/\bLe das\b/g, "le da"], [/\bEstas\b/g, "está"], [/\bestas\b/g, "está"], [/\beres\b/g, "es"],
    [/\bCaes\b/g, "cae"], [/\bvuelves\b/g, "vuelve"],
    [/\b(G|g)olpeas\b/g, "golpea"], [/\b(E|e)squivas\b/g, "esquiva"], [/\bcontraatacas\b/g, "contraataca"],
    [/\b(F|f)allas\b/g, "falla"], [/\b(R|r)ecuperas\b/g, "recupera"], [/\b(B|b)ebes\b/g, "bebe"],
    [/\bpierdes\b/g, "pierde"], [/\bquedas\b/g, "queda"], [/\beliminas\b/g, "elimina"], [/\bpagas\b/g, "paga"],
    [/\bhundes\b/g, "hunde"], [/\batraviesas\b/g, "atraviesa"], [/\barrancas\b/g, "arranca"], [/\b(L|l)anzas\b/g, "lanza"],
    [/\bsueltas\b/g, "suelta"], [/\bvacias\b/g, "vacía"], [/\bretas\b/g, "reta"], [/\bganas\b/g, "gana"],
    [/\bhaces\b/g, "hace"], [/\brecibes\b/g, "recibe"], [/\b(G|g)uardas\b/g, "guarda"], [/\brobas\b/g, "roba"],
    [/\b(D|d)ejas\b/g, "deja"], [/\b(M|m)arcas a\b/g, "marca a"], [/\brompes\b/g, "rompe"], [/\b(G|g)rabas\b/g, "graba"], [/\bencierras\b/g, "encierra"], [/\brecoges\b/g, "recoge"],
    [/\b(L|l)evantas\b/g, "levanta"], [/\bgastas\b/g, "gasta"], [/\bcuras\b/g, "cura"],
    [/\bte\b/g, "le"], [/\bTe\b/g, "Le"], [/\btus\b/g, "sus"], [/\bTus\b/g, "Sus"], [/\btu\b/g, "su"], [/\bTu\b/g, "Su"], [/\bti\b/g, "él"],
  ];
  function enTercera(m) {
    let r = String(m);
    TERCERA.forEach(([re, x]) => { r = r.replace(re, x); });
    return r;
  }
  /* Una linea de la cronica: si habla de otro heroe, con su nombre delante */
  function lineaCronica(l, ctx, grupo, extra = "") {
    if (l.t === "jugada" || l.h === undefined || !grupo || grupo.length < 2 || l.h === ctx.yo) return `<div class="linea t-${l.t}"${extra}>${esc(l.m)}</div>`;
    const h = grupo[l.h];
    const quien = h ? `<span class="quien h${l.h}">${esc(nomHeroe(h, l.h))}</span> ` : "";
    return `<div class="linea t-${l.t} de-otro"${extra}>${quien}${esc(enTercera(l.m))}</div>`;
  }
  /* Panel compacto de los demas heroes [en pelea y fuera] */
  function grupoHTML(s, ctx, golpeados = []) {
    const g = M.grupo(s);
    if (g.length < 2) return "";
    const fichas = g.filter((h) => h.i !== ctx.yo).map((h) => {
      const est = [];
      if (h.caido) est.push("caído");
      if (h.ausente) est.push("desconectado: juega la IA");
      if (h.aturdido) est.push("aturdido");
      if (h.silenciado) est.push("silenciado");
      if (h.veneno) est.push(`veneno x${h.veneno}`);
      if (h.desafio) est.push("desafía a la horda");
      if (h.espectros) est.push(`${h.espectros} espectro${h.espectros > 1 ? "s" : ""}`);
      if (h.trampas) est.push(`${h.trampas} trampa${h.trampas > 1 ? "s" : ""}`);
      if (h.cancion) est.push(`${t(M.nombreCancion(h.cancion))} ${h.ritmo}`);
      if (h.breb) est.push(`${nombreBreb(h.breb.tipo)} ${h.breb.t}`);
      if (!s.combate && h.listo) est.push("listo");
      const en = h.clase === "Berserker" ? "ira" : "energía";
      return `<li><button class="ficha h${h.i}${h.marco ? " dorado" : ""}${h.turno ? " su-turno" : ""}${h.caido ? " caido" : ""}${golpeados.includes(h.i) ? " golpeado" : ""}" data-heroe="${h.i}" data-accion="ficha" data-valor="${h.i}" aria-label="${esc(nomHeroe(h, h.i))}, ${h.vida} de ${h.vidaMax} de vida${est.length ? ", " + esc(est.join(", ")) : ""}. Ver su equipo">
        <span class="nombre">${esc(nomHeroe(h, h.i))}<span class="tenue"> ${NOMBRE_CLASE[h.clase]}${h.control === "ia" && !h.ausente ? " | IA" : ""}</span></span>
        ${h.turno ? '<span class="turno-marca">su turno</span>' : ""}
        <span class="barra-vida" title="Vida">${medidor(h.vida, h.vidaMax)}</span><span class="cifra">${h.vida}/${h.vidaMax}</span>
        <span class="barra-en" title="${en}">${medidor(h.energia, h.energiaMax, "energia")}</span>
        <span class="estados">${esc(est.join(" | "))}</span>
      </button></li>`;
    }).join("");
    return `<ul class="grupo${s.combate ? " compacto" : ""}" aria-label="Tu grupo">${fichas}</ul>`;
  }
  /* "Esperando a..." cuando le toca decidir a otro */
  const esperaMando = (ctx, que) => `<p class="aviso espera-mando" role="status">${esc(ctx.anfitrion || "Quien creó la sala")} ${que}.</p>`;

  const hechas = () => Object.keys(M.HAZANAS).filter((k) => (M.coleccion().hazanas || {})[k]).length;
  /* 0.30: hazanas. Las ganadas se tocan para lucir su titulo */
  function hazanasHTML() {
    const col = M.coleccion(), h = col.hazanas || {}, puesto = col.ajustes.titulo, n = M.clasesVencedoras().length;
    return `<div class="lista-lore">${Object.entries(M.HAZANAS).map(([k, z]) => (h[k]
      ? `<button class="entrada logrado hazana-ganada" data-accion="titulo" data-valor="${puesto === k ? "" : k}" aria-pressed="${puesto === k}"><span>✓ ${esc(z.nombre)}</span><span class="cifra">${puesto === k ? "Lo llevas puesto" : `Título: ${esc(z.titulo)}`}</span></button>`
      : `<div class="entrada oculta"><span>${esc(z.nombre)}</span><span class="cifra">${esc(z.como)}${k === "CAMINOS" ? ` [${n}/${M.CLASES.length}]` : ""}</span></div>`)).join("")}</div>`;
  }
  const conTitulo = (clase) => { const z = M.HAZANAS[M.coleccion().ajustes.titulo]; return `${NOMBRE_CLASE[clase]}${z ? `, ${z.titulo}` : ""}`; };

  /* ------------------------------------------------------------ DESAFIO DEL DIA [0.30] */
  const fechaCorta = (f) => f.split("-").reverse().slice(0, 2).join("/"), DIA = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const diaDe = (f) => { const [a, m, d] = f.split("-").map(Number); return DIA[new Date(a, m - 1, d).getDay()]; };
  const puntos = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  function botonDiario(guardado) {
    const d = M.desafio(), v = M.diasDiario()[d.fecha], txt = guardado ? `Continúa en el piso ${guardado.piso}` : v && !v.sigue ? `Hecho: ${puntos(v.p)} puntos` : v ? "Hoy ya usaste tu intento" : `${NOMBRE_CLASE[d.clase]} en ${esc(M.DIFICULTAD[d.dificultad].nombre)}`;
    return boton("diario", "Desafío del día", txt, guardado || !v ? "lista" : "");
  }
  /* 0.32: la tabla de amigos. T = MD_TABLA.datos(); null si aqui no hay salida a Firebase [claude.ai] */
  /* 0.48: una fila de la pestana Medallas. Se abre con un toque y compara jefe por jefe contigo */
  function filaMedallas(x, i, mio) {
    const ks = Object.keys(M.JEFES), n = (m) => x.med.filter((c) => c >= m).length, punto = (m, k) => `<span class="medallas"><i class="${m}"></i></span><b>${k}</b>`;
    const jefe = (k, j) => { const s = x.med[j] || 0, m = mio && !x.yo ? mio.med[j] || 0 : s, conocido = s || m || M.vencido(k); return `<li><span>${conocido ? esc(window.MD_DATOS.lore["BES_" + M.JEFES[k].bes].nombre) : "???"}${s > m ? '<span class="cifra">te gana</span>' : s < m ? '<span class="cifra">le ganas</span>' : ""}</span>${medallas(s)}</li>`; };
    return `<li class="con-detalle${x.yo ? " yo" : ""}"><details><summary><b class="puesto-n">${i + 1}</b><span class="quien"><b>${esc2(x.nom)}</b><span class="cuenta-med" aria-label="${n(1)} de bronce, ${n(2)} de plata y ${n(3)} de oro">${punto("bronce", n(1))}${punto("plata", n(2))}${punto("oro", n(3))}</span></span><b class="pts">${x.total}</b></summary><ul class="jefes-amigo">${ks.map(jefe).join("")}</ul></details></li>`;
  }
  function tablaAmigos(T, op) {
    if (!T) return ""; const mal = T.error ? `<p class="aviso malo">${esc2(T.error)}</p>` : "", carga = T.fase === "cargando";
    if (!T.cod) return `<section class="tabla-amigos"><h3>Tabla de amigos</h3>
      <p class="cuerpo">Comparen el puntaje de su intento oficial de cada día. Uno crea la tabla y pasa el código.</p>${mal}
      ${campo("tabla_nom", "Tu nombre en la tabla", op.nom, 'maxlength="12" autocomplete="off"')}
      ${boton("tabla_crear", carga ? "Conectando..." : "Crear una tabla", "", "", carga)}
      ${campo("tabla_cod", "O entra con el código de un amigo", op.cod, 'maxlength="6" autocapitalize="characters" autocomplete="off" spellcheck="false"')}
      ${boton("tabla_entrar", carga ? "Conectando..." : "Entrar a la tabla", "", "", carga)}</section>`;
    const sem = op.ver === "semana", hon = op.ver === "honor", med = op.ver === "medallas", cual = med || hon || sem ? op.ver : "hoy", rango = (x) => (x.honor > 0 ? `<span class="rango-h r${M.rangoHonor(x.honor).i}">${esc(M.rangoHonor(x.honor).titulo)}</span>` : ""), l = med ? T.medallas : hon ? T.honor : sem ? T.semana : T.hoy, fila = med ? (x, i) => filaMedallas(x, i, T.medallas.find((q) => q.yo)) : hon ? (x, i) => `<li${x.yo ? ' class="yo"' : ""}><b class="puesto-n">${i + 1}</b><span class="quien"><b>${esc2(x.nom)}</b>${rango(x) || '<span class="cifra">sin juramentos todavía</span>'}</span><b class="pts">${puntos(x.honor)}</b></li>` : (x, i) => `<li${x.yo ? ' class="yo"' : ""}><b class="puesto-n">${i + 1}</b><span class="quien"><b>${esc2(x.nom)}</b>${rango(x)}<span class="cifra">${sem ? `${x.dias} ${x.dias > 1 ? "días" : "día"}` : `${NOMBRE_CLASE[x.clase] || "Héroe"}, piso ${x.piso}`}</span></span><b class="pts">${puntos(x.p)}</b></li>`;
    return `<section class="tabla-amigos"><h3>Tabla de amigos</h3>
      <div class="codigo-tabla"><span><span class="cifra">Código</span><b>${esc2(T.cod)}</b></span>${boton("tabla_compartir", "Invitar")}</div>
      <div class="pestanas de-tabla" role="group" aria-label="Qué puntajes ver">${[["hoy", "Hoy"], ["semana", "Semana"], ["honor", "Honor"], ["medallas", "Medallas"]].map(([k, n]) => `<button class="pestana${cual === k ? " activa" : ""}" data-accion="tabla_ver" data-valor="${k}" aria-pressed="${cual === k}">${n}</button>`).join("")}</div>
      ${mal}${l.length ? `<ol class="ranking">${l.map(fila).join("")}</ol>` : carga ? '<p class="cifra" role="status">Buscando los puntajes...</p>' : T.fase === "lista" ? `<p class="cifra">${sem ? "Nadie jugó todavía esta semana." : "Nadie terminó el desafío de hoy. Puedes ser el primero."}</p>` : ""}
      ${med ? `<p class="cifra">${T.sinMedallas ? "Todavía no se pueden compartir las medallas: falta publicar las reglas nuevas de Firebase." : `De ${Object.keys(M.JEFES).length * 3} en total. Toca a un amigo para compararte con él. Se ganan en el Compendio de las Fauces.`}</p>` : ""}
      ${hon ? `<p class="cifra">${T.sinHonor ? "Todavía no se puede compartir el Honor: falta publicar las reglas nuevas de Firebase." : "El Honor se gana bajando con juramentos. No se reinicia."}</p>` : ""}
      ${cual === "hoy" && l.length && T.faltan.length ? `<p class="cifra">Falta${T.faltan.length > 1 ? "n" : ""}: ${T.faltan.map(esc2).join(", ")}.</p>` : ""}
      ${T.fase === "error" ? boton("tabla_otra", "Intentar otra vez") : ""}
      ${boton("tabla_salir", op.sale ? "Sí, salir y borrar mis puntajes" : "Salir de la tabla", op.sale ? "Se borran tu nombre y tus puntajes de esta semana" : "", "", carga, op.sale ? "si" : "")}</section>`;
  }
  /* 0.44: que hay que hacer y quien hace cada parte */
  function jugadaDiaHTML(d, clase, hechas = -1) {
    const x = M.JUGADAS[d.jugada], con = (p) => esc(CON_QUE[p.op] || M.INFO_CLASE[p.clase][p.accion === "hab2" ? "a2" : "hab"]), paso1 = (p, verbo) => `<li class="${p.clase === clase ? "tuyo" : ""}">${icono(p.clase, p.accion, "chico")}<span><b>${p.clase === clase ? "Tú" : NOMBRE_CLASE[p.clase]}</b> ${p.clase === clase ? verbo[0] : verbo[1]} con <b>${con(p)}</b></span></li>`;
    return `<div class="jugada-dia"><p><b>Jugada del día: <span class="jug">${esc(x.nombre)}</span></b>${hechas >= 0 ? ` <span class="cifra">${hechas} de ${M.JUGADA_MAX}</span>` : ""}</p>
      <ol>${paso1(d.abre, ["abres", "abre"])}${paso1(d.remata, ["rematas", "remata"])}</ol>
      <p class="cifra">${M.JUGADA_PTS} puntos cada vez, hasta ${M.JUGADA_MAX} veces.</p></div>`;
  }
  function diario(guardado, T = null, op = {}) {
    const d = M.desafio(), todos = M.diasDiario(), v = todos[d.fecha], racha = M.rachaDiaria(), o = M.objeto(d.regalo), ant = Object.keys(todos).filter((f) => f !== d.fecha).sort().reverse().slice(0, 6);
    return `<section class="relato">
      <h2>Desafío del ${diaDe(d.fecha)} ${fechaCorta(d.fecha)}</h2>
      ${retrato(d.clase, "grande")}
      <p class="cuerpo"><b>${NOMBRE_CLASE[d.clase]}</b> en <b>${esc(M.DIFICULTAD[d.dificultad].nombre)}</b>. Empiezas con: ${esc(o ? o.nombre : "Piedra Runica")}. Baja contigo <b>${NOMBRE_CLASE[d.socio]}</b>, que juega solo.</p>
      ${jugadaDiaHTML(d, d.clase, v && !v.sigue && v.j !== undefined ? v.j : -1)}
      ${v && !v.sigue ? `<div class="hazanas dia"><div class="hazana"><span>Tu puntaje de hoy</span><b>${puntos(v.p)}</b><span class="tenue">${v.gano ? "Venciste a Ashkar. " : ""}Piso ${v.piso}</span></div><div class="hazana"><span>Días seguidos</span><b>${racha}</b></div></div>` : ""}
      <p class="cuerpo">Hoy todos bajan a la misma mazmorra: las mismas hordas, cofres y eventos. Tu primer intento es el que cuenta. Se juega sin las ventajas de tus logros.</p>
      <p class="cifra">1000 puntos por piso superado, 25 por enemigo, 150 por cada jugada del día y 2000 por cerrar la última puerta. Cada turno resta 5.</p>
      ${guardado ? boton("diario_seguir", guardado.diario.cuenta ? "Continuar el desafío" : "Continuar la práctica", `Piso ${guardado.piso}, nivel ${guardado.nivel}`, "principal") : boton("diario_empezar", v ? "Practicar" : "Bajar a las Fauces", v ? "No cambia tu puntaje" : "Solo tienes un intento oficial", v && !v.sigue ? "" : "principal")}
      ${v && !v.sigue ? boton("compartir_dia", "Compartir mi puntaje") : ""}
      ${tablaAmigos(T, op)}
      ${ant.length ? `<h3>Días anteriores</h3><table class="tabla-equipo">${ant.map((f) => `<tr><td>${diaDe(f)} ${fechaCorta(f)}</td><td>${NOMBRE_CLASE[todos[f].clase] || ""}</td><td>${todos[f].sigue ? "sin terminar" : `piso ${todos[f].piso}: ${puntos(todos[f].p)}`}</td></tr>`).join("")}</table>` : ""}
      ${boton("portada", "Volver")}
    </section>`;
  }
  const textoDiario = (f, v, enlace) => `Desafío del ${fechaCorta(f)} en La Mazmorra del Dragón: ${puntos(v.p)} puntos con ${NOMBRE_CLASE[v.clase]} en ${conTilde(M.DIFICULTAD[v.dif].nombre)}, ${v.gano ? "vencí a Ashkar y llegué al" : "caí en el"} piso ${v.piso}${v.j ? `, con ${v.j} de ${M.JUGADA_MAX} jugadas del día` : ""}. ¿Me ganas?${enlace ? " " + enlace : ""}`;

  /* ------------------------------------------------------------ LA ULTIMA PUERTA [0.31] */
  /* la runa de Thrain, cinco trazos: los dibujados arden */
  const TRAZOS_T = ["M20 4V44", "M20 8L34 18", "M34 18L20 28", "M20 20L6 10", "M20 32L6 42"];
  const runaThrain = (n, extra = "") => `<svg class="runa-svg ${extra}" viewBox="0 0 40 48" aria-hidden="true">${TRAZOS_T.map((d, i) => `<path d="${d}"${i < n ? ' class="hecho"' : ""}/>`).join("")}</svg>`;
  const PIDE = { GOLPE: ["Golpe", "ataca con tu arma"], ARTE: ["Arte", "usa una habilidad"], TEMPLE: ["Temple", "esquiva con éxito"] };
  const pideAhora = (s) => { const q = s.combate && s.combate.puerta; return q && !q.hecho && q.trazos < M.TRAZOS[q.fase] ? q.pide : ""; };
  function runaHTML(s) {
    const q = s.combate.puerta; if (!q) return ""; const p = pideAhora(s), fin = q.trazos >= 5;
    const [a, b] = s.combate.cargando ? ["¡Mil ojos!", "Esquiva: su mirada ignora tu armadura"] : p ? [`Pide ${PIDE[p][0]}`, PIDE[p][1]] : fin ? ["Runa completa", "Ya puedes acabar con él"] : q.trazos >= M.TRAZOS[q.fase] ? ["Fase lista", `Baja su vida al ${q.fase === 1 ? 66 : 33}%`] : ["La runa se enfría", "Otro trazo después de su turno"];
    return `<div class="runa-pide${s.combate.cargando ? " peligro" : p ? " pide" : ""}" role="status" aria-label="Runa de Thrain, ${q.trazos} de 5 trazos. ${a}: ${b}">${runaThrain(q.trazos)}<span><b>${a}</b><span class="cifra">${b}</span></span><span class="cifra fase">Fase ${q.fase} de 3${q.espera ? `<br>pega +${q.espera * M.cfg("puerta_espera")}%` : ""}</span></div>`;
  }
  function puerta(s, ctx = CTX0) {
    return `<section class="relato de-puerta">
      <h2>La última puerta</h2>
      <span class="retrato puerta-ojos" data-retrato="Q" aria-hidden="true"></span>
      <p class="cuerpo">Detrás del nido hay una puerta sin bisagras. En el centro está la runa que Thrain no pudo terminar. Del otro lado algo respira, al mismo ritmo que tú.</p>
      <div class="regla-runa">${runaThrain(0, "grande")}<div><b>Solo la runa puede vencerlo</b><p class="cifra">Le faltan cinco trazos. Cada ronda pide uno: <b>Golpe</b> (atacar), <b>Arte</b> (una habilidad) o <b>Temple</b> (esquivar con éxito). Cada trazo lo quema.</p></div></div>
      ${s.frasco === 2 ? "" : '<p class="aviso">En el suelo hay un frasco con una etiqueta escrita a mano: "Para la que baje después de mí". Es de la madre de Nell. Lo tendrás en Objetos y cura toda tu vida, una sola vez.</p>'}
      <p class="cifra">Si caes, termina la partida.${M.enGrupo(s) ? " Entran todos, y los caídos se levantan." : ""}</p>
      ${ctx.mando ? pie(boton("puerta_entrar", "Cruzar la puerta", "El jefe final", "principal"), boton("puerta_volver", "Volver con Tobías")) : esperaMando(ctx, "decide si cruzan la puerta")}
    </section>`;
  }
  function puertaFinal(s, nombre, ctx = CTX0) {
    return `<section class="relato de-puerta">
      <h2>La puerta se cierra</h2>
      ${runaThrain(5, "grande centro")}
      <p class="cuerpo">El último trazo cierra la runa. La oscuridad retrocede y, por primera vez en tres siglos, ya no espera nada. Pero la runa necesita quien la sostenga.</p>
      ${!ctx.mando ? esperaMando(ctx, "decide cómo termina la historia") : `<div class="final">
        ${campo("nombre", "Tu nombre en el muro", nombre, 'maxlength="16" autocomplete="off"')}
        ${boton("final", "Quedarme", "Seré el nuevo carcelero. Mi nombre queda en el Muro. Termina la partida", "", false, "quedarse")}
        ${boton("final", "Subir", "Dejo mi arma sosteniendo la runa y vuelvo con Tobías y Nell. Termina la partida", "principal", false, "subir")}
        ${boton("final", "Seguir bajando", "El Abismo no se acaba aquí", "", false, "seguir")}</div>`}
    </section>`;
  }
  function epilogo(s, ctx = CTX0, marca = {}) {
    const F = window.MD_DATOS.finales, sube = s.final === "subir", muro = M.coleccion().carceleros || [], yo = muro[muro.length - 1];
    return `<section class="relato de-puerta">
      <h2>${sube ? "De vuelta a casa" : "El nuevo carcelero"}</h2>
      <p class="cuerpo pagina">${esc(F[s.clase])}</p>
      <p class="cuerpo pagina">${esc(F[s.final] || F.subir)}</p>
      ${sube ? `<p class="cuerpo pagina">${esc(F[s.frasco === 2 ? "frasco_vacio" : "frasco_lleno"])}</p>` : yo ? `<p class="grabado">${esc2(yo.nom)}</p>` : ""}
      ${s.puestoRecord ? `<p class="aviso">Nuevo récord: puesto ${s.puestoRecord} de tus 5 mejores partidas.</p>` : ""}
      ${resumenHTML(s, ctx, marca)}
      ${finalEdicion(s, ctx)}
      <p class="cifra">Escribiste la página 16 del Diario. Está en Crónicas de Valdren.</p>
      ${boton("compartir", "Compartir mi partida")}
      ${pie(sube ? "" : boton("ver", "Ver el Muro de los Carceleros", "", "", false, "muro"), ctx.mando ? boton("fin_puerta", "Terminar", "Vuelve al inicio", "principal") : boton("portada", "Salir de la sala"))}
    </section>`;
  }
  const esc2 = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); /* un nombre propio no se toca con las tildes */
  function muro(volver) {
    const l = (M.coleccion().carceleros || []).slice().reverse();
    return `<section class="relato de-puerta">
      <h2>Muro de los Carceleros</h2>
      <p class="cuerpo">Ashkar significa "el que guarda". Estos son los héroes que se quedaron a cuidar la última puerta.</p>
      ${l.length ? `<ol class="muro">${l.map((x) => `<li><span class="grabado">${esc2(x.nom)}</span><span class="cifra">${NOMBRE_CLASE[x.clase] || ""} nivel ${x.nivel}, ${esc(M.DIFICULTAD[x.dif].nombre)}, ${x.fecha.split("-").reverse().join("/")}</span></li>`).join("")}</ol>` : '<p class="aviso">La pared está vacía. Vence al dragón del piso 15, cruza la última puerta y decide quedarte.</p>'}
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  function botonesColeccion() {
    const n = M.contarColeccion();
    return `${boton("ver", "Crónicas de Valdren", `${n.paginas} de 15 páginas`, "", false, "cronicas")}
      ${boton("ver", "Compendio de las Fauces", `${M.totalMedallas()} de ${Object.keys(M.JEFES).length * 3} medallas | ${n.codice} de ${n.codiceTotal} objetos`, "", false, "compendio")}
      ${boton("ver", "Logros y récords", `${Object.keys(M.coleccion().logros).length} de 6 logros | ${hechas()} de ${Object.keys(M.HAZANAS).length} hazañas`, "", false, "logros")}
      ${boton("ver", "Muro de los Carceleros", ((n) => (n ? `${n} ${n > 1 ? "héroes cuidan" : "héroe cuida"} la puerta` : "Todavía nadie se quedó"))((M.coleccion().carceleros || []).length), "", false, "muro")}
      ${boton("ver", "Cancionero enano", ((n) => `${n} ${n > 1 ? "canciones" : "canción"} con letra`)(grabadas().length), "", false, "canciones")}`;
  }

  /* ------------------------------------------------------------ PORTADA */
  /* ------------------------------------------------------------ NUBE [0.26] */
  const hace = (ms) => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? "hace un momento" : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.floor(m / 60)} h` : `hace ${Math.floor(m / 1440)} día${m >= 2880 ? "s" : ""}`; };
  const FASES = { buscando: "Buscando tu progreso...", subiendo: "Guardando...", sinred: "Sin conexión con la nube", choque: "Hay dos partidas: elige una" };
  const estadoNube = (n) => FASES[n.fase] || (n.fecha ? `Al día, ${hace(n.fecha)}` : "Al día");
  function nube(n, borrar) {
    const error = n.error ? `<p class="aviso malo" role="alert">${esc(n.error)}</p>` : "";
    if (n.choque) {
      const c = n.choque, carta = (t, d, cu, v, x) => `<div><p class="cifra">${t}</p><p>${esc(d)}</p><p class="cifra tenue">${cu}</p>${boton("nube_elegir", "Seguir con esta", "", x, false, v)}</div>`;
      return `<section class="relato">
      <h2>Dos partidas distintas</h2>
      <p class="cuerpo">Jugaste en dos equipos sin que se juntaran. Elige con cuál seguir: la otra se pierde.</p>
      ${error}
      <div class="comparar">
        ${carta("En este equipo", c.aqui, "La que tienes aquí", "aqui", "")}
        ${carta(`En la nube, desde ${esc(c.nube.donde || "otro equipo")}`, c.nube.que || "Partida guardada", hace(c.nube.fecha), "nube", "")}
      </div>
      <p class="cifra">Tu Códice, tus logros y tus récords se juntan siempre: ahí no se pierde nada.</p>
      ${pie(boton("portada", "Decidir después"))}
    </section>`;
    }
    if (!n.activa) return `<section class="relato">
      <h2>Tu progreso en la nube</h2>
      <p class="cuerpo">Entra con tu cuenta de Google y sigue tu partida en cualquier celular o computadora.</p>
      <ul class="puntos">
        <li>Se guardan tu partida, tu Códice, tus logros y tus récords.</li>
        <li>Sin internet sigues jugando igual: se sube cuando vuelva la conexión.</li>
        <li>Google comparte tu nombre y tu correo con el juego. Otros jugadores no los ven.</li>
      </ul>
      ${error}
      ${pie(boton("nube_entrar", n.fase === "preparando" ? "Preparando..." : n.fase === "buscando" ? "Entrando..." : n.fase === "apagada" ? "Reintentar" : "Entrar con Google", "", "principal", n.fase === "preparando" || n.fase === "buscando"), boton("portada", "Volver"))}
    </section>`;
    return `<section class="relato">
      <h2>Tu progreso en la nube</h2>
      <p class="cuerpo">${n.nombre ? `Hola, ${esc(n.nombre)}. ` : ""}Tu partida se guarda sola mientras juegas. Para seguir en otro equipo, abre el juego ahí y entra con la misma cuenta.</p>
      <p class="aviso${n.fase === "sinred" ? " malo" : ""}" role="status">${esc(estadoNube(n))}</p>
      ${error}
      <div class="pila">
        ${boton("nube_ya", "Sincronizar ahora", "", "", n.fase === "buscando" || n.fase === "subiendo")}
        ${boton("nube_salir", "Salir de la cuenta", "Tu partida se queda en este equipo")}
        ${borrar ? `<p class="aviso malo">Se borrará tu progreso de la nube y saldrás de la cuenta. Lo que hay en este equipo se queda.</p>${boton("nube_borrar", "Sí, borrar de la nube", "No se puede deshacer", "", false, "si")}` : boton("nube_borrar", "Borrar mi progreso de la nube", "Lo que hay en este equipo se queda", "", false, "preguntar")}
      </div>
      ${pie(boton("portada", "Volver", "", "principal"))}
    </section>`;
  }

  function portada(hayGuardado, puedeInstalar, nb = null, dia = null, salas = {}) {
    return `<section class="portada">
      ${pre(SPRITE_PORTADA)}
      <h1>La Mazmorra del Dragón</h1>
      <p class="lema">Hace tres siglos, el rey Durgan cavó demasiado hondo bajo Valdren y despertó a Ashkar. Baja a las Fauces y termina lo que los enanos no pudieron.</p>
      <div class="pila">
        ${salas.volver ? boton("volver_sala", `Volver a la sala ${esc(salas.volver)}`, "La IA juega con tu héroe mientras no estás", "principal") : ""}
        ${hayGuardado ? boton("continuar", "Continuar la partida", hayGuardado, salas.volver ? "" : "principal") : ""}
        ${salas.aparte ? boton("continuar_aparte", "Continuar la partida de la sala", `${salas.aparte}, con la IA`) : ""}
        ${boton("nueva", "Nueva partida", "Elige clase y dificultad", hayGuardado || salas.volver ? "" : "principal")}
        ${M.completo() ? botonDiario(dia) : boton("compra", "Desafío del día", conCompra, "cerrado")}
        ${!M.esApp() ? "" : M.completo() ? boton("heroes", "Tus héroes", M.porGanar().length ? (M.paso().busca ? `Buscas a ${NOMBRE_CLASE[M.paso().busca]}. ${faltaPara(M.paso().busca)}` : `${M.saldoEsq()} esquirlas. Elige a quién buscar`) : "Los tienes a todos", M.heroeListo(M.paso().busca) ? "lista" : "") : boton("compra", "El juego completo", "Todos los pisos, tus salas y un héroe nuevo", "lista")}
        ${boton("online", "Cooperativo online", "Juega con otra persona desde su celular")}
        ${!nb ? "" : nb.activa ? boton("nube", `Nube${nb.nombre ? ` de ${esc(nb.nombre)}` : ""}`, esc(estadoNube(nb)), nb.fase === "choque" ? "lista" : "") : boton("nube", "Guardar en la nube", "Entra con Google y sigue tu partida en otro equipo")}
        ${puedeInstalar ? boton("instalar", "Instalar en el celular", "Se abre como una app, también sin internet") : ""}
      </div>
      <div class="pila coleccion-menu">
        ${botonesColeccion()}
      </div>
      ${window.MD_EDICION.prueba ? '<p class="aviso">Estás probando la versión de la app. Tu partida de verdad no se toca. <a href="./">Volver a mi juego</a></p>' : ""}
      <p class="version">Versión web 0.48 | datos del juego ${esc(window.MD_DATOS.version_bat)}<br>© 2026 miguelalonsoab-code. Todos los derechos reservados.</p>
    </section>`;
  }

  /* ------------------------------------------------------------ 0.39: VERSION DE LA APP [parte gratis, compra y heroes por ganar] */
  const CANDADO = '<svg class="ico candado" viewBox="0 0 9 10" width="18" height="20" aria-hidden="true"><path d="M2 4V2h1V1h3v1h1v2h1v6H1V4zm1 0h3V2H3zm1 2v2h1V6z" fill-rule="evenodd"/></svg>';
  const FRAGUA = '<svg class="ico esquirla" viewBox="0 0 7 10" width="11" height="16" aria-hidden="true"><path d="M3 0h1v1h1v2h1v3H5v2H4v2H3V8H2V6H1V3h1V1h1z"/></svg>';
  const esqTxt = (n) => `${n} ${n === 1 ? "esquirla" : "esquirlas"}`;
  const conCompra = "Con el juego completo";
  /* linea corta de cuanto falta para un heroe */
  function faltaPara(k) {
    const r = M.RETOS[k], p = M.paso(); if (!M.completo()) return conCompra; if (M.heroeListo(k)) return "¡Listo para liberar!";
    return `Reto ${Math.min(p.av[k] || 0, r.meta)} de ${r.meta} | ${Math.min(M.saldoEsq(), r.esq)} de ${r.esq} esquirlas`;
  }
  const tarjetaCerrada = (k) => `<button class="boton clase cerrada${M.heroeListo(k) ? " lista" : ""}" data-accion="heroe" data-valor="${k}">${retrato(k, "chico")}${CANDADO}<h3>${NOMBRE_CLASE[k]}${M.paso().busca === k ? ' <span class="tenue">lo buscas</span>' : ""}</h3>
        <span class="rol">${esc(M.INFO_CLASE[k].rol)}</span><span class="detalle">${faltaPara(k)}</span></button>`;
  const cerradas = () => { const l = M.porGanar(); return l.length ? `<h3>${M.completo() ? "Por ganar" : "Héroes del juego completo"}</h3><div class="pila">${l.map(tarjetaCerrada).join("")}</div>` : ""; };
  function progresoHeroe(k) {
    const r = M.RETOS[k], n = Math.min(M.paso().av[k] || 0, r.meta), e = Math.min(M.saldoEsq(), r.esq);
    return `<div class="progreso${n >= r.meta ? " hecho" : ""}"><div><b>Reto</b><span class="cifra">${n} de ${r.meta}</span></div>${medidor(n, r.meta, "avance")}<p>${esc(r.txt)}.</p></div>
      <div class="progreso${e >= r.esq ? " hecho" : ""}"><div><b>${FRAGUA} Esquirlas</b><span class="cifra">${e} de ${r.esq}</span></div>${medidor(e, r.esq, "avance")}</div>`;
  }
  function compra(r) {
    const n = M.saldoEsq();
    return `<section class="relato">
      <h2>El juego completo</h2>
      <p class="cuerpo">Un solo pago, para siempre. Sin anuncios y sin nada que dé ventaja.</p>
      <ul class="trae">
        <li><b>Un héroe nuevo, el que elijas.</b> Los demás se ganan jugando.</li>
        <li><b>Un aspecto nuevo</b> para el Guerrero, el Mago o el Pícaro.</li>
        <li><b>Tus propias salas.</b> Hasta 4 amigos entran gratis contigo.</li>
        <li><b>Los pisos 4 y 5,</b> Ashkar, el Abismo y lo que espera al fondo.</li>
        <li><b>Difícil, Pesadilla</b> y el desafío del día.</li>
      </ul>
      ${n ? `<p class="aviso">Ya juntaste ${esqTxt(n)}. Te servirán para ganar héroes.</p>` : ""}
      ${r.mensaje ? `<p class="aviso malo" role="alert">${esc(r.mensaje)}</p>` : ""}
      ${r.prueba ? '<p class="cifra">Versión de prueba: esta compra no cobra.</p>' : ""}
      ${pie(boton("atras", "Ahora no"), boton("comprar_juego", r.comprando ? "Un momento..." : `Comprar por ${esc(r.precio).replace(" ", "&nbsp;")}`, "", "principal", r.comprando))}
    </section>`;
  }
  function regalo(k) {
    return `<section class="relato">
      <h2>Elige a tu héroe nuevo</h2>
      <p class="cuerpo">Es tuyo desde ahora. Los otros se ganan jugando, así que no hay elección mala.</p>
      <div class="pila">${M.porGanar().map((c) => { const i = M.INFO_CLASE[c]; return `<button class="boton clase${c === k ? " elegida" : ""}" data-accion="regalo_ver" data-valor="${c}" aria-pressed="${c === k}">${retrato(c)}<h3>${NOMBRE_CLASE[c]}</h3><span class="rol">${esc(i.rol)}</span>
        ${c === k ? `<span class="detalle"><span class="oro">Don, ${esc(i.don)}:</span> ${esc(i.donTxt)}</span><span class="detalle">${esc(i.hab)}: ${esc(i.habTxt)}</span>` : ""}</button>`; }).join("")}</div>
      ${pie(boton("regalo_elegir", k ? `Quedarme con ${NOMBRE_CLASE[k]}` : "Toca un héroe", "", "principal", !k))}
    </section>`;
  }
  function regaloAspecto(k) {
    return `<section class="relato">
      <h2>Y un aspecto de regalo</h2>
      <p class="cuerpo">Cambia cómo se ve tu héroe, con cualquier equipo. No da ventajas. Los otros dos se ganan venciendo a Ashkar con ese héroe.</p>
      <div class="pila">${Object.entries(M.ASPECTOS).filter(([, x]) => !x.reto).map(([c, x]) => `<button class="boton clase${c === k ? " elegida" : ""}" data-accion="regalo_ver" data-valor="${c}" aria-pressed="${c === k}">${retrato(`${c}|0000||1`)}<h3>${esc(x.nombre)}</h3><span class="rol">${NOMBRE_CLASE[c]}</span><span class="detalle">${esc(x.txt)}</span></button>`).join("")}</div>
      ${pie(boton("regalo_asp_elegir", k && M.ASPECTOS[k] ? `Quedarme con ${esc(M.ASPECTOS[k].nombre)}` : "Toca un aspecto", "", "principal", !M.ASPECTOS[k]))}
    </section>`;
  }
  /* los tres, en Tus heroes */
  const aspectosHTML = () => `<h3>Aspectos</h3><div class="aspectos tres">${Object.entries(M.ASPECTOS).map(([k, x]) => { const t = M.tieneAspecto(k), va = M.llevaAspecto(k); return `<button class="boton aspecto${va ? " elegida" : ""}${t ? "" : " cerrado"}" data-accion="aspecto" data-valor="${k}:${va ? 0 : 1}" aria-pressed="${va}">${retrato(`${k}|0000||1`)}<span class="nom">${esc(x.nombre)}</span><span class="detalle">${t ? (va ? "Puesto" : "Poner") : esc(faltaAspecto(k))}</span></button>`; }).join("")}</div>`;
  function heroes(r) {
    const k = M.paso().busca, quedan = M.porGanar(), l = M.CLASES.filter(M.abierta);
    return `<section class="relato">
      <h2>Tus héroes</h2>
      ${M.completo() && !M.coleccion().fundador && !M.paso().regalo ? boton("regalo_heroe", "Elige a tu héroe de regalo", "Viene con el juego completo", "principal") : ""}
      ${M.completo() && !M.coleccion().fundador && !M.paso().asp ? boton("regalo_asp", "Elige tu aspecto de regalo", "Viene con el juego completo", "lista") : ""}
      ${M.completo() ? `<p class="saldo">${FRAGUA} ${esqTxt(M.saldoEsq())}</p>` : ""}
      ${!quedan.length ? '<p class="cuerpo">Los diez héroes bajan contigo. No queda nadie por ganar.</p>' : !M.completo() ? "" : k ? `<h3>Buscas a: ${NOMBRE_CLASE[k]}</h3>${progresoHeroe(k)}
        ${M.heroeListo(k) ? boton("liberar", `Liberar a ${NOMBRE_CLASE[k]}`, `Gasta ${esqTxt(M.RETOS[k].esq)}`, "principal", false, k) : `<p class="cifra">Cada piso que superas da 1 esquirla en Normal, 2 en Difícil y 3 en Pesadilla, y 1 más por cada juramento. La primera partida del día da ${M.PRIMERA_DEL_DIA} extra.</p>`}`
        : '<p class="aviso">Elige a quién buscar. Solo cuenta el reto del héroe que buscas; las esquirlas se juntan siempre.</p>'}
      ${cerradas()}
      <h3>Ya son tuyos</h3>
      <div class="mis-heroes">${l.map((c) => `<div>${retrato(vestido(c), "chico")}<span>${NOMBRE_CLASE[c]}</span></div>`).join("")}</div>
      ${aspectosHTML()}
      ${r.prueba && M.completo() ? `<h3>Herramientas de prueba</h3><div class="pila">${boton("prueba", "Sumar 100 esquirlas", "", "", false, "esq")}${boton("prueba", "Cumplir el reto del héroe que busco", "", "", !k, "reto")}${boton("prueba", "Empezar la prueba de cero", "No toca tu partida de verdad", "", false, "cero")}</div>` : ""}
      ${pie(boton("portada", "Inicio"), M.completo() ? (r.partida ? boton("seguir_partida", "Seguir mi partida", "", "principal") : boton("nueva", "Jugar", "", "principal")) : boton("compra", "Ver el juego completo", "", "principal"))}
    </section>`;
  }
  function heroe(k) {
    const i = M.INFO_CLASE[k], b = M.paso().busca;
    return `<section class="relato">
      <h2>${NOMBRE_CLASE[k]}</h2>
      ${retrato(k, "grande")}
      <p class="cuerpo">${esc(i.rol)}</p>
      ${M.completo() ? progresoHeroe(k) : `<p class="aviso">Con el juego completo puedes elegir a ${NOMBRE_CLASE[k]} al comprar o ganar a este héroe jugando.</p>`}
      <h3>Sus habilidades</h3>
      ${kitHTML(i)}
      ${b && b !== k && M.completo() ? `<p class="cifra">Ahora buscas a ${NOMBRE_CLASE[b]}. Si cambias, su avance se guarda.</p>` : ""}
      ${pie(boton("atras", "Volver"), !M.completo() ? boton("compra", "Ver el juego completo", "", "principal") : M.heroeListo(k) ? boton("liberar", "Liberar", `Gasta ${esqTxt(M.RETOS[k].esq)}`, "principal", false, k) : b === k ? "" : boton("buscar", `Buscar a ${NOMBRE_CLASE[k]}`, "", "principal", false, k))}
    </section>`;
  }
  /* la parte gratis acaba con Gorrash. La partida queda guardada en la tienda del piso 3 */
  function finGratis(s) {
    return `<section class="relato">
      <h2>Gorrash ha caído. Ashkar ya lo sabe</h2>
      <p class="cuerpo">Detrás de su trono, la escalera sigue bajando. Hasta aquí llega la parte gratis.</p>
      <p class="aviso">Tu partida queda guardada: ${NOMBRE_CLASE[s.clase]} de nivel ${s.nivel} te espera en la puerta del piso 4.</p>
      <p class="cuerpo">Con el juego completo sigues bajando ahora mismo, eliges un héroe nuevo y puedes traer hasta 4 amigos gratis.</p>
      ${pie(boton("portada", "Inicio"), boton("compra", "Ver el juego completo", "", "principal"))}
    </section>`;
  }
  /* al final de cada partida: lo que se gano y, a quien juega gratis, lo que podria abrir */
  function finalEdicion(s, ctx) {
    if (!M.esApp()) return "";
    const gano = s.esq ? `Ganaste ${esqTxt(s.esq)} en esta partida.` : "";
    if (M.completo()) { const k = M.paso().busca; if (!M.porGanar().length) return "";
      return `<div class="tarjeta-edicion">${gano ? `<p>${FRAGUA} ${gano}</p>` : ""}${k ? `<h3>Buscas a: ${NOMBRE_CLASE[k]}</h3>${progresoHeroe(k)}` : ""}${boton("heroes", k ? M.heroeListo(k) ? `Liberar a ${NOMBRE_CLASE[k]}` : "Ver tus héroes" : "Elegir a quién buscar", "", M.heroeListo(k) ? "lista" : "")}</div>`; }
    const junto = [...Array(M.nGrupo(s)).keys()].filter((i) => i !== ctx.yo).map((i) => M.heroeDe(s, i)), ajenos = [...new Set(junto.map((h) => h.clase))].filter((k) => !M.abierta(k)), n = M.saldoEsq();
    const quien = (k) => { const h = junto.find((x) => x.clase === k && x.control !== "ia"); return h && h.nom ? ` <span class="tenue">jugó ${esc2(h.nom)}</span>` : ""; };
    return `<div class="tarjeta-edicion">
      <h3>${ctx.online ? "La próxima sala puede ser tuya" : "Hay más mazmorra abajo"}</h3>
      ${ajenos.length ? `<p>Estos héroes bajaron contigo y puedes tenerlos:</p><div class="mis-heroes">${ajenos.map((k) => `<div>${retrato(k, "chico")}<span>${NOMBRE_CLASE[k]}${quien(k)}</span></div>`).join("")}</div>` : ""}
      <p>${ctx.online ? "Con el juego completo creas tus salas, invitas gratis a 4 amigos y eliges un héroe nuevo." : "Con el juego completo sigues hasta Ashkar y el Abismo, y eliges un héroe nuevo."}</p>
      ${n ? `<p>${FRAGUA} ${gano} ${gano ? "Tienes" : "Ya tienes"} ${n} en total: cuentan desde el primer día para ganar héroes.</p>` : ""}
      ${boton("compra", "Ver el juego completo", "Un solo pago, sin anuncios", "lista")}
    </div>`;
  }

  /* ------------------------------------------------------------ CLASE Y DIFICULTAD */
  function elegirClase() {
    const tarjetas = M.CLASES.filter(M.abierta).map((c) => {
      const s = M.nuevaPartida(c, 1, true);
      const i = M.INFO_CLASE[c];
      return `<button class="boton clase" data-accion="clase" data-valor="${c}">
        ${retrato(vestido(c))}
        <h3>${NOMBRE_CLASE[c]}</h3>
        <span class="rol">${esc(i.rol)}</span>
        <span class="numeros"><span>Vida <b>${s.vidaMax}</b></span><span>Ataque <b>${s.ataque}</b></span><span>Defensa <b>${s.defensa}</b></span><span>${c === "Berserker" ? "Ira" : "Energía"} <b>${s.energiaMax}</b></span></span>
        <span class="detalle"><span class="oro">Don, ${esc(i.don)}:</span> ${esc(i.donTxt)}</span>
        <span class="detalle">${esc(i.hab)}: ${esc(i.habTxt)}</span>
      </button>`;
    }).join("");
    return `<section class="relato">
      <h2>¿Quién baja a las Fauces?</h2>
      <div class="pila">${tarjetas}</div>
      ${cerradas()}
      ${boton("portada", "Volver")}
    </section>`;
  }

  /* Las 6 piezas de cada clase: Don, 3 activas, pasiva y definitiva */
  function kitHTML(i, s) {
    const cl = Object.keys(M.INFO_CLASE).find((k) => M.INFO_CLASE[k] === i), ic = (p) => icono(cl, p, "chico");
    const r = (campo, max) => (s ? ` <span class="tenue">rango ${s[campo]}/${max}</span>` : "");
    return `<dl class="kit">
      <dt><span class="oro">Don</span> ${esc(i.don)}</dt><dd>${esc(i.donTxt)}</dd>
      <dt>${ic("habilidad")}<span class="oro">Activa 1</span> ${esc(i.hab)}${r("habR", 4)}</dt><dd>${esc(i.habTxt)}</dd>
      <dt>${ic("hab2")}<span class="oro">Activa 2</span> ${esc(i.a2)}${s ? r("a2R", 4) : ' <span class="tenue">desde el nivel 2</span>'}</dt><dd>${esc(i.a2Txt)}</dd>
      <dt>${ic("hab3")}<span class="oro">Activa 3</span> ${esc(i.a3)}${s ? r("a3R", 4) : ' <span class="tenue">desde el nivel 3</span>'}</dt><dd>${esc(i.a3Txt)}</dd>
      <dt><span class="oro">Pasiva</span> ${esc(i.pas)}${r("pasR", 3)}</dt><dd>${esc(i.pasTxt)}</dd>
      <dt>${ic("definitiva")}<span class="oro">Definitiva</span> ${esc(i.def)}${s ? r("defR", 3) : ' <span class="tenue">desde el nivel 3</span>'}</dt><dd>${esc(i.defTxt)}</dd>
    </dl>`;
  }

  /* ------------------------------------------------------------ 0.35: JURAMENTOS */
  const nombresJura = (l) => juntar(l.map((k) => M.JURAMENTOS[k].nombre));
  const pesas = (n) => `<span class="pesas" aria-label="Honor ${n}">${"<i></i>".repeat(n)}</span>`;
  /* se ofrecen despues de la primera partida terminada: quien recien llega ya tiene bastante que aprender */
  const hayJuramentos = () => M.coleccion().records.length > 0 || M.honor().total > 0;
  /* 0.44: el de la semana paga doble. Va primero en la lista y se repite en el boton de la pantalla de dificultad */
  const quedan = (n) => (n > 1 ? `Quedan ${n} días` : "Último día");
  function semanaHTML(lista) {
    const w = M.juraSemana(), j = M.JURAMENTOS[w.k], si = lista.includes(w.k), hecho = (M.honor().semanas || {})[w.n];
    return `<div class="jura-semana${si ? " elegido" : ""}"><p><b>Juramento de la semana: ${esc(j.nombre)}</b></p>
      <p class="cifra">Paga el doble de Honor y es el mismo para todos. ${quedan(w.faltan)}.${hecho ? ' <span class="cumplido">Ya venciste a Ashkar con él esta semana</span>' : ""}</p></div>`;
  }
  function juramentos(lista) {
    const w = M.juraSemana().k, orden = Object.entries(M.JURAMENTOS).sort(([a], [b]) => (b === w) - (a === w)), lleno = lista.length >= M.MAX_JURA, hechos = M.honor().cumplidos, paga = (d) => M.honorPorPiso(lista, d, w);
    return `<section class="relato">
      <h2>Juramentos</h2>
      <p class="cuerpo">Antes de bajar, un enano jura ante el yunque. Elige hasta ${M.MAX_JURA}: hacen más difícil la partida y te dan Honor en cada piso que superes, aunque después caigas.</p>
      ${semanaHTML(lista)}
      <div class="juras" role="group" aria-label="Juramentos">${orden.map(([k, j]) => { const si = lista.includes(k);
        return `<button class="boton jura${si ? " elegido" : ""}${k === w ? " de-semana" : ""}" data-accion="juramento" data-valor="${k}" aria-pressed="${si}"${!si && lleno ? " disabled" : ""}><span class="jura-nombre">${esc(j.nombre)}${pesas(j.peso * (k === w ? 2 : 1))}</span><span class="detalle">${esc(j.txt)}.${hechos[k] ? ' <span class="cumplido">Ya venciste a Ashkar así</span>' : ""}</span></button>`; }).join("")}</div>
      <p class="cifra">${lista.length ? `Honor por piso: ${paga(1)} en Normal, ${paga(2)} en Difícil y ${paga(3)} en Pesadilla.` : "Cada marca dorada es 1 de Honor por piso: el doble en Difícil y el triple en Pesadilla."}</p>
      ${pie(boton("juras_listo", lista.length ? `Jurar ${lista.length > 1 ? `los ${lista.length}` : ""}`.trim() : "Volver sin jurar", "", "principal", false, "si"), lista.length ? boton("juras_listo", "Quitar todos", "", "", false, "no") : "")}
    </section>`;
  }
  /* rango, avance y juramentos cumplidos */
  function honorHTML() {
    const h = M.honor(), r = M.rangoHonor(h.total), n = Object.keys(h.cumplidos).length;
    return `<p class="cifra">Honor <b class="oro">${miles(h.total)}</b> | rango: <b>${esc(r.titulo)}</b></p>
      ${r.sig ? `<div class="medidor xp" role="meter" aria-label="Avance al próximo rango" aria-valuemin="${r.desde}" aria-valuemax="${r.sig}" aria-valuenow="${h.total}"><span style="width:${Math.round(((h.total - r.desde) / (r.sig - r.desde)) * 100)}%"></span></div>
      <p class="cifra">Faltan ${r.sig - h.total} para "${esc(r.sigTitulo)}".</p>` : ""}
      <p class="cifra">Juramentos con los que venciste a Ashkar: ${n} de ${Object.keys(M.JURAMENTOS).length}.${h.semanas ? ` Juramentos de la semana cumplidos: ${Object.keys(h.semanas).length}.` : ""}</p>`;
  }
  const juraPartida = (s) => (s.jura ? `<p class="cifra jura-linea">Juraste: <b>${esc(nombresJura(s.jura))}</b>. +${M.honorPorPiso(s.jura, s.dificultad, s.semJ)} de Honor por piso${s.semJ ? ", con el juramento de la semana" : ""}</p>` : "");

  function elegirDificultad(clase, sinVentajas, lista = []) {
    const i = M.INFO_CLASE[clase], paga = (d) => (lista.length ? ` | +${M.honorPorPiso(lista, d, M.juraSemana().k)} de Honor por piso` : "");
    return `<section class="relato">
      <h2>${NOMBRE_CLASE[clase]}</h2>
      ${selectorAspecto(clase) || retrato(clase, "grande")}
      <div class="cuerpo pila">
        ${kitHTML(i)}
      </div>
      <div class="pila">
        ${Object.keys(M.coleccion().logros).length ? boton("sin_ventajas", `Sin ventajas: ${sinVentajas ? "sí" : "no"}`,
          sinVentajas ? "Juegas sin los premios de tus logros. El récord lleva ★" : "Tus logros te dan ventajas. Actívalo para el reto puro", sinVentajas ? "lista" : "", false, sinVentajas ? "no" : "si") : ""}
        ${hayJuramentos() ? boton("juramentos", `Juramentos: ${lista.length ? lista.length : "ninguno"}`, lista.length ? esc(nombresJura(lista)) : `Esta semana, ${esc(M.JURAMENTOS[M.juraSemana().k].nombre)} paga el doble de Honor`, lista.length ? "lista" : "") : ""}
        ${boton("dificultad", "Normal", `La aventura como fue pensada${paga(1)}`, "principal", false, 1)}
        ${boton("dificultad", "Difícil", `Enemigos +30%, precios +25%${paga(2)}${M.completo() ? "" : `. ${conCompra}`}`, M.completo() ? "" : "cerrado", false, 2)}
        ${boton("dificultad", "Pesadilla", `Enemigos +60%, precios +50%${paga(3)}${M.completo() ? "" : `. ${conCompra}`}`, M.completo() ? "" : "cerrado", false, 3)}
        ${boton("nueva", "Elegir otra clase")}
      </div>
    </section>`;
  }

  /* ------------------------------------------------------------ COOPERATIVO ONLINE */
  function campo(id, etiqueta, valor, extra = "") {
    return `<label class="campo"><span>${etiqueta}</span><input data-campo="${id}" value="${esc(valor || "")}" ${extra}></label>`;
  }
  function online(r) {
    return `<section class="relato">
      <h2>Cooperativo online</h2>
      <p class="cuerpo">Uno crea la sala y elige su héroe y la dificultad. Hasta 4 personas más entran con el código de 4 letras, cada una desde su celular y con su propio héroe completo. Si alguien sale, la IA juega por él hasta que vuelva; si sale quien creó la sala, otro jugador toma el mando.</p>
      ${r.sinRed ? `<p class="aviso malo">Falta configurar Firebase: pega tu <b>firebaseConfig</b> en <b>js/firebase-config.js</b> y vuelve a subir la web.</p>` : ""}
      ${r.local ? '<p class="aviso">Modo de prueba: las salas solo se ven en otras pestañas de este mismo navegador.</p>' : ""}
      ${campo("nombre", "Tu nombre", r.nombre, 'maxlength="12" autocomplete="nickname"')}
      ${r.mensaje ? `<p class="aviso">${esc(r.mensaje)}</p>` : ""}
      <div class="pila">
        ${r.volver ? boton("volver_sala", `Volver a la sala ${esc(r.volver)}`, r.conectando ? "Conectando..." : "La IA juega con tu héroe mientras no estás", "principal", r.conectando) : ""}
        ${M.completo() ? boton("crear_sala", "Crear una sala", "Tú eliges tu héroe y la dificultad, y decides cuándo seguir", r.volver ? "" : "principal", r.sinRed || r.conectando) : boton("compra", "Crear una sala", `${conCompra}. A la sala de un amigo entras gratis`, "cerrado")}
        ${boton("ir_unirse", "Unirme con un código", "Entras con tu héroe a la sala de otra persona", "", r.sinRed || r.conectando)}
        ${boton("portada", "Volver")}
      </div>
    </section>`;
  }
  /* 0.38: lo que se manda por WhatsApp. Sin enlace [vista previa], va el codigo solo */
  const textoInvitar = (codigo, enlace) => `Baja conmigo a La Mazmorra del Dragón. ${enlace ? `Toca el enlace y entras directo a mi sala: ${enlace}` : `Entra a Cooperativo online, Unirme con un código: ${codigo}`}`;
  function invitacion(r) {
    const i = r.invita;
    if (i.fase === "buscando") return `<section class="relato"><h2>Te invitaron a jugar</h2><p class="cuerpo" role="status">Buscando la sala ${esc(i.codigo)}...</p>${boton("portada", "Ir al inicio")}</section>`;
    if (i.fase === "mal") return `<section class="relato"><h2>No se pudo entrar</h2><p class="aviso malo" role="alert">${esc(r.mensaje)}</p>
      <div class="pila">${i.vieja ? boton("actualizar_juego", "Actualizar el juego", "", "principal") : boton("reintentar_invita", "Intentar de nuevo", "", "principal", r.conectando)}${boton("portada", "Ir al inicio")}</div></section>`;
    return null;
  }
  function unirse(r) {
    const previa = r.invita && invitacion(r); if (previa) return previa;
    const inv = r.invita;
    const clases = M.CLASES.filter(M.abierta).map((k) => {
      const i = M.INFO_CLASE[k];
      return `<button class="boton clase${r.clase === k ? " elegida" : ""}" data-accion="clase_inv" data-valor="${k}" aria-pressed="${r.clase === k}">
        <h3>${NOMBRE_CLASE[k]}</h3>
        <span class="rol">${esc(i.rol)}</span>
      </button>`;
    }).join("");
    return `<section class="relato">
      ${inv ? `<h2>${esc(inv.nombre)} te invita a su mazmorra</h2>
      <div class="resumen"><div>Dificultad<b>${esc(M.DIFICULTAD[inv.dif].nombre)}</b></div><div>Lugares<b>${inv.libres === 1 ? "queda 1" : `quedan ${inv.libres}`}</b></div><div>Sala<b>${esc(inv.codigo)}</b></div></div>
      ${inv.jura.length ? `<p class="aviso honor">Esta sala juró: ${esc(nombresJura(inv.jura))}.</p>` : ""}` : `<h2>Unirme a una sala</h2>
      ${campo("codigo", "Código de la sala", r.codigo, 'maxlength="4" autocapitalize="characters" autocomplete="off" inputmode="text"')}`}
      ${campo("nombre", "Tu nombre", r.nombre, 'maxlength="12" autocomplete="nickname"')}
      <h3>Elige tu clase</h3>
      <p class="cifra">Juegas con el kit completo de la clase, igual que en solitario. Tu oro, tu equipo y tu mochila son tuyos.</p>
      <div class="pila">${clases}</div>
      ${M.porGanar().length ? `<p class="cifra">${M.completo() ? "Los demás héroes se ganan jugando: míralos en Tus héroes." : "Entras gratis. Con el juego completo hay 7 héroes más."}</p>` : ""}
      ${inv ? pie(r.mensaje ? `<p class="aviso malo" role="alert">${esc(r.mensaje)}</p>` : "", `<div class="dos">${boton("portada", "Ahora no")}${boton("unirse", `Entrar con ${NOMBRE_CLASE[r.clase]}`, "", "principal", r.conectando)}</div>`)
        : `${r.mensaje ? `<p class="aviso malo">${esc(r.mensaje)}</p>` : ""}${boton("unirse", "Entrar a la sala", "", "principal", r.conectando)}
      ${boton("online", "Volver")}`}
    </section>`;
  }
  /* Lista de la sala: el anfitrion, las personas que entraron y los companeros IA */
  function listaSala(r) {
    const filas = [`<li class="h0"><b>${esc(r.anfitrion)}</b> <span class="tenue">${NOMBRE_CLASE[r.clase]} | crea la sala</span></li>`];
    r.jugadores.forEach((j, k) => filas.push(`<li class="h${k + 1}"><b>${esc(j.nombre)}</b> <span class="tenue">${NOMBRE_CLASE[j.clase]}${j.presente ? "" : " | no está conectado"}</span></li>`));
    r.ia.forEach((c, k) => filas.push(`<li class="h${r.jugadores.length + k + 1}"><b>${esc(window.MD_DATOS.tablas["compa_nom_" + c])}</b> <span class="tenue">${NOMBRE_CLASE[c]} | IA</span>${r.rol === "anfitrion" ? ` <button class="mini" data-accion="quitar_ia" data-valor="${k}" aria-label="Quitar a ${esc(window.MD_DATOS.tablas["compa_nom_" + c])}">quitar</button>` : ""}</li>`));
    return `<ul class="lista-sala">${filas.join("")}</ul>`;
  }
  function salaAnfitrion(r) {
    const total = 1 + r.jugadores.length + r.ia.length;
    const libres = M.MAX_GRUPO - total;
    const presentes = r.jugadores.every((j) => j.presente);
    const sumarIA = libres > 0 ? `<h3>Sumar un compañero IA</h3>
      <div class="opciones-ia">${M.CLASES.map((c) => `<button class="boton mini-clase" data-accion="sumar_ia" data-valor="${c}">${NOMBRE_CLASE[c]}</button>`).join("")}</div>` : "";
    return `<section class="relato">
      <h2>Tu sala</h2>
      <p class="codigo-sala" aria-label="Código de la sala">${esc(r.codigo)}</p>
      ${libres > 0 ? boton("invitar", "Invitar con un enlace", "Mándalo por WhatsApp: lo tocan y entran directo", r.jugadores.length ? "" : "principal") : ""}
      <p class="cuerpo">También pueden escribir el código en <b>Cooperativo online → Unirme con un código</b>. Caben ${M.MAX_GRUPO} héroes: ${libres > 1 ? `quedan ${libres} lugares` : libres === 1 ? "queda 1 lugar" : "la sala está llena"}.</p>
      <div class="resumen"><div>Dificultad<b>${esc(M.DIFICULTAD[r.dif].nombre)}</b></div><div>Héroes<b>${total} de ${M.MAX_GRUPO}</b></div><div>Personas<b>${1 + r.jugadores.length}</b></div></div>
      ${r.jura && r.jura.length ? `<p class="aviso honor">Juramentos para todo el grupo: ${esc(nombresJura(r.jura))}.</p>` : ""}
      ${listaSala({ ...r, rol: "anfitrion" })}
      ${sumarIA}
      <p class="cifra">La horda crece con el grupo: más vida y más ataque, y en grupos grandes cada enemigo golpea a varios. Cada uno gana su oro, abre su cofre y compra lo suyo. Tú decides cuándo seguir entre peleas.</p>
      ${boton("empezar_online", "Empezar la partida", total < 2 ? "Espera a alguien o suma un compañero IA" : presentes ? "" : "Alguien no está conectado", total < 2 ? "" : "principal", total < 2 || !presentes)}
      ${boton("cerrar_sala", "Cerrar la sala")}
    </section>`;
  }
  function salaInvitado(r) {
    return `<section class="relato">
      <h2>Sala ${esc(r.codigo)}</h2>
      <p class="cuerpo">Estás dentro como ${NOMBRE_CLASE[r.miClase]}. ${r.jugando ? "Entrando a la partida..." : `Esperando a que ${esc(r.anfitrion || "quien creó la sala")} empiece la partida...`}</p>
      ${r.jugando ? "" : selectorAspecto(r.miClase)}
      ${r.anfitrionPresente === false && !r.jugando ? '<p class="aviso malo">Quien creó la sala no está conectado.</p>' : ""}
      ${r.jura && r.jura.length ? `<p class="aviso honor">Esta sala juró: ${esc(nombresJura(r.jura))}. Vale para todo el grupo y también ganas Honor.</p>` : ""}
      ${r.jugadores ? listaSala({ ...r, rol: "invitado" }) : ""}
      <p class="cifra">Lo que descubras y ganes aquí (páginas, hazañas, logros y récords) se guarda en tu celular.</p>
      ${r.jugando ? "" : boton("invitar", "Invitar a otra persona", "Manda el enlace de esta sala")}
      ${boton("salir_sala", "Salir de la sala")}
    </section>`;
  }

  /* ------------------------------------------------------------ MODO Y COMPANEROS */
  function elegirModo(clase) {
    return `<section class="relato">
      <h2>¿Solo o acompañado?</h2>
      <div class="pila">
        ${boton("modo", "Solo", "La aventura de siempre", "principal", false, "solo")}
        ${boton("modo", "Con compañeros", `De 1 a ${M.MAX_GRUPO - 1} héroes que maneja el juego, cada uno con su kit completo. La horda crece con el grupo`, "", false, "coop")}
        ${boton("volver_dificultad", "Volver")}
      </div>
    </section>`;
  }

  function elegirCompa(clase, lista) {
    const lleno = lista.length >= M.MAX_GRUPO - 1;
    const tarjetas = M.CLASES.map((k) => {
      const info = M.COMPANEROS[k];
      const nom = window.MD_DATOS.tablas["compa_nom_" + k];
      const n = lista.filter((x) => x === k).length;
      return `<button class="boton clase compa${n ? " elegida" : ""}" data-accion="compa" data-valor="${k}"${lleno ? " disabled" : ""}>
        ${retrato(k, "chico")}
        <h3>${esc(nom)} <span class="tenue">| ${NOMBRE_CLASE[k]}${n ? ` | x${n}` : ""}</span></h3>
        <span class="rol">${esc(info.quien)} ${esc(M.INFO_CLASE[k].rol)}</span>
      </button>`;
    }).join("");
    const elegidos = lista.length ? `<ul class="lista-sala"><li class="h0"><b>Tú</b> <span class="tenue">${NOMBRE_CLASE[clase]}</span></li>${lista.map((k, i) =>
      `<li class="h${i + 1}"><b>${esc(window.MD_DATOS.tablas["compa_nom_" + k])}</b> <span class="tenue">${NOMBRE_CLASE[k]} | IA</span> <button class="mini" data-accion="quitar_compa" data-valor="${i}" aria-label="Quitar">quitar</button></li>`).join("")}</ul>` : "";
    return `<section class="relato">
      <h2>Elige a tus compañeros</h2>
      <p class="cuerpo">Hasta ${M.MAX_GRUPO - 1}. Cada uno juega con el kit completo de su clase, gana su oro, abre su cofre y compra en Tobías por su cuenta.</p>
      ${elegidos}
      <div class="pila">${tarjetas}</div>
      ${boton("empezar_grupo", lista.length ? `Empezar con ${lista.length} compañero${lista.length > 1 ? "s" : ""}` : "Elige al menos uno", "", "principal", !lista.length)}
      ${boton("modo_volver", "Volver")}
    </section>`;
  }

  /* 0.24: icono de cada habilidad [js/arte_iconos.js] */
  const PIEZA_DE = { hab: "habilidad", a2: "hab2", a3: "hab3", def: "definitiva" };
  const icono = (clase, pieza, extra = "") => { const u = window.MD_ICONOS && window.MD_ICONOS.url(clase, PIEZA_DE[pieza] || pieza); return u ? `<img class="icono ${extra}" src="${u}" alt="" width="32" height="32">` : ""; };
  /* 0.24: los botones que deciden van en una barra fija abajo: siempre a la vista, sin deslizar */
  const pie = (...b) => `<div class="pie">${b.filter(Boolean).join("")}</div>`;

  /* 0.23: el estado de la habilidad en dos palabras; el texto completo sigue en la descripcion y para lectores de pantalla */
  const RAYO = '<svg class="ico rayo" viewBox="0 0 8 10" width="8" height="10" aria-hidden="true"><path d="M4 0h3L5 4h3L2 10l1-4H0z"/></svg>';
  const GOTA = '<svg class="ico gota" viewBox="0 0 8 8" width="9" height="9" aria-hidden="true"><path d="M1 0h2v1h2V0h2v1h1v3H7v1H6v1H5v1H3V6H2V5H1V4H0V1h1z"/></svg>';
  function estadoCorto(e) {
    let m;
    if ((m = e.match(/(\d+) de (energia|ira)/)) && !/^gratis/.test(e)) return m[1] + RAYO;
    if ((m = e.match(/^(\d+) de vida/))) return m[1] + GOTA;
    if ((m = e.match(/^gratis, \+(\d+)/))) return `+${m[1]}` + RAYO;
    if ((m = e.match(/nivel (\d+)/))) return `nivel ${m[1]}`;
    if ((m = e.match(/^lista en (\d+)/))) return `${m[1]} turno${m[1] === "1" ? "" : "s"}`;
    return esc({ "aprendela con un punto": "usa un punto", "silenciado este turno": "mudo", "necesita un espectro": "sin espectro", "necesita 2 runas": "2 runas", "necesita una runa": "1 runa", "la horda no tiene estados": "sin estados" }[e] || e);
  }

  /* 0.11: boton de habilidad. No se desactiva: si no se puede usar, tocarlo muestra por que */
  /* ------------------------------------------------------------ 0.40: JUGADAS ENTRE DOS HEROES */
  const HIZO = { HIELO: "heló a la horda", FUEGO: "prendió a la horda", VENENO: "envenenó a la horda", GUARDIA: "rompió su guardia", PRESA: "acorraló a una presa", GRITO: "lanzó su grito", ALMA: "soltó un alma" };
  const CON_QUE = { VEN: "Frasco de Ácido", FUE: "Frasco de Brasa", ESC: "Frasco de Escarcha", F: "Runa de Fuego", H: "Runa de Hielo", T: "Runa de Trueno" };
  const deQuien = (s, i) => { const h = M.heroeDe(s, i); return h.nom || nomHeroe(h, i); };
  const oLista = (l) => (l.length > 1 ? `${l.slice(0, -1).join(", ")} o ${l[l.length - 1]}` : l[0] || "");
  const conQueRemata = (x) => oLista(x.remata.split(" ").map((r) => M.REMATES[r]));
  const mejorJugada = (s) => M.jugadasListas(s).filter((j) => j.ok).sort((a, b) => !!b.trio - !!a.trio || b.n - a.n)[0];
  function avisoJugada(s) {
    const j = mejorJugada(s); if (!j) return ""; const a = s.combate.abre[j.de], i = M.INFO_CLASE[s.clase], con = CON_QUE[j.op] || i[{ habilidad: "hab", hab2: "a2", hab3: "a3", definitiva: "def" }[j.accion]];
    return `<p class="aviso-jugada" role="status"><span class="h${j.de}"><b>${esc(deQuien(s, j.de))}</b></span> ${HIZO[a.t]}. Remata con <b>${esc(con)}</b>: <b class="jug">${esc(M.JUGADAS[j.id].nombre)}${j.n > 1 ? ` x${j.n}` : ""}${j.trio ? ` y ${esc(M.TRIOS[j.trio].nombre)}` : ""}</b></p>`;
  }
  /* lo que dejaron abierto los demas, para la tira y para la hoja de estados */
  const abiertas = (s) => (s.combate ? M.aberturas(s, -1) : []);
  function jugadasDe(clase, accion) {
    const todo = (x) => (!x ? [] : typeof x === "object" ? Object.values(x) : [x]), ab = todo((M.ABRE[clase] || {})[accion]), re = accion === "definitiva" ? ["DEFINITIVA"] : todo((M.REMATA[clase] || {})[accion]);
    const l = Object.values(M.JUGADAS), r = l.filter((x) => x.remata.split(" ").some((k) => re.includes(k))), linea = (t, x) => (x ? `<p class="cifra jugadas-de"><b class="jug">${t}</b> ${x}</p>` : "");
    return linea("Abre para tu grupo:", ab.length ? esc(oLista(ab.map((k) => M.ABERTURAS[k]))) : "") + linea("Remata:", r.map((x) => `${esc(x.nombre)} <span class="tenue">[${esc(M.ABERTURAS[x.abre])}]</span>`).join(", "));
  }
  const marcaJugada = (s, accion, op) => { const j = M.enGrupo(s) && M.jugadaCon(s, accion, op); return j ? ` <b class="jug">Sale ${esc(M.JUGADAS[j.id].nombre)}${j.trio ? ` y ${esc(M.TRIOS[j.trio].nombre)}` : ""}</b>` : ""; };
  function hojaJugadas() {
    const col = M.coleccion().jugadas || {}, l = Object.entries(M.JUGADAS), n = l.filter(([k]) => col[k]).length, t = Object.entries(M.TRIOS), nt = t.filter(([k]) => col[k]).length;
    return `<p class="cuerpo">En grupo, un héroe abre y otro remata antes de que el primero vuelva a jugar. También funciona con los compañeros IA. Si el que remata deja otra abertura, el siguiente puede seguir la cadena, y cada eslabón pega más.</p>
      <p class="cifra">Descubriste ${n} de ${l.length}.</p>
      <div class="lista-lore">${l.map(([k, x]) => `<div class="entrada jugada${col[k] ? "" : " oculta"}"><span><b>${col[k] ? esc(x.nombre) : "???"}</b>${col[k] ? ` <span class="tenue">${col[k]} ${col[k] === 1 ? "vez" : "veces"}</span>` : ""}</span>
        <span class="cifra"><b class="jug">${esc(M.ABERTURAS[x.abre])}</b> y luego ${esc(conQueRemata(x))}</span>${col[k] ? `<span class="cifra">${esc(x.que[0].toUpperCase() + x.que.slice(1))}.</span>` : ""}</div>`).join("")}</div>
      <h3>Jugadas de tres</h3>
      <p class="cuerpo">Tres héroes distintos en la misma cadena: el primero abre, el segundo remata y abre, el tercero remata. Con qué remata el tercero decide cuál sale.</p>
      <p class="cifra">Descubriste ${nt} de ${t.length}.</p>
      <div class="lista-lore">${t.map(([k, x]) => `<div class="entrada jugada${col[k] ? "" : " oculta"}"><span><b>${col[k] ? esc(x.nombre) : "???"}</b>${col[k] ? ` <span class="tenue">${col[k]} ${col[k] === 1 ? "vez" : "veces"}</span>` : ""}</span>
        <span class="cifra">El tercero remata con <b class="jug">${esc(conQueRemata(x))}</b></span>${col[k] ? `<span class="cifra">${esc(x.que[0].toUpperCase() + x.que.slice(1))}.</span>` : ""}</div>`).join("")}</div>`;
  }

  function botonHab(h, aturdido, clase, jug = null) {
    const apagado = !h.ok || aturdido;
    const titulo = `${esc(h.nombre)}`;
    return `<button class="boton habil${h.accion === "definitiva" && h.ok ? " lista" : ""}${apagado ? " apagado" : ""}${jug && !apagado ? " remata" : ""}" data-accion="${h.accion}" data-habil="1"${apagado ? ' aria-disabled="true"' : ""} aria-label="${esc(h.nombre)}${h.rango ? `, rango ${h.rango}` : ""}: ${esc(h.estado)}${jug && !apagado ? `. Remata: ${esc(M.JUGADAS[jug.id].nombre)}` : ""}">${jug && !apagado ? '<span class="sello" aria-hidden="true">Remata</span>' : ""}<span class="cima">${icono(clase, h.accion)}<span class="detalle">${estadoCorto(h.estado)}</span></span><span class="nom">${titulo}</span></button>`;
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
      <div class="titulo-pieza">${icono(s.clase, pieza, "grande")}<div><p class="tipo-pieza">${esc(d.tipo)}</p><h3>${esc(d.nombre)}</h3></div></div>
      <p class="cuerpo">${esc(d.texto)}</p>
      ${usable && M.enGrupo(s) ? jugadasDe(s.clase, pieza) : ""}
      ${d.extra ? `<p class="cifra">${esc(d.extra)}</p>` : ""}
      ${filas ? `<table class="tabla-equipo">${filas}</table>` : ""}
      ${usable ? boton("usar_hab", `Usar ${esc(d.nombre)}`, puede ? "" : "No se puede usar ahora", puede ? "principal" : "", !puede, pieza) : ""}
      ${boton("toque", toque ? "Usar con un toque: sí" : "Usar con un toque: no", toque ? "Tocar una habilidad la usa; mantenla presionada para ver esto" : "Tocar una habilidad muestra esta hoja primero", toque ? "lista" : "", false, toque ? "no" : "si")}
      ${boton("kit", "Ver todo tu kit", "Don, activas, pasiva y definitiva")}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  /* 0.13: hoja generica para elegir una opcion de una habilidad */
  const hojaOpciones = (titulo, intro, filas, extra = "") => `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="${titulo}">
      <h3>${titulo}</h3>
      <p class="cifra">${intro}</p>
      ${extra}
      ${filas}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;

  /* 0.13: Cazadora. Cada trampa tiene su dibujo ASCII, como los sprites */
  const DIB_TRAMPA = { CEPO: ">v<", MINA: "(*)", ABROJOS: "xXx", RED: "#=#", ESCARCHA: "*.*", SENUELO: "\\o/" };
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
      return boton("usar", `${glifo(k)} Runa de ${M.RUNAS_R[k]}`, `${QUE_RUNA[k]()}. <b>${cj}</b>${marcaJugada(s, "habilidad", k)}`, "", false, `habilidad:${k}`);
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
  const SPR_ALMA = { ESQ: "S", B1: "G", C1: "GC", L1: "L", B2: "S", A2: "SA", N2: "N", B3: "O", C3: "OC", R3: "R", B4: "K", A4: "KA", N4: "N", J: "RO", JC: "CO", JT: "TE", W: "W", WR: "RC", WG: "GR", X: "M" };
  function espectrosHTML(s, conEscena = false) {
    const c = s.combate;
    if (!c || !c.espectros || !c.espectros.length) return "";
    return c.espectros.map((x) => `<section class="espectro${conEscena ? " sin-sprite" : ""}" aria-label="${esc(x.nom)}">
      ${conEscena ? "" : pre(M.sprite(SPR_ALMA[x.alma] || "S"))}
      <div class="pila" style="gap:2px">
        <span class="nombre">${esc(x.nom)}</span>
        ${medidor(x.hp, x.max)}
        <span class="cifra">${Math.max(0, x.hp)}/${x.max} | ${x.t} turno${x.t === 1 ? "" : "s"}${x.alma !== "ESQ" && !conEscena ? ` | ${esc(M.textoAlma(x.alma))}` : ""}</span>
      </div>
    </section>`).join("");
  }

  const nombreBreb = (id) => (M.BREBAJES.find((b) => b.id === id) || {}).nombre || id;

  /* v8.1: el Frasco del Alquimista [elige el estado] */
  function hojaFrasco(s) {
    const c = s.combate;
    const n = (k) => (k === "VEN" ? (c.veneno > 0 ? c.venAcum : 0) : k === "FUE" ? (c.quemado > 0 ? c.queAcum : 0) : c.hielo);
    const tope = { VEN: M.cfg("tope_veneno"), FUE: M.cfg("tope_quemado"), ESC: M.cfg("tope_hielo") };
    const que = { VEN: "Veneno: daño cada turno durante varios turnos", FUE: "Fuego: más daño por turno, dura menos", ESC: "Escarcha: la horda pega menos; con 3 queda hecha hielo" };
    const piso5 = M.tipoPiso(s) === 5;
    const filas = Object.entries(M.FRASCOS).map(([k, nom]) =>
      boton("usar", `Frasco de ${nom}`, `${que[k]} | ahora x${n(k)} de ${tope[k]}${k === "ESC" && piso5 ? " | a este dragón no le hace nada" : ""}${marcaJugada(s, "habilidad", k)}`, "", false, `habilidad:${k}`)).join("");
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Frasco">
      <h3>Frasco</h3>
      <p class="cifra">Daño a toda la horda y una acumulación del estado que elijas. Cuesta ${s.costoHab} de energía.</p>
      ${filas}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  /* v8.1: el Brebaje [elige cual y para quien: tu o un aliado en pie] */
  function hojaBrebaje(s, dest) {
    const g = M.grupo(s);
    const yo = s.activo || 0;
    const aliados = g.filter((h) => h.i !== yo && !h.caido);
    const d = dest === "yo" || !aliados.some((h) => String(h.i) === String(dest)) ? "yo" : String(dest);
    const quien = aliados.length ? `<div class="pestanas" role="group" aria-label="Para quién">
        <button class="pestana${d === "yo" ? " activa" : ""}" data-accion="breb_dest" data-valor="yo" aria-pressed="${d === "yo"}">Para ti</button>
        ${aliados.map((h) => `<button class="pestana h${h.i}${d === String(h.i) ? " activa" : ""}" data-accion="breb_dest" data-valor="${h.i}" aria-pressed="${d === String(h.i)}">${esc(nomHeroe(h, h.i))}</button>`).join("")}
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

  /* ------------------------------------------------------------ PISO */
  /* 0.42: con que amanecio el piso */
  const rasgoDe = (s) => (s.combate && s.combate.puerta ? null : M.RASGOS[s.rasgo] || null);
  const efectosRasgo = (x) => `<span class="rasgo-bien">${esc(x.bien)}.</span> <span class="rasgo-mal">${esc(x.mal)}.</span>`;
  function rasgoHTML(s) {
    const x = rasgoDe(s); if (!x) return ""; const u = window.MD_ICONOS && window.MD_ICONOS.url("Rasgo", s.rasgo);
    return `<div class="rasgo">${u ? `<img class="icono" src="${u}" alt="" width="32" height="32">` : ""}<div><p class="rasgo-nom"><b>${esc(x.nombre)}.</b> ${esc(x.txt)}</p><p class="cifra">${efectosRasgo(x)}</p></div></div>`;
  }
  function introPiso(s, ctx = CTX0) {
    const p = M.datosPiso(s);
    return `<section class="relato">
      <p class="tenue">${s.piso > 5 ? `Abismo | piso ${s.piso}` : `Piso ${s.piso} de 5`}</p>
      <h2>${esc(p.piso_nombre)}</h2>
      <p class="cuerpo">${s.piso > 5 ? "Bajo el Nido no hay oro: hay oscuridad y algo que respira. Cada piso es más profundo, y los enemigos, más fuertes." : esc(INTRO_PISO[s.piso] + (s.piso === 3 ? " " + M.reyDe(s).intro : ""))}</p>
      ${s.piso > 5 && M.tipoPiso(s) === 3 ? `<p class="aviso malo">En la última pelea te espera ${esc(M.reyDe(s).corto)}.</p>` : ""}
      ${s.diario && s.diario.j ? jugadaDiaHTML(s.diario.j, s.clase, s.diario.hechas || 0) : ""}
      ${s.piso > 5 && M.tipoPiso(s) === 5 ? '<p class="aviso malo">Un rugido sube desde lo profundo: te espera un dragón.</p>' : ""}
      ${s.piso > 5 ? `<p class="cifra">Presión del Abismo: enemigos x${(M.presionAbismo(s.piso) / 100).toFixed(1)}${M.coleccion().records.length ? ` | tu récord: piso ${M.coleccion().records[0].piso}` : ""}</p>` : ""}
      ${s.sinVentajas ? '<p class="cifra">★ Partida sin ventajas</p>' : ""}
      ${juraPartida(s)}
      ${M.enGrupo(s) ? `<p class="cifra">Grupo de ${M.nGrupo(s)}: la horda crece contigo [+${M.ESCALA_GRUPO.vida[M.nGrupo(s) - 1] - 100}% de vida, +${M.ESCALA_GRUPO.atk[M.nGrupo(s) - 1] - 100}% de ataque${M.ESCALA_GRUPO.golpes[M.nGrupo(s) - 1] > 1 ? `, cada enemigo golpea a ${M.ESCALA_GRUPO.golpes[M.nGrupo(s) - 1]}` : ""}].</p>` : ""}
      ${rasgoHTML(s)}
      <p class="tenue">Te esperan ${s.hordasTotal} ${s.hordasTotal > 1 ? "hordas" : M.esFinal(s) ? "batalla final" : "batalla contra el dragón"}. Al terminar, Tobías tiene su puesto.</p>
      ${s.mapa ? `<h3>Mapa del piso</h3>${mapaHTML(s)}` : ""}
      ${ctx.mando ? pie(boton("salir_intro", "Entrar al combate", "", "principal")) : esperaMando(ctx, "decide cuándo entrar")}
    </section>`;
  }

  function contrato(s, ctx = CTX0) {
    const o = s.oferta;
    return `<section class="relato">
      <p class="tenue">Piso ${s.piso}</p>
      <h2>Tablón del Gremio</h2>
      <p class="cuerpo">El Gremio de Aventureros clavó un encargo nuevo en la pared:</p>
      <p class="aviso">${esc(M.textoContrato(o.contrato))}</p>
      <div class="resumen"><div>Recompensa<b class="oro">${o.oro} oro</b></div><div>Y además<b>+1 objeto</b></div><div>Si fallas<b>nada</b></div></div>
      <p class="cifra">El objeto extra aparece en el cofre al final del piso. Si no lo cumples, no pierdes nada.${M.enGrupo(s) ? " En grupo, cada uno que lo cumpla recibe su premio." : ""}</p>
      ${ctx.mando ? pie(boton("contrato", "Aceptar", "", "principal", false, "si"), boton("contrato", "Ignorarlo", "", "", false, "no")) : esperaMando(ctx, "decide si acepta el contrato")}
    </section>`;
  }

  function guardian(s, ctx = CTX0) {
    const G = M.cuevaDe(s), quien = G.corto, el = G.spr === "W";
    return `<section class="relato">
      <h2>${el ? "La Cueva del Guardián" : "La cueva de " + esc(quien)}</h2>
      ${graficos() === "texto" ? pre(M.sprite(G.spr)) : `<span class="retrato grande cueva" data-retrato="${G.spr}" aria-hidden="true"></span>`}
      <p class="cuerpo">${esc(G.cuenta)}</p>
      <p class="aviso">${el ? "Si lo derrotas, ganas" : "Entre sus cosas brilla algo que no es suyo. Si ganas, te llevas"} la Escama del Guardián: la próxima vez que caigas, te levantas con toda tu vida. También suelta una Piedra Rúnica.</p>
      <p class="cifra">Es mucho más fuerte que cualquier enemigo del piso y ${esc(G.aviso)}.</p>
      ${ctx.mando ? pie(boton("guardian", el ? "Desafiarlo" : "Entrar", "Vida x4 y ataque x1.5", "principal", false, "si"), boton("guardian", el ? "Dejarlo dormir" : "Seguir de largo", "", "", false, "no")) : esperaMando(ctx, "decide si entran a la cueva")}
    </section>`;
  }

  /* 0.14: como se dibuja el juego [ajuste de este celular] */
  const GRAFICOS = [["clasico", "Clásico", "pixel art a color"], ["ocho", "8 bits", "bloques y pocos colores, como una consola antigua"], ["oscuro", "Oscuro", "en sombra, con luz de antorcha"], ["texto", "Texto", "los dibujos del CMD"]];
  const graficos = () => { const g = M.coleccion().ajustes.graficos; return GRAFICOS.some((x) => x[0] === g) ? g : "clasico"; };
  const graficosHTML = () => `<div class="graficos" role="group" aria-label="Gráficos">${GRAFICOS.map(([id, nom, d]) => `<button class="pestana${graficos() === id ? " activa" : ""}" data-accion="graficos" data-valor="${id}" aria-pressed="${graficos() === id}">${nom}<span class="cifra">${d}</span></button>`).join("")}</div>`;

  /* ------------------------------------------------------------ COMBATE */
  function spriteDe(e) {
    if (e.tipo === "D" || e.eco === "D") return SPRITE_DRAGON;
    if (e.tipo === "Q") return SPRITE_PUERTA;
    const l = M.sprite(e.spr);
    return l.length ? l : ["  ?  "];
  }

  /* Familia de cada sprite: le da su color en pantalla */
  const FAMILIA = { G: "goblin", GC: "goblin", L: "slime", LS: "slime", S: "hueso", SA: "hueso", N: "nigro", O: "orco", OC: "orco",
    RO: "orco", R: "ladron", K: "caballero", KA: "caballero", M: "mimic", W: "guardian", CO: "caballero", TE: "nigro", RC: "nigro", GR: "guardian", D: "dragon" };

  /* Estados de toda la horda, con sus acumulaciones */
  function estadosHorda(s) {
    const c = s.combate, ch = [];
    if (c.venAcum > 0 && c.veneno > 0) ch.push(["veneno", `Veneno x${c.venAcum}`, `${c.venAcum * M.cfg("dano_veneno")} por turno, ${c.veneno} turno${c.veneno > 1 ? "s" : ""}`]);
    if (c.queAcum > 0 && c.quemado > 0) ch.push(["fuego", `Fuego x${c.queAcum}`, `${c.queAcum * M.cfg("dano_quemado")} por turno, ${c.quemado} turno${c.quemado > 1 ? "s" : ""}`]);
    if (c.hielo > 0) ch.push(["hielo", `Escarcha x${c.hielo}`, `pega ${c.hielo * M.cfg("hielo_red")}% menos`]);
    if (c.hieloRoto === 1) ch.push(["hielo", "Hecha hielo", `tu próximo golpe +${M.cfg("hielo_bono")}%`]);
    if (c.aturdido > 0) ch.push(["aturdido", "Aturdida", `pierde ${c.aturdido} turno${c.aturdido > 1 ? "s" : ""}`]);
    if (c.abrojos > 0) ch.push(["sangrado", "Abrojos", `pega ${M.cfg("abrojos")}% menos, ${c.abrojos} turno${c.abrojos > 1 ? "s" : ""}`]);
    if (c.hordaSil > 0) ch.push(["silencio", "Silenciada", "sin habilidades"]);
    return ch;
  }
  function hordaEstadosHTML(s) {
    const ch = s.combate ? estadosHorda(s) : [];
    if (rasgoDe(s)) ch.unshift(["rasgo", rasgoDe(s).nombre, `${rasgoDe(s).bien}. ${rasgoDe(s).mal}`]);
    if (!ch.length) return "";
    return `<div class="chips horda-estados" aria-label="Estados de la horda">${ch.map(([k, t, d]) =>
      `<span class="chip ch-${k}"><b>${esc(t)}</b> ${esc(d)}</span>`).join("")}</div>`;
  }

  /* 0.23: una sola tira sobre el dibujo con lo que hay en juego [horda, espectros, trampas]; al tocarla se abre el detalle */
  function tiraHTML(s) {
    const turnos = (d) => { const m = d.match(/(\d+) turno/); return m ? ` <span>${m[1]}t</span>` : ""; };
    const ch = estadosHorda(s).map(([k, n, d]) => `<span class="chip ch-${k}"><b>${esc(n)}</b>${turnos(d)}</span>`);
    (s.combate.espectros || []).forEach((x) => ch.push(`<span class="chip ch-espectro"><b>${esc(x.nom.replace(/^Espectro de(l)? /, ""))}</b> ${Math.max(0, x.hp)}/${x.max} <span>${x.t}t</span></span>`));
    for (let i = 0; i < M.nGrupo(s); i++) {
      const hc = M.combateDe(s, i);
      (hc.trampas || []).forEach((id) => ch.push(`<span class="chip"><b>${esc(M.nombreTrampa(id))}</b></span>`));
      if (hc.circulo) ch.push(`<span class="chip"><b>Círculo de ${M.RUNAS_R[hc.circulo.k]}</b> <span>${hc.circulo.t}t</span></span>`);
    }
    abiertas(s).forEach((a) => ch.unshift(`<span class="chip ch-abre"><b>${esc(M.ABERTURAS[a.t])}</b> <span>${esc(a.de === s.activo ? "tú" : deQuien(s, a.de))}</span></span>`));
    if (s.diario && s.diario.j && (s.diario.hechas || 0) < M.JUGADA_MAX) ch.unshift(`<span class="chip ch-dia"><b>${esc(M.JUGADAS[s.diario.j.jugada].nombre)}</b> <span>${s.diario.hechas || 0} de ${M.JUGADA_MAX}</span></span>`);
    if (rasgoDe(s)) ch.unshift(`<span class="chip ch-rasgo"><b>${esc(rasgoDe(s).nombre)}</b></span>`);
    return ch.length ? `<button class="tira" data-accion="estados" aria-label="Estados de la pelea: ver el detalle">${ch.join("")}</button>` : "";
  }
  function hojaEstados(s) {
    const h = estadosHorda(s), mio = estadosHeroe(s), campo = espectrosHTML(s, true) + sueloHTML(s);
    const fila = (n, d) => `<p class="cifra"><b class="talento">${esc(n)}</b>${d ? `: ${esc(d)}` : ""}</p>`;
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Estados de la pelea">
      ${rasgoDe(s) ? `<h3>El piso</h3><p class="cifra"><b class="talento">${esc(rasgoDe(s).nombre)}</b>: ${efectosRasgo(rasgoDe(s))}</p>` : ""}
      ${s.diario && s.diario.j ? jugadaDiaHTML(s.diario.j, s.clase, s.diario.hechas || 0) : ""}
      <h3>La horda</h3>
      ${h.map(([, n, d]) => fila(n, d)).join("") || '<p class="cifra">Sin estados.</p>'}
      <h3>Tu héroe</h3>
      ${mio.map((x) => fila(x)).join("") || '<p class="cifra">Sin estados.</p>'}
      ${campo ? `<h3>En el campo</h3>${campo}` : ""}
      ${M.enGrupo(s) ? `<h3>Para rematar</h3>${abiertas(s).map((a) => fila(`${M.ABERTURAS[a.t]}, de ${a.de === s.activo ? "ti" : deQuien(s, a.de)}`, `${a.de === s.activo ? "otro héroe remata" : "remata"} con ${oLista([...new Set(Object.values(M.JUGADAS).filter((x) => x.abre === a.t).map(conQueRemata))])}`)).join("") || '<p class="cifra">Nadie dejó una abertura todavía.</p>'}` : ""}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  function enemigoHTML(s, e, i, objetivo, conEscena = false) {
    const caido = e.hp <= 0;
    const etq = [];
    if (e.estados && e.estados.apunta) etq.push("apuntando: tiro doble");
    if (e.tipo === "R" && e.botin) etq.push(`lleva ${e.botin} de tu oro`);
    if (e.tipo === "C") etq.push(s.combate && ((s.piso - 1) % 5) + 1 >= 3 ? "cura y puede silenciarte" : "cura a la horda");
    if (e.tipo === "A") etq.push("ignora tu defensa");
    if (e.tipo === "W") etq.push(s.combate && s.combate.reina && e.gua === "CUARZO" ? `espejos: devuelve ${M.ESPEJO}% del golpe` : s.combate && s.combate.hondo && e.gua === "CAVADOR" ? "bajo tierra: casi no le llegas" : (M.CUEVAS[e.gua] || M.CUEVAS.GUARDIAN).etq);
    if (e.tipo === "J") etq.push(e.rey === "COLOSO" && s.combate && s.combate.mazo ? "horno abierto: recibe +30% de daño" : (M.REYES[e.rey] || M.REYES.GORRASH).etq);
    if (e.tipo === "D") etq.push(e.dra === "KORVATH" && s.combate && s.combate.levanto ? "ya se levantó: esta es la última" : M.dragonDe(s).etq);
    if (e.tipo === "Q" && conEscena) etq.push("solo la runa puede vencerlo");
    if (e.eco) etq.push("eco de un carcelero");
    if (e.afijo) etq.push(M.AFIJOS[e.afijo].txt);
    if (e.desarme > 0) etq.push("desarmado");
    if (e.atrapado > 0) etq.push("atrapado: no ataca");
    if (e.marca > 0) etq.push(`marcado: +${e.marcaP}% de daño, ${e.marca} turno${e.marca > 1 ? "s" : ""}`);
    const sangra = e.sang > 0 && !caido && s.combate
      ? `<span class="chips"><span class="chip ch-sangrado"><b>Sangra x${e.sang}</b> ${s.combate.sangVal * e.sang} por turno</span></span>` : "";
    return `<button class="enemigo en-${FAMILIA[e.spr] || "otro"}${caido ? " caido" : ""}${i === objetivo && !caido ? " objetivo" : ""}${e.marca > 0 && !caido ? " marcado" : ""}${e.atrapado > 0 && !caido ? " atrapado" : ""}" data-accion="objetivo" data-valor="${i}"${caido ? " disabled" : ""} aria-label="${esc(e.nombre)}, ${Math.max(0, e.hp)} de ${e.max} de vida">
      ${conEscena ? "" : pre(spriteDe(e), !caido)}
      <div class="pila" style="gap:4px">
        <span class="nombre">${esc(e.nombre)}</span>
        ${medidor(e.hp, e.max)}
        <span class="cifra">${Math.max(0, e.hp)} / ${e.max}</span>
        ${etq.length && !caido ? `<span class="etiquetas">${esc(etq.join(" | "))}</span>` : conEscena && !sangra && s.combate.enemigos.filter((x) => x.hp > 0).length > 1 ? '<span class="etiquetas pista">Toca a otro enemigo para apuntarle</span>' : ""}
        ${sangra}
      </div>
      ${i === objetivo && !caido && !conEscena ? '<span class="marca-objetivo">objetivo</span>' : ""}
    </button>`;
  }

  function cronicaHTML(historial, nuevas, ctx = CTX0, grupo = null) {
    const viejas = historial.slice(-14).map((l) => lineaCronica(l, ctx, grupo)).join("");
    const sep = historial.length && nuevas.length ? '<div class="separador"></div>' : "";
    const recientes = nuevas.map((l, i) => lineaCronica(l, ctx, grupo, ` style="--i:${Math.min(i, 12)}"`).replace('class="linea ', 'class="linea nueva ')).join("");
    return `<div class="cronica" id="cronica" aria-live="polite">${viejas}${sep}${recientes || (historial.length ? "" : '<div class="linea">La horda te mira. Elige tu primer movimiento.</div>')}</div>`;
  }

  /* primero lo urgente: es lo que se alcanza a leer en la ficha */
  function estadosHeroe(s) {
    const c = s.combate;
    const est = [];
    if (c) {
      if (c.cargando) est.push(c.puerta ? "¡Mil ojos: esquiva!" : M.dragonDe(s).aviso);
      if (c.mazo) est.push("¡Puños: esquiva!");
      if (c.reina) est.push("Espejos: no golpees");
      if (c.hondo) est.push(c.marcado === s.activo || !M.enGrupo(s) ? "¡Viene por ti: esquiva!" : `Grumm va por ${esc(M.nombreDe(s, c.marcado))}`);
      if (c.seda > 0) est.push(`En seda: esquiva para soltarte. Haces ${M.SEDA}% menos de daño, ${c.seda} turno${c.seda > 1 ? "s" : ""}`);
      if (c.helado > 0) est.push(`Helado: haces ${M.HELADO}% menos de daño, ${c.helado} turno${c.helado > 1 ? "s" : ""}`);
      if (c.olvido) est.push(`Olvidaste ${M.INFO_CLASE[s.clase][{ habilidad: "hab", hab2: "a2", hab3: "a3" }[c.olvido.a]]}: ${c.olvido.t} turno${c.olvido.t > 1 ? "s" : ""}`);
      if (c.pjAturdido) est.push("Aturdido: pierdes este turno");
      if (c.pjSilencio) est.push("Silenciado: este turno sin habilidades");
      if (c.furia > 0) est.push(`Furia ${c.furia}`);
      if (c.sed > 0) est.push(`Sed de Sangre ${c.sed}`);
      if (c.venenoPj > 0) est.push(`Envenenado x${Math.max(1, c.venPjAcum || 0)}: ${Math.max(1, c.venPjAcum || 0) * M.cfg("veneno_jugador")} por turno, ${c.venenoPj} turno${c.venenoPj > 1 ? "s" : ""}`);
      if (c.pjInmune) est.push("Capa del Juramento");
      if (c.espejo) est.push("Espejo listo");
      if (c.runaTurnos > 0) est.push(`Runa ${{ DOBLE: "de daño doble", REGEN: "de regeneración" }[c.runa]} ${c.runaTurnos}`);
      if (c.invisible) est.push("Invisible");
      if (c.breb && c.breb.t > 0) est.push(`${nombreBreb(c.breb.tipo)} ${c.breb.t}`);
      if (c.pocCampo > 0) est.push(`Poción de Campo ×${c.pocCampo}`);
      if (c.almaGrito > 0) est.push(`Grito de los muertos ${c.almaGrito}`);
      if (c.almaGuardia > 0) est.push(`Guardia de los muertos ${c.almaGuardia}`);
    }
    if (c && c.contra > 0) est.push(`Contrapunto ${c.contra}`);
    if (c && c.himnoFin > 0) est.push(`Himno final ${c.himnoFin}`);
    if (c && c.critSeguro) est.push("Próximo golpe crítico");
    if (s.clase === "Nigromante") est.push(s.almas.length ? `Almas: ${s.almas.map(M.nombreAlma).join(", ")}` : "Saco de almas vacío");
    if (s.escama) est.push("Escama del Guardián");
    if (s.caido) est.unshift("Caído: un aliado puede levantarte con una Poción");
    return est;
  }
  function heroeHTML(s, golpeado) {
    const c = s.combate, est = estadosHeroe(s), en = s.clase === "Berserker" ? "Ira" : "Energía";
    return `<section class="heroe h${s.activo || 0}${s.marco ? " dorado" : ""}${golpeado ? " golpeado" : ""}${s.caido ? " caido" : ""}" aria-label="Tu héroe">
      <div class="cabeza"><h3>${M.enGrupo(s) && s.nom ? `${esc(s.nom)} <span class="tenue">${NOMBRE_CLASE[s.clase]}</span>` : NOMBRE_CLASE[s.clase]}</h3><span class="tenue">nivel ${s.nivel}</span>${c && est.length ? `<button class="estados-mini" data-accion="estados" aria-label="Tus estados: ${esc(est.join(", "))}. Ver el detalle">${esc(est.join(" | "))}</button>` : ""}<span class="empuja oro">${s.oro} oro</span></div>
      <div class="barras">
        <div><span class="cifra">Vida ${Math.max(0, s.vida)} / ${s.vidaMax}</span>${medidor(s.vida, s.vidaMax)}</div>
        <div><span class="cifra">${en} ${s.energia} / ${s.energiaMax}</span>${medidor(s.energia, s.energiaMax, "energia")}</div>
      </div>
      ${s.clase === "Runista" ? tablillaHTML(s) : ""}
      ${c && s.clase === "Cantor" ? cancionHTML(s) : ""}
      <span class="estados">${esc(est.join(" | "))}</span>
    </section>`;
  }

  function combate(s, historial, nuevas, objetivo, golpeado, ctx = CTX0, golpeados = []) {
    const c = s.combate;
    const p = M.datosPiso(s);
    const aturdido = c.pjAturdido;
    const habs = M.habilidades(s), pide = pideAhora(s), jugs = M.enGrupo(s) && s.activo === ctx.yo && c.turnoDe === ctx.yo ? M.jugadasListas(s) : [], avisoJug = jugs.length && !aturdido && !s.caido && !ctx.enviado ? avisoJugada(s) : "";
    const consumibles = s.pociones + s.elixires + s.antidotos + (c.puerta && s.frasco === 1 ? 1 : 0);
    const grupo = M.enGrupo(s) ? M.grupo(s) : null;
    const miTurno = !grupo || (c.turnoDe === ctx.yo && !s.caido);
    const conEscena = MD_ESCENA.puede(s, graficos());
    let mando;
    if (!miTurno) {
      const quien = grupo[c.turnoDe];
      const remoto = quien.control === "remoto" && !quien.ausente;
      mando = `<div class="espera-turno h${c.turnoDe}" role="status">
        <p>${s.caido ? "Estás caído: un aliado puede levantarte con una Poción." : `Turno de <b>${esc(nomHeroe(quien, c.turnoDe))}</b>${remoto ? ": está eligiendo qué hacer." : "."}`}</p>
        ${ctx.mando && remoto ? boton("ia_turno", "Que juegue la IA este turno", "Si no responde") : ""}
        ${boton("equipo", "Equipo", "tus estadísticas")}
      </div>`;
    } else if (ctx.enviado) {
      mando = `<div class="espera-turno" role="status"><p>Enviado. Esperando la respuesta...</p></div>`;
    } else {
      mando = `<nav class="acciones" aria-label="Acciones">
        <div class="fila-hab${pide === "ARTE" ? " pide" : ""}">${habs.map((h) => botonHab(h, aturdido, s.clase, jugs.find((j) => j.accion === h.accion))).join("")}</div>
        <div class="fila-base">
        ${boton("atacar", aturdido ? "Recuperarte" : "Atacar", aturdido ? "Estás aturdido" : `+${s.ganaAtk}${RAYO}`, pide === "GOLPE" ? "ataque pide" : "ataque")}
        ${boton("esquivar", "Esquivar", `${Math.round((1 - 1 / s.probEsquiva) * 100)}%`, c.cargando || c.mazo || c.seda > 0 || (c.hondo && (c.marcado === s.activo || !M.enGrupo(s))) ? "lista" : pide === "TEMPLE" ? "pide" : "", aturdido)}
        ${boton("objetos", "Objetos", String(consumibles), "", aturdido)}
        ${boton("equipo", "Equipo", `nivel ${s.nivel}`)}
        </div>
      </nav>`;
    }
    return `<header class="barra-piso">
        <h2>${c.puerta ? "La última puerta" : esc(p.piso_nombre).replace(/^Abismo - /, "")}</h2>
        <span class="horda">${M.esFinal(s) || c.puerta ? "batalla final" : s.combate.extra ? "pelea extra" : `${s.piso > 5 ? `piso ${s.piso} | ` : "horda "}${s.horda} de ${s.hordasTotal}`}${ctx.online ? ` | sala ${esc(ctx.codigo)}` : ""}</span>
      </header>
      ${ctx.banner || ""}
      ${conEscena ? `<div class="escena" data-escena="combate">${tiraHTML(s)}${avisoJug}</div>` : avisoJug}
      ${runaHTML(s)}
      <section class="horda-lista${conEscena ? " con-escena" : ""}" aria-label="Enemigos">${c.enemigos.map((e, k) => enemigoHTML(s, e, k, objetivo, conEscena)).join("")}</section>
      ${conEscena ? "" : hordaEstadosHTML(s)}
      ${cronicaHTML(historial, nuevas, ctx, grupo)}
      <div class="mando">
      ${grupoHTML(s, ctx, golpeados)}
      ${conEscena ? "" : sueloHTML(s) + espectrosHTML(s)}
      ${heroeHTML(s, golpeado)}
      ${mando}
      </div>`;
  }

  function hojaObjetos(s) {
    const yo = s.activo || 0;
    const otros = M.enGrupo(s) ? M.grupo(s).filter((h) => h.i !== yo) : [];
    const campo = s.clase === "Alquimista" ? [boton("usar", `Poción de Campo ×${s.combate.pocCampo}`, `Bolsillo de Nell: recuperas ${M.cfg("poc_campo")}% de tu vida. Una por pelea. Gasta tu turno.`, s.combate.pocCampo ? "lista" : "", !s.combate.pocCampo, "campo")]
      .concat(otros.map((h) => boton("usar", `Poción de Campo para ${esc(nomHeroe(h, h.i))}`, h.caido ? "Lo levanta. Gasta tu turno." : `Le cura ${M.cfg("poc_campo")}% de su vida [${h.vida}/${h.vidaMax}]. Gasta tu turno.`, h.caido && s.combate.pocCampo ? "lista" : "", !s.combate.pocCampo, `campo:${h.i}`))).join("") : "";
    const aliados = otros.map((h) => boton("usar", `Poción para ${esc(nomHeroe(h, h.i))}`, h.caido ? "Lo levanta con 40% de vida. Gasta tu turno." : `Le cura la mitad de su vida [${h.vida}/${h.vidaMax}]. Gasta tu turno.`,
      h.caido ? "lista" : "", s.pociones <= 0 || (!h.caido && h.vida >= h.vidaMax), `pocion:${h.i}`)).join("");
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Objetos">
      <h3>Mochila</h3>
      ${s.combate.puerta ? boton("usar", "Frasco de la madre de Nell", s.frasco === 1 ? "Recuperas toda tu vida, una sola vez. Gasta tu turno." : "Ya está vacío", s.frasco === 1 ? "lista" : "", s.frasco !== 1, "frasco") : ""}
      ${campo}
      ${boton("usar", `Poción de Vida ×${s.pociones}`, `Recupera ${s.clase === "Alquimista" && s.pasR ? "más de " : ""}50 de vida. Gasta tu turno.`, "", s.pociones <= 0, "pocion")}
      ${boton("usar", `Elixir de Energía ×${s.elixires}`, "Llena tu energía. No gasta tu turno.", "", s.elixires <= 0, "elixir")}
      ${boton("usar", `Antídoto ×${s.antidotos}`, "Quita el veneno. Gasta tu turno.", "", s.antidotos <= 0 || !s.combate.venenoPj, "antidoto")}
      ${aliados ? `<h3>Para tu grupo</h3>${aliados}` : ""}
      ${activosHTML(s)}
      ${boton("cerrar", "Volver al combate")}
    </div></div>`;
  }

  function activosHTML(s) {
    const filas = s.inv.map((slot, i) => {
      if (!slot) return "";
      const o = M.objeto(slot.cod);
      if (!o || o.tipo !== "A") return "";
      const det = slot.cd > 0 ? `Se recarga: faltan ${slot.cd} turnos` : esc(o.desc);
      return boton("usar", esc(o.nombre), det, slot.cd > 0 ? "" : "lista", slot.cd > 0, `activo:${i}`);
    }).join("");
    return filas ? `<h3>Objetos activos</h3><p class="cifra">Se usan sobre tu objetivo actual.</p>${filas}` : "";
  }

  function mochilaHTML(s) {
    const filas = s.inv.map((slot, i) => {
      if (!slot) return `<tr><td class="tenue">${i + 1}. vacía</td><td></td></tr>`;
      const o = M.objeto(slot.cod);
      return `<tr><td>${i + 1}. ${esc(o.nombre)}<span class="cifra" style="display:block">${esc(o.desc)}</span></td><td>${{ C: "pieza", P: "pasivo", A: "activo", R: "combinado" }[o.tipo]}</td></tr>`;
    }).join("");
    return `<table class="tabla-equipo">${filas}<tr><td>Bolsa de runas: ${s.piedras || 0} Piedra${s.piedras === 1 ? "" : "s"} Rúnica${s.piedras === 1 ? "" : "s"}</td><td class="tenue">no ocupan ranura</td></tr></table>`;
  }

  function lineaRuna(r) { return r && r.cod !== "NADA" ? `<span class="cifra runa" style="display:block">${MD_ARTE_EQUIPO.RUNAS[r.cod] ? `<i class="gema" style="--g:${MD_ARTE_EQUIPO.RUNAS[r.cod][0]}" aria-hidden="true"></i>` : ""}${esc(M.textoRuna(r))}</span>` : ""; }

  /* ver: indice del heroe que se muestra [en grupo se puede mirar el equipo de los demas] */
  /* nombre de una pieza con el color de su rareza [la palabra ya esta en el nombre: el color solo ayuda] */
  const nomPieza = (it) => `<span class="rz rz-${M.nivelVisible(it)}">${esc(it.nombre)}</span>`;
  const traje = (s, prueba) => `${s.clase}|${M.aspecto(s, prueba)}`;

  const PESTANAS = [["equipo", "Equipo"], ["kit", "Habilidades"], ["mochila", "Mochila"], ["ajustes", "Ajustes"]];
  function hojaEquipo(base, ctx = CTX0, ver = null, cual = "equipo") {
    const yo = ctx.yo;
    const mio = ver === null || ver === yo || !M.enGrupo(base);
    const s = mio ? base : M.vistaDe(base, ver);
    const a = s.attr;
    const i = M.INFO_CLASE[s.clase];
    const pest = M.enGrupo(base) ? `<nav class="pestanas" aria-label="Equipo de">${M.grupo(base).map((h) =>
      `<button class="pestana h${h.i}${(mio ? yo : ver) === h.i ? " activa" : ""}" data-accion="ver_heroe" data-valor="${h.i}" aria-pressed="${(mio ? yo : ver) === h.i}">${h.i === yo ? "Tú" : esc(nomHeroe(h, h.i))}</button>`).join("")}</nav>` : "";
    const sec = !mio && cual === "ajustes" ? "equipo" : cual;
    const tabs = `<nav class="pestanas" aria-label="Secciones">${PESTANAS.filter(([k]) => mio || k !== "ajustes").map(([k, n]) => `<button class="pestana${sec === k ? " activa" : ""}" data-accion="ver_seccion" data-valor="${k}" aria-pressed="${sec === k}">${n}</button>`).join("")}</nav>`;
    const reliquias = `<h3>Reliquias</h3>
      <p class="cifra">Fragmento de Runa: ${s.fragmento ? `<span class="talento">${esc(window.MD_DATOS.tablas["frag_txt_" + s.clase])}</span>` : '<span class="tenue">no lo tienes [Tobías lo vende]</span>'}</p>
      <p class="cifra">Corona Rúnica: ${s.corona ? `<span class="talento">${esc(M.objetoReceta(s, "CORONA").desc)}</span>` : '<span class="tenue">no la tienes [receta: Piedra Rúnica + Tomo Arcano]</span>'}</p>
      ${s.escama ? '<p class="cifra">Escama del Guardián: <span class="talento">la próxima vez que caigas, te levantas con toda tu vida</span></p>' : ""}
      ${s.bonusAtk || s.bonusDef || s.bonusVida ? `<p class="cifra">Altar de Sangre: +${s.bonusAtk} ataque, +${s.bonusDef} defensa, +${s.bonusVida} vida</p>` : ""}`;
    const cuerpos = {};
    cuerpos.equipo = `
      <h3>${mio ? NOMBRE_HEROE[s.clase] : `${esc(s.nom || "")} <span class="tenue">${NOMBRE_CLASE[s.clase]}</span>`}</h3>
      ${mio ? "" : `<p class="cifra">Vida ${Math.max(0, s.vida)}/${s.vidaMax} | Ataque ${s.ataque} | Defensa ${s.defensa} | Oro ${s.oro} | Pociones ${s.pociones}</p>`}
      <div class="ficha-equipo">${retrato(traje(s), "grande amplio")}
      <table class="tabla-equipo">
        <tr><td>Nivel ${s.nivel}</td><td>${s.xp}/${s.xpSig} XP</td></tr>
        <tr><td>Vida</td><td>${Math.max(0, s.vida)}/${s.vidaMax}</td></tr>
        <tr><td>Ataque</td><td>${s.ataque}</td></tr>
        <tr><td>Defensa</td><td>${s.defensa}</td></tr>
        <tr><td>Crítico</td><td>${s.critico}%</td></tr>
        <tr><td title="Fuerza, Agilidad, Inteligencia">FUE AGI INT</td><td>${a.fue} | ${a.agi} | ${a.int}</td></tr>
      </table></div>
      <table class="tabla-equipo">
        <tr><td>${nomPieza(s.arma)}${lineaRuna(s.arma.runa)}${lineaRuna(s.arma.runa2)}</td><td>+${s.arma.dano} ataque</td></tr>
        <tr><td>${nomPieza(s.casco)}${lineaRuna(s.casco.runa)}</td><td>+${s.casco.def} defensa</td></tr>
        <tr><td>${nomPieza(s.pechera)}${lineaRuna(s.pechera.runa)}</td><td>+${s.pechera.def} defensa</td></tr>
        <tr><td>${nomPieza(s.botas)}${lineaRuna(s.botas.runa)}</td><td>+${s.botas.def} defensa</td></tr>
        <tr><td>Anillo: ${s.anillo ? esc(s.anillo.nombre) : '<span class="tenue">ninguno</span>'}</td><td>${s.anillo ? esc(M.textoAccesorio(s.anillo)) : ""}</td></tr>
        <tr><td>Collar: ${s.collar ? esc(s.collar.nombre) : '<span class="tenue">ninguno</span>'}</td><td>${s.collar ? esc(M.textoAccesorio(s.collar)) : ""}</td></tr>
      </table>
      ${s.jura ? `<h3>Juramentos</h3>${s.jura.map((k) => `<p class="cifra"><b>${esc(M.JURAMENTOS[k].nombre)}:</b> ${esc(M.JURAMENTOS[k].txt)}.</p>`).join("")}` : ""}
      ${reliquias}
      ${mio && M.ASPECTOS[s.clase] ? `<h3>Aspecto</h3>${selectorAspecto(s.clase, s)}` : ""}`;
    cuerpos.kit = `${kitHTML(i, s)}
      <h3>Talentos</h3>
      ${[3, 5, 7].map((n) => {
        const k = s.talentos[n];
        return `<p class="cifra">Nivel ${n}: ${k ? `<span class="talento">${esc(M.talento(s.clase, n, k).texto)}</span>` : '<span class="tenue">todavía no</span>'}</p>`;
      }).join("")}`;
    cuerpos.mochila = mochilaHTML(s);
    cuerpos.ajustes = `<h3>Sonido</h3>
      ${sonidoHTML()}
      <h3>Colecciones</h3>
      ${botonesColeccion()}
      ${boton("vibracion", `Vibración: ${M.coleccion().ajustes.vibrar ? "activada" : "apagada"}`, "En críticos y golpes fuertes, si tu celular la tiene", "", false, M.coleccion().ajustes.vibrar ? "no" : "si")}
      ${boton("tutorial", "Ver el tutorial", s.combate ? "Empieza ahora, en esta pelea" : "Empieza en tu próxima pelea")}
      <h3>Partida</h3>
      ${boton("salir", "Salir de la partida", "Vuelve al menú principal")}`;
    return `<div class="velo" data-accion="cerrar"><div class="hoja con-pie" role="dialog" aria-label="Equipo">
      ${pest}
      ${tabs}
      ${cuerpos[sec]}
      ${pie(boton("cerrar", "Cerrar"))}
    </div></div>`;
  }

  function hojaTalento(s) {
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

  function textoPagina(n, conTitulo = true) {
    return `<p class="tenue">${n > 15 ? "Escrita por ti, la última" : `${n > 10 ? "Notas de Thrain" : "Diario de Borin"} | página ${n} de 15`}</p>
      ${conTitulo ? `<h3>${esc(window.MD_DATOS.tablas["pagt_" + n] || "")}</h3>` : ""}
      <p class="cuerpo pagina">${esc(window.MD_DATOS.paginas[n])}</p>`;
  }
  function hojaPagina(s) {
    return `<div class="velo"><div class="hoja pergamino" role="dialog" aria-label="Página de las Crónicas">
      <p class="aviso">Entre los restos encuentras una página de las Crónicas de Valdren.</p>
      ${textoPagina(s.paginaNueva)}
      <p class="cifra">Puedes releerla cuando quieras en Crónicas de Valdren.</p>
      ${boton("cerrar_pagina", "Guardar la página", "", "principal")}
    </div></div>`;
  }

  function hojaNivel(s) {
    const ops = M.opcionesPunto(s);
    return `<div class="velo"><div class="hoja compacta" role="dialog" aria-label="Subiste de nivel">
      <h3>Nivel ${s.nivel}</h3>
      <p class="cifra">Tus atributos crecen solos. Elige en qué gastar tu punto${s.puntosPendientes > 1 ? ` [te quedan ${s.puntosPendientes}]` : ""}.</p>
      ${s.nivel === 3 ? `<p class="aviso">Desbloqueas tu definitiva: ${esc(M.INFO_CLASE[s.clase].def)}.</p>` : ""}
      ${ops.map((o) => boton("punto", icono(s.clase, o.id) + `<span>${esc(o.txt)}</span>`, o.id === "attr" ? "" : o.rango >= o.max ? "completa" : o.ok ? `rango ${o.rango} de ${o.max}` : `desde el nivel ${o.nivel}`, "", !o.ok, o.id)).join("")}
    </div></div>`;
  }

  /* ------------------------------------------------------------ ENTRE HORDAS, COFRE Y TIENDA */
  function estadoPiso(s) {
    const lineas = [];
    if (s.contrato) lineas.push(`Contrato: ${esc(s.contrato.txt)}`);
    if (s.runaActiva) lineas.push(`Runa lista para la próxima horda: ${{ DOBLE: "daño doble", REGEN: "regeneración", INVIS: "invisibilidad" }[s.runaActiva]}`);
    return lineas.length ? `<div class="aviso pila" style="gap:4px">${lineas.map((l) => `<span>${l}</span>`).join("")}</div>` : "";
  }

  /* 0.20: el pasillo en pixel art; en modo texto no aparece */
  const VISTA_PASILLO = { altar: "Un altar de obsidiana con un corazón que late", fuente: "Una cara enana tallada en la roca de la que brota agua", nell: "Nell, con trenzas, gafas en la frente y una mochila enorme", cofre: "Un cofre cerrado en medio del pasillo", runa: "Tu héroe sobre un círculo de runas encendido", descanso: "Tu grupo descansa junto a una fogata", abierto: "Un cofre que se abre" };
  const escenaPasillo = (tipo, extra = "") => (graficos() === "texto" ? "" : `<div class="escena" data-escena="pasillo" data-tipo="${tipo}"${extra} role="img" aria-label="${VISTA_PASILLO[tipo]}"></div>`);
  const LUZ_RAREZA = { "Raro": "110,170,255", "Epico": "190,120,255", "Legendario": "255,170,60" };

  /* ------------------------------------------------------------ 0.36: EL MAPA DEL PISO
   * Se baja de arriba a abajo. Cada tramo son 3 caminos; las lineas muestran a cuales se llega desde cada uno. */
  const LADO = [50, 150, 250]; // centro de cada carril, sobre 300 de ancho
  /* franja entre dos tramos: las lineas y, encima, la horda que hay que vencer ahi */
  function franja(lineas, rotulo, estado) {
    const l = lineas.map(([a, b, cl]) => `<path class="${cl}" d="M${a} 0C${a} 24 ${b} 20 ${b} 44"/>`).join("");
    return `<div class="franja"><svg viewBox="0 0 300 44" preserveAspectRatio="none" aria-hidden="true">${l}</svg><span class="parada ${estado}">${rotulo}</span></div>`;
  }
  function mapaHTML(s, sel = -1, ctx = CTX0) {
    const m = s.mapa; if (!m) return "";
    const toca = M.tramoPendiente(s), vota = M.seVota(s), votos = (vota && m.votos) || {}, pide = toca >= 0 && (ctx.mando || vota), jefe = M.tipoPiso(s) === 3 ? M.reyDe(s).corto.replace(/^[a-z]/, (c) => c.toUpperCase()) : "", hechas = s.horda - (s.combate ? 1 : 0);
    const estado = (h) => (h <= hechas && s.escena !== "intro_piso" ? "hecha" : h === hechas + 1 || (s.escena === "intro_piso" && h === 1) ? "viene" : "");
    const rotulo = (h) => (h === s.hordasTotal && jefe ? jefe : `Horda ${h}`) + (estado(h) === "hecha" ? " vencida" : "");
    let h = toca > 0 ? "" : `<div class="franja corta"><span class="parada ${estado(1)}">${rotulo(1)}</span></div>`;
    m.tramos.forEach((t, k) => {
      const llega = M.carriles(s, k), fue = m.ido[k], abre = k === toca;
      if (k < toca - 1) return; /* al elegir solo importa de donde vienes */
      const pasado = toca > 0 && k < toca;
      if (pasado) h += `<div class="tramo pasado">${t.map((tipo, c) => `<span class="vengo">${fue === c ? iconoCamino(tipo) + esc(M.CAMINOS_MAPA[tipo].nombre) : ""}</span>`).join("")}</div>`;
      else { h += franja([0, 1, 2].filter((c) => k === 0).map((c) => [150, LADO[c], fue === c ? "ida" : abre ? "abre" : ""]), "", "vacia").replace("franja", k === 0 ? "franja baja" : "franja oculta");
      h += `<div class="tramo" role="group" aria-label="Tramo ${k + 1}">${t.map((tipo, c) => {
        const info = M.CAMINOS_MAPA[tipo], puede = abre && llega.includes(c), cl = fue === c ? "ido" : fue >= 0 || (!llega.includes(c)) ? "cerrado" : puede ? (sel === c ? "elegido" : "puede") : "";
        const quien = abre ? Object.keys(votos).filter((i) => votos[i] === c) : [];
        const dentro = `${iconoCamino(tipo)}<span>${esc(info.nombre)}</span>${quien.length ? `<span class="votos">${quien.map((i) => `<b class="h${i}">${esc(+i === ctx.yo ? "Tú" : nomHeroe(M.heroeDe(s, +i), +i))}</b>`).join("")}</span>` : ""}`;
        return puede && pide ? `<button class="nodo ${cl}" data-accion="camino" data-valor="${c}" aria-pressed="${sel === c}" aria-label="${esc(info.nombre)}: ${esc(info.txt)}">${dentro}</button>`
          : `<span class="nodo ${cl}" title="${esc(info.txt)}">${dentro}</span>`; }).join("")}</div>`; }
      const sig = m.tramos[k + 1], lineas = [];
      if (sig) [0, 1, 2].forEach((a) => [0, 1, 2].forEach((b) => { if (Math.abs(a - b) > 1) return; const de = fue >= 0 ? fue === a : abre ? sel === a : false; lineas.push([LADO[a], LADO[b], fue === a && m.ido[k + 1] === b ? "ida" : de && (fue < 0 || m.ido[k + 1] < 0) ? "abre" : ""]); }));
      else [0, 1, 2].forEach((a) => lineas.push([LADO[a], 150, fue === a ? "ida" : abre && sel === a ? "abre" : ""]));
      lineas.sort((a, b) => (a[2] ? 1 : 0) - (b[2] ? 1 : 0));
      h += franja(lineas, rotulo(k + 2), estado(k + 2));
    });
    return `<div class="mapa" role="group" aria-label="Mapa del piso">${h}<div class="franja corta"><span class="parada tobias">${iconoCamino("tobias")}Tobías</span></div></div>`;
  }
  const iconoCamino = (tipo) => { const u = window.MD_ICONOS && window.MD_ICONOS.url("Camino", tipo); return u ? `<img class="icono" src="${u}" alt="" width="32" height="32">` : ""; };

  function entreHordas(s, historial, mensaje, ctx = CTX0, sel = -1) {
    const r = s.recompensa || { oro: 0, xp: 0 };
    const guardian = r.extra === "guardian", tramo = M.tramoPendiente(s), camino = tramo >= 0 && sel >= 0 ? M.CAMINOS_MAPA[s.mapa.tramos[tramo][sel]] : null;
    const vota = M.seVota(s), miVoto = vota ? (s.mapa.votos || {})[ctx.yo] : undefined, faltan = vota ? M.faltanVotos(s).filter((i) => i !== ctx.yo).map((i) => nomHeroe(M.heroeDe(s, i), i)) : [];
    const botonVoto = () => (camino && sel !== miVoto ? boton("votar", `${miVoto === undefined ? "Votar por" : "Cambiar a"}: ${esc(camino.nombre)}`, `${esc(camino.txt)}.`, "principal")
      : miVoto === undefined ? boton("votar", "Toca un camino para votar", "Verás qué hay antes de decidir", "", true) : "");
    const pieVoto = () => pie(botonVoto(), miVoto !== undefined && ctx.mando && faltan.length ? boton("cerrar_voto", "No esperar más", "Se va con los votos que hay") : "");
    const extras = [];
    if (r.botin) extras.push(`Botín: ${esc(r.botin)}.`);
    if (r.runa) extras.push(`Entre los restos brilla una ${esc(r.runa)}.`);
    if (r.elites) extras.push(`Bono por ${r.elites} élite${r.elites > 1 ? "s" : ""}: +50% de oro y experiencia cada una.`);
    if (r.extra === "mimic") extras.push("Bono por el Mímico: +100%.");
    if (guardian) extras.push("Bono por el Guardián: +200%.");
    return `<section class="relato">
      ${escenaPasillo("descanso")}
      <h2>${guardian ? "La Escama del Guardián" : "Horda derrotada"}</h2>
      <div class="resumen">
        <div>Oro<b>+${r.oro}</b></div>
        <div>XP<b>+${r.xp}</b></div>
        <div>Vida<b>${s.vida}/${s.vidaMax}</b></div>
      </div>
      ${extras.length ? `<div class="aviso pila" style="gap:4px">${extras.map((x) => `<span>${x}</span>`).join("")}</div>` : ""}
      ${guardian ? '<p class="cuerpo">Entre los restos de la bestia brilla una escama dorada. La próxima vez que caigas, te levantas con toda tu vida. Se rompe al usarse.</p>'
        : s.mapa ? "" : '<p class="cuerpo">Recuperas el aliento en el pasillo. No hay mercader hasta que limpies el piso: administra bien tus pociones.</p>'}
      ${s.mapa && s.horda > 0 ? `<h3>${tramo >= 0 ? "Elige por dónde seguir" : "Tu camino"}</h3>
        ${tramo >= 0 ? `<p class="cifra">${tramo + 1 < s.mapa.tramos.length ? "Luego solo se puede seguir recto o pasar al de al lado." : "Es el último tramo antes de " + (M.tipoPiso(s) === 3 ? esc(M.reyDe(s).corto) : "la última horda") + "."}${vota ? " Gana el camino con más votos; si empatan, decide una moneda." : M.enGrupo(s) ? " Todo el grupo va junto." : ""}</p>` : ""}
        ${vota && miVoto !== undefined && faltan.length ? `<p class="aviso" role="status">Ya votaste. Falta: ${esc(lista(faltan))}.</p>` : ""}
        ${mapaHTML(s, sel, ctx)}` : ""}
      ${M.enGrupo(s) ? `${grupoHTML(s, ctx)}<p class="cifra">El que cae en una pelea se levanta al terminarla con 25% de su vida.</p>` : ""}
      ${estadoPiso(s)}
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      <div class="puesto">
        ${boton("pocion_pasillo", "Beber una Poción", M.jura(s, "SED") ? "Juraste no beber" : s.contrato && s.contrato.tipo === 2 ? "Rompe tu contrato Sin Pociones" : `+${50} de vida | te quedan ${s.pociones}`, "mitad", s.pociones <= 0 || s.vida >= s.vidaMax)}
        ${boton("equipo", "Tu equipo", `Ataque ${s.ataque} | Defensa ${s.defensa}`, "mitad")}
      </div>
      ${vota ? pieVoto() : !ctx.mando ? esperaMando(ctx, tramo >= 0 ? "elige el camino" : "decide cuándo seguir")
        : tramo >= 0 ? pie(camino ? boton("ir_camino", `Ir por aquí: ${esc(camino.nombre)}`, `${esc(camino.txt)}.`, "principal") : boton("ir_camino", "Toca un camino del mapa", "Verás qué hay antes de decidir", "", true))
        : pie(boton("pelear", `Seguir: horda ${s.horda + 1} de ${s.hordasTotal}`, "", "principal"))}
    </section>`;
  }

  const EVENTOS = {
    hoguera: { titulo: "Una hoguera de mineros", texto: "Alguien la dejó encendida hace siglos y nunca se apagó. Hay tiempo para una sola cosa." },
    altar: { titulo: "Altar de Sangre", texto: "Un altar del Culto de la Ceniza late como un corazón. Una voz susurra: \"Dame tu sangre y te daré poder.\"", si: "Ofrecer tu sangre", no: "Alejarte" },
    fuente: { titulo: "Fuente misteriosa", texto: "Agua cristalina brota de una grieta en la roca. Huele a hierbas... o a algo peor.", si: "Beber", no: "Seguir de largo" },
    cofre: { titulo: "Cofre solitario", texto: "Un cofre en medio del pasillo, sin trampas a la vista. Demasiado fácil.", si: "Abrirlo", no: "Dejarlo" },
    runa: { titulo: "Una runa enana brilla en el suelo", texto: "Las líneas de Thrain se encienden al pisarlas." },
    nell: { titulo: "Nell, la aprendiz de Tobías", texto: "\"Mi tío ya no baja de su puesto, así que yo traigo lo que sobra. Aquí abajo nadie me cobra alquiler: por eso te lo dejo más barato.\"" },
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
        <div class="puesto">
        ${boton("nell", "Poción", M.jura(s, "SED") ? "Juraste no beber" : `+50 de vida${precio(p.pocion)}`, "tercio", ev.stock <= 0 || s.oro < p.pocion || M.jura(s, "SED"), "pocion")}
        ${boton("nell", "Elixir", `${s.clase === "Berserker" ? "Ira" : "Energía"} llena${precio(p.elixir)}`, "tercio", ev.stock <= 0 || s.oro < p.elixir, "elixir")}
        ${boton("nell", "Antídoto", `Sin veneno${precio(p.antidoto)}`, "tercio", ev.stock <= 0 || s.oro < p.antidoto, "antidoto")}
        </div>
        ${pie(boton("cerrar_evento", "Seguir tu camino", "", "principal"))}`;
    } else if (ev.hecho) {
      cuerpo = `<p class="aviso${ev.malo ? " malo" : ""}">${esc(ev.resultado)}</p>${pie(boton("cerrar_evento", "Seguir", "", "principal"))}`;
    } else if (ev.tipo === "hoguera") {
      const cura = Math.min(s.vidaMax - s.vida, Math.floor((s.vidaMax * M.HOGUERA_VIDA) / 100));
      cuerpo = `<div class="resumen"><div>Vida<b>${s.vida}/${s.vidaMax}</b></div><div>${s.clase === "Berserker" ? "Ira" : "Energía"}<b>${s.energia}/${s.energiaMax}</b></div><div>Ataque<b>${s.ataque}</b></div></div>
        ${pie(boton("evento", "Dormir un rato", `+${cura} de vida${s.clase === "Berserker" ? "" : " y toda tu energía"}`, "principal", false, "si"), boton("evento", "Afilar tu arma", `+${M.HOGUERA_ATK} de ataque permanente`, "", false, "afilar"))}`;
    } else {
      const extra = ev.tipo === "altar"
        ? `<div class="resumen"><div>Cuesta<b>${ev.costo} HP</b></div><div>Tu vida<b>${s.vida}/${s.vidaMax}</b></div><div>Ganas<b>al azar</b></div></div>
           <p class="cifra">Recompensa permanente: +2 de ataque, +1 de defensa o +10 de vida máxima.</p>` : "";
      cuerpo = `${extra}${pie(boton("evento", d.si, "", "principal", false, "si"), boton("evento", d.no, "", "", false, "no"))}`;
    }
    return `<section class="relato">
      ${escenaPasillo(ev.tipo === "hoguera" ? "descanso" : ev.tipo)}
      ${graficos() === "texto" ? '<p class="tenue">Evento del pasillo</p>' : ""}
      <h2>${d.titulo}</h2>
      ${ev.tipo === "cofre" && !ev.hecho && graficos() === "texto" ? pre(M.sprite("M"), false) : ""}
      <p class="cuerpo">${d.texto}</p>
      ${s.mapa && s.mapa.dicho && !ev.hecho ? `<p class="aviso">${esc(s.mapa.dicho)}</p>` : ""}
      ${M.enGrupo(s) && !ev.hecho ? `<p class="cifra">Cada uno decide por su cuenta.${ev.tipo === "cofre" ? " Si es un Mímico, pelea todo el grupo." : ""}</p>` : ""}
      ${cuerpo}
    </section>`;
  }

  function cofre(s) {
    const cf = s.cofre;
    const it = cf.cola[0];
    const auto = cf.auto.length ? `<div class="aviso pila" style="gap:4px"><span>Se guarda solo:</span>${cf.auto.map((x) => `<span>${esc(x)}</span>`).join("")}</div>` : "";
    let decision = "", botones = "";
    if (!it) {
      botones = pie(boton("cofre", cf.volver === "tienda" ? "Seguir hacia Tobías" : "Volver al pasillo", "", "principal", false, "seguir"));
    } else if (it.clase === "equipo") {
      const actual = s[it.pieza];
      const esArma = it.pieza === "arma";
      const vN = esArma ? it.item.dano : it.item.def;
      const vA = esArma ? actual.dano : actual.def;
      const u = esArma ? "ataque" : "defensa";
      const dif = vN - vA;
      decision = `<div class="comparar">
          <div class="nuevo"><span class="etiqueta">Encontraste [${esc(it.rz.nombre)}]</span>${retrato(traje(s, { [it.pieza]: it.item }), "amplio")}<p>${nomPieza(it.item)}</p><p class="${dif > 0 ? "mejor" : "peor"}">+${vN} ${u}</p>${lineaRuna(it.item.runa)}${lineaRuna(it.item.runa2)}</div>
          <div><span class="etiqueta">Llevas</span>${retrato(traje(s), "amplio")}<p>${nomPieza(actual)}</p><p>+${vA} ${u}</p>${lineaRuna(actual.runa)}</div>
        </div>`;
      botones = pie(boton("cofre", "Equipar", dif >= 0 ? `+${dif} de ${u}` : `${dif} de ${u}${it.item.runa.cod !== "NADA" ? ", pero trae runa" : ""}`, dif >= 0 ? "principal" : "", false, "equipar"),
        boton("cofre", "Desguazar", `+${it.desguace} de oro`, dif >= 0 ? "" : "principal", false, "desguazar"));
    } else {
      const actual = s[it.pieza];
      decision = `<div class="comparar">
          <div class="nuevo"><span class="etiqueta">Encontraste [${esc(it.rz.nombre)}]</span><p>${esc(it.item.nombre)}</p><p class="mejor">${esc(M.textoAccesorio(it.item))}</p></div>
          <div><span class="etiqueta">Llevas</span><p>${actual ? esc(actual.nombre) : "Nada"}</p><p>${actual ? esc(M.textoAccesorio(actual)) : ""}</p></div>
        </div>`;
      botones = pie(boton("cofre", "Ponértelo", "", "principal", false, "equipar"), boton("cofre", "Vender", `+${it.desguace} de oro`, "", false, "desguazar"));
    }
    const k = cf.contrato;
    const rs = cf.resumen;
    const resumen = rs ? `<div class="resumen"><div>Oro del piso<b class="oro">+${rs.oro}</b></div><div>Enemigos<b>${rs.enemigos}</b></div><div>Élites<b>${rs.elites}</b></div></div>
      <p class="cifra">Pociones bebidas en este piso: ${rs.pociones}.${rs.honor ? ` Cumpliste tu palabra: <b class="oro">+${rs.honor} de Honor</b>.` : ""}</p>` : "";
    const contratoTxt = k ? `<p class="aviso${k.ok ? "" : " malo"}">${k.ok ? `Contrato cumplido: +${k.oro} de oro y 1 objeto extra en este cofre.` : "Contrato fallido: esta vez no hay recompensa."}<br><span class="cifra">${esc(k.txt)}</span></p>` : "";
    const origen = { piso: "Detrás de la última horda, un cofre con las runas de Valdren todavía cerradas.",
      pasillo: "Es un cofre normal. Por esta vez.", rastro: "El élite llevaba algo encima que no le servía de nada.", mimic: "Entre los dientes del Mímico queda algo que no alcanzó a tragarse." }[cf.origen || "piso"];
    return `<section class="relato">
      ${escenaPasillo("abierto", ` data-origen="${cf.origen || "piso"}" data-luz="${cf.cola.map((x) => LUZ_RAREZA[x.rz && x.rz.nombre]).filter(Boolean).sort().pop() || "255,215,106"}"`)}
      <h2>${cf.origen === "mimic" ? "El estómago del Mímico" : cf.origen === "rastro" ? "Lo que llevaba el élite" : M.enGrupo(s) ? "Tu cofre" : "Un cofre enano"}</h2>
      ${M.enGrupo(s) ? '<p class="cifra">Cada uno abre el suyo: lo que hay aquí es para ti.</p>' : ""}
      ${it ? `<p class="cifra">Trae ${cf.total} objeto${cf.total > 1 ? "s" : ""}. ${cf.cola.length > 1 ? `Quedan ${cf.cola.length} por decidir` : "Queda 1 por decidir"}.</p>` : `<p class="cuerpo">${origen} Trae ${cf.total} objeto${cf.total > 1 ? "s" : ""}.</p>`}
      ${decision}
      ${auto}
      ${contratoTxt}
      ${resumen}
      ${botones}
    </section>`;
  }

  const precio = (n) => `<span class="precio">${n} oro</span>`;
  function tienda(s, mensaje, ctx = CTX0) {
    const p = M.precios(s);
    const alNido = M.tipoPiso(s) === 4;
    return `<section class="relato">
      ${graficos() === "texto" ? "" : '<div class="escena" data-escena="tienda" role="img" aria-label="Tobías, tuerto y barbudo, detrás de su mostrador"></div>'}
      <h2>El puesto de Tobías</h2>
      <div class="resumen">
        <div>Oro<b class="oro">${s.oro}</b></div>
        <div>Vida<b>${s.vida}/${s.vidaMax}</b></div>
        <div>Pociones<b>${s.pociones}</b></div>
      </div>
      ${s.puerta && ctx.mando ? `<button class="boton a-puerta" data-accion="cruzar">${runaThrain(0)}<span>La última puerta<span class="detalle">El jefe final te espera. Es opcional: compra antes lo que necesites</span></span></button>` : s.puerta ? `<p class="aviso">La última puerta está abierta. Quien creó la sala decide si cruzan.</p>` : ""}
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      <div class="puesto">
        ${boton("comprar", "Poción", M.jura(s, "SED") ? "Juraste no beber" : `+50 de vida${precio(p.pocion)}`, "tercio", s.oro < p.pocion || M.jura(s, "SED"), "pocion")}
        ${boton("comprar", "Elixir", `${s.clase === "Berserker" ? "Ira" : "Energía"} llena${precio(p.elixir)}`, "tercio", s.oro < p.elixir, "elixir")}
        ${boton("comprar", "Antídoto", `Sin veneno${precio(p.antidoto)}`, "tercio", s.oro < p.antidoto, "antidoto")}
        ${boton("comprar", "Forjar tu arma", `+4 de ataque [van ${s.forjas}]${precio(p.forja)}`, "mitad", s.oro < p.forja, "forja")}
        ${boton("comprar", "Descansar", M.jura(s, "VELA") ? "Juraste no descansar" : `Recuperas todo${precio(p.descanso)}`, "mitad", M.jura(s, "VELA") || s.oro < p.descanso || (s.vida >= s.vidaMax && s.energia >= s.energiaMax), "descanso")}
        ${s.fragmento ? "" : boton("fragmento", "Fragmento de Runa", `${esc(window.MD_DATOS.tablas["frag_txt_" + s.clase])}${precio(p.fragmento)}`, "", s.oro < p.fragmento)}
        ${boton("taller", "Taller", "Recetas, piezas y runas", "mitad")}
        ${boton("equipo", "Tu equipo", `Ataque ${s.ataque} | Defensa ${s.defensa}`, "mitad")}
      </div>
      ${M.enGrupo(s) ? grupoHTML(s, ctx) : ""}
      <div class="pie">
        ${!M.enGrupo(s) ? boton("avanzar", alNido ? (s.abismo ? `Bajar al piso ${s.piso + 1}: un dragón` : "Bajar al Nido de Ashkar") : `Bajar al piso ${s.piso + 1}`, alNido && !s.abismo ? "La batalla final. La partida se guarda sola" : "La partida se guarda sola", "principal")
          : s.listo ? `<p class="aviso" role="status">Listo. Esperando a: ${esc(M.pendientes(s).join(", "))}.</p>${boton("no_listo", "Seguir comprando")}`
          : boton("avanzar", `Listo para bajar al piso ${s.piso + 1}`, `Se baja cuando estén todos${M.pendientes(s).length > 1 ? ` | faltan: ${esc(M.pendientes(s).filter((n) => n !== (s.nom || "Tu")).join(", "))}` : ""}`, "principal")}
      </div>
    </section>`;
  }

  /* "Ataque 40 → 50 | Vida 125 → 165" en verde si sube, granate si baja */
  function cambiosHTML(lista) {
    if (!lista.length) return "";
    return `<br><span class="cambios">${lista.map((c) => `${esc(c.nombre)} ${c.antes} → <b class="${c.despues > c.antes ? "sube" : "baja"}">${c.despues}</b>`).join(" | ")}</span>`;
  }

  /* ------------------------------------------------------------ TALLER DE TOBIAS */
  function taller(s, seccion, mensaje) {
    const tabs = [["recetas", "Recetas"], ["componentes", "Piezas"], ["mochila", "Mochila"], ["runas", "Runas"]]
      .map(([id, txt]) => `<button class="pestana${seccion === id ? " activa" : ""}" data-accion="seccion" data-valor="${id}" aria-pressed="${seccion === id}">${txt}</button>`).join("");
    let cuerpo = "";
    if (seccion === "recetas") {
      cuerpo = `<p class="cifra">Lo que Tobías vende se compra solo al forjar. Lo que sale de cofres, tráelo tú.</p>` +
        M.recetas().map((r, k) => {
          const e = M.estadoReceta(s, r);
          const o = M.objetoReceta(s, r.res);
          const piezas = e.piezas.map((p) => `${esc(M.objeto(p.cod).nombre)} ${p.bolsa ? "[en tu bolsa]" : p.estado === "tienes" ? "[la tienes]" : p.estado === "compra" ? `[se compra: ${p.precio}]` : "[falta, sale de cofres]"}`).join(" + ");
          const estado = e.yaTiene ? "ya la tienes" : e.falta ? "falta una pieza" : s.oro < e.total ? `te faltan ${e.total - s.oro} de oro` : e.sinLugar ? "mochila llena" : "lista";
          return [estado === "lista" ? 0 : e.yaTiene ? 3 : e.falta ? 2 : 1, boton("forjar", `${esc(o.nombre)} | ${e.total} oro`, `${esc(o.desc)}${cambiosHTML(M.compararReceta(s, k))}<br>${piezas} + forja ${e.oroForja}<br><span class="oro">${estado}</span>`, estado === "lista" ? "lista" : "", estado !== "lista", k)];
        }).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join("");
    } else if (seccion === "componentes") {
      cuerpo = M.componentesTienda().map((cod) => {
        const o = M.objeto(cod);
        const p = Math.trunc(o.precio * M.DIFICULTAD[s.dificultad].precio / 100);
        return boton("pieza", `${esc(o.nombre)} | ${p} oro`, esc(o.desc) + cambiosHTML(M.compararObjeto(s, cod)), "", s.oro < p, cod);
      }).join("");
    } else if (seccion === "mochila") {
      const pd = M.precios(s).desarmar;
      cuerpo = s.inv.map((slot, i) => {
        if (!slot) return `<p class="cifra">${i + 1}. Ranura vacía</p>`;
        const o = M.objeto(slot.cod);
        const comb = M.recetas().some((r) => r.res === slot.cod);
        return `<div class="pila" style="gap:4px">
          ${boton("vender", `${esc(o.nombre)}: vender por ${Math.trunc(o.precio / 2)} oro`, esc(o.desc), "", false, i)}
          ${comb ? boton("desarmar", `Desarmar ${esc(o.nombre)} | ${pd} oro`, "Te devuelve sus dos piezas", "", s.oro < pd, i) : ""}
        </div>`;
      }).join("");
    } else {
      const piedras = s.piedras || 0;
      cuerpo = `<p class="tobias">"Tráeme una Piedra Rúnica y repaso la runa de tu pieza. Cada pasada la sube un nivel, hasta el V. Oro no quiero."</p>
        <p class="cifra">Piedras Rúnicas en tu bolsa: ${piedras}. Las sueltan el jefe del piso 3, el Guardián, los dragones del Abismo, los cofres de cada piso [a veces] y los cofres épicos.</p>` +
        ["arma", "casco", "pechera", "botas"].map((p) => {
          const r = s[p].runa;
          const ok = M.puedeGrabar(s, p);
          const sig = ok ? `sube a nivel ${["", "I", "II", "III", "IV", "V"][r.niv + 1]}: valor ${M.valorRuna(r.cod, r.niv + 1)}` : r.cod === "NADA" ? "sin runa" : "no se puede mejorar";
          return boton("grabar", `${esc(s[p].nombre)}`, `${r.cod !== "NADA" ? esc(M.textoRuna(r)) + "<br>" : ""}${esc(sig)}`, "", !ok || !piedras, p);
        }).join("");
    }
    return `<section class="relato">
      <h2>Taller de Tobías</h2>
      <div class="resumen"><div>Oro<b class="oro">${s.oro}</b></div><div>Mochila<b>${s.inv.filter(Boolean).length}/6</b></div><div>Vida<b>${s.vida}/${s.vidaMax}</b></div></div>
      <nav class="pestanas" aria-label="Secciones del taller">${tabs}</nav>
      ${mensaje ? `<p class="aviso">${esc(mensaje)}</p>` : ""}
      <div class="pila">${cuerpo}</div>
      ${pie(boton("tienda", "Volver al puesto", "", "principal"))}
    </section>`;
  }

  /* ------------------------------------------------------------ COLECCIONES */
  /* 0.29: los cantos con su letra. La cancion abierta suena y el verso que toca se enciende */
  /* 0.32.2: solo las que ya estan grabadas. Al sumar una en GRABADAS aparece aqui */
  const grabadas = () => Object.keys(window.MD_LETRAS.L).filter((k) => window.MD_LETRAS.GRABADAS[k]);
  function canciones(id, volver) {
    const { L, ORDEN, limpio } = window.MD_LETRAS;
    const una = (k) => { const c = L[k], ab = k === id; return `<div class="canto-fila${ab ? " abierta" : ""}"><button class="boton" data-accion="cantar" data-valor="${k}" aria-expanded="${ab}">${ab ? "Detener: " : ""}${esc(c.titulo)}<span class="detalle">${esc(c.donde)}</span></button>
      ${ab ? `<p class="cargando-voz" role="status">Cargando la canción...</p><div class="letra">${ORDEN.map((e, i) => `<p${e === "coro" ? ' class="coro"' : ""}>${c[e].map((v, j) => `<span data-v="${i}-${j}">${esc(limpio(v))}</span>`).join("")}</p>`).join("")}</div>` : ""}</div>`; };
    return `<section class="relato">
      <h2>Cancionero enano</h2>
      <p class="cuerpo">Los cantos de Valdren. Toca uno para escucharlo y seguir la letra.</p>
      <div class="cancionero">${grabadas().map(una).join("")}</div>
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  function cronicas(volver) {
    const col = M.coleccion();
    const items = [...Array(col.paginas[16] ? 16 : 15).keys()].map((i) => i + 1).map((n) => {
      if (!col.paginas[n]) return `<div class="entrada oculta"><span>${n}. ???</span><span class="cifra">${n > 10 ? "aparece en el Abismo" : "cofres y jefes"}</span></div>`;
      return `<details class="entrada"><summary>${n}. ${esc(window.MD_DATOS.tablas["pagt_" + n] || "")}</summary>${textoPagina(n, false)}</details>`;
    }).join("");
    return `<section class="relato">
      <h2>Crónicas de Valdren</h2>
      <p class="cuerpo">El diario de Borin y las notas de Thrain, en el orden en que los encuentras. Se guardan entre partidas.</p>
      <div class="lista-lore">${items}</div>
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  const CATEGORIAS = [
    ["JUG", "Jugadas de grupo"],
    ["Guerrero", "Arsenal del Guerrero"], ["Mago", "Arsenal del Mago"], ["Picaro", "Arsenal del Pícaro"],
    ["Paladin", "Arsenal del Paladín"], ["Berserker", "Arsenal del Berserker"], ["Alquimista", "Arsenal del Alquimista"], ["Nigromante", "Arsenal del Nigromante"],
    ["Cazadora", "Arsenal de la Cazadora"], ["Runista", "Arsenal de la Runista"], ["Cantor", "Arsenal del Cantor"], ["ACC", "Anillos y collares"],
    ["OBJ", "Objetos de mochila"], ["REL", "Reliquias y consumibles"], ["ENC", "Runas"], ["BES", "Bestiario"],
  ];
  function clavesDe(cat) {
    if (cat === "JUG") return Object.keys(M.JUGADAS).concat(Object.keys(M.TRIOS));
    const todas = Object.keys(window.MD_DATOS.lore);
    if (M.CLASES.includes(cat)) return ["AI_", "AC_", "ENC_LEG_", "CI_", "PI_", "BI_", "CC_", "PC_", "BC_"].map((p) => p + cat).filter((k) => window.MD_DATOS.lore[k]);
    if (cat === "REL") return todas.filter((k) => k.startsWith("REL_") || k.startsWith("CON_"));
    if (cat === "ENC") return todas.filter((k) => k.startsWith("ENC_") && !k.startsWith("ENC_LEG_"));
    return todas.filter((k) => k.startsWith(cat + "_"));
  }
  /* ------------------------------------------------------------ 0.47: COMPENDIO DE LAS FAUCES
   * Un solo lugar para lo que se colecciona: jefes con sus medallas, criaturas, heroes y objetos [el Codice del Armero] */
  const CAPITULOS = [["jefes", "Jefes"], ["criaturas", "Criaturas"], ["heroes", "Héroes"], ["objetos", "Objetos"]], METAL = ["bronce", "plata", "oro"];
  const medallas = (n) => `<span class="medallas" role="img" aria-label="${n ? `Medalla de ${METAL[n - 1]}` : "Sin medalla"}">${METAL.map((m, i) => `<i class="${n > i ? m : ""}"></i>`).join("")}</span>`;
  const dibujo = (q) => `<span class="retrato trofeo" data-retrato="${q}" aria-hidden="true"></span>`;
  const visto = (k) => !!M.coleccion().vistos[k], loreDe = (k) => window.MD_DATOS.lore[k], veces = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  /* El jefe que ya venciste se ve a color y se abre con un toque; el que solo viste, en sombra y con su nombre; el resto, en sombra */
  function capJefes() {
    const ks = Object.keys(M.JEFES), total = ks.length * 3, ganadas = M.totalMedallas();
    const sello = (n, m, t, x) => `<li class="${n >= m ? "ganada" : ""}"><span class="medallas"><i class="${n >= m ? METAL[m - 1] : ""}"></i></span><span><b>${t}</b> ${x}</span></li>`;
    const uno = (k) => {
      const J = M.JEFES[k], P = M.PRUEBAS[k], l = loreDe("BES_" + J.bes), v = M.vencido(k), n = M.medalla(k), q = M.marcasDe(k);
      if (!v) return `<div class="jefe falta">${dibujo(J.ret)}<b>${visto("BES_" + J.bes) ? esc(l.nombre) : "???"}</b><span class="cifra">${visto("BES_" + J.bes) ? "Todavía sin vencer" : esc(J.pisos)}</span></div>`;
      return `<details class="jefe m${n}"><summary>${dibujo(J.ret)}<b>${esc(l.nombre)}</b><span class="cifra">${veces(v, "victoria", "victorias")}</span>${medallas(n)}</summary>
        <p class="cuerpo pagina">${esc(l.texto.join(" "))}</p>
        <dl class="marcas-jefe"><div><dt>Victorias</dt><dd>${v}</dd></div><div><dt>Más rápida</dt><dd>${q.rondas ? veces(q.rondas, "ronda", "rondas") : "sin dato"}</dd></div><div><dt>Tu mejor héroe</dt><dd>${q.clase ? NOMBRE_CLASE[q.clase] : "sin dato"}</dd></div></dl>
        <ul class="sellos">${sello(n, 1, "Bronce.", "Véncelo")}${sello(n, 2, `Plata: ${esc(P.nom)}.`, esc(P.txt))}${sello(n, 3, "Oro.", "La misma prueba, en Difícil o Pesadilla")}</ul>
        <p class="cifra">${esc(J.donde)}. ${esc(J.pisos)}</p></details>`;
    };
    const premio = M.tieneMarco()
      ? boton("marco", `Marco dorado: ${M.llevaMarco() ? "puesto" : "guardado"}`, "Rodea la ficha de tu héroe. En una sala, tus amigos también lo ven", "", false, M.llevaMarco() ? "no" : "si")
      : `<p class="cifra">Con las 11 platas ganas el título "${esc(M.HAZANAS.PLATAS.titulo)}". Con los 11 oros, "${esc(M.HAZANAS.OROS.titulo)}" y un marco dorado para tu héroe.</p>`;
    return `<p class="cuerpo">${ganadas ? `<b class="oro">${ganadas} de ${total}</b> medallas. Toca un jefe para ver su prueba.` : `Hay ${ks.length} jefes allá abajo y ${total} medallas. Vence al primero y se queda aquí, a color.`}</p>
      <div class="galeria">${ks.map(uno).join("")}</div>${premio}
      <p class="cifra">Cuentan todas tus partidas, también las de sala. En grupo, cada héroe gana su propia medalla. Las pruebas, los tiempos y los héroes se anotan desde la versión 0.47.</p>`;
  }
  /* criatura: [pagina, dibujo, piso]. Los jefes tienen su propio capitulo */
  const CRIATURAS = [["GOBLIN", "G", 1], ["CHAMAN_GOBLIN", "GC", 1], ["SLIME", "L", 1], ["ESQUELETO", "S", 2], ["ARQUERO_ESQ", "SA", 2], ["NIGROMANTE", "N", 2], ["ORCO", "O", 3], ["CHAMAN_ORCO", "OC", 3], ["LADRON", "R", 3], ["CABALLERO", "K", 4], ["ARQUERO_OSC", "KA", 4], ["NIGRO_OSC", "N", 4], ["MIMIC", "M", 0], ["ELITES", "", 0]];
  function capCriaturas() {
    const n = CRIATURAS.filter(([k]) => visto("BES_" + k)).length;
    const uno = ([k, q, piso]) => { const l = loreDe("BES_" + k), donde = piso ? `Pisos ${piso}, ${piso + 5}, ${piso + 10}...` : k === "MIMIC" ? "Se hace pasar por un cofre" : "En cualquier horda", cuadro = q ? dibujo(q) : '<span class="retrato trofeo estrella" aria-hidden="true">★</span>';
      return visto("BES_" + k) ? `<details class="jefe"><summary>${cuadro}<b>${esc(l.nombre)}</b><span class="cifra">${donde}</span></summary><p class="cuerpo pagina">${esc(l.texto.join(" "))}</p><p class="cifra">${esc(l.fuente)}</p></details>` : `<div class="jefe falta">${cuadro}<b>???</b><span class="cifra">${donde}</span></div>`; };
    return `<p class="cuerpo">Conoces <b class="oro">${n} de ${CRIATURAS.length}</b> criaturas de las hordas. Toca una para leer su página del Bestiario.</p><div class="galeria chica">${CRIATURAS.map(uno).join("")}</div>`;
  }
  function capHeroes() {
    const h = M.coleccion().hazanas || {}, ganaron = M.clasesVencedoras().length;
    const uno = (c) => {
      const l = M.jefesCon(c).sort((a, b) => b[1] - a[1]), n = l.reduce((a, [, x]) => a + x, 0), ash = !!h["C_" + c], dif = !!h["D_" + c], ar = clavesDe(c), va = ar.filter(visto).length;
      const li = (ok, t) => `<li class="${ok ? "ganada" : ""}"><span class="medallas"><i class="${ok ? "oro" : ""}"></i></span><span>${t}</span></li>`;
      return `<details class="jefe${ash ? " m1" : " nuevo"}"><summary>${dibujo(vestido(c))}<b>${NOMBRE_CLASE[c]}</b><span class="cifra">${n ? veces(n, "jefe vencido", "jefes vencidos") : ash ? "Venció a Ashkar" : "Sin jefes vencidos"}</span></summary>
        <ul class="sellos">${li(ash, "Vencer a Ashkar")}${li(dif, "Vencer a Ashkar en Difícil o Pesadilla")}</ul>
        ${l.length ? `<p class="cuerpo">${l.slice(0, 3).map(([k, x]) => `${esc(loreDe("BES_" + M.JEFES[k].bes).nombre)}: ${x}`).join(". ")}.</p>` : ""}
        <div class="pie-jefe">${boton("arsenal", "Ver su arsenal", `${va} de ${ar.length} piezas encontradas`, "", false, c)}</div></details>`;
    };
    return `<p class="cuerpo"><b class="oro">${ganaron} de ${M.CLASES.length}</b> héroes vencieron a Ashkar. Toca uno para ver qué le falta.</p><div class="galeria chica">${M.CLASES.map(uno).join("")}</div>`;
  }
  function capObjetos(cat) {
    const col = M.coleccion(), n = M.contarColeccion(), cats = CATEGORIAS.filter(([id]) => id !== "BES");
    const tabs = cats.map(([id, nombre]) => {
      const ks = clavesDe(id), vistos = ks.filter((k) => (id === "JUG" ? (col.jugadas || {})[k] : col.vistos[k])).length;
      return `<button class="pestana${cat === id ? " activa" : ""}" data-accion="categoria" data-valor="${id}" aria-pressed="${cat === id}">${nombre}<span class="cifra">${vistos}/${ks.length}</span></button>`;
    }).join("");
    const lista = cat === "JUG" ? "" : clavesDe(cat).map((k) => {
      const l = loreDe(k);
      if (!col.vistos[k]) return `<div class="entrada oculta"><span>???</span><span class="cifra">todavía no lo encontraste</span></div>`;
      return `<details class="entrada"><summary>${esc(l.nombre)}</summary><p class="cuerpo pagina">${esc(l.texto.join(" "))}</p><p class="cifra">${esc(l.fuente)}</p></details>`;
    }).join("");
    return `<p class="cuerpo">Códice del Armero: <b class="oro">${n.codice} de ${n.codiceTotal}</b> objetos encontrados.</p>
      <nav class="pestanas categorias" aria-label="Categorías">${tabs}</nav>
      <h3>${cats.find(([id]) => id === cat)[1]}</h3>
      ${cat === "JUG" ? hojaJugadas() : `<div class="lista-lore">${lista}</div>`}`;
  }
  function compendio(cap, cat, volver) {
    const cuerpo = { jefes: capJefes, criaturas: capCriaturas, heroes: capHeroes, objetos: () => capObjetos(cat) };
    return `<section class="relato">
      <h2>Compendio de las Fauces</h2>
      <nav class="pestanas capitulos" aria-label="Capítulos">${CAPITULOS.map(([id, nombre]) => `<button class="pestana${cap === id ? " activa" : ""}" data-accion="capitulo" data-valor="${id}" aria-pressed="${cap === id}">${nombre}</button>`).join("")}</nav>
      ${cuerpo[cap]()}
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  /* 0.22: altavoz en la esquina de todas las pantallas y ajustes de sonido */
  const callado = () => { const a = M.coleccion().ajustes; return !!a.silencio || (a.efectos === false && a.musica === false); };
  const altavoz = () => `<button class="altavoz${callado() ? " mudo" : ""}" data-accion="altavoz" aria-label="${callado() ? "Activar el sonido" : "Silenciar el juego"}"><svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M1 6h3v4H1zM4 5h1v6H4zM5 4h1v8H5zM6 3h1v10H6zM7 2h1v12H7z"/>${callado() ? '<path d="M10 5h1v1h-1zM11 6h1v1h-1zM12 7h1v2h-1zM11 9h1v1h-1zM10 10h1v1h-1zM13 6h1v1h-1zM14 5h1v1h-1zM13 9h1v1h-1zM14 10h1v1h-1z"/>' : '<path d="M10 5h1v6h-1zM12 3h1v1h-1zM13 4h1v8h-1zM12 12h1v1h-1z"/>'}</svg></button>`;
  /* 0.33: puerta con flecha, junto al altavoz */
  const puertaSalir = () => '<button class="altavoz salir" data-accion="salir" aria-label="Salir de la partida"><svg viewBox="0 0 16 16" width="24" height="24" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true"><path d="M2 2h7v2H4v8h5v2H2zM7 7h5v2H7zM10 5h2v2h-2zM12 7h2v2h-2zM10 9h2v2h-2z"/></svg></button>';
  function hojaSalir(o) {
    const cede = o.modo === "anfitrion" && !!o.heredero, cierra = o.modo === "anfitrion" && !cede;
    const [texto, boto] = {
      sola: [`Tu partida queda guardada tal como está${o.grupo ? ", con tus compañeros" : ""}. Para seguir, toca <b>Continuar la partida</b> en el menú.`, "Salir al menú principal"],
      diario: ["Tu intento queda guardado. Síguelo hoy mismo desde <b>Desafío del día</b>: a medianoche se cierra.", "Salir al menú principal"],
      anfitrion: [`No hay nadie más conectado: si sales, la sala <b>${esc(o.codigo || "")}</b> se cierra. Tu partida queda guardada y puedes seguirla desde el menú, con la IA en el lugar de tus amigos.`, "Cerrar la sala y salir"],
      cede: [`La partida sigue sin ti: <b>${esc(o.heredero || "")}</b> toma el mando y la IA jugará con tu héroe. Puedes regresar con <b>Volver a la sala</b> en el menú.`, "Salir al menú principal"],
      invitado: ["La partida sigue sin ti: la IA jugará con tu héroe. Puedes regresar con <b>Volver a la sala</b> en el menú.", "Salir al menú principal"],
    }[cede ? "cede" : o.modo];
    return `<div class="velo" data-accion="cerrar"><div class="hoja" role="dialog" aria-label="Salir de la partida">
      <h3>¿Salir de la partida?</h3>
      <p class="cuerpo">${texto}</p>
      ${boton("salir_partida", boto, "", cierra ? "" : "principal")}
      ${boton("cerrar", "Seguir jugando", "", cierra ? "principal" : "")}
    </div></div>`;
  }
  function sonidoHTML() {
    const a = { ...M.coleccion().ajustes, ...(M.coleccion().ajustes.estilo === "enano" ? { estilo: "mazmorra" } : {}) }, ef = a.efectos !== false && !a.silencio, mu = a.musica !== false && !a.silencio, vol = a.volumen || "medio", sig = { bajo: "medio", medio: "alto", alto: "bajo" }[vol];
    return `${boton("efectos", `Efectos de sonido: ${ef ? "activados" : "apagados"}`, "Golpes, magia, monedas y botones", "", false, ef ? "no" : "si")}
      ${boton("musica", `Música: ${mu ? "activada" : "apagada"}`, "Cada piso tiene su tema; sube con los jefes", "", false, mu ? "no" : "si")}
      <div class="estilos" role="group" aria-label="Estilo de la música">${[["mazmorra", "Mazmorra", "Laúd, violín y tambores, para jugar"], ["epica", "Épica", "Cuernos, cuerdas y tambores"], ["aventura", "Aventura", "La de siempre, estilo retro"], ["tranquila", "Tranquila", "Flauta, arpa y cuerdas"]].map(([v, n, d]) => `<button class="boton${mu && (a.estilo || "mazmorra") === v ? " elegido" : ""}" data-accion="estilo" data-valor="${v}" aria-pressed="${mu && (a.estilo || "mazmorra") === v}">${n}<span class="detalle">${d}</span></button>`).join("")}</div>
      ${boton("volumen", `Volumen: ${vol}`, `Toca para pasarlo a ${sig}`, "", false, sig)}`;
  }
  function logros(volver) {
    const col = M.coleccion();
    const n = M.contarColeccion();
    const progreso = { codice: `[${n.codice}/${window.MD_DATOS.tablas.cfg_logro_codice}]`, bestias: `[${n.bes}/${n.besTotal}]` };
    const filas = Object.entries(M.LOGROS).map(([id, l]) => {
      const ok = col.logros[id];
      return `<div class="entrada${ok ? " logrado" : " oculta"}"><span>${ok ? "✓ " : ""}${esc(l.nombre)}</span><span class="cifra">${ok ? esc(l.premio) : `${esc(l.como)} ${progreso[id] || ""}`}</span></div>`;
    }).join("");
    const recs = col.records.length ? col.records.map((r, i) => `<tr><td>${i + 1}. Piso ${r.piso}</td><td>${esc(r.txt)}</td></tr>`).join("")
      : '<tr><td class="tenue">Todavía no hay récords. Se guarda el piso al que llegas en cada partida.</td><td></td></tr>';
    return `<section class="relato">
      <h2>Logros y récords</h2>
      <p class="cuerpo">Cada logro te da una ventaja en todas tus partidas siguientes.</p>
      <div class="lista-lore">${filas}</div>
      ${hayJuramentos() ? `<h3>Honor</h3>${honorHTML()}` : ""}
      <h3>Hazañas</h3>
      <p class="cuerpo">Dan un título, no ventajas. Toca una que hayas ganado para llevar su título en tus resúmenes.</p>
      ${hazanasHTML()}
      <h3>Tus 5 mejores partidas</h3>
      <table class="tabla-equipo">${recs}</table>
      <h3>Gráficos</h3>
      ${graficosHTML()}
      <p class="cifra">Los 5 pisos, el pasillo, el puesto de Tobías y las 10 clases están en pixel art. El modo de 8 bits usa los mismos dibujos con menos colores; no cambia nada del juego.</p>
      <h3>Sonido</h3>
      ${sonidoHTML()}
      <h3>Ajustes</h3>
      ${boton("vibracion", `Vibración: ${col.ajustes.vibrar ? "activada" : "apagada"}`, "En críticos y golpes fuertes, si tu celular la tiene", "", false, col.ajustes.vibrar ? "no" : "si")}
      ${boton("volver", volver === "juego" ? "Volver a la partida" : "Volver", "", "principal")}
    </section>`;
  }

  /* Avisos pequenos: nueva entrada del Codice o del Bestiario, logro desbloqueado */
  function avisos(lista) {
    if (!lista.length) return "";
    const pre = { codice: "Nuevo en el Códice", bestiario: "Nuevo en el Bestiario", logro: "", esquirla: "", red: "", vuelve: "" };
    const juntos = [];
    lista.forEach((a) => {
      const previo = (a.tipo === "codice" || a.tipo === "bestiario") && juntos.find((x) => x.tipo === a.tipo);
      if (previo) previo.nombres.push(a.txt); else juntos.push({ ...a, nombres: [a.txt] });
    });
    juntos.forEach((a) => {
      const n = a.nombres;
      a.txt = n.length > 3 ? `${n.slice(0, 2).join(", ")} y ${n.length - 2} más` : n.join(", ");
    });
    return `<div class="avisos" role="status">${juntos.slice(-2).map((a) => `<div class="aviso-flotante t-${a.tipo}">${pre[a.tipo] ? `${pre[a.tipo]}: ` : ""}${esc(a.txt)}</div>`).join("")}</div>`;
  }

  /* 0.12: ya terminaste tu cofre o tu evento; faltan otros */
  function espera(s, ctx = CTX0) {
    const faltan = M.pendientes(s);
    return `<section class="relato">
      <h2>Esperando al grupo</h2>
      <p class="cuerpo">Ya terminaste. ${faltan.length ? `Falta${faltan.length > 1 ? "n" : ""}: <b>${esc(faltan.join(", "))}</b>.` : ""}</p>
      ${grupoHTML(s, ctx)}
      ${boton("equipo", "Ver equipo")}
    </section>`;
  }

  /* ------------------------------------------------------------ FINALES */
  /* ------------------------------------------------------------ RESUMEN DE LA PARTIDA [0.25] */
  const CON = { atacar: "tu ataque", esquivar: "un contraataque", espectro: "tu espectro", trampa: "una trampa", usar: "un objeto", campo: "la Poción de Campo" };
  const campoDe = { habilidad: "hab", hab2: "a2", hab3: "a3", definitiva: "def" };
  const nombreAccion = (cl, a) => (campoDe[a] ? M.INFO_CLASE[cl][campoDe[a]] : /^jugada:/.test(a || "") ? (M.JUGADAS[a.slice(7)] || M.TRIOS[a.slice(7)] || {}).nombre || "una jugada" : CON[a] || "tu ataque");
  const miles = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, " ");
  const lista = (v) => (v.length < 2 ? v.join("") : v.slice(0, -1).join(", ") + " y " + v[v.length - 1]);
  const juntar = (v) => { const n = {}; v.forEach((x) => { n[x] = (n[x] || 0) + 1; }); return lista(Object.entries(n).map(([x, k]) => (k > 1 ? `${x} x${k}` : x))); };
  /* un solo consejo, sacado de lo que paso en la partida */
  function consejo(s, z) {
    const u = z.usos, i = M.INFO_CLASE[s.clase], en = s.clase === "Berserker" ? "ira" : "energía";
    if (s.pociones > 0) return `Te quedaron ${s.pociones} ${s.pociones > 1 ? "pociones" : "poción"} sin beber. En la pelea están en Objetos.`;
    if (s.defR > 0 && s.nivel >= 3 && !u.definitiva) return `No usaste ${i.def}, tu definitiva. Guarda ${en} para la horda más dura.`;
    if (z.turnos > 6 && !u.habilidad && !u.hab2 && !u.hab3) return `Solo usaste ataques básicos. Gasta tu ${en} en ${i.hab}.`;
    if (z.turnos > 10 && !u.esquivar) return "No esquivaste ni una vez. Hazlo cuando un enemigo prepare un golpe fuerte.";
    if (s.oro >= 60) return `Te quedaron ${s.oro} de oro. Gástalo con Tobías antes de bajar.`;
    return "";
  }
  function resumenHTML(s, ctx, marca = {}) {
    const z = M.haz(s, ctx.yo), i = M.INFO_CLASE[s.clase], fav = ["habilidad", "hab2", "hab3", "definitiva"].filter((a) => z.usos[a]).sort((a, b) => z.usos[b] - z.usos[a])[0];
    const dato = (n, v) => `<div>${n}<b>${v}</b></div>`, nuevo = '<span class="nueva-marca">¡Tu mejor marca!</span>';
    const jefes = s.hazanas.jefes;
    return `${s.diario ? `<p class="aviso">Desafío del ${fechaCorta(s.diario.fecha)}: <b>${puntos(M.puntosDiario(s))} puntos</b>${s.diario.cuenta ? "" : ", de práctica"}${s.diario.j ? `. Jugada del día: ${esc(M.JUGADAS[s.diario.j.jugada].nombre)}, ${s.diario.hechas || 0} de ${M.JUGADA_MAX}` : ""}</p>` : ""}
      <p class="cifra titulo-heroe">${esc(conTitulo(s.clase))}</p>
      <div class="hazanas">
        ${retrato(traje(s), "chico")}
        <div class="hazana"><span>Daño total</span><b>${miles(z.dano)}</b>${marca.dano ? nuevo : ""}</div>
        <div class="hazana"><span>Mejor golpe</span><b>${miles(z.mejor)}</b>${marca.mejor ? nuevo : ""}${z.mejor ? `<span class="tenue">con ${esc(nombreAccion(s.clase, z.con))}</span>` : ""}</div>
      </div>
      <div class="resumen">
        ${dato("Piso", s.piso)}${dato("Nivel", s.nivel)}${dato("Turnos", z.turnos)}
        ${dato("Vencidos", M.enGrupo(s) ? z.bajas : s.estadisticas.enemigos)}${dato("Recibido", miles(z.recibido))}${dato("Curado", miles(z.curado))}
      </div>
      ${fav ? `<p class="favorita">${icono(s.clase, fav, "chico")}<span>Tu favorita: <b>${esc(nombreAccion(s.clase, fav))}</b>, ${z.usos[fav]} ${z.usos[fav] > 1 ? "veces" : "vez"}</span></p>` : ""}
      ${z.jugadas ? `<p class="cifra"><b class="jug">${z.jugadas} ${z.jugadas > 1 ? "jugadas" : "jugada"}</b> con tu grupo${z.trios ? `, y <b class="jug">${z.trios} de tres</b>` : ""}.</p>` : ""}
      ${s.sellada ? `<p class="cifra">${s.final === "subir" ? "Tu arma se quedó abajo, sosteniendo la runa de Thrain." : "Cerraste la última puerta."}</p>` : ""}
      ${s.jura ? `<p class="aviso honor">Juraste ${esc(nombresJura(s.jura))}: <b>+${s.honor || 0} de Honor</b>. Rango: ${esc(M.rangoHonor(M.honor().total).titulo)}.</p>` : ""}
      ${jefes.length ? `<p class="cifra">Jefes vencidos: ${esc(juntar(jefes))}.</p>` : ""}
      ${M.enGrupo(s) ? tablaGrupo(s, ctx) : ""}
      ${s.hazanas.parcial ? '<p class="cifra tenue">Esta partida empezó antes de la versión 0.25: el daño cuenta desde que actualizaste.</p>' : ""}`;
  }
  function tablaGrupo(s, ctx) {
    const f = M.grupo(s).map((h) => ({ i: h.i, n: h.i === ctx.yo ? "Tú" : h.nom || h.clase, z: M.haz(s, h.i) })), max = Math.max(...f.map((x) => x.z.dano));
    return `<table class="tabla-equipo tabla-grupo"><tr><th>Grupo</th><th>Daño</th><th>Vencidos</th><th>Recibido</th></tr>${f.map((x) => `<tr class="h${x.i}"><td>${esc(x.n)}</td><td${x.z.dano === max && max ? ' class="tope"' : ""}>${miles(x.z.dano)}</td><td>${x.z.bajas}</td><td>${miles(x.z.recibido)}</td></tr>`).join("")}</table>`;
  }
  /* texto para mandar por mensaje */
  function textoCompartir(s, yo, enlace) {
    if (s.diario) return textoDiario(s.diario.fecha, { p: M.puntosDiario(s), clase: s.clase, dif: s.dificultad, piso: s.piso, j: s.diario.hechas, gano: s.piso > 5 || s.escena === "victoria_final" }, enlace);
    const z = M.haz(s, yo), gano = s.escena === "victoria_final", tit = M.HAZANAS[M.coleccion().ajustes.titulo];
    return `${s.sellada ? "¡Cerré la última puerta" : gano ? "¡Vencí a Ashkar" : `Llegué al piso ${s.piso}`} con mi ${conTilde(s.clase)}${tit ? ` (${tit.titulo})` : ""}${gano || s.sellada ? "!" : ""} en La Mazmorra del Dragón (${conTilde(M.DIFICULTAD[s.dificultad].nombre)}${s.jura ? `, con ${s.jura.length} ${s.jura.length > 1 ? "juramentos" : "juramento"}` : ""}): ${miles(z.dano)} de daño, ${s.estadisticas.enemigos} enemigos y un golpe de ${miles(z.mejor)}. ¿Llegas más hondo?${enlace ? " " + enlace : ""}`;
  }
  const conTilde = (x) => t(String(x));

  function derrota(s, ctx = CTX0, marca = {}) {
    const vivos = s.combate ? s.combate.enemigos.filter((e) => e.hp > 0).map((e) => e.nombre) : [], z = M.haz(s, ctx.yo), c = consejo(s, z);
    return `<section class="relato">
      <h2>${M.enGrupo(s) ? "Cayó todo el grupo" : "Caíste en las Fauces"}</h2>
      <p class="cuerpo">${vivos.length ? `Te ${vivos.length > 1 ? "vencieron" : "venció"}: ${esc(juntar(vivos))}. ` : ""}Tobías anota tu nombre en su libro.</p>
      ${resumenHTML(s, ctx, marca)}
      ${finalEdicion(s, ctx)}
      ${c ? `<p class="consejo"><b>Para la próxima:</b> ${esc(c)}</p>` : ""}
      ${s.puestoRecord ? `<p class="aviso">Nuevo récord: puesto ${s.puestoRecord} de tus 5 mejores partidas.</p>` : ""}
      ${boton("compartir", "Compartir mi partida")}
      ${pie(ctx.online ? "" : s.diario ? boton("diario", "Ver el desafío", "", "principal") : boton("nueva", "Otra vez", "", "principal"), boton("portada", "Inicio"))}
    </section>`;
  }
  function victoriaFinal(s, ctx = CTX0, marca = {}) {
    return `<section class="relato">
      ${pre(SPRITE_DRAGON, false)}
      <h2>Ashkar ha caído</h2>
      <p class="cuerpo">Por primera vez en tres siglos, la grieta queda en silencio. Pero en el Diario de Borin queda una pregunta: ¿a quién vigilaba el dragón?</p>
      ${resumenHTML(s, ctx, marca)}
      ${finalEdicion(s, ctx)}
      ${boton("compartir", "Compartir mi partida")}
      <p class="cuerpo">Bajo el cadáver de Ashkar, la grieta se abre. Ashkar no era el amo de este lugar: era su carcelero. Y ahora la cárcel está abierta.</p>
      ${ctx.mando ? pie(boton("abismo", "Descender al Abismo", "Modo infinito", "principal"), boton("terminar", "Terminar", "Guarda tu récord")) : `${esperaMando(ctx, "decide si bajan al Abismo")}${boton("portada", "Salir de la sala")}`}
    </section>`;
  }

  window.MD_UI = {
    regaloAspecto, compra, regalo, heroes, heroe, finGratis,
    conTildes: t, nube, textoCompartir, hojaEstados, altavoz, puertaSalir, hojaSalir, portada, elegirClase, elegirDificultad, juramentos, introPiso, contrato, guardian, evento, combate, hojaObjetos, hojaEquipo, hojaNivel, hojaTalento, hojaFrasco, hojaBrebaje,
    hojaDescripcion, hojaAlmas,
    entreHordas, cofre, tienda, taller, derrota, victoriaFinal, puerta, puertaFinal, epilogo, muro, t,
    hojaPagina, cronicas, canciones, diario, textoDiario, compendio, logros, avisos, elegirModo, elegirCompa,
    online, unirse, textoInvitar, salaAnfitrion, graficos, salaInvitado, espera, grupoHTML, enTercera, hojaTrampas, hojaRunas, hojaCirculo, hojaCanciones,
  };
})();
