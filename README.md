# La Mazmorra del Dragón — versión web (PWA)

Versión para celular del RPG por turnos que nació en CMD. El juego `.bat` sigue siendo
la versión principal y la **fuente de los datos**: clases, enemigos, precios, sprites y
lore salen de ahí, así que el balance es el mismo en las dos versiones.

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
| `pruebas/probar_online.py` | Sala con tres pestañas y un compañero IA (transporte local). |

El motor está separado de la pantalla a propósito. En el cooperativo online, la partida vive
en el celular de quien crea la sala: su `motor.js` aplica las acciones que mandan los demás y
publica el estado; cada invitado dibuja su héroe con la misma pantalla.

## Fuentes

Grenze Gotisch y IBM Plex Mono, con licencia SIL Open Font License 1.1 (ver `fuentes/`).
