/**
 * ============================================================
 *  AMIGO INVISIBLE SRV (wearesrv.com/amigo-invisible)
 * ============================================================
 *
 *  El juego entero vive acá. La página le habla a la Netlify Function amigo-invisible, que valida los
 *  datos y llama a este script con la clave secreta: nadie puede llamarlo directo para mandar mails.
 *
 *  CÓMO SE JUEGA
 *    1. El organizador arma el grupo en la página: nombre, fecha del intercambio y presupuesto. La
 *       página le muestra el LINK DE INVITACIÓN (#g=...) para pasarlo por WhatsApp, y le llega un mail
 *       con ese link y con el acceso a su panel (#admin=...). El panel llega solo por mail: así nadie
 *       sortea ni manda mails con el mail de otro.
 *    2. Cada uno entra al link de invitación y se anota solo: nombre, mail y su perfil (hasta
 *       CONFIG.GUSTOS_MAX cosas que le gustan y otras tantas que no). Al anotarse no se le manda ningún
 *       mail: su página queda guardada en ese navegador. Desde el panel, el organizador puede sumar a
 *       alguien a mano (a ese sí le llega un mail, con el link a su página para completar su perfil) y
 *       sacar a quien no corresponda (la fila queda, con fecha de baja).
 *    3. Cuando están todos, el organizador hace el sorteo desde su panel. A cada participante le llega a
 *       quién le regala, con lo que le gusta y lo que no, y el link a su página. No hay usuario ni
 *       contraseña: el link lleva un código que es solo suyo.
 *    4. En su página, cada uno le puede mandar a quien le regala hasta CONFIG.PISTAS_MAX pistas anónimas
 *       en TODO el juego. Quien recibe una pista la puede contestar una vez, y tiene CONFIG.INTENTOS_MAX
 *       intentos para adivinar quién es su amigo invisible. El perfil se puede cambiar hasta el final.
 *       Las pistas y las respuestas son OPCIONALES: el organizador las activa o desactiva al armar el
 *       grupo o desde su panel, hasta que termina el juego (columnas "Pistas" y "Respuestas" de Grupos).
 *       Sin pistas tampoco se adivina: queda el amigo invisible de siempre, con el sorteo y los perfiles.
 *    5. El día después del intercambio se cierra el juego y a todos les llega cómo quedó el sorteo.
 *    6. NO SE BORRA NADA: los grupos, los mails de todos los participantes y los mensajes quedan en la
 *       planilla como registro de quienes usaron el juego. Promociones, solo a los de la pestaña
 *       Novedades sin fecha de baja (los que tildaron "Quiero recibir novedades").
 *
 *  LINKS DE LOS MAILS: apuntan al sitio desde donde se armó el grupo (columna "Sitio" de Grupos), que
 *  manda la Netlify Function: wearesrv.com, un deploy preview de Netlify o localhost con npm run dev.
 *  Así se puede probar el juego entero antes de publicarlo.
 *
 *  PESTAÑAS: Grupos, Participantes, Mensajes (pistas, respuestas e intentos) y Novedades. Ni el
 *  organizador sabe quién le regala a quién: eso está solo en la columna "Le regala a" de Participantes.
 *  Una columna nueva va siempre AL FINAL de su tabla (TABLAS): así el script la agrega sola a la
 *  planilla que ya existe, sin correr lo que ya está cargado.
 *
 *  DE DÓNDE SALEN LOS MAILS: de info@wearesrv.com (la casilla de Hostinger). El script le pasa cada mail
 *  a la Netlify Function amigo-mail (CONFIG.MAIL_URL), con la misma clave secreta, y ella lo manda por el
 *  SMTP de Hostinger con la contraseña de la casilla (variable SMTP_CLAVE de Netlify). El límite es el de
 *  la casilla en Hostinger (según el plan). Lo que no sale porque Hostinger está en su límite o no
 *  responde sale solo en la próxima hora.
 *  Si esa función no está o no tiene SMTP_CLAVE, los mails salen por Gmail desde la cuenta de SRV, como
 *  antes: unos 100 por día para toda la CUENTA, compartidos con los mails de las compras (por eso deja
 *  libres CONFIG.RESERVA_MAILS). Para volver a Gmail alcanza con borrar SMTP_CLAVE en Netlify.
 *  Para probar con un deploy preview: propiedad del script MAIL_URL = https://<preview>.netlify.app/.netlify/functions/amigo-mail
 *  (y borrarla después).
 *
 *  CONFIGURACIÓN (una sola vez; es un proyecto SEPARADO de los de cursos):
 *  1. En la cuenta de SRV, crear una Google Sheet nueva ("Amigo Invisible SRV") -> Extensiones ->
 *     Apps Script -> pegar este archivo -> Guardar.
 *  2. Ejecutar probarConfiguracion() y aceptar los permisos. Crea las pestañas, la clave y el activador.
 *  3. Implementar -> Nueva implementación -> Aplicación web
 *       Ejecutar como: Yo   |   Quién tiene acceso: Cualquier usuario
 *     Al terminar muestra la "URL de la aplicación web" (termina en /exec). Después se ve en
 *     Implementar -> Gestionar implementaciones.
 *  4. En Netlify -> Project configuration -> Environment variables, agregar:
 *       AMIGO_WEBHOOK_URL    = la URL /exec de la implementación
 *       AMIGO_WEBHOOK_SECRET = la clave del mail de probarConfiguracion() (también está en Configuración
 *                              del proyecto -> Propiedades de la secuencia de comandos -> WEBHOOK_SECRET)
 *       SMTP_CLAVE           = la contraseña de info@wearesrv.com (hPanel de Hostinger -> Emails)
 *     y después Deploys -> Trigger deploy -> Deploy project (las variables toman efecto ahí).
 *  5. Para probar en la PC con npm run dev: AMIGO_WEBHOOK_URL y AMIGO_WEBHOOK_SECRET en el archivo .env del
 *     proyecto. Los mails los manda igual la función publicada en wearesrv.com (CONFIG.MAIL_URL).
 *
 *  Después de pegar una versión nueva: Implementar -> Gestionar implementaciones -> editar (lápiz) ->
 *  Versión: "Nueva versión" -> Implementar. Así la URL /exec no cambia. Si la versión nueva usa un servicio
 *  de Google que la anterior no usaba (UrlFetchApp, por ejemplo), antes ejecutar probarConfiguracion() y
 *  aceptar los permisos: si no, la app web y el activador fallan.
 *  Si cambiás PISTAS_MAX, INTENTOS_MAX, GUSTOS_MAX o los mínimos y máximos, cambialos también en
 *  src/components/AmigoInvisible/reglas.js (los textos de la página) y en la Netlify Function.
 * ============================================================
 */

const CONFIG = {
  EMAIL_ADMIN: "marcos.schmite@gmail.com",   // recibe el mail de probarConfiguracion()
  NOMBRE_REMITENTE: "Amigo Invisible SRV",
  LOGO_URL: "https://wearesrv.com/SRV-LOGO.png",
  URL_SITIO: "https://wearesrv.com",          // si el grupo no trae sitio
  RUTA: "/amigo-invisible",
  ZONA: "America/Argentina/Buenos_Aires",
  PISTAS_MAX: 5,             // pistas que cada uno le puede mandar a quien le regala, en todo el juego
  INTENTOS_MAX: 3,           // veces que cada uno puede arriesgar quién es su amigo invisible
  MIN_PARTICIPANTES: 3,
  MAX_PARTICIPANTES: 30,
  MAX_DIAS_HASTA_INTERCAMBIO: 120,
  LARGO_MENSAJE: 400,        // caracteres de una pista o una respuesta
  GUSTOS_MAX: 3,             // cosas que le gustan (y otras tantas que no) en el perfil de cada uno
  LARGO_GUSTO: 60,           // caracteres de cada una
  MAIL_URL: "https://wearesrv.com/.netlify/functions/amigo-mail",  // manda los mails desde info@wearesrv.com
  RESERVA_MAILS: 0,          // si sale por Gmail: mails por día que este script deja libres para las compras
  HORA_FINAL: 10,            // hora del día después del intercambio en que sale el mail con el sorteo
  GRUPOS_CADA_6_HORAS: 3     // grupos que puede armar un mismo mail cada 6 horas
};

const ESTADO_PENDIENTE = "PENDIENTE";  // armado: se pueden anotar; falta que el organizador sortee
const ESTADO_ACTIVO = "ACTIVO";        // sorteado: se juega hasta el día del intercambio
const ESTADO_TERMINADO = "TERMINADO";  // pasó el intercambio: salió (o está saliendo) el mail final

const TIPO_PISTA = "PISTA";
const TIPO_RESPUESTA = "RESPUESTA";
const TIPO_INTENTO = "INTENTO";

const ORIGEN_LINK = "LINK";                // se anotó solo, con el link de invitación
const ORIGEN_ORGANIZADOR = "ORGANIZADOR";  // lo sumó el organizador (las filas viejas, sin origen, también)

// Columna "Mail de alta": la fecha en que salió el aviso a quien el organizador sumó a mano, o uno de estos
const AVISO_PENDIENTE = "PENDIENTE";  // no había cuota: sale en la próxima hora
const AVISO_ERROR = "ERROR";          // la dirección no lo aceptó
const AVISO_NO = "NO";                // se sorteó antes de que saliera: ya le llega el mail del sorteo

// Por dónde salen los mails (ver "DE DÓNDE SALEN LOS MAILS")
const SIN_CONFIGURAR = "sin_configurar";  // la función de mails de Netlify no está lista: sale por Gmail
const CACHE_VIA_MAIL = "via_mail";        // en la caché del script: VIA_HOSTINGER si salieron por ahí hace poco
const VIA_HOSTINGER = "hostinger";

// Columnas "Pistas" y "Respuestas" de Grupos. Vacío (los grupos armados antes de que existieran) es activado.
const OPCION_SI = "SI";
const OPCION_NO = "NO";

