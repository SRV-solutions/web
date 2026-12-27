// Cuántos stickers entran en una hoja A3 y cuántas hojas van. Es la misma cuenta que hace TrazAr al cotizar:
// se prueba el sticker derecho y girado, y queda lo que rinde más.
export const HOJA = { ancho: 297, alto: 420 };
export const MARGEN = 15;
export const CORTES = {
  plancha: { texto: "En plancha, medio corte", separacion: 3 },
  individual: { texto: "Cortados uno por uno", separacion: 6 },
};

const entran = (lado, medida, separacion) =>
  Math.max(0, Math.floor((lado - 2 * MARGEN + separacion) / (medida + separacion)));

// Medidas en milímetros. Devuelve null si falta un dato, y porHoja 0 si esa medida no entra.
export function calcularPlancha({ cantidad, ancho, alto, corte = "plancha" }) {
  if (![cantidad, ancho, alto].every((n) => Number.isFinite(n) && n > 0)) return null;
  const { separacion } = CORTES[corte];
  const armar = (w, h) => {
    const columnas = entran(HOJA.ancho, w, separacion);
    const filas = entran(HOJA.alto, h, separacion);
    return { ancho: w, alto: h, columnas, filas, porHoja: columnas * filas };
  };
  const derecho = armar(ancho, alto);
  const girado = armar(alto, ancho);
  const mejor = girado.porHoja > derecho.porHoja ? { ...girado, girado: true } : { ...derecho, girado: false };
  if (!mejor.porHoja) return { ...mejor, separacion, hojas: 0, sobran: 0 };
  const hojas = Math.ceil(cantidad / mejor.porHoja);
  return { ...mejor, separacion, hojas, sobran: hojas * mejor.porHoja - cantidad };
}
