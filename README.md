# La Mazmorra del Dragón — versión web (PWA)

**© 2026 miguelalonsoab-code. Todos los derechos reservados.** Se puede jugar gratis desde el enlace oficial, pero no copiar, modificar ni publicar el juego sin permiso escrito. Detalles en [LICENSE](LICENSE).

Versión para celular del RPG por turnos que nació en CMD. El juego `.bat` sigue siendo
la versión principal y la **fuente de los datos**: clases, enemigos, precios, sprites y
lore salen de ahí, así que el balance es el mismo en las dos versiones.

## Versión 0.57

- **Tácticas de horda, solo en Difícil y Pesadilla:** emboscada (el primer turno pegan más, pero reciben más daño), formación (el del frente cubre a los demás) y capitán (aguanta más y manda; si cae, el resto pierde su turno). En Difícil las trae cerca de la mitad de las hordas. En Pesadilla, tres de cada cuatro, con números más altos y a veces dos juntas.
- La primera vez que sale cada una, una hoja explica qué hace y cómo vencerla. En la pelea se ve con un escudo al frente, un estandarte en el capitán, su icono junto al nombre y un aviso arriba.
- Normal, los jefes, el Mímico y la primera horda del piso 1 no cambian. El Desafío del día en Difícil también las trae.
- Código: bloque `TACTICAS DE HORDA` en `js/motor.js` (`TACTICA` tiene todos los números), `hojaTactica` y `papelDe` en `js/ui.js`, `insignia` en `js/escena.js`. Compatible en cooperativo desde la 0.49: manda el celular de quien crea la sala.
- Pruebas: `pruebas/probar_tactica.js` y `.py`. Medición: `pruebas/simular_tactica.js`. `simular_habil.js` ahora también esquiva y elige objetivo.

## Versión 0.56

- **Jefe de la semana:** cada lunes toca otro de los 11 jefes, igual para todos, con una regla distinta. Todos pelean en nivel 10 y con el mismo equipo. Se intenta las veces que quieras y vale el mejor puntaje: 5000 por vencerlo, 100 por cada ronda que sobre de 40 y 20 por cada 1% de vida que quede; si caes, hasta 3000 según el daño hecho. Va aparte: no da oro, medallas, logros ni récords, y no toca la partida guardada.
- **Desafío del día:** los dos héroes de hoy en la entrada, la jugada del día con sus iconos y el puntaje explicado en una lista que se abre.
- **Tabla de amigos:** tiene su propia pantalla, con podio y cinco pestañas: Hoy, Semana, Jefe, Honor y Medallas.
- Con esto todas las pantallas tienen el diseño Piedra y Oro.
- **Hay que publicar `firebase-reglas.json`:** tiene un nodo nuevo, `tablas/<código>/jefes`. Sin publicarlo todo lo demás funciona y la pestaña Jefe avisa que faltan las reglas.
- Código: `jefeSemana`, `nuevoReto`, `puntosReto` y `cerrarReto` en `js/motor.js`; `diarioP`, `tablaP`, `retoP` y `retoFinP` en `js/ui.js`; `pareja` y `podio` en `js/cuadros.js`; `traerJefe` en `js/tabla.js`. El cooperativo no cambia: compatible desde la 0.49.
- Equilibrio: `PESO_SEM`, `PESO_REGLA` y `PAREJO`, buscados con `herramientas/calibra_semana.js` y medidos con `pruebas/simular_semana.js` y `pruebas/simular_semana_habil.js`.
- Pruebas: `pruebas/probar_semana.js` y `pruebas/probar_semana.py`.

## Versión 0.55

- **Entrada del piso:** el mapa es lo principal. Se toca un cruce para ver qué hay antes de bajar, y al final se ve al jefe. El nido y los pisos con dragón abren con una escena.
- **Eventos del pasillo:** una escena grande y debajo cada decisión con lo que pierdes y lo que ganas. El altar avisa antes si no sobrevivirías.
- **Juramentos:** una lista con su icono, y abajo el Honor que dan en cada dificultad.
- **El mismo diseño para todo lo que faltaba:** pasillo entre hordas, tablón del gremio, cuevas, la última puerta, finales, espera del grupo, Crónicas, Logros (ahora en cuatro pestañas), Muro, Cancionero, nube y las pantallas de la app.
- Falta elegir el diseño del Desafío del día y de la tabla de amigos: siguen como en la 0.54.
- Código: `escP`, `hojaP`, `eventoP`, `introP`, `mapaP`, `juramentosP`, `logrosP` y las demás en `js/ui.js`; `umbral` en `js/cuadros.js`; `deCerca` en `js/escena.js`. Las reglas no cambian: compatible en cooperativo desde la 0.49. El diseño anterior y el modo Texto siguen igual.
- Pruebas: `pruebas/probar_escenas.py`.

## Versión 0.54

- **Compañeros:** una sola pantalla. Tus compañeros se paran contigo en la entrada; se suman por su cara y se quitan tocándolos. Sin nadie, el botón dorado dice "Bajar solo". Ya no hay una pantalla aparte para elegir entre solo o acompañado.
- **Equipo a pantalla completa:** tu héroe en un nicho con sus seis piezas alrededor. Se toca una para ver su rareza, su valor y sus runas. También se ve así el equipo de los demás.
- **Taller:** lista de recetas con lo que mejora cada una (primero lo que puedes forjar) y abajo las piezas que pide y un solo botón dorado. Piezas, mochila y runas funcionan igual. 33 iconos nuevos de objetos (`herramientas/piedra/iconos54.js`).
- **Silencio Arcano (Mago):** el rango 3 no daba nada sobre el 2. Ahora, desde el rango 3, cuesta 30 de energía en vez de 40.
- Código: `compasP`, `equipoP` y `tallerP` en `js/ui.js`; `acompana` en `js/cuadros.js`; `SILENCIO_MENOS` en `js/motor.js`. En cooperativo es compatible desde la 0.49. Con el diseño anterior o el modo Texto, las pantallas siguen como antes.
- Pruebas: `pruebas/probar_taller.py`.

## Versión 0.53

- **Dificultad:** tres franjas, cada vez más hondo. Se toca una para ver qué cambia y se baja con el botón dorado. Recuerda la última. Aspecto, juramentos y ventajas van debajo.
- **Cofre:** se abre, sale luz del color de la rareza y el objeto flota encima. Armas y cascos son los mismos dibujos que lleva el héroe; pecheras, botas, anillos y collares son nuevos (`js/arte_objetos.js`).
- **Subir de nivel y talentos:** se ve lo de hoy y lo que ganas en cada habilidad. Primero se toca y después se confirma. Los números salen de `mejora` en `js/motor.js`, con las mismas fórmulas de la pelea.
- Iconos nuevos: la pasiva de cada clase y los atributos.
- Las reglas no cambian: compatible en cooperativo desde la 0.49. Con el diseño anterior o el modo Texto, todo sigue como antes.
- Pruebas: `pruebas/probar_tres.py` y `pruebas/probar_mejora.js`.

## Versión 0.52

- **Sala del cooperativo alrededor del fuego:** cada héroe se sienta junto a la hoguera con su nombre y su clase; si alguien pierde la conexión, se ve ahí mismo. El código va en cuatro losas y al lado está "Invitar".
- **Lugar libre = "Sumar IA":** se toca el hueco y se elige al compañero por su cara. Quien crea la sala puede quitarlo.
- El invitado ve la misma escena y se reconoce como "Tú". "Crear o entrar" y "Unirse" tienen el mismo diseño.
- Código: `hoguera` en `js/cuadros.js`; `salaAnfitrionP`, `salaInvitadoP`, `onlineP` y `unirseP` en `js/ui.js`. Las reglas no cambian: compatible en cooperativo desde la 0.49.
- Prueba: `pruebas/probar_sala.py`.

## Versión 0.51

- **Elegir héroe:** los diez esperan en la entrada; al tocar a uno da un paso al frente y hace su ataque con el sonido de su arma. "Don" y cada habilidad se leen con un toque. Recuerda el último héroe con el que bajaste.
- **Victoria y derrota con escena:** tu grupo celebra frente a Ashkar; al caer se ve quién te venció, con su zona de fondo. El resto de la partida está en "Ver toda la partida".
- **Tobías opina** según quién te venció (`TOBIAS` en `js/ui.js`).
- **Medallas con yunque:** un golpe por metal (`medalla` en `js/sonido.js`).
- En hordas, si un enemigo tiene más de un estado, su losa dice cuántos faltan ("atrapado +1").
- Archivo nuevo: `js/cuadros.js` (dibuja las tres escenas). Las reglas no cambian: compatible con la 0.49 y la 0.50 en cooperativo.
- Prueba: `pruebas/probar_cuadros.py`.

## Versión 0.50

