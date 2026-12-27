// ==========================================
// CURSOS SUSPENDIDOS: no se muestran ni se venden, pero no se borran.
// ==========================================
// Excel: Marcos lo suspendió el 26/12/2026, por lo menos hasta marzo de 2027 (nadie lo había comprado).
// Lo leen la web (inicio, menú, pie, próximos cursos, 404, packs y rutas) y crear-preferencia, que no crea el pago.
// La página de gracias y el Apps Script quedan como estaban.
//
// Para reactivar un curso: sacarlo de esta lista y además
//  - revisar su fecha y sus precios: cursosGrabados.js, netlify/lib/cursos.js, appscript-cursos.gs y la tarjeta de
//    ProximosCursos (la preventa de Excel terminaba el 1/01/2027);
//  - sacar la redirección de /excel/inscripcion en public/_redirects;
//  - volver a sumarlo en public/sitemap.xml, public/llms.txt, src/data/legal.js, "/proximos-cursos" de
//    src/data/seo.js y badgeCount de src/data/menuData.js (están en el commit que lo suspendió).
export const SUSPENDIDOS = ["excel"];

// Un combo está suspendido si lo está alguno de sus cursos: alcanza con pasar lo que entrega
export const estaSuspendido = (key) => SUSPENDIDOS.includes(key);