// Columnas de cada pestaña: [clave en el código, encabezado en la hoja]. "texto" son las columnas con
// formato de texto plano, para que la planilla no convierta fechas, montos o códigos.
const TABLAS = {
  grupos: {
    hoja: "Grupos",
    columnas: [
      ["creado", "Creado"],
      ["id", "Grupo"],
      ["nombre", "Nombre"],
      ["organizador", "Organizador"],
      ["mailOrganizador", "Mail del organizador"],
      ["fecha", "Intercambio"],
      ["presupuesto", "Presupuesto"],
      ["estado", "Estado"],
      ["codigo", "Código del organizador"],
      ["sorteado", "Sorteado"],
      ["pedido", "Pedido"],
      ["sitio", "Sitio"],
      ["invitacion", "Invitación"],  // código del link para anotarse (#g=...)
      ["pistas", "Pistas"],          // SI | NO: si se pueden mandar pistas anónimas (y adivinar)
      ["respuestas", "Respuestas"]   // SI | NO: si las pistas se pueden contestar
    ],
    texto: ["id", "nombre", "organizador", "mailOrganizador", "fecha", "presupuesto", "codigo", "pedido", "sitio",
      "invitacion", "pistas", "respuestas"]
  },
  participantes: {
    hoja: "Participantes",
    columnas: [
      ["grupo", "Grupo"],
      ["id", "Participante"],
      ["nombre", "Nombre"],
      ["mail", "Mail"],
      ["codigo", "Código"],
      ["regalaA", "Le regala a"],
      ["mailSorteo", "Mail del sorteo"],
      ["mailFinal", "Mail final"],
      ["visita", "Última visita"],
      ["gustos", "Le gusta"],          // una cosa por renglón
      ["noGustos", "No le gusta"],
      ["anotado", "Anotado"],
      ["origen", "Origen"],
      ["baja", "Baja"],                // fecha en que el organizador lo sacó: la fila queda como registro
      ["mailAlta", "Mail de alta"]     // el aviso a quien el organizador sumó a mano (ver AVISO_...)
    ],
    texto: ["grupo", "id", "nombre", "mail", "codigo", "regalaA", "gustos", "noGustos", "origen"]
  },
  mensajes: {
    hoja: "Mensajes",
    columnas: [
      ["fecha", "Fecha"],
      ["grupo", "Grupo"],
      ["id", "Mensaje"],
      ["tipo", "Tipo"],
      ["de", "De"],
      ["para", "Para"],
      ["texto", "Texto"],
      ["respondeA", "Responde a"],
      ["acierto", "Acierto"],
      ["avisado", "Avisado"],
      ["pedido", "Pedido"]
    ],
    texto: ["grupo", "id", "de", "para", "texto", "respondeA", "pedido"]
  },
  novedades: {
    hoja: "Novedades",
    columnas: [
      ["fecha", "Fecha"],
      ["nombre", "Nombre"],
      ["mail", "Mail"],
      ["origen", "Origen"],
      ["baja", "Baja"]           // fecha en que destildó la casilla: la fila queda como registro
    ],
    texto: ["nombre", "mail"]
  }
};

// Lo que puede pedir la Netlify Function
const ACCIONES = {
  crear: crearGrupo_,
  organizador: verOrganizador_,
  agregar: agregarParticipante_,
  sacar: sacarParticipante_,
  opciones: cambiarOpciones_,
  sortear: sortear_,
  reenviarParticipante: reenviarParticipante_,
  invitacion: verInvitacion_,
  sumarse: sumarse_,
  estado: verEstado_,
  perfil: guardarPerfil_,
  pista: mandarPista_,
  responder: contestarPista_,
  adivinar: adivinar_,
  novedades: cambiarNovedades_,
  reenviar: reenviarLinks_
};

// ============================================================
//  ENTRADA (Netlify Function -> acá)
// ============================================================
function doPost(e) {
  try {
    const secret = PropertiesService.getScriptProperties().getProperty("WEBHOOK_SECRET");
    if (!secret) return salida_({ status: "config_error" });

    const params = (e && e.parameter) || {};
    if (!compararSeguro_(String(params.key || ""), secret)) return salida_({ status: "unauthorized" });

    let body = {};
    try {
      body = JSON.parse((e.postData && e.postData.contents) || "{}");
    } catch (parseErr) {
      body = {};
    }

    const accion = Object.prototype.hasOwnProperty.call(ACCIONES, body.accion) ? ACCIONES[body.accion] : null;
    if (!accion) return salida_({ status: "accion_invalida" });

    // Todo pasa con el lock: dos pistas juntas no pueden pasarse del límite ni pisarse en la planilla.
    // La espera es corta porque la Netlify Function corta a los 9 segundos.
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(6000)) return salida_({ status: "ocupado" });
    try {
      return salida_(accion(body));
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    console.error(error && error.stack ? error.stack : error);
    return salida_({ status: "error" });
  }
}

function doGet() {
  return salida_({ status: "ok" });
}

// ============================================================
//  ORGANIZADOR
// ============================================================

// Arma el grupo sin sortear y le manda al organizador el mail con su panel. Devuelve el código del link
// de invitación para que la página lo muestre ahí mismo. La lista de participantes es opcional: lo normal
// es que cada uno se anote solo con ese link.
function crearGrupo_(b) {
  const pedido = texto_(b.pedido, 40);
  const previo = pedido ? leer_("grupos").find((g) => g.pedido === pedido) : null;
  if (previo) return { status: "ok", invitacion: previo.invitacion }; // reintento

  const grupoIn = b.grupo || {};
  const orgIn = b.organizador || {};
  const nombreGrupo = texto_(grupoIn.nombre, 60);
  const fecha = String(grupoIn.fecha || "");
  const presupuesto = texto_(grupoIn.presupuesto, 40);
  const org = { nombre: texto_(orgIn.nombre, 60), mail: mail_(orgIn.mail) };
  const hoy = hoy_();

  if (!nombreGrupo) return invalido_("grupo");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < hoy || fecha > sumarDias_(hoy, CONFIG.MAX_DIAS_HASTA_INTERCAMBIO)) {
    return invalido_("fecha");
  }
  if (!org.nombre) return invalido_("organizador");
  if (!mailValido_(org.mail)) return invalido_("mailOrganizador");

  const lista = (Array.isArray(b.participantes) ? b.participantes : [])
    .slice(0, CONFIG.MAX_PARTICIPANTES + 1)
    .map((p) => ({ nombre: texto_(p && p.nombre, 60), mail: mail_(p && p.mail) }));
  if (b.participa === true) lista.unshift({ nombre: org.nombre, mail: org.mail });
  if (lista.length > CONFIG.MAX_PARTICIPANTES) return invalido_("cantidad"); // el mínimo se pide al sortear

  const mails = {};
  const nombres = {};
  for (const p of lista) {
    if (!p.nombre) return invalido_("participante");
    if (!mailValido_(p.mail)) return invalido_("mailParticipante", p.nombre);
    if (mails[p.mail]) return invalido_("mailRepetido", p.mail);
    const clave = normalizar_(p.nombre);
    if (nombres[clave]) return invalido_("nombreRepetido", p.nombre);
    mails[p.mail] = true;
    nombres[clave] = true;
  }
  // Los nombres llegan en los mails a otra gente: sin links, para que nadie use el juego para mandar spam
  if ([nombreGrupo, org.nombre, presupuesto].concat(lista.map((p) => p.nombre)).some(tieneEnlace_)) {
    return invalido_("enlace");
  }

  const cache = CacheService.getScriptCache();
  const claveLimite = "crear:" + org.mail;
  const armados = Number(cache.get(claveLimite) || 0);
  if (armados >= CONFIG.GRUPOS_CADA_6_HORAS) return { status: "limite" };
  if (!hayCuota_(1)) return { status: "sin_cuota" };

  const grupo = {
    creado: new Date(),
    id: nuevoId_("G"),
    nombre: nombreGrupo,
    organizador: org.nombre,
    mailOrganizador: org.mail,
    fecha: fecha,
    presupuesto: presupuesto,
    estado: ESTADO_PENDIENTE,
    codigo: nuevoCodigo_(),
    sorteado: "",
    pedido: pedido,
    sitio: sitioValido_(b.sitio),
    invitacion: nuevoCodigo_(),
    pistas: grupoIn.pistas === false ? OPCION_NO : OPCION_SI,
    respuestas: grupoIn.respuestas === false ? OPCION_NO : OPCION_SI
  };
  agregar_("grupos", grupo);
  agregar_("participantes", lista.map((p, i) => ({
    grupo: grupo.id,
    id: grupo.id + "-" + (i + 1),
    nombre: p.nombre,
    mail: p.mail,
    codigo: nuevoCodigo_(),
    regalaA: "",
    mailSorteo: "",
    mailFinal: "",
    visita: "",
    gustos: "",
    noGustos: "",
    anotado: new Date(),
    origen: ORIGEN_ORGANIZADOR,
    baja: "",
    mailAlta: ""
  })));
  if (b.novedades === true) agregarNovedad_(org.nombre, org.mail, "Organizó un amigo invisible");
  cache.put(claveLimite, String(armados + 1), 21600);

  const r = enviar_(org.mail, "Tu amigo invisible «" + grupo.nombre + "»: el link para invitar y tu panel", mailConfirmacion_(grupo));
  if (r !== "ok") return { status: r === "sin_cuota" ? "sin_cuota" : "error_mail" };
  return { status: "ok", invitacion: grupo.invitacion };
}

function verOrganizador_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  return Object.assign({ status: "ok" }, vistaOrganizador_(g));
}