- Diseño "Piedra y Oro": botones de piedra, un solo botón dorado por pantalla, orden de turnos con caras, aviso de peligro en celeste, tienda con "Te conviene" y caminos que se leen sin tocar.
- Cada zona tiene su marco (galerías, criptas, salones, ciudadela, nido, hielo, huesos y Abismo).
- La placa del jefe se agrieta al 50% y al 25% de su vida.
- Al ganar una medalla sale una animación; se cierra con un toque o sola a los 3,6 segundos.
- Se cambia en el menú ("Ver el diseño anterior") o en Logros > Diseño. Se guarda en `ajustes.diseno`. El modo Texto conserva el diseño anterior.
- Archivos: `css/piedra.css` (todo bajo `.piedra`), funciones nuevas al final de `js/ui.js`. Las reglas del juego no cambian: sigue siendo compatible con la 0.49 en cooperativo.
- Prueba: `pruebas/probar_piedra.py`.

## Versión 0.49: hordas que duelen en Difícil y Pesadilla

- **Solo cambian las hordas comunes.** Jefes, dragones, cueva, Mímico y la puerta pelean igual que antes. Normal tampoco cambia.
- **Nunca viene uno solo:** 2 enemigos o más por horda. El refuerzo no da oro ni XP de más, para que el oro siga escaso.
- **Golpes con filo:** parte de cada golpe atraviesa tu defensa, 30% en Difícil y 45% en Pesadilla. Antes la defensa paraba casi la mitad del daño.
- **Rabia:** por cada enemigo que cae, los demás pegan 20% más fuerte en Difícil y 30% en Pesadilla. Un Ladrón que huye no cuenta. Se ve en la tira de estados.
- **Difícil:** las hordas comunes pegan además 10% más.
- Medido con un bot que ensaya cada turno, en solitario, hasta vencer a Ashkar: Difícil baja de 92% a 75% de victorias y Pesadilla de 42% a cerca de 20%.
- En una sala, todos necesitan la 0.49.
- Código: `HORDA_DURA`, `esDura` y `rabiaDe` en `js/motor.js`. Pruebas: `probar_hordas.js` y `.py`; medición: `simular_habil.js`.

## Versión 0.48: las medallas en la tabla de amigos

- **Pestaña "Medallas"** en la tabla de amigos: cuántas tiene cada uno y, al tocar un nombre, la comparación jefe por jefe contigo. Los jefes que nadie venció salen como "???".
- **Requiere publicar `firebase-reglas.json`.** Sin eso la tabla sigue funcionando y la pestaña avisa.
- **Arreglo: la plata del Guardián era imposible con compañeros de la IA.** Contaban sus definitivas. Ahora cada héroe responde solo por lo que hace él (Guardián y Tejedora).
- En una sala, todos necesitan la 0.48.
- Código: `traerMedallas` en `js/tabla.js`, `codigoMedallas` en `js/motor.js` y `filaMedallas` en `js/ui.js`. Prueba: `probar_tabla_medallas.py`.

## Versión 0.47: el Compendio de las Fauces

- **Un solo lugar para coleccionar.** El Códice y la Galería de jefes pasan al Compendio, con cuatro capítulos: Jefes, Criaturas, Héroes y Objetos.
- **Medallas por habilidad, 33 en total.** Bronce por vencer a un jefe, plata por hacerlo cumpliendo su prueba, oro por la misma prueba en Difícil o Pesadilla. La prueba se anuncia al empezar la pelea y la crónica avisa si la pierdes. En grupo, cada héroe gana la suya.
- **Marcas de cada jefe:** victorias, victoria más rápida y tu mejor héroe.
- **Premios sin ventajas:** título con las 11 platas; título y marco dorado con los 11 oros. En una sala, tus amigos ven el marco. Hazañas en total: 29.
- **Arreglo: los espejos de la Reina de Cuarzo.** Compartían variable con el objeto Espejo de Plata. En grupo solo alcanzaban a un héroe, y usar el objeto contra ella te hacía daño a ti. Ahora alcanzan a todo el grupo (`c.reina`), y la Reina ya no lleva el 2% extra por compañero.
- **Arreglo: victorias en la nube.** La cuenta de la 0.46 subía a la nube, pero no bajaba a otro celular.
- Lo vencido antes de la 0.47 vale bronce. En una sala, todos necesitan la 0.47.
- Código: `PRUEBAS`, `fallar`, `gastar`, `ponerMedalla` y `medalla` en `js/motor.js`; `compendio` en `js/ui.js`. Pruebas: `probar_compendio.js` y `.py`.

## Versión 0.46: tres dragones para el Abismo y la galería de jefes

- **Tres carceleros del Abismo.** El dragón de los pisos 10, 15, 20... puede ser el Dragón del Abismo, Nevara o Korvath. La primera vez sale el Dragón del Abismo; después, al azar y sin repetir hasta verlos todos. En el piso 5 siempre es Ashkar.
  - **Nevara, la Helada:** su aliento hace 25% menos de daño, pero quien lo recibe queda helado: 30% menos de daño por 2 turnos. El fuego de los estados (quemaduras y Círculo de Fuego) le hace 50% más.
  - **Korvath, el que No Descansa:** al caer se vuelve a armar una sola vez, con 30% de su vida. El Asesinato del Pícaro tampoco se salta esa segunda vida.
  - Los dragones del Abismo tienen más vida (entre 1.75 y 2.3 veces la de antes) y toman aire en su segundo turno. Antes caían en 2 o 3 rondas, sin llegar a soplar.
- **Galería de jefes.** En el menú: los 11 jefes con su dibujo y cuántas veces venciste a cada uno. El que falta se ve en sombra, con el piso donde sale. La cuenta se guarda en la nube.
- Hazaña nueva: "Tres nidos fríos". Son 27 en total.
- El logro del Bestiario no pide a Nevara, a Korvath ni a El Que Espera Abajo.
- En una sala, todos necesitan la 0.46.
- Código: `DRAGONES`, `sortearDragon`, `seLevanta`, `JEFES` y `vencido` en `js/motor.js`; dibujos en `js/arte_ashkar.js`; `galeria` en `js/ui.js`. Pruebas: `probar_dragones.js` y `.py`.

## Versión 0.45: tres jefes para la cueva y el Honor en la tabla de amigos

- **Los tres de la cueva** (pelea opcional de los pisos 4, 9, 14...). Los pisos conservan todas sus hordas. La primera vez sale el Guardián; después salen los tres al azar, sin repetir hasta verlos todos.
  - **Reina de Cuarzo:** cada 3 turnos levanta espejos por un turno. El 40% de cada golpe directo vuelve a quien lo dio (máximo 20% de su vida). No rebotan el veneno, el fuego, los espectros ni el contraataque de Esquivar. Una jugada entre dos héroes rompe los espejos.
  - **Grumm, el Cavador:** cada 3 turnos se hunde y marca a un héroe. Bajo tierra recibe 70% menos de daño y al turno siguiente sale con el doble de fuerza sobre el marcado. Si el marcado esquiva, Grumm pierde su próximo ataque.
  - Los tres dan la Escama, una Piedra Rúnica y una página. Hay dos entradas nuevas en el Bestiario, dos almas para el Nigromante y la hazaña "Nadie duerme aquí".
- **Honor en la tabla de amigos.** Cada nombre lleva su rango, y la pestaña "Honor" ordena a todos por Honor total. **Hay que publicar `firebase-reglas.json` otra vez**; mientras tanto la tabla funciona igual y la pestaña avisa.
- En una sala, todos necesitan la 0.45.
- Código: `CUEVAS`, `sortearCueva` y `turnoCueva` en `js/motor.js`; dibujos en `js/arte_cueva.js`; `traerHonor` en `js/tabla.js`. Pruebas: `probar_cueva.js` y `.py`.

## Versión 0.44: tres jefes para el trono, juramento de la semana y jugada del día

- **Tres dueños del trono de huesos.** La última pelea de los pisos 3, 8, 13... puede ser Gorrash, el Coloso de la Forja o Ysra, la Tejedora. La primera vez siempre sale Gorrash (y en la parte gratis de la app, siempre él); después salen al azar, sin repetir hasta ver los tres. El mapa del piso dice quién espera.
  - **Coloso de la Forja:** cada 3 turnos abre el horno y levanta los puños. En ese momento recibe 30% más de daño, y al turno siguiente golpea a todo el grupo. Esquivar lo anula para todos.
  - **Ysra, la Tejedora:** envenena, y cada 3 turnos envuelve a un héroe en seda: hace 40% menos de daño por 3 turnos o hasta que intente esquivar.
  - Los tres dan lo mismo (Piedra Rúnica, página, hazaña "Sin una gota"). Hay entradas nuevas en el Bestiario, dos almas nuevas para el Nigromante y la hazaña "El trono vacío".
