// ==========================================
// DATOS LEGALES DE WEARESRV
// ==========================================
// Los usan el pie de página y las páginas /terminos, /privacidad, /arrepentimiento y /baja.
// Para vender online hay que mostrar quién vende: razón social, CUIT, domicilio y un contacto
// (Ley 24.240, Res. 271/2020, Mercosur GMC 37/19 y Disp. 954/2025), y el QR de Data Fiscal (ARCA).
// Los campos en null se ven como "⚠ completar" en desarrollo y NO se muestran en producción.
import { PROMO_PUBLICADA, cursosDePromo } from "./promo.js";
import { escaleraReducida } from "../../netlify/lib/promo.js";

export const LEGAL = {
  marca: "WEARESRV",
  razonSocial: "Marcos Roberto Costa Schmite",
  cuit: "23-94799356-9",
  domicilio: "Mar Dulce 305, piso 1, depto. 9, Ciudad Autónoma de Buenos Aires", // el declarado en ARCA
  email: "info@wearesrv.com",
  horario: "lunes a viernes de 10 a 18 h",
  whatsapp: "+54 9 11 2386-9799",
  whatsappNumero: "5491123869799",
  // Formulario 960/D para sitios web (ARCA). El link es el que da ARCA (solo http); la imagen es su
  // logo oficial DATAWEB.jpg, guardado en public/.
  dataFiscalUrl: "http://qr.afip.gob.ar/?qr=2fo6inei48mGOnEZH3MeZg,,",
  dataFiscalImg: "/data-fiscal.jpg",
  actualizacion: "26 de diciembre de 2026", // Master en Excel: la preventa y las clases pasan al 5/03/2027
  actualizacionPrivacidad: "28 de noviembre de 2026", // amigo invisible: se sumó el perfil de gustos
};

export const whatsappLink = (texto) => `https://wa.me/${LEGAL.whatsappNumero}?text=${encodeURIComponent(texto)}`;

// Promo con fecha de la variable PROMO de Netlify (src/data/promo.js): se publica sola acá, con sus fechas,
// desde que se carga la variable hasta que termina.
const basesPromo = (p) => {
  const cursos = cursosDePromo(p) || "Todos los cursos grabados (incluidos los combos)";
  // Misma escalera que ESCALERA_PACK de src/data/packs.js (no se importa: arrastraría cursosGrabados.js)
  const [d2, d3, d4] = escaleraReducida([30000, 50000, 70000], p.porcentaje).map((d) => `$${d.toLocaleString("es-AR")}`);
  const packs = p.cursos ? 'Los packs "Sumá a tu compra" con alguno de esos cursos' : 'Los packs "Sumá a tu compra"';
  return {
    nombre: p.nombre,
    detalle: `${cursos} con un ${p.porcentaje}% de descuento sobre su precio de lista. Si un curso está en preventa, vale el menor de los dos precios. ${packs} se calculan sobre los precios de la promo y sus descuentos bajan en el mismo porcentaje: el 2.º curso cuesta ${d2} menos, el 3.º ${d3} menos, el 4.º ${d4} menos y del 5.º en adelante siguen de regalo. Mientras dura la preventa de Redes, Linux y AWS, los packs con ese curso mantienen los precios de su campaña. No participa el Intensivo Full Stack en vivo y no se suma al código de alumnos.`,
    desde: `${p.desdeCorto} a las 00:00`,
    hasta: `${p.hastaCorto} a las 23:59`,
  };
};

