// El monto del regalo: el organizador pone un mínimo, un máximo, los dos o ninguno, y el juego guarda el texto
// que ven todos («De $10.000 a $20.000»). El Apps Script lo guarda tal cual y lo muestra en la página y en los
// mails, igual que el presupuesto escrito a mano de los grupos que se armaron antes.

// Pesos enteros, con o sin puntos de miles: 20000, 20.000 o $20.000. Hasta 8 cifras, para que el texto entre
// en los 40 caracteres que guarda el juego.
const MONTO = /^(\d{1,8}|\d{1,2}(\.\d{3}){1,2}|\d{3}\.\d{3})$/;

const pesos = (n) => `$${new Intl.NumberFormat("es-AR").format(n)}`;

// "" (no lo puso), un número o NaN (escribió algo que no es un monto)
function leer(texto) {
  const limpio = String(texto ?? "").replace(/[\s$]/g, "");
  if (!limpio) return "";
  if (!MONTO.test(limpio)) return NaN;
  const n = Number(limpio.replace(/\./g, ""));
  return n > 0 ? n : NaN;
}

// Devuelve { texto } (vacío si no puso ningún monto) o { error: "montoInvalido" | "montoAlReves" }
export function presupuesto(minimoTexto, maximoTexto) {
  const minimo = leer(minimoTexto);
  const maximo = leer(maximoTexto);
  if (Number.isNaN(minimo) || Number.isNaN(maximo)) return { error: "montoInvalido" };
  if (minimo === "" && maximo === "") return { texto: "" };
  if (maximo === "") return { texto: `Desde ${pesos(minimo)}` };
  if (minimo === "") return { texto: `Hasta ${pesos(maximo)}` };
  if (minimo > maximo) return { error: "montoAlReves" };
  if (minimo === maximo) return { texto: pesos(minimo) };
  return { texto: `De ${pesos(minimo)} a ${pesos(maximo)}` };
}