- **Juramento de la semana.** De lunes a domingo, uno de los 8 juramentos paga el doble de Honor. Sale de la fecha, así que es el mismo para todos sin servidor. Vencer a Ashkar con él da la hazaña "El juramento de la semana" y suma una semana cumplida.
- **Desafío del día con jugada.** Ahora baja contigo un compañero IA, y el desafío pide una jugada entre los dos: 150 puntos cada vez, hasta 5 veces. La pantalla dice quién abre, quién remata y con qué.
- En una sala, todos necesitan la 0.44. Una partida guardada en el piso 3 sigue con Gorrash.
- Código: `REYES`, `sortearRey`, `turnoRey`, `juraSemana`, `jugadaDelDia` y `parteDelSocio` en `js/motor.js`; dibujos en `js/arte_reyes.js`; animaciones `alza`, `mazo` y `seda` en `js/escena.js`. Pruebas: `probar_jefes.js` y `.py`.

## Versión 0.43: Difícil en grupo, más duro

- En **Difícil**, la horda de un grupo tiene entre 8 y 9% más de vida y de ataque (10% con tres héroes). Con la IA, un grupo gana cerca del 77%; antes ganaba más del 90%.
- Solitario, Normal y Pesadilla no cambian. Las salas de la 0.42 y la 0.43 pueden jugar juntas: manda la versión de quien crea la sala.
- Código: `ESCALA_GRUPO.dificil` en `js/motor.js`.

## Versión 0.42: pisos que cambian, jugadas de tres y siete aspectos más

- **Rasgos del piso.** Cada piso sin jefe final amanece con uno de 10 rasgos al azar: Inundado, Esporas, Techo flojo, Veta de oro, Sin antorchas, Tambores, Eco de la forja, Tierra hambrienta, Huellas grandes o Taller olvidado. Cada uno trae algo bueno y algo malo, se explica al entrar y se ve en la escena. No se repiten en la misma partida. En el desafío del día son iguales para todos.
- **Jugadas de tres.** Si tres héroes distintos siguen la misma cadena, además sale una de cinco: Yunque de Tres, Tres Filos, Fragua Viva, Alud o Canto de Valdren. Decide con qué remata el tercero. Están en el Códice, y las cinco dan la hazaña "Tres voces".
- **Aspectos para las otras siete clases:** Alba de Hierro, Ceniza Roja, Reina del Musgo, Doctor Cobre, Novio de la Tumba, Guardiana de Thrain y Coro de Invierno. Se ganan **venciendo a Ashkar en Difícil o Pesadilla** con ese héroe, también en la web.
- En una sala, todos necesitan la 0.42.
- **Equilibrio.** El simulador (`pruebas/simular_motor.js`) empezaba el piso 1 sin mapa, contrato ni cofres de camino. Ahora juega como el juego real, y sus porcentajes suben: con la IA, en Difícil se gana cerca de 82% en solitario y 94% en grupo con jugadas. En la 0.41, medida igual, era lo mismo. Las cifras de las versiones anteriores eran más bajas que la realidad.
- Código: `RASGOS`, `sortearRasgo` y `lugarDelPiso` y `TRIOS`, `trioDe` y `jugar3` en `js/motor.js`; `LUGAR` en `js/escena.js`; `ASP` en `js/arte_heroes.js`. Pruebas: `probar_rasgos.js` y `.py`, `simular_rasgos.js`.

## Versión 0.41: aspectos

- **Un aspecto para cada héroe inicial:** Piel de Lobo (Guerrero), Luna Vieja (Mago) y Cráneo de Cuervo (Pícaro). Cambian cómo se ve el héroe en todas sus poses, en Clásico, Brasas y 8 bits. **No dan ventajas.**
- Se notan con cualquier equipo: la rareza sigue tiñendo el arma y la armadura, pero no la piel de lobo, la barba ni la máscara.
- Se elige al empezar, en la sala de espera, en Equipo (abajo) o, en la app, en Tus héroes. Se puede cambiar en plena partida y los demás de la sala lo ven.
- **En la web están los tres.** En la app (`?edicion=app`), quien compra elige uno de regalo y los otros se ganan venciendo a Ashkar con ese héroe.
- En una sala, todos necesitan la 0.41.
- Código: `ASP` y `ASPECTOS` en `js/arte_heroes.js` (dibujo y colores); `ASPECTOS`, `tieneAspecto`, `ponerAspecto`, `regalarAspecto` y `vestirHeroe` en `js/motor.js`; `selectorAspecto` en `js/ui.js`. Pruebas: `probar_aspectos.js` y `.py`.

## Versión 0.40: jugadas entre dos héroes

- **En grupo, un héroe abre y otro remata.** Lo que hace uno deja una abertura (helada, en llamas, envenenada, sin guardia, acorralada, grito de guerra o almas sueltas). Si otro la aprovecha antes de que el primero vuelva a jugar, sale una de las **10 jugadas**: Rompehielos, Lluvia de Cristal, Nube Ardiente, Beso de Víbora, Acero al Rojo, Boca de Horno, Sin Salida, Por la Brecha, A Una Voz y Fuego Fatuo.
- **Cadenas:** si el que remata deja otra abertura, el siguiente puede seguir. Cada eslabón pega 25% más, hasta x3.
- En tu turno, un aviso dice quién abrió, y el botón que remata brilla. En la pelea sale el nombre en grande. Las 45 parejas de clases tienen al menos una jugada.
- Los compañeros IA también las hacen y rematan lo que tú abres. Jugando solo nada cambia.
- Códice, pestaña **Jugadas de grupo**: las descubiertas y la pista de las demás. Con las 10 se gana la hazaña "Un solo puño". La nube las guarda.
- **Equilibrio** (`pruebas/simular_jugadas.js`, Difícil): la horda de un grupo tiene más vida (`ESCALA_GRUPO`). Usando jugadas se gana 80 a 84%, casi igual que en la 0.39; sin ninguna, 65 a 75%.
- En una sala, todos necesitan la 0.40.
- Código: tablas `ABRE`, `REMATA` y `JUGADAS` y funciones `jugar2`, `jugadasListas` y `aberturas` en `js/motor.js`; `anuncia` en `js/escena.js`. Pruebas: `probar_jugadas.js` y `.py`.

## Versión 0.39: la versión de la app, para probar

La web de siempre no cambia: todo sigue abierto y gratis. Lo nuevo aparece solo en la versión de la app, que se prueba agregando `?edicion=app` a la dirección. La prueba guarda aparte, no usa la nube y su compra no cobra.

- **Gratis:** Guerrero, Mago y Pícaro, dificultad Normal, pisos 1 a 3 y entrar a la sala de un amigo que compró. Al vencer a Gorrash se explica qué sigue y la partida queda guardada.
- **Al comprar:** se elige un héroe. Los otros 6 se ganan de uno en uno, con su **reto y sus esquirlas** (150 a 400).
- **Esquirlas:** 1 por piso en Normal, 2 en Difícil, 3 en Pesadilla, 1 más por juramento y 20 extra en la primera partida del día. También las junta quien juega gratis.
- **Al terminar una partida:** quien compró ve cuánto avanzó; quien juega gratis ve los héroes que llevaron sus amigos y qué podría abrir.
- **Quien ya jugó en la web completa** queda marcado (`fundador`) y tendrá los 10 héroes al activar la app. La marca viaja con la nube.
- Pantalla "Tus héroes": con `?edicion=app` trae herramientas para sumar esquirlas, cumplir el reto o empezar de cero.
- Código: `js/edicion.js` (qué versión es y dónde irá el cobro de Google Play), tabla `RETOS` en `js/motor.js` (precios y retos), pantallas `compra`, `regalo`, `heroes`, `heroe`, `finGratis` y `finalEdicion` en `js/ui.js`. Pruebas: `probar_edicion.js` y `probar_edicion.py`.

## Versión 0.38: invitar con un enlace

- **Invitar con un enlace**, en la sala: se manda por WhatsApp y quien lo toca entra directo, sin escribir el código. Ve quién lo invita, la dificultad y los lugares, pone su nombre y elige su clase. Los invitados también pueden invitar.
- Si la sala se cerró, está llena, ya empezó o es de otra versión, el juego lo explica y ofrece qué hacer. Quien ya jugaba en esa sala vuelve a su héroe con el mismo enlace. Si tenías otra partida, queda guardada.
- El enlace muestra una imagen del juego (`iconos/invitacion.jpg`, se rehace con `herramientas/imagen_invitacion.py`). Si cambia la dirección de la web, hay que cambiarla en `index.html`.
- Arreglado: el invitado veía a quien creó la sala con la clase equivocada. Cada pantalla nueva se abre desde arriba.
- La partida compartida no cambió: la 0.38 puede jugar con la 0.37, pero para abrir enlaces hace falta la 0.38.
- Código: `enlaceSala`, `abrirInvitacion` y `quitarInvitacion` en `js/app.js`; `invitacion` y `textoInvitar` en `js/ui.js`. Prueba: `probar_invitar.py`.

## Versión 0.37: el grupo vota

