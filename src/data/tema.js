// Modo claro del sitio. Hay dos temas: "oscuro" (el de siempre y el que vale por defecto) y "claro".
// Las páginas se suman de a una, cuando sus colores ya salen de src/tema.css: CON_TEMA dice cuáles.
// Las demás siguen oscuras (y sin el botón) aunque se haya elegido claro, para no quedar a medio camino.
// index.html repite CLAVE_TEMA y CON_TEMA en un script chico que aplica el tema antes de pintar:
// si cambian acá, cambian allá (la prueba recorre todas las rutas de App.jsx y lo controla).
export const CLAVE_TEMA = "srv_tema";
// La landing, las páginas de venta y de gracias de cada curso (/<curso>/inscripcion y /<curso>/gracias),
// las legales, empresas, próximos cursos, Fundamentos IA, los certificados (el diploma queda igual), la guía
// de redes, Sentryx, EventBox, GestiónCoop (sus pantallas simuladas quedan iguales) y el amigo invisible
export const CON_TEMA =
  /^\/(?:|[a-z-]+\/(?:inscripcion|gracias)|terminos|privacidad|arrepentimiento|baja|empresas|proximos-cursos|fundamentos-ia|certificates\/[^/]+|redes|eventbox|sentryx|amigo-invisible|gestioncoop)$/;

export function tieneTema(ruta) {
  return CON_TEMA.test(ruta);
}

export function temaDeRuta(preferido, ruta) {
  return preferido === "claro" && tieneTema(ruta) ? "claro" : "oscuro";
}

// localStorage puede no existir o tirar error (modo privado, sitio bloqueado): ahí vale el oscuro
export function leerPreferido(almacen = globalThis.localStorage) {
  try {
    return almacen?.getItem(CLAVE_TEMA) === "claro" ? "claro" : "oscuro";
  } catch {
    return "oscuro";
  }
}

export function guardarPreferido(tema, almacen = globalThis.localStorage) {
  try {
    almacen?.setItem(CLAVE_TEMA, tema === "claro" ? "claro" : "oscuro");
  } catch {
    // Sin almacenamiento la elección dura hasta que se cierra la página
  }
}
