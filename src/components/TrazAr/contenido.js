import {
  LuBoxes,
  LuBuilding2,
  LuCalculator,
  LuClipboardList,
  LuFileLock2,
  LuGlobe,
  LuHammer,
  LuHistory,
  LuKeyRound,
  LuMessagesSquare,
  LuNotebookTabs,
  LuPackageCheck,
  LuPrinter,
  LuReceiptText,
  LuSearch,
  LuStore,
  LuTags,
  LuTruck,
  LuWallet,
} from "react-icons/lu";

// Textos de la página de TrazAr. Salen de lo que la app ya hace (README y docs/DECISIONES.md de Desktop/TrazAR).
// No hay precio definido ni clientes para mostrar: no inventar ninguno de los dos.

export const SECCIONES = [
  { id: "recorrido", texto: "Cómo funciona" },
  { id: "retiros", texto: "Retiros" },
  { id: "precios", texto: "Cotizador" },
  { id: "mensajes", texto: "Mensajes" },
  { id: "taller", texto: "Taller" },
  { id: "plata", texto: "Caja y cuentas" },
  { id: "web", texto: "Tu web" },
  { id: "preguntas", texto: "Preguntas" },
];

export const PROBLEMA = [
  {
    icono: LuSearch,
    antes: "Buscar a ojo en la estantería",
    ahora: "Escribís los últimos números del teléfono y aparece el trabajo, con su estado y lo que falta pagar.",
  },
  {
    icono: LuClipboardList,
    antes: "Anotar lo mismo en la app y en el papelito",
    ahora: "Se carga una vez y la etiqueta sale impresa, con su código y su QR.",
  },
  {
    icono: LuMessagesSquare,
    antes: "WhatsApp a medio responder",
    ahora: "Una lista de pendientes, con cuánto hace que espera cada cliente y quién le responde.",
  },
  {
    icono: LuTags,
    antes: "Cada uno cotiza distinto",
    ahora: "Una sola lista de precios. Da lo mismo quién atienda.",
  },
];

export const RECORRIDO = [
  { titulo: "Entra", texto: "Por mostrador, WhatsApp, mail o tu web. Con el archivo, las medidas y la seña." },
  { titulo: "Se etiqueta", texto: "TrazAr le da un código corto y un QR. La etiqueta va pegada al trabajo." },
  { titulo: "Avanza", texto: "Quien termina su parte escanea y toca OK. Queda quién lo hizo y cuándo." },
  { titulo: "Se controla", texto: "Cantidad, medida y terminación, con una lista para cada producto." },
  { titulo: "Se retira", texto: "Se avisa al cliente, se cobra lo que falta y queda anotado quién lo llevó." },
];

// Bloques con pantalla de escritorio (public/trazar-pantallas)
export const FUNCIONES = {
  retiros: {
    pantalla: "d-retiros",
    alt: "Pantalla de retiros de TrazAr: al buscar 4821 aparecen los tres trabajos de Ana, con su estado y lo que debe",
    etiqueta: "Retiros",
    titulo: "«Termina en 4821.» Y ya sabés qué entregar.",
    puntos: [
      "Buscás por nombre, últimos números del teléfono, mail, código o QR.",
      "Ves en qué local está y cuánto falta pagar.",
      "Con saldo pendiente no se entrega, salvo cuenta corriente o autorización del titular.",
      "Los trabajos listos que nadie retira quedan a la vista, por antigüedad.",
    ],
  },
  precios: {
    pantalla: "d-cotizar",
    alt: "Cotizador de TrazAr: 100 stickers redondos de 5 cm, con el dibujo de la plancha, 35 por hoja y 3 hojas",
    etiqueta: "Cotizador",
    titulo: "El mismo precio, lo cotice quien lo cotice.",
    puntos: [
      "Precios por cantidad, por hoja, por pack o por metro cuadrado, con doble faz y terminaciones.",
      "Listas para público, clientes frecuentes y gremio, según la ficha del cliente.",
      "Preguntas guiadas para que nadie se olvide de pedir una medida.",
      "Aumentos por porcentaje con vista previa. Los presupuestos ya dados conservan su precio.",
    ],
  },
  mensajes: {
    pantalla: "d-mensajes",
    alt: "Bandeja de mensajes de TrazAr: dos clientes esperando respuesta, con el tiempo de espera, y la conversación con Ana",
    etiqueta: "WhatsApp, mail y llamadas",
    titulo: "Ningún cliente queda sin respuesta.",
    puntos: [
      "Los que más esperan van primero, y se marca lo que quedó a medio responder.",
      "De la conversación al encargo, con los archivos que mandó el cliente.",
      "Las llamadas también se anotan: quién llamó y qué hay que revisar.",
      "Cada local con su número y su mail. El titular ve todo.",
    ],
  },
  taller: {
    pantalla: "d-carga",
    alt: "Carga del taller en TrazAr: horas ocupadas por día para anillado, corte, impresión y laminado, y los trabajos que no llegan a su fecha",
    etiqueta: "Taller",
    titulo: "Antes de prometer una fecha, sabés si entra.",
    puntos: [
      "La carga de cada día por tarea, según los horarios de tu equipo.",
      "TrazAr sugiere la primera fecha posible y avisa qué se atrasa si prometés antes.",
      "Cada persona ve su cola y toca OK al terminar, desde la compu, la tablet o el celular.",
      "También sigue lo que mandás a hacer afuera, con proveedor y demora.",
    ],
  },
  plata: {
    pantalla: "d-inicio",
    alt: "Inicio de TrazAr para el titular: trabajos atrasados, mensajes sin responder, ventas del día, deudas y faltantes de stock",
    etiqueta: "Caja, cuentas y facturación",
    titulo: "Cuánto entró, quién debe y qué falta facturar.",
    puntos: [
      "Señas, pagos parciales y cobro rápido para lo que se imprime y se lleva.",
      "Una caja por local, con su cierre. Los movimientos no se editan ni se borran.",
      "Cuentas corrientes que se arman solas con cada trabajo y cada pago.",
      "La factura sale preparada desde el trabajo: la revisás y la emitís.",
    ],
  },
};