- **En una sala, el camino se vota.** Cada persona toca un camino y vota; en el mapa se ve quién votó por cuál y a quién falta esperar. Se puede cambiar el voto hasta que voten todos.
- Gana el más votado. Si hay empate, decide una moneda, sin ventaja para quien manda. Quien manda puede tocar **No esperar más** después de votar.
- Los compañeros IA no votan. Si alguien se desconecta, ya no se espera su voto. Jugando solo o con la IA, todo sigue igual.
- En una sala, todos necesitan la 0.37.
- Código: `seVota`, `votarCamino` y `contarVotos` en `js/motor.js`; acciones `votar` y `cerrar_voto` en `js/app.js`. Pruebas: `probar_voto.js` y `probar_voto.py`. `pruebas/simular_desbloqueo.js` ahora pide reto y esquirlas para abrir un héroe.

## Versión 0.36: caminos

- **Cada piso tiene un mapa.** Entre una horda y la siguiente hay 3 caminos y eliges uno: élite, hoguera, Nell, cofre, altar, fuente o runa. Se ve completo al entrar al piso, para planear. Desde un camino solo se sigue recto o al de al lado.
- **Hoguera (nueva):** dormir (25% de vida y toda la energía) o afilar (+1 de ataque permanente). **Élite:** la próxima horda trae uno seguro y deja un objeto. No sale en el piso 1 ni antes de Gorrash.
- Reemplaza a los eventos al azar del pasillo. Como elegir es una ventaja, las hordas tienen 7% más de vida y ataque.
- En grupo decide quien manda y van todos juntos; cada uno vive su evento. En el desafío del día el mapa es igual para todos. Con el juramento Sin descanso no hay hogueras.
- Una partida a medio piso sigue como estaba y tiene mapa desde el siguiente. En una sala, todos necesitan la 0.36.
- Código: `trazarMapa`, `carriles` y `elegirCamino` en `js/motor.js`; `mapaHTML` en `js/ui.js`. `pruebas/simular_caminos.js` compara qué tan fácil es el juego según el camino.

## Versión 0.35: Juramentos

- **8 juramentos** para elegir hasta 3 antes de empezar, en la pantalla de dificultad. Aparecen después de tu primera partida terminada. Valen para todo el grupo, también en las salas.
- **Honor:** cada piso superado da la suma de sus marcas (el doble en Difícil, el triple en Pesadilla) y se conserva aunque caigas. Sube de rango y no da ventajas. Se ve en Logros y récords, y viaja con la nube.
- Dos hazañas nuevas: vencer a Ashkar con 3 juramentos a la vez, y con cada uno de los 8.
- El desafío del día no usa juramentos. Sin juramentos, el juego es idéntico al anterior. En una sala, todos necesitan la 0.35.
- Código: tabla `JURAMENTOS` y `jura(s, clave)` en `js/motor.js`; pantalla `juramentos` en `js/ui.js`. Para agregar uno: una línea en la tabla y su regla donde corresponda. `pruebas/simular_juramentos.js` mide cuánto dificulta cada uno.

## Versión 0.34: la sala sigue aunque salga quien la creó

- **El mando pasa a otro jugador.** Si quien manda sale con el botón, el primer jugador conectado del grupo toma el mando al momento y la IA juega con el héroe del que salió. Si se queda sin internet o cierra el juego, a los 10 segundos los demás ven **Tomar el mando**. Si no queda nadie más, la sala se cierra y la partida queda guardada, como antes.
- **Volver a la sala**, en el menú y en Cooperativo online: devuelve tu héroe con un toque, sin escribir el código. También sirve si se recargó la página. Desaparece cuando la sala se cierra o pasan 12 horas.
- Si tomas el mando y ya tenías otra partida guardada, no se pisa: la de la sala va aparte, en **Continuar la partida de la sala**.
- **Hay que volver a publicar las reglas de Firebase** (`firebase-reglas.json`). Sin ellas todo lo demás funciona, pero al salir quien creó la sala, se cierra. Todos necesitan la 0.34 para jugar juntos.
- Código: `recibirMando`, `cederMando`, `pedirMando`, `perderMando` y `volverASala` en `js/app.js`; `tomarMando` y `s.dueno` en `js/motor.js`. Las reglas del juego no cambian.

## Versión 0.33: salir de la partida

- **Botón para salir**, en la esquina de arriba junto al altavoz y en Equipo > Ajustes. Pregunta antes y vuelve al menú principal. Solo o con compañeros IA: la partida queda guardada. En una sala: si sale quien la creó, se cierra para todos; si sale un invitado, la IA juega con su héroe y puede volver con el código.
- **Se quitó el estilo de música Canto enano** y la carpeta `voces/` (8 MB): quien lo tenía elegido pasa a Mazmorra. El Cancionero sigue igual y avisa si una canción no carga. En GitHub puedes borrar la carpeta `voces/`: ya nada la usa.

## Versión 0.32.4

- El aviso de autor muestra el usuario de GitHub. El nombre completo está en `LICENSE`.

## Versión 0.32.3

- Aviso de derechos de autor en la portada, en el código y en `LICENSE`.

## Versión 0.32.2

- El Cancionero enano muestra solo las canciones ya grabadas. Cada una nueva aparece al agregarla en `GRABADAS` (`js/letras.js`).

## Versión 0.32.1

- Las canciones cantadas suenan solo en el Cancionero enano. En la portada, la tienda, las peleas, los jefes y el final suena la música del juego.

## Versión 0.32: la canción, premios para invitados, tabla de amigos y 8 bits

- **Las puertas de Valdren, cantada** (`canciones/las-puertas-de-valdren.mp3`). Suena en la portada y al vencer, y en el Cancionero enciende cada verso. Para sumar otra canción: pon el mp3 en `canciones/` y agrega su línea en `GRABADAS` (`js/letras.js`) con el segundo en que empieza cada verso. Si el archivo falta, suena la música de siempre.
- **Premios para los invitados.** En una sala online cada invitado guarda en su celular sus páginas del diario, hazañas, logros, Códice, Bestiario, récord y su nombre en el Muro. `motor.js`: `premiar()` anota lo ganado en `s.premios` y viaja con la partida; `cobrarPremios()` lo cobra una sola vez en el celular del invitado (`md_premios_v1` recuerda hasta dónde).
- **Tabla de amigos** en Desafío del día (`js/tabla.js`). Uno crea la tabla, pasa el código de 6 letras y cada intento oficial se envía solo. Vista de hoy y de la semana (de lunes a domingo). **Necesita publicar las reglas nuevas**: Firebase > Realtime Database > Reglas, pega todo `firebase-reglas.json` y Publicar. El puntaje lo calcula cada celular: las reglas impiden tocar el de otro o cambiarlo después, pero no que alguien con conocimientos invente el suyo.
- **Modo 8 bits** en Logros > Gráficos (`js/arte_ocho.js`). Convierte el pixel art a bloques de 2x2, una paleta de 38 colores y 14 por personaje.
- Pruebas nuevas: `probar_premios.js`, `probar_premios.py`, `probar_tabla.py`, `probar_8bits.py`, `probar_cancion_grabada.py`. Sin cambios de reglas del juego: 120 partidas iguales a la 0.31.

## Versión 0.31: El Que Espera Abajo, el jefe final

- **La última puerta**: se ofrece con Tobías después del dragón del piso 15 (y del 20, 25...). Es opcional. Si caes, termina la partida.
- **La runa de Thrain**: el jefe tiene 3 fases y su vida no baja de fase sin dibujar los trazos (1, 2 y 2). Cada ronda la runa pide **Golpe** (atacar), **Arte** (una habilidad) o **Temple** (esquivar con éxito). El botón que sirve se enciende en violeta. Cada trazo le quema 8% de vida.
- Poderes: Mano de sombra, Mil ojos (avisa; quita 60% de tu vida máxima; se esquiva), Olvido (borra una habilidad 2 turnos; lo evitan Lucidez y el Sello de Claridad), Ecos de los carceleros y La espera (+10% por turno sin trazo en la fase 3).
- **Tres finales**: quedarte (tu nombre en el **Muro de los Carceleros**), subir con Tobías y Nell, o seguir bajando. Cada clase tiene su epílogo. Página 16 del Diario, entrada en el Bestiario, hazaña "La última puerta" y 2000 puntos en el desafío del día. Sin ventajas de juego.
- Valores `cfg_puerta_*` en el `.bat` v8.4. Con la IA del simulador ganan 58% de los que cruzan en Normal, 32% en Difícil y cerca de 60% en grupo de 3 o de 5.
- Archivos: `js/arte_puerta.js` (dibujo), bloque "LA ULTIMA PUERTA" en `js/motor.js`, `runaHTML`, `puerta`, `puertaFinal`, `epilogo` y `muro` en `js/ui.js`, `fondoPuerta` y `runaPared` en `js/escena.js`. La nube junta también el Muro. Salas online: todos necesitan la 0.31.
- Pruebas nuevas: `pruebas/probar_puerta.js` y `pruebas/probar_puerta.py`. El resto del juego da los mismos resultados que la 0.30 (120 de 120 partidas iguales).

## Versión 0.30: desafío del día y hazañas

