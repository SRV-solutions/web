// Textos de la página de Zenyx. Salen de Desktop/Zenyx/web/WEB.md (3/12/2026) y de la propuesta para inmobiliarias.
// La app está lista (Marcos, 3/12/2026); las primeras inmobiliarias entran como socios fundadores. No mostrar cifras de
// clientes que no existen. App Store y Google Play: solo «próximamente», sin hablar del trámite. Las pantallas son de ejemplo
// y muestran «Arroyo del Monte», una inmobiliaria inventada: nunca una real. Los precios están todos en PRECIOS: un
// cambio de precio se hace solo ahí.
import {
  LuBuilding2,
  LuCalendarCheck,
  LuCloudUpload,
  LuDatabase,
  LuFileLock2,
  LuGauge,
  LuHandshake,
  LuHouse,
  LuKeyRound,
  LuLandmark,
  LuMessagesSquare,
  LuReceiptText,
  LuScale,
  LuSearch,
  LuShieldCheck,
  LuSparkles,
  LuUser,
  LuWallet,
  LuWrench,
} from "react-icons/lu";

export const PRECIOS = {
  porContrato: 2000, // por contrato por mes: se descuenta del alquiler en la liquidación al propietario
  ventasPorSucursal: 25000, // opcional: ventas, portales y sitio web, por sucursal por mes
  planHogar: 4900, // opcional para el inquilino, por mes
  parteInmobiliaria: 0.2, // lo que recibe la inmobiliaria de cada Plan Hogar
  alquilerEjemplo: 748000, // alquiler promedio del ejemplo de liquidación
  comisionEjemplo: 0.05, // comisión de administración del ejemplo (en el mercado va del 4% al 10%)
};

export const pesos = (n) => `$ ${Math.round(n).toLocaleString("es-AR")}`;

// Índice de la página (los chips de arriba)
export const SECCIONES = [
  { id: "funciones", texto: "Funciones" },
  { id: "inquilinos", texto: "Inquilinos" },
  { id: "propietarios", texto: "Propietarios" },
  { id: "precios", texto: "Precios" },
  { id: "seguridad", texto: "Seguridad" },
  { id: "socios", texto: "Socios fundadores" },
  { id: "preguntas", texto: "Preguntas" },
];

export const PROBLEMA = [
  {
    quien: "Inquilinos",
    icono: LuKeyRound,
    datos: [
      { numero: "70%", texto: "de los contratos tiene aumentos cada 3 o 4 meses." },
      { numero: "46%", texto: "de los inquilinos termina pagando reparaciones estructurales." },
    ],
  },
  {
    quien: "Propietarios",
    icono: LuLandmark,
    datos: [
      { numero: "16,6%", texto: "de morosidad en expensas, que después se le reclama al dueño." },
      { numero: "6,2%", texto: "de renta bruta, que se come en mora, arreglos y vacancia." },
    ],
  },
  {
    quien: "Inmobiliaria",
    icono: LuBuilding2,
    texto:
      "Comprobantes por WhatsApp, índices a mano, plomeros por teléfono, peleas al devolver las llaves y propietarios que llaman para preguntar «¿pagó?».",
    datos: [{ numero: "14%", texto: "de las denuncias de alquiler en Defensa del Consumidor de Rosario son por la devolución." }],
  },
];

export const FUENTES_PROBLEMA =
  "Fuentes: Inquilinos Agrupados (marzo de 2026), Encuesta Inquilina 2026, Octavo Piso (mayo de 2026), Reporte Inmobiliario y Zonaprop (junio de 2026) y La Capital (octubre de 2026).";

export const APPS = [
  {
    icono: LuBuilding2,
    titulo: "Inmobiliaria",
    puntos: [
      "Contratos, ajustes, cobranza y liquidaciones.",
      "Reclamos, prestadores y la bandeja de WhatsApp, email y chat.",
      "Reportes por sucursal y un tablero general.",
    ],
  },
  {
    icono: LuKeyRound,
    titulo: "Inquilino",
    puntos: [
      "Cuánto debe y por qué, y pagar en un toque.",
      "Reclamos con fotos y comprobantes subidos desde el celular.",
      "Chat con la inmobiliaria, alertas y Plan Hogar.",
    ],
  },
  {
    icono: LuLandmark,
    titulo: "Propietario",
    puntos: [
      "La cobranza en vivo y la liquidación del mes.",
      "Presupuestos para aprobar desde el celular.",
      "Historial de mantenimiento y rentabilidad de cada propiedad.",
    ],
  },
  {
    icono: LuWrench,
    titulo: "Prestador",
    puntos: [
      "Plomeros, gasistas, electricistas y fumigadores verificados.",
      "Agenda, presupuestos y fotos de antes y después.",
      "Cobro directo de cada trabajo.",
    ],
  },
];