// El organizador suma a alguien a mano (el que no tiene WhatsApp, por ejemplo) antes del sorteo. Como esa
// persona no pasó por la página, se le avisa por mail, con el link a su página para completar su perfil.
// "aviso" le dice al panel qué pasó con ese mail: enviado | pendiente (sin cuota, sale en la próxima hora) | error
function agregarParticipante_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (!inscripcionAbierta_(g)) return { status: "cerrado" };
  const p = anotar_(g, { nombre: b.nombre, mail: b.mail }, ORIGEN_ORGANIZADOR, b.pedido);
  if (p.status) return p;
  if (p.mailAlta === "") enviarMailAlta_(g, p); // un reintento con el mismo pedido no lo manda dos veces
  const aviso = p.mailAlta instanceof Date ? "enviado" : p.mailAlta === AVISO_PENDIENTE ? "pendiente" : "error";
  return Object.assign({ status: "ok", aviso: aviso }, vistaOrganizador_(g));
}

// Saca a alguien antes del sorteo. La fila no se borra: queda con la fecha de baja, como registro.
function sacarParticipante_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (g.estado !== ESTADO_PENDIENTE) return { status: "cerrado" };
  const p = participantesDe_(g.id).find((x) => x.id === String(b.participante || ""));
  if (p) actualizar_("participantes", p._fila, { baja: new Date() });
  return Object.assign({ status: "ok" }, vistaOrganizador_(g));
}

// Suma a alguien a un grupo que todavía no se sorteó: devuelve su fila, o { status } con el motivo.
// Con el mismo "pedido" (un reintento) devuelve la fila que ya había guardado.
function anotar_(g, datos, origen, pedidoCrudo) {
  const cache = CacheService.getScriptCache();
  const pedido = texto_(pedidoCrudo, 40);
  const codigoPrevio = pedido ? cache.get("anotar:" + pedido) : null;
  const previo = codigoPrevio ? participantePorCodigo_(codigoPrevio) : null;
  if (previo && previo.grupo === g.id) return previo;

  const nombre = texto_(datos.nombre, 60);
  const mail = mail_(datos.mail);
  const gustos = lista_(datos.gustos);
  const noGustos = lista_(datos.noGustos);
  if (!nombre) return invalido_("nombre");
  if (!mailValido_(mail)) return invalido_("mail");
  // El nombre y los gustos llegan en los mails a otra gente: sin links
  if ([nombre].concat(gustos, noGustos).some(tieneEnlace_)) return invalido_("enlace");

  const todos = leer_("participantes").filter((p) => p.grupo === g.id);
  const activos = todos.filter((p) => !p.baja);
  if (activos.some((p) => p.mail === mail)) return { status: "ya_anotado" };
  if (activos.some((p) => normalizar_(p.nombre) === normalizar_(nombre))) return invalido_("nombreRepetido", nombre);
  if (activos.length >= CONFIG.MAX_PARTICIPANTES) return { status: "completo" };

  const campos = {
    nombre: nombre,
    codigo: nuevoCodigo_(),
    gustos: gustos.join("\n"),
    noGustos: noGustos.join("\n"),
    anotado: new Date(),
    origen: origen,
    baja: "",
    mailAlta: ""
  };
  // Si lo habían sacado y se vuelve a anotar, sigue en su misma fila (con un código nuevo)
  let p = todos.find((x) => x.mail === mail);
  if (p) {
    actualizar_("participantes", p._fila, campos);
  } else {
    p = Object.assign({
      grupo: g.id,
      id: g.id + "-" + (todos.length + 1),
      mail: mail,
      regalaA: "",
      mailSorteo: "",
      mailFinal: "",
      visita: ""
    }, campos);
    agregar_("participantes", p);
  }
  if (pedido) cache.put("anotar:" + pedido, p.codigo, 900);
  return p;
}

// Sortea y le manda a cada uno su mail. Si se corta la espera de la Netlify Function, el sorteo ya quedó
// guardado y los mails siguen saliendo; los que no salen por cuota, salen en la próxima hora.
// El organizador activa o desactiva las pistas y las respuestas. Se puede hasta que termina el juego: lo
// que ya se mandó queda a la vista, y cada página muestra cómo se juega en ese momento.
function cambiarOpciones_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (estadoJuego_(g) === "terminado") return { status: "juego_terminado" };
  const cambio = {};
  if (typeof b.pistas === "boolean") cambio.pistas = b.pistas ? OPCION_SI : OPCION_NO;
  if (typeof b.respuestas === "boolean") cambio.respuestas = b.respuestas ? OPCION_SI : OPCION_NO;
  if (Object.keys(cambio).length) actualizar_("grupos", g._fila, cambio);
  return Object.assign({ status: "ok" }, vistaOrganizador_(g));
}

function conPistas_(g) {
  return g.pistas !== OPCION_NO;
}

// Sin pistas no hay nada que contestar
function conRespuestas_(g) {
  return conPistas_(g) && g.respuestas !== OPCION_NO;
}

function sortear_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (g.estado !== ESTADO_PENDIENTE) return Object.assign({ status: "ok" }, vistaOrganizador_(g)); // ya estaba
  if (g.fecha < hoy_()) return { status: "fecha_vencida" };

  const ps = participantesDe_(g.id);
  if (ps.length < CONFIG.MIN_PARTICIPANTES) return { status: "faltan_participantes" };
  const pares = sortearPares_(ps.map((p) => p.id));
  ps.forEach((p) => actualizar_("participantes", p._fila, { regalaA: pares[p.id] }));
  actualizar_("grupos", g._fila, { estado: ESTADO_ACTIVO, sorteado: new Date() });

  const porId = indexar_(ps);
  for (const p of ps) {
    if (enviarMailSorteo_(g, p, porId[p.regalaA]) === "sin_cuota") break;
  }
  return Object.assign({ status: "ok" }, vistaOrganizador_(g));
}

function reenviarParticipante_(b) {
  const g = grupoPorCodigo_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (g.estado === ESTADO_PENDIENTE) return { status: "no_sorteado" };
  const ps = participantesDe_(g.id);
  const p = ps.find((x) => x.id === String(b.participante || ""));
  if (!p) return { status: "no_encontrado" };

  const cache = CacheService.getScriptCache();
  if (cache.get("reenvio:" + p.id)) return { status: "limite" };
  const r = enviarMailSorteo_(g, p, indexar_(ps)[p.regalaA]);
  if (r !== "ok") return { status: r === "sin_cuota" ? "sin_cuota" : "error_mail" };
  cache.put("reenvio:" + p.id, "1", 600);
  return Object.assign({ status: "ok" }, vistaOrganizador_(g));
}

function vistaOrganizador_(g) {
  const abierto = inscripcionAbierta_(g);
  // Los grupos armados antes de que existiera el link de invitación no lo traen: se crea al entrar al panel
  if (abierto && !g.invitacion) actualizar_("grupos", g._fila, { invitacion: nuevoCodigo_() });
  const ps = participantesDe_(g.id);
  const yo = ps.find((p) => p.mail === g.mailOrganizador);
  return {
    grupo: vistaGrupo_(g),
    invitacion: abierto ? g.invitacion : "",
    miCodigo: yo ? yo.codigo : "",   // si el organizador juega: su propia página, para completar su perfil
    limites: { minimo: CONFIG.MIN_PARTICIPANTES, maximo: CONFIG.MAX_PARTICIPANTES },
    participantes: ps.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      mail: p.mail,
      esOrganizador: p.mail === g.mailOrganizador,
      porLink: p.origen === ORIGEN_LINK,
      conPerfil: tienePerfil_(p),
      avisado: p.mailAlta instanceof Date,
      avisoError: p.mailAlta === AVISO_ERROR,
      mailEnviado: p.mailSorteo instanceof Date,
      mailError: typeof p.mailSorteo === "string" && p.mailSorteo !== "",
      entro: p.visita instanceof Date
    }))
  };
}

// ============================================================
//  INVITACIÓN (el link que el organizador pasa por WhatsApp)
// ============================================================
function verInvitacion_(b) {
  const g = grupoPorInvitacion_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  const abierto = inscripcionAbierta_(g);
  const ps = abierto ? participantesDe_(g.id) : [];
  return {
    status: "ok",
    grupo: vistaGrupo_(g),
    abierto: abierto,
    anotados: ps.map((p) => p.nombre),
    lugares: Math.max(CONFIG.MAX_PARTICIPANTES - ps.length, 0),
    limites: { gustos: CONFIG.GUSTOS_MAX, largoGusto: CONFIG.LARGO_GUSTO }
  };
}

// Se anota solo. No se le manda mail (la cuota es para el sorteo): la página guarda su código en ese
// navegador, y si lo pierde lo pide con su mail en "¿Perdiste tu link?".
function sumarse_(b) {
  const g = grupoPorInvitacion_(b.codigo);
  if (!g) return { status: "no_encontrado" };
  if (!inscripcionAbierta_(g)) return { status: "cerrado" };
  const p = anotar_(g, b, ORIGEN_LINK, b.pedido);
  if (p.status) return p;
  if (b.novedades === true) agregarNovedad_(p.nombre, p.mail, "Se anotó en un amigo invisible");
  return { status: "ok", codigo: p.codigo };
}

function inscripcionAbierta_(g) {
  return g.estado === ESTADO_PENDIENTE && g.fecha >= hoy_();
}

// ============================================================
//  PARTICIPANTE
// ============================================================
// Antes del sorteo también hay página: ahí espera y completa su perfil
function verEstado_(b) {
  const p = participantePorCodigo_(b.codigo);
  const g = p && grupoPorId_(p.grupo);
  if (!g) return { status: "no_encontrado" };
  actualizar_("participantes", p._fila, { visita: new Date() });
  return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
}

// Lo que le gusta y lo que no. Se puede cambiar hasta que termina el juego: lo ve quien le regala.
function guardarPerfil_(b) {
  const p = participantePorCodigo_(b.codigo);
  const g = p && grupoPorId_(p.grupo);
  if (!g) return { status: "no_encontrado" };
  if (estadoJuego_(g) === "terminado") return { status: "juego_terminado" };
  const gustos = lista_(b.gustos);
  const noGustos = lista_(b.noGustos);
  if (gustos.concat(noGustos).some(tieneEnlace_)) return invalido_("enlace");
  actualizar_("participantes", p._fila, { gustos: gustos.join("\n"), noGustos: noGustos.join("\n") });
  return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
}