- **Desafío del día** (Inicio): cada día una clase, una dificultad y un objeto de regalo. Las hordas, los cofres y los eventos son iguales para todos. El primer intento cuenta y los demás son práctica. Se guarda aparte: no toca tu partida. Sin ventajas de logros. 1000 puntos por piso superado, 25 por enemigo, -5 por turno. Lunes a viernes Normal, fin de semana Difícil.
- **Hazañas** (Logros y récords): 18 metas según cómo ganas. Dan un título para tus resúmenes, no ventajas.
- Los nombres concuerdan: Guadaña Épica, Botas Raras, Dagas Gemelas Legendarias. Solo cambia lo que se ve.
- `js/motor.js`: `fijo()` arma la mazmorra con dados que salen de la fecha; `conDados()` guarda la suerte de la pelea en la partida; `mirarHazanas()` revisa las metas al ganar. Fuera del desafío, reglas y dados iguales a la 0.29.
- La nube también guarda hazañas y puntajes. Pruebas nuevas: `pruebas/probar_diario.js` y `pruebas/probar_diario.py`.

## Versión 0.29: cantos con letra y música para jugar

- **Mazmorra**, estilo nuevo y de fábrica: laúd, violín, zanfona, bajo y batería. Sin voces. Explorando suena suave; al pelear entra el ritmo y con un jefe se suman cuernos y doble bombo. 9 temas originales.
- **Cancionero enano** (Inicio, o Equipo > Ajustes): los 9 cantos con letra propia en español, cantada por un coro. El verso que suena se enciende. "Canto enano" sigue disponible como música del juego.
- `js/letras.js`: la letra, una sílaba por nota. `voces/*.js`: el coro grabado (entre 0.4 y 1.4 MB por canto). Cada canto se descarga la primera vez que suena y queda guardado para usarlo sin internet. Si falta, el coro canta sílabas.
- `herramientas/canto/`: cómo se grabaron las voces. `partitura.js` une letra y notas, `cantar.py` hace cantar a la voz y `empacar.py` crea los archivos. Voz de base: Kokoro-82M (licencia Apache 2.0); no imita a ningún cantante.
- Prueba nueva: `pruebas/probar_canciones.py`. Sin cambios de reglas.

## Versión 0.28: canto enano

- Cuarto estilo de música, ahora el de fábrica: Canto enano. Canciones por estrofas al modo de los coros de fantasía: empieza una voz sola, entran los bajos, luego cuatro voces en armonía cerrada y al final toda la sala con cuernos y cuerdas. Melodías originales.
- Las voces cantan sílabas (o, a, u, e) sin idioma. En calma casi no hay instrumentos; al pelear se suman tambores y arcos, y con un jefe entra el coro completo.
- `js/musica.js`: `CANTOS` guarda las 9 canciones, `canta()` genera cada voz, `debajo()` busca las notas de la armonía y `canto()` decide quién canta en cada estrofa.
- Quien ya había elegido otro estilo lo conserva. Se cambia en Equipo > Ajustes. Sin cambios de reglas.

## Versión 0.27: barras a tiempo y música épica

- Las barras de vida y energía cambian en el momento en que el golpe llega. Antes saltaban al resultado final al tocar el botón. El número que ves es el de cada golpe, no la suma del turno.
- Tres estilos de música en Equipo > Ajustes: Épica (coro grave, cuernos, cuerdas, tambores y yunque), Aventura (la anterior) y Tranquila (flauta, arpa y cuerdas).
- `js/musica.js`: 9 temas originales. Cada instrumento se genera una vez en memoria y la partitura dispara esas muestras. Sin archivos de audio.
- Prueba nueva: `pruebas/probar_barras.py`. Sin cambios de reglas.

## Versión 0.26: guardado en la nube con Google

- Inicio > Guardar en la nube > Entrar con Google. La partida, el Códice, los logros y los récords siguen en cualquier equipo con la misma cuenta. Sin internet se juega igual y se sube después.
- Si jugaste en dos equipos sin que se juntaran, el juego no pisa nada: pregunta con cuál partida seguir. La colección de los dos siempre se une.
- `js/nube.js` decide qué subir o bajar; `js/red.js` habla con Firebase. Datos en `nube/<uid>/partida` y `nube/<uid>/coleccion`.
- **Configurar una sola vez en Firebase:**
  1. Authentication > Método de acceso > Agregar proveedor > Google > Habilitar, elige tu correo de asistencia y guarda. Deja activo también Anónimo (lo usan las salas).
  2. Authentication > Configuración > Dominios autorizados: debe estar `<tu usuario>.github.io`.
  3. Realtime Database > Reglas: pega todo `firebase-reglas.json` y Publicar.
  4. Realtime Database > Datos: compara la dirección de arriba con `databaseURL` en `js/firebase-config.js`.
- Prueba nueva: `pruebas/probar_nube.py` (dos equipos y una nube falsa).

## Versión 0.25: tutorial y resumen de la partida

- Tutorial de 6 globos en la primera pelea (`js/tutorial.js`). No bloquea ni tapa los botones, avanza con lo que haces y se puede saltar. Sale solo a quien juega por primera vez; se repite desde Equipo > Ajustes.
- Resumen al perder o vencer a Ashkar: daño total, mejor golpe y con qué, turnos, enemigos, daño recibido y curado, habilidad favorita, jefes vencidos y, en grupo, una tabla por héroe.
- Aviso cuando superas tu mejor marca, un consejo según cómo jugaste y botón para compartir el resultado.
- El motor anota las hazañas en `s.hazanas`; ninguna regla las lee.
- Prueba nueva: `pruebas/probar_tutorial.py`.

## Versión 0.24: íconos, cámara y menús cómodos

- 40 íconos en pixel art, uno por habilidad (`js/arte_iconos.js`), en los botones, la descripción, el kit y la subida de nivel.
- Cámara: se acerca a tu héroe al lanzar la definitiva, con su nombre, y al golpe que acaba la pelea, en cámara lenta. Se apaga sola si el celular pide menos movimiento.
- Gorrash, Ashkar y los dragones del Abismo dicen una frase al entrar.
- Cada clase tiene su sonido de ataque. El Abismo tiene dos temas propios que se turnan por piso.
- Menús: los botones que deciden están fijos abajo. La tienda y Nell usan una cuadrícula con el precio a la vista, el cofre muestra la comparación primero y Equipo se divide en 4 pestañas. El taller pone arriba lo que ya puedes forjar.
- Pruebas nuevas: `pruebas/probar_camara.py` y `pruebas/probar_menus.py`. Sin cambios de reglas ni de datos.

## Versión 0.23: la pelea cabe en el celular

- Toda la pelea entra en la pantalla sin deslizar, también con las barras del navegador y con 5 héroes. Los personajes crecen hasta llenar el sitio libre.
- Botones en 2 filas: arriba las 4 habilidades, abajo Atacar (el más grande), Esquivar, Objetos y Equipo. El costo sale con un rayo (energía) o un corazón (vida). La descripción completa sigue al tocar o mantener presionado.
- De los enemigos se lee solo el que apuntas; los demás se eligen tocándolos en el dibujo.
- Los estados, espectros y trampas van en una tira fina sobre el dibujo. Al tocarla se abre el detalle.
- Celular acostado: la pelea a la izquierda y los botones a la derecha.
- Prueba nueva: `pruebas/probar_pantalla.py` (de 320x568 a 1280x800). Sin cambios de reglas ni de datos.

## Versión 0.22: la runa en el arma, sonidos y música

- La runa del arma se ve: el filo se enciende con su color, deja un halo y suelta partículas propias (llamas, copos, chispas, gotas de sangre, humo...). Con dos runas se mezclan los dos colores. Al pegar, el golpe lleva el color de la runa. Los colores y movimientos están en `RUNAS`, en `js/arte_equipo.js`.
- `js/sonido.js`: 54 efectos y 7 temas (portada, los 5 pisos y el puesto de Tobías) hechos por código con WebAudio, sin archivos de audio. El tema de cada piso suena en calma en el pasillo, sube en combate y sube otra vez con los jefes.
- Altavoz en la esquina de todas las pantallas para callar todo; en Equipo y en Logros y récords se apagan por separado los efectos y la música, y se elige el volumen. Se recuerda entre partidas.
- El navegador no permite sonar antes del primer toque; al salir de la app, se calla solo.
- Arreglo: en la hoja de Equipo los botones se aplastaban.
- Sin cambios de reglas ni de datos.

## Versión 0.21: equipo visible

- **Tu héroe lleva puesto lo que encuentras.** Arma, casco, pechera y botas se ven por separado, con el color de su rareza: común acero, raro azul, épico morado, legendario dorado con destellos.
- **Las armas cambian de forma** al salir de un cofre: Guadaña, Arco, Alambique, Mandoble, Báculo con orbe, hacha doble y más.
- **Cada clase tiene su remate** desde épico: cresta, estrellas, sol, astas, frascos, cuernos, penacho, corona... y la vela de la Runista se enciende.
- **En los cofres** ves cómo te verías con la pieza nueva antes de equiparla.
- **En la hoja de Equipo** aparece tu héroe vestido, y en grupo también el de los demás.
- Con el equipo inicial todos se ven igual que antes. Las reglas y las partidas guardadas no cambian.
- Archivo nuevo: `js/arte_equipo.js`. Se puede jugar online desde la 0.13.