// Funciones de la inmobiliaria, cada una con su pantalla de escritorio (public/zenyx-pantallas)
export const FUNCIONES = [
  {
    id: "ventas",
    pantalla: "d-ventas",
    alt: "Pantalla de ventas de Zenyx: propiedades con su precio, en qué portales están publicadas y cuántos interesados tienen",
    etiqueta: "Ventas, portales y sitio web",
    titulo: "Cada propiedad, publicada una vez. Cada interesado, en un solo lugar.",
    puntos: [
      "Propiedades e interesados de todos los canales: portales, sitio web, WhatsApp y llamados.",
      "Publicación en los portales desde Zenyx y un sitio web con la marca de la inmobiliaria.",
      "Tasador, visitas, reservas y comisiones.",
    ],
    nota: "Integraciones con portales sujetas a las condiciones de cada portal.",
  },
  {
    id: "alquileres",
    pantalla: "d-contrato",
    alt: "Pantalla de un contrato en Zenyx: el ajuste por ICL calculado paso a paso, con el aviso al inquilino",
    etiqueta: "Contratos, ajustes y cobranza",
    titulo: "Cada aumento, calculado y explicado.",
    puntos: [
      "Ajustes por ICL, IPC, UVA, CER, fijos o en dólares, con los índices oficiales del BCRA y del INDEC.",
      "El inquilino y el dueño ven la cuenta: menos discusiones.",
      "El contrato en PDF se carga con IA, sin tipear todo de nuevo.",
      "Comprobantes leídos solos: se confirman con un clic. La mora, con aviso automático por WhatsApp.",
      "Recibos, liquidaciones y acta de entrada y salida con fotos, firmada en la app.",
    ],
  },
  {
    id: "mensajeria",
    pantalla: "d-bandeja",
    alt: "Bandeja de Zenyx: conversaciones de WhatsApp, email y chat de la app, cada una unida a su contrato",
    etiqueta: "Mensajería",
    titulo: "WhatsApp, email y chat en una sola bandeja.",
    puntos: [
      "El WhatsApp del inquilino entra a su contrato, no al celular de alguien del equipo.",
      "Con la API oficial de WhatsApp. Los inquilinos no están obligados a bajar la app.",
      "Notas internas que el cliente no ve y canales del equipo por sucursal o por tema.",
      "Avisos automáticos de vencimientos, recibos y visitas.",
    ],
  },
  {
    id: "reclamos",
    pantalla: "d-reclamos",
    alt: "Tablero de reclamos de Zenyx: cada reclamo con su etapa, su urgencia, el prestador asignado y quién paga",
    etiqueta: "Reclamos y mantenimiento",
    titulo: "Del «se rompió» al «quedó conforme».",
    puntos: [
      "Fotos y video del inquilino, con la urgencia y el rubro.",
      "Quién paga (el dueño, el inquilino o el Plan Hogar) queda registrado: es la prueba al devolver las llaves.",
      "El dueño aprueba el presupuesto desde el celular.",
      "Prestadores con matrícula, agenda y calificación, y mantenimiento preventivo.",
    ],
  },
];

export const INQUILINOS = [
  "Ve cuánto debe y por qué aumentó, con la cuenta del ajuste.",
  "Paga por transferencia, sin costo, o con Mercado Pago, y sube el comprobante desde el celular.",
  "Hace reclamos con fotos y sigue cada paso hasta que queda arreglado.",
  "Chatea con la inmobiliaria y recibe los recibos y las alertas en la app.",
];

export const PROPIETARIOS = [
  "La cobranza en vivo: sabe si pagó sin tener que llamar.",
  "La liquidación del mes, con cada descuento explicado.",
  "Aprueba presupuestos desde el celular, con las fotos del reclamo.",
  "Historial de mantenimiento y rentabilidad neta de cada propiedad.",
];

export const PRESTADORES = [
  "Los trabajos del día, con la dirección y las fotos del reclamo.",
  "Marca «Llegué», sube fotos de antes y después y manda el presupuesto.",
  "Cobra directo en su cuenta de Mercado Pago.",
];

export const PLAN_HOGAR = [
  "Diagnóstico sin cargo.",
  "15% menos en mano de obra.",
  "Urgencias en el día.",
  "Un servicio preventivo al año.",
];

