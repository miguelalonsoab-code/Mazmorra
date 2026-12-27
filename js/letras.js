/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - LETRA DE LOS CANTOS [0.29]
 * Letra propia, una silaba por nota. "-" separa silabas, "_" une dos palabras que se cantan en una sola silaba.
 * Orden al cantar: a1, a2, coro, a3, coro. Las voces de voces/*.mp3 salen de aqui [herramientas/canto/]. */
(function () {
  "use strict";
  const L = {
    portada: { titulo: "Las puertas de Valdren", donde: "Portada",
      a1: ["Ba-jo_el mon-te duer-me_el rey", "con mar-ti-llo, yel-mo_y ley.", "Si-glos lar-gos lle-va ya:", "sue-ña su ciu-dad."],
      a2: ["Dur-gan bus-ca_el o-ro_y va", "más a-ba-jo, más a-llá.", "Al-go vie-jo des-per-tó:", "la mon-ta-ña_ha-bló."],
      coro: ["Can-ta,_her-ma-no,_y ba-ja_al fin", "don-de_el mie-do va_a mo-rir.", "Nues-tra puer-ta se_a-bri-rá:", "pie-dra,_a-ce-ro_y paz."],
      a3: ["Tú que_en-cien-des el car-bón,", "al-za_an-tor-cha_y la can-ción,", "que las puer-tas de Val-drén", "a-bri-rán tam-bién."] },
    zona1: { titulo: "Canto de la forja", donde: "Piso 1, Las Galerías Bajas",
      a1: ["Gol-pe_al yun-que,_a-vi-va_el sol,", "hie-rro ro-jo_en el cri-sol.", "Quien no sa-be tra-ba-jar", "no sa-brá lu-char."],
      a2: ["Go-blins vie-nen por car-bón,", "vuel-ven sin su pan-ta-lón.", "Na-die ro-ba_en mi ta-ller,", "na-die_ha de vol-ver."],
      coro: ["U-no_al hie-rro, dos al mal,", "tres por quien no vol-ve-rá.", "Que re-tum-be_el so-ca-vón", "al com-pás del son."],
      a3: ["Ha-cha_y cas-co me for-jé", "con el fue-go que_he-re-dé.", "Si se quie-bra_en el um-bral,", "vuel-vo_a gol-pe-ar."] },
    zona2: { titulo: "Nana de los que duermen en piedra", donde: "Piso 2, Las Criptas del Olvido",
      a1: ["Duer-me,_her-ma-no,_el sol se fue,", "na-da_hay que te-mer.", "Tu_ar-ma-du-ra te guar-dé", "jun-to_a tu pa-red."],
      a2: ["O-tra no-che vuel-ve_a_an-dar,", "pa-sos sin ho-gar.", "Si te lla-man al pa-sar,", "dé-ja-los so-ñar."],
      coro: ["Duer-me sin do-lor,", "que la ve-la_ar-dien-do_es-tá.", "Yo te cui-do_el co-ra-zón", "has-ta que_ha-ya sol."],
      a3: ["Los que_a-ma-mos no se van,", "so-lo ba-jan más.", "Cuan-do ca-lle mi can-tar,", "tú me can-ta-rás."] },
    zona3: { titulo: "Martillos de guerra", donde: "Piso 3, Los Salones de Guerra",
      a1: ["Gue-rra_en el sa-lón,", "hie-rro_y co-ra-zón.", "Nues-tra sa-la_el or-co_hur-tó:", "hoy la quie-ro yo."],
      a2: ["Cien lle-ga-ron ya,", "cien no vol-ve-rán.", "Que_ha-gan fi-la,_hay pa-ra más:", "to-dos pa-sa-rán."],
      coro: ["Rom-pe_el tro-no de Go-rrash,", "que_es de hue-so_y sal.", "Por los nues-tros que_en él van,", "gol-pe_y a_a-van-zar."],
      a3: ["No me do-blo yo,", "pie-dra_y hie-rro soy.", "Si me tum-ban, can-ta-ré", "y_os le-van-ta-ré."] },
    zona4: { titulo: "Himno de la Ciudadela", donde: "Piso 4, La Ciudadela Caída",
      a1: ["Blan-ca_y al-ta_en su_es-plen-dor", "la ciu-dad bri-lló.", "Mil ven-ta-nas vi_en-cen-der", "al a-no-che-cer."],
      a2: ["Guar-dias de mi jo-ven rey,", "fir-mes en su ley.", "Fue-go_en-tró_en su co-ra-zón:", "na-die los lla-mó."],
      coro: ["Cam-pa-na-da, va por ti,", "por quien guar-da_el mu-ro_a-quí.", "Cai-ga_el mu-ro,_el nom-bre no:", "vi-va nues-tra voz."],
      a3: ["Quien pa-tru-lla sin sa-ber", "que_el a-yer se fue,", "suel-ta_el yel-mo_y, al mi-rar,", "vuel-ve_a ca-sa_en paz."] },
    zona5: { titulo: "El carcelero de la grieta", donde: "Piso 5, El Nido de Ashkar",
      a1: ["Ne-gro_y vie-jo_es el dra-gón,", "no_es un o-ro_el que guar-dó.", "Ba-jo_el pe-cho guar-da_el mal,", "guar-da_y na-da más."],
      a2: ["Ash-kar, no te quie-ro_o-diar,", "mas mi gen-te vi que-mar.", "Tú sa-bí-as la ver-dad:", "tar-de_es pa-ra_ha-blar."],
      coro: ["Fue-go_a-rri-ba,_a-bis-mo_al pie,", "car-ce-le-ro, lu-cha-ré.", "Si te ven-zo, quién ven-drá", "lue-go_a vi-gi-lar."],
      a3: ["Cuan-do cai-gas, gran se-ñor,", "yo ten-dré tu mis-mo_ho-nor.", "So-bre_el bor-de_he de_es-pe-rar", "y sa-bré guar-dar."] },
    abismo: { titulo: "Donde no llega la luz", donde: "El Abismo, pisos pares",
      a1: ["Ba-ja,_y na-die lo con-tó,", "ba-ja,_y na-die re-gre-só.", "No_hay es-tre-llas don-de voy,", "ya no sé quién soy."],
      a2: ["Al-go_es-pe-ra sin dor-mir,", "al-go_a-ba-jo pien-sa_en mí.", "Nun-ca na-die lo nom-bró:", "me lla-mó su voz."],
      coro: ["Lla-ma mí-a, si-gue_en pie,", "ca-da_es-tre-cho pa-so_es fe.", "Quien es-pe-ra_a-ba-jo_a-llí", "no po-drá sa-lir."],
      a3: ["Thrain su ru-na no_a-ca-bó,", "fal-ta_un tra-zo: lo_ha-go yo.", "Si me pier-do_al ter-mi-nar,", "al-guien can-ta-rá."] },
    abismo2: { titulo: "Los dragones cansados", donde: "El Abismo, pisos impares",
      a1: ["Vie-jas a-las sin vo-lar", "so-bre_el bor-de_a des-can-sar.", "To-dos cui-dan el por-tón,", "to-dos sin per-dón."],
      a2: ["Más a-ba-jo_hay o-tro_y más,", "guar-dan jun-tos so-le-dad.", "Si des-pier-tan al dra-gón,", "tiem-bla_el co-ra-zón."],
      coro: ["Quién ven-drá cuan-do no_es-té,", "quien sos-ten-ga la pa-red.", "Cuan-do_el úl-ti-mo se va,", "que-da_os-cu-ri-dad."],
      a3: ["Duer-man, duer-man, yo ve-ré,", "con la_es-pa-da so-bre_el pie.", "Si no vuel-vo, qué más da:", "al-guien ba-ja-rá."] },
    tienda: { titulo: "Otra ronda, Tobías", donde: "La tienda de Tobías",
      a1: ["O-tra ron-da, por fa-vor,", "de cer-ve-za ne-gra,", "que To-bí-as no me co-bra", "si le can-to yo."],
      a2: ["Le com-pré_un es-cu-do_a-yer,", "me lo dio con ho-yo.", "Di-ce que_es mo-der-no_el hue-co", "pa-ra ven-ti-lar."],
      coro: ["Be-be,_e-na-no,_y pi-de más,", "que_el dra-gón no_in-vi-ta,", "que ma-ña-na ba-ja-re-mos", "y_hoy se va_a can-tar."],
      a3: ["Nell per-dió mi bol-sa_a-yer,", "la_en-con-tró va-cí-a.", "Ju-ra que_e-ra_un a-gu-je-ro:", "yo la quie-ro_i-gual."] },
  };
  const ORDEN = ["a1", "a2", "coro", "a3", "coro"];
  const limpio = (x) => x.replace(/-/g, "").replace(/_/g, " ").replace("Valdrén", "Valdren"); /* se canta aguda, se escribe como en el juego */
  const silabas = (x) => x.split(/[ -]+/).filter(Boolean);
  /* 0.32: canciones grabadas. versos = segundo en que empieza cada uno, en el orden de ORDEN [5 estrofas de 4].
   * Para sumar otra: pon el mp3 en canciones/ y agrega aqui su linea. Si el archivo falta, suena la version de siempre. */
  const GRABADAS = {
    portada: { archivo: "canciones/las-puertas-de-valdren.mp3", vol: 0.85,
      versos: [27.1, 32, 37.9, 44, 47.8, 53.9, 60, 65.8, 71.7, 77.4, 82, 88.2, 117, 122, 128, 134, 140, 145.5, 150.8, 156.8] },
  };
  window.MD_LETRAS = { L, ORDEN, GRABADAS, limpio, silabas };
})();
