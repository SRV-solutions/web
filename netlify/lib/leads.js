// Lo común a los pedidos de demo de los productos (GestiónCoop y Zenyx): mails con Resend, remitente y destinos
// desde las variables de Netlify, link de WhatsApp y un freno contra envíos en cadena.
//   RESEND_API_KEY   clave de Resend (la misma que usa GestiónCoop en Railway)
//   LEADS_DESTINO    opcional: a quién llegan los avisos (por defecto, info@wearesrv.com; acepta varios separados
//                    por coma)
//   LEADS_REMITENTE  opcional: desde dónde salen, como Nombre <direccion@wearesrv.com> (por defecto,
//                    WEARESRV <info@wearesrv.com>). Se acomoda solo si viene con comillas o acentos.

const TIMEOUT_MS = 5000;
const REMITENTE_POR_DEFECTO = "WEARESRV <info@wearesrv.com>";
const DESTINO_POR_DEFECTO = "info@wearesrv.com";
const DIRECCION = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

// El mismo WhatsApp que muestra la web (LEGAL en src/data/legal.js)
export const WHATSAPP_SRV = "https://wa.me/5491123869799";
export const LOGO = "https://wearesrv.com/SRV-LOGO.png";
export const FUENTE = "font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1a1a1a";

// Freno simple contra envíos en cadena desde una misma conexión (vale mientras la función siga caliente)
export function crearLimite(maximo = 5, ventanaMs = 10 * 60_000) {
  const recientes = new Map();
  return (ip) => {
    const ahora = Date.now();
    const lista = (recientes.get(ip) || []).filter((t) => ahora - t < ventanaMs);
    lista.push(ahora);
    recientes.set(ip, lista);
    return lista.length > maximo;
  };
}

// Resend no acepta acentos ni comillas en el remitente: de lo que venga se saca la dirección y un nombre
// sin acentos. «WEARESRV info@wearesrv.com» o "GestiónCoop <info@...>" quedan bien.
export function remitente(crudo) {
  const direccion = String(crudo || "").match(DIRECCION)?.[0];
  if (!direccion) return REMITENTE_POR_DEFECTO;
  const nombre = String(crudo)
    .replace(direccion, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 .&'-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return nombre ? `${nombre} <${direccion}>` : direccion;
}

export function destinos(crudo) {
  const lista = String(crudo || "").match(DIRECCION);
  return lista && lista.length ? lista : [DESTINO_POR_DEFECTO];
}

// Link de WhatsApp a partir de cómo lo escriba la persona: «11 2345-6789», «011 ...» o «+54 9 11 ...»
export function linkWhatsapp(celular) {
  let d = celular.replace(/\D/g, "");
  if (d.startsWith("0")) d = d.slice(1);
  if (!d.startsWith("54")) d = `549${d}`;
  return `https://wa.me/${d}`;
}

export const escapar = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Manda un mail con Resend. Devuelve si salió; el error queda en el registro de la función con el nombre del
// producto adelante.
export async function enviarMail(clave, mail, producto) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify(mail),
      signal: controller.signal,
    });
    if (!res.ok) {
      console.error(`${producto}: Resend respondió ${res.status} (${mail.subject})`, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (error) {
    console.error(`${producto}: no se pudo llamar a Resend (${mail.subject}):`, error);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
