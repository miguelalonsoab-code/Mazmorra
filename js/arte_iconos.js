/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* La Mazmorra del Dragon, version web - ICONOS DE HABILIDAD [0.24]
 * 40 iconos de 16x16. Cada dibujo son 12 filas: con 12 letras va tal cual, con 6 se refleja a la derecha.
 *   MD_ICONOS.url("Mago", "habilidad")  ->  imagen lista para <img> */
(function () {
  "use strict";
  const C = { w: "#fff6e0", W: "#b9c2cc", s: "#7a8494", k: "#16131c", y: "#ffd75a", o: "#f08a30", r: "#e0424a", R: "#8a1c2c", g: "#7bd65a", G: "#2f8a44", c: "#8fe4ff", C: "#3a8fd0", p: "#c79bff", P: "#7446b8", m: "#b07a48", M: "#6b4528", n: "#f0e4c8", N: "#a8977a", t: "#4fe0d0", T: "#1f8a86" };
  const FONDO = { azul: ["#24406a", "#16263f"], rojo: ["#6a2430", "#3a1420"], naranja: ["#7a3a1c", "#401c12"], verde: ["#24583a", "#123322"], hielo: ["#2a5f86", "#153550"], lila: ["#4a2f78", "#271a44"], oro: ["#7a5a1e", "#40300f"], gris: ["#434a5a", "#23262f"], mar: ["#1f5a62", "#103036"], hueso: ["#5a5046", "#2e2924"] };
  const I = {
    Guerrero: {
      habilidad: ["azul", "...wwwww....|..w.....ww..|.w..www...w.|.w.w...ww..w|w..w.yy..w.w|w.w.yyyy.w.w|w.w.yyyy.w.w|w.w..yy.w..w|w..ww...w.w.|.w...www..w.|..ww.....w..|....wwwww..."],
      hab2: ["gris", "WWWWWW|WCCCCy|WCCCCy|WCyyyy|WCCCCy|WCCCCy|.WCCCy|.WCCCy|..WCCC|...WCC|....WC|.....W"],
      hab3: ["rojo", "w..........w|ww........ww|.ww......ww.|..ww....ww..|...ww..ww...|....wwww....|....wwww....|.y.ww..ww.y.|..yy....yy..|..myy..yym..|.mm.y..y.mm.|mm........mm"],
      definitiva: ["oro", ".........y..|.....nn...y.|....nnn.y..y|...nnnn..y.y|mmnnnnn..y.y|mMnnnnn..y.y|mmnnnnn..y.y|...nnnn..y.y|....nnn.y..y|.....nn...y.|.........y..|............"] },
    Mago: {
      habilidad: ["naranja", ".........oo.|.......ooo..|......oyo...|...oooyy....|..oyyyyo..oo|..oywwyo.oo.|..oywwyooo..|...oyyooyo..|....oo.oyyo.|......oywyo.|......oyyo..|.......oo..."],
      hab2: ["hielo", ".......wwwww|........wccw|.......wcccw|......wcccww|.....wccc..w|....wccc....|...wccc.....|..wCcc......|.wCCc..c....|wCC....cc...|CC...c......|C..........."],
      hab3: ["lila", "...pppppp...|..pPPPPPPp..|.pPPPPPPrrp.|pPPPPPPrrPPp|pPwPPPrrPwPp|pPPPPrrPPPPp|pPPPrrPPPPPp|pPPrrwwwPPPp|pPrrPPPPPPPp|.rrPPPPPPPp.|..pPPPPPPp..|...pppppp..."],
      definitiva: ["hielo", ".....w|...c.w|.c..cw|..c..w|c..c.w|wwwwww|wwwwww|c..c.w|..c..w|.c..cw|...c.w|.....w"] },
    Picaro: {
      habilidad: ["gris", "w....ww....w|ww...ww...ww|.ww..ww..ww.|.www.ww.www.|..ww.ww.ww..|...w.ww.w...|..yy.ww.yy..|...m.ww.m...|..m.yyyy.m..|.m...mm...m.|.....mm.....|.....mm....."],
      hab2: ["verde", ".........www|........wWw.|.......wWw..|......wWw...|.....wWw....|.y..wWw.....|.yywWw...g..|..yyw....g..|.m.yy...ggg.|mm..yy..ggg.|m........g..|............"],
      hab3: ["lila", ".......yo...|......m.....|....WWWW....|...ssssss...|..sswsssss..|..swssssss..|..ssssssss..|.WWsssssWW..|WwwWsssWwwW.|WwwwWWWwwwwW|.WwwwwwwwwW.|..WWWWWWWW.."],
      definitiva: ["rojo", "..nnnn|.nnnnn|nnnnnn|nnkknn|nkrrkn|nkrrkn|nnkknn|.nnnnk|..nnnn|..nknk|..nknk|......"] },
    Paladin: {
      habilidad: ["azul", "..yyyyyyyy..|.yWWWWWWWWy.|.yWwwwwwwWy.|.yWWWyyWWWy.|.yWWWyyWWWy.|.yssssssssy.|..yyymmyyy..|.....mm.....|.....mm.....|.....MM.....|.....MM.....|....yyyy...."],
      hab2: ["verde", "......|.yyyy.|yyyyyy|yyyyww|yywwww|yywwww|.yyyww|..yyyy|...yyy|....yy|.....y|......"],
      hab3: ["oro", ".....y|.y...y|..y...|....yy|y..yyw|..yyww|..yyww|..yyww|......|yyyyyy|.wwwww|..yyyy"],
      definitiva: ["hielo", ".....m|y....m|.y.yyy|.....w|yy...w|.....w|.y...w|y....w|.....w|....yw|..yyyy|.yyyyy"] },
    Berserker: {
      habilidad: ["rojo", "...WWW......|..WwwWWmm...|.WwwwWWmm...|.WwwwWWmm...|.WwwwWWmm...|..WwwWWmm...|...WWW.mm...|.......mm...|.......MM...|.......MM...|.......MM...|.......MM..."],
      hab2: ["gris", "...r...r...r|..rw..rw..rw|..rw..rw..rw|..rw..rw..rw|.rwr.rwr.rwr|.rw..rw..rw.|.rw..rw..rw.|.rw..rw..rw.|rwr.rwr.rwr.|rw..rw..rw..|rw..rw..rw..|r...r...r..."],
      hab3: ["naranja", ".rrrrr|rrrrrr|rwkwkw|rwkkkk|rkkkkk|rkkRRR|rkkRRR|rwkRRR|rwkwkw|rrrrrr|.rrrrr|......"],
      definitiva: ["hueso", ".....r|.....r|....rr|....rr|...rrr|..rrrr|.rrrrr|.rwrrrrrrrr.|.rwrrrrrrrr.|.rrrrr|..rrrR|...RRR"] },
    Alquimista: {
      habilidad: ["lila", "....mm|....WW|....Ww|....Ww|...Www|..Wggg|.Wgggg|.WgwggggggW.|.WgwggggggW.|.WGGGG|..WGGG|...WWW"],
      hab2: ["mar", "..w..w..w...|...w..w.....|.wwwwwwww...|wwwwwwwwww..|mooooooommm.|mooooooom..m|mooyooyom..m|mooooooom..m|mooooyoommm.|mooooooom...|MMMMMMMMM...|.MMMMMMM...."],
      hab3: ["rojo", ".....o|.o...o|..oo.y|..oyyy|...yww|oyywgg|oyywgg|...yww|..oyyy|..oo.y|.o...o|.....o"],
      definitiva: ["verde", "..g...|....g.|.g....|..gggg|.sgggg|ssssss|.sssss|.sWssssssss.|.sWssssssss.|.sssss|..ssss|..o..o"] },
    Nigromante: {
      habilidad: ["lila", "...ppp|..pwww|.pwwww|.pwkkw|.pwkkw|.pwwww|.pwwkk|.pwwww|.pwwww|.pwwww|.pw.pw|.p...p"],
      hab2: ["gris", "............|......rr.rr.|.....rrrrrrr|.....rwrrrrr|.....rrrrrrr|......rrrrr.|...r...rrr..|..r.....r...|.rr...r.....|rrr..r......|rwr.........|.r.........."],
      hab3: ["hueso", "nn........nn|nnn..o...nnn|.nnn....nnn.|..nnn..nnn..|o..nnoonn..o|....oyyo....|....oyyo....|o..nnoonn..o|..nnn..nnn..|.nnn....nnn.|nnn...o..nnn|nn........nn"],
      definitiva: ["azul", ".....ppp....|...ppwwwpp..|..pww..wwwp.|.pww.....wp.|.pw..pp..wp.|pww..pwwwwp.|pww...pppp..|pwww........|pwkwww...ppp|pwwwkwwwwwwp|PpwwwwwkwwpP|PPpppppppPPP"] },
    Cazadora: {
      habilidad: ["verde", "......|.W....|.WW.W.|WwW.WW|W..W.W|W.....|Ws...y|Ws..yy|.Wsssy|..WWWW|......|......"],
      hab2: ["azul", ".......WWWWW|........WwwW|.......mWwwW|......mm.WwW|.....mm...WW|....mm.....W|...mm.......|r.mm........|rrm.........|rrrr........|.rrr........|..rrr......."],
      hab3: ["hueso", ".....r|..rrrr|.rr..r|.r....|.r..ww|rr.wkk|rr.wkk|.r..ww|.r....|.rr..r|..rrrr|.....r"],
      definitiva: ["naranja", ".....oo.....|....ssss....|...ssrrss...|...ssrrss...|....ssss....|............|.oo......oo.|ssss....ssss|srrs....srrs|srrs....srrs|ssss....ssss|............"] },
    Runista: {
      habilidad: ["hueso", ".........yy.|........ym..|.......mm...|......WW....|.....Ww.....|.sssWwssssss|.sssWsssstss|.sstsssstsss|.sststsstsss|.ssttssttsss|.sstsssstsss|.sssssssssss"],
      hab2: ["naranja", "..ssss|.sssss|.sssst|.stsst|.sttst|.ssttt|.ssstt|.sssst|.sssst|.sssst|.sssss|.WWWWW"],
      hab3: ["mar", "...ttt|.tt...|.t..t.|t..tt.|t...tt|t..t.w|t..t.w|t...tt|t..tt.|.t..t.|.tt...|...ttt"],
      definitiva: ["azul", ".....w|....ww|....ww|...sWw|...sst|..ssts|..sstt|.sssst|.sssst|ssssst|ssssss|MMMMMM"] },
    Cantor: {
      habilidad: ["mar", "....yyyyyyy.|....yyyyyyy.|....y.....y.|....y.....y.|....y.....y.|....y.....y.|.yyyy..yyyy.|yywyy.yywyy.|yyyyy.yyyyy.|.yyy...yyy..|............|............"],
      hab2: ["rojo", "..p....p....|...pw...pw..|....pw...pw.|....ppw..ppw|.....pw...pw|.....pw...pw|.....pw...pw|....ppw..ppw|....pw...pw.|...pw...pw..|..p....p....|............"],
      hab3: ["gris", "pppppppppppp|pPPPPPPPPPPp|pPPPPyyyPPPp|pPPPPyPyPPPp|pPPPPyPPPPPp|pPPPPyPPPPPp|.pPyyyPPPPp.|.pPyyyPPPPp.|..pPyPPPPp..|...pPPPPp...|....pPPp....|.....pp....."],
      definitiva: ["lila", "y....yy....y|.y...yy...y.|.....yyw....|.....yywww..|.....yy.ww..|yy...yy..w.y|.....yy.....|..yyyyy.....|.yywyyy.....|.yyyyyy...y.|..yyyy.....y|y....pp....."] },
    /* 0.42: los rasgos del piso */
    Rasgo: {
      AGUA: ["mar", "............|............|..cc....cc..|.cwwc..cwwc.|cwCCwccwCCwc|wCCCCwwCCCCw|CCCCCCCCCCCC|.cc....cc...|cwwc..cwwc.c|CCCwccwCCwcw|CCCCwwCCCCwC|CCCCCCCCCCCC"],
      ESPORAS: ["verde", "..g......g..|......g.....|.g..gggg..g.|...gGGGGg...|..gGwGGwGg..|.gGGGGGGGGg.|.gGwGGwGGGg.|..gggggggg..|....nnnn....|....nNNn....|....nNNn....|...nnNNnn..."],
      DERRUMBE: ["gris", "WWWWWWWWWWWW|ssWsssWssWss|.s..ss...s..|............|..WWs.......|..Wsss...W..|...ss...WWs.|.......Wsss.|.....s..sss.|..W.........|.Wss....WWs.|WssssWWsssss"],
      VETA: ["oro", "ss....y...ss|sss..ywy..ss|ssss..y..sss|..sssyyssss.|...syowyss..|..ssyyoyss..|.sssyyyysss.|ssyyssyyosss|sywyo.ssyyss|syyo...syoys|ss.y....sy.s|s.ywy....s.."],
      PENUMBRA: ["lila", ".....W......|.....s......|....ss......|...s........|...ss.......|.....s......|....kkkk....|....mmmm....|.....mm.....|.....mm.....|.....mM.....|.....MM....."],
      TAMBORES: ["rojo", ".n........n.|..n......n..|...n....n...|..nnnnnnnn..|.nNNNNNNNNn.|.rnnnnnnnnr.|.ryrryrryrr.|.rryrryrryr.|.ryrryrryrr.|.rryrryrryr.|..rrrrrrrr..|............"],
      ECO: ["naranja", "....y..y....|..y..oo..y..|.....oy.....|WWWWWWWWWW..|WssssssssWWW|.ssssssssss.|...ssssss...|....ssss....|....ssss....|...ssssss...|..WWWWWWWW..|..ssssssss.."],
      HAMBRE: ["rojo", "............|..w.w..w.w..|.nwnwnnwnwn.|nrrrrrrrrrrn|nrRRRRRRRRrn|rRkkkkkkkkRr|rRkkkkkkkkRr|nrRRRRRRRRrn|nrrrrrrrrrrn|.nwnwnnwnwn.|..w.w..w.w..|............"],
      HUELLAS: ["hueso", ".k..k..k....|.k..k..k....|.kk.k.kk....|..kkkkk.....|..kkkkk.k..k|...kkk..k..k|........kk.k|.........kkk|.........kkk|..k..k....k.|..k..k......|..kkkk......"],
      TALLER: ["azul", "..WWWWWW....|..WssssWW...|..WssssWWW..|..WWWWWW....|....mm......|....mm...yy.|....mm..yoy.|....mm.yoy..|....mm..y...|....mM......|....MM......|.nnnnnnnnnn."] },
    /* 0.42: los rasgos del piso */
    Rasgo: {
      AGUA: ["mar", "............|............|..cc....cc..|.cwwc..cwwc.|cwCCwccwCCwc|wCCCCwwCCCCw|CCCCCCCCCCCC|.cc....cc...|cwwc..cwwc.c|CCCwccwCCwcw|CCCCwwCCCCwC|CCCCCCCCCCCC"],
      ESPORAS: ["verde", "..g......g..|......g.....|.g..gggg..g.|...gGGGGg...|..gGwGGwGg..|.gGGGGGGGGg.|.gGwGGwGGGg.|..gggggggg..|....nnnn....|....nNNn....|....nNNn....|...nnNNnn..."],
      DERRUMBE: ["gris", "WWWWWWWWWWWW|ssWsssWssWss|.s..ss...s..|............|..WWs.......|..Wsss...W..|...ss...WWs.|.......Wsss.|.....s..sss.|..W.........|.Wss....WWs.|WssssWWsssss"],
      VETA: ["oro", "ss....y...ss|sss..ywy..ss|ssss..y..sss|..sssyyssss.|...syowyss..|..ssyyoyss..|.sssyyyysss.|ssyyssyyosss|sywyo.ssyyss|syyo...syoys|ss.y....sy.s|s.ywy....s.."],
      PENUMBRA: ["lila", ".....W......|.....s......|....ss......|...s........|...ss.......|.....s......|....kkkk....|....mmmm....|.....mm.....|.....mm.....|.....mM.....|.....MM....."],
      TAMBORES: ["rojo", ".n........n.|..n......n..|...n....n...|..nnnnnnnn..|.nNNNNNNNNn.|.rnnnnnnnnr.|.ryrryrryrr.|.rryrryrryr.|.ryrryrryrr.|.rryrryrryr.|..rrrrrrrr..|............"],
      ECO: ["naranja", "....y..y....|..y..oo..y..|.....oy.....|WWWWWWWWWW..|WssssssssWWW|.ssssssssss.|...ssssss...|....ssss....|....ssss....|...ssssss...|..WWWWWWWW..|..ssssssss.."],
      HAMBRE: ["rojo", "............|..w.w..w.w..|.nwnwnnwnwn.|nrrrrrrrrrrn|nrRRRRRRRRrn|rRkkkkkkkkRr|rRkkkkkkkkRr|nrRRRRRRRRrn|nrrrrrrrrrrn|.nwnwnnwnwn.|..w.w..w.w..|............"],
      HUELLAS: ["hueso", ".k..k..k....|.k..k..k....|.kk.k.kk....|..kkkkk.....|..kkkkk.k..k|...kkk..k..k|........kk.k|.........kkk|.........kkk|..k..k....k.|..k..k......|..kkkk......"],
      TALLER: ["azul", "..WWWWWW....|..WssssWW...|..WssssWWW..|..WWWWWW....|....mm......|....mm...yy.|....mm..yoy.|....mm.yoy..|....mm..y...|....mM......|....MM......|.nnnnnnnnnn."] },
    /* 0.42: los rasgos del piso */
    Rasgo: {
      AGUA: ["mar", "............|............|..cc....cc..|.cwwc..cwwc.|cwCCwccwCCwc|wCCCCwwCCCCw|CCCCCCCCCCCC|.cc....cc...|cwwc..cwwc.c|CCCwccwCCwcw|CCCCwwCCCCwC|CCCCCCCCCCCC"],
      ESPORAS: ["verde", "..g......g..|......g.....|.g..gggg..g.|...gGGGGg...|..gGwGGwGg..|.gGGGGGGGGg.|.gGwGGwGGGg.|..gggggggg..|....nnnn....|....nNNn....|....nNNn....|...nnNNnn..."],
      DERRUMBE: ["gris", "WWWWWWWWWWWW|ssWsssWssWss|.s..ss...s..|............|..WWs.......|..Wsss...W..|...ss...WWs.|.......Wsss.|.....s..sss.|..W.........|.Wss....WWs.|WssssWWsssss"],
      VETA: ["oro", "ss....y...ss|sss..ywy..ss|ssss..y..sss|..sssyyssss.|...syowyss..|..ssyyoyss..|.sssyyyysss.|ssyyssyyosss|sywyo.ssyyss|syyo...syoys|ss.y....sy.s|s.ywy....s.."],
      PENUMBRA: ["lila", ".....W......|.....s......|....ss......|...s........|...ss.......|.....s......|....kkkk....|....mmmm....|.....mm.....|.....mm.....|.....mM.....|.....MM....."],
      TAMBORES: ["rojo", ".n........n.|..n......n..|...n....n...|..nnnnnnnn..|.nNNNNNNNNn.|.rnnnnnnnnr.|.ryrryrryrr.|.rryrryrryr.|.ryrryrryrr.|.rryrryrryr.|..rrrrrrrr..|............"],
      ECO: ["naranja", "....y..y....|..y..oo..y..|.....oy.....|WWWWWWWWWW..|WssssssssWWW|.ssssssssss.|...ssssss...|....ssss....|....ssss....|...ssssss...|..WWWWWWWW..|..ssssssss.."],
      HAMBRE: ["rojo", "............|..w.w..w.w..|.nwnwnnwnwn.|nrrrrrrrrrrn|nrRRRRRRRRrn|rRkkkkkkkkRr|rRkkkkkkkkRr|nrRRRRRRRRrn|nrrrrrrrrrrn|.nwnwnnwnwn.|..w.w..w.w..|............"],
      HUELLAS: ["hueso", ".k..k..k....|.k..k..k....|.kk.k.kk....|..kkkkk.....|..kkkkk.k..k|...kkk..k..k|........kk.k|.........kkk|.........kkk|..k..k....k.|..k..k......|..kkkk......"],
      TALLER: ["azul", "..WWWWWW....|..WssssWW...|..WssssWWW..|..WWWWWW....|....mm......|....mm...yy.|....mm..yoy.|....mm.yoy..|....mm..y...|....mM......|....MM......|.nnnnnnnnnn."] },
    /* 0.42: los rasgos del piso */
    Rasgo: {
      AGUA: ["mar", "............|............|..cc....cc..|.cwwc..cwwc.|cwCCwccwCCwc|wCCCCwwCCCCw|CCCCCCCCCCCC|.cc....cc...|cwwc..cwwc.c|CCCwccwCCwcw|CCCCwwCCCCwC|CCCCCCCCCCCC"],
      ESPORAS: ["verde", "..g......g..|......g.....|.g..gggg..g.|...gGGGGg...|..gGwGGwGg..|.gGGGGGGGGg.|.gGwGGwGGGg.|..gggggggg..|....nnnn....|....nNNn....|....nNNn....|...nnNNnn..."],
      DERRUMBE: ["gris", "WWWWWWWWWWWW|ssWsssWssWss|.s..ss...s..|............|..WWs.......|..Wsss...W..|...ss...WWs.|.......Wsss.|.....s..sss.|..W.........|.Wss....WWs.|WssssWWsssss"],
      VETA: ["oro", "ss....y...ss|sss..ywy..ss|ssss..y..sss|..sssyyssss.|...syowyss..|..ssyyoyss..|.sssyyyysss.|ssyyssyyosss|sywyo.ssyyss|syyo...syoys|ss.y....sy.s|s.ywy....s.."],
      PENUMBRA: ["lila", ".....W......|.....s......|....ss......|...s........|...ss.......|.....s......|....kkkk....|....mmmm....|.....mm.....|.....mm.....|.....mM.....|.....MM....."],
      TAMBORES: ["rojo", ".n........n.|..n......n..|...n....n...|..nnnnnnnn..|.nNNNNNNNNn.|.rnnnnnnnnr.|.ryrryrryrr.|.rryrryrryr.|.ryrryrryrr.|.rryrryrryr.|..rrrrrrrr..|............"],
      ECO: ["naranja", "....y..y....|..y..oo..y..|.....oy.....|WWWWWWWWWW..|WssssssssWWW|.ssssssssss.|...ssssss...|....ssss....|....ssss....|...ssssss...|..WWWWWWWW..|..ssssssss.."],
      HAMBRE: ["rojo", "............|..w.w..w.w..|.nwnwnnwnwn.|nrrrrrrrrrrn|nrRRRRRRRRrn|rRkkkkkkkkRr|rRkkkkkkkkRr|nrRRRRRRRRrn|nrrrrrrrrrrn|.nwnwnnwnwn.|..w.w..w.w..|............"],
      HUELLAS: ["hueso", ".k..k..k....|.k..k..k....|.kk.k.kk....|..kkkkk.....|..kkkkk.k..k|...kkk..k..k|........kk.k|.........kkk|.........kkk|..k..k....k.|..k..k......|..kkkk......"],
      TALLER: ["azul", "..WWWWWW....|..WssssWW...|..WssssWWW..|..WWWWWW....|....mm......|....mm...yy.|....mm..yoy.|....mm.yoy..|....mm..y...|....mM......|....MM......|.nnnnnnnnnn."] },
    /* 0.42: los rasgos del piso */
    Rasgo: {
      AGUA: ["mar", "............|............|..cc....cc..|.cwwc..cwwc.|cwCCwccwCCwc|wCCCCwwCCCCw|CCCCCCCCCCCC|.cc....cc...|cwwc..cwwc.c|CCCwccwCCwcw|CCCCwwCCCCwC|CCCCCCCCCCCC"],
      ESPORAS: ["verde", "..g......g..|......g.....|.g..gggg..g.|...gGGGGg...|..gGwGGwGg..|.gGGGGGGGGg.|.gGwGGwGGGg.|..gggggggg..|....nnnn....|....nNNn....|....nNNn....|...nnNNnn..."],
      DERRUMBE: ["gris", "WWWWWWWWWWWW|ssWsssWssWss|.s..ss...s..|............|..WWs.......|..Wsss...W..|...ss...WWs.|.......Wsss.|.....s..sss.|..W.........|.Wss....WWs.|WssssWWsssss"],
      VETA: ["oro", "ss....y...ss|sss..ywy..ss|ssss..y..sss|..sssyyssss.|...syowyss..|..ssyyoyss..|.sssyyyysss.|ssyyssyyosss|sywyo.ssyyss|syyo...syoys|ss.y....sy.s|s.ywy....s.."],
      PENUMBRA: ["lila", ".....W......|.....s......|....ss......|...s........|...ss.......|.....s......|....kkkk....|....mmmm....|.....mm.....|.....mm.....|.....mM.....|.....MM....."],
      TAMBORES: ["rojo", ".n........n.|..n......n..|...n....n...|..nnnnnnnn..|.nNNNNNNNNn.|.rnnnnnnnnr.|.ryrryrryrr.|.rryrryrryr.|.ryrryrryrr.|.rryrryrryr.|..rrrrrrrr..|............"],
      ECO: ["naranja", "....y..y....|..y..oo..y..|.....oy.....|WWWWWWWWWW..|WssssssssWWW|.ssssssssss.|...ssssss...|....ssss....|....ssss....|...ssssss...|..WWWWWWWW..|..ssssssss.."],
      HAMBRE: ["rojo", "............|..w.w..w.w..|.nwnwnnwnwn.|nrrrrrrrrrrn|nrRRRRRRRRrn|rRkkkkkkkkRr|rRkkkkkkkkRr|nrRRRRRRRRrn|nrrrrrrrrrrn|.nwnwnnwnwn.|..w.w..w.w..|............"],
      HUELLAS: ["hueso", ".k..k..k....|.k..k..k....|.kk.k.kk....|..kkkkk.....|..kkkkk.k..k|...kkk..k..k|........kk.k|.........kkk|.........kkk|..k..k....k.|..k..k......|..kkkk......"],
      TALLER: ["azul", "..WWWWWW....|..WssssWW...|..WssssWWW..|..WWWWWW....|....mm......|....mm...yy.|....mm..yoy.|....mm.yoy..|....mm..y...|....mM......|....MM......|.nnnnnnnnnn."] },
    /* 0.36: los caminos del mapa */
    Camino: {
      elite: ["rojo", "o..........o|oo........oo|.oonnnnnnoo.|..nnnnnnnn..|..nnnnnnnn..|..nkknnkkn..|..nkrnnrkn..|..nnnkknnn..|...nnnnnn...|...nknknk...|...nnnnnn...|............"],
      hoguera: ["naranja", ".....r......|....rr..r...|....roo.rr..|..r.rooor...|..rroyoorr..|..rooyyoor..|..royywyor..|..rooywyor..|...rooyor...|.mM.MMMM.mM.|..mMMmmMMm..|.mm..MM..mm."],
      nell: ["verde", ".....mm.....|...mmmmmm...|..mmMMMMmm..|..kkkkkkkk..|.kccckkccck.|.kcwckkcwck.|.kccckkccck.|..kkknnkkk..|..mnnnnnnm..|.mm.nrrn.mm.|.mm..nn..mm.|.rr......rr."],
      cofre: ["oro", "............|..mmmmmmmm..|.mMMMMMMMMm.|.mMyMMMMyMm.|.mMyMMMMyMm.|.yyyyyyyyyy.|.kkkkkkkkkk.|.mmmmyymmmm.|.mMMmykmMMm.|.mMMmyymMMm.|.mMMMmmMMMm.|.mmmmmmmmmm."],
      altar: ["lila", ".....r......|....rrr.....|....rwr.....|....rrr..r..|.....r......|..........r.|.ssssssssss.|.WWWWrrWWWW.|..sssrrsss..|...sssrss...|...ssssrs...|..WWWWWWWW.."],
      fuente: ["mar", ".....c......|....ccc.....|...ccwcc....|....ccc..c..|..c..C......|.....C...c..|.WWWWCWWWWW.|.WccccccccW.|..WccwwccW..|...WWWWWW...|....ssss....|...WWWWWW..."],
      runa: ["gris", "...ssssss...|..sWWWWWWs..|..sWWttWWs..|..sWtttWWs..|..sWtWttWs..|..sWtWWtWs..|..sWtWtWWs..|..sWttWWWs..|..sWtWWWWs..|..sWtWWWWs..|..sWWWWWWs..|..ssssssss.."],
      tobias: ["oro", "............|....yyyy....|..yyoooowy..|..yoyyyyoy..|.yoyynnyyoy.|.yoynyyyyoy.|.yoyynnyyoy.|.yoyyyynyoy.|.yoyynnyyoy.|..yoyyyyoy..|..yyooooyy..|....yyyy...."] },
  };
  const hechos = {};
  /* 0.53: la pasiva de cada clase y los atributos */
  const PASIVAS = {
    Guerrero: ["azul", "..WW..|.WwwWW|WwwwwW|WwWwwW|Ws.WwW|Ws.WwW|...WwW|...WWW|...WsW|...WsW|...WWW|......"],
    Mago: ["mar", "......|CCCCCC|CcCCCC|CcCCCw|CcCCwc|CcCwcc|CcCwcc|.CcCwc|.CcCCw|..CcCC|...CcC|....CC"],
    Picaro: ["lila", "...kkk|..kkkk|.kkkkk|.kkkkk|kkwwkk|kkkwwk|kkkkkk|.kkkkk|.krrrr|..krrr|...kkk|......"],
    Paladin: ["oro", "....yy|....yw|....yw|.yyyyw|.ywwww|.yyyyw|....yw|....yw|....yw|....yw|....yy|......"],
    Berserker: ["rojo", ".....r|....ro|...roo|..rooy|.rooyy|rrrroy|...roy|...roy|......|...roy|......|...roy"],
    Alquimista: ["verde", "....mm|....WW|....Ww|...Www|..Wrrr|.Wrrrr|Wrrrww|Wrrwww|Wrrrww|.WRRRR|..WWWW|......"],
    Nigromante: ["gris", "...WWWW.....|.WWwwwWW....|WWw....wW...|Ww......W...|.........W..|........mm..|.......mm...|......mm....|.....mm.....|....mm......|...mm.......|..mm........"],
    Cazadora: ["naranja", "......|...nn.|...nn.|nn.nn.|nnn...|.nn.nn|...nnn|..nnnn|..nnnn|..nnnn|...nn.|......"],
    Runista: ["mar", "...ttt|..t...|.t..tt|t..t..|t.t..w|t.t.ww|t.t.ww|t.t..w|t..t..|.t..tt|..t...|...ttt"],
    Cantor: ["azul", "......yyyy..|.....yyyy...|....yyyy....|...yyyy.....|..yyyyyyy...|.....yyyy...|....yyyy....|....yyy.....|...yyy......|...yy.......|..yy........|..y........."]
  };
  Object.entries(PASIVAS).forEach(([k, v]) => { I[k].pasiva = v; I[k].atributos = ["naranja", "......|.....y|....yy|...yyw|..yyyw|.yyyyw|...yyw|...yyw|...yyw|...ooo|......|......"]; });
  /* 0.54: los objetos del taller y de la mochila */
  I.Objeto = {
    C_FUE: ["rojo", "......|..WWWW|.WwWWW|.WWWyy|.WWWyo|.WWWyy|.WwWWW|.WwWWW|..WWWW|..mmmm|..mMMM|......"],
    C_AGI: ["verde", "............|..mm.m.m....|..mm.m.m.m..|..mm.m.m.m..|..mmmmmmmm..|.mmmmmmmmm..|mmmmmmmmmm..|mmmmmmmmm...|.mmmmmmmm...|..yyyyyyy...|..yMyMyMy...|..MMMMMMM..."],
    C_INT: ["lila", "............|.PPPPPPPPP..|.PpppppppPn.|.PppyyyppPn.|.PpyPPPypPn.|.PpyPwPypPn.|.PpyPPPypPn.|.PppyyyppPn.|.PpppppppPn.|.PPPPPPPPPn.|..nnnnnnnnn.|............"],
    C_ATK: ["gris", "............|............|....WWWWW...|...WwwwwWs..|..WwwwwwWss.|.WwwwwwWsss.|.WWWWWWWsss.|.sssssssss..|.ssssssss...|..mmmmmmm...|..MMMMMMM...|............"],
    C_DEF: ["azul", "......|WWWWWW|WmmmmW|WmmWmm|WmmmmW|WmWmmy|WmmmyW|.Wmmmm|.WmWmm|..Wmmm|...WWm|.....W"],
    C_VIDA: ["naranja", "......|.rrr..|rrwrr.|rwrrrr|rrrrrr|rrrrrr|rrrrrr|.rrrrr|..rrrr|...rrr|....rr|.....r"],
    C_RUNA: ["gris", "....ssss....|...sWWsss...|..sWssssss..|..ssstssss..|.sssstts.ss.|.ssstststss.|.ssstsststs.|.sssttttsss.|.ssstsssss..|..sstssssk..|..sssssskk..|....kkkk...."],
    P_VAMP: ["rojo", "...yyyyyy...|..yMyyyyMy..|...wwwwww...|...wwwwWW...|...wwwwWW...|...wwwWW....|....wwWW....|....wwWW....|.....wWW....|.....wW..r..|......W..r..|.........rr."],
    P_CRIT: ["hielo", "..........ww|.........wcw|........wccw|.......wcccw|......wcccw.|.....wcccw..|....wcccw...|..y.wccw....|..yywcw.....|...yyw......|..m.yyy.....|.mm........."],
    P_REGEN: ["verde", "......|.ggg..|ggwgg.|gwgggg|ggggwg|gggwww|ggggwg|.ggggg|..gggg|...ggg|....gg|.....g"],
    P_SOBRE: ["naranja", "............|...WW.WW....|..WwWWwWWW..|..WwWWwWWwW.|..WWWWWWWwW.|.WWWWWWWWWW.|WwWWWWWWWW..|WWWWWWWWWW..|.WWWWWWWW...|..yyyyyyy...|..WWWWWWW...|..ssssssss.."],
    A_INMUNE: ["azul", ".....y|...CCy|..CCCC|..CcCC|.CCcCC|.CcCCC|.CcCCC|CCcCCw|CcCCCw|CcCCCC|CCC.CC|C...C."],
    A_CALIZ: ["rojo", "......|.yyyyy|.yrrrr|.yyrrr|..yyyy|..yyyw|...yyy|....yy|.....y|.....y|...yyy|..yyyy"],
    A_BOMBA: ["naranja", ".....y|....o.|..mmmm|.mMmmm|.WWWWW|.mMmmm|.mMmkk|.mMmkk|.mMmmm|.WWWWW|.mMmmm|..mmmm"],
    A_PURGA: ["mar", "....mm|....WW|....Ww|...Www|..Wccc|.Wcccw|.Wccww|.Wcccw|.WcccC|.WCCCC|..WWWW|......"],
    R_TITAN: ["rojo", "............|............|............|mmmmyyyymmmm|mnmmyooymmnm|mmmmyowymmmm|mmmmyowymmmm|mnmmyooymmnm|mmmmyyyymmmm|............|............|............"],
    R_HOJA: ["hielo", "..........ww|.........wcw|........wcw.|.......wcw..|......wyw...|.....wcw....|.y..wyw.....|..ywcw......|...yw.......|..m.yy......|.mm...y.....|mm.........."],
    R_CETRO: ["lila", "........yyy.|.......yppwy|.......ypPpy|.......yPPpy|........yyy.|.......mm...|......mm....|.....mm.....|....yy......|...mm.......|..mm........|.yy........."],
    R_BALUARTE: ["oro", ".yyyyy|yWWWWW|yWwwwW|yWwrrr|yWwrwr|yWwrrr|yWwwrr|yWWwwr|.yWWww|..yWWW|...yyW|.....y"],
    P_RELOJ: ["oro", ".mmmmm|..wwww|..wyyy|..wwyy|...wwy|....wy|....wy|...w.y|..w..y|..w.yy|..wyyy|.mmmmm"],
    P_FOCO: ["lila", ".....y|....yy|...yyp|..yypp|.yypwp|yyppwk|yyppwk|.yypwp|..yypp|...yyp|....yy|.....y"],
    P_CLARO: ["hielo", "...yyy|..ywww|.ywwwW|ywwwwW|ywwwww|ywWWWw|ywwwww|.ywwwW|..ywww|...yyy|..rr.r|..r..r"],
    A_SILENCIO: ["gris", ".....W|....WW|...WWw|..WWww|..WWww|..WWWw|..WWWw|.WWWWw|WWWWWW|ssssss|....pp|....pp"],
    A_DESARME: ["verde", "............|....WWWW....|...WwwWWW...|..Ww...WW...|..W.....W...|........W...|.......WW...|......WW....|......mm....|......mm....|......mm....|......yy...."],
    A_ESPEJO: ["azul", "...WWW|..Wccc|.Wccww|.Wcwwc|.Wcwcc|.Wcccc|..Wccc|...WWW|....WW|.....m|.....m|.....m"],
    A_TAMBOR: ["rojo", "..nnnn|.nnnnn|ynnnnn|yyyyyy|mymmmy|mmymym|mmmymm|mmymym|mymmmy|yyyyyy|.mmmmm|..MMMM"],
    A_CAMPANARIO: ["mar", ".....y|....yy|...yyw|..yyww|..yyww|..yyyw|..yyyw|.yyyyw|yyyyyy|MMMMMM|....oo|....oo"],
    A_CLEPSIDRA: ["mar", "yyyyyy|.yPyyy|..wccc|..wwcc|...wwc|....wp|....wp|...w.c|..w.cc|..wccc|.yPyyy|yyyyyy"],
    A_GARRA: ["gris", "..w...w...w.|..w...w...w.|.ww..ww..ww.|.wW..wW..wW.|.wW..wW..wW.|.WW..WW..WW.|.WWWWWWWWWW.|..WyWWWWyW..|..WWWWWWWW..|...mmmmmm...|...mMMMMm...|...mmmmmm..."],
    A_REINA: ["lila", ".y.y.y|..yyyp|.yyccc|.yccww|.ycwwc|.ycwcc|.ycccc|.yyccc|..yyyy|....yp|....yy|....yy"],
    P_RELICARIO: ["oro", ".....y|....yy|..yyyy|.yyyyy|ymmmmm|ymrrrr|ymrwwr|ymrwwr|ymrrrr|ymmmmm|yyyyyy|.y...."],
    P_ECO: ["mar", "............|.t........t.|t..ssss..t..|t.sWWsss..t.|.sWsssssst..|.ssstttsss..|.ssttssssss.|.ssstttssst.|t.sssssss..t|t..sssss..t.|.t........t.|............"],
    CORONA: ["lila", "......|y....y|yy...y|yoy.yy|yoyyyo|yoooyo|yocooy|yooorr|yyyyyy|MyMyMy|yyyyyy|......"]
  };
  function url(clase, pieza) {
    const k = clase + pieza; if (hechos[k]) return hechos[k]; const d = I[clase] && I[clase][pieza]; if (!d) return "";
    const f = d[1].split("|").map((r) => (r.length === 6 ? r + [...r].reverse().join("") : r)), cv = document.createElement("canvas"), x = cv.getContext("2d"), [a, b] = FONDO[d[0]], p = (c, i, j, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(i, j, w, h); }, hay = (i, j) => f[j] && f[j][i] && f[j][i] !== ".";
    cv.width = cv.height = 16; p("#12101a", 1, 0, 14, 16); p("#12101a", 0, 1, 16, 14); p(b, 1, 1, 14, 14); p(a, 1, 1, 14, 7); for (let i = 1; i < 15; i += 2) p(a, i, 8);
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (hay(i, j)) { x.fillStyle = "rgba(14,11,20,.75)"; x.fillRect(i + 1, j + 2, 3, 1); x.fillRect(i + 2, j + 1, 1, 3); }
    for (let j = 0; j < 12; j++) for (let i = 0; i < 12; i++) if (hay(i, j)) p(C[f[j][i]], i + 2, j + 2);
    return (hechos[k] = cv.toDataURL());
  }
  window.MD_ICONOS = { url, I };
})();