function mandarPista_(b) {
  const ctx = contextoDeJuego_(b.codigo);
  if (ctx.status) return ctx;
  const g = ctx.g;
  const p = ctx.p;
  const texto = mensaje_(b.texto);
  if (!texto) return invalido_("texto");

  const ms = mensajesDe_(g.id);
  if (b.pedido && ms.some((m) => m.pedido === b.pedido)) return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
  if (!conPistas_(g)) return { status: "pistas_desactivadas" };
  const usadas = ms.filter((m) => m.tipo === TIPO_PISTA && m.de === p.id).length;
  if (usadas >= CONFIG.PISTAS_MAX) return { status: "sin_pistas" };

  const m = nuevoMensaje_(g, TIPO_PISTA, p.id, p.regalaA, { texto: texto, pedido: b.pedido });
  agregar_("mensajes", m);
  avisar_(g, m);
  return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
}

function contestarPista_(b) {
  const ctx = contextoDeJuego_(b.codigo);
  if (ctx.status) return ctx;
  const g = ctx.g;
  const p = ctx.p;
  const texto = mensaje_(b.texto);
  if (!texto) return invalido_("texto");

  const ms = mensajesDe_(g.id);
  if (b.pedido && ms.some((m) => m.pedido === b.pedido)) return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
  if (!conRespuestas_(g)) return { status: "respuestas_desactivadas" };
  const pista = ms.find((m) => m.id === String(b.pista || "") && m.tipo === TIPO_PISTA && m.para === p.id);
  if (!pista) return { status: "no_encontrado" };
  if (ms.some((m) => m.tipo === TIPO_RESPUESTA && m.respondeA === pista.id)) return { status: "ya_respondida" };

  const m = nuevoMensaje_(g, TIPO_RESPUESTA, p.id, pista.de, { texto: texto, respondeA: pista.id, pedido: b.pedido });
  agregar_("mensajes", m);
  avisar_(g, m);
  return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
}

// Un intento guarda en "Para" a quién se arriesgó. Si acierta, se le avisa a ese (que es quien le regala).
function adivinar_(b) {
  const ctx = contextoDeJuego_(b.codigo);
  if (ctx.status) return ctx;
  const g = ctx.g;
  const p = ctx.p;

  const ms = mensajesDe_(g.id);
  if (b.pedido && ms.some((m) => m.pedido === b.pedido)) return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
  if (!conPistas_(g)) return { status: "pistas_desactivadas" }; // sin pistas tampoco se adivina
  const ps = participantesDe_(g.id);
  const candidato = ps.find((x) => x.id === String(b.participante || ""));
  if (!candidato || candidato.id === p.id) return invalido_("participante");

  const mios = ms.filter((m) => m.tipo === TIPO_INTENTO && m.de === p.id);
  if (mios.some((m) => m.acierto === "SI")) return { status: "ya_adivinaste" };
  if (mios.length >= CONFIG.INTENTOS_MAX) return { status: "sin_intentos" };

  const quienMeRegala = ps.find((x) => x.regalaA === p.id);
  const acierto = !!quienMeRegala && quienMeRegala.id === candidato.id;
  const m = nuevoMensaje_(g, TIPO_INTENTO, p.id, candidato.id, {
    acierto: acierto ? "SI" : "NO",
    avisado: acierto ? "" : "-", // los intentos fallidos no mandan mail: se ven en la página
    pedido: b.pedido
  });
  agregar_("mensajes", m);
  if (acierto) avisar_(g, m);
  return Object.assign({ status: "ok", acierto: acierto }, vistaParticipante_(g, p));
}

function cambiarNovedades_(b) {
  const p = participantePorCodigo_(b.codigo);
  const g = p && grupoPorId_(p.grupo);
  if (!g) return { status: "no_encontrado" };
  if (b.acepta === true) {
    agregarNovedad_(p.nombre, p.mail, "Jugó al amigo invisible");
  } else {
    // La baja no borra la fila: le pone la fecha, y así queda el registro de que la pidió
    leer_("novedades")
      .filter((n) => n.mail === p.mail && !n.baja)
      .forEach((n) => actualizar_("novedades", n._fila, { baja: new Date() }));
  }
  return Object.assign({ status: "ok" }, vistaParticipante_(g, p));
}

// "Perdí el mail": le manda a esa dirección todos sus links. Responde lo mismo esté o no en algún grupo.
function reenviarLinks_(b) {
  const mail = mail_(b.mail);
  if (!mailValido_(mail)) return invalido_("mail");
  const cache = CacheService.getScriptCache();
  if (cache.get("links:" + mail)) return { status: "ok" };

  const grupos = indexar_(leer_("grupos"));
  const comoParticipante = leer_("participantes")
    .filter((p) => p.mail === mail && !p.baja && grupos[p.grupo])
    .map((p) => ({ grupo: grupos[p.grupo], link: linkParticipante_(grupos[p.grupo], p) }));
  const comoOrganizador = leer_("grupos")
    .filter((g) => g.mailOrganizador === mail)
    .map((g) => ({ grupo: g, link: linkOrganizador_(g) }));
  if (!comoParticipante.length && !comoOrganizador.length) return { status: "ok" };

  const r = enviar_(mail, "Tus links del amigo invisible", mailLinks_(comoParticipante, comoOrganizador));
  if (r === "sin_cuota") return { status: "sin_cuota" };
  cache.put("links:" + mail, "1", 900);
  return { status: "ok" };
}

// El participante del código y su grupo, si el juego está abierto. Si no, { status } con el motivo.
function contextoDeJuego_(codigo) {
  const p = participantePorCodigo_(codigo);
  const g = p && grupoPorId_(p.grupo);
  if (!g) return { status: "no_encontrado" };
  if (g.estado === ESTADO_PENDIENTE) return { status: "no_sorteado" };
  if (estadoJuego_(g) !== "activo") return { status: "juego_terminado" };
  return { g: g, p: p };
}

// Lo que ve cada uno en su página. Nunca dice quién mandó las pistas que recibe, salvo cuando terminó.
// Antes del sorteo no hay a quién regalarle ni mensajes: solo el grupo, los anotados y su perfil.
function vistaParticipante_(g, p) {
  const ps = participantesDe_(g.id);
  const porId = indexar_(ps);
  const ms = mensajesDe_(g.id);
  const leRegalo = porId[p.regalaA];
  const quienMeRegala = ps.find((x) => x.regalaA === p.id);

  const respuestaA = (pistaId) => {
    const r = ms.find((m) => m.tipo === TIPO_RESPUESTA && m.respondeA === pistaId);
    return r ? { texto: r.texto, fecha: iso_(r.fecha) } : null;
  };
  const pista = (m) => ({ id: m.id, fecha: iso_(m.fecha), texto: m.texto, respuesta: respuestaA(m.id) });
  const intentosDe = (id) => ms
    .filter((m) => m.tipo === TIPO_INTENTO && m.de === id)
    .map((m) => ({ nombre: porId[m.para] ? porId[m.para].nombre : "", acierto: m.acierto === "SI", fecha: iso_(m.fecha) }));
  const misIntentos = intentosDe(p.id);
  const terminado = estadoJuego_(g) === "terminado";

  return {
    grupo: vistaGrupo_(g),
    yo: {
      nombre: p.nombre,
      organiza: p.mail === g.mailOrganizador,
      novedades: quiereNovedades_(p.mail),
      perfil: perfil_(p)
    },
    leRegalo: leRegalo ? leRegalo.nombre : "",
    perfilDeQuienRegalo: leRegalo ? perfil_(leRegalo) : null,
    participantes: ps.filter((x) => x.id !== p.id).map((x) => ({ id: x.id, nombre: x.nombre })),
    limites: {
      pistas: CONFIG.PISTAS_MAX,
      intentos: CONFIG.INTENTOS_MAX,
      largo: CONFIG.LARGO_MENSAJE,
      gustos: CONFIG.GUSTOS_MAX,
      largoGusto: CONFIG.LARGO_GUSTO
    },
    misPistas: ms.filter((m) => m.tipo === TIPO_PISTA && m.de === p.id).map(pista),
    pistasRecibidas: ms.filter((m) => m.tipo === TIPO_PISTA && m.para === p.id).map(pista),
    misIntentos: misIntentos,
    adivine: misIntentos.some((i) => i.acierto),
    intentosSobreMi: leRegalo ? intentosDe(leRegalo.id) : [],
    final: terminado
      ? {
        miAmigo: quienMeRegala ? quienMeRegala.nombre : "",
        sorteo: ps.map((x) => ({ de: x.nombre, para: porId[x.regalaA] ? porId[x.regalaA].nombre : "" }))
      }
      : null
  };
}

function vistaGrupo_(g) {
  return {
    nombre: g.nombre,
    organizador: g.organizador,
    fecha: g.fecha,
    presupuesto: g.presupuesto,
    estado: estadoJuego_(g),
    pistas: conPistas_(g),
    respuestas: conRespuestas_(g),
    hoy: hoy_()
  };
}

// pendiente | activo | terminado (desde el día después del intercambio, aunque el mail final salga más tarde)
function estadoJuego_(g) {
  if (g.estado === ESTADO_PENDIENTE) return "pendiente";
  if (g.estado === ESTADO_TERMINADO || g.fecha < hoy_()) return "terminado";
  return "activo";
}

