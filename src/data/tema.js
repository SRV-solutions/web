// Modo claro del sitio. Hay dos temas: "oscuro" (el de siempre y el que vale por defecto) y "claro".
// Todas las páginas lo tienen (sus colores salen de src/tema.css), menos las de SIN_TEMA, que quedan oscuras
// y sin el botón aunque se haya elegido claro: El Develop, el juego, que tiene su propia estética.
// index.html repite CLAVE_TEMA y SIN_TEMA en un script chico que aplica el tema antes de pintar:
// si cambian acá, cambian allá (la prueba recorre todas las rutas de App.jsx y lo controla).
export const CLAVE_TEMA = "srv_tema";
export const SIN_TEMA = /^\/el-develop\/?$/;

export function tieneTema(ruta) {
  return !SIN_TEMA.test(ruta);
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
