/*! La Mazmorra del Dragón. © 2026 miguelalonsoab-code. Todos los derechos reservados. Ver LICENSE. */
/* 0.39: que version del juego es esta.
 *   FIJA = "completa"  la web de hoy: todo abierto, nadie paga nada.
 *   FIJA = "app"       la de Google Play y la futura demo: parte gratis, compra unica y heroes por ganar.
 * Con ?edicion=app en la direccion se prueba la version de la app: guarda aparte, no usa la nube y la compra no cobra. */
window.MD_EDICION = (() => {
  const FIJA = "completa";
  const prueba = FIJA !== "app" && /[?&]edicion=app\b/.test(location.search);
  return {
    app: FIJA === "app" || prueba, prueba, precio: "S/ 14.90",
    clave: (k) => (prueba ? "prueba_" + k : k),
    /* Aqui ira Google Play. Devuelve true si la compra se completo */
    comprar: async () => prueba,
  };
})();