// ============================================================
//  CADA HORA (activador)
// ============================================================
// Manda lo que quedó sin salir por cuota y cierra los juegos cuyo intercambio pasó (con el mail de cómo
// quedó el sorteo). No borra nada: todo queda como registro.
function tareasProgramadas() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return;
  try {
    const hoy = hoy_();
    const hora = Number(Utilities.formatDate(new Date(), CONFIG.ZONA, "H"));

    if (hora >= CONFIG.HORA_FINAL) {
      leer_("grupos")
        .filter((g) => g.estado === ESTADO_ACTIVO && g.fecha < hoy)
        .forEach((g) => actualizar_("grupos", g._fila, { estado: ESTADO_TERMINADO }));
    }

    const grupos = indexar_(leer_("grupos"));
    const participantes = leer_("participantes").filter((p) => !p.baja); // a los que se sacó no les llega nada
    const porId = indexar_(participantes);
    let hayCuota = true;

    for (const p of participantes) {
      const g = grupos[p.grupo];
      if (!g || !hayCuota) continue;
      if (g.estado === ESTADO_ACTIVO && p.mailSorteo === "" && g.fecha >= hoy) {
        hayCuota = enviarMailSorteo_(g, p, porId[p.regalaA]) !== "sin_cuota";
      } else if (g.estado === ESTADO_TERMINADO && p.mailFinal === "") {
        hayCuota = enviarMailFinal_(g, p, participantes.filter((x) => x.grupo === g.id)) !== "sin_cuota";
      } else if (p.mailAlta === AVISO_PENDIENTE) {
        // El aviso a quien sumó el organizador, que no salió por cuota. Si ya se sorteó, alcanza con ese mail.
        if (inscripcionAbierta_(g)) hayCuota = enviarMailAlta_(g, p) !== "sin_cuota";
        else actualizar_("participantes", p._fila, { mailAlta: AVISO_NO });
      }
    }

    for (const m of leer_("mensajes")) {
      if (m.avisado !== "" || !hayCuota) continue;
      const g = grupos[m.grupo];
      if (!g || estadoJuego_(g) !== "activo") {
        actualizar_("mensajes", m._fila, { avisado: "-" }); // el juego terminó: ya no tiene sentido avisar
        continue;
      }
      hayCuota = avisar_(g, m) !== "sin_cuota";
    }
  } finally {
    lock.releaseLock();
  }
}

// ============================================================
//  CONFIGURACIÓN Y PRUEBA (ejecutar desde el editor)
// ============================================================
// La primera vez crea la clave secreta, las pestañas y el activador. Las siguientes solo verifica.
// Te manda un mail con el estado y los valores para Netlify.
function probarConfiguracion() {
  // Google deja aceptar algunos permisos y otros no, y no los vuelve a pedir solo: si falta alguno (el de
  // conectarse a un servicio externo, por ejemplo), esto corta acá y muestra otra vez la pantalla de permisos
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);

  const props = PropertiesService.getScriptProperties();
  const mensajes = [];

  let secret = props.getProperty("WEBHOOK_SECRET");
  if (!secret) {
    secret = nuevoCodigo_() + nuevoCodigo_();
    props.setProperty("WEBHOOK_SECRET", secret);
    mensajes.push("Clave secreta creada");
  } else {
    mensajes.push("Clave secreta OK");
  }

  Object.keys(TABLAS).forEach((clave) => {
    const hoja = hoja_(clave);
    mensajes.push("Pestaña \"" + TABLAS[clave].hoja + "\" OK: " + Math.max(hoja.getLastRow() - 1, 0) + " fila(s)");
  });

  const existentes = ScriptApp.getProjectTriggers().map((t) => t.getHandlerFunction());
  if (existentes.indexOf("tareasProgramadas") === -1) {
    ScriptApp.newTrigger("tareasProgramadas").timeBased().everyHours(1).create();
    mensajes.push("Activador creado: tareasProgramadas() cada hora");
  } else {
    mensajes.push("Activador OK: tareasProgramadas() cada hora");
  }

  mensajes.push("Función que manda los mails desde info@wearesrv.com: " + (props.getProperty("MAIL_URL") || CONFIG.MAIL_URL));
  mensajes.push("Si no está lista, salen por Gmail desde " + Session.getEffectiveUser().getEmail() +
    ". Mails de Gmail disponibles hoy en la cuenta: " + MailApp.getRemainingDailyQuota() +
    " (este script deja siempre " + CONFIG.RESERVA_MAILS + " libres)");
  mensajes.push("Hoy, en " + CONFIG.ZONA + ": " + hoy_());

  // Desde el editor, ScriptApp.getService().getUrl() devuelve la URL de prueba (/dev), no la de la
  // implementación: por eso solo se indica dónde está
  mensajes.push("");
  mensajes.push("VALORES PARA NETLIFY (Project configuration -> Environment variables):");
  mensajes.push("AMIGO_WEBHOOK_URL = la URL de la aplicación web (Implementar -> Gestionar implementaciones; termina en /exec)");
  mensajes.push("AMIGO_WEBHOOK_SECRET = " + secret);
  mensajes.push("Después: Deploys -> Trigger deploy -> Deploy project.");

  // Este mismo mail prueba la salida por Hostinger: si llega desde info@wearesrv.com, los del juego salen por ahí
  const asunto = "Configuración del Amigo Invisible SRV";
  const conHostinger = mensajes.concat(["", "MAILS: este mail salió desde info@wearesrv.com (Hostinger), igual que los del juego."]).join("\n");
  const html = '<div style="font-family:Arial,Helvetica,sans-serif; white-space:pre-wrap;">' + esc_(conHostinger) + "</div>";
  const r = enviarPorHostinger_(CONFIG.EMAIL_ADMIN, asunto, html, conHostinger);
  if (r.estado === "ok") {
    CacheService.getScriptCache().put(CACHE_VIA_MAIL, VIA_HOSTINGER, 21600);
    Logger.log(conHostinger);
    return;
  }
  const conGmail = mensajes.concat(["", "MAILS: Hostinger no mandó este mail (" + r.detalle + ")" +
    (r.estado === SIN_CONFIGURAR ? ": los del juego salen por Gmail. " : ". ") +
    (/UrlFetchApp|external_request/.test(r.detalle)
      ? "Falta el permiso para conectarse a un servicio externo: volver a ejecutar probarConfiguracion() y tildarlo."
      : "Revisar SMTP_CLAVE y AMIGO_WEBHOOK_SECRET en Netlify, y Netlify -> Logs -> Functions -> amigo-mail.")]).join("\n");
  Logger.log(conGmail);
  MailApp.sendEmail({ to: CONFIG.EMAIL_ADMIN, subject: asunto, body: conGmail });
}

// ============================================================
//  MAILS DEL JUEGO
// ============================================================
function enviarMailSorteo_(g, p, destinatario) {
  if (!destinatario) return "error";
  const r = enviar_(p.mail, "Amigo invisible «" + g.nombre + "»: ya sabés a quién le regalás", mailSorteo_(g, p, destinatario));
  if (r === "ok") actualizar_("participantes", p._fila, { mailSorteo: new Date() });
  if (r === "error") actualizar_("participantes", p._fila, { mailSorteo: "ERROR" });
  return r;
}

// El aviso a quien el organizador sumó a mano. Deja en "Mail de alta" la fecha o por qué no salió.
function enviarMailAlta_(g, p) {
  const r = enviar_(p.mail, g.organizador + " te sumó al amigo invisible «" + g.nombre + "»", mailAlta_(g, p));
  actualizar_("participantes", p._fila, {
    mailAlta: r === "ok" ? new Date() : r === "sin_cuota" ? AVISO_PENDIENTE : AVISO_ERROR
  });
  return r;
}

function enviarMailFinal_(g, p, ps) {
  const r = enviar_(p.mail, "Amigo invisible «" + g.nombre + "»: así quedó el sorteo", mailFinal_(g, p, ps));
  if (r === "ok") actualizar_("participantes", p._fila, { mailFinal: new Date() });
  if (r === "error") actualizar_("participantes", p._fila, { mailFinal: "ERROR" });
  return r;
}

// El aviso de un mensaje nuevo: la pista a quien la recibe, la respuesta a quien la mandó, el acierto a
// quien fue descubierto. Si no hay cuota, queda sin marcar y sale en la próxima hora.
function avisar_(g, m) {
  const porId = indexar_(participantesDe_(g.id));
  const de = porId[m.de];
  const para = porId[m.para];
  if (!de || !para) {
    actualizar_("mensajes", m._fila || filaDeMensaje_(m.id), { avisado: "ERROR" });
    return "error";
  }

  let asunto;
  let html;
  if (m.tipo === TIPO_PISTA) {
    asunto = "Tu amigo invisible te mandó una pista";
    html = mailPista_(g, para, m);
  } else if (m.tipo === TIPO_RESPUESTA) {
    const pista = mensajesDe_(g.id).find((x) => x.id === m.respondeA);
    const usadas = mensajesDe_(g.id).filter((x) => x.tipo === TIPO_PISTA && x.de === para.id).length;
    asunto = de.nombre + " te contestó la pista";
    html = mailRespuesta_(g, para, de, m, pista, CONFIG.PISTAS_MAX - usadas);
  } else {
    asunto = de.nombre + " adivinó que sos su amigo invisible";
    html = mailDescubierto_(g, para, de);
  }

  const r = enviar_(para.mail, asunto, html);
  if (r !== "sin_cuota") {
    actualizar_("mensajes", m._fila || filaDeMensaje_(m.id), { avisado: r === "ok" ? new Date() : "ERROR" });
  }
  return r;
}

function filaDeMensaje_(id) {
  const m = leer_("mensajes").find((x) => x.id === id);
  return m ? m._fila : 0;
}

// "ok" | "sin_cuota" | "error". Sale desde info@wearesrv.com; si eso no está configurado, por Gmail.
function enviar_(para, asunto, html) {
  const texto = textoPlano_(html);
  const r = enviarPorHostinger_(para, asunto, html, texto);
  const cache = CacheService.getScriptCache();
  if (r.estado === SIN_CONFIGURAR) {
    cache.remove(CACHE_VIA_MAIL);
    return enviarPorGmail_(para, asunto, html, texto);
  }
  // Hostinger respondió por ese mail (lo mandó o rechazó la dirección): el límite lo dice Hostinger
  if (r.estado !== "sin_cuota") cache.put(CACHE_VIA_MAIL, VIA_HOSTINGER, 21600);
  return r.estado;
}

