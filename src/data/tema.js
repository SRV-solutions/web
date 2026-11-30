// Modo claro de la landing. Hay dos temas: "oscuro" (el de siempre y el que vale por defecto) y "claro".
// Solo cambia en las rutas de RUTAS_CON_TEMA: el resto de las páginas tiene fondos negros fijos.
// Los colores de cada tema están en src/tema.css. index.html repite CLAVE_TEMA y la ruta en un script
// chico que aplica el tema antes de pintar (si cambian acá, cambian allá: la prueba lo controla).
export const CLAVE_TEMA = "srv_tema";
export const RUTAS_CON_TEMA = ["/"];

export function temaDeRuta(preferido, ruta) {
  return preferido === "claro" && RUTAS_CON_TEMA.includes(ruta) ? "claro" : "oscuro";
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