export const SEGURIDAD = [
  {
    icono: LuFileLock2,
    titulo: "Datos protegidos",
    texto: "DNI, CUIT y CBU cifrados. Cada inmobiliaria, separada del resto. Doble factor para el equipo.",
  },
  {
    icono: LuWallet,
    titulo: "La plata no pasa por nosotros",
    texto: "Los pagos van directo a la cuenta de la inmobiliaria, por transferencia o Mercado Pago. Zenyx no guarda datos de tarjetas.",
  },
  {
    icono: LuShieldCheck,
    titulo: "Todo auditado",
    texto: "Cada pago, cambio y aprobación queda registrado con fecha y usuario. Los movimientos de plata no se borran.",
  },
  {
    icono: LuGauge,
    titulo: "Pensada para el celular",
    texto: "Liviana, rápida y preparada para la mala señal: guarda lo último que se vio.",
  },
  {
    icono: LuCloudUpload,
    titulo: "Respaldos diarios",
    texto: "Copias de seguridad cifradas todos los días y archivos guardados en la nube.",
  },
  {
    icono: LuScale,
    titulo: "En regla",
    texto: "Recibos y facturas electrónicas, y cumplimiento de la Ley 25.326 de datos personales.",
  },
];

export const PASOS = [
  {
    icono: LuSearch,
    titulo: "Relevamiento",
    texto: "Una reunión para ver cómo administran hoy, qué los frena y qué datos tienen.",
  },
  {
    icono: LuReceiptText,
    titulo: "Contratos, cobranza y app del inquilino",
    texto: "Arrancamos con una sucursal piloto y migramos sus datos sin cargo.",
  },
  {
    icono: LuMessagesSquare,
    titulo: "Bandeja, reclamos y propietarios",
    texto: "Se suman el WhatsApp, los reclamos, la app del propietario y el resto de las sucursales.",
  },
  {
    icono: LuHandshake,
    titulo: "Red de prestadores y Plan Hogar",
    texto: "Prestadores verificados en sus zonas y el plan para los inquilinos.",
  },
];

export const FUNDADORES = [
  { icono: LuCalendarCheck, texto: "3 meses sin cargo desde que el piloto está en uso." },
  { icono: LuWallet, texto: "Precio congelado por 12 meses." },
  { icono: LuDatabase, texto: "Migración sin cargo desde su sistema o sus planillas." },
  { icono: LuHouse, texto: "La app y el sitio web con su marca: logo y colores de la inmobiliaria." },
  { icono: LuUser, texto: "El 20% de cada Plan Hogar que contraten sus inquilinos." },
  { icono: LuSparkles, texto: "Las funciones que pidan, primero en la fila." },
];

export const FAQ = [
  {
    q: "¿Cuánto cuesta?",
    a: `${pesos(PRECIOS.porContrato)} por contrato por mes, que se descuentan del alquiler en la liquidación al propietario. A la inmobiliaria no le cuesta nada. Ventas, portales y sitio web son opcionales: ${pesos(PRECIOS.ventasPorSucursal)} por sucursal por mes.`,
  },
  {
    q: "¿El inquilino paga algo?",
    a: `En los alquileres de vivienda, no. El Plan Hogar es opcional: ${pesos(PRECIOS.planHogar)} por mes, para el que lo quiera.`,
  },
  {
    q: "¿Tengo que dejar mi sistema actual?",
    a: "No. Podés empezar con una sucursal y migramos tus datos sin cargo. Zenyx puede convivir con el sistema que ya usás para ventas.",
  },
  {
    q: "¿Publica en los portales?",
    a: "Sí, con las integraciones de cada portal. Algunas dependen de que el portal habilite el acceso.",
  },
  {
    q: "¿Funciona por WhatsApp?",
    a: "Sí, con la API oficial de WhatsApp. Los inquilinos no están obligados a bajar la app.",
  },
  {
    q: "¿Mis datos son míos?",
    a: "Sí, y los podés exportar cuando quieras.",
  },
  {
    q: "¿Ya está funcionando?",
    a: "Sí, Zenyx ya está lista para usar. Las primeras inmobiliarias entran como socios fundadores: 3 meses sin cargo, precio congelado por 12 meses y la migración de sus datos sin cargo. Pedí una demo y te la mostramos funcionando.",
  },
  {
    q: "¿Quién está detrás?",
    a: "SRV, el equipo que hace Sentryx para colegios y Event Box para empresas de eventos.",
  },
];