// Le pasa el mail a la Netlify Function amigo-mail, que lo manda por el SMTP de Hostinger. Devuelve
// { estado, detalle }: estado "ok" | "sin_cuota" | "error", o SIN_CONFIGURAR si la función no está, no
// tiene la clave de la casilla o no aceptó el pedido: ahí el mail no salió y puede ir por Gmail.
function enviarPorHostinger_(para, asunto, html, texto) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty("MAIL_URL") || CONFIG.MAIL_URL;
  const clave = props.getProperty("WEBHOOK_SECRET");
  if (!url || !clave) return { estado: SIN_CONFIGURAR, detalle: "falta MAIL_URL o WEBHOOK_SECRET" };

  let res;
  try {
    res = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      headers: { Authorization: "Bearer " + clave },
      payload: JSON.stringify({ para: para, asunto: asunto, html: html, texto: texto, nombre: CONFIG.NOMBRE_REMITENTE }),
      muteHttpExceptions: true,
      followRedirects: false
    });
  } catch (err) {
    console.error("Hostinger: no se pudo llamar a la función de mails: " + err);
    // Falta el permiso para conectarse a un servicio externo (no se tildó al autorizar): no salió, va por Gmail
    if (/permis|permission|autoriz|authoriz|external_request/i.test(String(err))) {
      return { estado: SIN_CONFIGURAR, detalle: String(err) };
    }
    // Sin respuesta: no se sabe si salió. Se reintenta en la próxima hora (no por Gmail, para no mandarlo dos veces)
    return { estado: "sin_cuota", detalle: String(err) };
  }

  const codigo = res.getResponseCode();
  let status = "";
  try {
    status = String(JSON.parse(res.getContentText()).status || "");
  } catch (e) {
    status = "";
  }
  const detalle = "la función respondió " + codigo + (status ? " (" + status + ")" : "");
  if (status === "ok" || status === "error" || status === "sin_cuota") {
    if (status !== "ok") console.error("Hostinger: " + detalle + " para «" + asunto + "»");
    return { estado: status, detalle: detalle };
  }
  console.error("Hostinger: " + detalle + ": " + res.getContentText().slice(0, 200));
  // Un 500 o 502 sin respuesta de la función (se cortó a los 10 segundos, por ejemplo): puede haber salido.
  // Se reintenta en la próxima hora
  if (!status && codigo >= 500) return { estado: "sin_cuota", detalle: detalle };
  // no_configurado, unauthorized, datos_invalidos, la función todavía no publicada (Netlify responde 400 sin
  // JSON) o una redirección: no salió
  return { estado: SIN_CONFIGURAR, detalle: detalle };
}

function enviarPorGmail_(para, asunto, html, texto) {
  if (!hayCuotaGmail_(1)) return "sin_cuota";
  try {
    MailApp.sendEmail({
      to: para,
      subject: asunto,
      htmlBody: html,
      body: texto,
      name: CONFIG.NOMBRE_REMITENTE
    });
    return "ok";
  } catch (err) {
    console.error("No se pudo mandar el mail a " + para + ": " + err);
    return /quota|cuota|too many|demasiad/i.test(String(err)) ? "sin_cuota" : "error";
  }
}

// Antes de guardar algo que necesita mandar un mail. Si en las últimas horas salieron por Hostinger, el límite
// lo dice Hostinger al mandar; si no, se mira la cuota de Gmail.
function hayCuota_(cuantos) {
  if (CacheService.getScriptCache().get(CACHE_VIA_MAIL) === VIA_HOSTINGER) return true;
  return hayCuotaGmail_(cuantos);
}

function hayCuotaGmail_(cuantos) {
  return MailApp.getRemainingDailyQuota() - CONFIG.RESERVA_MAILS >= cuantos;
}

function mailConfirmacion_(g) {
  const invitacion = linkInvitacion_(g);
  return envolverMail_({
    badge: "Amigo invisible • Tu grupo",
    titulo: 'Ya está armado <span style="color:#f6950a;">' + esc_(g.nombre) + "</span>",
    cuerpo: saludo_(g.organizador) +
      "Armaste el amigo invisible <strong>" + esc_(g.nombre) + "</strong>, con intercambio el <strong>" +
      fechaLarga_(g.fecha) + "</strong>.<br><br>" +
      "<strong>1. Pasales este link a los que quieran jugar</strong> (por WhatsApp, por ejemplo). Cada uno se anota " +
      "con su mail y cuenta qué le gusta y qué no:<br>" +
      '<a href="' + esc_(invitacion) + '" style="color:#0b78fb; word-break:break-all;">' + esc_(invitacion) + "</a><br><br>" +
      "<strong>2. Cuando estén todos, entrá a tu panel y hacé el sorteo.</strong> A cada uno le llega un mail con a " +
      "quién le regala y el link a su página" +
      (conPistas_(g)
        ? ", donde le puede mandar pistas anónimas y tratar de adivinar quién es su amigo invisible. "
        : ", donde ve qué le gusta y qué no a quien le tocó. Armaste el grupo sin pistas anónimas: si después las " +
          "querés, las activás desde tu panel. ") +
      "En el panel también podés sumar a alguien a mano o sacar a quien no corresponda.<br><br>" +
      "Guardá este mail: el botón es tu acceso de organizador. Ni vos vas a ver quién le regala a quién.",
    boton: boton_("Abrir mi panel", linkOrganizador_(g)),
    pie: "Te llegó porque armaste un amigo invisible en wearesrv.com con este mail. Si no fuiste vos, ignoralo: " +
      "si nadie entra al panel, no se sortea ni se le manda nada a nadie."
  });
}

function mailAlta_(g, p) {
  return envolverMail_({
    badge: "Amigo invisible • " + esc_(g.nombre),
    titulo: esc_(g.organizador) + ' te sumó al <span style="color:#f6950a;">amigo invisible</span>',
    cuerpo: saludo_(p.nombre) +
      esc_(g.organizador) + " te sumó al amigo invisible <strong>" + esc_(g.nombre) + "</strong>.<br><br>" +
      datosIntercambio_(g) +
      "Todavía falta el sorteo: cuando se haga, te llega otro mail con a quién le regalás.<br><br>" +
      "Mientras tanto, entrá a tu página y contá <strong>qué te gusta y qué no</strong>, así tu amigo invisible sabe " +
      "por dónde ir con el regalo. Lo ve solo quien te regale.<br><br>" +
      "El link es solo tuyo: no lo reenvíes.",
    boton: boton_("Completar mi perfil", linkParticipante_(g, p)),
    pie: "Te llegó porque " + esc_(g.organizador) + " te sumó al amigo invisible «" + esc_(g.nombre) +
      "» en wearesrv.com. Si no querés participar, avisale y te saca del grupo."
  });
}

function mailSorteo_(g, p, destinatario) {
  const esOrganizador = p.mail === g.mailOrganizador;
  return envolverMail_({
    badge: "Amigo invisible • " + esc_(g.nombre),
    titulo: 'Te toca regalarle a <span style="color:#f6950a;">' + esc_(destinatario.nombre) + "</span>",
    cuerpo: saludo_(p.nombre) +
      (esOrganizador
        ? "Ya se hizo el sorteo del amigo invisible <strong>" + esc_(g.nombre) + "</strong>. "
        : p.origen === ORIGEN_LINK
          ? "Te anotaste en el amigo invisible <strong>" + esc_(g.nombre) + "</strong> de " + esc_(g.organizador) +
            " y ya se hizo el sorteo. "
          : esc_(g.organizador) + " te sumó al amigo invisible <strong>" + esc_(g.nombre) + "</strong> y ya se hizo el sorteo. ") +
      'Te toca regalarle a <strong style="color:#f6950a;">' + esc_(destinatario.nombre) + "</strong>. Que no se entere nadie.<br><br>" +
      datosIntercambio_(g) +
      gustosHtml_(destinatario) +
      (conPistas_(g)
        ? "En tu página le podés mandar a " + esc_(destinatario.nombre) + " hasta <strong>" + CONFIG.PISTAS_MAX +
          " pistas anónimas</strong> en todo el juego" +
          (conRespuestas_(g) ? ", y te las puede contestar sin saber que sos vos" : "") +
          ". A vos también te va a mandar pistas tu amigo invisible: tenés <strong>" + CONFIG.INTENTOS_MAX +
          " intentos</strong> para adivinar quién es.<br><br>"
        : "En este grupo se juega sin pistas: quién te regala a vos se sabe después del intercambio.<br><br>") +
      (tienePerfil_(p)
        ? ""
        : "Todavía no contaste qué te gusta y qué no: completalo en tu página, así tu amigo invisible sabe por dónde ir.<br><br>") +
      "El link es solo tuyo: no lo reenvíes, que con él cualquiera ve a quién le regalás.",
    boton: boton_("Entrar a mi página", linkParticipante_(g, p)),
    pie: piePartida_(g, p)
  });
}

function mailPista_(g, para, m) {
  return envolverMail_({
    badge: "Amigo invisible • Nueva pista",
    titulo: 'Tu amigo invisible te mandó una <span style="color:#f6950a;">pista</span>',
    cuerpo: saludo_(para.nombre) +
      "En el amigo invisible <strong>" + esc_(g.nombre) + "</strong>, tu amigo invisible te dejó esta pista:" +
      cita_(m.texto) +
      (conRespuestas_(g)
        ? "Se la podés contestar una vez desde tu página, sin que sepa nada más que lo que le escribas. " +
          "¿Ya tenés una idea de quién es? Arriesgalo ahí."
        : "¿Ya tenés una idea de quién es? Arriesgalo en tu página."),
    boton: boton_(conRespuestas_(g) ? "Contestar la pista" : "Entrar a mi página", linkParticipante_(g, para)),
    pie: piePartida_(g, para)
  });
}