export const WEB = [
  "Tu cliente elige qué quiere, pone las medidas y ve el precio al instante.",
  "Sube su imagen o PDF, y el pedido entra a TrazAr para que lo confirmes.",
  "Sigue su pedido desde un enlace privado, sin llamar para preguntar.",
  "Vos elegís los colores, los productos y qué precios se muestran.",
];

export const MODULOS = [
  { icono: LuClipboardList, nombre: "Tablero de trabajos" },
  { icono: LuPackageCheck, nombre: "Retiros con código y QR" },
  { icono: LuCalculator, nombre: "Cotizador y listas de precios" },
  { icono: LuMessagesSquare, nombre: "WhatsApp, mail y llamadas" },
  { icono: LuHammer, nombre: "Taller y pase de turno" },
  { icono: LuTruck, nombre: "Envíos entre locales" },
  { icono: LuWallet, nombre: "Caja y cuentas corrientes" },
  { icono: LuReceiptText, nombre: "Facturación" },
  { icono: LuNotebookTabs, nombre: "Talonarios con CAI" },
  { icono: LuBoxes, nombre: "Stock y reposición" },
  { icono: LuPrinter, nombre: "Máquinas y mantenimiento" },
  { icono: LuGlobe, nombre: "Web con cotizador" },
];

export const CUIDADOS = [
  {
    icono: LuKeyRound,
    titulo: "Cada uno ve lo suyo",
    texto: "El taller no ve precios ni saldos. Vos decidís qué puede hacer cada rol.",
  },
  {
    icono: LuHistory,
    titulo: "Todo queda registrado",
    texto: "Quién tomó el trabajo, quién lo cortó, quién cobró y quién autorizó. Lo que se anula no se borra.",
  },
  {
    icono: LuBuilding2,
    titulo: "Uno o varios locales",
    texto: "Cada local con su caja, su equipo y sus mensajes. Lo que se manda de uno a otro lo confirma quien recibe.",
  },
  {
    icono: LuFileLock2,
    titulo: "Archivos privados",
    texto: "Los diseños de tus clientes no son públicos, y los datos de tu gráfica no los ve ninguna otra.",
  },
];

export const PASOS = [
  { icono: LuStore, titulo: "Vemos cómo trabajan", texto: "Qué productos hacen, cómo cobran, quién hace cada cosa y qué los frena." },
  { icono: LuTags, titulo: "Cargamos tu gráfica", texto: "Precios desde tu planilla, clientes con cuenta, horarios, máquinas e insumos." },
  { icono: LuPackageCheck, titulo: "Tomás el primer encargo", texto: "Tu equipo aprende con tutoriales dentro de la app, pantalla por pantalla." },
];

export const FAQ = [
  {
    q: "¿Para qué gráficas sirve?",
    a: "Para imprentas, gráficas rápidas, casas de fotocopias y talleres de stickers, cartelería o encuadernación, con uno o varios locales. Los productos, las etapas, los precios y las máquinas se configuran para cada una.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "Lo cotizamos según tu gráfica. Pedí una demo y te pasamos el valor, sin compromiso.",
  },
  {
    q: "¿Ya está funcionando?",
    a: "Sí, en la demo te mostramos el sistema andando. Estamos sumando las primeras gráficas, y la puesta en marcha la hacemos con vos.",
  },
  {
    q: "¿Emite factura electrónica?",
    a: "TrazAr prepara la factura con los datos del trabajo y del cliente, y una persona la revisa antes de emitirla. La conexión con ARCA se activa en la puesta en marcha, con el certificado de tu gráfica.",
  },
  {
    q: "¿Tengo que cambiar mi número de WhatsApp?",
    a: "Lo vemos con vos en la puesta en marcha, según cómo lo usen hoy. Cada local puede tener su número. Los costos de mensajes de WhatsApp, si los hay, los cobra Meta.",
  },
  {
    q: "¿Tengo que cargar todos los precios a mano?",
    a: "No. Se importan desde una planilla, y TrazAr te avisa qué filas conviene revisar. Lo que todavía no tiene precio queda «a cotizar».",
  },
  {
    q: "¿Hay que instalar algo?",
    a: "No. Se usa desde el navegador, en la compu, la tablet o el celular. Las etiquetas salen en una impresora común.",
  },
  {
    q: "¿Quién está detrás?",
    a: "SRV, el equipo que hace Sentryx para colegios, Event Box para empresas de eventos, GestiónCoop para cooperativas y Zenyx para inmobiliarias.",
  },
];