## Versión 0.20: Nell y el pasillo

- **Arreglo:** los compañeros IA ahora esquivan el aliento de todos los dragones, no solo el del piso 5.
- **Nell:** trenzas, pecas, las gafas en la frente y una mochila más grande que ella. Te saluda al llegar y si la tocas, te entrega lo que compras y se ven los frascos que le quedan.
- **Altar de Sangre, Fuente y runas:** cada resultado tiene su color. La runa de Invisibilidad vuelve translúcido a tu héroe.
- **Cofres:** se abren con luz según la rareza. El Mímico se ve igual a un cofre normal hasta que muerde.
- **Entre hordas** tu grupo descansa junto a una fogata.
- El fondo del pasillo es el del piso donde estás. En modo texto todo queda como antes.
- Archivo nuevo: `js/arte_pasillo.js`. Se puede jugar online desde la 0.13.

## Versión 0.19: Ashkar y El Nido (los 5 pisos en pixel art)

- **Ashkar, el que guarda:** ocupa más de media pantalla. Duerme sobre la grieta y ruge cuando llegas.
- **Lo que hace se ve:** el zarpazo; la inhalación, con el fuego subiendo por el pecho y un "!" que avisa; el aliento, que barre a todo el grupo; y la furia a mitad de vida, con los ojos rojos y las escamas rajadas por el fuego.
- **Si esquivas el aliento,** tu héroe salta por encima del fuego y contraataca.
- **Su caída** tiene su propia escena antes de la pantalla de victoria.
- **El Nido:** columnas de basalto, coladas de lava, los sellos de Thrain y la grieta violeta que late en el suelo.
- **Dragón del Abismo** (piso 10 en adelante): más viejo, con un cuerno roto, las alas rasgadas y fuego violeta.
- Archivo nuevo: `js/arte_ashkar.js`. Las reglas no cambian y se puede jugar online desde la 0.13.

## Versión 0.18: La Ciudadela Caída, el Guardián y el silencio del Chamán

- **Regla que faltaba (igual que el .bat):** desde el piso 3, el Chamán tiene 25% de probabilidad por turno de silenciarte. En tu próximo turno no puedes usar activas ni definitiva, pero sí atacar, esquivar y usar objetos. Lo evitan el casco con Lucidez, el Sello de Claridad y el Campanario. En grupo le toca a un héroe al azar.
- **Piso 4 en pixel art:** la muralla con el rastrillo bajado, pendones reales quemados, torres con fuego en las ventanas y ceniza que cae. También se ve en el piso 9 del Abismo.
- **Enemigos:** Caballero Oscuro (armadura vacía con fuego adentro), Arquero Oscuro con ballesta de virotes ardientes y Nigromante Oscuro con mitra.
- **El Guardián de la Cueva:** ocupa media escena delante de la reja con las runas de Thrain y tiene su propia barra de vida.
- **Lo que hacen se ve:** el escudazo y el coletazo que aturden, estrellas sobre el héroe aturdido y una runa muda sobre el silenciado.
- Archivo nuevo: `js/arte_ciudadela.js`. Se puede jugar online desde la 0.13 (manda la versión de quien crea la sala). El piso 5 sigue con los dibujos de texto.

## Versión 0.17: Los Salones de Guerra y Gorrash

- **Piso 3 en pixel art:** columnas enanas con filo de oro, estandartes orcos, braseros y la alfombra real hecha jirones. También se ve en el piso 8 del Abismo.
- **Enemigos:** Orco con hombrera robada, Chamán Orco con cráneo de carnero y Ladrón con antifaz y saco.
- **Gorrash, primer jefe grande:** ocupa media escena delante de su trono de huesos, entra haciendo temblar el piso, golpea con un yunque enano y tiene su propia barra de vida.
- **Lo que hacen se ve:** los orcos se golpean el pecho antes del Grito de Guerra, las monedas vuelan de tu bolsa al saco, el Ladrón huye corriendo y los refuerzos de Gorrash entran caminando.
- Archivo nuevo: `js/arte_salones.js`. Las reglas no cambian y se puede jugar online desde la 0.13. Los pisos 4 y 5 siguen con los dibujos de texto.

## Versión 0.16: Las Criptas del Olvido y caras propias

- **Piso 2 en pixel art:** la reja del osario, estantes de cráneos, velas verdes, niebla y el estandarte del Culto de la Ceniza. También se ve en el piso 7 del Abismo.
- **Enemigos:** Esqueleto con el escudo de Valdren, Arquero Esqueleto y Nigromante del Culto con máscara de hueso e incensario.
- **Lo que hacen se ve:** el Arquero tensa el arco y muestra un "!" cuando apunta (el siguiente tiro es doble), el Nigromante levanta a los caídos y el veneno te envuelve en verde.
- **Cada héroe tiene su cara:** piel, ojos, cejas, nariz y boca distintos, con detalles propios (cicatrices, pecas, hollín, arrugas).
- Las reglas no cambian y se puede jugar online desde la 0.13. Los pisos 3 a 5 siguen con los dibujos de texto.

## Versión 0.15: las 10 clases en pixel art

- **Los 9 héroes que faltaban**, dibujados con lo que cuenta su historia: el yelmo abollado del Guerrero, el sombrero de estrellas gastadas del Mago, el embozo del Pícaro, el sol naciente del Paladín, las astas de alce del Berserker, el mandil manchado de la Alquimista, la capucha de lobo de la Cazadora, el gorro con la vela apagada de la Runista y el cuerno del Cantor.
- **Cada habilidad tiene su animación:** meteoros, lanza de hielo, danza de dagas, pilares de luz, frascos que vuelan, runas que se graban en el aire, notas y ondas de sonido.
- **En el suelo** se ven las trampas de la Cazadora y los círculos de la Runista; sobre el Cantor flotan notas mientras suena su canción.
- En grupo, cada aliado muestra lo que hizo en su turno.
- **Retratos** al elegir tu clase, la dificultad y los compañeros.
- Archivo nuevo: `js/arte_heroes.js`. Las reglas no cambian y se puede jugar online con la 0.13 y la 0.14.

## Versión 0.14: pixel art en el piso 1

- **Escena de combate:** tu héroe, los enemigos y tus espectros pelean en la mina con luz de antorcha. Cada golpe se ve en orden: atacas tú, tu espectro, tus aliados y después la horda.
- **Dibujados:** Nigromante, Goblin, Chamán Goblin, Slime, Mímico, esqueleto común y Tobías en su puesto. Las otras 9 clases usan por ahora una capa de viajero de su color.
- **Tocar a un enemigo** en la escena lo elige como objetivo.
- **Gráficos** (Logros y récords): **Clásico**, **Oscuro** (el mismo dibujo en sombra) o **Texto** (los dibujos del CMD). El modo de 8 bits llega después. Los pisos 2 a 5 siguen con los dibujos de texto.
- Las reglas y el balance no cambian. Se puede jugar online con la 0.13.
- Archivos nuevos: `js/arte.js` (los dibujos, hechos con código) y `js/escena.js` (la escena y sus animaciones).

## Versión 0.13 (igual que el .bat v8.3): Cazadora, Runista y Cantor de Guerra

- **Cazadora de las Fauces:** pone trampas (Cepo, Mina, Abrojos, Red, Escarcha, Señuelo) y salta una por turno antes de que la horda ataque. **Señal de Caza** marca a un enemigo sin gastar el turno, **Disparo Certero** es crítico seguro contra uno atrapado o marcado y **Campo Minado** hace saltar todas las trampas a la vez.
- **Runista:** graba runas de Fuego, Hielo y Trueno en su tablilla, que la fortalecen mientras las guarda. Combina las dos más viejas en 6 conjuros distintos o gasta una en un círculo en el suelo. **Palabra de la Montaña** golpea por cada runa y rellena la tablilla.
- **Cantor de Guerra:** siempre suena una canción (6 en total) y el Ritmo sube cada turno. Repetirla suma Ritmo, cambiarla lo baja a la mitad y **Gran Final** lo gasta con un remate distinto según la canción.
- En grupo, las canciones, los círculos y la marca ayudan a todos.
- Compañeros nuevos: **Yara**, **Brunna** y **Halvar**.
- Los jefes solo quedan atrapados 1 turno y después resisten las trampas por un rato.
- **Online:** el invitado ya no espera de más después de una acción que no gasta turno. Todos necesitan la versión 0.13; las reglas de Firebase no cambian desde la 0.12.
- El total del Códice cuenta los objetos de las clases nuevas (157).

## Versión 0.12: cooperativo de hasta 5 héroes completos