// Promociones con fecha: la Ley 24.240 (art. 7) y la Res. 271/2020 piden publicar cuándo empiezan,
// cuándo terminan y sus condiciones. Se listan en /terminos: mantener al día cuando cambie una promo.
export const PROMOCIONES = [
  ...(PROMO_PUBLICADA ? [basesPromo(PROMO_PUBLICADA)] : []),
  {
    nombre: "Preventa de SQL y Bases de Datos",
    detalle:
      "El curso cuesta $34.900 en lugar de $49.900. La carpeta llega al instante con las clases ya dadas de la cursada; cada semana se suma una y el curso queda completo, con sus 16 clases, el 20/12/2026. No se combina con los packs \"Sumá a tu compra\".",
    desde: "20/11/2026",
    hasta: "19/12/2026 a las 23:59",
  },
  {
    nombre: "Preventa del Master en Excel y Sheets con IA",
    detalle:
      "El curso cuesta $59.900 en lugar de $89.900, y el combo con el Curso de Scripting con IA, $69.900 en lugar de $99.900. La carpeta llega al instante y las 120 clases se habilitan el 05/03/2027. El Curso de Scripting con IA ya está disponible.",
    desde: "06/11/2026",
    hasta: "04/03/2027 a las 23:59",
  },
  {
    nombre: "Cyber SRV",
    detalle:
      "Todos los cursos grabados (incluida la Ruta Backend Completa) al 50% de su precio de lista. No participa el Intensivo Full Stack en vivo. Los packs \"Sumá a tu compra\" se calculan sobre los precios del Cyber, con su regla de siempre. Redes, Linux y AWS, en preventa, también vale la mitad de su precio de lista ($44.950), y los cursos que se le suman desde su página tienen los precios de su promoción.",
    desde: "02/11/2026 a las 00:00",
    hasta: "04/11/2026 a las 23:59",
  },
  {
    nombre: "Preventa de Redes, Linux y AWS",
    detalle:
      "El curso cuesta $62.900 en lugar de $89.900 (del 02/11/2026 al 04/11/2026, $44.950 por el Cyber SRV). La carpeta llega al instante, las 32 clases se habilitan el 27/01/2027 y los dos simulacros del examen, el 03/02/2027. El examen AWS Certified Cloud Practitioner no está incluido: lo toma y lo cobra AWS. Si en el mismo pago sumás otros cursos desde la página de Redes, Linux y AWS, cada uno cuesta: Curso de Scripting con IA, sin costo extra; Master en Python con IA, Master en JavaScript, Backend Avanzado o Curso Fullstack con C#, $20.000 más; Ruta Backend Completa, $35.000 más; Master en Excel y Sheets con IA, $30.000 más. Esos cursos llegan al instante, salvo las clases del Master en Excel y Sheets con IA, que se habilitan el 05/03/2027.",
    desde: "30/10/2026",
    hasta: "26/01/2027 a las 23:59",
  },
  {
    nombre: "Preventa de Scratch para Chicos",
    detalle: "El curso cuesta $10.000 en lugar de $18.000. La carpeta llega al instante y las clases se habilitan el 18/11/2026.",
    desde: "20/10/2026",
    hasta: "17/11/2026 a las 23:59",
  },
  {
    nombre: "Early bird del Intensivo Full Stack de verano 2027",
    detalle: "El Pack Fullstack cuesta $200.000 en un pago en lugar de $220.000 en 3 cuotas sin interés.",
    desde: "15/10/2026",
    hasta: "20/12/2026 a las 23:59",
  },
];

// Precios especiales sin fecha de fin: no son promociones, son la forma de armar el precio.
export const PRECIOS_ESPECIALES = [
  {
    nombre: "Ruta Backend Completa",
    detalle: "Master en JavaScript y Backend Avanzado juntos por $149.900, en lugar de $184.800 si se compran por separado.",
  },
  {
    nombre: "Combo Excel + Scripting",
    detalle:
      "Master en Excel y Sheets con IA y Curso de Scripting con IA juntos por $99.900, en lugar de $104.900 si se compran por separado (en preventa, $69.900 en lugar de $74.900). Si se compran solo esos dos en un mismo pago, se cobran como este combo.",
  },
  {
    nombre: "Sumá a tu compra",
    detalle:
      "Al comprar dos o más cursos grabados en un mismo pago, se ordenan de mayor a menor precio: el primero va a precio completo, el 2.º cuesta $30.000 menos, el 3.º $50.000 menos, el 4.º $70.000 menos y del 5.º en adelante van de regalo. Si un curso vale menos que su descuento, también va de regalo. Scratch para Chicos solo se combina con el Curso de Scripting con IA y el Master en Python con IA. Mientras dura la preventa de Redes, Linux y AWS, los packs con ese curso tienen los precios de su promoción.",
  },
  {
    nombre: "Código de alumnos",
    detalle: "Los alumnos de SRV tienen un código personal con precio especial en el Curso Fullstack con C# y React.",
  },
];
