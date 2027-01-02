/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon - motor del juego (sin pantalla). Version web 0.2.
 * Las reglas copian las del .bat v7.0.1 y los numeros salen de js/datos.js,
 * que se genera desde el .bat con herramientas/extraer_datos.py.
 * Toda la partida vive en un objeto "estado" (s) que se puede guardar como JSON.
 * 0.13: clases Cazadora [trampas], Runista [runas, conjuros y circulos] y Cantor de Guerra [canciones y Ritmo] [.bat v8.3].
 * 0.12: cooperativo de 1 a 5 heroes completos [cada uno con su oro, equipo y kit; nivel compartido].
 * 0.11: clase Nigromante [almas, espectros con vida, Marea de Almas], Corvin y descripciones de habilidades [.bat v8.2].
 * 0.10: clase Alquimista [Frasco, Brebaje, Catalizador, Destilacion, Gran Mezcla] y su companera Ilse [.bat v8.1].
 * 0.7: el companero puede ser otra persona [cooperativo online por salas].
 * 0.6: Relicario, Piedra del Eco, bolsa de runas, equipo del companero, mas cofres y Piedras [.bat v7.1].
 * 0.5: modo cooperativo con companero controlado por el juego [como el .bat v7.0].
 * 0.4.1: Presion del Abismo, modo Sin ventajas y La horda se cansa.
 * 0.4: Codice, Bestiario y Cronicas (se guardan entre partidas), logros, records y el Abismo.
 * 0.3: talentos, Corona y Fragmento, eventos de pasillo, contratos, Guardian y Mimic.
 * 0.2: runas de equipo, legendarios, elites, accesorios, inventario de 6 objetos
 *      (pasivos y activos), recetas con compra automatica y cofres de 1 a 4 objetos.
 */
(function () {
  "use strict";
  const D = window.MD_DATOS;
  const T = D.tablas;
  const cfg = (n) => T["cfg_" + n];
  /* Tipo del golpe que se anota para la pantalla [veneno, fuego, sangrado]; null = segun el origen */
  let fxTipo = null;
  /* 0.30: fuera del desafio del dia, dado es null y todo usa Math.random como siempre.
   * En el desafio hay dos clases de dados. fijo(): lo que arma la mazmorra [hordas, cofres, eventos] sale de la fecha y del lugar,
   * asi es igual para todos sin importar como peleo cada uno. conDados(): los de la pelea, que siguen una fila guardada en la partida. */
  let dado = null;
  const azar = (n) => Math.floor((dado ? dado() : Math.random()) * n);
  const revuelve = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
  const fila = (o) => () => { o.n = (o.n + 0x6d2b79f5) >>> 0; let x = o.n; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  function fijo(s, lugar, fn) { if (!s.diario) return fn(); const antes = dado; dado = fila({ n: revuelve(`${s.diario.fecha}|${s.piso}|${lugar}`) }); try { return fn(); } finally { dado = antes; } }
  function conDados(s, fn) { if (!s || !s.diario || dado) return fn(); dado = fila(s.diario.fila); try { return fn(); } finally { dado = null; } }
  const pct = (p) => azar(100) < p;
  const div = (a, b) => Math.trunc(a / b);
  const elegir = (lista) => lista[azar(lista.length)];

  const VERSION_ESTADO = 12;
  const CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista", "Nigromante",
    "Cazadora", "Runista", "Cantor"];

  const INFO_CLASE = {
    Guerrero: {
      rol: "Aguanta golpes, aturde y obliga a la horda a pegarle a él.",
      don: "Mano Dura", donTxt: "Tus golpes a un enemigo aturdido o desarmado hacen +25%.",
      hab: "Torbellino", habTxt: "Golpea a toda la horda y la aturde 1 turno.",
      a2: "Golpe de Escudo", a2Txt: "Golpe x1.5 a un enemigo y lo desarma 1 turno.",
      a3: "Desafio", a3Txt: "3 turnos: recibes 40/45/50/55% menos dano y la horda solo te ataca a ti.",
      pas: "Piel de Hierro", pasTxt: "Recibes 17/22/27% menos dano. En rango 3, una vez por pelea sobrevives con 1 HP.",
      def: "Grito de Guerra", defTxt: "Golpe a toda la horda y +50% de dano 3 turnos.",
    },
    Mago: {
      rol: "Fragil, pero domina hordas enteras con fuego y escarcha.",
      don: "Mente Arcana", donTxt: "+10 de energia cada turno.",
      hab: "Meteoros", habTxt: "Dano a toda la horda y le suma fuego x2.",
      a2: "Lanza de Escarcha", a2Txt: "Golpe x1.8 a un enemigo y escarcha x1 a la horda [x2 en rango 4].",
      a3: "Silencio Arcano", a3Txt: "La horda no usa habilidades 1/2/2/3 turnos [jefes 1]. Desde el rango 3 cuesta 10 de energia menos.",
      pas: "Escudo de Mana", pasTxt: "Tu energia absorbe 15/20/25% del dano que recibes.",
      def: "Congelar", defTxt: "Dano a toda la horda, pierde 2 turnos y queda hecha hielo.",
    },
    Picaro: {
      rol: "Golpea primero, envenena y roba oro.",
      don: "Evasion Instintiva", donTxt: "10% de evitar un ataque por completo.",
      hab: "Danza de Dagas", habTxt: "Dano a toda la horda, veneno x2 y robas oro.",
      a2: "Punalada", a2Txt: "Golpe x1.4 a un enemigo; si está envenenado, es critico seguro.",
      a3: "Bomba de Humo", a3Txt: "La horda falla 25/30/35/40% de sus ataques durante 3 turnos.",
      pas: "Golpe Furtivo", pasTxt: "Tu primer golpe de cada horda es critico y tus criticos hacen +5/10/15%.",
      def: "Asesinato", defTxt: "Mata al objetivo si tiene menos del 30% de vida; si no, dano x2.",
    },
    Paladin: {
      rol: "Pega, se cura y cura a los demás.",
      don: "Egida", donTxt: "El primer golpe de cada horda te hace la mitad.",
      hab: "Martillo Sagrado", habTxt: "Golpe x1.5 a un enemigo y te curas.",
      a2: "Luz Sanadora", a2Txt: "Cura 30/35/40/45% de su vida al mas herido del grupo y le quita el veneno.",
      a3: "Consagrar", a3Txt: "Cada turno, durante 3 turnos, la horda sufre 30/40/50/60% de tu ataque como dano de luz.",
      pas: "Fe", pasTxt: "Recuperas 3/5/7 HP despues de cada turno enemigo.",
      def: "Juicio Divino", defTxt: "Dano a toda la horda y te curas 30% de tu vida.",
    },
    Berserker: {
      rol: "Paga con su vida para pegar mas fuerte.",
      don: "Imparable", donTxt: "No te pueden aturdir.",
      hab: "Golpe Salvaje", habTxt: "Golpe x2.2 a un enemigo; cuesta 15% de tu vida.",
      a2: "Tajo Desgarrador", a2Txt: "Golpe x1.2 a toda la horda y sangrado x1 [x2 en rango 4]; cuesta 7% de tu vida.",
      a3: "Rugido de Sangre", a3Txt: "La horda pega 15/20/25/30% menos 2 turnos y ganas 20 de Ira.",
      pas: "Furia Creciente", pasTxt: "Hasta +45/55/65% de dano cuanta menos vida tengas.",
      def: "Sed de Sangre", defTxt: "Dano a toda la horda y te curas 40% del dano durante 3 turnos.",
    },
    Alquimista: {
      rol: "Llena a la horda de estados, los hace estallar y prepara brebajes para el grupo.",
      don: "Bolsillo de Nell", donTxt: "Empiezas cada pelea con una Pocion de Campo: cura 35% de la vida a ti o a tu companero.",
      hab: "Frasco", habTxt: "Dano a toda la horda y le pones Acido [veneno], Brasa [fuego] o Escarcha x1 [x2 en rango 4].",
      a2: "Brebaje", a2Txt: "Mejora a ti o a tu companero 3 turnos y no gasta tu turno. Rango 1: Furia, Piel de Piedra y Tonico. Rango 2: Presteza. Rango 3: Ojo de Halcon. Rango 4: Claridad.",
      a3: "Catalizador", a3Txt: "Detona los estados de la horda: cada acumulacion de veneno, fuego o escarcha hace 55/70/85/100% de tu ataque a cada enemigo, y se gasta.",
      pas: "Destilacion", pasTxt: "Tus pociones y tu Pocion de Campo curan +20/35/50%.",
      def: "Gran Mezcla", defTxt: "Dano a toda la horda y le pones veneno x2, fuego x2 y escarcha x1.",
    },
    Nigromante: {
      rol: "Guarda las almas de los caídos y las levanta para que peleen a su lado.",
      don: "Saco de Almas", donTxt: "Guardas el alma de cada enemigo que muere, hasta 3. Se quedan entre hordas y pisos.",
      hab: "Levantar Alma", habTxt: "Eliges un alma [o un esqueleto común] y su espectro pelea 3 turnos con la habilidad de ese enemigo. Golpea con el 80/90/100/110% de tu ataque; tiene vida y la horda tambien lo ataca.",
      a2: "Drenar Vida", a2Txt: "Golpe x1.4 a un enemigo y te curas la mitad del dano. Tu espectro dura 1 turno mas.",
      a3: "Estallido de Huesos", a3Txt: "Tu espectro explota y golpea a toda la horda con el 90/120/150/180% de tu ataque. Necesita un espectro.",
      pas: "Cosecha", pasTxt: "Cada enemigo que muere te cura 4/6/8% de tu vida y te da 5/10/15 de energia.",
      def: "Marea de Almas", defTxt: "Sueltas todas las almas del saco: cada una golpea a toda la horda con el 60% de tu ataque y usa su habilidad una vez. Sin almas, golpe x1.0 a la horda.",
    },
    Cazadora: {
      rol: "Prepara el terreno: sus trampas saltan en el turno de la horda y remata a la presa atrapada.",
      don: "Terreno Preparado", donTxt: "Empiezas cada pelea con un Cepo ya puesto.",
      hab: "Poner Trampa", habTxt: "Eliges una trampa y la dejas en el suelo. Salta una por turno, antes de que la horda ataque. Caben 2 [3 en rango 4]. Rango 1: Cepo, Mina y Abrojos. Rango 2: Red. Rango 3: Trampa de Escarcha. Rango 4: Senuelo.",
      a2: "Disparo Certero", a2Txt: "Golpe x1.6 a un enemigo. Si esta atrapado o marcado, es critico seguro.",
      a3: "Senal de Caza", a3Txt: "Marcas a un enemigo 3 turnos y no gasta tu turno: recibe 20/25/30/35% mas dano de todos y tus trampas lo eligen a él.",
      pas: "Instinto de Presa", pasTxt: "+15/30/45% de dano contra enemigos atrapados o que sangran.",
      def: "Campo Minado", defTxt: "Todas tus trampas saltan a la vez con +50% de efecto. Sin trampas, siembras dos Minas que explotan al instante.",
    },
    Runista: {
      rol: "Graba runas en su tablilla, las combina en conjuros o las dibuja en el suelo.",
      don: "Tablilla Viva", donTxt: "Guardas hasta 3 runas, que se quedan entre peleas. Mientras las llevas: cada Fuego te da +7% de dano, cada Hielo -7% de dano recibido y cada Trueno +7% de critico.",
      hab: "Grabar Runa", habTxt: "Golpe a un enemigo con el elemento que elijas y guardas su runa. Fuego quema a la horda, Hielo la escarcha y Trueno salta a otro enemigo por la mitad.",
      a2: "Conjuro Runico", a2Txt: "Gasta las dos runas mas viejas. Dos Fuegos: Incendio. Dos Hielos: Alud. Dos Truenos: Relampago. Fuego y Hielo: Vapor, que cura al grupo. Fuego y Trueno: Tormenta de Brasas. Hielo y Trueno: Prision de Hielo, que atrapa.",
      a3: "Circulo Runico", a3Txt: "Gasta una runa y la dibuja en el suelo 3 turnos. Fuego: la horda sufre 35/45/55/65% de tu ataque por turno. Hielo: el grupo recibe 20/25/30/35% menos dano. Trueno: la horda recibe 20/25/30/35% mas dano.",
      pas: "Eco de la Piedra", pasTxt: "Todo el dano de tus runas sube 10/20/30%.",
      def: "Palabra de la Montana", defTxt: "Golpe a toda la horda, mas fuerte por cada runa de la tablilla, con el efecto de cada elemento. Después la tablilla se llena.",
    },
    Cantor: {
      rol: "Siempre canta: su cancion ayuda a todo el grupo y crece con el Ritmo hasta el Gran Final.",
      don: "La Cancion No Para", donTxt: "Siempre suena una de tus canciones. Ganas 1 de Ritmo por turno [hasta 5] y cada Ritmo te da +4% de dano y hace mas fuerte la cancion.",
      hab: "Entonar", habTxt: "Golpeas a toda la horda y eliges qué canción suena. Repetir la que suena da 2 de Ritmo; cambiarla deja el Ritmo a la mitad. Rango 1: Marcha, Balada e Himno. Rango 2: Forja. Rango 3: Requiem. Rango 4: Copla.",
      a2: "Acorde Cortante", a2Txt: "Golpe x1.4 a un enemigo, +12% por cada Ritmo, y ganas 1 de Ritmo.",
      a3: "Contrapunto", a3Txt: "La horda pega 20/25/30/35% menos durante 2 turnos y se le quita el veneno a todo el grupo.",
      pas: "Voz de Trueno", pasTxt: "Tus canciones hacen +10/20/30% de efecto.",
      def: "Gran Final", defTxt: "Gastas todo el Ritmo en un golpe a toda la horda y un remate para el grupo según la cancion: Marcha, +50% de dano 2 turnos; Balada, cura; Himno, la horda pega 40% menos 2 turnos; Forja, energia; Requiem, x1.5 de dano; Copla, critico seguro.",
    },
  };

  /* v8.1: brebajes del Alquimista. "rango" = rango de la Activa 2 que lo desbloquea */
  const BREBAJES = [
    { id: "FURIA", nombre: "Furia Embotellada", rango: 1 },
    { id: "PIEL", nombre: "Piel de Piedra", rango: 1 },
    { id: "TONICO", nombre: "Tonico Vital", rango: 1 },
    { id: "PRESTEZA", nombre: "Presteza", rango: 2 },
    { id: "HALCON", nombre: "Ojo de Halcon", rango: 3 },
    { id: "CLARIDAD", nombre: "Claridad", rango: 4 },
  ];
  const valorBreb = (id, r) => cfg(`breb_${id.toLowerCase()}_base`) + r * cfg(`breb_${id.toLowerCase()}_rango`);
  function textoBrebaje(id, r) {
    const v = valorBreb(id, r);
    return {
      FURIA: `+${v}% de dano`,
      PIEL: `-${v}% de dano recibido`,
      TONICO: `cura ${v}% de la vida por turno`,
      PRESTEZA: `${v}% de golpear 2 veces con el ataque normal [y ${cfg("breb_presteza3_base") + r * cfg("breb_presteza3_rango")}% de un tercer golpe]`,
      HALCON: `+${v}% de critico`,
      CLARIDAD: `+${v} de energia por turno`,
    }[id];
  }
  /* El brebaje que tiene cada heroe: c.breb = { tipo, r, t } [en grupo, cada uno el suyo] */
  const brebDe = (b, id) => (b && b.t > 0 && b.tipo === id ? valorBreb(id, b.r) : 0);
  const brebYo = (s, id) => (s.combate ? brebDe(s.combate.breb, id) : 0);
  /* Acumulaciones que puede detonar el Catalizador [veneno, fuego y escarcha de la horda] */
  function acumHorda(s) {
    const c = s.combate;
    if (!c) return 0;
    return (c.veneno > 0 ? c.venAcum : 0) + (c.quemado > 0 ? c.queAcum : 0) + c.hielo;
  }
  const pctCatal = (s) => cfg("catal_base") + s.a3R * cfg("catal_rango");
  const danoCatal = (s) => furia(s, div(s.ataque * pctCatal(s) * acumHorda(s), 100));
  /* v8.3: trampas de la Cazadora, runas de la Runista y canciones del Cantor. "rango" = rango de la Activa 1 */
  const TRAMPAS = [
    { id: "CEPO", nombre: "Cepo", rango: 1 },
    { id: "MINA", nombre: "Mina", rango: 1 },
    { id: "ABROJOS", nombre: "Abrojos", rango: 1 },
    { id: "RED", nombre: "Red", rango: 2 },
    { id: "ESCARCHA", nombre: "Trampa de Escarcha", rango: 3 },
    { id: "SENUELO", nombre: "Senuelo", rango: 4 },
  ];
  const RUNAS_R = { F: "Fuego", H: "Hielo", T: "Trueno" };
  const CONJUROS = {
    FF: { nombre: "Incendio", txt: "golpe a toda la horda y fuego x3" },
    HH: { nombre: "Alud", txt: "golpe a toda la horda y escarcha x2" },
    TT: { nombre: "Relampago", txt: "golpe enorme a un enemigo" },
    FH: { nombre: "Vapor", txt: "golpe a toda la horda y cura a todo el grupo" },
    FT: { nombre: "Tormenta de Brasas", txt: "3 golpes al azar y fuego x1" },
    HT: { nombre: "Prision de Hielo", txt: "golpe fuerte a un enemigo, que queda atrapado" },
  };
  const CANCIONES = [
    { id: "MARCHA", nombre: "Marcha de Guerra", rango: 1 },
    { id: "BALADA", nombre: "Balada del Hogar", rango: 1 },
    { id: "HIMNO", nombre: "Himno de Piedra", rango: 1 },
    { id: "FORJA", nombre: "Tonada de la Forja", rango: 2 },
    { id: "REQUIEM", nombre: "Requiem", rango: 3 },
    { id: "COPLA", nombre: "Copla del Valiente", rango: 4 },
  ];
  const nombreTrampa = (id) => (TRAMPAS.find((x) => x.id === id) || {}).nombre || id;
  const nombreCancion = (id) => (CANCIONES.find((x) => x.id === id) || {}).nombre || id;

  /* Destilacion: tus pociones curan mas */
  const destilar = (s, n) => (s.clase === "Alquimista" && s.pasR > 0 ? div(n * (100 + pasiva(s, "destil")), 100) : n);

  /* Companeros del cooperativo: nombre de compa_nom_<Clase> en el .bat */
  const COMPANEROS = {
    Guerrero: { quien: "Sargento de una compania perdida.", hab: "Provocar", habTxt: "Durante 2 turnos la horda solo ataca a Aldric, y con 30% menos de dano.",
      def: "Torbellino de Acero", defTxt: "Golpea a toda la horda." },
    Mago: { quien: "Aprendiz de la Academia, curiosa y valiente.", hab: "Escudo Arcano", habTxt: "Te pone un escudo que absorbe dano cuando te queda poca vida.",
      def: "Lluvia de Meteoros", defTxt: "Golpea a toda la horda y la deja ardiendo." },
    Picaro: { quien: "Viejo socio de la Hermandad del Tunel.", hab: "Marca", habTxt: "Marca al enemigo mas duro: los dos le haceis +25% de dano 3 turnos.",
      def: "Asesinato", defTxt: "Remata al que tenga menos del 30% de vida; si no, golpe x2.2." },
    Paladin: { quien: "Hermana de la Orden del Alba.", hab: "Luz Sanadora", habTxt: "Cura 25% al mas herido de los dos.",
      def: "Juicio del Alba", defTxt: "Golpea a toda la horda y os cura a los dos." },
    Berserker: { quien: "Superviviente de otro clan del norte.", hab: "Grito de Sangre", habTxt: "Te da 30 de energia y el entra en furia.",
      def: "Sed de Sangre", defTxt: "Golpea a toda la horda y se cura." },
    Nigromante: { quien: "Desertor del Culto, callado y leal.", hab: "Levantar Muerto", habTxt: "Levanta un espectro que golpea 3 turnos.",
      def: "Marea de Almas", defTxt: "Golpea a toda la horda." },
    Cazadora: { quien: "Trampera de las laderas, de pocas palabras.", hab: "Cepo", habTxt: "Atrapa al enemigo que mas pega.",
      def: "Lluvia de Virotes", defTxt: "Golpea a toda la horda." },
    Runista: { quien: "Cantera terca que lee las paredes.", hab: "Circulo de Fuego", habTxt: "Quema a la horda 3 turnos.",
      def: "Palabra de la Montana", defTxt: "Golpea a toda la horda y la quema." },
    Cantor: { quien: "Viejo amigo de Aldric, voz de trueno.", hab: "Marcha", habTxt: "Sube tu dano 3 turnos, o te cura si estas mal.",
      def: "Gran Final", defTxt: "Golpea a toda la horda y te da energia." },
    Alquimista: { quien: "Aprendiz del taller del puerto.", hab: "Brebaje", habTxt: "Te da Furia Embotellada [+30% de dano], o Piel de Piedra [-30% de dano] si tienes poca vida. Si la horda tiene 4 estados o mas, los detona.",
      def: "Gran Mezcla", defTxt: "Golpea a toda la horda y le pone veneno y fuego." },
  };

  /* ------------------------------------------------------------ GRUPO [0.12: de 1 a 5 heroes]
   * Cada heroe tiene su oro, mochila, pociones, equipo, rangos y talentos. El nivel, la experiencia,
   * el piso y la horda son del grupo. El heroe "activo" vive arriba en el estado [s.vida, s.oro...]
   * para que todas las reglas de siempre le sirvan; los demas esperan en s.grupo y activar(s, i) los
   * intercambia. Con un solo heroe nada se mueve: el solitario juega exactamente igual que antes. */
  const MAX_GRUPO = 5;
  const CLAVES_HEROE = ["clase", "asp", "marco", "nom", "control", "uid", "ausente", "caido", "listo", "oro", "pociones", "elixires", "antidotos",
    "bonusAttr", "habR", "a2R", "a3R", "pasR", "defR", "arma", "casco", "pechera", "botas", "anillo", "collar", "inv",
    "forjas", "talentos", "corona", "fragmento", "escama", "bonusAtk", "bonusDef", "bonusVida", "puntosPendientes",
    "piedras", "almas", "tablilla", "cancion", "vida", "energia", "itm", "tal", "attr", "vidaMax", "ataque", "defensa", "critico", "energiaMax",
    "costoHab", "costoDef", "costoA2", "costoA3", "ganaAtk", "probEsquiva", "regaloNell", "cofre", "evento", "recompensa"];
  /* Lo que cada heroe lleva dentro de la pelea [recargas, mejoras, estados que sufre el] */
  const CLAVES_COMBATE_HEROE = ["furia", "sed", "defCd", "venenoPj", "venPjAcum", "pjAturdido", "pjSilencio", "golpeFurtivo", "egida",
    "bastion", "a2Cd", "a3Cd", "desafio", "humo", "consagrar", "rugido", "espectros", "almaGrito", "almaGuardia", "breb",
    "pocCampo", "critSeguro", "fueCrit", "pjInmune", "espejo", "golpesBasicos",
    "trampas", "circulo", "ritmo", "cancion2", "contra", "himnoFin", "olvido", "seda", "helado"];
  /* La horda crece con el grupo: % de vida y de ataque de cada enemigo segun cuantos heroes son */
  const ESCALA_GRUPO = { vida: [100, 214, 355, 575, 830], /* 0.40: 210, 330, 470 y 640 antes de las jugadas */ atk: [100, 195, 170, 225, 205], golpes: [1, 1, 2, 2, 3],
    dificil: [100, 109, 110, 109, 108] /* 0.43: en Dificil, % de vida y ataque sobre lo anterior. Miguel pidio que un grupo gane cerca del 77% */ };
  /* 0.49: las hordas de Dificil y Pesadilla. La DEF paraba casi la mitad de cada golpe y muchas hordas eran de un solo enemigo.
     minimo: enemigos por horda. filo: % del golpe que la DEF no para. rabia: % de ataque que ganan los que quedan por cada companero caido.
     Solo cuenta en hordas comunes: jefes, cueva, Mimic, puerta y dragones pelean igual que antes. */
  const HORDA_DURA = { 2: { minimo: 2, filo: 30, rabia: 20, atk: 110 }, 3: { minimo: 2, filo: 45, rabia: 30, atk: 100 } };
  const esDura = (s) => (s.combate && s.combate.dura ? HORDA_DURA[s.dificultad] : null);
  /* ------------------------------------------------------------ TACTICAS DE HORDA [0.57]
   * Solo en Dificil y Pesadilla. Cada una se puede vencer pensando:
   *   EMBOSCADA  la primera ronda pegan mas, pero vienen sin cubrirse y reciben mas dano: o te cuidas, o aprovechas.
   *   FORMACION  mientras el del frente siga en pie, los demas reciben menos de un golpe directo y pegan mas. El area, los estados, los espectros y las trampas la ignoran; aturdir a la horda la abre.
   *   CAPITAN    aguanta mas y hace pegar mas al resto. Si cae, los demas pierden su turno y ya no entran en rabia.
   * prob: de cada 100 hordas. dos: de cada 100 de esas, cuantas traen dos tacticas. c.tac = lista; e.frente y e.cap marcan a esos enemigos. */
  const TACTICA = { 2: { prob: 45, dos: 0, salto: 50, abre: 25, cubre: 50, fondo: 20, vida: 40, manda: 20 }, 3: { prob: 75, dos: 35, salto: 80, abre: 25, cubre: 65, fondo: 25, vida: 45, manda: 25 } };
  const TACTICAS = { EMBOSCADA: "Emboscada", FORMACION: "En formación", CAPITAN: "Con capitán" }, CAP_BONO = 15;
  let TACTICA_FIJA; /* solo para pruebas: "CAPITAN", "EMBOSCADA CAPITAN" o "" para jugar sin tacticas */
  const fijarTactica = (k) => { TACTICA_FIJA = k; };
  const tactica = (s, k) => !!(s.combate && s.combate.tac && s.combate.tac.includes(k));
  const numTac = (s) => TACTICA[s.dificultad] || TACTICA[2];
  const frenteDe = (s) => (tactica(s, "FORMACION") && !(s.combate.aturdido > 0) ? s.combate.enemigos.find((e) => e.frente && e.hp > 0) : null);
  const capitanDe = (s) => (tactica(s, "CAPITAN") ? s.combate.enemigos.find((e) => e.cap && e.hp > 0) : null);
  const enEmboscada = (s) => tactica(s, "EMBOSCADA") && s.combate.turno === 0;
  const cubierto = (s, e) => { const f = frenteDe(s); return !!f && f !== e; };
  /* cuanto % mas pega este enemigo por la tactica */
  function masPorTactica(s, e) {
    const n = numTac(s), k = capitanDe(s); return (tactica(s, "EMBOSCADA") && s.combate.turno === 1 ? n.salto : 0) + (cubierto(s, e) ? n.fondo : 0) + (k && k !== e ? n.manda : 0);
  }
  function danoPorTactica(s, e, d, origen, log) {
    const n = numTac(s); if (enEmboscada(s)) d = div(d * (100 + n.abre), 100);
    if (origen === "jugador" && cubierto(s, e)) { d = Math.max(1, div(d * (100 - n.cubre), 100)); if (!s.combate.avisoCubre) { s.combate.avisoCubre = 1; log.push({ t: "info", m: `El ${frenteDe(s).nombre} para parte del golpe: está al frente de la formación.` }); } }
    return d;
  }
  /* se sortea con la horda ya armada. Un ladron nunca manda: se va corriendo */
  function sortearTactica(s, log) {
    const c = s.combate, n = TACTICA[s.dificultad], E = c.enemigos, ks = Object.keys(TACTICAS); if (!n || !c.dura || E.length < 2) return; let l;
    if (TACTICA_FIJA !== undefined) l = TACTICA_FIJA.split(" ").filter((k) => TACTICAS[k]);
    else { if (s.piso === 1 && s.horda === 1) return; if (!pct(n.prob)) { s.tacU = ""; return; } const op = ks.filter((k) => k !== s.tacU), a = op[azar(op.length)]; l = [a]; if (pct(n.dos)) { const q = ks.filter((k) => k !== a); l.push(q[azar(q.length)]); } s.tacU = a; }
    const manda = E.filter((e, i) => e.tipo !== "R" && (i || !l.includes("FORMACION"))); if (!manda.length) l = l.filter((k) => k !== "CAPITAN"); if (!l.length) return; c.tac = ks.filter((k) => l.includes(k));
    if (tactica(s, "FORMACION")) { E[0].frente = 1; log.push({ t: "malo", m: `En formación: el ${E[0].nombre} va al frente. Mientras siga en pie, los demás reciben ${n.cubre}% menos de tus golpes y pegan ${n.fondo}% más.` }); }
    if (tactica(s, "CAPITAN")) { const k = manda.find((e) => e.afijo) || manda[manda.length - 1]; k.cap = 1; k.max = div(k.max * (100 + n.vida), 100); k.hp = k.max; log.push({ t: "malo", m: `Con capitán: manda el ${k.nombre} y los demás pegan ${n.manda}% más. Si cae, pierden su turno.` }); }
    if (tactica(s, "EMBOSCADA")) log.push({ t: "malo", m: `¡Emboscada! Este turno pegan ${n.salto}% más, pero no se cubren: les haces ${n.abre}% más de daño.` });
  }
  function caeDeTactica(s, e, log) {
    const c = s.combate, quedan = vivos(s).length; if (!c.tac || !quedan) return;
    if (e.frente && tactica(s, "FORMACION")) log.push({ t: "bien", m: "Cae el del frente: la formación se abre." });
    if (e.cap && !c.capCayo) { c.capCayo = 1; c.susto = 1; log.push({ t: "bien", m: "Cae el capitán: los demás se miran sin saber qué hacer y pierden su próximo turno." }); }
  }
  const rabiaDe = (s) => { const r = esDura(s), c = s.combate; return r ? c.capCayo ? 0 : r.rabia * c.enemigos.filter((e) => e.hp <= 0 && !e.huyo).length : 0; };
  /* Bonos de equipo que no estan en el .bat [solo existen en el grupo de la web] */
  const EQUIPO = { furia: 2 };

  const nGrupo = (s) => (s.grupo ? s.grupo.length : 1);
  const enGrupo = (s) => nGrupo(s) > 1;
  const activoDe = (s) => s.activo || 0;
  /* 0.34: el heroe de quien tiene la partida. Era siempre el 0; cambia si en una sala otro jugador toma el mando */
  const duenoDe = (s) => s.dueno || 0;
  /* El heroe i, para leerlo [el activo es el propio estado] */
  const heroeDe = (s, i) => (i === activoDe(s) ? s : s.grupo[i]);
  const combateDe = (s, i) => (!s.combate ? null : i === activoDe(s) ? s.combate : (s.grupo[i]._c || combateHeroeBase(s.grupo[i])));
  const nombreDe = (s, i) => heroeDe(s, i).nom || "Tu heroe";
  function combateHeroeBase(h) {
    return { furia: 0, sed: 0, defCd: 0, venenoPj: 0, venPjAcum: 0, pjAturdido: 0, pjSilencio: 0, golpeFurtivo: 1,
      egida: h.clase === "Paladin" && h.tal && h.tal.donx ? 2 : 1, bastion: 1, a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0,
      consagrar: 0, rugido: 0, espectros: [], almaGrito: 0, almaGuardia: 0, breb: null,
      pocCampo: h.clase === "Alquimista" ? 1 + ((h.tal && h.tal.bolsillo2) || 0) : 0,
      critSeguro: 0, fueCrit: 0, pjInmune: 0, espejo: 0, golpesBasicos: 0,
      trampas: h.clase === "Cazadora" ? ["CEPO"] : [], circulo: null,
      ritmo: h.clase === "Cantor" ? Math.min(cfg("ritmo_max"), 1 + ((h.tal && h.tal.compas) || 0)) : 0,
      cancion2: null, contra: 0, himnoFin: 0, olvido: null, seda: 0, helado: 0 };
  }
  /* Intercambia el heroe activo por el heroe i [estado y, en pelea, su parte del combate] */
  function activar(s, i) {
    const a = activoDe(s);
    if (!s.grupo || i === a || i < 0 || i >= s.grupo.length) return;
    const h = s.grupo[i];
    const viejo = {};
    CLAVES_HEROE.forEach((k) => { viejo[k] = s[k]; });
    if (s.combate) {
      const c = s.combate;
      viejo._c = {};
      CLAVES_COMBATE_HEROE.forEach((k) => { viejo._c[k] = c[k]; });
      const hc = h._c || combateHeroeBase(h);
      CLAVES_COMBATE_HEROE.forEach((k) => { c[k] = hc[k]; });
    }
    CLAVES_HEROE.forEach((k) => { s[k] = h[k]; });
    s.grupo[a] = viejo;
    s.grupo[i] = null;
    s.activo = i;
  }
  /* Cronica: en grupo, cada linea sabe de que heroe habla [h], para que la pantalla ponga su nombre */
  let LOGH = null;
  function nuevoLog() {
    const l = [];
    const marcar = (xs) => xs.forEach((x) => { if (LOGH !== null && x && x.h === undefined) x.h = LOGH; });
    l.push = function (...xs) { marcar(xs); return Array.prototype.push.apply(this, xs); };
    l.unshift = function (...xs) { marcar(xs); return Array.prototype.unshift.apply(this, xs); };
    return l;
  }
  /* Hace algo con cada heroe [o solo con los que siguen en pie] y vuelve al que estaba activo */
  function cadaHeroe(s, fn, soloVivos = false) {
    const n = nGrupo(s);
    if (n === 1) { if (!soloVivos || !s.caido) fn(0); return; }
    const orig = activoDe(s);
    const L0 = LOGH;
    for (let i = 0; i < n; i++) {
      activar(s, i);
      if (soloVivos && s.caido) continue;
      LOGH = i;
      fn(i);
    }
    LOGH = L0;
    activar(s, orig);
  }
  function conHeroe(s, i, fn) {
    if (nGrupo(s) === 1) return fn();
    const orig = activoDe(s);
    const L0 = LOGH;
    activar(s, i);
    LOGH = i;
    const r = fn();
    LOGH = L0;
    activar(s, orig);
    return r;
  }
  /* Indices de los heroes que siguen en pie */
  function vivosGrupo(s) {
    const v = [];
    for (let i = 0; i < nGrupo(s); i++) if (!heroeDe(s, i).caido) v.push(i);
    return v;
  }
  /* Un heroe al azar de los que siguen en pie [en solitario no tira el dado] */
  function alAzarGrupo(s) {
    const v = vivosGrupo(s);
    return v.length === 1 ? v[0] : v[azar(v.length)];
  }
  /* Aliados en pie, sin el activo */
  const aliados = (s) => vivosGrupo(s).filter((i) => i !== activoDe(s));
  const pctVida = (h) => div(h.vida * 100, Math.max(1, h.vidaMax));
  /* El mas herido del grupo [por porcentaje]; si empatan, el activo */
  function masHerido(s, sinActivo = false) {
    let mejor = sinActivo ? -1 : activoDe(s);
    vivosGrupo(s).forEach((i) => {
      if (i === activoDe(s)) return;
      if (mejor < 0 || pctVida(heroeDe(s, i)) < pctVida(heroeDe(s, mejor))) mejor = i;
    });
    return mejor;
  }
  /* Cura al heroe i; devuelve lo que se curo */
  function curarHeroe(s, i, n) {
    return conHeroe(s, i, () => {
      if (s.caido) return 0;
      const antes = s.vida;
      s.vida = Math.min(s.vidaMax, s.vida + n);
      return s.vida - antes;
    });
  }
  /* Levanta a un heroe caido con n HP */
  function levantarHeroe(s, i, n) {
    conHeroe(s, i, () => { s.caido = false; s.vida = Math.max(1, Math.min(s.vidaMax, n)); });
  }
  /* Algun heroe del grupo cumple algo en su parte del combate [mejoras que protegen a todos] */
  function enAlguno(s, fn) {
    for (let i = 0; i < nGrupo(s); i++) {
      const h = heroeDe(s, i);
      if (!h.caido && fn(combateDe(s, i) || {}, h)) return true;
    }
    return false;
  }
  /* Valor mas alto de una mejora de equipo activa [humo, rugido] */
  function mejorDe(s, fn) {
    let v = 0;
    for (let i = 0; i < nGrupo(s); i++) {
      const h = heroeDe(s, i);
      if (!h.caido) v = Math.max(v, fn(combateDe(s, i) || {}, h) || 0);
    }
    return v;
  }
  /* Copia del estado con el heroe i activo [para mostrar el equipo de otro sin tocar la partida] */
  function vistaDe(s, i) {
    const copia = JSON.parse(JSON.stringify(s));
    activar(copia, i);
    return copia;
  }
  /* Indice del heroe de una persona [online: por su uid] */
  function indiceDe(s, uid) {
    for (let i = 0; i < nGrupo(s); i++) if (heroeDe(s, i).uid === uid) return i;
    return -1;
  }
  /* 0.34: el heroe "yo" pasa a tener la partida. presente(uid) dice quien sigue conectado: por los demas juega la IA.
   * Devuelve a quien tenia el mando, o null si era el mismo */
  function tomarMando(s, yo, presente) {
    let antes = null; s.dueno = yo;
    for (let i = 0; i < nGrupo(s); i++) {
      const h = heroeDe(s, i);
      if (i === yo) { h.control = "local"; h.ausente = false; continue; }
      if (h.control === "local") { h.control = "remoto"; antes = { i, uid: h.uid, nom: h.nom, clase: h.clase }; }
      if (h.control === "remoto") h.ausente = !presente(h.uid);
    }
    return antes;
  }
  /* Resumen de cada heroe para la pantalla */
  /* Equipo visible: la rareza sale del nombre de la pieza, asi sirve con partidas viejas. Las iniciales [o "[Comun]"] son 0.
   * Devuelve 4 cifras [arma, casco, pechera, botas]; con "prueba" dice como te verias con otra pieza */
  const NIVEL_VISIBLE = { Comun: 1, Raro: 2, Epico: 3, Legendario: 4 };
  const nivelVisible = (it) => { const m = / (Comun|Raro|Epico|Legendario)( |$)/.exec((it && it.nombre) || ""); return m ? NIVEL_VISIBLE[m[1]] : 0; };
  /* y, si el arma tiene runas, "|IGNEO" o "|LEG_Mago+ESCAR" */
  const runasVisibles = (a) => { const r = [a.runa, a.runa2].filter((x) => x && x.cod !== "NADA").map((x) => x.cod); return r.length ? "|" + r.join("+") : ""; };
  /* 0.41: con aspecto propio termina en "|1": "0000|IGNEO|1", o "0000||1" si no hay runa */
  const aspecto = (h, prueba = {}) => { const r = runasVisibles(prueba.arma || h.arma); return ["arma", "casco", "pechera", "botas"].map((k) => nivelVisible(prueba[k] || h[k])).join("") + (h.asp && ASPECTOS[h.clase] ? (r || "|") + "|1" : r); };
  function grupo(s) {
    const c = s.combate;
    return Array.from({ length: nGrupo(s) }, (_, i) => {
      const h = heroeDe(s, i);
      const hc = combateDe(s, i) || {};
      return { i, nom: h.nom, clase: h.clase, traje: aspecto(h), marco: h.marco ? 1 : 0, control: h.control || "local", vida: Math.max(0, h.vida), vidaMax: h.vidaMax,
        energia: h.energia, energiaMax: h.energiaMax, caido: !!h.caido, listo: !!h.listo, oro: h.oro, pociones: h.pociones,
        turno: !!c && c.turnoDe === i, aturdido: !!hc.pjAturdido, silenciado: !!hc.pjSilencio, seda: hc.seda > 0, helado: hc.helado > 0, veneno: hc.venenoPj > 0 ? hc.venPjAcum || 1 : 0,
        espectros: (hc.espectros || []).length, trampas: (hc.trampas || []).length,
        cancion: h.clase === "Cantor" && c ? h.cancion : null, ritmo: hc.ritmo || 0, circulo: hc.circulo || null, breb: hc.breb && hc.breb.t > 0 ? hc.breb : null,
        desafio: hc.desafio > 0, ausente: !!h.ausente, pendiente: !!(h.cofre || h.evento || h.puntosPendientes > 0 || talentoPendiente(h, s)) };
    });
  }

  const DIFICULTAD = {
    1: { nombre: "Normal", enemigo: 100, precio: 100, especial: 0, elite: 0 },
    2: { nombre: "Dificil", enemigo: 130, precio: 125, especial: 15, elite: 10 },
    3: { nombre: "Pesadilla", enemigo: 160, precio: 150, especial: 25, elite: 20 },
  };

  const RAREZAS = [
    { nombre: "Comun", prob: 45, bono: 2, tier: 0 },
    { nombre: "Raro", prob: 30, bono: 5, tier: 1 },
    { nombre: "Epico", prob: 15, bono: 9, tier: 2 },
    { nombre: "Legendario", prob: 10, bono: 16, tier: 3 },
  ];
  const ARMA_COFRE = { Guerrero: "Mandoble", Mago: "Baculo", Picaro: "Dagas Gemelas", Paladin: "Martillo", Berserker: "Hacha", Alquimista: "Alambique", Nigromante: "Guadana",
    Cazadora: "Arco", Runista: "Cincel", Cantor: "Cuerno" };
  const AFIJOS = {
    BLIND: { nombre: "Blindado", txt: "recibe 30% menos dano" },
    VAMPE: { nombre: "Vampirico", txt: "se cura al golpear" },
    FURIA: { nombre: "Furioso", txt: "pega 50% mas fuerte" },
    ESPIN: { nombre: "Espinoso", txt: "te devuelve 20% del dano" },
  };

  /* ------------------------------------------------------------ COLECCION ENTRE PARTIDAS
   * Como codice.sav, cronicas.sav, logros.sav y records.sav del .bat. El motor solo la modifica;
   * app.js la guarda en localStorage. "recientes" junta los avisos que la pantalla muestra. */
  const nuevaColeccion = () => ({ vistos: {}, paginas: {}, logros: {}, records: [], ajustes: { vibrar: true, graficos: "clasico" }, recientes: [] });
  let COL = nuevaColeccion();
  function usarColeccion(c) {
    COL = Object.assign(nuevaColeccion(), c || {});
    COL.recientes = [];
    return COL;
  }
  const CLAVES_LORE = Object.keys(D.lore);
  const TOTAL_BES = CLAVES_LORE.filter((k) => k.startsWith("BES_")).length; /* el logro del Bestiario no pide a los que estan muy abajo */
  const BES_HONDOS = ["BES_PUERTA", "BES_NEVARA", "BES_KORVATH"];
  const TOTAL_CODICE = CLAVES_LORE.length - TOTAL_BES;
  function contarColeccion() {
    const v = Object.keys(COL.vistos);
    const bes = v.filter((k) => k.startsWith("BES_")).length;
    return { codice: v.length - bes, bes, codiceTotal: TOTAL_CODICE, besTotal: TOTAL_BES,
      paginas: Object.keys(COL.paginas).filter((k) => +k <= 15).length };
  }
  const LOGROS = {
    horda: { nombre: "Cazador de Hordas", premio: "+15 de vida al empezar", como: "Vence una horda de 3 enemigos" },
    legendario: { nombre: "Cazatesoros", premio: "+50 de oro al empezar", como: "Consigue un objeto Legendario" },
    nivel: { nombre: "Veterano", premio: "+3 de ataque al empezar", como: "Alcanza el nivel 3 con un heroe" },
    dragon: { nombre: "Matadragones", premio: "+3 de defensa al empezar", como: "Derrota a Ashkar" },
    codice: { nombre: "Archivista", premio: "Empiezas cada partida con una Piedra Runica", como: `Descubre ${cfg("logro_codice")} objetos del Codice` },
    bestias: { nombre: "Cazador de Bestias", premio: "+10% de experiencia", como: "Completa el Bestiario" },
  };
  function logro(id) {
    if (COL.logros[id]) return;
    COL.logros[id] = 1;
    COL.recientes.push({ tipo: "logro", txt: `Logro: ${LOGROS[id].nombre}. ${LOGROS[id].premio}.` });
  }
  let mudo = false; /* 0.56: mientras se arma el jefe de la semana no se descubre nada */
  function descubrir(clave) {
    if (mudo || !clave || !D.lore[clave] || COL.vistos[clave]) return;
    COL.vistos[clave] = 1;
    COL.recientes.push({ tipo: clave.startsWith("BES_") ? "bestiario" : "codice", txt: D.lore[clave].nombre });
    const n = contarColeccion();
    if (n.codice >= cfg("logro_codice")) logro("codice");
    if (n.bes - BES_HONDOS.filter((k) => COL.vistos[k]).length >= TOTAL_BES - BES_HONDOS.length) logro("bestias");
  }
  /* 0.32: premios para los invitados de una sala. La partida corre en el celular de quien la creo; aqui se anota lo que gano cada invitado,
   * viaja con la partida [s.premios] y su celular lo cobra una sola vez con cobrarPremios. i = heroe, o null para todos. */
  function premiar(s, x, i = null) {
    for (let k = 0; k < nGrupo(s); k++) { if (k === duenoDe(s) || (i !== null && i !== k)) continue; if (heroeDe(s, k).control !== "remoto") continue; s.premioN = (s.premioN || 0) + 1; (s.premios = s.premios || []).push({ n: s.premioN, i: k, ...x }); }
    if (s.premios && s.premios.length > 60) s.premios = s.premios.slice(-60);
  }
  /* en el celular del invitado, con su heroe activo. desde = el ultimo premio ya cobrado. Devuelve hasta donde cobro y la pagina nueva, si hay */
  function cobrarPremios(s, yo, desde = 0) {
    let pagina = 0, n = desde; descubrirEquipo(s); if (s.combate) s.combate.enemigos.forEach((e) => { if (!e.eco) descubrirEnemigo(s, e); }); if (s.nivel >= 3) logro("nivel");
    if (s.cofre) s.cofre.cola.forEach((x) => { if (x.rz && x.rz.tier === 3) logro("legendario"); if (x.clase === "accesorio") descubrir("ACC_" + x.item.cod); });
    for (const p of s.premios || []) {
      if (p.n <= desde) continue; n = Math.max(n, p.n); if (p.i !== yo) continue;
      if (p.t === "logro" && Object.keys(LOGROS).includes(p.v)) logro(p.v);
      else if (p.t === "hazanas") otorgar(String(p.v).split(" "));
      else if (p.t === "pagina") { const k = [...Array(15).keys()].map((i) => i + 1).find((i) => !COL.paginas[i]); if (k && (k <= 10 || p.v)) { COL.paginas[k] = 1; pagina = k; } }
      else if (p.t === "muro") grabarEnMuro(s, s, s.nom);
      else if (p.t === "honor") { const v = Math.floor(+p.v); if (v > 0 && v <= (MAX_JURA + 1) * 3 * 3) sumarHonor(v); }
      else if (p.t === "esq") { const v = Math.floor(+p.v); if (v > 0 && v <= 3 + MAX_JURA) sumarEsquirlas(v); }
      else if (p.t === "jugada") anotarJugada(String(p.v));
      else if (p.t === "semana") { const v = Math.floor(+p.v); if (Math.abs(v - juraSemana().n) <= 60) cumplirSemana(v); }
      else if (p.t === "jura") cumplir(limpiarJura(String(p.v).split(" ")));
    }
    if (["derrota", "victoria_final", "epilogo"].includes(s.escena)) { const id = (s.online || {}).id || "sala"; COL.records = COL.records.filter((r) => r.id !== id); s.puestoRecord = registrarRecord(s, yo, id); }
    return { n, pagina };
  }
  function grabarEnMuro(s, h, nombre) { const l = COL.carceleros || (COL.carceleros = []); l.push({ nom: String(nombre || h.nom || h.clase).slice(0, 16), clase: h.clase, nivel: s.nivel, dif: s.dificultad, fecha: hoy() }); if (l.length > 60) l.shift(); }
  function registrarRecord(s, yo = duenoDe(s), id = null) {
    if (s.diario) return 0; // el desafio del dia tiene su propia tabla
    const otros = enGrupo(s) ? Array.from({ length: nGrupo(s) }, (_, k) => k).filter((k) => k !== yo).map((k) => heroeDe(s, k).clase) : [];
    const txt = `${s.sinVentajas ? "★ " : ""}${s.clase}${otros.length ? ` con ${otros.join(", ")}` : ""} nivel ${s.nivel} | ${DIFICULTAD[s.dificultad].nombre}${s.sinVentajas ? " sin ventajas" : ""}${s.sellada ? " | cerró la última puerta" : ""}${s.jura ? ` | ${s.jura.length} ${s.jura.length > 1 ? "juramentos" : "juramento"}` : ""}`;
    COL.records.push(id ? { piso: s.piso, txt, id } : { piso: s.piso, txt });
    COL.records.sort((a, b) => b.piso - a.piso);
    COL.records = COL.records.slice(0, 5);
    const pos = COL.records.findIndex((r) => r.piso === s.piso && r.txt === txt);
    return pos >= 0 ? pos + 1 : 0;
  }
  /* Las paginas salen en orden; las notas de Thrain [11-15] solo en el Abismo */
  function encontrarPagina(s) {
    premiar(s, { t: "pagina", v: s.piso > 5 ? 1 : 0 });
    const n = [...Array(15).keys()].map((i) => i + 1).find((k) => !COL.paginas[k]);
    if (!n || (n > 10 && s.piso <= 5)) return 0;
    COL.paginas[n] = 1;
    s.paginaNueva = n;
    return n;
  }

  /* ------------------------------------------------------------ TABLAS DEL .BAT */
  function objeto(cod) {
    const v = T["itm_" + cod];
    if (!v) return null;
    const p = v.split(" ");
    return {
      cod, fue: +p[0], agi: +p[1], int: +p[2], atk: +p[3], def: +p[4], vida: +p[5], crit: +p[6],
      precio: +p[7], tipo: p[8], nombre: p.slice(9).join(" "),
      desc: T["itmd_" + cod] || "", recarga: T["itmcd_" + cod] || 0,
    };
  }
  const recetas = () => [1, 2, 3, 4, 5, 6, 7, 8, 9]
    .map((n) => T["rec_" + n]).filter(Boolean)
    .map((r) => { const p = r.split(" "); return { res: p[0], c1: p[1], c2: p[2], oro: +p[3] }; })

  const componentesTienda = () => [1, 2, 3, 4, 5, 6].map((n) => T["comp_" + n]).filter(Boolean);
  /* En el Abismo las runas de vida [runa_plana_] suman (piso - 5) / 2 */
  function valorRuna(cod, niv, piso = 1) {
    if (!niv) return 0;
    let v = +String(T["encn_" + cod] || "0").split(" ")[niv - 1] || 0;
    if (T["runa_plana_" + cod] && piso > 5) v += Math.trunc((piso - 5) / 2);
    return v;
  }
  const nombreRuna = (cod) => T["encs_" + cod] || cod;

  function textoRuna(r) {
    if (!r || r.cod === "NADA") return "";
    const v = r.val;
    const n = r.niv ? ` ${["", "I", "II", "III", "IV", "V"][r.niv]}` : "";
    const txt = {
      SANG: `sangrado ${v} por acumulacion, se acumula al golpear seguido`, VIDA: `robas ${v}% del dano como vida`, VAMP: `robas ${v}% del dano como vida`,
      ROMPE: `+${v}% de dano contra elites y anula Blindado`, IGNEO: `${v}% de quemar a la horda`,
      ESCAR: `${v}% de escarchar a la horda`, ARCANO: `+${v} de energia por golpe`, LETAL: `+${v}% de critico`,
      CODICIA: `+${v}% de oro`, CONSAG: `te cura ${v} HP por golpe`, TRUENO: `${v}% de aturdir a la horda`,
      EJECUT: `+${v}% de dano a enemigos con menos del 30% de vida`, DESARMA: `${v}% de que el objetivo no ataque su proximo turno`,
      MUDEZ: `${v}% de que la horda no use habilidades`, PRISA: `${v}% de recargar 1 turno tu definitiva`,
      LUCIDEZ: "inmune al aturdimiento", SABIDURIA: `+${v}% de experiencia`, ESPINAS: `devuelve ${v} de dano a cada atacante`,
      REGEN: `+${v} HP por turno`, EVASION: `esquivas mas [+${v}]`, INMUNE: "inmune al veneno",
      LEG_Guerrero: "tu golpe alcanza a los demás por el 50%", LEG_Mago: "Meteoros cae dos veces",
      LEG_Picaro: "tus criticos hacen x3", LEG_Paladin: "Martillo Sagrado y Juicio Divino curan el doble",
      LEG_Berserker: "Golpe Salvaje cuesta la mitad de vida",
      LEG_Nigromante: `cuando un espectro termina o estalla, ${cfg("filacteria")}% de que su alma vuelva al saco`,
      LEG_Cazadora: `cada trampa que salta tiene ${cfg("colmillo")}% de dejar un Cepo nuevo`,
      LEG_Runista: `${cfg("escritura")}% de que Grabar Runa grabe la runa dos veces`,
      LEG_Cantor: `${cfg("coro")}% de ganar 1 de Ritmo mas cada turno`,
      LEG_Alquimista: `cada enemigo que muere por el Catalizador te devuelve ${cfg("transmutacion")} de energia`,
    }[r.cod] || "";
    return `${nombreRuna(r.cod)}${r.cod.startsWith("LEG_") ? "" : n}: ${txt}`;
  }

  function textoAccesorio(a) {
    if (!a) return "";
    const v = a.val;
    return {
      RFUERZA: `+${v} de ataque`, RENERGIA: `+${v} de energia cada 3 turnos`, RCAZADOR: `+${v}% de critico`,
      RFORTUNA: `+${v}% de oro`, CVIDA: `+${v} de vida maxima`, CREGEN: `+${v} HP cada 3 turnos`,
      CGUARDIA: `recibes ${v}% menos dano`, CALQUIMIA: `tus pociones curan +${v}`,
    }[a.cod] || "";
  }

  /* ------------------------------------------------------------ PARTIDA NUEVA Y MIGRACION */
  const sinRuna = () => ({ cod: "NADA", val: 0, niv: 0 });

  /* vista: solo para mostrar estadisticas al elegir clase [no aplica logros ni llena el Codice] */
  function estadoBase(clase, dificultad) {
    const c = D.clases[clase];
    return {
      version: VERSION_ESTADO,
      clase, dificultad,
      nivel: 1, xp: 0, xpSig: 100,
      oro: 40, pociones: cfg("pociones_iniciales"), elixires: 0, antidotos: 0,
      bonusAttr: 0, habR: 1, a2R: 0, a3R: 0, pasR: 1, defR: 1,
      arma: { nombre: c.arma, dano: c.arma_dano, runa: sinRuna() },
      casco: { nombre: c.casco, def: c.casco_def, runa: sinRuna() },
      pechera: { nombre: c.pechera, def: c.pechera_def, runa: sinRuna() },
      botas: { nombre: c.botas, def: c.botas_def, runa: sinRuna() },
      anillo: null, collar: null,
      inv: [null, null, null, null, null, null],
      forjas: 0,
      talentos: { 3: 0, 5: 0, 7: 0 },
      corona: false, fragmento: false, escama: false,
      bonusAtk: 0, bonusDef: 0, bonusVida: 0,
      contrato: null, oferta: null, runaActiva: null, evento: null,
      piso: 1, horda: 0, hordasTotal: 0,
      puntosPendientes: 0,
      escena: "intro_piso",
      combate: null,
      cofre: null,
      estadisticas: { enemigos: 0, oroTotal: 0 },
      piedras: 0, // bolsa de runas: las Piedras Runicas no ocupan ranura
      almas: [], // v8.2: Saco de Almas del Nigromante [codigos de alma_nom_]
      tablilla: [], // v8.3: runas de la Runista [F, H, T], la mas vieja primero
      cancion: "MARCHA", // v8.3: la cancion que suena [Cantor]
    };
  }
  /* Logros permanentes [como :aplicar_logros del .bat] */
  function aplicarLogros(s, L) {
    if (L.horda) s.bonusVida += 15;
    if (L.legendario) s.oro += 50;
    if (L.nivel) s.bonusAtk += 3;
    if (L.dragon) s.bonusDef += 3;
    if (L.codice) s.piedras = 1;
  }
  /* companeros: [{ clase, nom, control: "ia" | "remoto", uid, logros }]. Un texto es la clase de un companero IA. */
  /* ------------------------------------------------------------ JURAMENTOS [0.35, solo web]
   * Reglas que se aceptan antes de empezar y hacen mas dificil la partida. Valen para todo el grupo. s.jura = lista de claves.
   * Cada piso superado da Honor = suma de pesos x dificultad [1, 2, 3]. El Honor da rangos con titulo, nunca ventajas. */
  const JURAMENTOS = {
    SED: { nombre: "Garganta seca", peso: 2, txt: "No puedes beber Pociones de Vida. Las que encuentres se venden solas" },
    CRISTAL: { nombre: "Huesos de cristal", peso: 2, txt: "Tienes 30% menos de vida" },
    RELOJ: { nombre: "La hora de Durgan", peso: 3, txt: "Desde el turno 5 de cada pelea, la horda pega 20% más fuerte cada turno" },
    ELITES: { nombre: "Sangre de campeones", peso: 2, txt: "Salen el triple de élites, también en el piso 1, y no dan oro ni experiencia extra" },
    LLENA: { nombre: "Nadie viene solo", peso: 2, txt: "Cada horda trae 3 enemigos, pero pagan como 2" },
    VELA: { nombre: "Sin descanso", peso: 1, txt: "No puedes descansar en el puesto de Tobías, y en el camino no hay hogueras" },
    BOLSA: { nombre: "Bolsa rota", peso: 1, txt: "Tobías y Nell te cobran el doble" },
    COFRE: { nombre: "Manos humildes", peso: 2, txt: "Los cofres traen un solo objeto" },
  };
  const MAX_JURA = 3, SED_ORO = 15;
  const RANGOS_HONOR = [[0, "aprendiz del yunque"], [10, "de palabra"], [40, "palabra de hierro"], [100, "voz del yunque"], [250, "juramento vivo"], [600, "leyenda de Valdren"]];
  const jura = (s, k) => (!!s.jura && s.jura.includes(k)) || (!!s.reto && s.reto.jura === k); /* 0.56: la regla del jefe de la semana puede ser un juramento, pero no da Honor */
  const limpiarJura = (l) => [...new Set(Array.isArray(l) ? l : [])].filter((k) => JURAMENTOS[k]).slice(0, MAX_JURA);
  const pesoJura = (l) => limpiarJura(l).reduce((a, k) => a + JURAMENTOS[k].peso, 0);
  /* 0.44: cada semana, de lunes a domingo, un juramento da el doble de Honor. Sale de la fecha: es el mismo para todos, sin servidor.
   * La partida guarda el de la semana en que empezo [s.semJ = clave, s.semN = semana]: si dura hasta el lunes, no lo pierde */
  function juraSemana(fecha = hoy()) {
    const n = Math.floor((numDia(fecha) + 3) / 7), ks = Object.keys(JURAMENTOS), orden = (v) => { const r = fila({ n: revuelve("jura" + v) }), l = ks.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    const v = Math.floor(n / ks.length), l = orden(v), ant = orden(v - 1); if (l[0] === ant[ks.length - 1]) l.push(l.shift()); /* nunca dos semanas seguidas el mismo */
    return { n, k: l[n % ks.length], faltan: 7 - ((numDia(fecha) + 3) % 7) };
  }
  const honorPorPiso = (l, dif, sem = "") => (pesoJura(l) + (sem && limpiarJura(l).includes(sem) ? JURAMENTOS[sem].peso : 0)) * dif;
  const honor = () => COL.honor || (COL.honor = { total: 0, cumplidos: {} });
  function sumarHonor(n) {
    const h = honor(), antes = rangoHonor(h.total); h.total += n; const r = rangoHonor(h.total);
    if (r.i > antes.i) COL.recientes.push({ tipo: "logro", txt: `Nuevo rango de Honor: ${r.titulo}` });
  }
  function rangoHonor(total) { let i = 0; while (i + 1 < RANGOS_HONOR.length && total >= RANGOS_HONOR[i + 1][0]) i++; const sig = RANGOS_HONOR[i + 1]; return { i, titulo: RANGOS_HONOR[i][1], desde: RANGOS_HONOR[i][0], sig: sig ? sig[0] : 0, sigTitulo: sig ? sig[1] : "" }; }
  /* venciste a Ashkar con el de la semana: se marca una vez por semana */
  function cumplirSemana(n) { const h = honor(), w = h.semanas || (h.semanas = {}); if (!w[n]) COL.recientes.push({ tipo: "logro", txt: `Cumpliste el juramento de la semana. Llevas ${Object.keys(w).length + 1}.` }); w[n] = 1; hazana("PALABRA"); }
  function cumplir(l) {
    const h = honor(); l.forEach((k) => { h.cumplidos[k] = 1; });
    if (l.length === MAX_JURA) hazana("TRIPLE"); if (Object.keys(JURAMENTOS).every((k) => h.cumplidos[k])) hazana("JURADO");
  }
  /* al superar un piso [y al vencer a Ashkar, que ademas da por cumplido cada juramento] */
  function pagarHonor(s, log, ashkar = false) {
    pagarEsquirlas(s);
    if (!s.jura || !s.jura.length) return;
    const n = honorPorPiso(s.jura, s.dificultad, s.semJ); s.honor = (s.honor || 0) + n; sumarHonor(n); premiar(s, { t: "honor", v: n });
    log.push({ t: "bien", m: `Cumples tu palabra: +${n} de Honor.` });
    if (ashkar) { cumplir(s.jura); premiar(s, { t: "jura", v: s.jura.join(" ") }); if (s.semJ) { cumplirSemana(s.semN); premiar(s, { t: "semana", v: s.semN }); } }
  }
  /* Garganta seca: las Pociones de Vida que llegan a la mochila se vuelven oro */
  function secar(s) { if (jura(s, "SED") && s.pociones > 0) { s.oro += s.pociones * SED_ORO; s.pociones = 0; } }

  function nuevaPartida(clase, dificultad, vista = false, sinVentajas = false, companeros = null, nom = "", juras = null) {
    const s = estadoBase(clase, dificultad), lj = limpiarJura(juras);
    if (lj.length) { s.jura = lj; s.honor = 0; const w = juraSemana(); if (lj.includes(w.k)) { s.semJ = w.k; s.semN = w.n; } }
    s.sinVentajas = sinVentajas;
    s.nom = nom;
    s.control = "local";
    s.grupo = [null];
    s.activo = 0;
    if (vista) { recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax; return s; }
    aplicarLogros(s, sinVentajas ? {} : COL.logros);
    recalcular(s); if (llevaAspecto(clase)) s.asp = 1; if (llevaMarco()) s.marco = 1;
    s.vida = s.vidaMax;
    s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    descubrirEquipo(s);
    if (typeof companeros === "string") companeros = [{ clase: companeros, control: "ia" }];
    (companeros || []).slice(0, MAX_GRUPO - 1).forEach((k) => {
      const t = heroeNuevo(k.clase, dificultad, sinVentajas ? {} : k.logros || {}, k.nom, k.control || "ia", k.uid); if (k.asp && ASPECTOS[k.clase]) t.asp = 1; if (k.marco) t.marco = 1; s.grupo.push(t);
    });
    if (s.jura) cadaHeroe(s, () => { recalcular(s); s.vida = s.vidaMax; if (jura(s, "SED")) s.pociones = 0; });
    return s;
  }
  /* Un heroe completo para el grupo, a nivel 1 [como empezaria su partida en solitario] */
  function heroeNuevo(clase, dificultad, logros, nom, control, uid) {
    const t = estadoBase(clase, dificultad);
    aplicarLogros(t, logros || {});
    recalcular(t);
    t.vida = t.vidaMax;
    t.energia = clase === "Berserker" ? cfg("ira_inicial") : t.energiaMax;
    t.nom = String(nom || T["compa_nom_" + clase] || clase).slice(0, 12);
    t.control = control || "ia";
    if (uid) t.uid = uid;
    const h = {};
    CLAVES_HEROE.forEach((k) => { if (t[k] !== undefined) h[k] = t[k]; });
    return h;
  }
  /* Agrega un heroe a una partida empezada [migracion de la 0.11: el companero pasa a ser un heroe] */
  function sumarHeroe(s, clase, nom, control, nivel) {
    const h = heroeNuevo(clase, s.dificultad, {}, nom, control);
    h.puntosPendientes = Math.max(0, nivel - 1);
    s.grupo.push(h);
    conHeroe(s, s.grupo.length - 1, () => { recalcular(s); s.vida = s.vidaMax; s.energia = s.energiaMax; });
    return s.grupo.length - 1;
  }

  /* ------------------------------------------------------------ AYUDAS AL GRUPO
   * La regla del cooperativo: lo que en solitario te afecta a ti, en grupo puedes darselo a un aliado,
   * y lo que protege, protege a todos. Los bonos de duo del .bat pasan a ser bonos de equipo. */
  function equipoDefinitiva(s, log) {
    if (!enGrupo(s) || s.clase === "Cantor") return; // el Gran Final ya es para todos
    const yo = s.clase;
    for (let i = 0; i < nGrupo(s); i++) {
      if (i === activoDe(s)) continue;
      const h = heroeDe(s, i);
      if (yo === "Paladin") {
        if (h.caido) {
          levantarHeroe(s, i, div(h.vidaMax * 30, 100));
          log.push({ t: "combo", m: `Equipo: la luz del Juicio levanta a ${h.nom} con ${heroeDe(s, i).vida} HP.` });
        } else {
          const n = curarHeroe(s, i, div(h.vidaMax * 20, 100));
          if (n) log.push({ t: "combo", m: `Equipo: la luz del Juicio tambien cura a ${h.nom}: +${n} HP.` });
        }
        continue;
      }
      if (h.caido) continue;
      if (yo === "Guerrero" || yo === "Berserker") {
        conHeroe(s, i, () => { s.combate.furia = Math.max(s.combate.furia, EQUIPO.furia + 1); });
        log.push({ t: "combo", m: `Equipo: ${h.nom} se enciende contigo: +50% de dano ${EQUIPO.furia} turno${EQUIPO.furia > 1 ? "s" : ""}.` });
      } else {
        conHeroe(s, i, () => ganarEnergia(s, 30));
        log.push({ t: "combo", m: `Equipo: ${h.nom} aprovecha tu golpe: +30 de energia.` });
      }
    }
  }
  /* Martillo Sagrado: el aliado mas herido se cura la mitad que tu */
  function equipoMartillo(s, cura, log) {
    if (!enGrupo(s)) return;
    const i = masHerido(s, true);
    if (i < 0) return;
    const n = curarHeroe(s, i, div(cura, 2));
    if (n) log.push({ t: "combo", m: `Equipo: el Martillo Sagrado tambien cura a ${nombreDe(s, i)}: +${n} HP.` });
  }
  /* Pocion para un aliado: lo cura la mitad o lo levanta con 40%. Gasta tu turno. */
  function pocionAliado(s, i, log) {
    if (i === activoDe(s) || i < 0 || i >= nGrupo(s) || s.pociones <= 0) return false;
    const h = heroeDe(s, i);
    s.pociones -= 1; gastar(s, "TEJEDORA", log);
    if (s.registroPiso) s.registroPiso.pociones += 1;
    if (h.caido) {
      levantarHeroe(s, i, destilar(s, div(h.vidaMax * 40, 100)));
      log.push({ t: "bien", m: `Le das una Pocion a ${h.nom} y se levanta con ${heroeDe(s, i).vida} HP.` });
    } else {
      const n = curarHeroe(s, i, destilar(s, div(h.vidaMax, 2)));
      log.push({ t: "bien", m: `Le das una Pocion a ${h.nom}: recupera ${n} HP.` });
    }
    return true;
  }
  /* Despues de cada pelea, los que cayeron se levantan con 25% */
  function finHordaGrupo(s, log) {
    if (!enGrupo(s)) return;
    cadaHeroe(s, () => {
      if (!s.caido) return;
      s.caido = false;
      s.vida = Math.max(1, div(s.vidaMax * 25, 100));
      log.push({ t: "info", m: `${s.nom} se levanta despues de la pelea con ${s.vida} HP.` });
    });
  }
  /* Presteza: golpes extra del ataque normal [2 y, a veces, 3] */
  function presteza(s, log) {
    const c = s.combate;
    const b = c.breb;
    if (!b || b.t <= 0 || b.tipo !== "PRESTEZA") return;
    const p2 = valorBreb("PRESTEZA", b.r);
    const p3 = cfg("breb_presteza3_base") + b.r * cfg("breb_presteza3_rango");
    for (let n = 2; n <= 3; n++) {
      if (!vivos(s).length || !pct(n === 2 ? p2 : p3)) return;
      log.push({ t: "combo", m: `Presteza: ${n === 2 ? "segundo" : "tercer"} golpe.` });
      const e = vivos(s)[0];
      let d = s.ataque + azar(6) - 2;
      d = critico(s, d, log);
      d = furia(s, d);
      const r = danar(s, e, d, log);
      log.push({ t: "yo", m: `Golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, r, log);
    }
  }

  function claveEquipo(s, pieza) {
    const it = s[pieza];
    const c = D.clases[s.clase];
    if (pieza === "arma") {
      if (it.runa && it.runa.cod.startsWith("LEG_")) return "ENC_LEG_" + s.clase;
      return (it.nombre === c.arma ? "AI_" : "AC_") + s.clase;
    }
    const pre = { casco: "C", pechera: "P", botas: "B" }[pieza];
    return pre + (it.nombre === c[pieza] ? "I_" : "C_") + s.clase;
  }
  function descubrirPieza(s, pieza) {
    descubrir(claveEquipo(s, pieza));
    [s[pieza].runa, s[pieza].runa2].forEach((r) => { if (r && r.cod !== "NADA" && !r.cod.startsWith("LEG_")) descubrir("ENC_" + r.cod); });
  }
  function descubrirEquipo(s) {
    if (s.reto) return;
    ["arma", "casco", "pechera", "botas"].forEach((p) => descubrirPieza(s, p));
    ["anillo", "collar"].forEach((p) => { if (s[p]) descubrir("ACC_" + s[p].cod); });
    s.inv.forEach((x) => { if (x) descubrir("OBJ_" + x.cod); });
    ["CON_POCION", "CON_ELIXIR", "CON_ANTIDOTO"].forEach(descubrir);
    if (s.fragmento) descubrir("REL_FRAG");
    if (s.corona) descubrir("REL_CORONA");
    if (s.escama) descubrir("REL_ESCAMA");
  }
  /* ------------------------------------------------------------ 0.44: LOS DUEÑOS DEL TRONO DE HUESOS
   * La ultima horda de los pisos 3, 8, 13... es uno de estos tres. Todos son tipo "J": dan lo mismo y cuentan para lo mismo.
   * El primero que ves es siempre Gorrash [y siempre en la parte gratis]; despues sale al azar sin repetir hasta ver los tres.
   * vida y atk = % sobre los de Gorrash [cfg jefe_vida y jefe_atk]. alma = lo que guarda el Nigromante. */
  const REYES = {
    GORRASH: { nombre: "Gorrash, Rey Orco", abismo: "Gorrash Abisal", corto: "Gorrash", spr: "RO", alma: "J", vida: 100, atk: 100, etq: "llama refuerzos",
      intro: "Gorrash se sienta en el más alto.", sale: "Gorrash se levanta de su trono de huesos: \"Otro enano perdido. Que bien.\"" },
    COLOSO: { nombre: "Coloso de la Forja", abismo: "Coloso del Abismo", corto: "el Coloso", spr: "CO", alma: "JC", vida: 126, atk: 93, etq: "cada 3 turnos levanta los puños",
      intro: "En el más alto no se sienta nadie. Detrás hay un horno encendido, y camina.", sale: "Algo enorme se despega de la pared. En su pecho arde un horno que nadie apagó." },
    TEJEDORA: { nombre: "Ysra, la Tejedora", abismo: "Ysra del Abismo", corto: "la Tejedora", spr: "TE", alma: "JT", vida: 119, atk: 101, etq: "envenena y te envuelve en seda",
      intro: "Están cubiertos de seda. En el más alto, algo cuenta cuántos entraron.", sale: "El trono se mueve. No es un trono: son ocho patas, y ya te escucharon." },
  };
  /* Gorrash crece solo, porque cada refuerzo tambien crece con el grupo y la dificultad. A los otros dos hay que subirlos: % por dificultad y por tamaño del grupo */
  const REY_SOLO = { dif: [100, 100, 110, 114], grupo: [100, 99, 112, 117, 123] };
  const reyDe = (s) => REYES[s.rey] || REYES.GORRASH;
  let REY_FIJO; const fijarRey = (k) => { REY_FIJO = k; }; /* solo para las pruebas */
  function sortearRey(s) {
    delete s.rey; if (pd(s) !== 3) return; const todos = Object.keys(REYES), ya = s.reyes || [];
    if (REY_FIJO) s.rey = REY_FIJO; else if (!s.diario && (!completo() || !COL.vistos.BES_GORRASH)) s.rey = "GORRASH";
    else { let l = todos.filter((k) => !ya.slice(-2).includes(k)); s.rey = l[azar(l.length)]; }
    s.reyes = ya.concat(s.rey).slice(-2);
  }
  const MAZO = 215, HORNO = 30, SEDA = 40, SEDA_TURNOS = 3, COLMILLO = 60; /* % del golpe, % de daño extra con el horno abierto, % que quita la seda, cuanto dura y % de envenenar */
  /* lo que hace cada dueño del trono al final del turno de la horda, si no esta silenciado */
  function turnoRey(s, rey, p, log) {
    const c = s.combate; c.turnoJefe += 1; const toca = c.turnoJefe % 3 === 0;
    if (rey.rey === "COLOSO") {
      if (toca && !c.mazo) { c.mazo = 1; fxHorda(s, "alza", rey, -1); log.push({ t: "jefe", m: "El Coloso levanta los dos puños y el horno se abre: el próximo turno los descarga sobre todos. Esquiva, o golpéalo ahora, que recibe más daño." }); }
      return;
    }
    if (rey.rey === "TEJEDORA") {
      for (let k = 0; k < (nGrupo(s) > 2 ? 2 : 1); k++) if (pct(COLMILLO)) conHeroe(s, alAzarGrupo(s), () => {
        const hc = s.combate; if (armadura(s, "botas", "INMUNE") || s.itm.claro) { log.push({ t: "info", m: "Ysra intenta envenenarte, pero estas protegido." }); return; }
        hc.venPjAcum = Math.min(cfg("tope_veneno_pj"), (hc.venPjAcum || 0) + 1); hc.venenoPj = 3; fxHorda(s, "envenena", rey, activoDe(s));
        log.push({ t: "malo", m: `Los colmillos de Ysra te envenenan [x${hc.venPjAcum}]: pierdes ${hc.venPjAcum * cfg("veneno_jugador")} HP por turno durante 3 turnos.` });
      });
      if (toca) conHeroe(s, alAzarGrupo(s), () => { s.combate.seda = SEDA_TURNOS; fxHorda(s, "seda", rey, activoDe(s)); log.push({ t: "malo", m: `Ysra te envuelve en seda: haces ${SEDA}% menos de daño durante ${SEDA_TURNOS} turnos. Si intentas esquivar, te sueltas.` }); });
      return;
    }
    if (toca && vivos(s).length < 3) {
      const nuevo = crearEnemigo(s, p, "B", false);
      escalarEnemigo(s, nuevo);
      descubrirEnemigo(s, nuevo);
      nuevo.max = nuevo.hp = div(nuevo.max * 70, 100);
      c.enemigos.push(nuevo);
      fxHorda(s, "refuerzo", rey, c.enemigos.length - 1);
      log.push({ t: "jefe", m: "Gorrash golpea su trono: un Orco acude a defenderlo." });
    }
  }

  /* ------------------------------------------------------------ 0.45: LOS QUE DUERMEN EN LA CUEVA
   * La pelea opcional de los pisos 4, 9, 14... Son tipo "W": los tres dan la Escama, la Piedra Runica y la pagina. El primero que ves es el Guardian.
   * vida y atk = % sobre el Guardian; gr = % extra por cada compañero, porque el Guardian aturde y los otros no. */
  const CUEVAS = {
    GUARDIAN: { nombre: "Guardian de la Cueva", corto: "el Guardián", spr: "W", alma: "W", vida: 100, atk: 100, etq: "puede aturdirte",
      cuenta: "Detrás de una reja con runas de Thrain duerme la bestia que protegía a los reyes de Valdren.", aviso: "puede aturdirte con la cola", sale: "El Guardian despierta. La reja con las runas de Thrain se abre sola." },
    CUARZO: { nombre: "Reina de Cuarzo", corto: "la Reina de Cuarzo", spr: "RC", alma: "WR", vida: 108, atk: 107, gr: 0, etq: "cada 3 turnos refleja tu daño",
      cuenta: "La reja está abierta. Al fondo hay una mujer sentada, con la corona puesta. No respira: brilla.", aviso: "cada 3 turnos te devuelve el daño directo", sale: "La estatua abre los ojos. Todos los cristales de la cueva se giran hacia ti." },
    CAVADOR: { nombre: "Grumm, el Cavador", corto: "Grumm", spr: "GR", alma: "WG", vida: 100, atk: 100, gr: 5, etq: "cada 3 turnos ataca desde abajo",
      cuenta: "La reja está rota desde adentro. Hay cascos de mineros en fila, de menor a mayor, y la tierra se mueve.", aviso: "cada 3 turnos se hunde y ataca a uno desde abajo", sale: "El piso se abre. Primero sale una lámpara, después las garras." },
  };
  const cuevaDe = (s) => CUEVAS[s.cueva] || CUEVAS.GUARDIAN;
  let CUEVA_FIJA; const fijarCueva = (k) => { CUEVA_FIJA = k; }; /* solo para las pruebas */
  function sortearCueva(s) {
    delete s.cueva; if (pd(s) !== 4) return; const ya = s.cuevas || [];
    if (CUEVA_FIJA) s.cueva = CUEVA_FIJA; else if (!s.diario && !COL.vistos.BES_GUARDIAN) s.cueva = "GUARDIAN";
    else { const l = Object.keys(CUEVAS).filter((k) => !ya.includes(k)); s.cueva = l[azar(l.length)]; }
    s.cuevas = ya.concat(s.cueva).slice(-2);
  }
  const ESPEJO = 40, ESPEJO_TOPE = 20, HONDO = 70, SALTO = 205; /* % del golpe que vuelve, tope en % de tu vida maxima, % que lo cubre la tierra y % del golpe al salir */
  function turnoCueva(s, e, log) {
    const c = s.combate; c.turnoJefe += 1; if (c.turnoJefe % 3) return;
    if (e.gua === "CUARZO") { c.reina = 1; fxHorda(s, "espejo", e, -1); log.push({ t: "jefe", m: `La Reina levanta sus espejos: hasta su próximo turno, el ${ESPEJO}% de cada golpe directo vuelve a quien lo dio. Cúrate, prepárate o ataca con veneno, fuego y espectros.` }); }
    else { c.hondo = 1; c.marcado = alAzarGrupo(s); fxHorda(s, "hunde", e, c.marcado); log.push({ t: "jefe", m: `Grumm se hunde en la tierra, y casi no le llegas. El piso tiembla ${enGrupo(s) ? "bajo " + nombreDe(s, c.marcado) : "bajo tus pies"}: ${enGrupo(s) ? "tiene que esquivar" : "esquiva"}.` }); }
  }

  /* ------------------------------------------------------------ 0.46: LOS CARCELEROS DEL ABISMO
   * El dragon de los pisos 10, 15, 20... En el piso 5 siempre es Ashkar. El primero que ves es el Dragon del Abismo.
   * vida y atk = % sobre el Dragon del Abismo; aliento = % del dano del aliento; en grupo, gr = % extra por cada compañero. */
  const DRAGONES = {
    ASHKAR: { nombre: "Ashkar, el Dragon", corto: "Ashkar", fig: "D", bes: "ASHKAR", vida: 100, atk: 100, aliento: 100,
      sale: "Ashkar abre los ojos. La grieta entera tiembla bajo sus garras.", inhala: "Ashkar inhala profundo: el proximo turno escupira fuego. Esquiva.", sopla: "ALIENTO DE FUEGO: las llamas atraviesan tu armadura y te quitan {d} HP.", esquiva: "Esquivas el aliento de fuego justo a tiempo.", frio: "El calor de Ashkar derrite la escarcha.", etq: "cada 3 turnos escupe fuego", aviso: "¡Fuego: esquiva!" },
    ABISAL: { nombre: "Dragon del Abismo", corto: "El Dragon del Abismo", fig: "DA", bes: "DRAGON_ABISMO", vida: 220, atk: 100, aliento: 100,
      sale: "Otro carcelero despierta bajo la grieta. Es mas viejo que Ashkar.", inhala: "El Dragon del Abismo inhala profundo: el próximo turno escupirá fuego. Esquiva.", sopla: "ALIENTO DEL ABISMO: las llamas moradas atraviesan tu armadura y te quitan {d} HP.", esquiva: "Esquivas el aliento de fuego justo a tiempo.", frio: "El calor del dragón derrite la escarcha.", etq: "cada 3 turnos escupe fuego", aviso: "¡Fuego: esquiva!" },
    NEVARA: { nombre: "Nevara, la Helada", corto: "Nevara", fig: "DH", bes: "NEVARA", vida: 230, atk: 100, aliento: 75,
      sale: "La lava está apagada. Lo que creías una pared de hielo abre un ojo.", inhala: "Nevara toma aire y todo cruje: el próximo turno soplará hielo. Esquiva.", sopla: "ALIENTO DE HIELO: el frío atraviesa tu armadura y te quita {d} HP.", esquiva: "Te apartas y el hielo se clava donde estabas.", frio: "Nevara respira escarcha: tu frío no le hace nada.", etq: "te congela; el fuego le duele más", aviso: "¡Hielo: esquiva!" },
    KORVATH: { nombre: "Korvath, el que No Descansa", corto: "Korvath", fig: "DO", bes: "KORVATH", vida: 175, atk: 100, aliento: 100,
      sale: "Es un esqueleto, y está muerto. Entonces se le enciende el pecho.", inhala: "Korvath junta aire entre las costillas: el próximo turno soplará fuego de tumba. Esquiva.", sopla: "FUEGO DE TUMBA: las llamas verdes atraviesan tu armadura y te quitan {d} HP.", esquiva: "Esquivas el fuego de tumba justo a tiempo.", frio: "A los huesos de Korvath no les importa el frío.", etq: "se levanta una vez al caer", aviso: "¡Fuego: esquiva!" },
  };
  const HELADO = 30, HELADO_TURNOS = 2, LEVANTA = 30, FUEGO_NEVARA = 50; /* % menos de dano estando helado, cuantos turnos, % de vida con que se levanta Korvath y % extra del fuego contra Nevara */
  const dragonDe = (s) => (s.piso <= 5 ? DRAGONES.ASHKAR : DRAGONES[s.dragon] || DRAGONES.ABISAL);
  let DRAGON_FIJO; const fijarDragon = (k) => { DRAGON_FIJO = k; }; /* solo para las pruebas */
  function sortearDragon(s) {
    delete s.dragon; if (pd(s) !== 5 || s.piso <= 5) return; const ya = s.dragones || [];
    if (DRAGON_FIJO) s.dragon = DRAGON_FIJO; else if (!s.diario && !COL.vistos.BES_DRAGON_ABISMO) s.dragon = "ABISAL";
    else { const l = Object.keys(DRAGONES).filter((k) => k !== "ASHKAR" && !ya.includes(k)); s.dragon = l[azar(l.length)]; }
    s.dragones = ya.concat(s.dragon).slice(-2);
  }
  /* Korvath cae una vez y se vuelve a armar. Devuelve true si se levanto */
  function seLevanta(s, e, log) {
    const c = s.combate; if (e.dra !== "KORVATH" || !c || c.levanto) return false;
    c.levanto = 1; c.levantoR = rondas(c); c.cargando = 0; e.hp = Math.max(1, div(e.max * LEVANTA, 100)); fxHorda(s, "rehace", e, -1);
    log.push({ t: "jefe", m: `Korvath se desarma en el piso. La luz verde late, y los huesos vuelven a juntarse: se levanta con ${e.hp} HP.` }); return true;
  }
  /* 0.46: todos los jefes del juego, en el orden de la galeria. pisos = donde sale; ret = dibujo; bes = pagina del Bestiario */
  const JEFES = {
    ...Object.fromEntries(Object.keys(REYES).map((k) => [k, { ret: REYES[k].spr, bes: k, donde: "Salones del rey", pisos: "Pisos 3, 8, 13..." }])),
    ...Object.fromEntries(Object.keys(CUEVAS).map((k) => [k, { ret: CUEVAS[k].spr, bes: k, donde: "Cueva de la Ciudadela", pisos: "Pisos 4, 9, 14..." }])),
    ASHKAR: { ret: "D", bes: "ASHKAR", donde: "Nido de Ashkar", pisos: "Piso 5" },
    ...Object.fromEntries(["ABISAL", "NEVARA", "KORVATH"].map((k) => [k, { ret: DRAGONES[k].fig, bes: DRAGONES[k].bes, donde: "El Abismo", pisos: "Pisos 10, 15, 20..." }])),
    PUERTA: { ret: "Q", bes: "PUERTA", donde: "La última puerta", pisos: "Desde el piso 15" },
  };
  /* 0.47: MEDALLAS. Bronce = vencerlo; plata = vencerlo cumpliendo su prueba; oro = la prueba en Dificil o Pesadilla.
   * ok(s, c, h, i, r): se mira al ganar, para el heroe i. r = rondas de la pelea. c.falla[i] = ese heroe ya rompio la prueba */
  const PRISA_ABISAL = 6, PRISA_KORVATH = 2;
  const limpio = (s, c, h, i) => !(c.falla || {})[i];
  const PRUEBAS = {
    GORRASH: { nom: "El último en caer", txt: "Que ningún orco le sobreviva: termina con ellos antes que con él", ok: (s, c, h, i, r) => !c.reyR || c.reyR === r },
    COLOSO: { nom: "Puños vacíos", txt: "Que sus puños no te golpeen", ok: limpio },
    TEJEDORA: { nom: "Aguanta el veneno", txt: "No gastes pociones ni antídotos en la pelea", ok: limpio },
    GUARDIAN: { nom: "Mano a mano", txt: "No uses tu definitiva", ok: limpio },
    CUARZO: { nom: "Sin mirarse", txt: "Que sus espejos no te devuelvan ningún golpe", ok: limpio },
    CAVADOR: { nom: "Pies ligeros", txt: "Que no te alcance cuando salga de la tierra", ok: limpio },
    ASHKAR: { nom: "Cara a cara", txt: "Espera su aliento, esquívalo al menos una vez y que nunca te toque", ok: (s, c, h, i) => !!c.esquivo && limpio(s, c, h, i) },
    ABISAL: { nom: "Sin sobremesa", txt: `Véncelo en ${PRISA_ABISAL} rondas o menos`, ok: (s, c, h, i, r) => r <= PRISA_ABISAL },
    NEVARA: { nom: "Sangre caliente", txt: "No quedes helado ni una vez", ok: limpio },
    KORVATH: { nom: "Descansa ya", txt: `Véncelo en ${PRISA_KORVATH} rondas o menos después de que se levante`, ok: (s, c, h, i, r) => !c.levantoR || r - c.levantoR <= PRISA_KORVATH },
    PUERTA: { nom: "Con los ojos abiertos", txt: "Termina con más de la mitad de tu vida", ok: (s, c, h) => h.vida * 2 > h.vidaMax },
  };
  const jefeDe = (s, e) => (e.eco ? "" : e.tipo === "J" ? (REYES[e.rey] ? e.rey : "GORRASH") : e.tipo === "W" ? (CUEVAS[e.gua] ? e.gua : "GUARDIAN") : e.tipo === "D" ? (DRAGONES[e.dra] ? e.dra : s.piso > 5 ? "ABISAL" : "ASHKAR") : e.tipo === "Q" ? "PUERTA" : "");
  /* rondas de esta pelea. restoRonda ya sumo la suya cuando algo muere por veneno o fuego */
  const rondas = (c) => Math.max(1, c.turno + (c.cierre ? 0 : 1));
  /* el heroe i rompe la prueba de su jefe. Avisa una sola vez */
  function fallar(s, i, log) {
    if (s.reto) return; /* el jefe de la semana no da medallas */
    const c = s.combate; if (!c || (c.falla || {})[i]) return; (c.falla = c.falla || {})[i] = 1;
    if (heroeDe(s, i).control === "ia") return; /* de los companeros de la IA no se avisa */
    log.push({ t: "info", m: enGrupo(s) ? `${nombreDe(s, i)} pierde la medalla en esta pelea.` : "Pierdes la medalla en esta pelea.", h: null });
  }
  /* lo que el heroe del turno no debe hacer contra ese jefe: beber [Tejedora] o usar su definitiva [Guardian] */
  function gastar(s, k, log) { if (s.combate && s.combate.enemigos.some((e) => jefeDe(s, e) === k)) fallar(s, activoDe(s), log); }
  function anunciarPrueba(s, log) { if (s.reto) return; const k = s.combate && s.combate.enemigos.map((e) => jefeDe(s, e)).find(Boolean); if (k && Array.isArray(log)) log.push({ t: "info", m: `Medalla de ${s.dificultad >= 2 ? "oro" : "plata"}: ${PRUEBAS[k].txt[0].toLowerCase() + PRUEBAS[k].txt.slice(1)}.`, h: null }); }
  /* COL.medallas[jefe] = { m: medalla mas alta, r: rondas de la victoria mas rapida, h: { clase: victorias } } */
  function medalla(k) { const x = (COL.medallas || {})[k]; return Math.max((x && x.m) || 0, vencido(k) ? 1 : 0); }
  /* 0.48: las medallas en una cifra por jefe, para la tabla de amigos */
  const codigoMedallas = () => Object.keys(JEFES).map(medalla).join("");
  const totalMedallas = () => Object.keys(JEFES).reduce((n, k) => n + medalla(k), 0);
  function marcasDe(k) { const x = (COL.medallas || {})[k] || {}, h = Object.entries(x.h || {}).sort((a, b) => b[1] - a[1])[0]; return { rondas: x.r || 0, clase: h ? h[0] : "", veces: h ? h[1] : 0 }; }
  const jefesCon = (clase) => Object.entries(COL.medallas || {}).map(([k, x]) => [k, (x.h || {})[clase] || 0]).filter(([, n]) => n);
  function ponerMedalla(k, nivel, r, clase) {
    if (!Object.keys(JEFES).includes(k) || !(nivel >= 1 && nivel <= 3)) return;
    const T = COL.medallas || (COL.medallas = {}), x = T[k] || (T[k] = { m: 0, r: 0, h: {} }), antes = Math.max(x.m, vencido(k) > 1 ? 1 : 0);
    if (r > 0 && (!x.r || r < x.r)) x.r = r; if (CLASES.includes(clase)) x.h[clase] = (x.h[clase] || 0) + 1; x.m = Math.max(x.m, nivel);
    if (nivel > antes) COL.recientes.push({ tipo: "logro", med: [k, nivel], txt: `Medalla de ${["bronce", "plata", "oro"][nivel - 1]}: ${D.lore["BES_" + JEFES[k].bes].nombre}.` });
    const todas = (n) => Object.keys(JEFES).every((q) => medalla(q) >= n); if (todas(2)) hazana("PLATAS"); if (todas(3)) hazana("OROS");
  }
  /* el marco dorado: se gana con los 11 oros. No cambia nada del juego */
  const tieneMarco = () => !!(COL.hazanas || {}).OROS, llevaMarco = () => tieneMarco() && COL.ajustes.marco !== false;

  /* cuantas veces lo venciste. Antes de la 0.46 solo se sabia si lo habias vencido: esa cuenta empieza en lo que se puede probar */
  function vencido(k) {
    const h = COL.hazanas || {}, n = (COL.trofeos || {})[k] || 0; if (n) return n; if (h["T_" + k]) return 1;
    if (k === "ASHKAR") return Math.max(COL.logros.dragon ? 1 : 0, clasesVencedoras().length); if (k === "PUERTA") return Math.max(h.PUERTA ? 1 : 0, (COL.carceleros || []).length); return 0;
  }

  function descubrirEnemigo(s, e) {
    if (s.reto) return; /* lo que ves en el jefe de la semana no entra al Bestiario */
    let k = T["bes_" + e.tipo + pd(s)];
    if (e.tipo === "D") k = dragonDe(s).bes;
    if (e.tipo === "J") k = REYES[e.rey] ? e.rey : "GORRASH";
    if (e.tipo === "X") k = "MIMIC";
    if (e.tipo === "W") k = CUEVAS[e.gua] ? e.gua : "GUARDIAN";
    if (e.tipo === "Q") k = "PUERTA";
    if (k) descubrir("BES_" + k);
    if (e.afijo) descubrir("BES_ELITES");
  }

  /* Partidas guardadas con la version 0.1: se completan sin perder nada */
  function migrar(s) {
    if (!s.version || s.version < 2) {
      ["arma", "casco", "pechera", "botas"].forEach((p) => { if (!s[p].runa) s[p].runa = sinRuna(); });
      s.anillo = s.anillo || null;
      s.collar = s.collar || null;
      s.inv = s.inv || [null, null, null, null, null, null];
      if (s.cofre && !s.cofre.cola) {
        const v = s.cofre;
        s.cofre = { total: 1, auto: [], cola: [{ clase: "equipo", pieza: v.pieza, item: { ...v.item, runa: sinRuna() },
          rz: { nombre: v.rareza, tier: 0 }, desguace: v.oroDesguace }] };
      }
      if (s.combate) {
        s.combate.hordaSil = s.combate.hordaSil || 0;
        s.combate.enemigos.forEach((e) => { e.desarme = e.desarme || 0; e.sang = e.sang || 0; e.afijo = e.afijo || null; });
      }
      s.version = 2;
    }
    if (s.version < 3) {
      Object.assign(s, { talentos: { 3: 0, 5: 0, 7: 0 }, corona: false, fragmento: false, escama: false,
        bonusAtk: 0, bonusDef: 0, bonusVida: 0, contrato: null, oferta: null, runaActiva: null, evento: null });
      if (s.cofre && !s.cofre.volver) s.cofre.volver = "tienda";
      if (s.combate && s.combate.extra === undefined) s.combate.extra = null;
      s.version = 3;
    }
    if (s.version < 4) {
      s.abismo = s.abismo || false;
      s.paginaNueva = 0;
      if (s.registroPiso) Object.assign(s.registroPiso, { oro: s.registroPiso.oro || 0, enemigos: s.registroPiso.enemigos || 0 });
      s.version = 4;
    }
    if (s.version < 6) {
      // Piedras de la mochila a la bolsa; companero de la 0.5 con el equipo que tenia en este piso
      s.piedras = s.piedras || 0;
      s.inv = s.inv.map((x) => { if (x && x.cod === "C_RUNA") { s.piedras += 1; return null; } return x; });
    }
    if (s.version < 8) {
      // v8.0: sistema nuevo de habilidades. Se devuelven todos los puntos y se eligen de nuevo los talentos.
      Object.assign(s, { habR: 1, a2R: 0, a3R: 0, pasR: 1, defR: 1, bonusAttr: 0, talentos: { 3: 0, 5: 0, 7: 0 } });
      s.puntosPendientes = Math.max(0, s.nivel - 1);
      if (s.combate) Object.assign(s.combate, { a2Cd: 0, a3Cd: 0, desafio: 0, humo: 0, consagrar: 0, rugido: 0 });
    }
    if (!s.almas) s.almas = [];
    if (s.combate) {
      const c = s.combate;
      if (!c.espectros) c.espectros = [];
      if (c.almaGrito === undefined) { c.almaGrito = 0; c.almaGuardia = 0; }
      if (c.breb === undefined) c.breb = null;
      if (c.pocCampo === undefined) c.pocCampo = 0;
    }
    if (s.version < 7 && s.combate) {
      const c = s.combate;
      c.venAcum = c.veneno > 0 ? 1 : 0;
      c.quemado = 0; c.queAcum = 0; c.hielo = 0; c.hieloF = 0; c.hieloRoto = 0;
      c.venPjAcum = c.venenoPj > 0 ? 1 : 0;
      c.enemigos.forEach((e) => { e.sang = e.sang > 0 ? 1 : 0; e.sangF = 0; });
    }
    if (s.version < 11) {
      // 0.12: el companero de la 0.11 pasa a ser un heroe completo del grupo [la IA reparte sus puntos]
      if (!s.grupo) { s.grupo = [null]; s.activo = 0; s.control = "local"; s.nom = s.nom || ""; }
      const k = s.compa;
      delete s.compa;
      if (s.combate) {
        const c = s.combate;
        delete c.brebC; delete c.esperaCompa; delete c.rescateUsado;
        c.turnoDe = 0;
      }
      if (k && k.clase) {
        const i = sumarHeroe(s, k.clase, k.nom, "ia", s.nivel);
        const h = s.grupo[i];
        if (k.arma && k.arma.dano > h.arma.dano) h.arma = { ...h.arma, dano: k.arma.dano };
        if (k.caido) { h.caido = true; h.vida = 0; }
        if (s.combate) h._c = combateHeroeBase(h);
      }
    }
    if (s.version < 12) {
      // 0.13: campos de la Cazadora, la Runista y el Cantor
      const poner = (h) => { if (!h) return; h.tablilla = h.tablilla || []; h.cancion = h.cancion || "MARCHA"; };
      poner(s);
      (s.grupo || []).forEach((h) => { poner(h); if (h && h._c) h._c = { ...combateHeroeBase(h), ...h._c }; });
      if (s.combate) {
        const b = combateHeroeBase(s);
        Object.keys(b).forEach((k) => { if (s.combate[k] === undefined) s.combate[k] = b[k]; });
        s.combate.abrojos = 0; s.combate.senuelo = 0;
      }
    }
    s.version = VERSION_ESTADO;
    recalcular(s);
    descubrirEquipo(s);
    return s;
  }

  /* ------------------------------------------------------------ ESTADISTICAS */
  function sumarObjetos(s) {
    const t = { fue: 0, agi: 0, int: 0, atk: 0, def: 0, vida: 0, crit: 0, robo: 0, regen: 0, reduc: 0, sobre: 0, reloj: 0, foco: 0, claro: 0, amp: 0, eco: 0 };
    s.inv.forEach((slot) => {
      if (!slot) return;
      const o = objeto(slot.cod);
      if (!o) return;
      ["fue", "agi", "int", "atk", "def", "vida", "crit"].forEach((k) => { t[k] += o[k]; });
      if (o.cod === "P_VAMP") t.robo += 12;
      if (o.cod === "P_REGEN") t.regen += 5;
      if (o.cod === "P_SOBRE") t.sobre = 1;
      if (o.cod === "R_BALUARTE") t.reduc += 10;
      if (o.cod === "P_RELOJ" || o.cod === "A_CLEPSIDRA") t.reloj = 1;
      if (o.cod === "P_FOCO") t.foco = 1;
      if (o.cod === "P_CLARO" || o.cod === "A_CAMPANARIO") t.claro = 1;
      if (o.cod === "P_RELICARIO") t.amp = cfg("relicario"); // no se suma con otro igual
      if (o.cod === "P_ECO") t.eco = cfg("eco");
    });
    return t;
  }

  function atributos(s, itm) {
    const a = T["attr_" + s.clase].split(" ");
    const n = s.nivel - 1;
    itm = itm || { fue: 0, agi: 0, int: 0 };
    const extraNivel = n * (cfg("attr_por_nivel") || 0);
    return {
      fue: +a[0] + div(n * +a[1], 10) + s.bonusAttr + extraNivel + itm.fue,
      agi: +a[2] + div(n * +a[3], 10) + s.bonusAttr + extraNivel + itm.agi,
      int: +a[4] + div(n * +a[5], 10) + s.bonusAttr + extraNivel + itm.int,
      principal: a[6],
    };
  }

  const runas = (s) => [s.arma.runa, s.arma.runa2].filter((r) => r && r.cod !== "NADA");
  const tieneRuna = (s, cod) => runas(s).some((r) => r.cod === cod);
  const valorDe = (s, cod) => runas(s).filter((r) => r.cod === cod).reduce((a, r) => a + r.val, 0);
  const armadura = (s, pieza, cod) => s[pieza].runa && s[pieza].runa.cod === cod ? s[pieza].runa.val : 0;
  const acc = (s, cod) => (s.anillo && s.anillo.cod === cod ? s.anillo.val : 0) + (s.collar && s.collar.cod === cod ? s.collar.val : 0);

  /* Talentos de nivel 3, 5 y 7: "COD valor Nombre: texto" en tal_<Clase>_<nivel>_<1|2> */
  function talento(clase, n, k) {
    const v = T[`tal_${clase}_${n}_${k}`];
    if (!v) return null;
    const p = v.split(" ");
    return { cod: p[0], val: +p[1], texto: p.slice(2).join(" ") };
  }
  function sumarTalentos(s) {
    const t = { VIDA: 0, ATK: 0, DEF: 0, CRIT: 0, ENMAX: 0, GANA: 0, HABCOSTO: 0, ESQ: 0, HABDMG: 0, ENFR: 0, ROBO: 0,
      DESARME: 0, REFLEJO: 0, ATURDE2: 0, MANODURA: 0, A2COSTO: 0, A2CD: 0, A2PCT: 0, A3DUR: 0, A3PCT: 0, A3IRA: 0,
      A1ACUM: 0, A1ATURDE: 0, A1SANG: 0, AFINIDAD: 0, DONPCT: 0, DONX: 0, PASPCT: 0,
      FRASCO2: 0, BREBCOSTO: 0, CADENA: 0, MEZCLA2: 0, VOLATIL: 0, BOLSILLO2: 0,
      ESPDUR: 0, SACO4: 0, ESPDMG: 0, DRENAJE: 0, LEGION: 0, MAREA: 0,
      TRAMPDMG: 0, CERTCOSTO: 0, MUELLE: 0, MARCACRIT: 0, CAMPO: 0, PRESA: 0,
      GRABCOSTO: 0, TABLA4: 0, CONJURO: 0, CIRCDUR: 0, ECORUNA: 0, PALABRA: 0,
      COMPAS: 0, ENTCOSTO: 0, PULMON: 0, ACORDE: 0, DUETO: 0, FINAL: 0 };
    [3, 5, 7].forEach((n) => {
      const k = s.talentos && s.talentos[n];
      const tl = k ? talento(s.clase, n, k) : null;
      if (tl && t[tl.cod] !== undefined) t[tl.cod] += tl.val;
    });
    return t;
  }
  function talentoPendiente(s, mundo = s) {
    return [3, 5, 7].find((n) => mundo.nivel >= n && !s.talentos[n]) || 0;
  }
  function elegirTalento(s, n, k) {
    if (talentoPendiente(s) !== n || (k !== 1 && k !== 2)) return false;
    s.talentos[n] = k;
    const antes = s.vidaMax;
    recalcular(s);
    if (s.vidaMax > antes) s.vida += s.vidaMax - antes;
    return true;
  }

  const SILENCIO_MENOS = 10;
  function recalcular(s) {
    const b = T["base6_" + s.clase].split(" ").map(Number);
    const itm = sumarObjetos(s);
    s.itm = itm;
    const tal = sumarTalentos(s);
    s.tal = { habdmg: tal.HABDMG, enfr: tal.ENFR, robo: tal.ROBO + itm.robo, desarme: tal.DESARME, reflejo: tal.REFLEJO,
      aturde2: tal.ATURDE2, manodura: tal.MANODURA, a2costo: tal.A2COSTO, a2cd: tal.A2CD, a2pct: tal.A2PCT, a3dur: tal.A3DUR,
      a3pct: tal.A3PCT, a3ira: tal.A3IRA, a1acum: tal.A1ACUM, a1aturde: tal.A1ATURDE, a1sang: tal.A1SANG,
      afinidad: tal.AFINIDAD, donpct: tal.DONPCT, donx: tal.DONX, paspct: tal.PASPCT,
      frasco2: tal.FRASCO2, cadena: tal.CADENA, mezcla2: tal.MEZCLA2, volatil: tal.VOLATIL, bolsillo2: tal.BOLSILLO2,
      espdur: tal.ESPDUR, saco4: tal.SACO4, espdmg: tal.ESPDMG, drenaje: tal.DRENAJE, legion: tal.LEGION, marea: tal.MAREA,
      trampdmg: tal.TRAMPDMG, muelle: tal.MUELLE, marcacrit: tal.MARCACRIT, campo: tal.CAMPO, presa: tal.PRESA,
      tabla4: tal.TABLA4, conjuro: tal.CONJURO, circdur: tal.CIRCDUR, ecoruna: tal.ECORUNA, palabra: tal.PALABRA,
      compas: tal.COMPAS, pulmon: tal.PULMON, acorde: tal.ACORDE, dueto: tal.DUETO, final: tal.FINAL };
    if (tal.CAMPO || tal.PALABRA || tal.FINAL) s.tal.enfr += 1;
    if (tal.VOLATIL) s.tal.enfr += 1;
    if (tal.MAREA) s.tal.enfr += 1;
    const a = atributos(s, itm);
    s.attr = a;
    const principal = { FUE: a.fue, AGI: a.agi, INT: a.int }[a.principal];
    s.vidaMax = b[0] + a.fue * cfg("vida_por_fue") + itm.vida + acc(s, "CVIDA") + tal.VIDA + (s.bonusVida || 0);
    if (jura(s, "CRISTAL")) s.vidaMax = Math.max(1, div(s.vidaMax * 70, 100));
    s.ataque = b[1] + s.arma.dano + principal + itm.atk + acc(s, "RFUERZA") + tal.ATK + (s.bonusAtk || 0);
    s.defensa = b[2] + s.casco.def + s.pechera.def + s.botas.def + div(a.agi, cfg("def_por_agi")) + itm.def + tal.DEF + (s.bonusDef || 0);
    s.critico = b[4] + div(a.agi, cfg("crit_por_agi")) + itm.crit + acc(s, "RCAZADOR") + valorDe(s, "LETAL") + tal.CRIT;
    s.energiaMax = s.clase === "Berserker" ? 100 : b[3] + a.int * cfg("en_por_int") + tal.ENMAX;
    s.costoHab = cfg("hab_" + s.clase) - tal.HABCOSTO - tal.GRABCOSTO - tal.ENTCOSTO;
    if (s.fragmento && s.clase === "Mago") s.costoHab -= 15;
    if (itm.foco) s.costoHab = div(s.costoHab * (100 - cfg("foco_pct")), 100);
    s.costoHab = Math.max(0, s.costoHab);
    s.costoDef = cfg("def_" + s.clase);
    s.costoA2 = Math.max(0, cfg("a2_" + s.clase) - (s.clase === "Berserker" ? 0 : tal.A2COSTO) - tal.BREBCOSTO - tal.CERTCOSTO);
    s.costoA3 = cfg("a3_" + s.clase) - (s.clase === "Mago" && s.a3R >= 3 ? SILENCIO_MENOS : 0); /* 0.54: el rango 3 daba los mismos 2 turnos que el 2 */
    s.ganaAtk = cfg("engana_" + s.clase) + tal.GANA;
    s.probEsquiva = D.clases[s.clase].prob_esquiva + armadura(s, "botas", "EVASION") + tal.ESQ;
    if (s.vida > s.vidaMax) s.vida = s.vidaMax;
    if (s.energia > s.energiaMax) s.energia = s.energiaMax;
  }

  const multDif = (s) => DIFICULTAD[s.dificultad];
  const precio = (s, base) => div(base * multDif(s).precio * (jura(s, "BOLSA") ? 2 : 1), 100);
  /* Valor de la pasiva segun su rango: base + rango x paso [0 si no la aprendiste] */
  const pasiva = (s, nombre) => (s.pasR > 0 ? cfg(nombre + "_base") + s.pasR * cfg(nombre + "_rango") : 0);

  function precios(s) {
    return {
      pocion: precio(s, cfg("precio_pocion")),
      elixir: precio(s, cfg("precio_elixir")),
      antidoto: precio(s, cfg("precio_antidoto")),
      forja: precio(s, cfg("forja_base") + s.forjas * cfg("forja_incremento")),
      descanso: precio(s, cfg("descanso_base") + s.piso * cfg("descanso_por_piso")),
      desarmar: precio(s, cfg("desarme_oro")),
      fragmento: precio(s, cfg("precio_fragmento")),
    };
  }

  /* ------------------------------------------------------------ PISOS Y HORDAS */
  /* Tipo de piso: en el Abismo se repite en ciclo de 5 [6 = Goblins ... 10 = Dragon] */
  const pd = (s) => (s.piso > 5 ? ((s.piso - 1) % 5) + 1 : s.piso);
  const esFinal = (s) => pd(s) === 5 && !s.abismo;

  /* Presion del Abismo: desde el piso 6, cada piso suma cfg_presion_abismo % a la vida y el ataque
     enemigos, y se acumula [piso 15 = x1.8, piso 25 = x3.2 con 6%]. Mismo calculo entero que el .bat. */
  function presionAbismo(piso) {
    let p = 100;
    for (let i = 6; i <= piso; i++) p = div(p * (100 + cfg("presion_abismo")), 100);
    return p;
  }

  /* Como :datos_piso del .bat: en el Abismo la vida y el ataque dependen del piso, no del tipo */
  function datosPiso(s) {
    const base = D.pisos[String(pd(s))];
    if (s.piso <= 5) return base;
    const p = { ...base };
    const pr = presionAbismo(s.piso);
    const presion = (v) => div(v * pr, 100);
    if (pd(s) === 5) {
      return Object.assign(p, { tipo_en: "Dragon del Abismo", piso_nombre: "Abismo - Nido de un carcelero caído",
        hp_base: presion(320 + (s.piso - 5) * 60), atk_base: presion(32 + (s.piso - 5) * 4), xp_drop: 300 + s.piso * 40 });
    }
    const fHp = div((30 + s.piso * 22) * 100, base.hp_base);
    const fAtk = div((6 + s.piso * 4) * 100, base.atk_base);
    const esc = (v, f) => presion(div(v * f, 100));
    return Object.assign(p, {
      hp_base: esc(base.hp_base, fHp), atk_base: esc(base.atk_base, fAtk),
      esp_hp: esc(base.esp_hp, fHp), esp_atk: esc(base.esp_atk, fAtk),
      esp2_hp: esc(base.esp2_hp, fHp), esp2_atk: esc(base.esp2_atk, fAtk),
      cura_esp: esc(base.cura_esp || 0, fHp), xp_drop: 40 + s.piso * 25,
      tipo_en: base.tipo_en + " Abisal", esp_nom: base.esp_nom + " Abisal", esp2_nom: base.esp2_nom + " Abisal",
      piso_nombre: "Abismo - " + base.piso_nombre,
    });
  }

  const CONTRATOS = {
    1: "Cazador de Elites: derrota al menos 1 elite en este piso",
    2: "Sin Pociones: no bebas ninguna pocion en este piso",
    3: "Golpe Rapido: gana cada horda en {t} turnos o menos",
    4: "Intocable: termina el piso con mas del 50% de tu vida",
  };
  const textoContrato = (c) => CONTRATOS[c].replace("{t}", cfg("contrato_turnos"));

  /* ------------------------------------------------------------ RASGOS DEL PISO [0.42, solo web]
   * Cada piso sin jefe final amanece con un rasgo al azar, igual para todo el grupo y para la horda. Siempre trae algo bueno y algo malo.
   * s.rasgo = clave; s.rasgos = los ultimos que salieron, para no repetir. Vida y ataque de la horda van en vida y atk [% extra]. */
  const RASGOS = {
    AGUA: { nombre: "Inundado", txt: "El agua llega a la rodilla y nadie se mueve bien.", bien: "La horda pega 7% menos", mal: "La horda tiene 10% más de vida y el fuego quema la mitad", vida: 10, atk: -7 },
    ESPORAS: { nombre: "Esporas", txt: "Los hongos se abrieron de noche. Respirar aquí cuesta.", bien: "La horda pierde 4% de su vida cada turno", mal: "Tú también pierdes 3%, aunque nunca te mata" },
    DERRUMBE: { nombre: "Techo flojo", txt: "Los puntales crujen. Cada tanto, algo cede.", bien: "Cada 3 turnos caen piedras: 13% de vida a la horda", mal: "También te caen a ti: 8%, aunque nunca te matan" },
    VETA: { nombre: "Veta de oro", txt: "La pared brilla, y todo lo que vive aquí lo sabe.", bien: "Las hordas dan 40% más de oro", mal: "La horda tiene 5% más de vida", vida: 5 },
    PENUMBRA: { nombre: "Sin antorchas", txt: "Alguien apagó las luces. No fue el viento.", bien: "Tienes 15% más de golpe crítico", mal: "La horda pega 7% más", atk: 7 },
    TAMBORES: { nombre: "Tambores", txt: "Suenan abajo, cada vez más rápido.", bien: "La horda tiene 12% menos de vida", mal: "La horda pega 14% más", vida: -12, atk: 14 },
    ECO: { nombre: "Eco de la forja", txt: "Bajo la roca todavía late un yunque de Valdren.", bien: "Recuperas 8 de energía cada turno", mal: "La horda tiene 14% más de vida", vida: 14 },
    HAMBRE: { nombre: "Tierra hambrienta", txt: "El suelo bebe lo que cae, y algo devuelve.", bien: "Al ganar cada pelea recuperas 15% de tu vida", mal: "La horda pega 8% más", atk: 8 },
    HUELLAS: { nombre: "Huellas grandes", txt: "Pasó algo enorme por aquí, hace poco.", bien: "Ganas 15% más de experiencia", mal: "Salen el doble de élites" },
    TALLER: { nombre: "Taller olvidado", txt: "Mesas, moldes y polvo. Nadie se llevó nada.", bien: "El cofre del piso trae 1 objeto más", mal: "La horda tiene 12% más de vida", vida: 12 },
  };
  let RASGO_FIJO; /* solo para pruebas: una clave, o "" para jugar sin rasgos */
  const fijarRasgo = (k) => { RASGO_FIJO = k; };
  const rasgo = (s, k) => s.rasgo === k;
  function sortearRasgo(s) {
    delete s.rasgo; if (pd(s) === 5) return;
    if (RASGO_FIJO !== undefined) { if (RASGO_FIJO) s.rasgo = RASGO_FIJO; return; }
    const ya = s.rasgos || [], l = Object.keys(RASGOS).filter((k) => !ya.includes(k) && !(k === "HUELLAS" && s.piso === 1)); /* en el piso 1 no hay elites */
    s.rasgo = l[azar(l.length)]; s.rasgos = ya.concat(s.rasgo).slice(-6);
  }
  /* al cerrar la ronda, antes de que ataque la horda: lo que hace el lugar. A un heroe nunca lo mata, y a un jefe le duele la mitad */
  function lugarDelPiso(s, log) {
    const c = s.combate, piedras = rasgo(s, "DERRUMBE"); if (!(rasgo(s, "ESPORAS") || (piedras && c.turno % 3 === 0)) || !vivos(s).length) return;
    const [a, b] = piedras ? [13, 8] : [4, 3], jefe = c.enemigos.some(esJefe); let d = 0;
    fxTipo = piedras ? "piedra" : "veneno"; if (piedras && s.fx) s.fx.push({ i: -1, t: "derrumbe" });
    vivos(s).forEach((e) => { d = Math.max(1, div(e.max * a, esJefe(e) ? 200 : 100)); danar(s, e, d, log, "estado"); }); fxTipo = null;
    let q = 0; cadaHeroe(s, () => { const n = Math.min(s.vida - 1, Math.max(1, div(s.vidaMax * b, 100))); if (s.vida <= 0 || n <= 0) return; s.vida -= n; haz(s).recibido += n; anotaVida(s, -n); q = Math.max(q, n); }, true);
    log.push({ t: "info", m: piedras ? `El techo cede: la horda pierde ${jefe ? "6 a 13" : 13}% de su vida, y a ti te caen ${q} de daño.` : `Las esporas: la horda pierde 4% de su vida, y tú ${q}.` });
  }

  /* ------------------------------------------------------------ CAMINOS [0.36, solo web]
   * Cada piso tiene un mapa: entre una horda y la siguiente hay un tramo con 3 caminos y el grupo toma uno.
   * s.mapa = { tramos: [[tipo x3], ...], ido: [carril o -1, ...] }. Desde un carril se llega al mismo o a los de al lado.
   * Reemplaza al evento al azar del pasillo; las partidas a medio piso de antes de la 0.36 [sin s.mapa] lo conservan hasta bajar. */
  const CAMINOS_MAPA = {
    elite: { nombre: "Élite", txt: "La próxima horda trae un élite seguro. Si ganas, deja un objeto" },
    hoguera: { nombre: "Hoguera", txt: "Descansa o afila tu arma, una de las dos" },
    nell: { nombre: "Nell", txt: "Vende pociones, elixires y antídotos con descuento" },
    cofre: { nombre: "Cofre", txt: "Un objeto. Puede ser un Mímico" },
    altar: { nombre: "Altar", txt: "Das vida a cambio de una mejora permanente" },
    fuente: { nombre: "Fuente", txt: "Suele curar. A veces está podrida" },
    runa: { nombre: "Runa", txt: "Una ayuda al azar para la próxima horda, u oro" },
  };
  const PROB_CAMINO_ELITE = 70, HOGUERA_VIDA = 25, HOGUERA_ATK = 1, MAPA_HORDA = 107;
  function trazarMapa(s) {
    delete s.mapa; s.rastro = 0;
    const n = s.hordasTotal - 1;
    if (n < 1 || pd(s) === 5) return;
    fijo(s, "mapa", () => {
      const tramos = [];
      for (let g = 0; g < n; g++) {
        const bolsa = ["hoguera", "nell", "cofre", "altar", "fuente", "runa"].filter((k) => k !== "hoguera" || !jura(s, "VELA")), t = [];
        if (s.piso >= 2 && !(pd(s) === 3 && g === n - 1) && pct(PROB_CAMINO_ELITE)) t.push("elite"); /* el dueño del trono pelea solo: antes de el no hay elite */
        while (t.length < 3) t.push(bolsa.splice(azar(bolsa.length), 1)[0]);
        for (let i = 2; i > 0; i--) { const j = azar(i + 1); [t[i], t[j]] = [t[j], t[i]]; }
        tramos.push(t);
      }
      s.mapa = { tramos, ido: tramos.map(() => -1) };
    });
  }
  /* tramo que toca elegir ahora, o -1 */
  function tramoPendiente(s) {
    const k = s.horda - 1;
    return s.mapa && s.escena === "entre_hordas" && k >= 0 && k < s.mapa.tramos.length && s.mapa.ido[k] < 0 ? k : -1;
  }
  /* carriles a los que se puede llegar en el tramo k, desde el camino que se tomo en el anterior */
  function carriles(s, k) {
    const antes = k > 0 ? s.mapa.ido[k - 1] : -1;
    return [0, 1, 2].filter((c) => antes < 0 || Math.abs(c - antes) <= 1);
  }
  /* Todo el grupo va por el mismo camino. Devuelve un log si empieza la pelea [elite], null si hay algo que ver, false si no se puede */
  function elegirCamino(s, carril) {
    const k = tramoPendiente(s);
    if (k < 0 || !carriles(s, k).includes(carril)) return false;
    s.mapa.ido[k] = carril; delete s.mapa.votos;
    const tipo = s.mapa.tramos[k][carril];
    if (tipo === "elite") { s.rastro = 1; return nuevaHorda(s); }
    fijo(s, `camino${s.horda}`, () => { let runa = null; cadaHeroe(s, () => { s.evento = crearEvento(s, tipo, runa); if (tipo === "runa") runa = s.evento.rr; }); });
    s.escena = "evento";
    return null;
  }

  /* ---- 0.37: con dos personas o mas, el camino se vota. s.mapa.votos = { heroe: carril }; la IA y los desconectados no votan */
  const votantes = (s) => { const l = []; for (let i = 0; i < nGrupo(s); i++) { const h = heroeDe(s, i); if (h.control !== "ia" && !h.ausente) l.push(i); } return l; };
  const seVota = (s) => tramoPendiente(s) >= 0 && votantes(s).length > 1;
  const faltanVotos = (s) => { const v = (s.mapa && s.mapa.votos) || {}; return votantes(s).filter((i) => v[i] === undefined); };
  /* El heroe activo vota [o cambia su voto]. Al completarse, el grupo va. Devuelve lo mismo que elegirCamino, o null si faltan votos */
  function votarCamino(s, carril) {
    const k = tramoPendiente(s), i = activoDe(s);
    if (k < 0 || !carriles(s, k).includes(carril) || !votantes(s).includes(i)) return false;
    (s.mapa.votos = s.mapa.votos || {})[i] = carril;
    return contarVotos(s);
  }
  /* cerrar = quien manda no espera a los que faltan */
  function contarVotos(s, cerrar = false) {
    const k = tramoPendiente(s), v = (k >= 0 && s.mapa.votos) || null;
    if (!v) return null;
    const van = votantes(s).filter((i) => v[i] !== undefined);
    if (!van.length || (!cerrar && faltanVotos(s).length)) return null;
    const n = [0, 0, 0]; van.forEach((i) => { n[v[i]]++; });
    const tope = Math.max(...n), empate = [0, 1, 2].filter((c) => n[c] === tope), gana = empate[empate.length > 1 ? azar(empate.length) : 0];
    const nom = CAMINOS_MAPA[s.mapa.tramos[k][gana]].nombre;
    s.mapa.dicho = empate.length > 1 ? `Empate. Tobías lanza una moneda y sale: ${nom}.` : `El grupo eligió: ${nom}, con ${tope} de ${van.length} votos.`;
    const l = elegirCamino(s, gana);
    if (Array.isArray(l)) l.unshift({ t: "info", m: s.mapa.dicho });
    return l;
  }

  function entrarPiso(s) { if (s.piso === 10) hazana("HONDO"); if (s.piso === 20) hazana("MASHONDO"); fijo(s, "piso", () => abrirPiso(s)); fijo(s, "rasgo", () => sortearRasgo(s)); fijo(s, "rey", () => sortearRey(s)); fijo(s, "cueva", () => sortearCueva(s)); fijo(s, "dragon", () => sortearDragon(s)); trazarMapa(s); }
  function abrirPiso(s) {
    s.horda = 0;
    s.hordasTotal = pd(s) === 5 ? 1 : s.piso >= 3 ? cfg("hordas_pisos_altos") : cfg("hordas_pisos_bajos");
    s.contrato = null;
    s.registroPiso = { elites: 0, pociones: 0, lento: false, oro: 0, enemigos: 0 };
    s.oferta = { contrato: 0, guardian: pd(s) === 4 && !s.escama };
    if (pd(s) < 5) {
      let c = azar(4) + 1;
      if (s.piso === 1 && c === 1) c = 2; // en el piso 1 no hay elites
      s.oferta.contrato = c;
      s.oferta.oro = cfg("contrato_oro_base") + s.piso * cfg("contrato_oro_piso");
    }
    s.escena = "intro_piso";
  }

  /* Despues del texto del piso: tablon del Gremio, cueva del Guardian y la primera horda */
  function salirIntro(s) {
    if (s.oferta && s.oferta.contrato) { s.escena = "contrato"; return []; }
    if (s.oferta && s.oferta.guardian) { s.escena = "guardian"; return []; }
    return nuevaHorda(s);
  }
  function decidirContrato(s, acepta) {
    if (acepta) s.contrato = { tipo: s.oferta.contrato, oro: s.oferta.oro, txt: textoContrato(s.oferta.contrato) };
    s.oferta.contrato = 0;
    return salirIntro(s);
  }
  function decidirGuardian(s, acepta) {
    s.oferta.guardian = false;
    return acepta ? nuevaHorda(s, "guardian") : nuevaHorda(s);
  }
  function evaluarContrato(s) {
    const k = s.contrato;
    if (!k) return null;
    const r = s.registroPiso;
    let ok = true;
    if (k.tipo === 1 && r.elites < 1) ok = false;
    if (k.tipo === 2 && r.pociones > 0) ok = false;
    if (k.tipo === 3 && r.lento) ok = false;
    if (k.tipo === 4 && div(s.vida * 100, s.vidaMax) <= 50) ok = false;
    if (ok) s.oro += k.oro;
    return { ok, txt: k.txt, oro: k.oro };
  }

  function crearEnemigo(s, p, tipo, permitirElite = true) {
    const m = multDif(s).enemigo;
    let e;
    if (tipo === "B") e = { tipo: "B", nombre: p.tipo_en, hp: p.hp_base, atk: p.atk_base, spr: p.spr_base };
    else if (tipo === "E") e = { tipo: p.esp_tipo, nombre: p.esp_nom, hp: p.esp_hp, atk: p.esp_atk, spr: p.esp_spr };
    else e = { tipo: p.esp2_tipo, nombre: p.esp2_nom, hp: p.esp2_hp, atk: p.esp2_atk, spr: p.esp2_spr };
    e.max = div(e.hp * m, 100);
    e.atk = div(e.atk * m, 100);
    Object.assign(e, { estados: { apunta: 0, guardia: 0 }, dividido: false, revivido: false, turnos: 0, botin: 0, desarme: 0, sang: 0, sangF: 0, afijo: null });
    // Elites: desde el piso 2, nunca el dragon
    const eliteAbismo = s.piso > 5 ? div(s.piso - 1, 5) * cfg("elite_abismo") : 0;
    if (permitirElite && (s.piso >= 2 || jura(s, "ELITES")) && pd(s) < 5 && pct((cfg("prob_elite") + multDif(s).elite + eliteAbismo) * (jura(s, "ELITES") ? 3 : 1) * (rasgo(s, "HUELLAS") ? 2 : 1))) {
      hacerElite(e);
    }
    e.hp = e.max;
    return e;
  }
  function hacerElite(e) {
    e.afijo = elegir(Object.keys(AFIJOS));
    e.nombre += " " + AFIJOS[e.afijo].nombre;
    e.max = div(e.max * cfg("elite_vida"), 100); e.hp = e.max;
    if (e.afijo === "FURIA") e.atk = div(e.atk * 3, 2);
  }

  /* La horda crece con el grupo [ESCALA_GRUPO] */
  function escalarEnemigo(s, e, conVida = true) {
    const n = nGrupo(s) - 1;
    if (!n) return;
    const x = s.dificultad === 2 ? ESCALA_GRUPO.dificil[n] : 100;
    if (conVida) { e.max = div(e.max * ESCALA_GRUPO.vida[n] * x, 10000); e.hp = e.max; }
    e.atk = div(e.atk * ESCALA_GRUPO.atk[n] * x, 10000);
  }
  function nuevaHorda(s, extra = null) { const l = fijo(s, `horda${s.horda + (extra ? 0 : 1)}${extra || ""}`, () => { const l = armarHorda(s, extra); anunciarPrueba(s, l); return l; }); s.combate.recibidoAntes = haz(s, 0).recibido; if (enGrupo(s)) s.combate.recibidoG = Array.from({ length: nGrupo(s) }, (_, i) => haz(s, i).recibido); return l; }
  function armarHorda(s, extra = null) {
    if (!extra) s.horda += 1;
    const p = datosPiso(s);
    let enemigos = [], pagan = 0; /* 0.49: los que se pagan; el refuerzo de Dificil no da oro ni XP de mas */
    const log = nuevoLog();
    const orig = activoDe(s);
    activar(s, 0);
    if (s.grupo) s.grupo.forEach((h) => { if (h) delete h._c; });
    const m = multDif(s).enemigo;
    const solo = (tipo, nombre, spr, pv, pa) => {
      const hp = div(div(p.hp_base * m, 100) * pv, 100);
      return { tipo, nombre, hp, max: hp, atk: div(div(p.atk_base * m, 100) * pa, 100), spr,
        estados: { apunta: 0, guardia: 0 }, turnos: 0, desarme: 0, sang: 0, sangF: 0, afijo: null };
    };
    if (extra === "mimic") {
      enemigos.push(solo("X", "Mimic", "M", cfg("mimic_vida"), cfg("mimic_atk")));
      log.push({ t: "jefe", m: "El cofre abre una boca llena de dientes: es un Mimic." });
    } else if (extra === "guardian") {
      const G = cuevaDe(s); enemigos.push(solo("W", G.nombre, G.spr, div(cfg("guardian_vida") * G.vida, 100), div(cfg("guardian_atk") * G.atk, 100))); enemigos[0].gua = CUEVAS[s.cueva] ? s.cueva : "GUARDIAN";
      if (G !== CUEVAS.GUARDIAN) { const x = 100 + G.gr * (nGrupo(s) - 1), e = enemigos[0]; e.max = e.hp = div(e.max * x, 100); e.atk = div(e.atk * x, 100); }
      log.push({ t: "jefe", m: G.sale });
    } else if (extra === "puerta") {
      enemigos.push(nuevaPuerta(s)); log.push({ t: "jefe", m: "No tiene forma. Solo ojos, y paciencia. Lleva siglos esperando este dia." });
    } else if (pd(s) === 5) {
      const m = multDif(s).enemigo;
      const Z = dragonDe(s), hp = div(p.hp_base * m * Z.vida, 10000);
      enemigos.push({ tipo: "D", dra: s.piso > 5 ? (DRAGONES[s.dragon] ? s.dragon : "ABISAL") : "ASHKAR", nombre: Z.nombre, hp, max: hp, atk: div(p.atk_base * m * Z.atk, 10000), spr: "D",
        estados: {}, turnos: 0, desarme: 0, sang: 0, sangF: 0, afijo: null });
      log.push({ t: "jefe", m: Z.sale });
    } else {
      const sale = jura(s, "LLENA") ? 3 : azar(3) + 1, dura = HORDA_DURA[s.dificultad], cant = Math.max(sale, dura ? dura.minimo : 1);
      pagan = sale;
      for (let i = 0; i < cant; i++) {
        let tipo = "B";
        if (i > 0 && pct(cfg("prob_especial") + multDif(s).especial)) tipo = pct(cfg("prob_especial2")) ? "E2" : "E";
        enemigos.push(crearEnemigo(s, p, tipo));
      }
      if (s.rastro && !enemigos.some((e) => e.afijo)) hacerElite(enemigos[0]); /* 0.36: el camino del elite */
      // La ultima horda del piso 3 es el dueño del trono, solo
      if (pd(s) === 3 && s.horda === s.hordasTotal) {
        const R = reyDe(s); enemigos = [solo("J", s.piso > 5 ? R.abismo : R.nombre, R.spr, div(cfg("jefe_vida") * R.vida, 100), div(cfg("jefe_atk") * R.atk, 100))]; enemigos[0].rey = REYES[s.rey] ? s.rey : "GORRASH";
        if (R !== REYES.GORRASH) { const x = REY_SOLO.dif[s.dificultad] * REY_SOLO.grupo[nGrupo(s) - 1], e = enemigos[0]; e.max = e.hp = div(e.max * x, 10000); e.atk = div(e.atk * x, 10000); }
        log.push({ t: "jefe", m: R.sale });
      }
    }
    enemigos.forEach((e) => descubrirEnemigo(s, e));
    // 0.12: la horda crece con el grupo
    enemigos.forEach((e) => escalarEnemigo(s, e));
    if (s.mapa && !extra) enemigos.forEach((e) => { e.max = div(e.max * MAPA_HORDA, 100); e.hp = e.max; e.atk = div(e.atk * MAPA_HORDA, 100); }); /* elegir camino es una ventaja: la horda la compensa */
    const lugar = !extra && RASGOS[s.rasgo];
    if (lugar) enemigos.forEach((e) => { e.max = div(e.max * (100 + (lugar.vida || 0)), 100); e.hp = e.max; e.atk = Math.round(e.atk * (100 + (lugar.atk || 0)) / 100); }); /* redondeo: en el piso 1 pegan 7 y cortar borraria el cambio */
    const elites = enemigos.filter((e) => e.afijo).length;
    if (elites) log.push({ t: "info", m: `Cuidado: ${elites === 1 ? "hay una elite" : `hay ${elites} elites`} en la horda.` });
    s.combate = {
      enemigos, cant: enemigos.length, elites, turno: 0, turnoDe: 0,
      veneno: 0, venAcum: 0, quemado: 0, queAcum: 0, aturdido: 0, inmuneAturdir: 0,
      hielo: 0, hieloF: 0, hieloRoto: 0, aturdirCd: 0,
      gritoCont: 0, gritoTurnos: 0, turnoJefe: 0, cargando: 0, furiaDragon: 0,
      hordaSil: 0, sangVal: 0, abrojos: 0, senuelo: 0,
      extra, runa: s.runaActiva, runaTurnos: 0, invisible: 0, rastro: extra ? 0 : s.rastro || 0,
      log,
      ...combateHeroeBase(s),
    };
    const c = s.combate;
    if (pagan && enemigos[0].tipo !== "J") { c.pagan = pagan; if (HORDA_DURA[s.dificultad]) { c.dura = 1; enemigos.forEach((e) => { e.atk = div(e.atk * HORDA_DURA[s.dificultad].atk, 100); }); } }
    if (!extra) s.rastro = 0;
    if (enemigos[0].tipo === "D" && s.piso > 5) c.turnoJefe = 1;
    if (extra === "puerta") { c.puerta = { fase: 1, trazos: 0, pide: "", espera: 0, hecho: 0, tj: 0 }; pedirTrazo(c.puerta); }
    if (c.runa === "DOBLE") c.runaTurnos = cfg("runa_doble_turnos");
    if (c.runa === "REGEN") c.runaTurnos = cfg("runa_regen_turnos");
    if (c.runa === "INVIS") c.invisible = 1;
    if (c.runa) log.push({ t: "bien", m: `La runa del pasillo despierta: ${{ DOBLE: "haces dano x2", REGEN: "te regeneras", INVIS: "la horda no te encuentra" }[c.runa]}.` });
    if (c.dura && s.horda === 1) log.push({ t: "malo", m: `Aquí las hordas pelean en serio: ${HORDA_DURA[s.dificultad].filo}% de cada golpe atraviesa tu defensa.` });
    sortearTactica(s, log);
    s.runaActiva = null;
    cadaHeroe(s, () => { if (s.clase === "Berserker") s.energia = Math.max(s.energia, cfg("ira_inicial")); });
    c.turnoDe = vivosGrupo(s)[0] || 0;
    activar(s, orig);
    s.escena = "combate";
    return log;
  }

  const vivos = (s) => s.combate.enemigos.filter((e) => e.hp > 0);
  const esJefe = (e) => e.tipo === "J" || e.tipo === "D" || e.tipo === "W" || e.tipo === "Q";

  /* ------------------------------------------------------------ DANO */
  function modHab(s, d) {
    d = div(d * (100 + (s.habR - 1) * cfg("hab_por_rango")), 100);
    if (s.tal.habdmg) d = div(d * (100 + s.tal.habdmg), 100);
    return d;
  }
  function modDef(s, d) { return div(d * (100 + (s.defR - 1) * cfg("def_por_rango")), 100); }
  const modA = (s, r, d) => div(d * (100 + (r - 1) * cfg("hab_por_rango")), 100);
  function furia(s, d) {
    const c = s.combate;
    if (c.furia > 0) d = div(d * 3, 2);
    if (c.runa === "DOBLE" && c.runaTurnos > 0) d *= 2;
    if (brebYo(s, "FURIA")) d = div(d * (100 + brebYo(s, "FURIA")), 100);
    if (gritoEquipo(s)) d = div(d * (100 + cfg("alma_grito")), 100);
    const marcha = cancionEquipo(s, "MARCHA");
    if (marcha) d = div(d * (100 + marcha), 100);
    if (s.clase === "Cantor" && c.ritmo > 0) d = div(d * (100 + c.ritmo * cfg("ritmo_dano")), 100);
    if (s.clase === "Runista") d = div(d * (100 + contarRuna(s, "F") * cfg("runa_fuego")), 100);
    if (s.clase === "Berserker" && s.vida > 0 && s.pasR > 0) {
      const pv = div(s.vida * 100, s.vidaMax);
      const tope = pasiva(s, "furia") + s.tal.paspct;
      if (pv < 100) d = div(d * (100 + div((100 - pv) * tope, 100)), 100);
    }
    return d;
  }
  function critico(s, d, log, e = null) {
    const c = s.combate;
    let prob = s.critico + brebYo(s, "HALCON") + cancionEquipo(s, "COPLA") + (rasgo(s, "PENUMBRA") ? 15 : 0);
    if (s.clase === "Runista") prob += contarRuna(s, "T") * cfg("runa_trueno");
    if (s.tal.marcacrit && e && e.marca > 0) prob += s.tal.marcacrit;
    c.fueCrit = 0;
    if (s.clase === "Picaro" && c.golpeFurtivo && s.pasR > 0) { prob = 100; log.push({ t: "info", m: "Golpe Furtivo: atacas desde las sombras." }); }
    if (c.critSeguro) { prob = 100; c.critSeguro = 0; }
    c.golpeFurtivo = 0;
    if (pct(prob)) {
      c.fueCrit = 1;
      s.fxCrit = 1;
      const x = tieneRuna(s, "LEG_Picaro") ? 3 : 2;
      log.push({ t: "crit", m: x === 3 ? "Critico de Sombra Eterna: dano x3." : "Golpe critico." });
      if (s.clase === "Picaro" && s.pasR > 0) return div(d * x * (100 + s.pasR * cfg("furtivo_rango")), 100);
      return d * x;
    }
    return d;
  }

  /* origen: "jugador" (golpe directo), "area", "estado" (veneno, sangrado, espinas), "espectro" o "trampa"
     [los dos ultimos no usan las runas del arma ni sufren las espinas] */
  /* 0.25: hazanas de cada heroe para el resumen final. Solo se anota, ninguna regla las lee */
  let accionDe = "";
  /* 0.27: cada cambio de vida de un heroe y cuantos eventos de s.fx habia en ese momento, para que la pantalla lo muestre a tiempo */
  const anotaVida = (s, d) => { if (s.combate && d) (s.fxV = s.fxV || []).push({ n: (s.fx || []).length, h: activoDe(s), d }); };
  function haz(s, i = activoDe(s)) {
    if (!s.hazanas) s.hazanas = { h: [], jefes: [], parcial: s.estadisticas.enemigos > 0 };
    return s.hazanas.h[i] || (s.hazanas.h[i] = { dano: 0, mejor: 0, con: "", a: "", bajas: 0, recibido: 0, curado: 0, turnos: 0, usos: {} });
  }
  /* al acabar: compara con tus mejores marcas de otras partidas y las guarda en la coleccion */
  function marcarHazanas(s, i) {
    const h = haz(s, i), m = COL.marcas || (COL.marcas = { dano: 0, mejor: 0 }), r = { dano: m.dano > 0 && h.dano > m.dano, mejor: m.mejor > 0 && h.mejor > m.mejor };
    m.dano = Math.max(m.dano, h.dano); m.mejor = Math.max(m.mejor, h.mejor); return r;
  }
  let contra = false; /* 0.45: el contraataque de Esquivar no rebota en los espejos */
  function danar(s, e, d, log, origen = "jugador") {
    const trampa = origen === "trampa";
    if (trampa) origen = "espectro";
    if (origen !== "estado") {
      if (e.marca > 0) d = div(d * (100 + e.marcaP), 100);
      const ct = circuloEquipo(s, "T");
      if (ct) d = div(d * (100 + ct), 100);
      if (s.clase === "Cazadora" && s.pasR > 0 && (e.atrapado > 0 || e.sang > 0)) d = div(d * (100 + pasiva(s, "presa")), 100);
    }
    if (e.estados && e.estados.guardia && origen !== "estado") d = div(d, 2);
    if (s.combate && s.combate.tac && origen !== "estado") d = danoPorTactica(s, e, d, origen, log);
    if (e.gua === "CAVADOR" && s.combate && s.combate.hondo && origen !== "estado") d = Math.max(1, div(d * (100 - HONDO), 100));
    if (s.combate && origen !== "estado") { if (e.rey === "COLOSO" && s.combate.mazo) d = div(d * (100 + HORNO), 100); if (s.combate.seda > 0) d = Math.max(1, div(d * (100 - SEDA), 100)); if (s.combate.helado > 0) d = Math.max(1, div(d * (100 - HELADO), 100)); }
    if (e.dra === "NEVARA" && fxTipo === "fuego") d = div(d * (100 + FUEGO_NEVARA), 100);
    if (origen !== "estado" && origen !== "espectro" && valorDe(s, "EJECUT") && div(e.hp * 100, e.max) < 30) d = div(d * (100 + valorDe(s, "EJECUT")), 100);
    if (origen !== "estado" && origen !== "espectro" && s.combate && s.combate.hieloRoto === 1) d = div(d * (100 + cfg("hielo_bono")), 100);
    if (s.clase === "Guerrero" && origen !== "estado" && origen !== "espectro" && s.combate && (s.combate.aturdido > 0 || e.desarme > 0))
      d = div(d * (100 + cfg("mano_dura") + s.tal.manodura), 100);
    if (e.afijo) {
      const rompe = origen === "espectro" ? 0 : valorDe(s, "ROMPE");
      if (rompe) d = div(d * (100 + rompe), 100);
      else if (e.afijo === "BLIND") d = div(d * (100 - cfg("blindado_reduccion")), 100);
    }
    e.hp = Math.max(e.tipo === "Q" ? sueloPuerta(s, e) : 0, e.hp - d);
    if (e.tipo === "Q") pasarFase(s, log);
    if (e.gua === "CUARZO" && s.combate && s.combate.reina && origen !== "estado" && origen !== "espectro" && d > 0 && !contra) {
      const reb = Math.max(1, Math.min(div(d * ESPEJO, 100), div(s.vidaMax * ESPEJO_TOPE, 100)));
      s.vida -= reb; haz(s).recibido += reb; anotaVida(s, -reb); log.push({ t: "malo", m: `Los espejos te devuelven ${reb} de daño.` }); fallar(s, activoDe(s), log);
    }
    contra = false;
    if (e.afijo === "ESPIN" && origen === "espectro") {
      // el espectro no siente las espinas
    } else if (e.afijo === "ESPIN" && origen !== "estado" && d > 0) {
      const reb = Math.max(1, div(d * cfg("espinoso_rebote"), 100));
      s.vida -= reb; haz(s).recibido += reb; anotaVida(s, -reb);
      log.push({ t: "malo", m: `Las espinas de ${e.nombre} te devuelven ${reb} de dano.` });
    }
    if (s.fx && d > 0) {
      const t = fxTipo || (trampa ? "trampa" : origen === "espectro" ? "espectro" : origen === "estado" ? "estado" : s.fxCrit ? "crit" : "golpe");
      s.fx.push({ i: s.combate ? s.combate.enemigos.indexOf(e) : -1, d, t, h: activoDe(s) });
    }
    if (d > 0) { const z = haz(s); z.dano += d; if (d > z.mejor && origen !== "estado") { z.mejor = d; z.con = trampa ? "trampa" : origen === "espectro" ? "espectro" : accionDe; z.a = e.nombre; } }
    if (e.hp === 0 && !seLevanta(s, e, log)) alMorir(s, e, log);
    return d;
  }
  function danarTodos(s, d, log, origen = "area") {
    let total = 0;
    vivos(s).forEach((e) => { total += danar(s, e, d, log, origen); });
    return total;
  }

  function alMorir(s, e, log) {
    s.estadisticas.enemigos += 1; if (jefeDe(s, e) === "GORRASH") s.combate.reyR = rondas(s.combate);
    haz(s).bajas += 1; if (["J", "W", "D", "Q"].includes(e.tipo)) s.hazanas.jefes.push(e.nombre); if (e.tipo === "Q") s.combate.enemigos.forEach((x) => { if (x !== e) x.hp = 0; });
    log.push({ t: "muerte", m: `${e.nombre} cae.` }); caeDeTactica(s, e, log);
    // El Saco de Almas guarda cualquier muerte, la haga quien la haga
    if (!enGrupo(s)) { if (s.clase === "Nigromante") { capturarAlma(s, e, log); cosecha(s, log); } }
    else cadaHeroe(s, () => { if (s.clase === "Nigromante") { capturarAlma(s, e, log); cosecha(s, log); } }, true);
    const c = s.combate;
    // Presa Eterna: la Senal de Caza pasa al enemigo con mas vida
    if (e.marca > 0 && e.marcaPasa) {
      const otro = vivos(s).sort((a, b) => b.hp - a.hp)[0];
      if (otro && !(otro.marca > 0)) {
        otro.marca = e.marca; otro.marcaP = e.marcaP; otro.marcaPasa = true;
        log.push({ t: "combo", m: `Presa Eterna: la Senal pasa a ${otro.nombre}.` });
      }
      e.marca = 0;
    }
    if (e.tipo === "L" && !e.dividido) {
      e.dividido = true;
      if (vivos(s).length < 3) {
        const mitad = Math.max(1, div(e.max, 2));
        c.enemigos.push({ tipo: "L", nombre: "Slime pequeno", hp: mitad, max: mitad, atk: Math.max(1, div(e.atk, 2)), spr: "LS",
          estados: { apunta: 0, guardia: 0 }, dividido: true, turnos: 0, desarme: 0, sang: 0, sangF: 0, afijo: null });
        log.push({ t: "enemigo", m: "El Slime se parte en dos." });
      }
    }
    if (e.tipo === "R" && e.botin > 0) {
      if (e.botinH) {
        Object.entries(e.botinH).forEach(([i, n]) => conHeroe(s, +i, () => {
          s.oro += n;
          log.push({ t: "oro", m: `Recuperas ${n} de oro que te robo el Ladron.` });
        }));
      } else {
        s.oro += e.botin;
        log.push({ t: "oro", m: `Recuperas ${e.botin} de oro que te robo el Ladron.` });
      }
      e.botin = 0; e.botinH = null;
    }
  }

  /* Relicario de la Orden: tus habilidades curan +cfg_relicario % [no pociones ni robo de vida] */
  const amplificar = (s, n) => (s.itm && s.itm.amp ? div(n * (100 + s.itm.amp), 100) : n);

  function curar(s, n, log, origen) {
    const antes = s.vida;
    s.vida = Math.min(s.vidaMax, s.vida + n);
    if (s.vida > antes) { haz(s).curado += s.vida - antes; anotaVida(s, s.vida - antes); }
    if (s.vida > antes) log.push({ t: "bien", m: `${origen}: recuperas ${s.vida - antes} HP.` });
  }
  function ganarEnergia(s, n) { s.energia = Math.min(s.energiaMax, s.energia + n); }

  /* Estados acumulables: si en la horda hay un jefe, los topes quedan a la mitad */
  const hayJefe = (s) => vivos(s).some(esJefe);
  const topeHorda = (s, nombre) => (hayJefe(s) ? div(cfg("tope_" + nombre) + 1, 2) : cfg("tope_" + nombre));
  const topeSangrado = (e) => (esJefe(e) ? div(cfg("tope_sangrado") + 1, 2) : cfg("tope_sangrado"));
  function envenenarHorda(s, n, log, texto) {
    const c = s.combate;
    c.venAcum = Math.min(topeHorda(s, "veneno"), c.venAcum + n);
    c.veneno = cfg("dur_veneno");
    if (texto) log.push({ t: "bien", m: texto.replace("{n}", c.venAcum).replace("{d}", c.venAcum * cfg("dano_veneno")) });
  }
  function quemarHorda(s, n, turnos, log, texto) {
    const c = s.combate;
    c.queAcum = Math.min(topeHorda(s, "quemado"), c.queAcum + n);
    c.quemado = Math.max(c.quemado, turnos + (s.clase === "Mago" ? s.tal.afinidad : 0));
    if (texto) log.push({ t: "bien", m: texto.replace("{n}", c.queAcum).replace("{d}", c.queAcum * cfg("dano_quemado")) });
  }
  function sangrar(s, e, valor, n) {
    const c = s.combate;
    if (e.hp <= 0) return;
    e.sang = Math.min(topeSangrado(e), (e.sang || 0) + n);
    e.sangF = 1;
    c.sangVal = Math.max(c.sangVal, valor);
  }
  /* Hecho hielo: la horda pierde un turno y tu proximo golpe hace mas dano */
  function hechaHielo(s, log) {
    const c = s.combate;
    c.hielo = 0; c.hieloF = 0; c.hieloRoto = 2;
    log.push({ t: "bien", m: `La horda queda hecha hielo: tu proximo golpe hace +${cfg("hielo_bono")}%.` });
  }
  function escarchar(s, n, log) {
    const c = s.combate;
    if (pd(s) === 5) { log.push({ t: "info", m: s.combate.puerta ? "La oscuridad se traga la escarcha." : dragonDe(s).frio }); return; }
    c.hielo = Math.min(topeHorda(s, "hielo"), c.hielo + n);
    c.hieloF = 1 + (s.clase === "Mago" ? s.tal.afinidad : 0);
    if (c.hielo >= cfg("tope_hielo")) { hechaHielo(s, log); aturdirHorda(s, 1, true, log); }
    else log.push({ t: "bien", m: `Escarcha x${c.hielo}: la horda pega ${c.hielo * cfg("hielo_red")}% menos.` });
  }

  function aturdirHorda(s, turnos, forzar, log) {
    const c = s.combate;
    if (pd(s) === 5 && c.furiaDragon) { log.push({ t: "info", m: "El dragon enfurecido no se deja aturdir." }); return; }
    if (c.inmuneAturdir > 0 && !forzar) { log.push({ t: "info", m: "La horda todavia esta inmune al aturdimiento." }); return; }
    c.aturdido = Math.max(c.aturdido, turnos);
    log.push({ t: "bien", m: `La horda queda aturdida ${turnos} turno${turnos > 1 ? "s" : ""}.` });
  }

  /* Efectos de las runas del arma despues de un golpe directo [ataque, contraataque, habilidad de un objetivo] */
  function efectosArma(s, e, d, log, opciones = {}) {
    const c = s.combate;
    // Piedra del Eco: si el arma ya aturde [Escarcha o Atronador], solo sube esa runa
    if (s.itm.eco && !tieneRuna(s, "ESCAR") && !tieneRuna(s, "TRUENO") && pct(s.itm.eco)) {
      log.push({ t: "bien", m: "Piedra del Eco: el golpe resuena por toda la galeria." });
      aturdirHorda(s, 1, false, log);
    }
    runas(s).forEach((r) => {
      const v = r.val;
      switch (r.cod) {
        case "SANG": if (e.hp > 0) { sangrar(s, e, v, 1); log.push({ t: "bien", m: `${e.nombre} sangra x${e.sang}: ${c.sangVal * e.sang} por turno.` }); } break;
        case "VIDA": case "VAMP": curar(s, Math.max(1, div(d * Math.min(v, cfg("robo_max") - (c.sed > 0 ? cfg("sed") : 0)), 100)), log, "Robo de vida"); break;
        case "IGNEO": if (pct(v)) quemarHorda(s, 1, cfg("dur_quemado"), log, "Igneo: la horda arde x{n}, {d} por turno."); break;
        case "ESCAR": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) escarchar(s, 1, log); break;
        case "TRUENO": if (pct(Math.min(v + s.itm.eco, cfg("tope_aturdir")))) { log.push({ t: "bien", m: "Atronador: el golpe retumba como un derrumbe." }); aturdirHorda(s, 1, false, log); } break;
        case "ARCANO": ganarEnergia(s, v); log.push({ t: "bien", m: `Arcano: recuperas ${v} de energia.` }); break;
        case "CONSAG": curar(s, v, log, "Consagrado"); break;
        case "LEG_Guerrero": {
          const otros = vivos(s).filter((x) => x !== e);
          if (otros.length) { otros.forEach((x) => danar(s, x, div(d, 2), log, "area")); log.push({ t: "bien", m: `Corazon del Titan: el golpe alcanza al resto por ${div(d, 2)}.` }); }
          break;
        }
        case "DESARMA": {
          let p = v;
          if (s.clase === "Guerrero" && c.fueCrit) p = 100;
          if (s.clase === "Berserker" && s.vida < div(s.vidaMax, 2)) p *= 2;
          if (esJefe(e)) p = div(p, 2);
          if (e.hp > 0 && pct(p)) { e.desarme = Math.max(e.desarme, 1); log.push({ t: "bien", m: `Desarmador: ${e.nombre} suelta su arma.` }); }
          break;
        }
        case "MUDEZ": {
          let p = v;
          if (s.clase === "Mago" && c.queAcum > 0) p *= 2;
          if (s.clase === "Paladin" && opciones.martillo) p *= 2;
          if (pct(p)) { c.hordaSil = Math.max(c.hordaSil, 1); log.push({ t: "bien", m: "Mudez: la horda no podra usar habilidades su proximo turno." }); }
          break;
        }
        case "PRISA": {
          const p = s.clase === "Picaro" && c.fueCrit ? 100 : v;
          if (c.defCd > 0 && pct(p)) { c.defCd -= 1; log.push({ t: "bien", m: "Presteza: tu definitiva se recarga un turno antes." }); }
          break;
        }
        default: break;
      }
    });
  }

  /* Despues de un ataque basico o un contraataque */
  function golpeDirecto(s, e, log) {
    const c = s.combate;
    if (c.fueCrit && pd(s) === 2 && e.tipo === "B" && e.hp > 0) {
      e.desarme = Math.max(e.desarme, 1);
      log.push({ t: "bien", m: `Huesos Rotos: el critico desarma a ${e.nombre}, que pierde su proximo ataque.` });
    }
    if (e.hp <= 0) {
      const oro = cfg("ultimo_golpe_base") + s.piso * cfg("ultimo_golpe_piso");
      s.oro += oro;
      log.push({ t: "oro", m: `Ultimo golpe: +${oro} de oro.` });
    }
  }
  function sangrarHorda(s, valor, log, texto) {
    const c = s.combate;
    vivos(s).forEach((e) => sangrar(s, e, valor, 1));
    log.push({ t: "combo", m: texto.replace("{v}", c.sangVal) });
  }


  /* ------------------------------------------------------------ v8.3: CAZADORA */
  const opcionValida = (s, lista, id) => { const x = lista.find((y) => y.id === id); return !!x && s.habR >= x.rango; };
  const trampasMax = (s) => cfg("trampa_max") + (s.habR >= 4 ? 1 : 0);
  function danoTrampa(s, p, mult = 100) {
    const d = modHab(s, furia(s, div(s.ataque * p, 100)));
    return div(div(d * (100 + s.tal.trampdmg + (s.fragmento ? cfg("trampa_frag") : 0)), 100) * mult, 100);
  }
  function textoTrampa(s, id) {
    return {
      CEPO: `golpe de ${cfg("cepo")}% de tu ataque y sangrado x2 al que lo pisa, que queda atrapado y no ataca`,
      MINA: `${cfg("mina")}% de tu ataque a toda la horda`,
      ABROJOS: `toda la horda sangra x1 y pega ${cfg("abrojos")}% menos ${cfg("abrojos_turnos")} turnos`,
      RED: `atrapa a los 2 enemigos con mas ataque ${cfg("red_turnos") + s.tal.muelle} turnos [jefes 1]`,
      ESCARCHA: "escarcha x2 a toda la horda",
      SENUELO: `un turno, la horda golpea al senuelo, que le devuelve ${cfg("senuelo")}% del dano`,
    }[id];
  }
  const trampasDisponibles = (s) => TRAMPAS.map((x) => ({ ...x, ok: s.habR >= x.rango, txt: textoTrampa(s, x.id) }));
  function ponerTrampa(s, id, log) {
    const c = s.combate;
    c.trampas.push(id);
    log.push({ t: "yo", m: `Poner Trampa: dejas ${id === "MINA" || id === "RED" || id === "ESCARCHA" ? "una" : id === "ABROJOS" ? "unos" : "un"} ${nombreTrampa(id)} en el suelo.` });
    if (c.trampas.length > trampasMax(s)) log.push({ t: "info", m: `No caben mas: recoges ${nombreTrampa(c.trampas.shift())}.` });
  }
  /* El enemigo atrapado no ataca, pero recibe dano. Un jefe se suelta en 1 turno y despues tarda en volver a caer.
     propio = se atrapa en tu turno: tiene que durar hasta el ataque de la horda */
  function atrapar(s, e, t, propio, log) {
    if (e.hp <= 0) return;
    if (esJefe(e)) {
      if (e.libre > 0) { log.push({ t: "info", m: `${e.nombre} ya conoce el truco y no se deja atrapar.` }); return; }
      t = 1;
      e.libre = cfg("atrapar_jefe") + 1;
    }
    e.atrapado = Math.max(e.atrapado || 0, t + (propio ? 1 : 0));
    log.push({ t: "bien", m: `${e.nombre} queda atrapado${t > 1 ? ` ${t} turnos` : ""}: no puede atacar.` });
  }
  function saltarTrampa(s, id, log, mult = 100, propio = false) {
    const v = vivos(s);
    if (!v.length) return;
    const c = s.combate;
    const presa = v.find((e) => e.marca > 0) || v[0];
    if (id === "CEPO") {
      const r = danar(s, presa, danoTrampa(s, cfg("cepo"), mult), log, "trampa");
      log.push({ t: "yo", m: `Cepo: ${presa.nombre} lo pisa y recibe ${r}.`, obj: c.enemigos.indexOf(presa) });
      sangrar(s, presa, cfg("trampa_sangrado"), 2);
      atrapar(s, presa, 1 + s.tal.muelle, propio, log);
    } else if (id === "MINA") {
      const d = danoTrampa(s, cfg("mina"), mult);
      danarTodos(s, d, log, "trampa");
      log.push({ t: "yo", m: `Mina: explota y hace ${d} a toda la horda.` });
      if (s.fragmento) vivos(s).forEach((e) => sangrar(s, e, cfg("trampa_sangrado"), 1));
    } else if (id === "ABROJOS") {
      v.forEach((e) => sangrar(s, e, cfg("trampa_sangrado"), 1));
      c.abrojos = Math.max(c.abrojos || 0, cfg("abrojos_turnos"));
      log.push({ t: "yo", m: `Abrojos: la horda sangra y pega ${cfg("abrojos")}% menos.` });
    } else if (id === "RED") {
      log.push({ t: "yo", m: "Red: cae sobre los que mas pegan." });
      v.slice().sort((a, b) => b.atk - a.atk).slice(0, 2).forEach((e) => atrapar(s, e, cfg("red_turnos") + s.tal.muelle, propio, log));
    } else if (id === "ESCARCHA") {
      log.push({ t: "yo", m: "Trampa de Escarcha: el suelo se congela bajo la horda." });
      escarchar(s, 2, log);
    } else if (id === "SENUELO") {
      c.senuelo = 1;
      log.push({ t: "yo", m: "Senuelo: la horda se lanza contra un muneco de trapo." });
    }
    if (tieneRuna(s, "LEG_Cazadora") && pct(cfg("colmillo"))) {
      c.trampas.push("CEPO");
      if (c.trampas.length > trampasMax(s)) c.trampas.shift();
      log.push({ t: "combo", m: "Colmillo de la Presa: donde estaba la trampa aparece un Cepo." });
    }
  }
  function campoMinado(s, log) {
    const c = s.combate;
    const ts = c.trampas.length ? c.trampas.splice(0) : ["MINA", "MINA"];
    const m = modDef(s, cfg("campo") + s.tal.campo);
    log.push({ t: "yo", m: `Campo Minado: ${ts.length === 1 ? "tu trampa salta" : `${ts.length} trampas saltan`} a la vez.` });
    ts.forEach((id) => saltarTrampa(s, id, log, m, true));
    if (s.corona) { c.trampas.push("CEPO"); if (c.trampas.length > trampasMax(s)) c.trampas.shift(); log.push({ t: "combo", m: "Corona Runica: queda un Cepo nuevo en el suelo." }); }
  }

  /* ------------------------------------------------------------ v8.3: RUNISTA */
  const contarRuna = (s, k) => (s.tablilla || []).filter((x) => x === k).length;
  const tablillaMax = (s) => cfg("tablilla") + s.tal.tabla4;
  const conEco = (s, d) => div(d * (100 + pasiva(s, "eco")), 100);
  const claveConjuro = (s) => s.tablilla.slice(0, 2).sort().join("");
  function guardarRuna(s, k, log) {
    s.tablilla.push(k);
    if (s.tablilla.length > tablillaMax(s)) s.tablilla.shift();
    if (log) log.push({ t: "bien", m: `Grabas ${RUNAS_R[k]} en la tablilla: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` });
  }
  function grabarRunaR(s, e, k, log) {
    const c = s.combate;
    const d = conEco(s, modHab(s, furia(s, div(s.ataque * cfg("grabar"), 100))));
    const r = danar(s, e, d, log);
    log.unshift({ t: "yo", m: `Runa de ${RUNAS_R[k]}: golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
    const otros = vivos(s).filter((x) => x !== e);
    if (s.fragmento && otros.length) { otros.forEach((x) => danar(s, x, div(d, 2), log, "area")); log.push({ t: "combo", m: `Fragmento: la runa alcanza al resto por ${div(d, 2)}.` }); }
    if (k === "F" && vivos(s).length) quemarHorda(s, 1, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    else if (k === "H" && vivos(s).length) escarchar(s, 1, log);
    else if (k === "T") {
      const x = vivos(s).find((y) => y !== e);
      if (x) { const m = danar(s, x, div(d * cfg("grabar_salto"), 100), log, "area"); log.push({ t: "bien", m: `El rayo salta a ${x.nombre} por ${m}.` }); }
    }
    guardarRuna(s, k, log);
    if (tieneRuna(s, "LEG_Runista") && pct(cfg("escritura"))) { log.push({ t: "combo", m: "Escritura Primera: la piedra repite tu runa." }); guardarRuna(s, k, log); }
    golpeDirecto(s, e, log);
    efectosArma(s, e, r, log);
  }
  function conjuro(s, e, log) {
    const c = s.combate;
    const q = claveConjuro(s);
    const d = div(conEco(s, modA(s, s.a2R, furia(s, div(s.ataque * cfg("conj_" + q), 100)))) * (100 + s.tal.conjuro), 100);
    if (s.tal.ecoruna && pct(s.tal.ecoruna)) log.push({ t: "combo", m: "Runa Viva: las runas siguen brillando en la tablilla." });
    else s.tablilla.splice(0, 2);
    const di = (m, ob) => log.unshift({ t: "yo", m: `${CONJUROS[q].nombre}: ${m}`, ...(ob ? { obj: c.enemigos.indexOf(ob) } : {}) });
    if (q === "FF") { danarTodos(s, d, log); di(`${d} de dano a toda la horda.`); if (vivos(s).length) quemarHorda(s, 3, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno."); }
    else if (q === "HH") { danarTodos(s, d, log); di(`${d} de dano a toda la horda.`); if (vivos(s).length) escarchar(s, 2, log); }
    else if (q === "TT") { const r = danar(s, e, d, log); di(`el cielo de piedra se abre sobre ${e.nombre} por ${r}.`, e); golpeDirecto(s, e, log); }
    else if (q === "FH") {
      danarTodos(s, d, log); di(`${d} de dano a toda la horda.`);
      cadaHeroe(s, () => curar(s, amplificar(s, div(s.vidaMax * cfg("vapor_cura"), 100)), log, "Vapor"), true);
    } else if (q === "FT") {
      let total = 0;
      for (let k = 0; k < 3 && vivos(s).length; k++) total += danar(s, elegir(vivos(s)), d, log, "area");
      di(`3 brasas caen sobre la horda y hacen ${total} en total.`);
      if (vivos(s).length) quemarHorda(s, 1, cfg("dur_quemado"), log);
    } else { const r = danar(s, e, d, log); di(`encierras a ${e.nombre} en hielo por ${r}.`, e); atrapar(s, e, s.a2R >= 4 ? 2 : 1, true, log); golpeDirecto(s, e, log); }
  }
  function textoCirculo(s, k, r = Math.max(1, s.a3R)) {
    const v = cfg(`circ_${k}_base`) + r * cfg(`circ_${k}_rango`);
    return { F: `la horda sufre ${v}% de tu ataque cada turno`, H: `el grupo recibe ${v}% menos dano`, T: `la horda recibe ${v}% mas dano` }[k];
  }
  function trazarCirculo(s, k, t, log) {
    s.combate.circulo = { k, t };
    log.unshift({ t: "yo", m: `Circulo de ${RUNAS_R[k]}: ${textoCirculo(s, k)} durante ${t} turnos.` });
  }
  const valorCirculo = (h, hc, k) => (hc.circulo && hc.circulo.t > 0 && hc.circulo.k === k ? cfg(`circ_${k}_base`) + Math.max(1, h.a3R) * cfg(`circ_${k}_rango`) : 0);
  const circuloEquipo = (s, k) => (s.combate ? mejorDe(s, (hc, h) => valorCirculo(h, hc, k)) : 0);
  function palabraMontana(s, log) {
    const c = s.combate;
    const n = s.tablilla.length;
    let d = conEco(s, modDef(s, furia(s, div(s.ataque * (cfg("palabra") + n * cfg("palabra_runa")), 100))));
    if (s.tal.palabra) d = div(d * (100 + s.tal.palabra), 100);
    danarTodos(s, d, log);
    log.unshift({ t: "yo", m: `Palabra de la Montana: ${n} runa${n === 1 ? "" : "s"} responden y golpean a toda la horda por ${d}.` });
    if (contarRuna(s, "F") && vivos(s).length) quemarHorda(s, 2, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    if (contarRuna(s, "H") && vivos(s).length) escarchar(s, 1, log);
    if (contarRuna(s, "T") && vivos(s).length) {
      const e = vivos(s).sort((a, b) => b.hp - a.hp)[0];
      log.push({ t: "bien", m: `El Trueno cae otra vez sobre ${e.nombre} por ${danar(s, e, div(d, 2), log, "area")}.` });
    }
    for (const k of ["F", "H", "T"]) if (!s.tablilla.includes(k) && s.tablilla.length < tablillaMax(s)) s.tablilla.push(k);
    log.push({ t: "bien", m: `La tablilla queda llena: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` });
    if (s.corona) { c.circulo = { k: "F", t: 3 }; log.push({ t: "combo", m: `Corona Runica: queda un Circulo de Fuego, ${textoCirculo(s, "F")}.` }); }
  }

  /* ------------------------------------------------------------ v8.3: CANTOR DE GUERRA */
  function valorCancionDe(h, ritmo, id) {
    const v = cfg(`canc_${id}_base`) + h.habR * cfg(`canc_${id}_rango`) + div(ritmo * cfg(`canc_${id}_ritmo`), 10);
    return div(v * (100 + (h.pasR > 0 ? cfg("voz_base") + h.pasR * cfg("voz_rango") : 0) + ((h.tal && h.tal.pulmon) || 0)), 100);
  }
  /* Lo que da una cancion ahora mismo, si algun Cantor en pie la esta cantando */
  const cancionEquipo = (s, id) => (s.combate ? mejorDe(s, (hc, h) => {
    if (h.clase !== "Cantor") return 0;
    if (h.cancion === id) return valorCancionDe(h, hc.ritmo || 0, id);
    return hc.cancion2 === id && h.tal.dueto ? div(valorCancionDe(h, hc.ritmo || 0, id) * h.tal.dueto, 100) : 0;
  }) : 0);
  function textoCancion(s, id, ritmo = s.combate ? s.combate.ritmo : 1) {
    const v = valorCancionDe(s, ritmo, id);
    return { MARCHA: `+${v}% de dano`, BALADA: `cura ${v}% de la vida cada turno`, HIMNO: `-${v}% de dano recibido`,
      FORJA: `+${v} de energia cada turno`, REQUIEM: `la horda sufre ${v}% de tu ataque cada turno`, COPLA: `+${v}% de critico` }[id];
  }
  const cancionesDisponibles = (s) => CANCIONES.map((x) => ({ ...x, ok: s.habR >= x.rango, suena: s.cancion === x.id, txt: textoCancion(s, x.id) }));
  function sumarRitmo(s, n) { s.combate.ritmo = Math.min(cfg("ritmo_max"), s.combate.ritmo + n); }
  function entonar(s, id, log) {
    const c = s.combate;
    const d = modHab(s, furia(s, div(s.ataque * cfg("entonar"), 100)));
    danarTodos(s, d, log);
    if (id === s.cancion) sumarRitmo(s, cfg("entonar_ritmo"));
    else {
      if (s.tal.dueto) c.cancion2 = s.cancion;
      s.cancion = id;
      c.ritmo = div(c.ritmo, 2);
    }
    log.unshift({ t: "yo", m: `Entonar: ${d} a toda la horda. Suena ${nombreCancion(id)}, ${textoCancion(s, id)}.` });
    if (s.fragmento) cadaHeroe(s, () => curar(s, div(s.vidaMax * 5, 100), log, "Fragmento de Runa"), true);
  }
  const contraPctDe = (h) => cfg("contra_base") + h.a3R * cfg("contra_rango");
  /* Lo que la horda pega de menos por el Contrapunto, el final del Himno y los Abrojos */
  function menosHorda(s) {
    const c = s.combate;
    const m = mejorDe(s, (hc, h) => (hc.himnoFin > 0 ? cfg("final_himno") : hc.contra > 0 ? contraPctDe(h) : 0));
    return { m, ab: c.abrojos > 0 ? cfg("abrojos") : 0 };
  }
  function granFinal(s, log) {
    const c = s.combate;
    const n = c.ritmo;
    const id = s.cancion;
    let d = modDef(s, furia(s, div(s.ataque * (cfg("final") + n * cfg("final_ritmo")), 100)));
    if (s.tal.final) d = div(d * (100 + s.tal.final), 100);
    if (id === "REQUIEM") d = div(d * 3, 2);
    danarTodos(s, d, log);
    log.unshift({ t: "yo", m: `Gran Final de ${nombreCancion(id)}: gastas ${n} de Ritmo y golpeas a toda la horda por ${d}.` });
    c.ritmo = s.corona ? 3 : 0;
    if (id === "HIMNO") { c.himnoFin = 2; log.push({ t: "combo", m: `El Himno retumba: la horda pega ${cfg("final_himno")}% menos durante 2 turnos.` }); return; }
    if (id === "REQUIEM") return;
    if (id === "MARCHA") log.push({ t: "combo", m: "La Marcha enciende al grupo: +50% de dano durante 2 turnos." });
    if (id === "COPLA") log.push({ t: "combo", m: "La Copla afina la punteria: el proximo golpe de cada uno es critico." });
    const pc = cfg("final_balada") + n * cfg("final_balada_ritmo");
    const en = cfg("final_forja") + n * cfg("final_forja_ritmo");
    if (id === "FORJA") log.push({ t: "combo", m: `La Forja aviva a todos: +${en} de energia.` });
    cadaHeroe(s, () => {
      const hc = s.combate;
      if (id === "MARCHA") hc.furia = Math.max(hc.furia, 3);
      else if (id === "COPLA") hc.critSeguro = 1;
      else if (id === "FORJA") ganarEnergia(s, en);
      else if (id === "BALADA") curar(s, amplificar(s, div(s.vidaMax * pc, 100)), log, "Gran Final");
    }, true);
  }

  /* ------------------------------------------------------------ v8.2: NIGROMANTE */
  /* Codigo del alma: tipo + tipo de piso [B1 Goblin, C3 Chaman Orco...], o J W X para los jefes */
  function codigoAlma(s, e) {
    if (e.tipo === "D" || e.tipo === "Q" || e.eco === "D") return null;
    if (e.eco) return e.eco;
    const k = REYES[e.rey] ? REYES[e.rey].alma : CUEVAS[e.gua] ? CUEVAS[e.gua].alma : ["J", "W", "X"].includes(e.tipo) ? e.tipo : e.tipo + pd(s);
    return T["alma_nom_" + k] ? k : null;
  }
  const nombreAlma = (k) => T["alma_nom_" + k] || k;
  const textoAlma = (k) => T["alma_txt_" + k] || "";
  const maxAlmas = (s) => cfg("saco") + s.tal.saco4;
  function capturarAlma(s, e, log) {
    const k = codigoAlma(s, e);
    if (!k || e.almaTomada) return;
    e.almaTomada = 1;
    s.almas.push(k);
    let perdida = null;
    while (s.almas.length > maxAlmas(s)) perdida = s.almas.shift();
    log.push({ t: "bien", m: `Guardas el alma de ${nombreAlma(k)} en tu saco.${perdida ? ` Se pierde la de ${nombreAlma(perdida)}.` : ""}` });
  }
  function cosecha(s, log) {
    if (s.pasR <= 0 || s.vida <= 0) return;
    const v = div(s.vidaMax * (cfg("cosecha_vida_base") + s.pasR * cfg("cosecha_vida_rango")), 100);
    const en = s.pasR * cfg("cosecha_en_rango");
    s.vida = Math.min(s.vidaMax, s.vida + v);
    ganarEnergia(s, en);
    log.push({ t: "bien", m: `Cosecha: recuperas ${v} HP y ${en} de energia.` });
  }
  const espDano = (s) => div(div(s.ataque * (cfg("esp_base") + s.habR * cfg("esp_rango")), 100) * (100 + s.tal.espdmg), 100);
  /* Las almas que protegen o enfurecen alcanzan a todo el grupo */
  const conAlma = (hc, ks) => (hc.espectros || []).some((x) => ks.includes(x.alma));
  const gritoEquipo = (s) => enAlguno(s, (hc) => hc.almaGrito > 0 || conAlma(hc, ["B3", "J"]));
  const guardiaEquipo = (s) => enAlguno(s, (hc) => hc.almaGuardia > 0 || conAlma(hc, ["B4", "JC", "WR"]));
  function nuevoEspectro(s, k, t, hp, nom) {
    return { alma: k, nom: nom || (k === "ESQ" ? "Esqueleto" : `Espectro de ${nombreAlma(k)}`), t, hp, max: hp, pequeno: !!nom };
  }
  function levantar(s, k, log) {
    const c = s.combate;
    const t = cfg("esp_turnos") + (s.habR >= 4 ? 1 : 0) + s.tal.espdur + (k === "W" || k === "WR" ? 1 : 0);
    const hp = Math.max(1, div(s.vidaMax * cfg("esp_vida"), 100));
    if (c.espectros.length >= (s.tal.legion ? 2 : 1)) {
      const viejo = c.espectros.shift();
      log.push({ t: "info", m: `${viejo.nom} se desvanece para dejarle lugar al nuevo.` });
    }
    const esp = nuevoEspectro(s, k, t, hp);
    c.espectros.push(esp);
    log.unshift({ t: "yo", m: `Levantar Alma: ${esp.nom} se alza a tu lado [${t} turnos, ${hp} de vida]. ${k === "ESQ" ? "" : `Habilidad: ${textoAlma(k)}.`}` });
    if (k === "W") aturdirHorda(s, 1, false, log);
    if (s.fragmento) {
      const d = espDano(s);
      danarTodos(s, d, log, "espectro");
      log.push({ t: "combo", m: `Fragmento: ${esp.nom} golpea a toda la horda al aparecer, ${d} de dano.` });
    }
  }
  /* Cura del alma del Chaman: al mas herido del grupo */
  function curaAlma(s, log, quien) {
    const i = masHerido(s);
    if (i !== activoDe(s)) {
      const h = heroeDe(s, i);
      const n = curarHeroe(s, i, div(h.vidaMax * cfg("alma_cura"), 100));
      if (n) log.push({ t: "bien", m: `${quien} cura a ${h.nom}: +${n} HP.` });
    } else curar(s, div(s.vidaMax * cfg("alma_cura"), 100), log, quien);
  }
  function golpeEspectro(s, esp, e, d, log) {
    const r = danar(s, e, d, log, "espectro");
    log.push({ t: "compa", m: `${esp.nom} golpea a ${e.nombre}: ${r} de dano.`, obj: s.combate.enemigos.indexOf(e) });
    return r;
  }
  /* Turno de tus espectros: despues de tu accion y antes del companero y de la horda */
  function turnoEspectros(s, log) {
    const c = s.combate;
    c.espectros.slice().forEach((esp) => {
      if (!vivos(s).length || esp.hp <= 0) return;
      const k = esp.alma;
      const v = vivos(s);
      const e = k === "X" ? v.reduce((m, x) => (!m || x.hp > m.hp ? x : m), null) : v.reduce((m, x) => (!m || x.hp < m.hp ? x : m), null);
      let d = espDano(s) + azar(3);
      if (k === "B1") {
        const r = danarTodos(s, div(d, 2), log, "espectro");
        log.push({ t: "compa", m: `${esp.nom} lanza una bomba: ${div(d, 2)} a toda la horda.` });
        return r;
      }
      if (["J", "JC", "JT", "WG", "X"].includes(k)) d *= 2;
      const r = golpeEspectro(s, esp, e, d, log);
      if (k === "JT" && vivos(s).length) envenenarHorda(s, 1);
      if ((k === "A2" || k === "A4") && vivos(s).length) {
        const e2 = e.hp > 0 ? e : vivos(s)[0];
        golpeEspectro(s, esp, e2, d, log);
      }
      if ((k === "B2" || k === "WG") && e.hp > 0 && !esJefe(e) && pct(cfg("alma_desarma"))) { e.desarme = Math.max(e.desarme, 1); log.push({ t: "bien", m: `${esp.nom} le rompe los huesos del brazo: ${e.nombre} queda desarmado.` }); }
      if (k === "C1" || k === "C3") curaAlma(s, log, esp.nom);
      if (k === "N2" || k === "N4") curar(s, Math.max(1, div(r * cfg("alma_drena"), 100)), log, `${esp.nom} drena`);
      if (k === "R3") { const o = cfg("alma_oro") + s.piso; s.oro += o; log.push({ t: "oro", m: `${esp.nom} te trae ${o} de oro.` }); }
      return r;
    });
  }
  /* Un espectro termina [turnos, muerte o estallido]: el Slime se divide y la Filacteria puede guardar el alma */
  function finEspectro(s, esp, log, porque) {
    const c = s.combate;
    c.espectros = c.espectros.filter((x) => x !== esp);
    log.push({ t: "info", m: `${esp.nom} ${porque}.` });
    if (esp.pequeno) return;
    if (esp.alma === "L1") {
      const peq = nuevoEspectro(s, "ESQ", cfg("alma_slime"), Math.max(1, div(esp.max, 2)), "Slime espectral pequeno");
      c.espectros.push(peq);
      log.push({ t: "bien", m: `El espectro del Slime se divide: queda un ${peq.nom} ${peq.t} turnos.` });
    }
    if (esp.alma !== "ESQ" && tieneRuna(s, "LEG_Nigromante") && pct(cfg("filacteria"))) {
      s.almas.push(esp.alma);
      while (s.almas.length > maxAlmas(s)) s.almas.shift();
      log.push({ t: "combo", m: `Filacteria: el alma de ${nombreAlma(esp.alma)} vuelve a tu saco.` });
    }
  }
  /* La horda golpea a tu espectro */
  function golpearEspectro(s, n, log) {
    const c = s.combate;
    const esp = c.espectros[0];
    if (!esp || n <= 0) return;
    esp.hp -= n;
    log.push({ t: "dano", m: `${esp.nom} recibe ${n} de dano.` });
    if (esp.hp <= 0) finEspectro(s, esp, log, "se deshace");
  }
  const espectroBlanco = (s) => !!(s.combate && s.combate.espectros && s.combate.espectros.length) && !(s.combate.desafio > 0) && pct(cfg("esp_blanco"));
  /* Marea de Almas: el efecto de cada alma una vez */
  function mareaAlma(s, k, d, log) {
    const c = s.combate;
    if (!vivos(s).length) return;
    const nom = nombreAlma(k);
    if (["J", "JC", "JT", "WG"].includes(k)) d *= 2;
    danarTodos(s, d, log);
    if (k === "JT" && vivos(s).length) envenenarHorda(s, 2);
    let extra = "";
    if (k === "B1" && vivos(s).length) { danarTodos(s, div(d, 2), log); extra = " y una bomba"; }
    if ((k === "A2" || k === "A4") && vivos(s).length) { danarTodos(s, d, log); extra = " dos veces"; }
    if (k === "X" && vivos(s).length) { const e = vivos(s).reduce((m, x) => (!m || x.hp > m.hp ? x : m), null); danar(s, e, d * 2, log); extra = ` y muerde a ${e.nombre}`; }
    log.push({ t: "combo", m: `El alma de ${nom} pasa sobre la horda${extra}: ${d} de dano.` });
    if (k === "C1" || k === "C3") curaAlma(s, log, `El alma de ${nom}`);
    if (k === "N2" || k === "N4") curar(s, Math.max(1, div(d * cfg("alma_drena"), 100)), log, `El alma de ${nom}`);
    if (k === "B2" || k === "WG") vivos(s).forEach((e) => { if (!esJefe(e) && pct(cfg("alma_desarma"))) e.desarme = Math.max(e.desarme, 1); });
    if (k === "B3" || k === "J") { c.almaGrito = cfg("marea_turnos"); log.push({ t: "bien", m: `Grito de los muertos: tu dano sube ${cfg("alma_grito")}% durante ${cfg("marea_turnos")} turnos.` }); }
    if (["B4", "JC", "WR"].includes(k)) { c.almaGuardia = cfg("marea_turnos"); log.push({ t: "bien", m: `Guardia de los muertos: recibes ${cfg("alma_guardia")}% menos dano durante ${cfg("marea_turnos")} turnos.` }); }
    if (k === "R3") { const o = cfg("alma_oro") + s.piso; s.oro += o; log.push({ t: "oro", m: `El alma del Ladron te trae ${o} de oro.` }); }
    if (k === "W") aturdirHorda(s, 1, false, log);
    if (k === "L1" && c.espectros.length < 2) c.espectros.push(nuevoEspectro(s, "ESQ", cfg("alma_slime"), Math.max(1, div(s.vidaMax * cfg("esp_vida"), 200)), "Slime espectral pequeno"));
  }
  function mareaDeAlmas(s, log) {
    const c = s.combate;
    const almas = s.almas.splice(0);
    if (!almas.length) {
      const d = modDef(s, furia(s, div(s.ataque * cfg("marea_vacia"), 100)));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Marea de Almas: tu saco esta vacio, pero la ceniza golpea a toda la horda por ${d}.` });
    } else {
      let d = modDef(s, furia(s, div(s.ataque * cfg("marea"), 100)));
      if (s.tal.marea) d = div(d * (100 + s.tal.marea), 100);
      log.unshift({ t: "yo", m: `Marea de Almas: sueltas ${almas.length} alma${almas.length > 1 ? "s" : ""} sobre la horda.` });
      almas.forEach((k) => mareaAlma(s, k, d, log));
    }
    if (s.corona && c.espectros.length < 2) {
      c.espectros.push(nuevoEspectro(s, "ESQ", 2, Math.max(1, div(s.vidaMax * cfg("esp_vida"), 100)), "Esqueleto de la Corona"));
      log.push({ t: "combo", m: "Corona Runica: un esqueleto se queda a pelear 2 turnos." });
    }
  }
  /* ------------------------------------------------------------ ACCIONES DEL JUGADOR */
  function puedeDefinitiva(s) { return s.nivel >= 3 && s.defR >= 1 && s.combate.defCd <= 0 && !s.combate.pjSilencio && s.energia >= s.costoDef; }
  /* v8.0: Activas 2 y 3 [necesitan un rango, tienen recarga y costo] */
  const costoTajo = (s) => div(s.vidaMax * Math.max(0, cfg("a2_Berserker") - s.tal.a2costo), 100);
  const olvidada = (s, a) => !!(s.combate && s.combate.olvido && s.combate.olvido.t > 0 && s.combate.olvido.a === a);
  function puedeHab2(s) {
    const c = s.combate;
    if (!c || s.a2R < 1 || c.a2Cd > 0 || olvidada(s, "hab2") || c.pjAturdido || c.pjSilencio) return false;
    if (s.clase === "Berserker") return s.vida > costoTajo(s);
    if (s.clase === "Runista" && s.tablilla.length < 2) return false;
    return s.energia >= s.costoA2;
  }
  function puedeHab3(s) {
    const c = s.combate;
    if (!c || s.a3R < 1 || c.a3Cd > 0 || olvidada(s, "hab3") || c.pjAturdido || c.pjSilencio) return false;
    if (s.clase === "Alquimista" && !acumHorda(s)) return false;
    if (s.clase === "Nigromante" && !c.espectros.length) return false;
    if (s.clase === "Runista" && !s.tablilla.length) return false;
    return s.energia >= s.costoA3;
  }
  const necesitaObjetivo2 = (s) => s.clase === "Guerrero" || s.clase === "Mago" || s.clase === "Picaro";
  /* Lista para la pantalla: las 3 activas y la definitiva, con su estado */
  function habilidades(s) {
    const c = s.combate || {};
    const i = INFO_CLASE[s.clase];
    const ener = s.clase === "Berserker" ? "ira" : "energia";
    const fila = (accion, nombre, rango, max, costo, cd, ok, nivelMin) => {
      let estado;
      if (rango < 1) estado = s.nivel >= nivelMin ? "aprendela con un punto" : `se aprende en el nivel ${nivelMin}`;
      else if (s.nivel < nivelMin) estado = `se desbloquea en el nivel ${nivelMin}`;
      else if (olvidada(s, accion)) estado = `olvidada ${c.olvido.t} turno${c.olvido.t > 1 ? "s" : ""}`;
      else if (c.pjSilencio) estado = "silenciado este turno";
      else if (cd > 0) estado = `lista en ${cd} turno${cd > 1 ? "s" : ""}`;
      else estado = costo;
      return { accion, nombre, rango, max, estado, ok, cd: cd || 0 };
    };
    const costo1 = s.clase === "Berserker" ? `${costoSalvaje(s)} de vida` : `${s.costoHab} de ${ener}`;
    let costo2 = s.clase === "Berserker" ? `${costoTajo(s)} de vida` : `${s.costoA2} de ${ener}`;
    let costo3 = s.costoA3 ? `${s.costoA3} de ${ener}` : `gratis, +${cfg("rugido_ira") + s.tal.a3ira} de ira`;
    if (s.clase === "Nigromante" && s.combate && !c.espectros.length) costo3 = "necesita un espectro";
    if (s.clase === "Runista" && s.combate) {
      costo2 = s.tablilla.length < 2 ? "necesita 2 runas" : `${CONJUROS[claveConjuro(s)].nombre} | ${s.costoA2} de ${ener}`;
      if (!s.tablilla.length) costo3 = "necesita una runa";
    }
    if (s.clase === "Alquimista" && s.combate) costo3 = acumHorda(s) ? `${s.costoA3} de ${ener} | ${danoCatal(s)} a cada uno` : "la horda no tiene estados";
    return [
      fila("habilidad", i.hab, s.habR, 4, costo1, 0, !!s.combate && puedeHabilidad(s), 1),
      fila("hab2", i.a2, s.a2R, 4, costo2, Math.min(c.a2Cd || 0, cfg("rec_a2")), !!s.combate && puedeHab2(s), 2),
      fila("hab3", i.a3, s.a3R, 4, costo3, Math.min(c.a3Cd || 0, cfg("rec_a3")), !!s.combate && puedeHab3(s), 3),
      fila("definitiva", i.def, s.defR, 3, `${s.costoDef} de ${ener}`, c.defCd, !!s.combate && puedeDefinitiva(s), 3),
    ];
  }
  function costoSalvaje(s) {
    if (s.combate && s.combate.sed > 0) return 0;
    let c = div(s.vidaMax * cfg("costo_salvaje"), 100);
    if (tieneRuna(s, "LEG_Berserker")) c = div(c, 2);
    if (s.itm.foco) c = div(c * (100 - cfg("foco_pct")), 100);
    return c;
  }
  function puedeHabilidad(s) {
    if (s.combate.pjAturdido || s.combate.pjSilencio || olvidada(s, "habilidad")) return false;
    if (s.clase === "Berserker") return s.vida > costoSalvaje(s);
    return s.energia >= s.costoHab;
  }
  function habilidadNecesitaObjetivo(s) { return s.clase === "Paladin" || s.clase === "Berserker"; }
  function definitivaNecesitaObjetivo(s) { return s.clase === "Picaro"; }

  /* ------------------------------------------------------------ JUGADAS ENTRE DOS HEROES [0.40, solo en grupo]
   * Lo que hace un heroe deja una abertura; si OTRO la aprovecha con la accion justa antes de que el primero vuelva a jugar, sale la jugada.
   * c.abre = { heroe: { t: tipo, n: eslabon, r: ronda } }. La accion que remata tambien puede abrir: asi se encadenan [n sube hasta CADENA_MAX].
   * Todo sale de estas tres tablas: que abre y que remata cada accion, y que pasa con cada par. */
  const ABERTURAS = { HIELO: "Helada", FUEGO: "En llamas", VENENO: "Envenenada", GUARDIA: "Sin guardia", PRESA: "Acorralada", GRITO: "Grito de guerra", ALMA: "Almas sueltas" };
  const REMATES = { GOLPE: "un golpe pesado", FILO: "un golpe certero", FUEGO: "fuego", ESTALLIDO: "un estallido", DEFINITIVA: "una definitiva" };
  const ABRE = {
    Guerrero: { habilidad: "GUARDIA", hab2: "GUARDIA", hab3: "GRITO", definitiva: "GRITO" }, Mago: { habilidad: "FUEGO", hab2: "HIELO", definitiva: "HIELO" },
    Picaro: { habilidad: "VENENO", hab3: "GUARDIA" }, Paladin: { habilidad: "GUARDIA", hab3: "GRITO" }, Berserker: { hab2: "GUARDIA", hab3: "GRITO" },
    Alquimista: { habilidad: { VEN: "VENENO", FUE: "FUEGO", ESC: "HIELO" }, definitiva: "VENENO" }, Nigromante: { habilidad: "ALMA", hab2: "GUARDIA" }, Cazadora: { habilidad: "PRESA", hab3: "PRESA" },
    Runista: { habilidad: { F: "FUEGO", H: "HIELO", T: "GUARDIA" } }, Cantor: { habilidad: "GRITO", hab3: "GRITO" },
  };
  const REMATA = {
    Guerrero: { hab2: "GOLPE" }, Mago: { habilidad: "FUEGO" }, Picaro: { hab2: "FILO" }, Paladin: { habilidad: "GOLPE" }, Berserker: { habilidad: "GOLPE", hab2: "FILO" },
    Alquimista: { habilidad: { FUE: "FUEGO" }, hab3: "ESTALLIDO" }, Nigromante: { hab2: "FILO", hab3: "ESTALLIDO" }, Cazadora: { hab2: "FILO" },
    Runista: { habilidad: { F: "FUEGO" }, hab2: "ESTALLIDO" }, Cantor: { hab2: "FILO" },
  };
  /* pct = % del ataque medio de los dos. area: a toda la horda; si no, al objetivo */
  const JUGADAS = {
    ROMPEHIELOS: { nombre: "Rompehielos", abre: "HIELO", remata: "GOLPE", area: 1, pct: 85, que: "el hielo estalla sobre toda la horda" },
    CRISTAL: { nombre: "Lluvia de Cristal", abre: "HIELO", remata: "FILO", pct: 130, que: "el hielo se clava en la herida, y la horda pega menos" },
    NUBE: { nombre: "Nube Ardiente", abre: "VENENO", remata: "FUEGO", area: 1, pct: 85, que: "el veneno se prende y arde toda la horda" },
    VIBORA: { nombre: "Beso de Víbora", abre: "VENENO", remata: "FILO", pct: 130, que: "el veneno entra hondo y se extiende" },
    ACERO: { nombre: "Acero al Rojo", abre: "FUEGO", remata: "GOLPE", pct: 130, que: "el arma recoge las llamas y las deja dentro" },
    HORNO: { nombre: "Boca de Horno", abre: "FUEGO", remata: "ESTALLIDO", area: 1, pct: 85, que: "las llamas revientan sobre toda la horda" },
    SALIDA: { nombre: "Sin Salida", abre: "PRESA", remata: "GOLPE FILO", pct: 150, que: "la presa no tiene a dónde huir" },
    BRECHA: { nombre: "Por la Brecha", abre: "GUARDIA", remata: "FILO", pct: 130, que: "el golpe entra por donde no hay escudo, y el objetivo queda desarmado" },
    UNAVOZ: { nombre: "A Una Voz", abre: "GRITO", remata: "DEFINITIVA", area: 1, pct: 60, que: "el grito empuja a todos: daño a la horda y energía para el grupo" },
    FATUO: { nombre: "Fuego Fatuo", abre: "ALMA", remata: "FUEGO", area: 1, pct: 60, que: "las almas arden y su calor cura al grupo" },
  };
  /* 0.42: si en la cadena ya pasaron tres heroes distintos, ademas sale una jugada de tres, segun como remate el tercero */
  const TRIOS = {
    YUNQUE3: { nombre: "Yunque de Tres", remata: "GOLPE", pct: 65, que: "tres golpes suenan como uno y la horda queda aturdida" },
    FILO3: { nombre: "Tres Filos", remata: "FILO", uno: 1, pct: 140, que: "tres cortes en la misma herida, y el objetivo recibe 25% más de daño por 2 turnos" },
    FRAGUA3: { nombre: "Fragua Viva", remata: "FUEGO", pct: 65, que: "el piso entero se enciende: 2 de fuego más a la horda" },
    ALUD3: { nombre: "Alud", remata: "ESTALLIDO", pct: 65, que: "la montaña responde y desarma a toda la horda" },
    CANTO3: { nombre: "Canto de Valdren", remata: "DEFINITIVA", pct: 65, que: "nadie baja solo: cura 12% y da 10 de energía a todo el grupo" },
  };
  const CADENA_MAX = 3, CADENA_PCT = 25; let CON_JUGADAS = true; /* solo lo apagan las pruebas de equilibrio */
  const usarJugadas = (si) => { CON_JUGADAS = !!si; };
  const tipoJugada = (tabla, clase, accion, op) => { const x = (tabla[clase] || {})[accion]; return x && typeof x === "object" ? x[op] || "" : x || (tabla === REMATA && accion === "definitiva" ? "DEFINITIVA" : ""); };
  /* aberturas que dejaron los demas y siguen vivas: [heroe, tipo, eslabon] */
  function aberturas(s, yo = activoDe(s)) {
    const c = s.combate; if (!CON_JUGADAS || !enGrupo(s) || !c || !c.abre) return [];
    return Object.keys(c.abre).map(Number).filter((i) => i !== yo && c.abre[i] && c.turno - c.abre[i].r <= 1 && !(c.abre[i].t === "HIELO" && pd(s) === 5)).map((i) => ({ de: i, ...c.abre[i] }));
  }
  const trioDe = (a, yo, r) => { const q = [...new Set((a.q || [a.de]).concat(yo))]; return q.length >= 3 ? Object.keys(TRIOS).find((k) => TRIOS[k].remata === r) || "" : ""; };
  /* que jugada saldria con esta accion: gana la cadena mas larga */
  function jugadaCon(s, accion, op) {
    const r = tipoJugada(REMATA, s.clase, accion, op); if (!r) return null; let mejor = null;
    aberturas(s).forEach((a) => { const id = Object.keys(JUGADAS).find((k) => JUGADAS[k].abre === a.t && JUGADAS[k].remata.split(" ").includes(r)); if (id && (!mejor || a.n > mejor.n)) mejor = { id, de: a.de, n: a.n, accion, op: op || "", trio: trioDe(a, activoDe(s), r) }; });
    return mejor;
  }
  /* todo lo que el heroe activo puede rematar ahora [para los botones y para la IA] */
  function jugadasListas(s) {
    if (!aberturas(s).length) return []; const l = [], t = REMATA[s.clase] || {};
    ["habilidad", "hab2", "hab3", "definitiva"].forEach((a) => (t[a] && typeof t[a] === "object" ? Object.keys(t[a]) : [""]).forEach((op) => { const j = jugadaCon(s, a, op); if (j) l.push(j); }));
    const ok = {}; habilidades(s).forEach((h) => { ok[h.accion] = h.ok; }); return l.map((j) => ({ ...j, ok: !!ok[j.accion] }));
  }
  function anotarJugada(id) {
    if (Object.keys(TRIOS).includes(id)) {
      const j = COL.jugadas || (COL.jugadas = {}); j[id] = (j[id] || 0) + 1; const n = Object.keys(TRIOS).filter((k) => j[k]).length;
      if (j[id] === 1) { COL.recientes.push({ tipo: "logro", txt: `Jugada de tres: ${TRIOS[id].nombre}. Llevas ${n} de ${Object.keys(TRIOS).length}.` }); if (n >= Object.keys(TRIOS).length) hazana("TRESVOCES"); } return;
    }
    if (!Object.keys(JUGADAS).includes(id)) return; const j = COL.jugadas || (COL.jugadas = {}); j[id] = (j[id] || 0) + 1;
    if (j[id] === 1) { const n = Object.keys(JUGADAS).filter((k) => j[k]).length; COL.recientes.push({ tipo: "logro", txt: `Jugada nueva: ${JUGADAS[id].nombre}. Llevas ${n} de ${Object.keys(JUGADAS).length}.` }); if (n >= Object.keys(JUGADAS).length) hazana("COMPAS"); }
  }
  /* despues de la accion y antes de pasar el turno */
  function jugar2(s, accion, op, e, log) {
    const c = s.combate, yo = activoDe(s); if (!CON_JUGADAS || !enGrupo(s) || !c || !/^(habilidad|hab2|hab3|definitiva)$/.test(accion)) return;
    const j = jugadaCon(s, accion, op), abre = tipoJugada(ABRE, s.clase, accion, op); let n = 0, pasaron = [yo];
    if (j && vivos(s).length) {
      const x = JUGADAS[j.id], otro = heroeDe(s, j.de), base = div(s.ataque + otro.ataque, 2), d = Math.max(1, div(div(base * x.pct, 100) * (100 + CADENA_PCT * (j.n - 1)), 100)), t = e && e.hp > 0 ? e : vivos(s)[0];
      pasaron = [...new Set((c.abre[j.de].q || [j.de]).concat(yo))]; delete c.abre[j.de]; n = j.n; const z = haz(s), antes = z.mejor;
      if (s.fx) s.fx.push({ i: -1, t: "jugada", h: yo, de: j.de, id: j.id, n, a: c.enemigos.indexOf(t) });
      const tipo = fxTipo; fxTipo = "remate2"; const hecho = x.area ? (danarTodos(s, d, log, "espectro"), d) : danar(s, t, d, log, "espectro"); fxTipo = tipo;
      if (z.mejor > antes) z.con = "jugada:" + j.id; z.jugadas = (z.jugadas || 0) + 1; const zo = haz(s, j.de); zo.jugadas = (zo.jugadas || 0) + 1;
      log.push({ t: "jugada", m: `${n > 1 ? `Cadena x${n}. ` : ""}${x.nombre}, de ${nombreDe(s, j.de)} y ${nombreDe(s, yo)}: ${x.que}. ${hecho} de daño${x.area ? " a cada enemigo" : ""}.`, h: null, id: j.id });
      anotarDelDia(s, j.id, log);
      if (s.combate.reina) { s.combate.reina = 0; fxHorda(s, "quiebra", vivos(s)[0] || t, -1); log.push({ t: "bien", m: "La jugada entre los dos hace pedazos los espejos." }); }
      if (vivos(s).length) {
        if (j.id === "CRISTAL" && c.hielo < 2) c.hielo += 1, c.hieloF = Math.max(c.hieloF || 0, 1);
        if (j.id === "VIBORA") envenenarHorda(s, 1); if (j.id === "ACERO") quemarHorda(s, 1, cfg("dur_quemado")); if (j.id === "BRECHA" && t.hp > 0) t.desarme = Math.max(t.desarme || 0, 1);
      }
      if (j.id === "UNAVOZ") aliados(s).forEach((i) => conHeroe(s, i, () => ganarEnergia(s, 15)));
      if (j.id === "FATUO") vivosGrupo(s).forEach((i) => curarHeroe(s, i, div(heroeDe(s, i).vidaMax * 5, 100)));
      [yo, j.de].forEach((i) => { if (i === duenoDe(s)) anotarJugada(j.id); else premiar(s, { t: "jugada", v: j.id }, i); });
      if (j.trio && vivos(s).length) { jugar3(s, j.trio, pasaron, t, log); pasaron = [yo]; }
    }
    if (abre) (c.abre = c.abre || {})[yo] = { t: abre, n: Math.min(CADENA_MAX, n + 1), r: c.turno, q: pasaron };
  }
  function jugar3(s, id, quienes, e, log) {
    const c = s.combate, x = TRIOS[id], yo = activoDe(s), l = quienes.slice(-3), d = Math.max(1, div(div(l.reduce((a, i) => a + heroeDe(s, i).ataque, 0), l.length) * x.pct, 100));
    if (s.fx) s.fx.push({ i: -1, t: "jugada", h: yo, de: l[1], de0: l[0], id, n: 1, trio: 1, a: c.enemigos.indexOf(e) });
    const z = haz(s), antes = z.mejor, tipo = fxTipo; fxTipo = "remate2"; const uno = x.uno && e.hp > 0; if (uno) danar(s, e, d, log, "espectro"); else danarTodos(s, d, log, "espectro"); fxTipo = tipo; if (z.mejor > antes) z.con = "jugada:" + id;
    log.push({ t: "jugada", m: `${x.nombre}, de ${l.map((i) => nombreDe(s, i)).join(", ").replace(/, ([^,]*)$/, " y $1")}: ${x.que}. ${d} de daño${uno ? "" : " a cada enemigo"}.`, h: null, id });
    if (id === "CANTO3") { vivosGrupo(s).forEach((i) => curarHeroe(s, i, div(heroeDe(s, i).vidaMax * 12, 100))); aliados(s).forEach((i) => conHeroe(s, i, () => ganarEnergia(s, 10))); }
    if (vivos(s).length) {
      if (id === "YUNQUE3") aturdirHorda(s, 1, false, log); if (id === "FRAGUA3") quemarHorda(s, 2, cfg("dur_quemado")); if (id === "ALUD3") vivos(s).forEach((q) => { if (!esJefe(q)) q.desarme = Math.max(q.desarme || 0, 1); });
      if (id === "FILO3" && e.hp > 0) { e.marcaP = Math.max(e.marca > 0 ? e.marcaP || 0 : 0, 25); e.marca = Math.max(e.marca || 0, 2); }
    }
    l.forEach((i) => { const h = haz(s, i); h.trios = (h.trios || 0) + 1; if (i === duenoDe(s)) anotarJugada(id); else premiar(s, { t: "jugada", v: id }, i); });
  }

  /* 0.14: s.fx junta los golpes de varios heroes seguidos para que la escena los repita en orden */
  let fxSigue = false;
  const fxSeguir = (si) => { fxSigue = !!si; };
  const fxHorda = (s, t, e, a, extra) => { if (s.fx) s.fx.push({ i: -1, t, de: s.combate.enemigos.indexOf(e), a, ...extra }); };
  function accionJugador(s, accion, idx) {
    const c = s.combate;
    if (!c) return { log: [{ t: "info", m: "No hay pelea." }], sinTurno: true };
    if (enGrupo(s) && c.turnoDe !== activoDe(s)) return { log: [{ t: "info", m: `Espera: es el turno de ${nombreDe(s, c.turnoDe)}.` }], sinTurno: true };
    if (s.caido) return { log: [{ t: "info", m: "Estas caido: un aliado puede levantarte con una Pocion." }], sinTurno: true };
    const L0 = LOGH;
    if (enGrupo(s)) LOGH = activoDe(s);
    const quien = activoDe(s), base = accion.split(":")[0], puede = !c.pjAturdido; accionDe = base; c.cierre = 0;
    try {
      const r = accionHeroe(s, accion, idx);
      if (puede && !(r.sinTurno && r.log.length === 1 && r.log[0].t === "info")) { const z = haz(s, quien); z.usos[base] = (z.usos[base] || 0) + 1; if (!r.sinTurno) z.turnos += 1; }
      return r;
    } finally { LOGH = L0; accionDe = ""; }
  }
  function accionHeroe(s, accion, idx) {
    const c = s.combate;
    const log = nuevoLog();
    if (!fxSigue) { s.fx = []; s.fxV = []; }
    s.fx.push({ i: -1, t: "accion", h: activoDe(s), a: accion }); // que hizo cada heroe, para la escena
    s.fxCrit = 0;
    if (c.pjAturdido && accion !== "pasar") {
      c.pjAturdido = 0;
      log.push({ t: "malo", m: "Estas aturdido y pierdes el turno." });
      return finTurnoJugador(s, log);
    }
    const objetivo = () => {
      const v = vivos(s);
      return c.enemigos[idx] && c.enemigos[idx].hp > 0 ? c.enemigos[idx] : v[0];
    };
    const diana = objetivo(); let opc = [];
    if (c.pjSilencio && /^(habilidad|hab2|hab3|definitiva)/.test(accion)) return { log: [{ t: "info", m: "Estas SILENCIADO: este turno solo puedes atacar, esquivar o usar objetos." }], sinTurno: true };
    if (olvidada(s, accion.split(":")[0])) return { log: [{ t: "info", m: "No recuerdas como se hace. Espera a que vuelva el recuerdo." }], sinTurno: true };
    if (/^(habilidad|hab2|hab3|definitiva):/.test(accion)) { opc = accion.split(":").slice(1); accion = accion.split(":")[0]; }

    if (accion === "atacar") {
      trazar(s, "GOLPE", log);
      const e = objetivo();
      let d = s.ataque + azar(6) - 2;
      d = critico(s, d, log, e);
      d = furia(s, d);
      if (s.itm.sobre) {
        c.golpesBasicos += 1;
        if (c.golpesBasicos % 4 === 0) { d *= 2; log.push({ t: "crit", m: "Guantelete del Herrero: cuarto golpe, dano doble." }); }
      }
      ganarEnergia(s, s.ganaAtk);
      const r = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Golpeas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, r, log);
      if (s.tal.robo) curar(s, Math.max(1, div(r * s.tal.robo, 100)), log, "Robo de vida");
      if (c.sed > 0) curar(s, amplificar(s, div(r * cfg("sed"), 100)), log, "Sed de Sangre");
      presteza(s, log, false);
    } else if (accion === "habilidad") {
      if (!puedeHabilidad(s)) return { log: [{ t: "info", m: "No puedes usar tu habilidad ahora." }], sinTurno: true };
      if (s.clase === "Cazadora" && !opcionValida(s, TRAMPAS, opc[0] || "CEPO")) return { log: [{ t: "info", m: "Todavia no sabes armar esa trampa." }], sinTurno: true };
      if (s.clase === "Cantor" && !opcionValida(s, CANCIONES, opc[0] || s.cancion)) return { log: [{ t: "info", m: "Todavia no te sabes esa cancion." }], sinTurno: true };
      trazar(s, "ARTE", log); habilidad(s, objetivo(), log, opc);
    } else if (accion === "hab2") {
      if (!puedeHab2(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a2} no esta lista.` }], sinTurno: true };
      if (s.clase === "Alquimista" && !brebajeValido(s, opc[0])) return { log: [{ t: "info", m: "Todavia no sabes preparar ese brebaje." }], sinTurno: true };
      trazar(s, "ARTE", log); habilidad2(s, objetivo(), log, opc);
      if (s.clase === "Alquimista") return { log, sinTurno: true };
    } else if (accion === "hab3") {
      if (!puedeHab3(s)) return { log: [{ t: "info", m: `${INFO_CLASE[s.clase].a3} no esta lista.` }], sinTurno: true };
      if (s.clase === "Runista" && opc[0] && !s.tablilla.includes(opc[0])) return { log: [{ t: "info", m: "No tienes esa runa en la tablilla." }], sinTurno: true };
      trazar(s, "ARTE", log); habilidad3(s, log, objetivo(), opc);
      if (s.clase === "Cazadora") { jugar2(s, "hab3", "", diana, log); return { log, sinTurno: true }; }
    } else if (accion === "definitiva") {
      if (!puedeDefinitiva(s)) return { log: [{ t: "info", m: "Tu definitiva no esta lista." }], sinTurno: true };
      s.energia -= s.costoDef; gastar(s, "GUARDIAN", log);
      c.defCd = Math.max(2, cfg("def_enfriamiento") + 1 - s.itm.reloj - s.tal.enfr);
      trazar(s, "ARTE", log); definitiva(s, objetivo(), log);
      equipoDefinitiva(s, log);
    } else if (accion === "pocion") {
      if (s.pociones <= 0) return { log: [{ t: "info", m: "No tienes pociones." }], sinTurno: true };
      s.pociones -= 1; gastar(s, "TEJEDORA", log);
      if (s.registroPiso) s.registroPiso.pociones += 1;
      curar(s, destilar(s, 50 + acc(s, "CALQUIMIA")), log, "Pocion");
    } else if (accion === "frasco") {
      if (s.frasco !== 1 || !c.puerta) return { log: [{ t: "info", m: "El frasco ya esta vacio." }], sinTurno: true };
      s.frasco = 2; c.venenoPj = 0; c.venPjAcum = 0; curar(s, s.vidaMax, log, "El frasco de la madre de Nell");
    } else if (accion === "campo" || accion.startsWith("campo:")) {
      if (!c.pocCampo) return { log: [{ t: "info", m: "Ya usaste tu Pocion de Campo en esta pelea." }], sinTurno: true };
      const j = accion === "campo" ? activoDe(s) : +accion.split(":")[1];
      if (!(j >= 0 && j < nGrupo(s))) return { log: [{ t: "info", m: "Ese aliado no esta en el grupo." }], sinTurno: true };
      c.pocCampo -= 1;
      pocionCampo(s, j, log);
    } else if (accion.startsWith("pocion:")) {
      if (!pocionAliado(s, +accion.split(":")[1], log)) return { log: [{ t: "info", m: "No tienes pociones." }], sinTurno: true };
    } else if (accion === "elixir") {
      if (s.elixires <= 0) return { log: [{ t: "info", m: "No tienes elixires." }], sinTurno: true };
      s.elixires -= 1;
      s.energia = s.energiaMax;
      return { log: [{ t: "bien", m: "Bebes el Elixir: tu energia se llena. No gastas el turno." }], sinTurno: true };
    } else if (accion === "antidoto") {
      if (s.antidotos <= 0) return { log: [{ t: "info", m: "No tienes antidotos." }], sinTurno: true };
      s.antidotos -= 1;
      c.venenoPj = 0; c.venPjAcum = 0;
      log.push({ t: "bien", m: "Bebes el Antidoto: el veneno desaparece." }); gastar(s, "TEJEDORA", log);
    } else if (accion.startsWith("activo:")) {
      const r = usarActivo(s, +accion.split(":")[1], objetivo(), log);
      if (r === "sin_turno") return { log, sinTurno: true };
      if (r === "no") return { log, sinTurno: true };
    } else if (accion === "esquivar") {
      if (c.seda > 0) { c.seda = 0; log.push({ t: "bien", m: "Rompes la seda y quedas libre." }); }
      if (azar(s.probEsquiva) !== 0) {
        if (pd(s) === 5 && c.cargando) { c.cargando = 0; c.esquivo = 1; fxHorda(s, "esquivado", vivos(s)[0], activoDe(s)); log.push({ t: "bien", m: c.puerta ? "Cierras los ojos justo a tiempo: la mirada pasa de largo." : dragonDe(s).esquiva }); }
        if (c.mazo) { const q = vivos(s).find((x) => x.rey === "COLOSO"); c.mazo = 0; if (q) { fxHorda(s, "mazofalla", q, activoDe(s)); log.push({ t: "bien", m: "Te apartas a tiempo: los puños del Coloso se clavan en el piso vacío." }); } }
        if (c.hondo && c.marcado === activoDe(s)) { const q = vivos(s).find((x) => x.gua === "CAVADOR"); c.hondo = 0; if (q) { q.desarme = Math.max(q.desarme || 0, 1); fxHorda(s, "saltafalla", q, activoDe(s)); log.push({ t: "bien", m: "Te apartas justo a tiempo: Grumm sale donde no hay nadie y pierde su próximo ataque." }); } }
        trazar(s, "TEMPLE", log); contra = true;
        const e = vivos(s)[0];
        let d = s.ataque + cfg("bono_esquiva");
        d = critico(s, d, log);
        d = furia(s, d);
        const r = danar(s, e, d, log);
        log.unshift({ t: "yo", m: `Esquivas y contraatacas a ${e.nombre} por ${r}.`, obj: c.enemigos.indexOf(e) });
        golpeDirecto(s, e, log);
        efectosArma(s, e, r, log);
        if (s.vida <= 0) {
          if (!enGrupo(s)) return derrota(s, log);
          caer(s, log);
          if (!vivosGrupo(s).length) return derrotaFinal(s, log);
          if (!vivos(s).length) return victoria(s, log);
          return finTurnoJugador(s, log);
        }
        if (!vivos(s).length) return victoria(s, log);
        return { log, sinTurno: true };
      }
      log.push({ t: "malo", m: "Fallas la esquiva." });
    }
    jugar2(s, accion, opc[0] || (accion !== "habilidad" ? "" : s.clase === "Alquimista" ? "VEN" : s.clase === "Runista" ? "F" : ""), diana, log);
    if (s.vida <= 0) {
      if (!enGrupo(s)) return derrota(s, log);
      caer(s, log);
      if (!vivosGrupo(s).length) return derrotaFinal(s, log);
    }
    if (!vivos(s).length) return victoria(s, log);
    return finTurnoJugador(s, log);
  }

  function habilidad(s, e, log, opc = []) {
    const c = s.combate;
    const k = s.clase;
    if (k === "Berserker") {
      const costo = costoSalvaje(s);
      s.vida -= costo;
      const d = modHab(s, furia(s, div(s.ataque * 22, 10)));
      const r = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Golpe Salvaje: pagas ${costo} HP y golpeas a ${e.nombre} por ${r}.` });
      if (s.tal.a1sang && e.hp > 0) { sangrar(s, e, cfg("tajo_sangrado"), s.tal.a1sang); log.push({ t: "bien", m: `${e.nombre} sangra x${e.sang}.` }); }
      if (s.fragmento) {
        const otros = vivos(s).filter((x) => x !== e);
        if (otros.length) { otros.forEach((x) => danar(s, x, div(d, 2), log, "area")); log.push({ t: "combo", m: `Fragmento: el golpe alcanza al resto por ${div(d, 2)}.` }); }
      }
      efectosArma(s, e, r, log);
      if (c.sed > 0) curar(s, amplificar(s, div(r * cfg("sed"), 100)), log, "Sed de Sangre");
      return;
    }
    s.energia -= s.costoHab;
    if (k === "Paladin") {
      const d = modHab(s, furia(s, div(s.ataque * 3, 2)));
      const r = danar(s, e, d, log);
      let cura = div(r * cfg("martillo_cura"), 100) + div(s.vidaMax * cfg("martillo_cura_vida"), 100);
      if (tieneRuna(s, "LEG_Paladin")) cura *= 2;
      if (c.aturdido > 0) { cura *= 2; log.push({ t: "combo", m: "Combo: la luz castiga al enemigo indefenso, curacion doble." }); }
      log.unshift({ t: "yo", m: `Martillo Sagrado: golpeas a ${e.nombre} por ${r}.` });
      cura = amplificar(s, cura);
      curar(s, cura, log, "Martillo Sagrado");
      equipoMartillo(s, cura, log);
      if (s.fragmento) { log.push({ t: "combo", m: "Fragmento: el martillo retumba sobre toda la horda." }); aturdirHorda(s, 1, false, log); }
      else if (s.tal.a1aturde) aturdirHorda(s, 1, false, log);
      efectosArma(s, e, r, log, { martillo: true });
      return;
    }
    if (k === "Guerrero") {
      const d = modHab(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Torbellino: golpeas a toda la horda por ${d}.` });
      aturdirHorda(s, s.tal.aturde2 && !hayJefe(s) ? 2 : 1, false, log);
      if (c.furia > 0 || s.fragmento) sangrarHorda(s, cfg("combo_sangrado"), log, "Combo: el Torbellino desgarra a la horda, que sangra {v} por acumulacion.");
    } else if (k === "Mago") {
      let d = modHab(s, furia(s, s.ataque + 8));
      if (c.aturdido > 0) { d = div(d * (100 + cfg("combo_meteoros")), 100); log.push({ t: "combo", m: "Combo: los meteoros caen sobre una horda indefensa." }); }
      danarTodos(s, d, log);
      quemarHorda(s, (s.fragmento ? 3 : 2) + s.tal.a1acum, cfg("dur_quemado") + (s.fragmento ? 1 : 0), log);
      log.unshift({ t: "yo", m: `Lluvia de Meteoros: ${d} de dano a toda la horda, que arde x${c.queAcum}: ${c.queAcum * cfg("dano_quemado")} por turno.` });
      if (tieneRuna(s, "LEG_Mago")) { danarTodos(s, d, log); log.push({ t: "crit", m: "Cataclismo: una segunda lluvia de meteoros cae sobre la horda." }); }
    } else if (k === "Picaro") {
      const d = modHab(s, furia(s, s.ataque - 2));
      const robo = 15 * vivos(s).length;
      danarTodos(s, d, log);
      envenenarHorda(s, 2 + s.tal.a1acum, log);
      s.oro += robo;
      log.unshift({ t: "yo", m: `Danza de Dagas: ${d} a toda la horda, veneno x${c.venAcum} [${c.venAcum * cfg("dano_veneno")} por turno] y robas ${robo} de oro.` });
      if (s.fragmento) sangrarHorda(s, 4 + s.piso, log, "Fragmento: tus dagas abren heridas, la horda sangra {v} por acumulacion.");
    } else if (k === "Alquimista") frasco(s, opc[0] || "VEN", log);
    else if (k === "Nigromante") {
      const i = opc[0] === undefined || opc[0] === "ESQ" ? -1 : +opc[0];
      const alma = i >= 0 && i < s.almas.length ? s.almas.splice(i, 1)[0] : "ESQ";
      levantar(s, alma, log);
    } else if (k === "Cazadora") ponerTrampa(s, opc[0] || "CEPO", log);
    else if (k === "Runista") grabarRunaR(s, e, RUNAS_R[opc[0]] ? opc[0] : "F", log);
    else if (k === "Cantor") entonar(s, opc[0] || s.cancion, log);
  }

  /* Frasco: VEN [Acido, veneno], FUE [Brasa, fuego] o ESC [Escarcha] */
  const FRASCOS = { VEN: "Acido", FUE: "Brasa", ESC: "Escarcha" };
  function frasco(s, tipo, log) {
    const c = s.combate;
    if (!FRASCOS[tipo]) tipo = "VEN";
    const d = modHab(s, furia(s, div(s.ataque * cfg("frasco"), 100)));
    danarTodos(s, d, log);
    let n = 1 + s.tal.frasco2 + (s.habR >= 4 ? 1 : 0) + (s.fragmento ? 1 : 0);
    if (tipo === "ESC" && tieneRuna(s, "ESCAR")) n += 1;
    log.unshift({ t: "yo", m: `Frasco de ${FRASCOS[tipo]}: ${d} de dano a toda la horda.` });
    if (!vivos(s).length) return;
    if (tipo === "VEN") envenenarHorda(s, n, log, "La horda queda envenenada x{n}: {d} por turno.");
    else if (tipo === "FUE") quemarHorda(s, n, cfg("dur_quemado"), log, "La horda arde x{n}: {d} por turno.");
    else escarchar(s, n, log);
    if (enGrupo(s) && aliados(s).length) {
      aliados(s).forEach((i) => conHeroe(s, i, () => ganarEnergia(s, cfg("duo_frasco"))));
      log.push({ t: "combo", m: `Equipo: tus aliados aprovechan tu frasco: +${cfg("duo_frasco")} de energia.` });
    }
  }
  /* Quita los estados de la horda [el Catalizador]; con Reaccion en Cadena deja "queda" de cada uno */
  function gastarEstados(s, queda) {
    const c = s.combate;
    if (c.venAcum > 0) { c.venAcum = Math.min(queda, c.venAcum); if (!c.venAcum) c.veneno = 0; }
    if (c.queAcum > 0) { c.queAcum = Math.min(queda, c.queAcum); if (!c.queAcum) c.quemado = 0; }
    if (c.hielo > 0) { c.hielo = Math.min(queda, c.hielo); if (!c.hielo) c.hieloF = 0; }
  }
  function brebajeValido(s, id) {
    const b = BREBAJES.find((x) => x.id === (id || "FURIA"));
    return !!b && s.a2R >= b.rango;
  }
  function brebajesDisponibles(s) {
    return BREBAJES.map((b) => ({ ...b, ok: s.a2R >= b.rango, txt: textoBrebaje(b.id, Math.max(b.rango, s.a2R)) }));
  }
  /* Pocion de Campo del Alquimista: para ti o para un aliado [i], al que tambien puede levantar */
  function pocionCampo(s, i, log) {
    if (i !== activoDe(s)) {
      const h = heroeDe(s, i);
      const n = destilar(s, div(h.vidaMax * cfg("poc_campo"), 100));
      if (h.caido) {
        levantarHeroe(s, i, n);
        log.push({ t: "bien", m: `Le das la Pocion de Campo a ${h.nom} y se levanta con ${heroeDe(s, i).vida} HP.` });
      } else log.push({ t: "bien", m: `Le das la Pocion de Campo a ${h.nom}: recupera ${curarHeroe(s, i, n)} HP.` });
      return;
    }
    curar(s, destilar(s, div(s.vidaMax * cfg("poc_campo"), 100)), log, "Pocion de Campo");
  }

  /* ------------------------------------------------------------ v8.0: ACTIVA 2 */
  function habilidad2(s, e, log, opc = []) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a2R;
    c.a2Cd = Math.max(1, cfg("rec_a2") - (k === "Picaro" ? s.tal.a2cd : 0)) + 1;
    if (k === "Berserker") {
      const costo = costoTajo(s);
      s.vida -= costo;
      const d = modA(s, r, furia(s, div(s.ataque * cfg("tajo"), 100)));
      danarTodos(s, d, log);
      vivos(s).forEach((x) => sangrar(s, x, cfg("tajo_sangrado"), r >= 4 ? 2 : 1));
      log.unshift({ t: "yo", m: `Tajo Desgarrador: pagas ${costo} HP, golpeas a toda la horda por ${d} y la haces sangrar.` });
      if (c.sed > 0) curar(s, amplificar(s, div(d * cfg("sed"), 100)), log, "Sed de Sangre");
      return;
    }
    s.energia -= s.costoA2;
    if (k === "Guerrero") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("golpe_escudo"), 100)));
      const hecho = danar(s, e, d, log);
      const t = esJefe(e) ? 1 : 1 + (r >= 4 ? 1 : 0) + s.tal.desarme;
      if (e.hp > 0) e.desarme = Math.max(e.desarme, t);
      log.unshift({ t: "yo", m: `Golpe de Escudo: golpeas a ${e.nombre} por ${hecho}${e.hp > 0 ? ` y lo desarmas ${t} turno${t > 1 ? "s" : ""}` : ""}.`, obj: c.enemigos.indexOf(e) });
      efectosArma(s, e, hecho, log);
    } else if (k === "Mago") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("lanza"), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Lanza de Escarcha: atraviesas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      if (vivos(s).length) escarchar(s, r >= 4 ? 2 : 1, log);
    } else if (k === "Picaro") {
      if (c.venAcum > 0) { c.critSeguro = 1; log.push({ t: "combo", m: "Combo: el veneno abre la guardia, critico seguro." }); }
      let d = modA(s, r, div(s.ataque * cfg("punalada"), 100));
      d = critico(s, d, log);
      d = furia(s, d);
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Punalada: hundes la daga en ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    } else if (k === "Paladin") {
      const pctCura = cfg("luz_base") + r * cfg("luz_rango") + s.tal.a2pct;
      const j = masHerido(s);
      if (j !== activoDe(s)) {
        const h = heroeDe(s, j);
        const n = curarHeroe(s, j, amplificar(s, div(h.vidaMax * pctCura, 100)));
        log.unshift({ t: "yo", m: `Luz Sanadora: ${h.nom} recupera ${n} HP.` });
        conHeroe(s, j, () => {
          if (s.combate.venenoPj > 0) { s.combate.venenoPj = 0; s.combate.venPjAcum = 0; log.push({ t: "bien", m: "La luz le limpia el veneno." }); }
        });
      } else {
        log.unshift({ t: "yo", m: "Luz Sanadora: la luz te envuelve." });
        curar(s, amplificar(s, div(s.vidaMax * pctCura, 100)), log, "Luz Sanadora");
        if (c.venenoPj > 0) { c.venenoPj = 0; c.venPjAcum = 0; log.push({ t: "bien", m: "La luz te limpia el veneno." }); }
      }
    } else if (k === "Alquimista") brebaje(s, opc[0] || "FURIA", opc[1] === undefined || opc[1] === "yo" ? activoDe(s) : +opc[1], log);
    else if (k === "Nigromante") {
      const d = modA(s, r, furia(s, div(s.ataque * cfg("drenar"), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Drenar Vida: le arrancas ${hecho} de vida a ${e.nombre}.`, obj: c.enemigos.indexOf(e) });
      curar(s, amplificar(s, Math.max(1, div(hecho * (cfg("drenar_cura") + s.tal.drenaje), 100))), log, "Drenar Vida");
      c.espectros.forEach((x) => { x.t += 1; });
      if (c.espectros.length) log.push({ t: "bien", m: "Tu espectro se alimenta: dura 1 turno mas." });
      efectosArma(s, e, hecho, log);
    } else if (k === "Cazadora") {
      if (e.atrapado > 0 || e.marca > 0) { c.critSeguro = 1; log.push({ t: "combo", m: `Combo: ${e.nombre} no puede escapar, critico seguro.` }); }
      let d = modA(s, r, div(s.ataque * cfg("certero"), 100));
      d = critico(s, d, log, e);
      d = furia(s, d);
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Disparo Certero: atraviesas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    } else if (k === "Runista") conjuro(s, e, log);
    else if (k === "Cantor") {
      const d = modA(s, r, furia(s, div(s.ataque * (cfg("acorde") + c.ritmo * cfg("acorde_ritmo") + s.tal.acorde), 100)));
      const hecho = danar(s, e, d, log);
      log.unshift({ t: "yo", m: `Acorde Cortante: golpeas a ${e.nombre} por ${hecho}.`, obj: c.enemigos.indexOf(e) });
      sumarRitmo(s, 1);
      golpeDirecto(s, e, log);
      efectosArma(s, e, hecho, log);
    }
  }

  /* dest: indice del heroe que lo bebe [el activo = tu]. Con Mezcla Doble lo beben los dos. */
  function brebaje(s, tipo, dest, log) {
    const c = s.combate;
    const r = s.a2R;
    const b = BREBAJES.find((x) => x.id === tipo);
    const libres = aliados(s);
    const turnos = cfg("breb_turnos") + (s.tal.mezcla2 && !libres.length ? 2 : 0);
    const nuevo = () => ({ tipo, r, t: turnos });
    let aliado = dest !== activoDe(s) && libres.includes(dest) ? dest : -1;
    if (aliado < 0 && s.tal.mezcla2 && libres.length) {
      aliado = libres.find((i) => { const hb = combateDe(s, i).breb; return !(hb && hb.t > 0); });
      if (aliado === undefined) aliado = libres[0];
    }
    const paraMi = aliado < 0 || s.tal.mezcla2;
    if (paraMi) {
      c.breb = nuevo();
      if (c.venenoPj > 0 && c.venPjAcum > 0) {
        c.venPjAcum -= 1;
        if (!c.venPjAcum) c.venenoPj = 0;
        log.push({ t: "bien", m: "El brebaje te quita una acumulacion de veneno." });
      }
    }
    if (aliado >= 0) conHeroe(s, aliado, () => { s.combate.breb = nuevo(); });
    const otro = aliado >= 0 ? nombreDe(s, aliado) : "";
    const quien = paraMi && otro ? `tu y ${otro} bebeis` : otro ? `${otro} bebe` : "bebes";
    log.unshift({ t: "yo", m: `Brebaje: ${quien} ${b.nombre}, ${textoBrebaje(tipo, r)} durante ${turnos} turnos. No gastas el turno.` });
  }

  /* ------------------------------------------------------------ v8.0: ACTIVA 3 */
  function habilidad3(s, log, e = null, opc = []) {
    const c = s.combate;
    const k = s.clase;
    const r = s.a3R;
    c.a3Cd = cfg("rec_a3") + 1;
    s.energia -= s.costoA3;
    if (k === "Guerrero") {
      c.desafio = cfg("desafio_turnos") + 1;
      const p = cfg("desafio_base") + r * cfg("desafio_rango");
      log.unshift({ t: "yo", m: `Desafio: golpeas el escudo y retas a la horda. ${cfg("desafio_turnos")} turnos recibes ${p}% menos dano${enGrupo(s) ? " y todos te atacan a ti" : ""}.` });
    } else if (k === "Mago") {
      let t = 1 + div(r, 2) + s.tal.a3dur;
      if (hayJefe(s)) t = 1;
      c.hordaSil = Math.max(c.hordaSil, t);
      log.unshift({ t: "yo", m: `Silencio Arcano: la horda no podra usar habilidades durante ${t} turno${t > 1 ? "s" : ""}.` });
    } else if (k === "Picaro") {
      c.humo = cfg("humo_turnos") + 1;
      log.unshift({ t: "yo", m: `Bomba de Humo: la horda falla ${humoPct(s)}% de sus ataques durante ${cfg("humo_turnos")} turnos.` });
    } else if (k === "Paladin") {
      c.consagrar = cfg("consagrar_turnos") + s.tal.a3dur;
      log.unshift({ t: "yo", m: `Consagrar: el suelo arde de luz. La horda sufre ${consagrarDano(s)} cada turno durante ${c.consagrar} turnos.` });
    } else if (k === "Berserker") {
      c.rugido = cfg("rugido_turnos") + 1;
      const ira = cfg("rugido_ira") + s.tal.a3ira;
      s.energia = Math.min(s.energiaMax, s.energia + ira);
      log.unshift({ t: "yo", m: `Rugido de Sangre: la horda pega ${rugidoPct(s)}% menos ${cfg("rugido_turnos")} turnos y ganas ${ira} de Ira.` });
    } else if (k === "Cazadora") {
      const v = cfg("senal_base") + r * cfg("senal_rango");
      const t = cfg("senal_turnos") + s.tal.presa;
      vivos(s).forEach((x) => { x.marca = 0; });
      e.marca = t; e.marcaP = v; e.marcaPasa = !!s.tal.presa;
      log.unshift({ t: "yo", m: `Senal de Caza: marcas a ${e.nombre}. Recibe ${v}% mas de dano durante ${t} turnos. No gastas el turno.`, obj: c.enemigos.indexOf(e) });
    } else if (k === "Runista") {
      const q = opc[0] && s.tablilla.includes(opc[0]) ? opc[0] : s.tablilla[0];
      s.tablilla.splice(s.tablilla.indexOf(q), 1);
      trazarCirculo(s, q, cfg("circulo_turnos") + s.tal.circdur, log);
    } else if (k === "Cantor") {
      c.contra = cfg("contra_turnos") + 1;
      log.unshift({ t: "yo", m: `Contrapunto: rompes el paso de la horda, que pega ${contraPctDe(s)}% menos durante ${cfg("contra_turnos")} turnos.` });
      cadaHeroe(s, () => {
        const hc = s.combate;
        if (hc.venenoPj > 0) { hc.venenoPj = 0; hc.venPjAcum = 0; log.push({ t: "bien", m: "El contrapunto te limpia el veneno." }); }
      }, true);
    } else if (k === "Nigromante") {
      const esp = c.espectros[0];
      const d = furia(s, div(s.ataque * (cfg("estallido_base") + r * cfg("estallido_rango")), 100));
      finEspectro(s, esp, log, "estalla en una lluvia de huesos");
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Estallido de Huesos: ${esp.nom} explota y golpea a toda la horda por ${d}.` });
    } else if (k === "Alquimista") {
      const n = acumHorda(s);
      const d = danoCatal(s);
      const antes = vivos(s).length;
      gastarEstados(s, s.tal.cadena ? 1 : 0);
      fxTipo = "reaccion";
      danarTodos(s, d, log);
      fxTipo = null;
      log.unshift({ t: "yo", m: `Catalizador: ${n} acumulacion${n > 1 ? "es" : ""} estallan y hacen ${d} a cada enemigo.` });
      if (s.tal.cadena) log.push({ t: "combo", m: "Reaccion en Cadena: queda 1 acumulacion de cada estado." });
      const muertos = antes - vivos(s).length;
      if (muertos > 0 && tieneRuna(s, "LEG_Alquimista")) {
        ganarEnergia(s, muertos * cfg("transmutacion"));
        log.push({ t: "combo", m: `Transmutacion: recuperas ${muertos * cfg("transmutacion")} de energia.` });
      }
    }
  }
  const humoPct = (s) => cfg("humo_base") + s.a3R * cfg("humo_rango") + s.tal.a3pct;
  const consagrarDano = (s) => Math.max(1, div(s.ataque * (cfg("consagrar_base") + s.a3R * cfg("consagrar_rango")), 100));
  const rugidoPct = (s) => cfg("rugido_base") + s.a3R * cfg("rugido_rango");

  function definitiva(s, e, log) {
    const c = s.combate;
    const k = s.clase;
    if (k === "Guerrero") {
      c.furia = s.corona ? 6 : 4;
      const d = modDef(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Grito de Guerra: golpeas a toda la horda por ${d}. Tu dano sube x1.5 durante ${c.furia - 1} turnos.` });
      if (s.corona) curar(s, amplificar(s, div(s.vidaMax * 20, 100)), log, "Corona Runica");
    } else if (k === "Mago") {
      const d = modDef(s, div(s.ataque, 2));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Congelar: ${d} de dano a toda la horda.` });
      aturdirHorda(s, s.corona ? 3 : 2, true, log);
      if (pd(s) !== 5 && !hayJefe(s)) hechaHielo(s, log);
    } else if (k === "Paladin") {
      const d = modDef(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      let cura = div(div(s.vidaMax * cfg("juicio_cura"), 100) * (100 + (s.defR - 1) * cfg("def_por_rango")), 100);
      if (tieneRuna(s, "LEG_Paladin")) cura *= 2;
      log.unshift({ t: "yo", m: `Juicio Divino: la luz cae sobre la horda por ${d}.` });
      if (s.corona) aturdirHorda(s, 1, true, log);
      cura = amplificar(s, cura);
      curar(s, cura, log, "Juicio Divino");
    } else if (k === "Cazadora") campoMinado(s, log);
    else if (k === "Runista") palabraMontana(s, log);
    else if (k === "Cantor") granFinal(s, log);
    else if (k === "Nigromante") {
      mareaDeAlmas(s, log);
    } else if (k === "Alquimista") {
      let d = modDef(s, furia(s, div(s.ataque * cfg("mezcla"), 100)));
      if (s.tal.volatil) d = div(d * (100 + s.tal.volatil), 100);
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Gran Mezcla: vacias todos tus frascos sobre la horda, ${d} a cada enemigo.` });
      if (!vivos(s).length) return;
      envenenarHorda(s, 2, log);
      quemarHorda(s, 2, cfg("dur_quemado"), log);
      escarchar(s, 1, log);
      log.push({ t: "bien", m: `La horda queda envenenada x${c.venAcum} y ardiendo x${c.queAcum}.` });
      if (s.corona) aturdirHorda(s, 1, true, log);
    } else if (k === "Berserker") {
      c.sed = s.corona ? 6 : 4;
      const d = modDef(s, furia(s, s.ataque));
      danarTodos(s, d, log);
      log.unshift({ t: "yo", m: `Sed de Sangre: golpeas a toda la horda por ${d}. Te curas el 40% de tu dano durante 3 turnos.` });
    } else if (k === "Picaro") {
      let umbral = pd(s) === 5 || e.tipo === "J" || e.tipo === "W" ? 15 : 30;
      if (c.venAcum > 0) { umbral += cfg("combo_asesinato"); log.push({ t: "combo", m: "Combo: el veneno debilita a tu presa." }); }
      if (s.corona) umbral += 15;
      if (div(e.hp * 100, e.max) < umbral) {
        e.hp = 0;
        log.unshift({ t: "yo", m: `Asesinato: eliminas a ${e.nombre} de un solo golpe.` });
        if (!seLevanta(s, e, log)) alMorir(s, e, log);
        if (s.corona) { c.defCd = 1; log.push({ t: "combo", m: "Corona Runica: la muerte recarga tu Asesinato al instante." }); }
      } else {
        const r = danar(s, e, modDef(s, furia(s, s.ataque * 2)), log);
        log.unshift({ t: "yo", m: `Asesinato: ${e.nombre} resiste, pero recibe ${r}.` });
      }
    }
  }


  /* ------------------------------------------------------------ DESCRIPCIONES [0.11] */
  /* pieza: don | habilidad | hab2 | hab3 | pas | definitiva */
  function descripcion(s, pieza) {
    const i = INFO_CLASE[s.clase];
    const c = s.combate || {};
    const ener = s.clase === "Berserker" ? "ira" : "energia";
    const h = Object.fromEntries(habilidades(s).map((x) => [x.accion, x]));
    const base = {
      don: { tipo: "Don", nombre: i.don, texto: i.donTxt, rango: 0, max: 0, costo: "siempre activo", recarga: "" },
      habilidad: { tipo: "Activa 1", nombre: i.hab, texto: i.habTxt, rango: s.habR, max: 4 },
      hab2: { tipo: "Activa 2", nombre: i.a2, texto: i.a2Txt, rango: s.a2R, max: 4, recarga: `recarga ${cfg("rec_a2")} turnos` },
      hab3: { tipo: "Activa 3", nombre: i.a3, texto: i.a3Txt, rango: s.a3R, max: 4, recarga: `recarga ${cfg("rec_a3")} turnos` },
      pas: { tipo: "Pasiva", nombre: i.pas, texto: i.pasTxt, rango: s.pasR, max: 3, costo: "siempre activa", recarga: "" },
      definitiva: { tipo: "Definitiva", nombre: i.def, texto: i.defTxt, rango: s.defR, max: 3,
        recarga: `recarga ${Math.max(2, cfg("def_enfriamiento") - s.itm.reloj - s.tal.enfr)} turnos` },
    }[pieza];
    if (!base) return null;
    if (h[pieza]) Object.assign(base, { estado: h[pieza].estado, ok: h[pieza].ok, cd: h[pieza].cd });
    if (pieza === "habilidad") base.costo = s.clase === "Berserker" ? `${costoSalvaje(s)} de vida` : `${s.costoHab} de ${ener}`;
    if (pieza === "hab2") base.costo = s.clase === "Berserker" ? `${costoTajo(s)} de vida` : `${s.costoA2} de ${ener}${s.clase === "Alquimista" ? ", no gasta tu turno" : ""}`;
    if (pieza === "hab3") base.costo = s.costoA3 ? `${s.costoA3} de ${ener}${s.clase === "Cazadora" ? ", no gasta tu turno" : ""}` : "gratis";
    if (pieza === "definitiva") base.costo = `${s.costoDef} de ${ener}`;
    const extra = [];
    if (s.clase === "Nigromante" && (pieza === "habilidad" || pieza === "don" || pieza === "definitiva"))
      extra.push(s.almas.length ? `Tu saco: ${s.almas.map(nombreAlma).join(", ")}.` : "Tu saco esta vacio: levantarias un esqueleto comun.");
    if (s.clase === "Cazadora" && s.combate && (pieza === "habilidad" || pieza === "don" || pieza === "definitiva"))
      extra.push(c.trampas.length ? `En el suelo: ${c.trampas.map(nombreTrampa).join(", ")}.` : "No tienes trampas en el suelo.");
    if (s.clase === "Runista" && pieza !== "pas") {
      extra.push(s.tablilla.length ? `Tu tablilla: ${s.tablilla.map((x) => RUNAS_R[x]).join(", ")}.` : "Tu tablilla esta vacia.");
      if (pieza === "hab2" && s.tablilla.length >= 2) extra.push(`Ahora saldria ${CONJUROS[claveConjuro(s)].nombre}: ${CONJUROS[claveConjuro(s)].txt}.`);
    }
    if (s.clase === "Cantor" && s.combate) extra.push(`Suena ${nombreCancion(s.cancion)}, ${textoCancion(s, s.cancion)}. Ritmo ${c.ritmo} de ${cfg("ritmo_max")}.`);
    if (s.clase === "Alquimista" && pieza === "hab3" && s.combate) extra.push(acumHorda(s) ? `Ahora haria ${danoCatal(s)} a cada enemigo.` : "La horda no tiene estados para detonar.");
    if (pieza === "pas" && s.clase === "Picaro") extra.push(`Don y pasiva se suman: ${cfg("evasion_don") + s.tal.donpct}% de evitar golpes.`);
    base.extra = extra.join(" ");
    return base;
  }

  /* Objetos activos de la mochila. Devuelve "turno", "sin_turno" o "no" */
  function usarActivo(s, ranura, e, log) {
    const c = s.combate;
    const slot = s.inv[ranura];
    const o = slot && objeto(slot.cod);
    if (!o || o.tipo !== "A") { log.push({ t: "info", m: "Ese objeto no se puede usar." }); return "no"; }
    if (slot.cd > 0) { log.push({ t: "info", m: `${o.nombre} se esta recargando: faltan ${slot.cd} turnos.` }); return "no"; }
    const jefeVivo = vivos(s).some(esJefe);
    let sinTurno = false;
    switch (o.cod) {
      case "A_INMUNE": c.pjInmune = 1; log.push({ t: "yo", m: "Capa del Juramento: el proximo golpe enemigo no te tocara." }); break;
      case "A_CALIZ": log.push({ t: "yo", m: "Bebes del Caliz de Sangre." }); curar(s, div(s.vidaMax * 25, 100), log, "Caliz de Sangre"); break;
      case "A_BOMBA": {
        const d = cfg("bomba_obj_base") + cfg("bomba_obj_piso") * s.piso;
        danarTodos(s, d, log);
        log.unshift({ t: "yo", m: `Lanzas el Barril de Polvora: ${d} de dano a toda la horda.` });
        break;
      }
      case "A_PURGA": c.venenoPj = 0; c.venPjAcum = 0; ganarEnergia(s, 30); log.push({ t: "yo", m: "Frasco de Purificacion: el veneno desaparece y recuperas 30 de energia." }); break;
      case "A_SILENCIO": case "A_CAMPANARIO": {
        const t = o.cod === "A_SILENCIO" ? (jefeVivo ? 1 : cfg("sil_turnos")) : (jefeVivo ? 2 : 3);
        c.hordaSil = Math.max(c.hordaSil, t);
        log.push({ t: "yo", m: `${o.nombre}: la horda no usara habilidades por ${t} turno${t > 1 ? "s" : ""}.` });
        break;
      }
      case "A_DESARME": {
        const t = esJefe(e) ? 1 : cfg("desarme_turnos");
        e.desarme = Math.max(e.desarme, t);
        log.push({ t: "yo", m: `Garfio Desarmador: ${e.nombre} no atacara por ${t} turno${t > 1 ? "s" : ""}.` });
        break;
      }
      case "A_GARRA": vivos(s).forEach((x) => { x.desarme = Math.max(x.desarme, 1); }); log.push({ t: "yo", m: "Garra de Hierro: toda la horda pierde su proximo ataque." }); break;
      case "A_ESPEJO": c.espejo = cfg("espejo_pct"); log.push({ t: "yo", m: "Espejo de Plata: el proximo ataque de la horda le devolvera la mitad." }); break;
      case "A_REINA": c.espejo = 75; log.push({ t: "yo", m: "Espejo de la Reina: el proximo ataque de la horda le devolvera el 75%." }); break;
      case "A_TAMBOR": case "A_CLEPSIDRA":
        if (c.defCd <= 0) { log.push({ t: "info", m: "Tu definitiva no se esta recargando: guardas el objeto para despues." }); return "no"; }
        c.defCd = o.cod === "A_TAMBOR" ? Math.max(0, c.defCd - cfg("tambor_turnos")) : 0;
        log.push({ t: "yo", m: `${o.nombre}: tu definitiva se recarga antes [faltan ${c.defCd}]. No gastas el turno.` });
        sinTurno = true;
        break;
      default: log.push({ t: "info", m: "Ese objeto no se puede usar." }); return "no";
    }
    slot.cd = o.recarga + (sinTurno ? 0 : 1);
    return sinTurno ? "sin_turno" : "turno";
  }

  /* ------------------------------------------------------------ TURNO DE LA HORDA */
  function finTurnoJugador(s, log) {
    const c = s.combate;
    if (c.espectros && c.espectros.length) {
      turnoEspectros(s, log);
      if (!vivos(s).length) return victoria(s, log);
    }
    return pasarTurno(s, log);
  }
  /* 0.12: juegan los heroes en orden [0, 1, 2...]; cuando terminan todos, la horda */
  function pasarTurno(s, log) {
    const c = s.combate;
    const n = nGrupo(s);
    let i = (c.turnoDe || 0) + 1;
    while (i < n && heroeDe(s, i).caido) i++;
    if (i < n) return darTurno(s, i, log);
    const L0 = LOGH;
    LOGH = null;
    const r = restoTurno(s, log);
    LOGH = L0;
    if (r.fin || !s.combate) return r;
    return darTurno(s, vivosGrupo(s)[0] || 0, r.log || log);
  }
  function darTurno(s, i, log) {
    const c = s.combate;
    c.turnoDe = i;
    if (!enGrupo(s)) return { log, turnoDe: i };
    activar(s, i); if (c.abre) delete c.abre[i]; /* 0.40: su abertura duro una vuelta entera */
    c.idTurno = (c.idTurno || 0) + 1;
    return { log, turnoDe: i };
  }
  /* v8.1: los brebajes cuentan rondas completas [tu accion + la horda] */
  function restoTurno(s, log) {
    const r = restoRonda(s, log);
    if (s.combate) {
      cadaHeroe(s, () => {
        const c = s.combate;
        if (c.breb && c.breb.t > 0) c.breb.t -= 1;
        if (c.almaGrito > 0) c.almaGrito -= 1;
        if (c.almaGuardia > 0) c.almaGuardia -= 1;
        if (c.himnoFin > 0) c.himnoFin -= 1;
        if (c.circulo) { c.circulo.t -= 1; if (c.circulo.t <= 0) c.circulo = null; }
        if (s.clase === "Cantor" && !s.caido) sumarRitmo(s, 1 + (tieneRuna(s, "LEG_Cantor") && pct(cfg("coro")) ? 1 : 0));
        const fin = [];
        (c.espectros || []).forEach((x) => { x.t -= 1; if (x.t <= 0) fin.push(x); });
        fin.forEach((x) => finEspectro(s, x, r.log || log, "termina su tiempo y vuelve a la oscuridad"));
      });
    }
    return r;
  }
  /* Lo que le pasa a cada heroe al cerrar la ronda: recargas, energia y accesorios */
  function rondaHeroe(s, log) {
    const c = s.combate;
    c.pjSilencio = 0;
    if (c.olvido) { c.olvido.t -= 1; if (c.olvido.t <= 0) { c.olvido = null; log.push({ t: "bien", m: "Vuelves a recordar tu habilidad." }); } }
    if (c.seda > 0) { c.seda -= 1; if (!c.seda) log.push({ t: "bien", m: "La seda se deshace." }); }
    if (c.helado > 0) { c.helado -= 1; if (!c.helado) log.push({ t: "bien", m: "El hielo se quiebra y recuperas la fuerza." }); }
    if (c.furia > 0) c.furia -= 1;
    if (c.sed > 0) c.sed -= 1;
    if (c.defCd > 0) c.defCd -= 1;
    if (c.a2Cd > 0) c.a2Cd -= 1;
    if (c.a3Cd > 0) c.a3Cd -= 1;
    if (c.desafio > 0) c.desafio -= 1;
    if (c.humo > 0) c.humo -= 1;
    if (c.rugido > 0) c.rugido -= 1;
    if (c.contra > 0) c.contra -= 1;
    if (cancionEquipo(s, "FORJA")) ganarEnergia(s, cancionEquipo(s, "FORJA"));
    if (brebYo(s, "CLARIDAD")) ganarEnergia(s, s.clase === "Berserker" ? cfg("breb_claridad_ira") : brebYo(s, "CLARIDAD"));
    s.inv.forEach((slot) => { if (slot && slot.cd > 0) slot.cd -= 1; });
    if (s.clase === "Mago") ganarEnergia(s, cfg("mente_arcana"));
    if (rasgo(s, "ECO")) ganarEnergia(s, 8);
    // Accesorios que actuan cada 3 turnos
    if (c.turno % cfg("turnos_accesorio") === 0) {
      if (acc(s, "CREGEN") && s.vida < s.vidaMax) curar(s, acc(s, "CREGEN"), log, "Collar de Renovacion");
      if (acc(s, "RENERGIA") && s.energia < s.energiaMax) { ganarEnergia(s, acc(s, "RENERGIA")); log.push({ t: "bien", m: `Anillo de Energia: +${acc(s, "RENERGIA")} de energia.` }); }
    }
  }
  /* Despues de los golpes de la horda: quien llego a 0 HP. Devuelve un resultado si se acaba la pelea. */
  function revisarCaidas(s, log, bastion) {
    if (!enGrupo(s)) {
      const c = s.combate;
      if (bastion && s.vida <= 0 && s.clase === "Guerrero" && s.pasR >= 3 && c.bastion) {
        c.bastion = 0;
        s.vida = 1;
        log.push({ t: "bien", m: "Ultimo Bastion: te niegas a caer y quedas con 1 HP." });
      }
      return s.vida <= 0 ? derrota(s, log) : null;
    }
    cadaHeroe(s, () => { if (s.vida <= 0 && !s.caido) caer(s, log, bastion); });
    return vivosGrupo(s).length ? null : derrotaFinal(s, log);
  }
  /* El resto del turno: estados, veneno, horda y tu regeneracion */
  function restoRonda(s, log) {
    const c = s.combate;
    c.turno += 1; c.cierre = 1;
    if (jura(s, "RELOJ") && c.turno >= 4 && vivos(s).length) { /* c.turno = rondas jugadas: la 5a ya pega mas */
      vivos(s).forEach((e) => { if (e.atk0 === undefined) e.atk0 = e.atk; e.atk += Math.max(1, div(e.atk0 * 20, 100)); });
      if (c.turno === 4) log.push({ t: "malo", m: "La hora de Durgan: desde ahora la horda pega mas fuerte cada turno." });
    }
    cadaHeroe(s, () => rondaHeroe(s, log), true);
    if (c.inmuneAturdir > 0) c.inmuneAturdir -= 1;
    if (pd(s) === 5 && !c.furiaDragon && !c.puerta) {
      const d = c.enemigos[0];
      if (d.hp > 0 && d.hp <= div(d.max, 2)) {
        c.furiaDragon = 1;
        fxHorda(s, "furia", d, -1);
        d.atk = div(d.atk * 3, 2);
        log.push({ t: "jefe", m: `${dragonDe(s).corto} ruge enfurecido: su ataque sube a ${d.atk} y ya no puede ser aturdido.` });
      }
    }
    // Sangrado de cada enemigo: si no lo golpeaste este turno, pierde una acumulacion
    let hubo = 0;
    fxTipo = "sangrado";
    vivos(s).forEach((e) => {
      if (e.sang > 0) {
        hubo += danar(s, e, c.sangVal * e.sang, log, "estado");
        if (e.sangF) e.sangF = 0; else e.sang -= 1;
      }
    });
    fxTipo = null;
    if (hubo) log.push({ t: "bien", m: `Sangrado: la horda pierde ${hubo} HP en total.` });
    // Veneno y quemado sobre la horda, cada uno con sus acumulaciones
    if (c.veneno > 0 && c.venAcum > 0 && vivos(s).length) {
      const d = cfg("dano_veneno") * c.venAcum;
      fxTipo = "veneno";
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      fxTipo = null;
      log.push({ t: "bien", m: `Veneno x${c.venAcum}: ${d} de dano a cada enemigo.` });
      c.veneno -= 1;
      if (c.veneno === 0) c.venAcum = 0;
    }
    if (c.quemado > 0 && c.queAcum > 0 && vivos(s).length) {
      const d = rasgo(s, "AGUA") ? Math.max(1, div(cfg("dano_quemado") * c.queAcum, 2)) : cfg("dano_quemado") * c.queAcum;
      fxTipo = "fuego";
      vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
      fxTipo = null;
      log.push({ t: "bien", m: `Fuego x${c.queAcum}: ${d} de dano a cada enemigo.` });
      c.quemado -= 1;
      if (c.quemado === 0) c.queAcum = 0;
    }
    // Consagrar [Paladin]: dano de luz a toda la horda cada turno
    cadaHeroe(s, () => {
      const hc = s.combate;
      if (hc.consagrar > 0 && vivos(s).length) {
        const d = consagrarDano(s);
        fxTipo = "luz";
        vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
        fxTipo = null;
        log.push({ t: "bien", m: `Consagrar: ${d} de dano de luz a cada enemigo.` });
        hc.consagrar -= 1;
      }
    }, true);
    // Circulo de Fuego [Runista] y Requiem [Cantor]: dano a toda la horda cada turno
    cadaHeroe(s, () => {
      const hc = s.combate;
      const golpe = (d, tipo, m) => {
        if (d <= 0 || !vivos(s).length) return;
        fxTipo = tipo;
        vivos(s).forEach((e) => danar(s, e, d, log, "estado"));
        fxTipo = null;
        log.push({ t: "bien", m: `${m}: ${d} de dano a cada enemigo.` });
      };
      if (s.clase === "Runista") golpe(conEco(s, div(s.ataque * valorCirculo(s, hc, "F"), 100)), "fuego", "Circulo de Fuego");
      if (s.clase === "Cantor") golpe(div(s.ataque * cancionEquipo(s, "REQUIEM"), 100), "luz", "Requiem");
    }, true);
    lugarDelPiso(s, log);
    // Los atrapados se van soltando y la Senal de Caza se apaga
    c.enemigos.forEach((e) => {
      if (e.atrapado > 0) e.atrapado -= 1;
      if (e.libre > 0) e.libre -= 1;
      if (e.marca > 0) e.marca -= 1;
    });
    // La escarcha baja si no la renuevas; el hielo roto dura tu siguiente accion
    if (c.hieloF) c.hieloF -= 1; else if (c.hielo > 0) c.hielo -= 1;
    if (c.hieloRoto > 0) c.hieloRoto -= 1;
    if (!vivos(s).length) return victoria(s, log);
    if (c.runaTurnos > 0) {
      if (c.runa === "REGEN") {
        cadaHeroe(s, () => {
          curar(s, div(s.vidaMax * cfg("runa_regen_pct"), 100), log, "Runa de Regeneracion");
          ganarEnergia(s, 10);
        }, true);
      }
      c.runaTurnos -= 1;
    }
    if (c.invisible) {
      c.invisible = 0;
      log.push({ t: "bien", m: "Runa de Invisibilidad: los enemigos te buscan sin encontrarte y pierden su turno." });
      cadaHeroe(s, () => tickJugador(s, log), true);
      return revisarCaidas(s, log, false) || { log };
    }
    if (c.aturdido > 0) {
      c.aturdido -= 1;
      if (c.aturdido === 0) c.inmuneAturdir = cfg("inmune_aturdir");
      vivos(s).forEach((e) => { e.estados.apunta = 0; e.estados.guardia = 0; });
      log.push({ t: "bien", m: "La horda esta aturdida y pierde su turno." });
      cadaHeroe(s, () => tickJugador(s, log), true);
      return revisarCaidas(s, log, false) || { log };
    }
    if (c.susto) { /* 0.57: cayo el capitan */
      c.susto = 0; vivos(s).forEach((e) => { e.estados.apunta = 0; e.estados.guardia = 0; }); if (c.hordaSil > 0) c.hordaSil -= 1;
      log.push({ t: "bien", m: "Sin capitán, la horda duda y pierde su turno." }); cadaHeroe(s, () => tickJugador(s, log), true); return revisarCaidas(s, log, false) || { log };
    }
    // Trampas de la Cazadora: salta una por turno, la mas vieja, antes de que la horda ataque
    cadaHeroe(s, () => { const hc = s.combate; if (hc.trampas.length && vivos(s).length) saltarTrampa(s, hc.trampas.shift(), log); }, true);
    if (!vivos(s).length) return victoria(s, log);
    turnoHorda(s, log);
    c.senuelo = 0;
    if (c.abrojos > 0) c.abrojos -= 1;
    const fin = revisarCaidas(s, log, true);
    if (fin) return fin;
    if (!vivos(s).length) return victoria(s, log);
    return { log };
  }

  function tickJugador(s, log) {
    const c = s.combate;
    if (s.vida <= 0) return;
    if (s.clase === "Paladin" && s.pasR > 0 && s.vida < s.vidaMax) curar(s, pasiva(s, "fe"), log, "Fe");
    if (s.itm.regen && s.vida < s.vidaMax) curar(s, s.itm.regen, log, "Corazon Latente");
    if (s.vida < s.vidaMax && cancionEquipo(s, "BALADA")) curar(s, div(s.vidaMax * cancionEquipo(s, "BALADA"), 100), log, "Balada del Hogar");
    if (brebYo(s, "TONICO") && s.vida < s.vidaMax) curar(s, div(s.vidaMax * brebYo(s, "TONICO"), 100), log, "Tonico Vital");
    if (armadura(s, "pechera", "REGEN") && s.vida < s.vidaMax) curar(s, armadura(s, "pechera", "REGEN"), log, "Regeneracion");
    if (c.venenoPj > 0) {
      const n = Math.max(1, c.venPjAcum || 0);
      const d = cfg("veneno_jugador") * n;
      c.venenoPj -= 1;
      if (c.venenoPj === 0) c.venPjAcum = 0;
      s.vida -= d; haz(s).recibido += d; anotaVida(s, -d);
      log.push({ t: "malo", m: `El veneno x${n} te quita ${d} HP.`, pj: d });
    }
  }

  function golpearJugador(s, dano, log, texto) {
    const c = s.combate;
    dano = reducirDano(s, dano, log);
    if (dano <= 0) return 0;
    s.vida -= dano; haz(s).recibido += dano; anotaVida(s, -dano);
    log.push({ t: "dano", m: texto.replace("{d}", dano), pj: dano });
    const espinas = armadura(s, "pechera", "ESPINAS");
    if (espinas) { danarTodos(s, espinas, log, "estado"); log.push({ t: "bien", m: `Tu armadura de Espinas devuelve ${espinas} a cada enemigo.` }); }
    if (c.espejo) {
      const refl = Math.max(1, div(dano * c.espejo, 100));
      c.espejo = 0;
      danarTodos(s, refl, log, "estado");
      log.push({ t: "bien", m: `El espejo devuelve ${refl} de dano a cada enemigo.` });
    }
    if (s.clase === "Berserker") ganarEnergia(s, Math.max(1, div(dano * cfg("ira_por_dano"), 100)));
    return dano;
  }

  /* La horda se cansa: % que curan los enemigos segun el turno [evita peleas sin fin] */
  function factorCuracion(s, log) {
    const c = s.combate;
    if (c.turno >= cfg("cansancio_total")) {
      if (!c.avisoCansancio2) { c.avisoCansancio2 = 1; log.push({ t: "bien", m: "La horda esta agotada: ya no puede curarse." }); }
      return 0;
    }
    if (c.turno >= cfg("cansancio_mitad")) {
      if (!c.avisoCansancio1) { c.avisoCansancio1 = 1; log.push({ t: "bien", m: "La horda se cansa: desde ahora sus curaciones curan la mitad." }); }
      return 50;
    }
    return 100;
  }

  /* 0.12: a quien ataca cada enemigo. Con Desafio, al Guerrero; si hay espectros, a veces al espectro;
     si no, a un heroe al azar de los que siguen en pie [en solitario, siempre a ti]. */
  function blancoHorda(s, conEspectro = true) {
    const v = vivosGrupo(s);
    const reto = v.find((i) => combateDe(s, i).desafio > 0);
    if (reto !== undefined) return reto;
    if (conEspectro && enAlguno(s, (hc) => (hc.espectros || []).length > 0) && pct(cfg("esp_blanco"))) return "esp";
    return v.length === 1 ? v[0] : v[azar(v.length)];
  }
  /* En grupos grandes cada enemigo golpea a varios heroes distintos [ESCALA_GRUPO.golpes].
     Con Desafio todos van al Guerrero, una vez. */
  function blancosHorda(s, conEspectro = true) {
    if (s.combate.senuelo) return ["sen"];
    const v = vivosGrupo(s);
    const k = Math.min(ESCALA_GRUPO.golpes[nGrupo(s) - 1] || 1, v.length);
    if (k <= 1) return [blancoHorda(s, conEspectro)];
    const reto = v.find((i) => combateDe(s, i).desafio > 0);
    if (reto !== undefined) return [reto];
    const hayEsp = conEspectro && enAlguno(s, (hc) => (hc.espectros || []).length > 0);
    const libres = v.slice();
    const r = [];
    for (let n = 0; n < k; n++) {
      if (hayEsp && !r.includes("esp") && pct(cfg("esp_blanco"))) { r.push("esp"); continue; }
      r.push(libres.splice(azar(libres.length), 1)[0]);
    }
    return r;
  }
  const humoPctDe = (h) => cfg("humo_base") + h.a3R * cfg("humo_rango") + h.tal.a3pct;
  const rugidoPctDe = (h) => cfg("rugido_base") + h.a3R * cfg("rugido_rango");

  /* El senuelo recibio los golpes: devuelve una parte a toda la horda */
  function romperSenuelo(s, dano, log) {
    const d = div(dano * cfg("senuelo"), 100);
    if (d <= 0) { log.push({ t: "bien", m: "El senuelo aguanta de pie: nadie lo toco." }); return; }
    log.push({ t: "bien", m: `El senuelo recibe ${dano} de dano en tu lugar y le devuelve ${d} a cada enemigo.` });
    danarTodos(s, d, log, "estado");
  }
  function turnoHorda(s, log) {
    const c = s.combate;
    const p = datosPiso(s);
    if (s.combate.puerta) return turnoPuerta(s, log);
    if (pd(s) === 5) return turnoDragon(s, log);
    const sil = c.hordaSil > 0;
    const n = nGrupo(s);
    const golpes = Array.from({ length: n }, () => ({ fis: 0, arq: 0, bomba: 0 }));
    let eDano = 0, sDano = 0;
    // Bomba de Humo [Picaro]: protege a todo el grupo
    const humo = mejorDe(s, (hc, h) => (hc.humo > 0 ? humoPctDe(h) : 0));
    let fis = 0, arq = 0, nBase = 0, nCham = 0, cargado = 0;
    const unEnemigo = (e) => {
      e.turnos += 1;
      const mazo = e.rey === "COLOSO" && c.mazo; if (mazo) c.mazo = 0;
      const salta = e.gua === "CAVADOR" && c.hondo; if (salta) c.hondo = 0; if (e.gua === "CUARZO") c.reina = 0;
      if (e.desarme > 0) {
        e.desarme -= 1;
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} esta desarmado y no ataca.` });
        return;
      }
      if (e.atrapado > 0) {
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} esta atrapado y no ataca.` });
        return;
      }
      // Bomba de Humo [Picaro]: el enemigo puede fallar entre el humo
      if (humo > 0 && e.tipo !== "R" && pct(humo)) {
        if (e.tipo === "B") nBase += 1;
        if (e.tipo === "C") nCham += 1;
        log.push({ t: "bien", m: `${e.nombre} ataca a ciegas entre el humo y falla.` });
        return;
      }
      if (salta) { /* sale de abajo: todo el golpe para el marcado; si ya cayo, para otro */
        const v = vivosGrupo(s), i = v.includes(c.marcado) ? c.marcado : v[azar(v.length)]; fxHorda(s, "salta", e, i); golpes[i].fis += div(e.atk * SALTO, 100); fallar(s, i, log);
        log.push({ t: "malo", m: `Grumm sale de abajo con las garras por delante${enGrupo(s) ? `, justo donde está ${nombreDe(s, i)}` : ""}.` }); return;
      }
      if (mazo) { /* los dos puños: a todo el grupo y a los espectros; la armadura si cuenta */
        const d = div(e.atk * MAZO, 100); fxHorda(s, "mazo", e, -1); log.push({ t: "malo", m: "El Coloso descarga los dos puños: el piso entero salta." });
        vivosGrupo(s).forEach((i) => { golpes[i].fis += d; fallar(s, i, log); }); if (enAlguno(s, (hc) => (hc.espectros || []).length > 0)) eDano += d; return;
      }
      if (e.tipo === "A") {
        if (e.estados.apunta) { arq += e.atk * 2; cargado = 1; e.estados.apunta = 0; log.push({ t: "enemigo", m: `${e.nombre} suelta su tiro cargado.` }); }
        else if (pct(cfg("prob_apuntar"))) { e.estados.apunta = 1; fxHorda(s, "apunta", e, -1); log.push({ t: "enemigo", m: `${e.nombre} tensa el arco y apunta.` }); }
        else arq += e.atk;
        return;
      }
      if (e.tipo === "R") {
        const j = alAzarGrupo(s);
        conHeroe(s, j, () => {
          const robo = Math.min(s.oro, 5 + s.piso * 3);
          s.oro -= robo; e.botin += robo;
          if (robo) fxHorda(s, "roba", e, j, { d: robo });
          if (enGrupo(s)) { e.botinH = e.botinH || {}; e.botinH[j] = (e.botinH[j] || 0) + robo; }
          if (robo) log.push({ t: "malo", m: `El Ladron te roba ${robo} de oro.` });
        });
        if (e.turnos >= cfg("ladron_turnos")) {
          e.hp = 0;
          fxHorda(s, "huye", e, -1);
          e.huyo = 1; log.push({ t: "malo", m: `El Ladron huye con ${e.botin} de oro.` });
          return;
        }
      }
      if (e.tipo === "B") nBase += 1;
      if (e.tipo === "C") nCham += 1;
      if (e.estados.guardia) e.estados.guardia = 0;
      fis += e.atk;
    };
    const rabia = rabiaDe(s), dura = esDura(s);
    if (rabia > (c.rabia || 0) && vivos(s).length) log.push({ t: "malo", m: `La horda ve caer a los suyos y entra en rabia: pega ${rabia}% mas fuerte.` });
    c.rabia = rabia;
    vivos(s).forEach((e) => {
      const f0 = fis, a0 = arq;
      cargado = 0;
      unEnemigo(e);
      if (fis !== f0 || arq !== a0) {
        const rab = 100 + rabia + masPorTactica(s, e), df = div((fis - f0) * rab, 100), da = div((arq - a0) * rab, 100);
        fis = f0; arq = a0;
        blancosHorda(s).forEach((b) => {
          fxHorda(s, "ataca", e, b, cargado ? { c: 1 } : null);
          if (b === "sen") sDano += df + da;
          else if (b === "esp") eDano += df + da;
          else { golpes[b].fis += df; golpes[b].arq += da; }
        });
      }
    });
    if (!sil && pd(s) === 1 && nBase && pct(cfg("prob_bomba"))) {
      const b = cfg("bomba_base") + s.piso * 2;
      const j = blancoHorda(s, false);
      fxHorda(s, "bomba", vivos(s).find((e) => e.tipo === "B"), c.senuelo ? "sen" : j);
      if (c.senuelo) { sDano += b; log.push({ t: "enemigo", m: "Un Goblin le tira una bomba casera al senuelo." }); }
      else golpes[j].bomba += b;
      if (!c.senuelo) conHeroe(s, j, () => log.push({ t: "enemigo", m: `Un Goblin lanza una bomba casera: ${b} de dano que ignora tu DEF.` }));
    }
    if (!sil && pd(s) === 3 && nBase) {
      if (c.gritoTurnos > 0) { golpes.forEach((g) => { g.fis = div(g.fis * (100 + cfg("grito_bono")), 100); }); c.gritoTurnos -= 1; }
      c.gritoCont += 1;
      const fase = c.gritoCont % cfg("grito_ciclo");
      if (fase === cfg("grito_ciclo") - 1) { fxHorda(s, "pecho", vivos(s).find((e) => e.tipo === "B"), -1); log.push({ t: "enemigo", m: "Los Orcos se golpean el pecho: el proximo turno gritaran." }); }
      if (fase === 0) { c.gritoTurnos = cfg("grito_turnos"); fxHorda(s, "grito", vivos(s).find((e) => e.tipo === "B"), -1); log.push({ t: "enemigo", m: "GRITO DE GUERRA ORCO: pegan 30% mas fuerte 2 turnos." }); }
    }
    // Rugido de Sangre [Berserker]: la horda pega menos a todo el grupo
    const rug = mejorDe(s, (hc, h) => (hc.rugido > 0 ? rugidoPctDe(h) : 0));
    if (rug > 0) golpes.forEach((g) => { g.fis = div(g.fis * (100 - rug), 100); g.arq = div(g.arq * (100 - rug), 100); });
    // Contrapunto, final del Himno y Abrojos: la horda pega menos
    const mh = menosHorda(s);
    [mh.m, mh.ab].forEach((q) => { if (q > 0) { golpes.forEach((g) => { g.fis = div(g.fis * (100 - q), 100); g.arq = div(g.arq * (100 - q), 100); }); eDano = div(eDano * (100 - q), 100); } });
    // Escarcha: cada acumulacion resta dano a toda la horda
    if (c.hielo > 0) {
      const f = 100 - c.hielo * cfg("hielo_red");
      golpes.forEach((g) => { g.fis = div(g.fis * f, 100); g.arq = div(g.arq * f, 100); });
    }
    if (eDano > 0) {
      if (rug > 0) eDano = div(eDano * (100 - rug), 100);
      if (c.hielo > 0) eDano = div(eDano * (100 - c.hielo * cfg("hielo_red")), 100);
      const dueno = vivosGrupo(s).find((i) => (combateDe(s, i).espectros || []).length);
      if (dueno !== undefined) conHeroe(s, dueno, () => golpearEspectro(s, eDano, log));
    }
    if (c.senuelo) romperSenuelo(s, sDano, log);
    golpes.forEach((g, i) => {
      if (!(g.fis > 0 || g.arq > 0 || g.bomba > 0)) return;
      conHeroe(s, i, () => {
        let dano = 0;
        const filo = dura ? div(g.fis * dura.filo, 100) : 0;
        if (g.fis > 0) dano = Math.max(2, g.fis - filo - s.defensa) + filo;
        dano += g.arq + g.bomba;
        if (dano > 0) golpearJugador(s, dano, log, "La horda te golpea: pierdes {d} HP.");
      });
    });
    // Elites vampiricas se curan con lo que golpean
    const fc = factorCuracion(s, log);
    vivos(s).forEach((e) => {
      const cura = div(e.atk * fc, 100);
      if (e.afijo === "VAMPE" && e.desarme <= 0 && e.hp < e.max && cura > 0) { e.hp = Math.min(e.max, e.hp + cura); log.push({ t: "enemigo", m: `${e.nombre} bebe tu sangre y se cura ${cura} HP.` }); }
    });
    if (sil) {
      log.push({ t: "bien", m: "La horda esta silenciada: no usa sus habilidades." });
    } else {
      const curaCham = div((p.cura_esp || 0) * nCham * fc, 100);
      if (nCham && curaCham > 0) {
        const cura = curaCham;
        vivos(s).forEach((e) => { e.hp = Math.min(e.max, e.hp + cura); });
        fxHorda(s, "cura", vivos(s).find((e) => e.tipo === "C"), -1);
        log.push({ t: "enemigo", m: `El Chaman cura ${cura} HP a cada enemigo.` });
        if ((c.venAcum > 0 || c.queAcum > 0) && pct(cfg("prob_limpiar"))) {
          const q = cfg("chaman_limpia");
          c.venAcum = Math.max(0, c.venAcum - q); c.queAcum = Math.max(0, c.queAcum - q);
          if (!c.venAcum) c.veneno = 0;
          if (!c.queAcum) c.quemado = 0;
          log.push({ t: "enemigo", m: `El Chaman purifica a la horda: quita ${q} acumulaciones de veneno y de fuego.` });
        }
      }
      if (nCham && pd(s) >= 3) intentarSilencio(s, log);
      c.enemigos.filter((e) => e.hp > 0 && e.tipo === "N").forEach((nigro) => {
        const muerto = c.enemigos.find((e) => e.hp <= 0 && !e.revivido && e.tipo !== "N" && e.tipo !== "R");
        if (muerto && pct(cfg("prob_revivir"))) {
          muerto.revivido = true;
          muerto.hp = div(muerto.max, 2);
          fxHorda(s, "revive", nigro, c.enemigos.indexOf(muerto));
          log.push({ t: "enemigo", m: `El Nigromante levanta a ${muerto.nombre} con media vida.` });
        }
      });
      const rey = c.enemigos.find((e) => e.tipo === "J" && e.hp > 0);
      if (rey) turnoRey(s, rey, p, log);
      if (p.hab_piso === "V" && nBase && pct(cfg("prob_envenenar"))) {
        conHeroe(s, alAzarGrupo(s), () => {
          const hc = s.combate;
          if (armadura(s, "botas", "INMUNE") || s.itm.claro) log.push({ t: "info", m: `Un ${p.tipo_en} intenta envenenarte, pero estas protegido.` });
          else {
            hc.venPjAcum = Math.min(cfg("tope_veneno_pj"), (hc.venPjAcum || 0) + 1);
            hc.venenoPj = 3;
            fxHorda(s, "envenena", vivos(s).find((e) => e.tipo === "B"), activoDe(s));
            log.push({ t: "malo", m: `Un ${p.tipo_en} te envenena [x${hc.venPjAcum}]: pierdes ${hc.venPjAcum * cfg("veneno_jugador")} HP por turno durante 3 turnos.` });
          }
        });
      }
      if (p.hab_piso === "T" && nBase) {
        if (c.aturdirCd > 0) c.aturdirCd -= 1;
        else if (pct(cfg("prob_aturdir"))) {
          conHeroe(s, alAzarGrupo(s), () => {
            if (s.clase === "Berserker") log.push({ t: "info", m: "Intentan aturdirte, pero eres Imparable." });
            else if (armadura(s, "casco", "LUCIDEZ")) log.push({ t: "info", m: "Intentan aturdirte, pero tu casco te mantiene lucido." });
            else { s.combate.pjAturdido = 1; c.aturdirCd = 3; fxHorda(s, "escudo", vivos(s).find((e) => e.tipo === "B"), activoDe(s)); log.push({ t: "malo", m: `Un ${p.tipo_en} te golpea con el escudo: quedas aturdido 1 turno.` }); }
          });
        }
      }
    }
    const deCueva = c.extra === "guardian" && vivos(s).find((e) => e.tipo === "W");
    if (!sil && deCueva && deCueva.gua && deCueva.gua !== "GUARDIAN") turnoCueva(s, deCueva, log);
    else if (!sil && c.extra === "guardian" && vivos(s).length) {
      conHeroe(s, alAzarGrupo(s), () => {
        if (s.combate.pjAturdido || !pct(cfg("prob_golpe_guardian"))) return;
        if (armadura(s, "casco", "LUCIDEZ")) log.push({ t: "info", m: "El Guardian te barre con la cola, pero tu casco te mantiene lucido." });
        else if (s.clase === "Berserker") log.push({ t: "info", m: "El Guardian te barre con la cola, pero eres Imparable." });
        else { s.combate.pjAturdido = 1; fxHorda(s, "cola", vivos(s).find((e) => e.tipo === "W"), activoDe(s)); log.push({ t: "malo", m: "El Guardian te golpea con la cola: quedas aturdido 1 turno." }); }
      });
    }
    if (c.hordaSil > 0) c.hordaSil -= 1;
    cadaHeroe(s, () => tickJugador(s, log), true);
  }

  /* Chamanes desde el piso 3 [:intentar_silencio del .bat]: un heroe se queda un turno sin habilidades ni definitiva */
  function intentarSilencio(s, log) {
    if (!pct(cfg("prob_silencio"))) return;
    conHeroe(s, alAzarGrupo(s), () => {
      if (armadura(s, "casco", "LUCIDEZ")) log.push({ t: "info", m: "El Chaman intenta silenciarte, pero tu casco te mantiene lucido." });
      else if (s.itm.claro) log.push({ t: "info", m: "El Chaman intenta silenciarte, pero tu Sello de Claridad lo impide." });
      else {
        s.combate.pjSilencio = 1;
        fxHorda(s, "silencia", vivos(s).find((e) => e.tipo === "C"), activoDe(s));
        log.push({ t: "malo", m: "El Chaman lanza SILENCIO: tu proximo turno no podras usar habilidades." });
      }
    });
  }

  /* ------------------------------------------------------------ LA ULTIMA PUERTA [0.31, igual que el .bat v8.4]
   * El Que Espera Abajo tiene 3 fases. Su vida no baja de 66% ni de 33%, ni llega a 0, hasta dibujar los trazos de la runa de Thrain
   * de esa fase [1, 3 y 5 en total]. Cada ronda la runa pide GOLPE [Atacar], ARTE [una habilidad] o TEMPLE [esquivar con exito]. */
  const PEDIDOS = { GOLPE: "Golpe", ARTE: "Arte", TEMPLE: "Temple" }, TRAZOS = [0, 1, 3, 5], SUELOS = [0, 66, 33, 0];
  const PUERTA_GRUPO = { vida: [100, 130, 160, 190, 230], atk: [100, 125, 145, 165, 190] }; /* un grupo que llega aqui ya vence casi todo: sube mas que una horda normal */
  const jefePuerta = (s) => (s.combate && s.combate.puerta ? s.combate.enemigos[0] : null);
  const sueloPuerta = (s, e) => { const q = s.combate && s.combate.puerta; if (!q || e.tipo !== "Q") return 0; return q.fase === 3 ? (q.trazos >= TRAZOS[3] ? 0 : 1) : div(e.max * SUELOS[q.fase], 100); };
  function pedirTrazo(q) { const l = Object.keys(PEDIDOS).filter((k) => k !== q.pide); q.pide = elegir(l); }
  function trazar(s, que, log) {
    const q = s.combate && s.combate.puerta; if (!q || q.hecho || q.pide !== que || q.trazos >= TRAZOS[q.fase]) return;
    q.trazos += 1; q.hecho = 1; q.espera = 0; fxHorda(s, "trazo", s.combate.enemigos[0], activoDe(s), { n: q.trazos });
    log.push({ t: "combo", m: q.trazos >= 5 ? "La runa de Thrain queda completa. Ahora si puede cerrarse la puerta." : `Dibujas un trazo de la runa de Thrain: ${q.trazos} de 5.` });
    /* cada trazo libera a un soldado de Valdren que el habia hecho olvidar: el Nigromante guarda su alma */
    cadaHeroe(s, () => { if (s.clase === "Nigromante" && s.almas.length < maxAlmas(s)) { s.almas.push("B4"); log.push({ t: "bien", m: "El trazo libera un alma olvidada, y viene a tu saco." }); } }, true);
    /* cada trazo lo quema: asi la runa pesa igual para la clase que pega mucho y para la que pega poco */
    const e = s.combate.enemigos[0], d = Math.min(e.hp - Math.max(1, sueloPuerta(s, e)), div(e.max * cfg("puerta_trazo"), 100)); if (d > 0) { fxTipo = "luz"; danar(s, e, d, log, "estado"); fxTipo = null; log.push({ t: "bien", m: `El trazo arde en la oscuridad y le quita ${d}.` }); } else pasarFase(s, log);
  }
  function pasarFase(s, log) {
    const q = s.combate.puerta, e = s.combate.enemigos[0]; if (q.fase === 3 || q.trazos < TRAZOS[q.fase] || e.hp <= 0 || e.hp > div(e.max * SUELOS[q.fase], 100)) return;
    q.fase += 1; q.tj = 0; s.combate.cargando = 0; fxHorda(s, "fase", e, -1, { n: q.fase });
    log.push({ t: "jefe", m: q.fase === 2 ? "La oscuridad se cierra sobre ti. Una voz de mujer pregunta: \"Nell, eres tu?\"" : "La puerta se abre de par en par. El Que Espera Abajo ya no quiere esperar." });
  }
  function nuevaPuerta(s) {
    const pr = div(presionAbismo(s.piso) * 100, presionAbismo(cfg("puerta_piso"))), m = multDif(s).enemigo, g = nGrupo(s) - 1, n = (v, q) => div(div(div(v * pr, 100) * m, 100) * PUERTA_GRUPO[q][g], 100), hp = n(cfg("puerta_vida"), "vida");
    return { tipo: "Q", nombre: "El Que Espera Abajo", hp, max: hp, atk: n(cfg("puerta_atk"), "atk"), spr: "Q", estados: {}, turnos: 0, desarme: 0, sang: 0, sangF: 0, afijo: null };
  }
  function llamarEco(s, log) {
    const c = s.combate, d = c.enemigos[0], k = ["J", "W", "D"][azar(3)], R = REYES[(s.reyes || []).slice(-1)[0]] || REYES.GORRASH, G = CUEVAS[(s.cuevas || []).slice(-1)[0]] || CUEVAS.GUARDIAN, hp = Math.max(1, div(d.max * cfg("puerta_eco_vida"), 100));
    const e = { tipo: "Z", eco: k === "J" ? R.alma : k === "W" ? G.alma : k, nombre: { J: `Eco de ${R.corto}`.replace("de el ", "del "), W: G === CUEVAS.GUARDIAN ? "Eco del Guardian" : `Eco de ${G.corto}`, D: "Eco de Ashkar" }[k], hp, max: hp, atk: div(d.atk * cfg("puerta_eco_atk"), 100), spr: { J: R.spr, W: G.spr, D: "D" }[k], estados: {}, turnos: 0, desarme: 0, sang: 0, sangF: 0, afijo: null };
    c.enemigos = [d, ...c.enemigos.slice(1).filter((x) => x.hp > 0), e]; fxHorda(s, "eco", e, -1); log.push({ t: "jefe", m: `Algo que ya venciste vuelve a levantarse: ${e.nombre}.` });
  }
  function olvidar(s, log) {
    const c = s.combate, d = c.enemigos[0];
    conHeroe(s, alAzarGrupo(s), () => {
      const hc = s.combate, l = [["habilidad", "hab"], s.a2R > 0 && ["hab2", "a2"], s.a3R > 0 && ["hab3", "a3"]].filter(Boolean), [a, n] = l[azar(l.length)];
      fxHorda(s, "olvido", d, activoDe(s));
      if (armadura(s, "casco", "LUCIDEZ")) { log.push({ t: "info", m: "Intenta borrarte un recuerdo, pero tu casco te mantiene lucido." }); return; }
      if (s.itm.claro) { log.push({ t: "info", m: "Intenta borrarte un recuerdo, pero tu Sello de Claridad lo impide." }); return; }
      hc.olvido = { a, t: cfg("puerta_olvido") }; log.push({ t: "malo", m: `Olvidas como se hace: ${INFO_CLASE[s.clase][n]} [${cfg("puerta_olvido")} turnos].` });
    });
  }
  function turnoPuerta(s, log) {
    const c = s.combate, d = c.enemigos[0], q = c.puerta, sil = c.hordaSil > 0, ecos = vivos(s).filter((e) => e.tipo === "Z"); if (c.hordaSil > 0) c.hordaSil -= 1;
    const mano = (e, pct_, txt) => {
      if (e.desarme > 0) { e.desarme -= 1; log.push({ t: "bien", m: `${e.nombre} esta desarmado y no ataca.` }); return; } if (e.atrapado > 0) { log.push({ t: "bien", m: `${e.nombre} esta atrapado y no ataca.` }); return; }
      const mh = menosHorda(s), atk = div(div(div(e.atk * pct_, 100) * (100 - mh.m), 100) * (100 - mh.ab), 100);
      if (c.senuelo) { fxHorda(s, "ataca", e, "sen"); romperSenuelo(s, div(atk, 2), log); const j = alAzarGrupo(s); conHeroe(s, j, () => golpearJugador(s, Math.max(2, div(atk, 2) - div(s.defensa, 2)), log, "No se deja enganar del todo: la otra mitad del golpe te quita {d} HP.")); return; }
      (e.tipo === "Q" ? blancosHorda(s) : [blancoHorda(s)]).forEach((b) => b === "esp" ? (fxHorda(s, "ataca", e, "esp"), conHeroe(s, vivosGrupo(s).find((i) => combateDe(s, i).espectros.length), () => golpearEspectro(s, atk, log))) : conHeroe(s, b, () => fxHorda(s, "ataca", e, b) || golpearJugador(s, Math.max(2, atk - s.defensa), log, txt)));
    };
    if (q.fase === 3 && q.trazos < 5) { if (!q.hecho && q.espera < cfg("puerta_espera_max")) { q.espera += 1; log.push({ t: "malo", m: `La espera: sin un trazo nuevo, pega ${q.espera * cfg("puerta_espera")}% mas fuerte.` }); } } else q.espera = 0;
    const fza = 100 + q.espera * cfg("puerta_espera"), golpe = () => mano(d, fza, "Una mano de sombra sale de la grieta: pierdes {d} HP.");
    if (c.cargando) {
      c.cargando = 0; fxHorda(s, "ojos", d, -1); cadaHeroe(s, () => golpearJugador(s, div(s.vidaMax * cfg("puerta_ojos"), 100), log, "MIL OJOS te miran a la vez: tu armadura no sirve de nada y pierdes {d} HP."), true);
    } else {
      q.tj += 1;
      if (q.fase !== 2 && q.tj % 3 === 0 && !sil) { c.cargando = 1; fxHorda(s, "abre", d, -1); log.push({ t: "jefe", m: "Mil ojos se abren en la oscuridad: el proximo turno te miraran a ti. Esquiva." }); }
      else if (q.fase === 2 && q.tj % 3 === 1 && !sil) olvidar(s, log);
      else if (q.fase === 2 && q.tj % 3 === 2 && !sil && !ecos.length) llamarEco(s, log);
      else golpe();
    }
    ecos.forEach((e) => { if (e.hp > 0) mano(e, 100, `${e.nombre} te golpea: pierdes {d} HP.`); });
    q.hecho = 0; if (q.trazos < TRAZOS[q.fase]) pedirTrazo(q);
    cadaHeroe(s, () => tickJugador(s, log), true);
  }
  /* La puerta se ofrece en la tienda despues del dragon del piso 15, 20, 25... */
  function cruzarPuerta(s) { if (!s.puerta || s.escena !== "tienda") return false; cadaHeroe(s, () => { s.listo = false; }); s.escena = "puerta"; return true; }
  function volverPuerta(s) { if (s.escena === "puerta") s.escena = "tienda"; }
  function entrarPuerta(s) { s.puerta = 0; if (!s.frasco) s.frasco = 1; cadaHeroe(s, () => { if (s.caido) { s.caido = false; s.vida = Math.max(1, div(s.vidaMax, 4)); } }); return nuevaHorda(s, "puerta"); }
  /* como: quedarse | subir | seguir. nombre: el que se graba en el Muro de los Carceleros */
  function elegirFinal(s, como, nombre) {
    if (s.escena !== "puerta_final") return false; s.final = como;
    if (como === "seguir") { fijo(s, "puerta", () => cadaHeroe(s, () => { s.cofre = generarCofre(s, 0, "tienda", "piso"); })); s.escena = "cofre"; cerrarDiario(s, false); return true; }
    if (como === "quedarse") { grabarEnMuro(s, heroeDe(s, duenoDe(s)), nombre); premiar(s, { t: "muro" }); }
    s.puestoRecord = registrarRecord(s); s.escena = "epilogo"; return true;
  }

  function turnoDragon(s, log) {
    const c = s.combate, Z = dragonDe(s), yo = Z.corto;
    const d = c.enemigos[0];
    const sil = c.hordaSil > 0;
    if (c.hordaSil > 0) c.hordaSil -= 1;
    if (c.cargando) {
      c.cargando = 0;
      fxHorda(s, "aliento", d, -1);
      c.quemo = 1;
      cadaHeroe(s, () => { const q = golpearJugador(s, div((d.atk * 2 + 10) * Z.aliento, 100), log, Z.sopla); if (q > 0 && (d.dra === "NEVARA" || s.piso <= 5)) fallar(s, activoDe(s), log);
        if (q > 0 && d.dra === "NEVARA" && s.vida > 0) { c.helado = HELADO_TURNOS; log.push({ t: "malo", m: `Quedas helado: haces ${HELADO}% menos de daño durante ${HELADO_TURNOS} turnos.` }); } }, true);
    } else {
      c.turnoJefe += 1;
      if (c.turnoJefe % 3 === 0 && !sil) {
        c.cargando = 1;
        fxHorda(s, "inhala", d, -1);
        log.push({ t: "jefe", m: Z.inhala });
      } else {
        if (c.turnoJefe % 3 === 0) log.push({ t: "bien", m: `${yo} intenta inhalar, pero el silencio le cierra la garganta.` });
        if (d.desarme > 0) { d.desarme -= 1; log.push({ t: "bien", m: `${yo} intenta desgarrarte, pero sus garras no le responden.` }); }
        else if (d.atrapado > 0) log.push({ t: "bien", m: `${yo} tira de la trampa y no alcanza a nadie.` });
        else {
          const mh = menosHorda(s);
          const atk = div(div(d.atk * (100 - mh.m), 100) * (100 - mh.ab), 100);
          if (c.senuelo) { fxHorda(s, "ataca", d, "sen"); romperSenuelo(s, atk, log); }
          else blancosHorda(s, false).forEach((b) => conHeroe(s, b, () => fxHorda(s, "ataca", d, b) || golpearJugador(s, Math.max(2, atk - s.defensa), log, `${yo} te desgarra con sus garras: pierdes {d} HP.`)));
        }
      }
    }
    cadaHeroe(s, () => tickJugador(s, log), true);
  }

  function reducirDano(s, d, log) {
    const c = s.combate;
    if (d <= 0) return 0;
    if (c.pjInmune) { c.pjInmune = 0; log.push({ t: "bien", m: "La Capa del Juramento detiene el golpe." }); return 0; }
    if (s.itm.reduc) d = div(d * (100 - s.itm.reduc), 100);
    if (acc(s, "CGUARDIA")) d = div(d * (100 - acc(s, "CGUARDIA")), 100);
    if (brebYo(s, "PIEL")) d = Math.max(1, div(d * (100 - brebYo(s, "PIEL")), 100));
    if (guardiaEquipo(s)) d = div(d * (100 - cfg("alma_guardia")), 100);
    const himno = cancionEquipo(s, "HIMNO");
    if (himno) d = Math.max(1, div(d * (100 - himno), 100));
    const cHielo = circuloEquipo(s, "H");
    if (cHielo) d = Math.max(1, div(d * (100 - cHielo), 100));
    if (s.clase === "Runista" && contarRuna(s, "H")) d = Math.max(1, div(d * (100 - contarRuna(s, "H") * cfg("runa_hielo")), 100));
    if (s.clase === "Guerrero" && s.pasR > 0) d = div(d * (100 - pasiva(s, "piel")), 100);
    if (s.clase === "Guerrero" && c.desafio > 0) {
      d = div(d * (100 - cfg("desafio_base") - s.a3R * cfg("desafio_rango")), 100);
      const ref = div(d * s.tal.reflejo, 100);
      const e = vivos(s)[0];
      if (ref > 0 && e) { danar(s, e, ref, log, "estado"); log.push({ t: "bien", m: `Desafio Espinoso: ${e.nombre} recibe ${ref} de dano.` }); }
    }
    if (s.clase === "Picaro" && pct(cfg("evasion_don") + s.tal.donpct)) { log.push({ t: "bien", m: "Evasion Instintiva: el golpe no te toca." }); return 0; }
    if (s.clase === "Paladin" && c.egida > 0) { c.egida -= 1; log.push({ t: "bien", m: "Egida: el golpe te hace la mitad." }); return div(d, 2); }
    if (s.clase === "Mago" && s.pasR > 0 && s.energia > 0) {
      const abs = Math.min(s.energia, div(d * pasiva(s, "mana"), 100));
      s.energia -= abs;
      if (abs) log.push({ t: "info", m: `Escudo de Mana: tu energia absorbe ${abs} de dano.` });
      return d - abs;
    }
    return d;
  }

  /* ------------------------------------------------------------ FIN DE PELEA */
  /* Une dos cofres del mismo heroe [un Mimic mientras otro cofre esperaba] */
  function unirCofre(viejo, nuevo) {
    if (!viejo) return nuevo;
    viejo.cola = viejo.cola.concat(nuevo.cola);
    viejo.auto = viejo.auto.concat(nuevo.auto);
    viejo.total += nuevo.total;
    return viejo;
  }
  function victoria(s, log) { if (s.reto) return cerrarReto(s, log, true); mirarHazanas(s); const r = fijo(s, `botin${s.horda}${s.combate.extra || ""}`, () => ganar(s, log)); if (s.escena === "victoria_final" || s.escena === "puerta_final") cerrarDiario(s); return r; }
  function ganar(s, log) {
    LOGH = null;
    const c = s.combate;
    const p = datosPiso(s);
    if (esFinal(s)) {
      s.escena = "victoria_final";
      logro("dragon"); premiar(s, { t: "logro", v: "dragon" });
      pagarHonor(s, log, true);
      encontrarPagina(s);
      log.push({ t: "jefe", m: "Ashkar cae. Por primera vez en tres siglos, la grieta queda en silencio." });
      return { log, fin: "victoria_final" };
    }
    const pagan = jura(s, "LLENA") ? Math.min(2, c.cant) : Math.min(c.cant, c.pagan || c.cant); /* 0.35: Nadie viene solo */
    let oroBase = div(div(p.xp_drop, 2) * pagan * cfg("factor_oro"), 100);
    let xp = div(p.xp_drop * pagan * cfg("factor_xp"), 100);
    let bono = 100 + (jura(s, "ELITES") ? 0 : c.elites) * cfg("elite_recompensa");
    if (c.enemigos.some((e) => e.tipo === "J")) bono += 100;
    if (c.extra === "mimic") bono += 100;
    if (c.enemigos.some((e) => e.cap)) bono += CAP_BONO;
    if (c.extra === "guardian") bono += 200;
    if (s.registroPiso) {
      s.registroPiso.elites += c.elites;
      s.registroPiso.enemigos += c.enemigos.length;
      if (!c.extra && c.turno > cfg("contrato_turnos")) s.registroPiso.lento = true;
    }
    oroBase = div(oroBase * bono, 100);
    xp = div(xp * bono, 100);
    // La experiencia es del grupo: el casco de Sabiduria mas alto de todos la sube
    let sab = 0;
    for (let i = 0; i < nGrupo(s); i++) sab = Math.max(sab, armadura(heroeDe(s, i), "casco", "SABIDURIA"));
    if (sab) xp = div(xp * (100 + sab), 100);
    if (COL.logros.bestias && !s.sinVentajas) xp = div(xp * 110, 100);
    if (rasgo(s, "HUELLAS")) xp = div(xp * 115, 100);
    if (rasgo(s, "VETA")) oroBase = div(oroBase * 140, 100);
    if (c.cant === 3) { logro("horda"); premiar(s, { t: "logro", v: "horda" }); }
    // El oro: cada heroe gana lo que ganaria solo [con su Codicia y su anillo de Fortuna]
    let oroPrimero = 0;
    cadaHeroe(s, (i) => {
      let oro = oroBase;
      const extraOro = valorDe(s, "CODICIA") + acc(s, "RFORTUNA");
      if (extraOro) oro = div(oro * (100 + extraOro), 100);
      s.oro += oro; if (rasgo(s, "HAMBRE") && !s.caido && s.vida > 0) curar(s, div(s.vidaMax * 15, 100), log, "Tierra hambrienta");
      if (i === 0) oroPrimero = oro;
      s.recompensa = { oro, xp, elites: c.elites, extra: c.extra };
      // Botin al azar: 1 de cada 6 hordas suelta una pocion, un elixir o un antidoto
      const drop = azar(6);
      if (drop < 3) {
        const que = ["pociones", "elixires", "antidotos"][drop];
        s[que] += 1;
        s.recompensa.botin = ["1 Pocion", "1 Elixir", "1 Antidoto"][drop];
        if (jura(s, "SED") && drop === 0) { secar(s); s.recompensa.botin = `una Pocion, vendida por ${SED_ORO} de oro`; }
      }
      const piedra = c.enemigos.some((e) => e.tipo === "J") || c.extra === "guardian" || (c.extra === "mimic" && pct(cfg("prob_runa_mimic")));
      if (piedra) {
        darObjeto(s, "C_RUNA");
        s.recompensa.runa = `Piedra Runica [va a tu bolsa: tienes ${s.piedras}]`;
      }
      // v7.1: cada dragon del Abismo deja una Piedra Runica segura
      if (pd(s) === 5 && s.piso > 5) {
        darObjeto(s, "C_RUNA");
        s.recompensa.runa = `Piedra Runica [va a tu bolsa: tienes ${s.piedras}]`;
      }
      if (c.extra === "guardian") { s.escama = true; descubrir("REL_ESCAMA"); }
    });
    s.xp += xp;
    s.estadisticas.oroTotal += oroPrimero;
    if (s.registroPiso) s.registroPiso.oro += oroPrimero;
    if (c.enemigos.some((e) => e.tipo === "J") || c.extra === "guardian") encontrarPagina(s);
    while (s.xp >= s.xpSig) {
      s.xp -= s.xpSig;
      s.nivel += 1;
      s.xpSig += 60;
      if (s.nivel >= 3) logro("nivel");
      cadaHeroe(s, () => {
        s.puntosPendientes += 1;
        const antes = s.vidaMax;
        recalcular(s);
        if (!s.caido) s.vida += s.vidaMax - antes;
      });
    }
    const extra = c.extra;
    if (pd(s) === 5 && s.piso >= cfg("puerta_piso") && !extra && !s.sellada) s.puerta = 1;
    finHordaGrupo(s, log);
    s.combate = null;
    if (s.grupo) s.grupo.forEach((h) => { if (h) delete h._c; });
    if (extra === "mimic") {
      cadaHeroe(s, () => { s.cofre = unirCofre(s.cofre, generarCofre(s, 1, "entre_hordas", "mimic")); });
      s.escena = "cofre";
    } else if (extra === "puerta") { s.sellada = 1; s.escena = "puerta_final"; log.push({ t: "jefe", m: "El ultimo trazo cierra la runa. La oscuridad retrocede, y por primera vez no espera nada." }); }
    else if (extra === "guardian") s.escena = "entre_hordas";
    else if (s.horda >= s.hordasTotal) {
      const ks = {};
      pagarHonor(s, log);
      cadaHeroe(s, (i) => { ks[i] = evaluarContrato(s); });
      s.contrato = null;
      if (pct(cfg("prob_pagina"))) encontrarPagina(s);
      cadaHeroe(s, (i) => {
        const k = ks[i];
        const abre = () => generarCofre(s, 0, "tienda", "piso", (k && k.ok ? 1 : 0) + (rasgo(s, "TALLER") ? 1 : 0)); s.cofre = i ? fijo(s, `cofre h${i}`, abre) : abre(); /* en el desafio, el cofre del companero no depende de lo que saco el tuyo */
        s.cofre.contrato = k;
        s.cofre.resumen = { ...s.registroPiso, hordas: s.hordasTotal };
        if (s.jura) s.cofre.resumen.honor = honorPorPiso(s.jura, s.dificultad, s.semJ);
      });
      if (c.rastro) cadaHeroe(s, () => { const l = s.cofre; s.cofre = unirCofre(l, generarCofre(s, 1, "tienda", "piso")); s.cofre.contrato = l.contrato; s.cofre.resumen = l.resumen; });
      s.escena = "cofre";
    } else if (s.mapa) {
      s.escena = "entre_hordas";
      if (c.rastro) { cadaHeroe(s, () => { s.cofre = generarCofre(s, 1, "entre_hordas", "rastro"); }); s.escena = "cofre"; }
    } else if (pct(cfg("prob_evento"))) { /* piso empezado antes de la 0.36 */
      const tipo = TIPOS_EVENTO[azar(TIPOS_EVENTO.length)];
      let runa = null;
      cadaHeroe(s, () => { s.evento = crearEvento(s, tipo, runa); if (tipo === "runa") runa = s.evento.rr; });
      s.escena = "evento";
    } else s.escena = "entre_hordas";
    log.push({ t: "oro", m: `Horda derrotada: +${oroPrimero} de oro y +${xp} XP${enGrupo(s) ? " para cada uno" : ""}.` });
    return { log, fin: "victoria" };
  }

  /* El heroe activo llega a 0 HP. bastion: el golpe viene de la horda [Ultimo Bastion del Guerrero].
     Devuelve true si sigue en pie. Solo se usa en grupo: en solitario sigue :derrota de siempre. */
  function caer(s, log, bastion = false) {
    if (s.caido) return false;
    if (s.vida > 0) return true;
    const c = s.combate;
    if (c) c.cayo = 1;
    if (bastion && c && s.clase === "Guerrero" && s.pasR >= 3 && c.bastion) {
      c.bastion = 0;
      s.vida = 1;
      log.push({ t: "bien", m: "Ultimo Bastion: te niegas a caer y quedas con 1 HP." });
      return true;
    }
    if (s.escama) {
      s.escama = false;
      s.vida = s.vidaMax;
      log.push({ t: "jefe", m: "La Escama del Guardian se rompe en mil pedazos: vuelves a ponerte de pie con toda tu vida." });
      return true;
    }
    s.vida = 0;
    s.caido = true;
    if (c) { c.espectros = []; c.trampas = []; c.circulo = null; c.pjAturdido = 0; c.pjSilencio = 0; c.seda = 0; c.helado = 0; c.venenoPj = 0; c.venPjAcum = 0; c.breb = null; c.desafio = 0; }
    log.push({ t: "malo", m: "Caes. Un aliado puede levantarte con una Pocion [o con la Pocion de Campo]." });
    return false;
  }
  function derrota(s, log) {
    if (s.escama) {
      s.escama = false;
      s.vida = s.vidaMax;
      log.push({ t: "jefe", m: "La Escama del Guardian se rompe en mil pedazos: vuelves a ponerte de pie con toda tu vida." });
      if (!vivos(s).length) return victoria(s, log);
      return { log };
    }
    return derrotaFinal(s, log);
  }
  function derrotaFinal(s, log) {
    if (s.reto) return cerrarReto(s, log, false);
    LOGH = null;
    activar(s, duenoDe(s));
    cerrarDiario(s);
    s.escena = "derrota";
    s.puestoRecord = registrarRecord(s);
    log.push({ t: "dano", m: enGrupo(s) ? "Cae el ultimo de vosotros. La oscuridad de las Fauces os traga." : "Caes en la oscuridad de las Fauces." });
    return { log, fin: "derrota" };
  }

  /* Tras vencer a Ashkar: bajar al Abismo con el mismo heroe [cofre, Tobias y piso 6] o terminar */
  function descenderAbismo(s) {
    s.abismo = true;
    s.combate = null;
    if (s.grupo) s.grupo.forEach((h) => { if (h) delete h._c; });
    fijo(s, "grieta", () => cadaHeroe(s, () => { s.cofre = generarCofre(s, 0, "tienda", "piso"); }));
    s.escena = "cofre";
    cerrarDiario(s, false);
  }
  function terminarPartida(s) { cerrarDiario(s); return registrarRecord(s); }

  /* ------------------------------------------------------------ NIVEL */
  /* v8.0: nivel que pide cada rango [Activa 1: 1/3/5/7, Activa 2: 2/4/6/8, Activa 3: 3/5/7/9, Pasiva: 2/4/6, Definitiva: 3/6/9] */
  const NIVEL_RANGO = { hab: (r) => 2 * r - 1, a2: (r) => 2 * r, a3: (r) => 2 * r + 1, pas: (r) => 2 * r, def: (r) => 3 * r };
  const MAX_RANGO = { hab: 4, a2: 4, a3: 4, pas: 3, def: 3 };
  const CAMPO_RANGO = { hab: "habR", a2: "a2R", a3: "a3R", pas: "pasR", def: "defR" };
  /* ------------------------------------------------------------ QUE GANAS CON UN PUNTO [0.53] */
  /* Solo lee: calcula lo de hoy y lo del rango siguiente con las mismas formulas de la pelea, sin buffs.
     Devuelve { ahora, luego, nuevo }: nuevo es lo que se aprende o cambia en ese rango */
  function mejora(s, id) {
    if (id === "attr") { /* se prueba en una copia: solo importa lo que de verdad sube */
      const h = { ...s }, c = { ...s, bonusAttr: s.bonusAttr + cfg("attr_por_punto") }; recalcular(h); recalcular(c);
      const L = [["vidaMax", "vida"], ["ataque", "ataque"], ["defensa", "defensa"], ["energiaMax", "energía"], ["critico", "crítico"]].map(([q, nom]) => [c[q] - h[q], nom]).filter(([v]) => v > 0);
      return { ahora: `+${cfg("attr_por_punto")} a los tres`, luego: L.slice(0, 3).map(([v, nom]) => `+${v} ${nom}`).join(", "), nuevo: "" };
    }
    const campo = CAMPO_RANGO[id], r = s[campo], k = s.clase, x = (n) => ({ ...s, [campo]: n, combate: null });
    const a = (h, p) => div(h.ataque * p, 100), hab = (h, d) => `Daño ${modHab(h, d)}`, act = (h, d) => `Daño ${modA(h, h.a2R, d)}`, def = (h, d) => `Daño ${modDef(h, d)}`;
    const V = {
      hab: {
        Guerrero: (h) => hab(h, h.ataque), Mago: (h) => hab(h, h.ataque + 8), Picaro: (h) => hab(h, h.ataque - 2), Paladin: (h) => hab(h, div(h.ataque * 3, 2)), Berserker: (h) => `Daño desde ${modHab(h, div(h.ataque * 22, 10))}`,
        Alquimista: (h) => hab(h, a(h, cfg("frasco"))), Nigromante: (h) => `El espectro pega ${espDano(h)}`, Cazadora: (h) => `Mina ${danoTrampaDe(h, cfg("mina"))}, cepo ${danoTrampaDe(h, cfg("cepo"))}`,
        Runista: (h) => `Daño ${conEco(h, modHab(h, a(h, cfg("grabar"))))}`, Cantor: (h) => hab(h, a(h, cfg("entonar"))) },
      a2: {
        Guerrero: (h) => act(h, a(h, cfg("golpe_escudo"))), Mago: (h) => act(h, a(h, cfg("lanza"))), Picaro: (h) => act(h, a(h, cfg("punalada"))), Paladin: (h) => `Cura ${cfg("luz_base") + h.a2R * cfg("luz_rango") + h.tal.a2pct}% de la vida`,
        Berserker: (h) => `Daño desde ${modA(h, h.a2R, a(h, cfg("tajo")))}`, Alquimista: (h) => `Furia +${valorBreb("FURIA", h.a2R)}%, Piel -${valorBreb("PIEL", h.a2R)}%`, Nigromante: (h) => act(h, a(h, cfg("drenar"))), Cazadora: (h) => act(h, a(h, cfg("certero"))),
        Runista: (h) => `Incendio ${div(conEco(h, modA(h, h.a2R, a(h, cfg("conj_FF")))) * (100 + h.tal.conjuro), 100)}`, Cantor: (h) => act(h, a(h, cfg("acorde") + h.tal.acorde)) },
      a3: {
        Guerrero: (h) => `Recibes ${cfg("desafio_base") + h.a3R * cfg("desafio_rango")}% menos`, Mago: (h) => { const t = 1 + div(h.a3R, 2) + h.tal.a3dur; return `${t} turno${t > 1 ? "s" : ""}, ${cfg("a3_Mago") - (h.a3R >= 3 ? SILENCIO_MENOS : 0)} de energía`; }, Picaro: (h) => `Fallan el ${humoPct(h)}%`,
        Paladin: (h) => `${consagrarDano(h)} de daño por turno`, Berserker: (h) => `Pegan ${rugidoPct(h)}% menos`, Alquimista: (h) => `${a(h, pctCatal(h))} por acumulación`, Nigromante: (h) => `Daño ${a(h, cfg("estallido_base") + h.a3R * cfg("estallido_rango"))}`,
        Cazadora: (h) => `Recibe ${cfg("senal_base") + h.a3R * cfg("senal_rango")}% más`, Runista: (h) => `Fuego ${cfg("circ_F_base") + h.a3R * cfg("circ_F_rango")}%, Hielo ${cfg("circ_H_base") + h.a3R * cfg("circ_H_rango")}%`, Cantor: (h) => `Pegan ${contraPctDe(h)}% menos` },
      pas: {
        Guerrero: (h) => `Recibes ${pasiva(h, "piel")}% menos`, Mago: (h) => `Absorbe ${pasiva(h, "mana")}%`, Picaro: (h) => `Críticos +${h.pasR * cfg("furtivo_rango")}%`, Paladin: (h) => `${pasiva(h, "fe")} HP por turno`, Berserker: (h) => `Hasta +${pasiva(h, "furia") + h.tal.paspct}% de daño`,
        Alquimista: (h) => `Pociones +${pasiva(h, "destil")}%`, Nigromante: (h) => `${cfg("cosecha_vida_base") + h.pasR * cfg("cosecha_vida_rango")}% de vida, ${h.pasR * cfg("cosecha_en_rango")} de energía`, Cazadora: (h) => `+${pasiva(h, "presa")}% de daño`, Runista: (h) => `Runas +${pasiva(h, "eco")}%`, Cantor: (h) => `Canciones +${pasiva(h, "voz")}%` },
      def: {
        Guerrero: (h) => def(h, div(h.ataque * 3, 2)), /* su propio grito ya lo sube x1.5 */ Mago: (h) => def(h, div(h.ataque, 2)), Picaro: (h) => `Si resiste, ${modDef(h, h.ataque * 2)}`, Paladin: (h) => `${def(h, h.ataque)}, cura ${div(cfg("juicio_cura") * (100 + (h.defR - 1) * cfg("def_por_rango")), 100)}%`, Berserker: (h) => def(h, h.ataque),
        Alquimista: (h) => def(h, a(h, cfg("mezcla"))), Nigromante: (h) => `Cada alma ${modDef(h, a(h, cfg("marea")))}`, Cazadora: (h) => `Trampas +${modDef(h, cfg("campo") + h.tal.campo) - 100}%`, Runista: (h) => `Daño ${conEco(h, modDef(h, a(h, cfg("palabra") + 3 * cfg("palabra_runa"))))} con 3 runas`, Cantor: (h) => def(h, a(h, cfg("final"))) },
    }[id][k];
    const sig = r + 1, lleno = r >= MAX_RANGO[id], de = (L) => L.filter((q) => q.rango === sig).map((q) => q.nombre).join(", ");
    const nuevo = lleno || r < 1 ? "" : id === "hab" ? { Cazadora: de(TRAMPAS) + (sig === 4 ? " y una trampa más en el suelo" : ""), Cantor: de(CANCIONES), Nigromante: sig === 4 ? "el espectro dura 1 turno más" : "", Alquimista: sig === 4 ? "el estado se pone x2" : "" }[k] || ""
      : id === "a2" ? k === "Alquimista" ? de(BREBAJES) : sig === 4 ? { Guerrero: "desarma 1 turno más", Mago: "la escarcha se pone x2", Berserker: "el sangrado se pone x2", Runista: "la Prisión de Hielo dura 2 turnos" }[k] || "" : ""
      : id === "pas" && k === "Guerrero" && sig === 3 ? "una vez por pelea sobrevives con 1 HP" : "";
    return { ahora: r < 1 ? "Sin aprender" : V(x(r)), luego: lleno ? "" : r > 0 && V(x(r)) === V(x(sig)) ? "igual hasta el siguiente" : V(x(sig)), nuevo };
  }
  const danoTrampaDe = (h, p) => div(modHab(h, div(h.ataque * p, 100)) * (100 + h.tal.trampdmg + (h.fragmento ? cfg("trampa_frag") : 0)), 100);

  function opcionesPunto(s) {
    const i = INFO_CLASE[s.clase];
    const nombre = { hab: i.hab, a2: i.a2, a3: i.a3, pas: i.pas, def: i.def };
    const ops = ["hab", "a2", "a3", "pas", "def"].map((id) => {
      const r = s[CAMPO_RANGO[id]];
      const sig = r + 1;
      const lleno = r >= MAX_RANGO[id];
      const nivel = lleno ? 0 : NIVEL_RANGO[id](sig);
      const txt = lleno ? `${nombre[id]}: rango maximo` : r === 0 ? `Aprender ${nombre[id]}` : `${nombre[id]} a rango ${sig}`;
      return { id, ok: !lleno && s.nivel >= nivel, txt, rango: r, max: MAX_RANGO[id], nivel };
    });
    ops.push({ id: "attr", ok: true, txt: "+2 a Fuerza, Agilidad e Inteligencia" });
    return ops;
  }
  function elegirPunto(s, id) {
    const op = opcionesPunto(s).find((o) => o.id === id && o.ok);
    if (!op || s.puntosPendientes <= 0) return false;
    if (CAMPO_RANGO[id]) s[CAMPO_RANGO[id]] += 1;
    if (id === "attr") s.bonusAttr += cfg("attr_por_punto");
    s.puntosPendientes -= 1;
    const antes = s.vidaMax;
    recalcular(s);
    s.vida += s.vidaMax - antes;
    return true;
  }

  /* ------------------------------------------------------------ INVENTARIO */
  const hueco = (s) => s.inv.findIndex((x) => !x);
  /* Pone un objeto en la mochila. Si no hay lugar, Tobias lo compra al 50% */
  function darObjeto(s, cod) {
    const o = objeto(cod);
    const i = hueco(s);
    descubrir("OBJ_" + cod);
    if (cod === "C_RUNA") { s.piedras += 1; return { bolsa: true, nombre: o.nombre }; }
    if (i < 0) { const v = div(o.precio, 2); s.oro += v; return { vendido: v, nombre: o.nombre }; }
    s.inv[i] = { cod, cd: 0 };
    recalcular(s);
    return { ranura: i, nombre: o.nombre };
  }
  function venderObjeto(s, i) {
    const slot = s.inv[i];
    if (!slot) return null;
    const o = objeto(slot.cod);
    const v = div(o.precio, 2);
    s.inv[i] = null;
    s.oro += v;
    recalcular(s);
    return { nombre: o.nombre, oro: v };
  }
  function comprarComponente(s, cod) {
    const o = objeto(cod);
    const p = precio(s, o.precio);
    if (s.oro < p) return "Te falta oro.";
    if (hueco(s) < 0) return "Tu mochila esta llena: vende algo primero.";
    s.oro -= p; gasto(s);
    darObjeto(s, cod);
    return null;
  }

  /* Recetas: lo que Tobias vende se compra solo; lo que sale de cofres hay que tenerlo */
  const objetoReceta = (s, cod) => (cod === "CORONA"
    ? { cod, nombre: "Corona Runica de Thrain", desc: T["corona_txt_" + s.clase], precio: 0 }
    : objeto(cod));
  function estadoReceta(s, r) {
    const comps = componentesTienda();
    const usados = new Set();
    let bolsa = s.piedras || 0;
    const piezas = [r.c1, r.c2].map((cod) => {
      if (cod === "C_RUNA" && bolsa > 0) { bolsa -= 1; return { cod, ranura: -1, bolsa: true, estado: "tienes", precio: 0 }; }
      const i = s.inv.findIndex((x, k) => x && x.cod === cod && !usados.has(k));
      if (i >= 0) { usados.add(i); return { cod, ranura: i, estado: "tienes", precio: 0 }; }
      if (comps.includes(cod)) return { cod, ranura: -1, estado: "compra", precio: precio(s, objeto(cod).precio) };
      return { cod, ranura: -1, estado: "falta", precio: 0 };
    });
    const oroForja = precio(s, r.oro);
    const total = oroForja + piezas.reduce((a, p) => a + p.precio, 0);
    const falta = piezas.find((p) => p.estado === "falta");
    const necesitaHueco = r.res !== "CORONA" && piezas.every((p) => p.ranura < 0);
    return { r, piezas, oroForja, total, falta: falta ? objeto(falta.cod).nombre : null, sinLugar: necesitaHueco && hueco(s) < 0,
      yaTiene: r.res === "CORONA" && s.corona };
  }
  function forjarReceta(s, k) {
    const r = recetas()[k];
    const e = estadoReceta(s, r);
    if (e.yaTiene) return "Ya tienes la Corona Runica.";
    if (e.falta) return `Te falta ${e.falta}: sale de cofres o de jefes.`;
    if (s.oro < e.total) return `Te falta oro: la receta completa cuesta ${e.total}.`;
    if (e.sinLugar) return "Tu mochila esta llena: vende algo para hacer lugar.";
    s.oro -= e.total; gasto(s);
    if (activoDe(s) === duenoDe(s)) avanzarReto(["R_RECETA"]); else premiar(s, { t: "hazanas", v: "R_RECETA" }, activoDe(s));
    s.piedras -= e.piezas.filter((p) => p.bolsa).length;
    const ranuras = e.piezas.filter((p) => p.ranura >= 0).map((p) => p.ranura);
    ranuras.forEach((i) => { s.inv[i] = null; });
    if (r.res === "CORONA") { s.corona = true; descubrir("REL_CORONA"); recalcular(s); return null; }
    const destino = ranuras.length ? ranuras[0] : hueco(s);
    s.inv[destino] = { cod: r.res, cd: 0 };
    descubrir("OBJ_" + r.res);
    recalcular(s);
    return null;
  }
  function desarmarObjeto(s, i) {
    const slot = s.inv[i];
    const r = slot && recetas().find((x) => x.res === slot.cod);
    if (!r) return "Eso no es un combinado: no tiene piezas que separar.";
    const p = precios(s).desarmar;
    if (s.oro < p) return "Te falta oro.";
    const libre = s.inv.findIndex((x, k) => !x && k !== i);
    if (libre < 0) return "Necesitas una ranura libre para la segunda pieza.";
    s.oro -= p; gasto(s);
    s.inv[i] = { cod: r.c1, cd: 0 };
    s.inv[libre] = { cod: r.c2, cd: 0 };
    recalcular(s);
    return null;
  }

  /* Tobias graba runas: 1 Piedra Runica = +1 nivel [maximo V] */
  function puedeGrabar(s, pieza) {
    const r = s[pieza].runa;
    if (!r || r.cod === "NADA" || r.cod.startsWith("LEG_") || T["runa_fija_" + r.cod]) return false;
    return r.niv < cfg("runa_niv_max");
  }
  function grabarRuna(s, pieza) {
    if (!puedeGrabar(s, pieza)) return "Esa pieza no tiene una runa que se pueda mejorar.";
    if (!s.piedras) return "Sin Piedra Runica no hay runa, muchacho.";
    s.piedras -= 1;
    const r = s[pieza].runa;
    r.niv += 1;
    r.val = valorRuna(r.cod, r.niv, s.piso);
    recalcular(s);
    return null;
  }

  /* ------------------------------------------------------------ COFRES */
  function tirarRareza() {
    let r = azar(100), sum = 0;
    for (const x of RAREZAS) { sum += x.prob; if (r < sum) { if (x.tier === 3) logro("legendario"); return x; } }
    return RAREZAS[0];
  }
  /* En el Abismo las runas suben 1 nivel cada cfg_runa_piso_paso pisos [11, 21, 31...] */
  const nivProfundidad = (s) => (s.piso > 5 ? div(s.piso - 1, cfg("runa_piso_paso")) : 0);
  function tirarRuna(s, pieza, niv) {
    const lista = String(T[pieza === "arma" ? "encl_" + s.clase : "encl_" + pieza]).split(" ");
    const cod = elegir(lista);
    niv = Math.min(niv, cfg("runa_niv_max"));
    return { cod, val: valorRuna(cod, niv, s.piso), niv };
  }
  function runaPara(s, pieza, rz) {
    if (rz.tier === 0) return sinRuna();
    if (pieza === "arma" && rz.tier === 3) return { cod: "LEG_" + s.clase, val: 1, niv: 0 };
    return tirarRuna(s, pieza, rz.tier + nivProfundidad(s));
  }
  function itemCofre(s) {
    const rz = tirarRareza();
    if (pct(cfg("prob_consumible"))) {
      const cant = 1 + div(rz.tier, 2);
      const r = azar(100);
      if (r < 40) return { clase: "consumible", que: "pociones", cant, rz };
      if (r < 60) return { clase: "consumible", que: "elixires", cant, rz };
      if (r < 75) return { clase: "consumible", que: "antidotos", cant, rz };
      return { clase: "consumible", que: "oro", cant: (8 + s.piso * 4) * (rz.tier + 1), rz };
    }
    const tipo = azar(6);
    if (tipo <= 3) {
      const pieza = ["arma", "casco", "pechera", "botas"][tipo];
      let item;
      if (pieza === "arma") item = { nombre: `${ARMA_COFRE[s.clase]} ${rz.nombre}`, dano: 8 + 3 * s.piso + rz.bono };
      else {
        const nom = { casco: "Casco", pechera: "Armadura", botas: "Botas" }[pieza];
        item = { nombre: `${nom} ${rz.nombre} de ${s.clase}`, def: (pieza === "pechera" ? 2 : 1) + s.piso + div(rz.bono, 2) };
      }
      item.runa = runaPara(s, pieza, rz);
      // Arma legendaria del Abismo: trae tambien una runa normal de tu clase [nivel II + profundidad]
      if (pieza === "arma" && rz.tier === 3 && s.piso > 5) item.runa2 = tirarRuna(s, "arma", 2 + nivProfundidad(s));
      return { clase: "equipo", pieza, item, rz, desguace: 10 + s.piso * 5 + rz.bono * 2 };
    }
    if (tipo === 4) {
      const pieza = pct(50) ? "anillo" : "collar";
      const cod = elegir(String(T["accl_" + pieza]).split(" "));
      return { clase: "accesorio", pieza, item: { cod, tier: rz.tier, nombre: T["accn_" + cod], val: T[`accv_${cod}_${rz.tier}`] }, rz,
        desguace: cfg("venta_acc_" + rz.tier) };
    }
    const lista = String(T[rz.tier >= 3 ? "lista_obj_3" : rz.tier >= 2 ? "lista_obj_2" : "lista_obj_0"]).split(" ");
    return { clase: "inventario", cod: elegir(lista), rz };
  }
  /* fijo: cuantos objetos [0 = al azar de 1 a 4]; volver: escena al terminar; extraItems: premio del contrato */
  function generarCofre(s, fijo = 0, volver = "tienda", origen = "piso", extraItems = 0) {
    const r = azar(100);
    let n = 4;
    if (r < cfg("cofre_1") + cfg("cofre_2") + cfg("cofre_3")) n = 3;
    if (r < cfg("cofre_1") + cfg("cofre_2")) n = 2;
    if (r < cfg("cofre_1")) n = 1;
    if (jura(s, "COFRE")) { n = 1; extraItems = 0; }
    if (fijo) n = fijo;
    n += extraItems;
    const auto = [];
    const cola = [];
    if (origen === "piso" && pct(cfg("prob_piedra_cofre"))) {
      darObjeto(s, "C_RUNA");
      auto.push(`Una Piedra Runica: va a tu bolsa [tienes ${s.piedras}].`);
    }
    for (let i = 0; i < n; i++) {
      const it = itemCofre(s);
      if (it.clase === "consumible") {
        if (it.que === "oro") { s.oro += it.cant; auto.push(`Una bolsa con ${it.cant} de oro.`); }
        else { s[it.que] += it.cant; descubrir({ pociones: "CON_POCION", elixires: "CON_ELIXIR", antidotos: "CON_ANTIDOTO" }[it.que]); const n = it.cant > 1 ? { pociones: "Pociones", elixires: "Elixires", antidotos: "Antidotos" } : { pociones: "Pocion", elixires: "Elixir", antidotos: "Antidoto" };
          auto.push(jura(s, "SED") && it.que === "pociones" ? `${it.cant} ${n[it.que]}: ${it.cant > 1 ? "vendidas" : "vendida"} por ${it.cant * SED_ORO} de oro [juraste no beber].` : `${it.cant} ${n[it.que]} [${it.rz.nombre}].`); secar(s); }
      } else if (it.clase === "inventario") {
        // (descubrir lo hace darObjeto)
        const d = darObjeto(s, it.cod);
        auto.push(d.bolsa ? `${d.nombre}: va a tu bolsa [tienes ${s.piedras}].`
          : d.vendido ? `${d.nombre} [mochila llena: Tobias te lo compra por ${d.vendido} de oro].` : `${d.nombre} va a tu mochila.`);
      } else {
        if (it.clase === "equipo") {
          const k = it.pieza === "arma" ? (it.item.runa.cod.startsWith("LEG_") ? "ENC_LEG_" + s.clase : "AC_" + s.clase)
            : { casco: "CC_", pechera: "PC_", botas: "BC_" }[it.pieza] + s.clase;
          descubrir(k);
          [it.item.runa, it.item.runa2].forEach((r) => { if (r && r.cod !== "NADA" && !r.cod.startsWith("LEG_")) descubrir("ENC_" + r.cod); });
        } else descubrir("ACC_" + it.item.cod);
        cola.push(it);
      }
    }
    return { total: n, auto, cola, volver, origen };
  }
  function resolverCofre(s, equipar) {
    const cf = s.cofre;
    if (!cf) return;
    const it = cf.cola.shift();
    if (it) {
      if (equipar) { s[it.pieza] = it.item; recalcular(s); }
      else s.oro += it.desguace;
    }
    cf.auto = [];
    if (!cf.cola.length) { s.cofre = null; terminarPendientes(s, cf.volver || "tienda"); }
  }
  /* En grupo, la escena sigue cuando todos terminaron su cofre y su evento */
  function terminarPendientes(s, volver) {
    for (let i = 0; i < nGrupo(s); i++) { const h = heroeDe(s, i); if (h.cofre || h.evento) return; }
    s.escena = volver;
  }
  /* Lo que le toca hacer a este heroe ahora [en grupo, cada uno abre su cofre y vive su evento] */
  function escenaDe(s) {
    const e = s.escena;
    if (e === "combate" || e === "reto_fin" || e === "derrota" || e === "victoria_final" || e === "intro_piso" || e === "contrato" || e === "guardian" || e === "puerta" || e === "puerta_final" || e === "epilogo") return e;
    if (s.cofre) return "cofre";
    if (s.evento) return "evento";
    if (e === "cofre" || e === "evento") return "espera";
    return e;
  }
  /* Quienes todavia no terminaron [para "Esperando a..."] */
  function pendientes(s) {
    const r = [];
    for (let i = 0; i < nGrupo(s); i++) {
      const h = heroeDe(s, i);
      if (s.escena === "tienda" ? !h.listo : (h.cofre || h.evento)) r.push(h.nom || "Tu");
    }
    return r;
  }

  /* ------------------------------------------------------------ HAZANAS [0.30]: logros por como ganaste. Dan un titulo, no ventajas: el balance queda igual */
  const HAZANAS = {
    SECO: { titulo: "sin una gota", nombre: "Sin una gota", como: "Vence al jefe del piso 3 sin beber pociones en ese piso" },
    INTACTO: { titulo: "piel de granito", nombre: "Piel de granito", como: "Vence una horda de 3 sin perder vida" },
    FILO: { titulo: "en pie hasta el final", nombre: "Al filo", como: "Gana una pelea con 10% de vida o menos" },
    RAYO: { titulo: "manos de rayo", nombre: "Manos de rayo", como: "Vence una horda de 3 en 2 turnos" },
    ELITES: { titulo: "rompeélites", nombre: "Rompeélites", como: "Vence una horda con 2 élites o más" },
    CUEVA: { titulo: "llave de la cueva", nombre: "La cueva vacía", como: "Vence al jefe de la cueva del piso 4" },
    DIENTES: { titulo: "abrecofres", nombre: "No era un cofre", como: "Vence a un Mímico" },
    GOLPE: { titulo: "mano pesada", nombre: "Mano pesada", como: "Quita {n} de vida o más de un solo golpe" },
    PULMONES: { titulo: "pulmones de hierro", nombre: "Pulmones de hierro", como: "Vence a Ashkar sin que te toque su aliento" },
    AUSTERO: { titulo: "bolsillos cosidos", nombre: "Bolsillos cosidos", como: "Vence a Ashkar sin comprarle nada a Tobías ni a Nell" },
    JUNTOS: { titulo: "guarda de la compañía", nombre: "Nadie se queda atrás", como: "Vence a Ashkar en grupo de 3 o más sin que nadie caiga en esa pelea" },
    PURO: { titulo: "solo hierro", nombre: "Solo hierro", como: "Vence a Ashkar jugando sin ventajas" },
    DURO: { titulo: "nervios de acero", nombre: "Nervios de acero", como: "Vence a Ashkar en Difícil" },
    PESADILLA: { titulo: "terror de las Fauces", nombre: "Terror de las Fauces", como: "Vence a Ashkar en Pesadilla" },
    HONDO: { titulo: "ojos de abismo", nombre: "Ojos de abismo", como: "Llega al piso 10" },
    MASHONDO: { titulo: "donde no llega la luz", nombre: "Donde no llega la luz", como: "Llega al piso 20" },
    PUERTA: { titulo: "guarda de la última puerta", nombre: "La última puerta", como: "Vence a El Que Espera Abajo, tras el dragón del piso 15" },
    CAMINOS: { titulo: "de los diez caminos", nombre: "Diez caminos", como: "Vence a Ashkar con las 10 clases" },
    TRIPLE: { titulo: "tres veces jurado", nombre: "Tres veces jurado", como: "Vence a Ashkar con 3 juramentos a la vez" },
    JURADO: { titulo: "guardián del yunque", nombre: "Ocho palabras cumplidas", como: "Vence a Ashkar al menos una vez con cada uno de los 8 juramentos" },
    PALABRA: { titulo: "de palabra firme", nombre: "El juramento de la semana", como: "Vence a Ashkar con el juramento de la semana" },
    CAVERNA: { titulo: "de la cueva honda", nombre: "Nadie duerme aquí", como: "Vence a los tres de la cueva: el Guardián, la Reina de Cuarzo y Grumm" },
    TRONO: { titulo: "vaciatronos", nombre: "El trono vacío", como: "Vence a los tres dueños del trono de huesos: Gorrash, el Coloso y la Tejedora" },
    NIDOS: { titulo: "apaganidos", nombre: "Tres nidos fríos", como: "Vence a los tres dragones del Abismo: el Dragón del Abismo, Nevara y Korvath" },
    PLATAS: { titulo: "cronista de las Fauces", nombre: "Once páginas de plata", como: "Gana la medalla de plata de los 11 jefes" },
    OROS: { titulo: "leyenda de Valdren", nombre: "Once páginas de oro", como: "Gana la medalla de oro de los 11 jefes. También te da el marco dorado" },
    COMPAS: { titulo: "de un solo puño", nombre: "Un solo puño", como: "Descubre las 10 jugadas entre dos héroes" },
    TRESVOCES: { titulo: "de tres voces", nombre: "Tres voces", como: "Descubre las 5 jugadas de tres héroes" },
    SEMANA: { titulo: "constancia enana", nombre: "Constancia enana", como: "Juega el desafío del día 7 días seguidos" },
  };
  const GOLPE_PESADO = 250; HAZANAS.GOLPE.como = HAZANAS.GOLPE.como.replace("{n}", GOLPE_PESADO);
  function hazana(id) { const h = COL.hazanas || (COL.hazanas = {}); if (h[id]) return; const k = id.slice(2), nuevo = APP && id[1] === "_" && ASPECTOS[k] && completo() && !tieneAspecto(k); h[id] = 1; if (nuevo) aviso(`Aspecto nuevo: ${ASPECTOS[k].nombre}. Póntelo en Tus héroes.`); COL.recientes.push({ tipo: "logro", txt: `Hazaña: ${HAZANAS[id].nombre}. Ganas el título "${HAZANAS[id].titulo}".` }); }
  const clasesVencedoras = () => CLASES.filter((k) => (COL.hazanas || {})["C_" + k]);
  /* se mira al ganar cada pelea, antes de repartir premios: primero el heroe de este celular; los invitados cobran las suyas en el de ellos */
  function mirarHazanas(s) {
    if (!s.combate) return; const d = duenoDe(s); otorgar(hazanasDe(s, d));
    for (let i = 0; i < nGrupo(s); i++) if (i !== d && heroeDe(s, i).control === "remoto") { const l = hazanasDe(s, i); if (l.length) premiar(s, { t: "hazanas", v: l.join(" ") }, i); }
  }
  function otorgar(l) {
    avanzarReto(l);
    l.forEach((id) => {
      if (id === "PUERTA") COL.paginas[16] = 1;
      if (id.startsWith("D_")) { const k = id.slice(2), h = COL.hazanas || (COL.hazanas = {}); if (!CLASES.includes(k) || h[id]) return; const antes = tieneAspecto(k); h[id] = 1; if (!antes && tieneAspecto(k)) COL.recientes.push({ tipo: "logro", txt: `Aspecto nuevo para tu héroe: ${ASPECTOS[k].nombre}. Póntelo en Equipo.` }); return; }
      if (id.startsWith("M_")) { const [, k, m, r, cl] = id.split("_"); ponerMedalla(k, +m, +r, cl); return; }
      if (id.startsWith("T_")) { const k = id.slice(2); if (!Object.keys(JEFES).includes(k)) return; const h = COL.hazanas || (COL.hazanas = {}); (COL.trofeos = COL.trofeos || {})[k] = vencido(k) + 1; h[id] = 1;
        const de = [[Object.keys(REYES), "TRONO"], [Object.keys(CUEVAS), "CAVERNA"], [["ABISAL", "NEVARA", "KORVATH"], "NIDOS"]].find(([T]) => T.includes(k)); if (de && de[0].every((q) => h["T_" + q])) hazana(de[1]); return; }
      if (id.startsWith("C_")) { if (!CLASES.includes(id.slice(2))) return; (COL.hazanas = COL.hazanas || {})[id] = 1; if (clasesVencedoras().length === CLASES.length) hazana("CAMINOS"); } else if (Object.keys(HAZANAS).includes(id)) hazana(id);
    });
  }
  function hazanasDe(s, i) {
    const l = [], hazana = (id) => l.push(id), c = s.combate, h = heroeDe(s, i), z = haz(s, i), antes = i ? (c.recibidoG || [])[i] : c.recibidoAntes, jefe = (t) => c.enemigos.some((e) => e.tipo === t);
    c.enemigos.forEach((e) => { const k = jefeDe(s, e); if (!k) return; const r = rondas(c), bien = !h.caido && h.vida > 0 && PRUEBAS[k].ok(s, c, h, i, r); l.push("T_" + k, `M_${k}_${bien ? (s.dificultad >= 2 ? 3 : 2) : 1}_${r}_${h.clase}`); });
    if (jefe("J") && s.registroPiso && !s.registroPiso.pociones) hazana("SECO"); if (c.cant === 3 && !c.extra && antes !== undefined && z.recibido === antes) hazana("INTACTO"); if (c.cant === 3 && !c.extra && c.turno <= 1) hazana("RAYO");
    if (h.vida > 0 && h.vida * 10 <= h.vidaMax) hazana("FILO"); if (c.elites >= 2) hazana("ELITES"); if (c.extra === "guardian") hazana("CUEVA"); if (c.extra === "mimic") hazana("DIENTES"); if (z.mejor >= GOLPE_PESADO) hazana("GOLPE");
    if (c.extra === "puerta") hazana("PUERTA");
    if (!esFinal(s) || c.extra) return l;
    if (!c.quemo) hazana("PULMONES"); if (!(i ? (s.hazanas.comproG || {})[i] : s.hazanas.compro) && !s.hazanas.parcial) hazana("AUSTERO"); if (nGrupo(s) >= 3 && !c.cayo) hazana("JUNTOS"); if (s.sinVentajas) hazana("PURO"); if (s.dificultad >= 2) hazana("DURO"); if (s.dificultad >= 3) hazana("PESADILLA");
    if (["arma", "casco", "pechera", "botas"].some((p) => ((h[p] || {}).runa || {}).niv >= 4)) l.push("R_RUNA");
    if (s.dificultad >= 2) l.push("D_" + h.clase); hazana("C_" + h.clase); return l;
  }
  const gasto = (s) => { haz(s); const i = activoDe(s); if (i === 0) s.hazanas.compro = 1; else (s.hazanas.comproG = s.hazanas.comproG || {})[i] = 1; };

  /* ------------------------------------------------------------ HEROES POR GANAR [0.39, solo en la version de la app]
   * Gratis: tres clases, Normal y los pisos 1 a 3. Al comprar se elige un heroe; los demas piden su reto Y sus esquirlas, de uno en uno.
   * COL.paso = { pago, regalo, busca, abiertos, gana, av, dia }. El saldo no se guarda: es lo ganado menos el precio de los abiertos,
   * asi al juntar dos celulares en la nube nunca se paga dos veces. COL.fundador = ya jugaba en la web completa: al comprar los tiene todos. */
  let APP = false;
  const GRATIS = ["Guerrero", "Mago", "Picaro"], PISOS_GRATIS = 3, PRIMERA_DEL_DIA = 20;
  const RETOS = {
    Paladin: { esq: 150, meta: 2, sena: "SECO", txt: "Vence al jefe del piso 3 sin beber pociones en ese piso, en 2 partidas" },
    Berserker: { esq: 150, meta: 1, sena: "DURO", txt: "Vence a Ashkar en Difícil o Pesadilla" },
    Cazadora: { esq: 220, meta: 3, sena: "CUEVA", txt: "Vence 3 veces al Guardián de la Cueva" },
    Alquimista: { esq: 220, meta: 4, sena: "R_RECETA", txt: "Forja 4 objetos combinados, sumando todas tus partidas" },
    Cantor: { esq: 300, meta: 1, sena: "JUNTOS", txt: "Vence a Ashkar en un grupo de 3 o más sin que nadie caiga. Los compañeros IA cuentan" },
    Runista: { esq: 400, meta: 1, sena: "R_RUNA", txt: "Vence a Ashkar con una runa de nivel IV en tu equipo" },
    Nigromante: { esq: 400, meta: 1, sena: "R_HONDO", txt: "Supera el piso 10 del Abismo en Difícil o Pesadilla" },
  };
  const paso = () => COL.paso || (COL.paso = { pago: 0, regalo: "", busca: "", abiertos: {}, gana: 0, av: {}, dia: "" });
  const usarEdicion = (esApp) => { APP = !!esApp; };
  const esApp = () => APP, completo = () => !APP || !!paso().pago;
  const abierta = (k) => !APP || GRATIS.includes(k) || (!!paso().pago && (!!COL.fundador || paso().regalo === k || !!paso().abiertos[k]));
  const saldoEsq = () => Math.max(0, paso().gana - Object.keys(paso().abiertos).reduce((a, k) => a + (RETOS[k] ? RETOS[k].esq : 0), 0));
  const heroeListo = (k) => !!RETOS[k] && completo() && !abierta(k) && (paso().av[k] || 0) >= RETOS[k].meta && saldoEsq() >= RETOS[k].esq;
  const porGanar = () => CLASES.filter((k) => !abierta(k));
  const aviso = (txt) => COL.recientes.push({ tipo: "logro", txt });
  const conAvisoListo = (fn) => { const k = paso().busca, antes = heroeListo(k); fn(); if (!antes && heroeListo(k)) aviso("¡Ya puedes liberar al héroe que buscabas! Está en Tus héroes."); };
  function sumarEsquirlas(n) {
    if (!APP) { COL.fundador = 1; return; }
    conAvisoListo(() => { const p = paso(), extra = hoy() > p.dia ? PRIMERA_DEL_DIA : 0; if (extra) p.dia = hoy(); p.gana += n + extra;
      COL.recientes.push({ tipo: "esquirla", txt: `+${n} ${n > 1 ? "esquirlas" : "esquirla"}${extra ? ` y ${extra} más por tu primera partida del día` : ""}` }); });
  }
  /* solo cuenta el reto del heroe que buscas */
  function avanzarReto(senas) {
    if (!APP || !completo()) return; const p = paso(), k = p.busca, r = RETOS[k];
    if (!r || abierta(k) || !senas.includes(r.sena) || (p.av[k] || 0) >= r.meta) return;
    conAvisoListo(() => { p.av[k] = (p.av[k] || 0) + 1; aviso(p.av[k] >= r.meta ? "¡Reto cumplido!" : `Reto: ${p.av[k]} de ${r.meta}`); });
  }
  const esquirlasPorPiso = (s) => s.dificultad + limpiarJura(s.jura).length;
  /* al superar un piso. Los invitados lo cobran en su celular */
  function pagarEsquirlas(s) {
    const n = esquirlasPorPiso(s); s.esq = (s.esq || 0) + n; sumarEsquirlas(n); premiar(s, { t: "esq", v: n });
    if (s.piso === 10 && s.dificultad >= 2) { avanzarReto(["R_HONDO"]); premiar(s, { t: "hazanas", v: "R_HONDO" }); }
  }
  /* ---- 0.41: ASPECTOS. Solo cambian como se ve el heroe. En la web completa estan todos; en la app se regala uno al comprar
   * [COL.paso.asp] y los otros se ganan venciendo a Ashkar con ese heroe. Cual lleva puesto se guarda en los ajustes de cada celular */
  const ASPECTOS = {
    Guerrero: { nombre: "Piel de Lobo", txt: "Bajó con frío y subió con abrigo. Del lobo no quiere hablar." },
    Mago: { nombre: "Luna Vieja", txt: "El aprendiz, sesenta años después. La luna del sombrero todavía crece y mengua." },
    Picaro: { nombre: "Cráneo de Cuervo", txt: "La máscara la encontró en las Criptas. Las plumas llegaron solas." },
    Paladin: { nombre: "Alba de Hierro", txt: "La armadura que usó el primer Paladín de Valdren, la noche en que no amaneció.", reto: 1 },
    Berserker: { nombre: "Ceniza Roja", txt: "Se pintó con la ceniza de Ashkar. Todavía está tibia.", reto: 1 },
    Cazadora: { nombre: "Reina del Musgo", txt: "El bosque de abajo la dejó pasar. Ella lo dejó crecer.", reto: 1 },
    Alquimista: { nombre: "Doctor Cobre", txt: "Después de la tercera explosión, decidió trabajar con escafandra.", reto: 1 },
    Nigromante: { nombre: "Novio de la Tumba", txt: "Llegó tarde a una boda, hace trescientos años. Sigue vestido.", reto: 1 },
    Runista: { nombre: "Guardiana de Thrain", txt: "Las runas le subieron por los brazos y le encendieron el pelo.", reto: 1 },
    Cantor: { nombre: "Coro de Invierno", txt: "Cantó tan hondo que el aliento se le quedó en la barba, helado.", reto: 1 },
  };
  /* reto = vencer a Ashkar con esa clase en Dificil o Pesadilla, tambien en la web. COL.hazanas["D_" + clase] */
  const tieneAspecto = (k) => (ASPECTOS[k] || {}).reto ? completo() && !!(COL.hazanas || {})["D_" + k] : !!ASPECTOS[k] && (!APP || (!!paso().pago && (!!COL.fundador || paso().asp === k || !!(COL.hazanas || {})["C_" + k])));
  const llevaAspecto = (k) => tieneAspecto(k) && !!((COL.ajustes || {}).aspectos || {})[k];
  const ponerAspecto = (k, si) => { if (!tieneAspecto(k)) return false; const a = COL.ajustes.aspectos || (COL.ajustes.aspectos = {}); if (si) a[k] = 1; else delete a[k]; return true; };
  const regalarAspecto = (k) => { const p = paso(); if (!p.pago || p.asp || !ASPECTOS[k] || ASPECTOS[k].reto || tieneAspecto(k)) return false; p.asp = k; ponerAspecto(k, true); return true; };
  /* en plena partida. En una sala, el del invitado lo cambia quien manda */
  const vestirHeroe = (s, si) => { if (+si && ASPECTOS[s.clase]) s.asp = 1; else delete s.asp; };
  const comprado = () => { paso().pago = 1; };
  const regalar = (k) => { const p = paso(); if (!p.pago || p.regalo || !RETOS[k] || abierta(k)) return false; p.regalo = k; if (p.busca === k) p.busca = ""; return true; };
  const buscar = (k) => { if (!completo() || !RETOS[k] || abierta(k)) return false; paso().busca = k; return true; };
  const liberar = (k) => { if (!heroeListo(k)) return false; const p = paso(); p.abiertos[k] = 1; if (p.busca === k) p.busca = ""; return true; };

  /* ------------------------------------------------------------ DESAFIO DEL DIA [0.30] */
  const hoy = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const numDia = (f) => { const [a, m, d] = f.split("-").map(Number); return Math.round(Date.UTC(a, m - 1, d) / 86400000); };
  /* la clase cambia cada dia y no se repite hasta que pasan las 10; de lunes a viernes Normal, el fin de semana Dificil */
  function desafio(fecha = hoy()) {
    const n = numDia(fecha), vuelta = Math.floor(n / CLASES.length), o = { n: revuelve("orden" + vuelta) }, r = fila(o), l = CLASES.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    const obj = String(T.lista_obj_2).split(" "), sem = (n + 4) % 7; return { fecha, clase: l[n % CLASES.length], dificultad: sem === 0 || sem === 6 ? 2 : 1, regalo: obj[revuelve("regalo" + fecha) % obj.length], ...jugadaDelDia(fecha, l[n % CLASES.length]) };
  }
  /* 0.44: el desafio trae un companero IA y pide una jugada entre los dos. Solo entran las que salen con las dos primeras habilidades, para que
   * se pueda hacer desde el piso 1. abre y remata = { clase, accion, op }: quien hace que. tuya = 1 si abres tu, 0 si rematas */
  const JUGADA_PTS = 150, JUGADA_MAX = 5;
  function maneras(tabla, clase, tipo) { const l = []; ["habilidad", "hab2"].forEach((a) => { const x = (tabla[clase] || {})[a]; if (x && typeof x === "object") Object.keys(x).forEach((op) => { if (tipo.includes(x[op])) l.push({ clase, accion: a, op }); }); else if (x && tipo.includes(x)) l.push({ clase, accion: a, op: "" }); }); return l; }
  function jugadaDelDia(fecha, clase) {
    const por = {}; Object.keys(JUGADAS).forEach((id) => { const j = JUGADAS[id], fin = j.remata.split(" ").filter((r) => r !== "DEFINITIVA"); CLASES.forEach((otra) => { if (otra === clase) return;
      [[clase, otra, 1], [otra, clase, 0]].forEach(([a, b, tuya]) => { const x = maneras(ABRE, a, [j.abre])[0], y = maneras(REMATA, b, fin)[0]; if (x && y) (por[id] = por[id] || []).push({ jugada: id, socio: otra, abre: x, remata: y, tuya }); }); }); });
    const ids = Object.keys(por), id = ids[revuelve("jugada" + fecha) % ids.length], l = por[id]; return l[revuelve("socio" + fecha) % l.length];
  }
  /* lo que le toca al companero para que la jugada del dia salga: null si no es turno de ayudar */
  function parteDelSocio(s) { const d = s.diario; if (!d || !d.j || (d.hechas || 0) >= JUGADA_MAX || s.control !== "ia" || s.clase !== d.j.socio) return null; return d.j.tuya ? d.j.remata : d.j.abre; }
  function anotarDelDia(s, id, log) {
    const d = s.diario; if (!d || !d.j || d.j.jugada !== id || (d.hechas || 0) >= JUGADA_MAX) return; d.hechas = (d.hechas || 0) + 1;
    log.push({ t: "jugada", m: `Jugada del día: ${d.hechas} de ${JUGADA_MAX}. +${JUGADA_PTS} puntos.`, h: null });
  }
  const dias = () => (COL.diario || (COL.diario = {}));
  /* el primer intento del dia es el que cuenta; los demas son practica */
  function nuevoDiario(fecha = hoy()) {
    const d = desafio(fecha), s = nuevaPartida(d.clase, d.dificultad, false, true, [{ clase: d.socio, control: "ia" }]); s.diario = { fecha, fila: { n: revuelve("pelea" + fecha) }, cuenta: !dias()[fecha], j: { jugada: d.jugada, socio: d.socio, abre: d.abre, remata: d.remata, tuya: d.tuya }, hechas: 0 };
    if (s.diario.cuenta) dias()[fecha] = { p: 0, piso: 1, clase: d.clase, dif: d.dificultad, sigue: 1 };
    darObjeto(s, d.regalo); recalcular(s); s.vida = s.vidaMax; if (s.clase !== "Berserker") s.energia = s.energiaMax; const l = Object.keys(dias()).sort(); while (l.length > 40) delete dias()[l.shift()]; return s;
  }
  /* 1000 por piso superado, 25 por enemigo, 150 por cada jugada del dia [hasta 5], y cada turno resta 5: gana quien baja mas, y a igual piso, quien pelea mejor */
  const puntosDiario = (s) => (s.diario && s.diario.puntos !== undefined ? s.diario.puntos : Math.max(0, (s.piso - 1 + (s.escena === "victoria_final" ? 1 : 0)) * 1000 + (s.sellada ? 2000 : 0) + s.estadisticas.enemigos * 25 + (s.diario && s.diario.hechas || 0) * JUGADA_PTS - haz(s, 0).turnos * 5));
  function cerrarDiario(s, acabo = true) {
    if (!s.diario) return; delete s.diario.puntos; const total = puntosDiario(s); if (acabo) s.diario.puntos = total; if (!s.diario.cuenta) return; const d = dias()[s.diario.fecha] || {}; dias()[s.diario.fecha] = { ...d, p: total, piso: s.piso, clase: s.clase, dif: s.dificultad, j: s.diario.hechas || 0, gano: d.gano || (s.piso > 5 || s.escena === "victoria_final" ? 1 : 0), sigue: acabo ? 0 : 1 };
    if (rachaDiaria() >= 7) hazana("SEMANA");
  }
  function rachaDiaria(fecha = hoy()) { const v = new Set(Object.keys(dias()).filter((f) => dias()[f].p > 0 || !dias()[f].sigue).map(numDia)); let n = numDia(fecha), r = 0; if (!v.has(n)) n--; while (v.has(n)) { r++; n--; } return r; }

  /* ------------------------------------------------------------ EL JEFE DE LA SEMANA [0.56]
   * Cada lunes toca otro de los 11 jefes, con una regla distinta. Sale de la fecha: es igual para todos, sin servidor.
   * Todos pelean con el mismo nivel y el mismo equipo. Se intenta las veces que quieras y vale el mejor puntaje.
   * No da oro, medallas, logros ni records: va aparte, en COL.jefeSem[semana] = { p, k, clase, rondas, vida, gano, veces }.
   * s.reto = { n, k, regla, jura, fin }. Si la regla es un juramento va en s.reto.jura [asi no cuenta para el Honor]; si es un rasgo de piso, en s.rasgo. */
  const REGLAS_SEM = {
    SED: { nombre: "Garganta seca", jura: 1, txt: "No puedes beber Pociones de Vida" },
    ECO: { nombre: "Eco de la forja", txt: "Recuperas 8 de energía cada turno, pero el jefe tiene 14% más de vida" },
    CRISTAL: { nombre: "Huesos de cristal", jura: 1, txt: "Tienes 30% menos de vida" },
    PENUMBRA: { nombre: "Sin antorchas", txt: "Tienes 15% más de golpe crítico, pero el jefe pega 7% más" },
    RELOJ: { nombre: "La hora de Durgan", jura: 1, txt: "Desde el turno 5, el jefe pega 20% más fuerte cada turno" },
    ESPORAS: { nombre: "Esporas", txt: "Cada turno el jefe pierde 2% de su vida y tú 3%, aunque eso nunca te mata" },
    TAMBORES: { nombre: "Tambores", txt: "El jefe tiene 12% menos de vida, pero pega 14% más" },
    DERRUMBE: { nombre: "Techo flojo", txt: "Cada 3 turnos caen piedras: 6% de vida al jefe y 8% a ti" },
  };
  const NIVEL_SEM = 10, EQUIPO_SEM = { arma: 18, casco: 5, pechera: 7, botas: 5, pociones: 2, elixires: 1, antidotos: 1 };
  /* [% de vida, % de ataque] sobre el jefe de siempre en Dificil, para que los 11 cuesten parecido con ese equipo. Medido con pruebas/simular_semana.js */
  const PESO_SEM = { GORRASH: [440, 322], COLOSO: [363, 265], TEJEDORA: [364, 271], GUARDIAN: [222, 215], CUARZO: [229, 204], CAVADOR: [283, 189], ASHKAR: [388, 149], ABISAL: [70, 68], NEVARA: [66, 73], KORVATH: [63, 63], PUERTA: [22, 19] };
  /* lo mismo segun la regla, para que una semana no sea el doble de dificil que otra */
  const PESO_REGLA = { SED: [108, 108], ECO: [104, 104], CRISTAL: [94, 94], PENUMBRA: [102, 102], RELOJ: [85, 85], ESPORAS: [106, 106], TAMBORES: [103, 103], DERRUMBE: [107, 107] };
  /* [vida, ataque] de mas para los heroes que con el mismo equipo salen peor parados. La pantalla lo dice */
  const PAREJO = { Mago: [35, 13], Picaro: [40, 8], Paladin: [22, 10], Berserker: [25, 0], Alquimista: [38, 9], Runista: [22, 6], Cazadora: [-20, -4] };
  const PISO_SEM = { ASHKAR: 5, ABISAL: 10, NEVARA: 10, KORVATH: 10, PUERTA: 15 };
  function jefeSemana(fecha = hoy()) {
    const n = Math.floor((numDia(fecha) + 3) / 7), ks = Object.keys(JEFES), rs = Object.keys(REGLAS_SEM), regla = rs[(n * 3 + 2) % rs.length];
    return { n, k: ks[(n * 7 + 5) % ks.length], regla, ...REGLAS_SEM[regla], faltan: 7 - ((numDia(fecha) + 3) % 7) };
  }
  const semanasJefe = () => COL.jefeSem || (COL.jefeSem = {});
  const marcaSemana = (n = jefeSemana().n) => (COL.jefeSem || {})[n] || null;
  const pisoReto = (k) => PISO_SEM[k] || (CUEVAS[k] ? 4 : 3);
  const nombreJefe = (k) => D.lore["BES_" + JEFES[k].bes].nombre;
  /* su nombre dentro de una frase: "el Coloso de la Forja"; con a = true, "al Coloso de la Forja" */
  const jefeEnFrase = (k, a = false) => { const n = nombreJefe(k), x = k === "GUARDIAN" ? n.replace(/^El /, "el ") : { COLOSO: "el ", ABISAL: "el ", CUARZO: "la " }[k] ? { COLOSO: "el ", ABISAL: "el ", CUARZO: "la " }[k] + n : n; return a ? `a ${x}`.replace(/^a el /, "al ") : x; };
  /* el heroe de la semana: mismo nivel, mismos puntos y mismas piezas para todos. dado: los talentos y los puntos no se sortean */
  function nuevoReto(clase, que = jefeSemana()) { mudo = true; try { return armarReto(clase, que); } finally { mudo = false; } } /* mudo: nada de esto entra a tu Codice */
  function armarReto(clase, que) {
    const s = nuevaPartida(clase, 2, false, true), R = REGLAS_SEM[que.regla], E = EQUIPO_SEM, k = que.k; delete s.jura; delete s.semJ; delete s.semN;
    s.reto = { n: que.n, k, regla: que.regla, ...(R.jura ? { jura: que.regla } : {}) }; s.nivel = NIVEL_SEM; s.xpSig = 100 + 60 * (NIVEL_SEM - 1);
    s.arma = { nombre: `${ARMA_COFRE[clase]} Raro`, dano: D.clases[clase].arma_dano + E.arma, runa: sinRuna() }; [["casco", "Casco"], ["pechera", "Armadura"], ["botas", "Botas"]].forEach(([p, n]) => { s[p] = { nombre: `${n} Raro de ${clase}`, def: E[p], runa: sinRuna() }; });
    Object.assign(s, { pociones: que.regla === "SED" ? 0 : E.pociones, elixires: E.elixires, antidotos: E.antidotos, oro: 0 }); if (PAREJO[clase]) [s.bonusVida, s.bonusAtk] = PAREJO[clase]; recalcular(s);
    s.puntosPendientes = NIVEL_SEM - 1; while (s.puntosPendientes > 0) iaGastarPunto(s); [3, 5, 7].forEach((n) => elegirTalento(s, n, 1)); if (clase === "Nigromante") s.almas = ["A2", "N2"];
    recalcular(s); s.vida = s.vidaMax; s.energia = clase === "Berserker" ? cfg("ira_inicial") : s.energiaMax;
    s.piso = pisoReto(k); s.abismo = s.piso > 5; abrirPiso(s); s.oferta = null; s.mapa = null; s.contrato = null; delete s.rasgo;
    if (REYES[k]) s.rey = k; if (CUEVAS[k]) s.cueva = k; if (DRAGONES[k] && k !== "ASHKAR") s.dragon = k; s.horda = s.hordasTotal - 1;
    s.reto.log = nuevaHorda(s, CUEVAS[k] ? "guardian" : k === "PUERTA" ? "puerta" : null); if (!R.jura) s.rasgo = que.regla;
    const e = s.combate.enemigos[0], [v, a] = PESO_SEM[k], [rv, ra] = PESO_REGLA[que.regla], q = (!R.jura && RASGOS[que.regla]) || {}; s.combate.enemigos.length = 1; s.combate.cant = 1; s.combate.pagan = 0;
    e.max = e.hp = Math.max(1, Math.round(e.max * v * rv * (100 + (q.vida || 0)) / 1e6)); e.atk = Math.max(1, Math.round(e.atk * a * ra * (100 + (q.atk || 0)) / 1e6)); s.reto.log.push({ t: "info", m: `Regla de la semana, ${R.nombre}: ${R.txt[0].toLowerCase() + R.txt.slice(1)}.` }); return s;
  }
  /* ganar vale 5000, mas 100 por cada ronda que te sobre de 40 y 20 por cada 1% de vida que te quede. Si caes, hasta 3000 segun lo que le quitaste */
  const PTS_SEM = { gana: 5000, tope: 40, ronda: 100, vida: 20, cae: 3000 };
  function puntosReto(gano, rondas, vida, quitado) { const P = PTS_SEM; return gano ? P.gana + Math.max(0, P.tope - rondas) * P.ronda + Math.round(vida) * P.vida : Math.max(0, Math.min(P.cae - 1, Math.floor(P.cae * quitado))); }
  function cerrarReto(s, log, gano) {
    LOGH = null; const c = s.combate, e = c.enemigos[0], r = rondas(c), vida = gano ? Math.max(1, Math.round((s.vida * 100) / s.vidaMax)) : 0, parte = 1 - Math.max(0, e.hp) / e.max, quitado = e.dra === "KORVATH" ? (c.levanto ? 0.7 + 0.3 * (1 - Math.max(0, e.hp) / (e.max * LEVANTA / 100)) : 0.7 * parte) : parte;
    const p = puntosReto(gano, r, vida, Math.max(0, Math.min(1, quitado))), T = semanasJefe(), x = T[s.reto.n], mejor = !x || p > x.p;
    T[s.reto.n] = mejor ? { p, k: s.reto.k, clase: s.clase, rondas: r, vida, gano: gano ? 1 : 0, veces: (x ? x.veces : 0) + 1 } : { ...x, veces: x.veces + 1 }; const l = Object.keys(T).map(Number).sort((a, b) => a - b); while (l.length > 30) delete T[l.shift()];
    s.reto.fin = { gano: gano ? 1 : 0, p, rondas: r, vida, quitado: Math.round(Math.max(0, Math.min(1, quitado)) * 100), mejor: mejor ? 1 : 0, antes: x ? x.p : 0 }; s.escena = "reto_fin"; if (gano) s.combate = null;
    log.push(gano ? { t: "jefe", m: `${nombreJefe(s.reto.k)} cae en ${r} ${r > 1 ? "rondas" : "ronda"}. ${p} puntos.` } : { t: "dano", m: `Caes frente ${jefeEnFrase(s.reto.k, true)}. ${p} puntos.` }); return { log, fin: gano ? "victoria" : "derrota" };
  }

  /* ------------------------------------------------------------ EVENTOS DE PASILLO */
  // v7.1: el Cofre solitario sale el doble que los demas eventos
  const TIPOS_EVENTO = ["altar", "fuente", "nell", "cofre", "runa", "cofre"];
  /* En grupo, cada heroe vive el mismo evento por su cuenta; la runa del pasillo es una para todos [rr] */
  function crearEvento(s, tipo = null, rrFija = null) {
    tipo = tipo || TIPOS_EVENTO[azar(TIPOS_EVENTO.length)];
    const ev = { tipo, hecho: false, resultado: "" };
    if (tipo === "altar") ev.costo = div(s.vidaMax * cfg("altar_costo"), 100);
    if (tipo === "nell") {
      const p = precios(s);
      const pct60 = (x) => div(x * cfg("ambulante_pct"), 100);
      ev.precios = { pocion: pct60(p.pocion), elixir: pct60(p.elixir), antidoto: pct60(p.antidoto) };
      ev.stock = cfg("ambulante_stock");
      ev.frase = T["nellf_" + (azar(6) + 1)];
      if (s.clase === "Nigromante" && pct(50)) ev.frase = T.nellf_NIG;
      const nk = { Cazadora: "CAZ", Runista: "RUN", Cantor: "CAN" }[s.clase];
      if (nk && pct(50)) ev.frase = T["nellf_" + nk];
      if (s.clase === "Alquimista" && !s.regaloNell) {
        s.regaloNell = 1;
        s.pociones += 1; secar(s);
        ev.frase = jura(s, "SED") ? T.nellf_ALQ : `${T.nellf_ALQ} [+1 Pocion]`;
      }
    }
    if (tipo === "runa") {
      const rr = rrFija !== null ? rrFija : azar(4);
      ev.rr = rr;
      ev.hecho = true;
      if (rr === 3) {
        const oro = cfg("runa_oro_base") + s.piso * cfg("runa_oro_piso");
        s.oro += oro;
        ev.runa = "ORO";
        ev.resultado = `Runa de Recompensa: se deshace en ${oro} monedas de oro.`;
      } else {
        s.runaActiva = ["DOBLE", "REGEN", "INVIS"][rr];
        ev.runa = s.runaActiva;
        ev.resultado = {
          DOBLE: `Runa de Doble Dano: en la proxima horda haces dano x2 durante ${cfg("runa_doble_turnos")} turnos.`,
          REGEN: `Runa de Regeneracion: en la proxima horda recuperas ${cfg("runa_regen_pct")}% de vida y 10 de energia cada turno, durante ${cfg("runa_regen_turnos")} turnos.`,
          INVIS: "Runa de Invisibilidad: en la proxima horda los enemigos no te encuentran y pierden su primer turno.",
        }[ev.runa];
      }
    }
    return ev;
  }

  /* accion: "si" acepta el evento [ofrecer sangre, beber, abrir]; devuelve un log si empieza una pelea */
  function resolverEvento(s, accion) { return fijo(s, `evento${s.horda}`, () => vivirEvento(s, accion)); }
  function vivirEvento(s, accion) {
    const ev = s.evento;
    if (!ev || ev.hecho) return null;
    if (accion !== "si" && !(ev.tipo === "hoguera" && accion === "afilar")) { cerrarEvento(s); return null; }
    ev.hecho = true;
    if (ev.tipo === "hoguera") {
      if (accion === "afilar") { s.bonusAtk += HOGUERA_ATK; recalcular(s); ev.que = "afilar"; ev.resultado = `La piedra canta sobre el filo: +${HOGUERA_ATK} de Ataque permanente.`; return null; }
      const c = Math.min(s.vidaMax - s.vida, div(s.vidaMax * HOGUERA_VIDA, 100)); s.vida += c;
      if (s.clase !== "Berserker") s.energia = s.energiaMax;
      ev.que = "dormir"; ev.resultado = `Duermes con un ojo abierto: recuperas ${c} de vida${s.clase === "Berserker" ? "" : " y toda tu energía"}.`;
      return null;
    }
    if (ev.tipo === "altar") {
      if (s.vida <= ev.costo) { ev.resultado = "No sobrevivirias al ritual. Te alejas."; ev.malo = true; return null; }
      s.vida -= ev.costo;
      const r = azar(3);
      if (r === 0) { s.bonusAtk += cfg("altar_atk"); ev.resultado = `+${cfg("altar_atk")} de Ataque permanente`; }
      else if (r === 1) { s.bonusDef += cfg("altar_def"); ev.resultado = `+${cfg("altar_def")} de Defensa permanente`; }
      else { s.bonusVida += cfg("altar_vida"); ev.resultado = `+${cfg("altar_vida")} de Vida maxima permanente`; }
      ev.resultado = `El altar bebe tu sangre: pierdes ${ev.costo} HP. Recibes ${ev.resultado}.`;
      recalcular(s);
    } else if (ev.tipo === "fuente") {
      const r = azar(100);
      if (r < 55) { const c = div(s.vidaMax * 30, 100); s.vida = Math.min(s.vidaMax, s.vida + c); ev.resultado = `Agua bendita: recuperas ${c} HP.`; }
      else if (r < 80) { const c = div(s.vidaMax * 15, 100); s.vida = Math.min(s.vidaMax, s.vida + c); s.energia = s.energiaMax; ev.resultado = `Agua arcana: recuperas ${c} HP y toda tu energia.`; }
      else { const p = div(s.vidaMax * 10, 100); s.vida = Math.max(1, s.vida - p); ev.resultado = `El agua estaba podrida. Pierdes ${p} HP.`; ev.malo = true; }
    } else if (ev.tipo === "cofre") {
      if (pct(cfg("prob_mimic"))) {
        // el Mimic despierta para todo el grupo: los demas dejan su evento
        cadaHeroe(s, () => { s.evento = null; });
        return nuevaHorda(s, "mimic");
      }
      s.evento = null;
      s.cofre = generarCofre(s, 1, "entre_hordas", "pasillo");
      s.escena = "cofre";
    }
    return null;
  }
  function comprarNell(s, que) {
    const ev = s.evento;
    if (!ev || ev.tipo !== "nell") return "";
    if (ev.stock <= 0) return "Ya no me queda nada. Cuidate ahi abajo, de verdad.";
    if (que === "pocion" && jura(s, "SED")) return "Me dijeron que juraste no beber. Yo no rompo juramentos ajenos.";
    const p = ev.precios[que];
    if (s.oro < p) return "Con eso no me alcanza. Junta un poco mas y vuelve.";
    s.oro -= p; gasto(s);
    s[{ pocion: "pociones", elixir: "elixires", antidoto: "antidotos" }[que]] += 1;
    ev.stock -= 1;
    ev.frase = T[`nellp_${{ pocion: "P", elixir: "E", antidoto: "A" }[que]}${azar(2) + 1}`];
    return null;
  }
  function cerrarEvento(s) { s.evento = null; terminarPendientes(s, "entre_hordas"); }
  function pocionPasillo(s) {
    if (s.pociones <= 0 || s.vida >= s.vidaMax) return 0;
    s.pociones -= 1;
    if (s.registroPiso) s.registroPiso.pociones += 1;
    const antes = s.vida;
    s.vida = Math.min(s.vidaMax, s.vida + destilar(s, 50 + acc(s, "CALQUIMIA")));
    return s.vida - antes;
  }
  function comprarFragmento(s) {
    if (s.fragmento) return "Ya tienes el Fragmento de Runa.";
    const p = precios(s).fragmento;
    if (s.oro < p) return "Te falta oro.";
    s.oro -= p; gasto(s);
    s.fragmento = true;
    descubrir("REL_FRAG");
    recalcular(s);
    return null;
  }

  /* Vista previa para comparar: aplica un cambio sobre una copia y devuelve que estadisticas cambian */
  const STATS = [["vidaMax", "Vida"], ["ataque", "Ataque"], ["defensa", "Defensa"], ["critico", "Critico"], ["energiaMax", "Energia"]];
  function comparar(s, cambio) {
    const copia = JSON.parse(JSON.stringify(s));
    copia.inv = copia.inv.slice();
    cambio(copia);
    recalcular(copia);
    return STATS.filter(([k]) => copia[k] !== s[k]).map(([k, n]) => ({ nombre: n, antes: s[k], despues: copia[k] }));
  }
  function compararObjeto(s, cod) {
    return comparar(s, (c) => { const i = c.inv.findIndex((x) => !x); if (i >= 0) c.inv[i] = { cod, cd: 0 }; else c.inv.push({ cod, cd: 0 }); });
  }
  function compararReceta(s, k) {
    const r = recetas()[k];
    if (r.res === "CORONA") return [];
    return comparar(s, (c) => {
      [r.c1, r.c2].forEach((cod) => { const i = c.inv.findIndex((x) => x && x.cod === cod); if (i >= 0) c.inv[i] = null; });
      const i = c.inv.findIndex((x) => !x);
      if (i >= 0) c.inv[i] = { cod: r.res, cd: 0 }; else c.inv.push({ cod: r.res, cd: 0 });
    });
  }

  /* ------------------------------------------------------------ TIENDA */
  function comprar(s, que) {
    const p = precios(s);
    if (que === "pocion" && jura(s, "SED")) return "Juraste no beber Pociones de Vida.";
    if (que === "descanso" && jura(s, "VELA")) return "Juraste no descansar.";
    if (s.oro < p[que]) return "Te falta oro.";
    s.oro -= p[que]; gasto(s);
    if (que === "pocion") s.pociones += 1;
    if (que === "elixir") s.elixires += 1;
    if (que === "antidoto") s.antidotos += 1;
    if (que === "forja") { s.arma = { ...s.arma, dano: s.arma.dano + 4 }; s.forjas += 1; recalcular(s); }
    if (que === "descanso") { s.vida = s.vidaMax; s.energia = s.energiaMax; }
    return null;
  }
  /* En grupo, cada uno compra lo suyo y toca "Listo"; se baja cuando estan todos */
  function avanzarPiso(s) {
    s.listo = true;
    for (let i = 0; i < nGrupo(s); i++) if (!heroeDe(s, i).listo) return false;
    cadaHeroe(s, () => { s.listo = false; });
    s.piso += 1; s.puerta = 0;
    entrarPiso(s);
    return true;
  }
  function cancelarListo(s) { s.listo = false; }


  /* ------------------------------------------------------------ IA [companeros del grupo y pruebas]
   * La misma IA que juega las partidas de prueba [pruebas/simular_motor.js]: elige la accion de la pelea,
   * reparte los puntos, abre los cofres y compra en la tienda. En grupo tambien levanta y cura aliados. */
  const nv = (s) => vivos(s).length;
  function iaAliadoMal(s, umbral) {
    let peor = -1;
    aliados(s).forEach((i) => {
      const h = heroeDe(s, i);
      if (pctVida(h) < umbral && (peor < 0 || pctVida(h) < pctVida(heroeDe(s, peor)))) peor = i;
    });
    return peor;
  }
  function iaCaido(s) {
    for (let i = 0; i < nGrupo(s); i++) if (i !== activoDe(s) && heroeDe(s, i).caido) return i;
    return -1;
  }
  function iaUsarA2(s) {
    const k = s.clase, n = nv(s);
    if (k === "Paladin") return s.vida < s.vidaMax * 0.5 || iaAliadoMal(s, 40) >= 0;
    if (k === "Berserker") return s.vida > s.vidaMax * 0.6 && n >= 2;
    if (k === "Picaro") return s.combate.venAcum > 0 || n === 1;
    if (k === "Nigromante") return s.vida < s.vidaMax * 0.7 || n === 1;
    if (k === "Alquimista") return !(s.combate.breb && s.combate.breb.t > 0) || iaSinBrebaje(s) >= 0;
    if (k === "Cazadora") return vivos(s).some((e) => e.atrapado > 0 || e.marca > 0) || n === 1;
    if (k === "Runista") return true;
    if (k === "Cantor") return n === 1 || s.combate.ritmo >= 3;
    return n === 1 || !puedeHabilidad(s);
  }
  function iaSinBrebaje(s) {
    const i = aliados(s).find((j) => { const b = combateDe(s, j).breb; return !(b && b.t > 0); });
    return i === undefined ? -1 : i;
  }
  function iaUsarA3(s) {
    const k = s.clase, n = nv(s);
    if (k === "Guerrero") return enGrupo(s) ? s.vida > s.vidaMax * 0.6 && n >= 2 : s.vida < s.vidaMax * 0.5 && n >= 2;
    if (k === "Mago") return vivos(s).some((e) => e.tipo === "C");
    if (k === "Picaro") return s.vida < s.vidaMax * 0.5 && n >= 2;
    if (k === "Paladin") return n >= 2;
    if (k === "Nigromante") return s.combate.espectros.length > 0 && (s.combate.espectros[0].t <= 1 || s.combate.espectros[0].hp < s.combate.espectros[0].max * 0.35);
    if (k === "Cazadora") return !vivos(s).some((e) => e.marca > 0);
    if (k === "Runista") return !s.combate.circulo && (vivos(s).some(esJefe) || n >= 2) && s.tablilla.length >= 1;
    if (k === "Cantor") return n >= 2 || vivos(s).some(esJefe);
    if (k === "Alquimista") return acumHorda(s) >= 3 || vivos(s).some((e) => e.hp <= danoCatal(s));
    return n >= 2 && s.energia < s.costoDef;
  }
  /* Orden en que la IA gasta los puntos: definitiva, habilidad principal, pasiva, activa 2, activa 3 */
  const IA_PUNTOS = ["def", "hab", "pas", "a2", "a3", "attr"];
  function iaGastarPunto(s) {
    const ops = opcionesPunto(s).filter((o) => o.ok);
    const orden = s.clase === "Alquimista" ? ["def", "a3", "hab", "pas", "a2", "attr"]
      : s.clase === "Nigromante" ? ["def", "hab", "a3", "pas", "a2", "attr"]
        : ["Cazadora", "Runista", "Cantor"].includes(s.clase) ? ["def", "a2", "hab", "pas", "a3", "attr"] : IA_PUNTOS;
    const parte = parteDelSocio(s), id1 = parte ? (parte.accion === "hab2" ? "a2" : "hab") : ""; /* primero, lo que pide la jugada del dia */
    const o = (id1 && !s[id1 + "R"] ? [id1] : []).concat(orden).map((id) => ops.find((x) => x.id === id)).find(Boolean) || ops.find((x) => x.id === "attr") || ops[0];
    elegirPunto(s, o.id);
  }
  function iaNigromante(s, a) {
    const c = s.combate;
    const jefe = vivos(s).some((e) => ["J", "W", "D"].includes(e.tipo));
    if (a === "definitiva" && s.almas.length < Math.min(2, maxAlmas(s)) && !jefe && vivos(s).length < 3) a = puedeHabilidad(s) && !c.espectros.length ? "habilidad" : "atacar";
    if (a === "atacar" && !c.espectros.length && puedeHabilidad(s)) a = "habilidad";
    if (a === "habilidad" && c.espectros.length >= (s.tal.legion ? 2 : 1) && c.espectros[0].t > 1) a = "atacar";
    if (a !== "habilidad") return a;
    const pref = s.vida < s.vidaMax * 0.5 ? ["C3", "C1", "N4", "N2", "JC", "WR", "B4"] : jefe ? ["J", "JC", "JT", "W", "WG", "X", "WR", "A4", "A2", "B3", "B4"] : vivos(s).length >= 3 ? ["B1", "B3", "J", "JT", "JC", "WG", "A4", "A2"] : ["J", "JC", "JT", "WG", "X", "WR", "A4", "A2", "B3", "B4", "N4"];
    for (const k of pref) { const i = s.almas.indexOf(k); if (i >= 0) return "habilidad:" + i; }
    return s.almas.length >= maxAlmas(s) ? "habilidad:0" : "habilidad:ESQ";
  }
  function iaAlquimista(s, a) {
    const c = s.combate;
    if (c.pocCampo > 0 && s.vida < s.vidaMax * 0.5) return "campo";
    const caido = iaCaido(s);
    if (c.pocCampo > 0 && caido >= 0) return "campo:" + caido;
    const mal = iaAliadoMal(s, 35);
    if (c.pocCampo > 0 && mal >= 0) return "campo:" + mal;
    if (a === "habilidad") {
      if (!(c.veneno > 0 && c.venAcum > 0)) return "habilidad:VEN";
      if (!(c.quemado > 0 && c.queAcum > 0)) return "habilidad:FUE";
      return pd(s) === 5 ? "habilidad:VEN" : "habilidad:ESC";
    }
    if (a === "hab2") {
      const otro = iaSinBrebaje(s);
      const dest = otro >= 0 ? otro : "yo";
      let t = "FURIA";
      if (dest === "yo" && s.vida < s.vidaMax * 0.5) t = s.a2R >= 1 ? "PIEL" : "FURIA";
      else if (dest === "yo" && s.a2R >= 3) t = "HALCON";
      if (dest !== "yo" && s.a2R >= 2) t = "PRESTEZA";
      return `hab2:${t}:${dest}`;
    }
    return a;
  }
  function iaCazadora(s, a) {
    const c = s.combate;
    const v = vivos(s);
    const jefe = v.some(esJefe);
    if (a === "hab2") {
      const i = c.enemigos.findIndex((e) => e.hp > 0 && (e.atrapado > 0 || e.marca > 0));
      return { a, i: Math.max(0, i) };
    }
    if (a === "hab3") {
      const m = v.slice().sort((x, y) => y.hp - x.hp)[0];
      return { a, i: c.enemigos.indexOf(m) };
    }
    if (a === "definitiva" && c.trampas.length < 2 && !jefe && v.length < 3 && s.energia < s.energiaMax) a = puedeHabilidad(s) ? "habilidad" : "atacar";
    if (a === "habilidad") {
      if (c.trampas.length >= trampasMax(s)) return { a: "atacar", i: 0 };
      if (s.habR >= 4 && s.vida < s.vidaMax * 0.5 && !c.trampas.includes("SENUELO")) return { a: "habilidad:SENUELO", i: 0 };
      if (v.length >= 3) return { a: "habilidad:MINA", i: 0 };
      if (v.length === 2 && s.habR >= 2 && !c.trampas.includes("RED") && c.trampas.length) return { a: "habilidad:RED", i: 0 };
      return { a: jefe && c.trampas.includes("CEPO") ? "habilidad:MINA" : "habilidad:CEPO", i: 0 };
    }
    return { a, i: 0 };
  }
  function iaRunista(s, a) {
    const v = vivos(s);
    const jefe = v.some(esJefe);
    const falta = (k) => s.tablilla.includes(k);
    if (a === "definitiva" && !jefe && v.length < 2 && s.energia < s.energiaMax) a = "habilidad";
    if (a === "hab3") return s.vida < s.vidaMax * 0.6 && falta("H") ? "hab3:H" : falta("F") && v.length >= 2 ? "hab3:F" : falta("T") ? "hab3:T" : "hab3";
    if (a === "habilidad") {
      const u = s.tablilla[s.tablilla.length - 1];
      if (s.vida < s.vidaMax * 0.5) return u === "F" ? "habilidad:H" : "habilidad:F"; // Vapor
      if (v.length >= 2) return "habilidad:F";
      return pd(s) === 5 || !u || u === "T" ? "habilidad:T" : "habilidad:H";
    }
    return a;
  }
  function iaCantor(s, a) {
    const c = s.combate;
    const mal = s.vida < s.vidaMax * 0.5 || iaAliadoMal(s, 50) >= 0;
    if (a === "definitiva" && c.ritmo < 3) a = puedeHabilidad(s) ? "habilidad" : "atacar";
    if (a === "habilidad") {
      const quiere = mal ? "BALADA" : enGrupo(s) || nv(s) === 1 ? "MARCHA" : s.habR >= 3 ? "REQUIEM" : "MARCHA";
      return "habilidad:" + (c.ritmo >= 4 && !mal ? s.cancion : quiere);
    }
    return a;
  }
  /* A que enemigo apunta la IA [la Cazadora elige; las demas, el primero] */
  function iaObjetivo(s, a) {
    if (s.combate.tac && (s.clase !== "Cazadora" || (a !== "hab2" && a !== "hab3"))) return Math.max(0, s.combate.enemigos.indexOf(frenteDe(s) || capitanDe(s))); /* primero el del frente; despues, el que manda */
    if (s.clase !== "Cazadora" || (a !== "hab2" && a !== "hab3")) return 0;
    return iaCazadora(s, a).i;
  }
  /* La accion de pelea del heroe activo */
  function iaAccion(s) {
    let a = "atacar";
    const activo = s.inv.findIndex((x) => x && x.cd === 0 && objeto(x.cod).tipo === "A" && !["A_TAMBOR", "A_CLEPSIDRA"].includes(x.cod));
    const caido = enGrupo(s) ? iaCaido(s) : -1;
    if (s.vida < s.vidaMax * 0.35 && s.pociones > 0) a = "pocion";
    else if (caido >= 0 && s.pociones > 0 && s.clase !== "Alquimista") a = "pocion:" + caido;
    else if (activo >= 0 && nv(s) >= 2) a = "activo:" + activo;
    else if (puedeDefinitiva(s)) a = "definitiva";
    else if (puedeHab3(s) && iaUsarA3(s)) a = "hab3";
    else if (puedeHab2(s) && iaUsarA2(s)) a = "hab2";
    else if (puedeHabilidad(s) && (s.clase !== "Berserker" || s.vida > s.vidaMax * 0.5)) a = "habilidad";
    if (s.clase === "Alquimista") {
      a = iaAlquimista(s, a);
      if (a === "atacar" && caido >= 0 && s.pociones > 0) a = "pocion:" + caido;
    }
    if (s.clase === "Nigromante") a = iaNigromante(s, a);
    if (s.clase === "Cazadora") a = iaCazadora(s, a).a;
    if (s.clase === "Runista") a = iaRunista(s, a);
    if (s.clase === "Cantor") a = iaCantor(s, a);
    if (s.combate.puerta) { /* la IA sigue lo que pide la runa y guarda el frasco para una emergencia */
      const q = s.combate.puerta, falta = !q.hecho && q.trazos < TRAZOS[q.fase];
      if (s.vida < s.vidaMax * 0.35 && s.frasco === 1 && !s.pociones) a = "frasco";
      else if (s.vida >= s.vidaMax * 0.35 && falta) { if (q.pide === "GOLPE") a = "atacar"; else if (q.pide === "TEMPLE") a = "esquivar"; else if (!/^(hab|def)/.test(a) && puedeHabilidad(s)) a = s.clase === "Nigromante" ? "habilidad:ESQ" : "habilidad"; }
    }
    if (!/^(pocion|campo|frasco|activo|esquivar)/.test(a) && !s.combate.puerta) { /* 0.40: si alguien dejo una abertura, la remata; la de una persona, antes que su definitiva */
      const j = jugadasListas(s).filter((x) => x.ok && x.accion !== "definitiva" && (s.clase !== "Berserker" || s.vida > s.vidaMax * 0.3)).sort((x, y) => y.n - x.n)[0];
      if (j && (a !== "definitiva" || heroeDe(s, j.de).control !== "ia")) a = j.accion + (j.op ? ":" + j.op : "");
    }
    const parte = parteDelSocio(s); /* 0.44: el companero abre la jugada del dia si no hay otra abertura suya esperando, o la remata si ya le abriste */
    if (parte && !/^(pocion|campo|frasco|activo)/.test(a) && (habilidades(s).find((h) => h.accion === parte.accion) || {}).ok) {
      const mia = (s.combate.abre || {})[activoDe(s)], lista = jugadaCon(s, parte.accion, parte.op), op = parte.op ? ":" + parte.op : s.clase === "Nigromante" && parte.accion === "habilidad" ? ":ESQ" : "";
      if (s.diario.j.tuya ? lista && lista.id === s.diario.j.jugada : !mia || s.combate.turno - mia.r > 1) a = parte.accion + op;
    }
    if (s.combate.reina && a === "atacar") a = "esquivar"; /* 0.45: ante los espejos no se golpea; el marcado por Grumm se aparta */
    if (s.combate.hondo && s.combate.marcado === activoDe(s) && !/^(pocion|campo|frasco)/.test(a)) a = "esquivar";
    if (s.combate.mazo && !/^(pocion|campo|frasco)/.test(a)) a = "esquivar"; /* 0.44 */
    else if (s.combate.seda > 1 && /^(atacar|hab|def)/.test(a)) a = "esquivar";
    if (pd(s) === 5 && s.combate.cargando) a = "esquivar"; // 0.20: tambien los dragones del Abismo [pisos 10, 15...]
    return a;
  }
  /* Juega los turnos de los heroes que maneja la IA hasta que le toque a una persona o termine la pelea */
  function jugarIA(s, esIA = (h) => h.control === "ia") {
    const log = [];
    let r = { log };
    let vueltas = 0;
    while (s.combate && s.escena === "combate" && vueltas < 60) {
      const i = s.combate.turnoDe || 0;
      const h = heroeDe(s, i);
      if (!esIA(h)) break;
      activar(s, i);
      let intentos = 0;
      do {
        const a = intentos >= 4 ? "atacar" : iaAccion(s);
        r = accionJugador(s, a, iaObjetivo(s, a));
        r.log.forEach((x) => { if (enGrupo(s) && x.h === undefined) x.h = i; log.push(x); });
        intentos++;
      } while (r.sinTurno && !r.fin && s.combate && s.combate.turnoDe === i && intentos < 6);
      if (r.fin) break;
      vueltas++;
    }
    return { log, fin: r.fin, turnoDe: s.combate ? s.combate.turnoDe : 0 };
  }
  /* Un paso del cofre: equipa si es mejor que lo que lleva */
  function iaCofre(s) {
    const it = s.cofre.cola[0];
    if (!it) { resolverCofre(s, false); return; }
    let mejor;
    if (it.clase === "equipo") mejor = it.pieza === "arma" ? it.item.dano >= s.arma.dano : it.item.def >= s[it.pieza].def;
    else mejor = !s[it.pieza] || it.item.tier >= s[it.pieza].tier;
    resolverCofre(s, mejor);
  }
  /* Compras de Tobias: descanso, una receta, el Fragmento, pociones y runas */
  function iaTienda(s) {
    while (s.puntosPendientes > 0) iaGastarPunto(s);
    comprar(s, "descanso");
    const rs = recetas();
    for (let k = 0; k < rs.length; k++) if (!forjarReceta(s, k)) break;
    if (!s.fragmento && s.oro > precios(s).fragmento + 60) comprarFragmento(s);
    if (s.pociones < 4) while (!comprar(s, "pocion") && s.pociones < 4);
    ["arma", "casco", "pechera", "botas"].forEach((p) => grabarRuna(s, p));
  }
  /* Fuera de la pelea: todo lo que el heroe activo tiene pendiente [talentos, puntos, cofre, evento, tienda] */
  function iaFuera(s) {
    let tp;
    while ((tp = talentoPendiente(s))) elegirTalento(s, tp, 1 + (Math.random() < 0.5));
    while (s.puntosPendientes > 0) iaGastarPunto(s);
    let vueltas = 0;
    while (vueltas++ < 20) {
      const e = escenaDe(s);
      if (e === "cofre" && s.cofre) { iaCofre(s); continue; }
      if (e === "evento" && s.evento) {
        const ev = s.evento;
        if (ev.tipo === "nell") { comprarNell(s, "pocion"); cerrarEvento(s); }
        else if (ev.hecho) cerrarEvento(s);
        else {
          const log = resolverEvento(s, ev.tipo === "altar" && s.vida < s.vidaMax * 0.6 ? "no" : ev.tipo === "hoguera" && s.vida > s.vidaMax * 0.8 ? "afilar" : "si");
          if (log) return log;
          if (s.evento) cerrarEvento(s);
        }
        continue;
      }
      if (e === "entre_hordas" && s.vida < s.vidaMax * 0.5 && s.pociones > 0) pocionPasillo(s);
      if (e === "tienda" && !s.listo) { iaTienda(s); avanzarPiso(s); }
      break;
    }
    return null;
  }
  /* Que camino tomaria la IA: solo lo usan las pruebas, en la partida decide quien manda */
  function iaCamino(s) {
    const k = tramoPendiente(s); if (k < 0) return -1;
    let v = 1; for (let i = 0; i < nGrupo(s); i++) { const h = heroeDe(s, i); v = Math.min(v, h.vida / h.vidaMax); }
    const val = v < 0.5 ? { hoguera: 7, fuente: 6, nell: 5, runa: 4, cofre: 2, altar: 1, elite: 0 } : v < 0.8 ? { cofre: 6, hoguera: 5, runa: 4, elite: 3, altar: 3, fuente: 2, nell: 1 } : { elite: 7, cofre: 6, altar: 5, runa: 4, hoguera: 3, nell: 2, fuente: 1 };
    return carriles(s, k).sort((a, b) => val[s.mapa.tramos[k][b]] - val[s.mapa.tramos[k][a]])[0];
  }
  /* Todos los heroes que maneja la IA hacen lo suyo fuera de la pelea. Devuelve un log si empieza una pelea [Mimic]. */
  function iaGrupoFuera(s, esIA = (h) => h.control === "ia") {
    if (s.combate || !enGrupo(s)) return null;
    let log = null;
    for (let i = 0; i < nGrupo(s) && !log && !s.combate; i++) {
      if (!esIA(heroeDe(s, i))) continue;
      log = conHeroe(s, i, () => iaFuera(s));
    }
    return log;
  }

  window.MD_MOTOR = {
    CLASES, INFO_CLASE, DIFICULTAD, AFIJOS,
    talento, talentoPendiente, elegirTalento, salirIntro, decidirContrato, decidirGuardian, textoContrato,
    crearEvento, resolverEvento, comprarNell, cerrarEvento, pocionPasillo, comprarFragmento, compararObjeto, compararReceta, objetoReceta,
    ASPECTOS, tieneAspecto, llevaAspecto, ponerAspecto, regalarAspecto, vestirHeroe,
    RASGOS, fijarRasgo, TRIOS,
    REYES, reyDe, fijarRey, CUEVAS, cuevaDe, fijarCueva, DRAGONES, dragonDe, fijarDragon, HELADO, JEFES, vencido, PRUEBAS, jefeDe, rondas, medalla, codigoMedallas, totalMedallas, marcasDe, jefesCon, tieneMarco, llevaMarco, ESPEJO, juraSemana, JUGADA_PTS, JUGADA_MAX, SEDA,
    JUGADAS, ABERTURAS, REMATES, ABRE, REMATA, CADENA_MAX, aberturas, jugadaCon, jugadasListas, usarJugadas,
    usarEdicion, esApp, completo, abierta, porGanar, saldoEsq, heroeListo, paso, RETOS, GRATIS, PISOS_GRATIS, PRIMERA_DEL_DIA, esquirlasPorPiso, comprado, regalar, buscar, liberar,
    cobrarPremios, usarColeccion, coleccion: () => COL, contarColeccion, LOGROS, descubrir, encontrarPagina, registrarRecord,
    JURAMENTOS, MAX_JURA, RANGOS_HONOR, jura, limpiarJura, pesoJura, honorPorPiso, honor, rangoHonor,
    CAMINOS_MAPA, HOGUERA_VIDA, HOGUERA_ATK, tramoPendiente, carriles, elegirCamino, iaCamino, seVota, faltanVotos, votarCamino, contarVotos,
    haz, marcarHazanas, descenderAbismo, terminarPartida, presionAbismo, COMPANEROS, tipoPiso: pd, esFinal,
    TACTICA, TACTICAS, fijarTactica, tactica, frenteDe, capitanDe, enEmboscada, cubierto, CAP_BONO, HORDA_DURA, rabiaDe, esDura, MAX_GRUPO, ESCALA_GRUPO, nGrupo, enGrupo, heroeDe, combateDe, nombreDe, activar, grupo, vivosGrupo, escenaDe, pendientes,
    TRAMPAS, RUNAS_R, CONJUROS, CANCIONES, nombreTrampa, nombreCancion, trampasDisponibles, trampasMax, tablillaMax, claveConjuro,
    textoCirculo, textoCancion, cancionesDisponibles, cancionEquipo, contarRuna, iaObjetivo,
    aspecto, nivelVisible, cancelarListo, como: conHeroe, vistaDe, indiceDe, duenoDe, tomarMando, iaAccion, iaFuera, iaGrupoFuera, jugarIA, iaGastarPunto, iaCofre, iaTienda,
    nuevaPartida, migrar, recalcular, atributos, precios, datosPiso, entrarPiso, nuevaHorda, vivos,
    accionJugador: (s, a, i) => conDados(s, () => accionJugador(s, a, i)), fxSeguir,
    PEDIDOS, TRAZOS, jefePuerta, cruzarPuerta, volverPuerta, entrarPuerta, elegirFinal, olvidada,
    REGLAS_SEM, NIVEL_SEM, EQUIPO_SEM, PESO_SEM, PESO_REGLA, PAREJO, PTS_SEM, jefeSemana, marcaSemana, nombreJefe, jefeEnFrase, pisoReto, nuevoReto, puntosReto,
    HAZANAS, clasesVencedoras, desafio, nuevoDiario, puntosDiario, rachaDiaria, cerrarDiario, hoy, diasDiario: dias, puedeHabilidad, puedeDefinitiva, costoSalvaje, habilidadNecesitaObjetivo, definitivaNecesitaObjetivo,
    opcionesPunto, mejora, elegirPunto, resolverCofre, comprar, avanzarPiso,
    objeto, recetas, componentesTienda, estadoReceta, forjarReceta, desarmarObjeto, venderObjeto, comprarComponente,
    puedeGrabar, grabarRuna, valorRuna, textoRuna, textoAccesorio, darObjeto,
    cfg,
    habilidades, puedeHab2, puedeHab3, opcionesPuntoNivel: NIVEL_RANGO,
    BREBAJES, FRASCOS, brebajesDisponibles, textoBrebaje, acumHorda, danoCatal,
    descripcion, nombreAlma, textoAlma, maxAlmas, espDano,
    sprite: (cod) => [1, 2, 3].map((i) => T[`spr_${cod}_${i}`]).filter((l) => l !== undefined),
  };
})();
