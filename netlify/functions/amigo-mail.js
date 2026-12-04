import { timingSafeEqual } from "node:crypto";
import { json, parseBody } from "../lib/http.js";
import { emailValido, limpiar } from "../lib/registros.js";
import { configSmtp, enviarSmtp } from "../lib/smtp.js";

// ==========================================
// MAILS DEL AMIGO INVISIBLE, DESDE info@wearesrv.com
//
// La llama solo el Apps Script del juego (appscript-amigo-invisible.gs), un mail por vez, con la misma clave
// con la que la página le habla a él (AMIGO_WEBHOOK_SECRET) en el encabezado Authorization: Bearer <clave>.
// Manda el mail por el SMTP de Hostinger (netlify/lib/smtp.js: hace falta SMTP_CLAVE) y responde
// { status: "ok" | "sin_cuota" | "error" | "no_configurado" | "unauthorized" | "datos_invalidos" }.
// Con "no_configurado" o "unauthorized" el mail no salió y el Apps Script lo manda por Gmail, como antes.
// ==========================================

const LARGO_HTML = 300_000; // un mail del juego pesa unos 10 KB
const LARGO_ASUNTO = 200;
const NOMBRE_POR_DEFECTO = "Amigo Invisible SRV";

export function claveValida(encabezado, secreto) {
  const recibida = Buffer.from(String(encabezado || "").replace(/^Bearer\s+/i, ""));
  const esperada = Buffer.from(String(secreto || ""));
  return esperada.length > 0 && recibida.length === esperada.length && timingSafeEqual(recibida, esperada);
}

// Arma el mail con lo que manda el Apps Script, o devuelve null si algo no cierra. Un solo destinatario.
export function armarMail(body) {
  const para = limpiar(body.para, 120).toLowerCase();
  const asunto = limpiar(body.asunto, LARGO_ASUNTO);
  const html = typeof body.html === "string" ? body.html : "";
  const texto = typeof body.texto === "string" ? body.texto : "";
  if (!emailValido(para) || /[,;<>]/.test(para) || !asunto || !html || html.length > LARGO_HTML) return null;
  return {
    nombre: limpiar(body.nombre, 60).replace(/["<>]/g, "") || NOMBRE_POR_DEFECTO,
    para,
    asunto,
    html,
    texto: texto.slice(0, LARGO_HTML),
  };
}

export async function handler(event) {
  if (event.httpMethod !== "POST") return json(405, { status: "metodo_invalido" });

  const secreto = process.env.AMIGO_WEBHOOK_SECRET;
  if (!secreto) {
    console.error("Amigo invisible (mail): falta AMIGO_WEBHOOK_SECRET");
    return json(503, { status: "no_configurado" });
  }
  if (!claveValida(event.headers.authorization, secreto)) return json(401, { status: "unauthorized" });

  const smtp = configSmtp();
  if (!smtp) {
    console.error("Amigo invisible (mail): falta SMTP_CLAVE, sale por Gmail");
    return json(503, { status: "no_configurado" });
  }

  const mail = armarMail(parseBody(event));
  if (!mail) return json(400, { status: "datos_invalidos" });

  const estado = await enviarSmtp(smtp, mail, "Amigo invisible (mail)");
  return json(estado === "no_configurado" ? 503 : 200, { status: estado });
}