- **Grupo de 1 a 5:** cada jugador es un héroe completo, con el mismo kit que en solitario (Don, 3 activas, pasiva y definitiva). En solitario todo sigue igual que en la 0.11.
- **Cada uno con lo suyo:** oro, mochila, pociones, equipo, rangos y talentos propios. Cada uno gana el mismo oro que ganaría solo, abre su propio cofre al final del piso y compra en Tobías con su oro. Para bajar al piso siguiente, todos tocan **Listo**.
- **Experiencia compartida:** el grupo sube de nivel junto y cada uno elige su punto y sus talentos.
- **Turnos por orden:** juega cada héroe y después la horda. Quien cae no juega hasta que un aliado lo levante (Poción o Poción de Campo) o termine la pelea: ahí se levanta con 25% de su vida. Se pierde solo si caen todos.
- **Habilidades de equipo:** lo que en solitario te afecta a ti, en grupo puedes dárselo a un aliado, y lo que protege, protege a todos. Desafío atrae a toda la horda, Bomba de Humo, Rugido de Sangre y la Guardia de los muertos cubren al grupo, Luz Sanadora y el alma del Chamán curan al más herido, el Brebaje y la Poción de Campo se le pueden dar a cualquiera, y las definitivas ayudan a los aliados (+30 de energía, +50% de daño o curación). El Saco de Almas guarda las muertes de cualquiera.
- **La horda crece con el grupo:** más vida y ataque, y en grupos de 3 o más cada enemigo golpea a varios héroes distintos (no a uno solo más fuerte).
- **Ver el equipo de los demás:** toca la ficha de un compañero, o usa las pestañas de la hoja de Equipo.
- **Sin conexión:** elige de 1 a 4 compañeros que maneja el juego, con su kit completo.
- **Online:** hasta 4 personas entran a la sala con el código; quien la crea puede sumar compañeros IA. Cada uno juega su turno, abre su cofre, compra lo suyo y ve las descripciones de sus habilidades desde su celular. Si alguien se desconecta, la IA juega por él hasta que vuelva.
- La crónica marca con el nombre y el color de cada héroe lo que hacen los demás.
- **Importante:** las reglas de Firebase cambiaron. Vuelve a publicar `firebase-reglas.json` (Realtime Database → Reglas). Las salas son de la versión 0.12.
- Las partidas guardadas con compañero de la 0.11 se convierten solas: el compañero pasa a ser un héroe completo del grupo.
- El `.bat` no cambia: su compañero IA sigue como en la v8.2.

## Versión 0.11 (igual que el .bat v8.2): el Nigromante y la descripción de cada habilidad

- **Descripciones:** al tocar una habilidad se abre una hoja con lo que hace, su rango, costo, recarga y el botón Usar. Si la habilidad no se puede usar (recargando, sin aprender, sin energía), tocarla explica por qué. Con **Usar con un toque** activado, tocar la usa directamente y mantenerla presionada muestra la hoja.
- Clase nueva, la séptima: **Nigromante**.
  - Don **Saco de Almas**: cada enemigo que muere te deja su alma (hasta 3). Se quedan entre hordas y pisos.
  - **Levantar Alma**: eliges un alma y su espectro pelea 3 turnos con la habilidad de ese enemigo (bombas del Goblin, cura del Chamán, tiro doble del Arquero, guardia del Caballero, Gorrash, el Guardián, el Mimic...). El espectro tiene vida y la horda también lo ataca.
  - **Drenar Vida**, **Estallido de Huesos** (el espectro explota sobre la horda), **Cosecha** (cada muerte te cura y te da energía) y **Marea de Almas** (todas las almas a la vez).
- Compañero nuevo: **Corvin**, que levanta espectros.

## Versión 0.10 (igual que el .bat v8.1): el Alquimista

- Clase nueva, la sexta: **Alquimista**, de apoyo y estados.
  - Don **Bolsillo de Nell**: una Poción de Campo por pelea (cura 35% a ti o a tu compañero, en Objetos).
  - **Frasco**: daño a toda la horda y eliges Ácido (veneno), Brasa (fuego) o Escarcha.
  - **Brebaje**: no gasta tu turno. Mejora a ti o a tu compañero 3 turnos. Los 6 brebajes se desbloquean con los rangos: Furia Embotellada, Piel de Piedra y Tónico Vital (rango 1), Presteza (rango 2, golpeas 2 o 3 veces), Ojo de Halcón (3) y Claridad (4).
  - **Catalizador**: detona todas las acumulaciones de veneno, fuego y escarcha de la horda y las gasta. El botón muestra cuánto daño hará.
  - **Destilación** (pasiva): tus pociones curan más. **Gran Mezcla** (definitiva): daño a la horda con veneno x2, fuego x2 y escarcha.
- Compañera nueva para el cooperativo: **Ilse**, que te da brebajes y detona los estados.
- 9 entradas nuevas en el Códice (Arsenal del Alquimista). Nell reconoce su mandil y le regala una poción una vez por partida.

## Versión 0.9 (igual que el .bat v8.0): Don, 3 activas, pasiva y definitiva

- Cada clase tiene un **Don** activo desde el nivel 1, **3 activas** (la de siempre más dos nuevas con recarga), una **pasiva** con 3 rangos y la **definitiva** con 3 rangos.
- Los puntos de nivel suben esos rangos: Activa 1 en los niveles 1/3/5/7, Activa 2 en 2/4/6/8, Activa 3 en 3/5/7/9, Pasiva en 2/4/6 y Definitiva en 3/6/9. Además, cada nivel da +1 a Fuerza, Agilidad e Inteligencia.
- Talentos nuevos en los niveles 3, 5 y 7, pensados para las piezas nuevas.
- Las partidas guardadas antes de esta versión devuelven todos los puntos y los talentos para repartirlos de nuevo.
- Pantalla de combate: Atacar y Esquivar arriba, las 3 activas y la definitiva en 2x2 con su rango y recarga, y Objetos y Equipo abajo.

## Versión 0.8.1: letra más legible

- El texto pasa a **Atkinson Hyperlegible** (16 px), una letra diseñada para leerse fácil. La letra gótica queda solo en los títulos y la monoespaciada solo en los sprites ASCII.
- Textos pequeños un poco más grandes y el gris de los textos secundarios más claro.

## Qué tiene la versión 0.8 (igual que el .bat v7.2): estados acumulables y efectos

- **Veneno** (Pícaro) y **fuego** (Mago) ahora van por separado y se acumulan: veneno 3 de daño por acumulación, hasta x5, dura 4 turnos; fuego 5 por acumulación, hasta x3, dura 2 turnos.
- **Sangrado** en cada enemigo: cada golpe suma una acumulación (hasta x3) y el daño por acumulación es el de la fuente (runa, combo o fragmento). Si dejas de golpearlo, baja una por turno.
- **Escarcha** (runa del báculo): cada acumulación resta 15% al daño de la horda. Con x3 queda **hecha hielo**: pierde un turno y tu siguiente golpe hace +50%. **Congelar** la deja hecha hielo directamente. Ashkar derrite la escarcha.
- Con un **jefe** en la horda los topes quedan a la mitad y no se puede congelar del todo.
- El **Chamán** quita 2 acumulaciones de veneno y fuego, no todo.
- El **veneno de los enemigos sobre ti** también se acumula (hasta x3). El antídoto lo quita todo.
- Pantalla: chips con los estados de la horda y del sangrado, un número por golpe con su color (dorado si es crítico, verde veneno, naranja fuego, rojo sangrado), el enemigo tiembla al recibir un golpe, la barra deja un rastro claro, el sprite se desarma al morir y cada familia de enemigos tiene su color.
- El fondo cambia de luz con cada piso y el Abismo suma una niebla morada.
- Los avisos del Códice y del Bestiario esperan a que termine la pelea y se juntan en uno.
- Las salas online son de la versión 0.8: los dos jugadores tienen que estar actualizados.

## Qué tiene la versión 0.7: cooperativo online

- **Cooperativo online por salas** (Firebase Realtime Database): uno crea la sala, elige héroe y dificultad; el otro entra con un código de 4 letras y juega como su compañero desde su propio celular.
- El anfitrión corre la partida y la publica; el invitado juega su turno en cada pelea (atacar, habilidad, definitiva, poción). Fuera del combate decide el anfitrión.
- Si el invitado se desconecta, la IA juega por él hasta que vuelva; el anfitrión también puede pedir que la IA juegue un turno.
- El SDK de Firebase va incluido en `vendor/firebase/` y solo se carga al entrar al modo online.

### Configurar Firebase (una sola vez)

1. Crea el proyecto en https://console.firebase.google.com, registra una app **Web** y copia su `firebaseConfig`.
2. Activa **Authentication → Método de acceso → Anónimo**.
3. Crea una **Realtime Database** (modo bloqueado) y en la pestaña **Reglas** pega el contenido de `firebase-reglas.json` → **Publicar**.
4. Pega tu `firebaseConfig` en `js/firebase-config.js` (`window.MD_FIREBASE_CONFIG = { ... };`) y sube la web a GitHub.
5. En **Authentication → Configuración → Dominios autorizados**, agrega `tuusuario.github.io` si no está.