function mailRespuesta_(g, para, de, m, pista, restantes) {
  return envolverMail_({
    badge: "Amigo invisible • Te contestaron",
    titulo: esc_(de.nombre) + ' te <span style="color:#f6950a;">contestó</span>',
    cuerpo: saludo_(para.nombre) +
      "A tu pista" + cita_(pista ? pista.texto : "") +
      esc_(de.nombre) + " te contestó:" + cita_(m.texto) +
      "No sabe que sos vos. " +
      (restantes > 0
        ? "Te " + (restantes === 1 ? "queda 1 pista" : "quedan " + restantes + " pistas") + " para mandarle."
        : "Ya usaste tus " + CONFIG.PISTAS_MAX + " pistas."),
    boton: boton_("Ver mi página", linkParticipante_(g, para)),
    pie: piePartida_(g, para)
  });
}

function mailDescubierto_(g, para, de) {
  return envolverMail_({
    badge: "Amigo invisible • Te descubrieron",
    titulo: esc_(de.nombre) + ' te <span style="color:#f6950a;">descubrió</span>',
    cuerpo: saludo_(para.nombre) +
      esc_(de.nombre) + " adivinó que sos su amigo invisible en <strong>" + esc_(g.nombre) + "</strong>. " +
      "El regalo, igual, sigue siendo sorpresa.",
    boton: boton_("Ver mi página", linkParticipante_(g, para)),
    pie: piePartida_(g, para)
  });
}

function mailFinal_(g, p, ps) {
  const porId = indexar_(ps);
  const quienMeRegala = ps.find((x) => x.regalaA === p.id);
  const lista = ps
    .map((x) => "<li>" + esc_(x.nombre) + " le regaló a " + esc_(porId[x.regalaA] ? porId[x.regalaA].nombre : "") + "</li>")
    .join("");
  return envolverMail_({
    badge: "Amigo invisible • Terminó el juego",
    titulo: 'Así quedó el <span style="color:#f6950a;">sorteo</span>',
    cuerpo: saludo_(p.nombre) +
      "Terminó el amigo invisible <strong>" + esc_(g.nombre) + "</strong>." +
      (quienMeRegala
        ? ' Tu amigo invisible era <strong style="color:#f6950a;">' + esc_(quienMeRegala.nombre) + "</strong>."
        : "") +
      "<br><br>Así quedó el sorteo:" +
      '<ul style="margin:10px 0 16px 0; padding-left:20px; line-height:1.8;">' + lista + "</ul>" +
      "¡Gracias por jugar! Si querés armar otro, entrá a " +
      '<a href="' + CONFIG.URL_SITIO + CONFIG.RUTA + '" style="color:#0b78fb;">wearesrv.com/amigo-invisible</a>.',
    boton: boton_(conPistas_(g) ? "Ver las pistas del juego" : "Ver mi página", linkParticipante_(g, p)),
    pie: piePartida_(g, p)
  });
}

function mailLinks_(comoParticipante, comoOrganizador) {
  const item = (texto, link) =>
    '<li style="margin-bottom:8px;"><a href="' + esc_(link) + '" style="color:#0b78fb; font-weight:bold;">' + texto + "</a></li>";
  const listaParticipante = comoParticipante
    .map((x) => item("Tu página en «" + esc_(x.grupo.nombre) + "»", x.link))
    .join("");
  const listaOrganizador = comoOrganizador
    .map((x) => item("Panel del organizador de «" + esc_(x.grupo.nombre) + "»", x.link))
    .join("");
  return envolverMail_({
    badge: "Amigo invisible • Tus links",
    titulo: 'Tus <span style="color:#f6950a;">links</span>',
    cuerpo: "¡Hola! Pediste tus links del amigo invisible. Son solo tuyos: no los reenvíes." +
      '<ul style="margin:14px 0 0 0; padding-left:20px; line-height:1.6;">' + listaParticipante + listaOrganizador + "</ul>",
    boton: "",
    pie: "Te llegó porque alguien pidió en wearesrv.com/amigo-invisible los links de este mail. Si no fuiste vos, ignoralo."
  });
}

function datosIntercambio_(g) {
  return "<strong>Intercambio:</strong> " + fechaLarga_(g.fecha) + "<br>" +
    (g.presupuesto ? "<strong>Presupuesto:</strong> " + esc_(g.presupuesto) + "<br>" : "") + "<br>";
}

// Lo que contó de sí mismo aquel a quien le toca regalarle
function gustosHtml_(p) {
  const perfil = perfil_(p);
  if (!perfil.gustos.length && !perfil.noGustos.length) {
    return esc_(p.nombre) + " todavía no contó qué le gusta y qué no: cuando lo haga, lo vas a ver en tu página.<br><br>";
  }
  const renglon = (titulo, cosas) =>
    cosas.length ? "<strong>" + titulo + ":</strong> " + cosas.map((c) => esc_(c)).join(", ") + "<br>" : "";
  return renglon("Le gusta", perfil.gustos) + renglon("No le gusta", perfil.noGustos) + "<br>";
}

function piePartida_(g, p) {
  if (p.mail === g.mailOrganizador) return "Te llegó porque armaste el amigo invisible «" + esc_(g.nombre) + "» en wearesrv.com.";
  return p.origen === ORIGEN_LINK
    ? "Te llegó porque te anotaste en el amigo invisible «" + esc_(g.nombre) + "» en wearesrv.com."
    : "Te llegó porque " + esc_(g.organizador) + " te sumó al amigo invisible «" + esc_(g.nombre) + "» en wearesrv.com.";
}

function linkParticipante_(g, p) {
  return paginaDe_(g) + "#c=" + p.codigo;
}

// El link para anotarse: es el que se pasa por WhatsApp
function linkInvitacion_(g) {
  return paginaDe_(g) + "#g=" + g.invitacion;
}

function linkOrganizador_(g) {
  return paginaDe_(g) + "#admin=" + g.codigo;
}

// La página del juego en el sitio donde se armó el grupo
function paginaDe_(g) {
  return sitioValido_(g.sitio) + CONFIG.RUTA;
}

// Solo wearesrv.com, un deploy de Netlify o localhost (para probar con npm run dev). Cualquier otra cosa: wearesrv.com
function sitioValido_(sitio) {
  const s = String(sitio || "");
  return /^(https:\/\/(www\.)?wearesrv\.com|https:\/\/[a-z0-9-]+\.netlify\.app|http:\/\/localhost:\d{2,5})$/.test(s)
    ? s
    : CONFIG.URL_SITIO;
}

function saludo_(nombre) {
  return '¡Hola <strong style="color:#f6950a;">' + esc_(nombre || "") + "</strong>!<br><br>";
}

function cita_(texto) {
  return '<div style="margin:12px 0; padding:12px 16px; border-left:3px solid #f6950a; background-color:#1a1a1a; ' +
    'border-radius:6px; color:#ffffff; font-size:15px; line-height:1.5;">' + esc_(texto).replace(/\n/g, "<br>") + "</div>";
}

function boton_(texto, link) {
  return `
            <tr>
              <td align="center" style="padding: 5px 30px 20px 30px;">
                <a href="${esc_(link)}" target="_blank" style="background-color:#0b78fb; border-radius:8px; font-size:15px; font-weight:bold; color:#ffffff; text-decoration:none; padding:14px 28px; display:inline-block; box-shadow:0 4px 10px rgba(11, 120, 251, 0.4);">
                  ${texto}
                </a>
              </td>
            </tr>`;
}

