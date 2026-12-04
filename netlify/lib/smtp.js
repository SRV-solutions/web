import nodemailer from "nodemailer";

// Mails desde una casilla propia del dominio (info@wearesrv.com, en Hostinger) por SMTP, sin servicios de por
// medio. Variables de entorno en Netlify:
//   SMTP_CLAVE    la contraseña de la casilla (la única que hay que cargar; sin ella no se manda nada)
//   SMTP_USUARIO  opcional: la casilla (por defecto, info@wearesrv.com)
//   SMTP_HOST     opcional: por defecto, smtp.hostinger.com
//   SMTP_PUERTO   opcional: por defecto, 465 (SSL); con 587 usa STARTTLS
//
// El límite de mails por día es de la casilla y depende del plan de Hostinger (hPanel -> Emails).

const USUARIO_POR_DEFECTO = "info@wearesrv.com";
const HOST_POR_DEFECTO = "smtp.hostinger.com";
const PUERTO_POR_DEFECTO = 465;

// Netlify corta las funciones a los 10 segundos: la conexión y el envío tienen que entrar antes
const TIMEOUT_CONEXION_MS = 5000;
const TIMEOUT_ENVIO_MS = 7000;

// Límites del propio servidor (por hora, por día, envíos seguidos): no salió, pero va a salir más tarde
const LIMITE_DEL_SERVIDOR = /(sending|send|daily|hourly|rate|message)[\s-]*(limit|quota)|too many|throttl/i;
// Sin conexión o sin respuesta: puede haber salido o no; se reintenta más tarde
const SIN_CONEXION = new Set(["ETIMEDOUT", "ECONNECTION", "ESOCKET", "EDNS", "ECONNRESET", "ECONNREFUSED"]);

export function configSmtp(env = process.env) {
  const clave = env.SMTP_CLAVE;
  if (!clave) return null;
  const puerto = Number(env.SMTP_PUERTO) || PUERTO_POR_DEFECTO;
  return {
    host: env.SMTP_HOST || HOST_POR_DEFECTO,
    port: puerto,
    secure: puerto === 465,
    auth: { user: env.SMTP_USUARIO || USUARIO_POR_DEFECTO, pass: clave },
  };
}

// Qué hacer con un envío que falló:
//   "no_configurado"  la casilla no acepta el usuario o la contraseña: no salió y no va a salir así
//   "sin_cuota"       el servidor está en su límite, ocupado o no responde: reintentar más tarde
//   "error"           el servidor rechazó ese mail (la dirección, por ejemplo): no se reintenta
export function clasificarError(error) {
  const texto = `${error?.response || ""} ${error?.message || ""}`;
  const codigo = Number(error?.responseCode) || 0;
  if (error?.code === "EAUTH" || codigo === 535) return "no_configurado";
  if (LIMITE_DEL_SERVIDOR.test(texto)) return "sin_cuota";
  if (codigo >= 500) return "error";
  if (codigo >= 400 || SIN_CONEXION.has(error?.code)) return "sin_cuota";
  return "error";
}

// El transporte queda armado mientras la función siga caliente
let transporte = null;
let transporteDe = "";

function transporteSmtp(config) {
  const clave = JSON.stringify(config);
  if (!transporte || transporteDe !== clave) {
    transporte = nodemailer.createTransport({
      ...config,
      connectionTimeout: TIMEOUT_CONEXION_MS,
      greetingTimeout: TIMEOUT_CONEXION_MS,
      socketTimeout: TIMEOUT_ENVIO_MS,
    });
    transporteDe = clave;
  }
  return transporte;
}

// Manda un mail. Devuelve "ok" o lo que diga clasificarError; el detalle queda en el registro de la función.
// mail: { nombre, para, asunto, html, texto }. Sale como «nombre <casilla>».
export async function enviarSmtp(config, mail, producto) {
  try {
    await transporteSmtp(config).sendMail({
      from: { name: mail.nombre, address: config.auth.user },
      to: mail.para,
      subject: mail.asunto,
      html: mail.html,
      text: mail.texto,
    });
    return "ok";
  } catch (error) {
    const estado = clasificarError(error);
    console.error(`${producto}: el SMTP no mandó «${mail.asunto}» (${estado}):`, error?.response || error?.message);
    return estado;
  }
}