Para probar sin Firebase: abre la web con `?red=local` en dos pestañas del mismo navegador.

## Qué tiene la versión 0.6 (igual que el .bat v7.1)

- Relicario de la Orden: tus habilidades curan 30% más (no pociones ni robo de vida). Sale en cofres épicos y legendarios.
- Piedra del Eco: +10% de aturdir a la horda al golpear; si tu arma tiene Escarcha o Atronador, sube esa runa (tope 40%).
- Bolsa de runas: las Piedras Rúnicas ya no ocupan ranura de la mochila.
- Equipo del compañero: arma y armaduras propias desde los cofres (la mitad del equipo es para su clase, sin runas) y 2 ranuras de pasivos que le das en el Taller de Tobías.
- Más cofres entre hordas (el Cofre solitario sale el doble) y más Piedras Rúnicas (20% en el cofre de cada piso, una segura por cada dragón del Abismo).
- Arreglo 0.5.1: la Corona Rúnica ya se puede forjar.

## Qué tiene la versión 0.5

- Modo cooperativo, como en el .bat v7.0: después de la dificultad eliges Solo o Cooperativo y un compañero (Aldric, Lysa, Vex, Seraphine o Ulfgar) que controla el juego.
- El compañero sube de nivel contigo y mejora con cada piso. Tiene habilidad y definitiva propias, recibe ataques (45% de cada enemigo; siempre si Aldric provoca) y puede caer: lo levantas con una Poción desde Objetos.
- Si caes y él sigue en pie, te levanta con 25% de vida una vez por pelea. Tus definitivas y el Martillo Sagrado también lo ayudan.
- En cooperativo los enemigos tienen +60% de vida y +40% de ataque.

## Cambios de la versión 0.4.1 (igual que el .bat v7.0.2)

- Presión del Abismo: desde el piso 6 la vida y el ataque enemigos suben 6% acumulado por piso, y las élites +5% cada 5 pisos.
- Sin ventajas: al elegir dificultad puedes jugar sin los premios de tus logros; el récord lleva ★.
- La horda se cansa: desde el turno 8 las curaciones enemigas curan la mitad; desde el 12, nada.

## Qué tiene la versión 0.4

- Códice del Armero (110 objetos) y Bestiario (18 enemigos) que se llenan al encontrar cosas y se guardan entre partidas.
- Crónicas de Valdren: las 15 páginas del Diario de Borin y las Notas de Thrain (las 11-15 solo en el Abismo).
- Logros permanentes (Cazador de Hordas, Cazatesoros, Veterano, Matadragones, Archivista, Cazador de Bestias) y tus 5 mejores partidas.
- El Abismo: después de Ashkar puedes seguir bajando sin fin; los tipos de piso se repiten y cada piso es más fuerte. Armas legendarias con segunda runa.
- Resumen al final de cada piso, avisos de nuevas entradas y un interruptor para la vibración.
- La colección se guarda aparte (`md_coleccion_v1`): borrar o perder una partida no la borra.

## Lo que trajo la versión 0.3

- Talentos en los niveles 3, 5 y 7 (dos opciones por clase, como en el .bat).
- Corona Rúnica de Thrain (receta) y Fragmento de Runa (lo vende Tobías).
- Tablón del Gremio: un contrato opcional por piso, con oro y un objeto extra.
- Eventos de pasillo: Altar de Sangre, Fuente, Nell, Cofre solitario (o Mímico) y runas temporales.
- La Cueva del Guardián en el piso 4 y su Escama, que te revive una vez.
- Gorrash pelea solo, botín al azar por horda, oro por último golpe, Huesos Rotos y combo de sangrado del Guerrero.
- El taller muestra cómo cambian tus estadísticas antes de comprar; el celular vibra en críticos y golpes fuertes.

## Lo que trajo la versión 0.2

- Runas en armas y armaduras (niveles I a V), legendarios de clase y sinergias.
- Élites desde el piso 2 (Blindado, Vampírico, Furioso, Espinoso).
- Anillos y collares, mochila de 6 objetos con pasivos y activos.
- Taller de Tobías: piezas, 8 recetas con compra automática, vender, desarmar y grabar runas.
- Cofres de 1 a 4 objetos, números de daño flotantes y sacudida en los críticos.

## Lo que ya traía la versión 0.1

- Las 5 clases con sus atributos, habilidad, definitiva (nivel 3) y pasivas (nivel 4).
- Los 5 pisos: Galerías Bajas, Criptas del Olvido, Salones de Guerra (con Gorrash),
  Ciudadela Caída y el Nido de Ashkar.
- Enemigos con sus habilidades: chamanes que curan, arqueros que ignoran tu defensa,
  slimes que se dividen, nigromantes, ladrones, bombas goblin, grito orco, veneno,
  aturdimiento y el aliento del dragón.
- Subida de nivel con punto a elegir, cofre al final de cada piso, tienda de Tobías
  (pociones, elixir, antídoto, forja, descanso) y tres dificultades.
- Se guarda sola en el celular y funciona sin internet una vez instalada.

Todavía **no** tiene (llegan en las próximas fases): runas y encantamientos, accesorios,
inventario de 6 objetos y recetas, talentos, eventos de pasillo, élites, Códice y
Bestiario, el Abismo y el cooperativo.

## Cómo probarla en tu computadora

Los navegadores solo activan el modo app (service worker) desde un servidor, no al abrir
el archivo con doble clic. Opciones:

- **VS Code**: instala la extensión *Live Server*, abre la carpeta y pulsa *Go Live*.
- **Python** (en tu casa): `python -m http.server 8000` dentro de la carpeta y abre
  `http://localhost:8000`.

Si la abres con doble clic también se juega, pero no se puede instalar.

## Cómo ponerla en tu celular (GitHub Pages, gratis)

1. Crea un repositorio en GitHub, por ejemplo `mazmorra-web`, y sube todo el contenido
   de esta carpeta.
2. En el repositorio: *Settings → Pages → Branch: main → / (root) → Save*.
3. En un par de minutos queda en `https://TU-USUARIO.github.io/mazmorra-web/`.
4. Ábrela en el celular:
   - **Android (Chrome):** menú ⋮ → *Instalar app*, o el botón *Instalar en el
     celular* de la portada.
   - **iPhone (Safari):** botón Compartir → *Agregar a pantalla de inicio*.

Cuando publiques una versión nueva, cambia el nombre de `CACHE` en `sw.js` (por ejemplo
`mazmorra-web-0.2.0`) para que los celulares descarguen los archivos nuevos.

## Cuando cambies el balance en el .bat

```
python herramientas/extraer_datos.py RUTA/mazmorra_rpg_v7_0_1.bat js/datos.js
```

El script lee las líneas `set "..."` de la configuración, los bloques de cada clase y de
cada piso, los sprites ASCII, el lore (`::#`) y las páginas del Diario, y escribe
`js/datos.js`. No edites `datos.js` a mano.

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | La página: solo carga los scripts. |
| `css/estilos.css` | Diseño: piedra de las Fauces, sprites ASCII como brasas, botones grandes para el pulgar. |
| `js/datos.js` | Datos generados desde el .bat. |
| `js/motor.js` | Las reglas del juego, sin pantalla. Toda la partida es un objeto JSON. |
| `js/ui.js` | Dibuja cada pantalla a partir del estado. |
| `js/app.js` | Botones, guardado en el celular e instalación como app. |
| `sw.js` | Guarda los archivos para jugar sin internet. |
| `manifest.webmanifest` | Nombre, ícono y colores de la app instalada. |
| `herramientas/extraer_datos.py` | Pasa los datos del .bat a `js/datos.js`. |
| `pruebas/simular_motor.js` | Juega cientos de partidas sin pantalla: `node pruebas/simular_motor.js 300`. |
| `pruebas/probar_navegador.py` | Prueba con Playwright en tamaño de celular. |
| `pruebas/probar_grupo.js` | Reglas del grupo: turnos, oro propio, cofres, Listo, ayudas de equipo, caídas. |
| `pruebas/probar_coop.py` | Grupo con 4 compañeros IA hasta el piso 4. |
| `pruebas/probar_caminos.js` y `.py` | Reglas y pantalla del mapa, solo y en sala. |
| `pruebas/probar_juramentos.js` y `.py` | Reglas, Honor y pantallas de los juramentos. |
| `pruebas/probar_mando.py` | El mando de la sala pasa de uno a otro y Volver a la sala. |
| `pruebas/probar_online.py` | Sala con tres pestañas y un compañero IA (transporte local). |

El motor está separado de la pantalla a propósito. En el cooperativo online, la partida vive
en el celular de quien crea la sala: su `motor.js` aplica las acciones que mandan los demás y
publica el estado; cada invitado dibuja su héroe con la misma pantalla.

## Fuentes

Grenze Gotisch y IBM Plex Mono, con licencia SIL Open Font License 1.1 (ver `fuentes/`).