// Misma estructura que los mails de los cursos: logo, etiqueta, título, cuerpo, botón y pie
function envolverMail_(m) {
  return `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Amigo Invisible SRV</title>
  </head>
  <body style="margin:0; padding:0; background-color:#000000; font-family:'Roboto', Arial, sans-serif; color:#ffffff;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#000000; padding: 20px 0;">
      <tr>
        <td align="center">
          <table border="0" cellpadding="0" cellspacing="0" width="600" style="background-color:#0d0d0d; border:1px solid #0b78fb; border-radius:12px; width:100%; max-width:600px;">
            <tr>
              <td style="padding: 25px 30px 10px 30px;" align="center">
                <img src="${CONFIG.LOGO_URL}" alt="SRV" style="max-width:140px; height:auto; display:block;" />
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 30px 10px 30px;" align="left">
                <table border="0" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="border:1px solid #0b78fb; border-radius:50px; padding: 4px 12px; color:#0b78fb; font-size:11px; font-weight:bold; text-transform:uppercase; letter-spacing:1px;">
                      ${m.badge}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding: 10px 30px 0px 30px; font-size:24px; font-weight:900; text-transform:uppercase; color:#ffffff; line-height:1.2;">
                ${m.titulo}
              </td>
            </tr>
            <tr>
              <td style="padding: 20px 30px; font-size:15px; line-height:1.6; color:#ffffff;">
                ${m.cuerpo}
              </td>
            </tr>
            ${m.boton}
            <tr>
              <td style="padding: 10px 30px 25px 30px; font-size:13px; line-height:1.6; color:#aaaaaa; border-top:1px dashed #333333;">
                ${m.pie}<br>
                No respondas este mail: todo el juego se hace desde la página.<br><br>
                <strong style="color:#ffffff;">Amigo Invisible SRV</strong><br>
                <span style="color:#0b78fb; font-size:12px;">Un juego gratis de <a href="https://wearesrv.com" style="color:#0b78fb;">WEARESRV</a></span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

// Versión en texto del mail (la usan los clientes que no muestran HTML y ayuda a no caer en spam)
function textoPlano_(html) {
  return String(html)
    .replace(/<(head|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (todo, link, texto) =>
      (texto.trim() === link ? link : texto.trim() + ": " + link))
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|tr|div|li|ul)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ============================================================
//  PLANILLA
// ============================================================
// Lo leído en esta ejecución: cada pedido vuelve a leer la planilla (corre siempre con el lock)
let memo_ = {};
let hojas_ = {};

function hoja_(clave) {
  if (hojas_[clave]) return hojas_[clave];
  const def = TABLAS[clave];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = ss.getSheetByName(def.hoja);
  if (hoja) {
    completarColumnas_(hoja, def);
  } else {
    hoja = ss.insertSheet(def.hoja);
    hoja.getRange(1, 1, 1, def.columnas.length).setValues([def.columnas.map((c) => c[1])]).setFontWeight("bold");
    hoja.setFrozenRows(1);
    (def.texto || []).forEach((k) => hoja.getRange(1, columna_(def, k), hoja.getMaxRows(), 1).setNumberFormat("@"));
  }
  hojas_[clave] = hoja;
  return hoja;
}

// A una hoja que ya existía le agrega las columnas que se sumaron después (van al final de la tabla):
// pone el encabezado donde falta y deja como texto las que lo son. Lo ya cargado no se toca.
function completarColumnas_(hoja, def) {
  const total = def.columnas.length;
  const faltan = total - hoja.getMaxColumns();
  if (faltan > 0) hoja.insertColumnsAfter(hoja.getMaxColumns(), faltan);
  const encabezados = hoja.getRange(1, 1, 1, total).getValues()[0];
  def.columnas.forEach((c, j) => {
    if (encabezados[j] !== "") return;
    hoja.getRange(1, j + 1).setValue(c[1]).setFontWeight("bold");
    if ((def.texto || []).indexOf(c[0]) !== -1) hoja.getRange(1, j + 1, hoja.getMaxRows(), 1).setNumberFormat("@");
  });
}

function columna_(def, clave) {
  return def.columnas.findIndex((c) => c[0] === clave) + 1;
}

function leer_(clave) {
  if (memo_[clave]) return memo_[clave];
  const def = TABLAS[clave];
  const hoja = hoja_(clave);
  const ultima = hoja.getLastRow();
  const filas = ultima < 2 ? [] : hoja.getRange(2, 1, ultima - 1, def.columnas.length).getValues();
  memo_[clave] = filas.map((valores, i) => {
    const obj = { _fila: i + 2 };
    def.columnas.forEach((c, j) => { obj[c[0]] = leido_(def, c[0], valores[j]); });
    return obj;
  });
  return memo_[clave];
}

function leido_(def, clave, valor) {
  const esTexto = (def.texto || []).indexOf(clave) !== -1;
  if (esTexto && valor instanceof Date) return Utilities.formatDate(valor, CONFIG.ZONA, "yyyy-MM-dd");
  if (esTexto) valor = String(valor);
  return typeof valor === "string" ? valor.replace(/^'(?=[=+\-@])/, "") : valor;
}

// Agrega una o varias filas de una sola vez
function agregar_(clave, objetos) {
  const lista = Array.isArray(objetos) ? objetos : [objetos];
  if (!lista.length) return;
  const def = TABLAS[clave];
  const hoja = hoja_(clave);
  const desde = hoja.getLastRow() + 1;
  const faltan = desde + lista.length - 1 - hoja.getMaxRows();
  if (faltan > 0) hoja.insertRowsAfter(hoja.getMaxRows(), faltan);
  (def.texto || []).forEach((k) => hoja.getRange(desde, columna_(def, k), lista.length, 1).setNumberFormat("@"));
  hoja.getRange(desde, 1, lista.length, def.columnas.length)
    .setValues(lista.map((o) => def.columnas.map((c) => escribible_(o[c[0]]))));
  if (memo_[clave]) {
    lista.forEach((o, i) => {
      o._fila = desde + i;
      memo_[clave].push(o);
    });
  } else {
    lista.forEach((o, i) => { o._fila = desde + i; });
  }
}

function actualizar_(clave, fila, campos) {
  if (!fila) return;
  const def = TABLAS[clave];
  const hoja = hoja_(clave);
  Object.keys(campos).forEach((k) => hoja.getRange(fila, columna_(def, k)).setValue(escribible_(campos[k])));
  const enMemo = memo_[clave] && memo_[clave].find((o) => o._fila === fila);
  if (enMemo) Object.assign(enMemo, campos);
}

// Evita que la planilla tome como fórmula un texto que empieza con =, +, - o @
function escribible_(valor) {
  if (valor === null || valor === undefined) return "";
  if (typeof valor !== "string") return valor;
  return /^[=+\-@]/.test(valor) ? "'" + valor : valor;
}

function grupoPorCodigo_(codigo) {
  const c = String(codigo || "");
  return c ? leer_("grupos").find((g) => g.codigo === c) : null;
}

function grupoPorId_(id) {
  return leer_("grupos").find((g) => g.id === id) || null;
}

function grupoPorInvitacion_(codigo) {
  const c = String(codigo || "");
  return c ? leer_("grupos").find((g) => g.invitacion === c) : null;
}

// Los que el organizador sacó (con fecha de baja) no juegan: su link deja de andar
function participantePorCodigo_(codigo) {
  const c = String(codigo || "");
  return c ? leer_("participantes").find((p) => p.codigo === c && !p.baja) : null;
}

function participantesDe_(grupoId) {
  return leer_("participantes").filter((p) => p.grupo === grupoId && !p.baja);
}

function mensajesDe_(grupoId) {
  return leer_("mensajes").filter((m) => m.grupo === grupoId);
}

function nuevoMensaje_(g, tipo, de, para, extra) {
  return {
    fecha: new Date(),
    grupo: g.id,
    id: nuevoId_("M"),
    tipo: tipo,
    de: de,
    para: para,
    texto: extra.texto || "",
    respondeA: extra.respondeA || "",
    acierto: extra.acierto || "",
    avisado: extra.avisado || "",
    pedido: texto_(extra.pedido, 40)
  };
}

// Alta en novedades. Si ya estaba y se había dado de baja, vuelve a estar de alta (sin otra fila).
function agregarNovedad_(nombre, mail, origen) {
  const filas = leer_("novedades").filter((n) => n.mail === mail);
  if (!filas.length) {
    agregar_("novedades", { fecha: new Date(), nombre: nombre, mail: mail, origen: origen, baja: "" });
    return;
  }
  if (!filas.some((n) => !n.baja)) actualizar_("novedades", filas[0]._fila, { baja: "" });
}

function quiereNovedades_(mail) {
  return leer_("novedades").some((n) => n.mail === mail && !n.baja);
}

// ============================================================
//  HELPERS
// ============================================================

// A cada id le asigna otro al azar, sin que a nadie le toque sí mismo. Puede haber parejas que se regalan
// entre sí: así nadie puede descartar a quien le regala como su amigo invisible.
function sortearPares_(ids) {
  for (let intento = 0; intento < 1000; intento++) {
    const mezcla = ids.slice();
    for (let i = mezcla.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const aux = mezcla[i];
      mezcla[i] = mezcla[j];
      mezcla[j] = aux;
    }
    if (mezcla.every((id, i) => id !== ids[i])) {
      const pares = {};
      ids.forEach((id, i) => { pares[id] = mezcla[i]; });
      return pares;
    }
  }
  throw new Error("No se pudo sortear");
}

function indexar_(lista) {
  const porId = {};
  lista.forEach((x) => { porId[x.id] = x; });
  return porId;
}

function nuevoCodigo_() {
  return Utilities.getUuid().replace(/-/g, "");
}

function nuevoId_(prefijo) {
  return prefijo + Utilities.getUuid().replace(/-/g, "").slice(0, 10).toUpperCase();
}

function hoy_() {
  return Utilities.formatDate(new Date(), CONFIG.ZONA, "yyyy-MM-dd");
}

function sumarDias_(fecha, dias) {
  const partes = fecha.split("-").map(Number);
  return new Date(Date.UTC(partes[0], partes[1] - 1, partes[2] + dias)).toISOString().slice(0, 10);
}

// "2026-12-24" -> "jueves 24 de diciembre"
function fechaLarga_(fecha) {
  const dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre",
    "octubre", "noviembre", "diciembre"];
  const partes = String(fecha).split("-").map(Number);
  const d = new Date(Date.UTC(partes[0], partes[1] - 1, partes[2]));
  if (isNaN(d.getTime())) return esc_(fecha);
  return dias[d.getUTCDay()] + " " + partes[2] + " de " + meses[partes[1] - 1];
}

function iso_(fecha) {
  return fecha instanceof Date ? fecha.toISOString() : "";
}

function texto_(valor, max) {
  return String(valor === null || valor === undefined ? "" : valor).replace(/\s+/g, " ").trim().slice(0, max);
}

// Pistas y respuestas: conservan los saltos de línea
function mensaje_(valor) {
  return String(valor === null || valor === undefined ? "" : valor)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, CONFIG.LARGO_MENSAJE);
}

// Las cosas que le gustan (o que no): hasta CONFIG.GUSTOS_MAX textos cortos, sin los vacíos
function lista_(valor) {
  return (Array.isArray(valor) ? valor : [])
    .slice(0, 12)
    .map((x) => texto_(x, CONFIG.LARGO_GUSTO))
    .filter((x) => x)
    .slice(0, CONFIG.GUSTOS_MAX);
}

// En la planilla van en una celda, una por renglón
function perfil_(p) {
  const partir = (celda) => String(celda || "").split("\n").map((x) => x.trim()).filter((x) => x);
  return { gustos: partir(p.gustos), noGustos: partir(p.noGustos) };
}

function tienePerfil_(p) {
  return !!(p.gustos || p.noGustos);
}

function mail_(valor) {
  return texto_(valor, 120).toLowerCase();
}

function mailValido_(mail) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail);
}

// Para comparar nombres: sin tildes ni mayúsculas
function normalizar_(texto) {
  return String(texto).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function tieneEnlace_(texto) {
  return /(https?:|www\.|:\/\/|\.(com|net|org|ar|io|ly|me|info|xyz|site|link|club|app|shop|online|top)\b)/i.test(String(texto));
}

function invalido_(campo, detalle) {
  return { status: "datos_invalidos", campo: campo, detalle: detalle === undefined ? "" : detalle };
}

function esc_(texto) {
  return String(texto === null || texto === undefined ? "" : texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Comparación en tiempo constante (evita ataques de timing sobre la clave)
function compararSeguro_(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function salida_(datos) {
  return ContentService.createTextOutput(JSON.stringify(datos)).setMimeType(ContentService.MimeType.JSON);
}
