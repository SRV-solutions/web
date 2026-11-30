// Se llama a fbq directamente (el snippet base está en index.html).
// No usamos react-facebook-pixel: su track() descarta el tercer argumento ({ eventID }),
// y sin ese ID Meta no puede deduplicar el evento del navegador con el del servidor (CAPI).
const PIXEL_ID = '1616499123394079';

// El Pixel solo se activa en el dominio real. Desde localhost y los deploy previews de Netlify
// no se manda nada a Meta (ni Pixel ni CAPI): esas visitas de prueba ensuciaban los datos reales.
// Para probar el tracking hay que hacerlo en wearesrv.com (Events Manager > Probar eventos).
const TRACKING_HOSTS = ['wearesrv.com', 'www.wearesrv.com'];

export const isTrackingEnabled = () =>
  typeof window !== 'undefined' && TRACKING_HOSTS.includes(window.location.hostname);

let initialized = false;
let avisoDesactivado = false;

const fbq = (...args) => {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  window.fbq(...args);
};

export const initMetaPixel = () => {
  if (initialized) return;
  if (!isTrackingEnabled()) {
    if (!avisoDesactivado) {
      avisoDesactivado = true;
      console.info(`Meta Pixel desactivado en ${window.location.hostname}: solo se activa en wearesrv.com`);
    }
    return;
  }
  fbq('init', PIXEL_ID);
  initialized = true;
};

export const generateEventId = (prefix = 'evt') =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

// Cookies que crea el Pixel: mejoran el match de los eventos de servidor (CAPI)
const readCookie = (name) => {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : undefined;
};

// Identificador de clic (fbc) de respaldo, armado con el fbclid de la URL en el formato que documenta Meta
// (fb.1.<momento en ms>.<fbclid>). El Pixel crea la cookie _fbc recién cuando termina de bajar su configuración;
// en la primera visita desde un anuncio todavía no existe, y Events Manager marcaba que el servidor mandaba
// el fbc vacío. Se guarda en sessionStorage para no perderlo al navegar dentro del sitio.
const FBC_KEY = 'srv_fbc';

const fbclidDeLaUrl = () => {
  try {
    return new URLSearchParams(window.location.search).get('fbclid') || '';
  } catch {
    return '';
  }
};

const fbcDeRespaldo = (fbclid) => {
  try {
    const guardado = sessionStorage.getItem(FBC_KEY) || undefined;
    if (!fbclid || (guardado && guardado.endsWith(`.${fbclid}`))) return guardado;
    const fbc = `fb.1.${Date.now()}.${fbclid}`;
    sessionStorage.setItem(FBC_KEY, fbc);
    return fbc;
  } catch {
    return fbclid ? `fb.1.${Date.now()}.${fbclid}` : undefined;
  }
};

const leerFbc = () => {
  if (typeof window === 'undefined') return undefined;
  const cookie = readCookie('_fbc');
  const fbclid = fbclidDeLaUrl();
  // Si la URL trae un clic nuevo y la cookie todavía es de uno anterior, vale el de la URL
  if (cookie && (!fbclid || cookie.endsWith(`.${fbclid}`))) return cookie;
  return fbcDeRespaldo(fbclid) || cookie;
};

export const getMetaCookies = () => ({ fbp: readCookie('_fbp'), fbc: leerFbc() });

// El evento de servidor necesita el fbp, y el Pixel lo crea recién al terminar de cargar. En la primera
// visita se espera un momento a que aparezca; si la persona se va antes, se manda igual con lo que haya.
// Si el Pixel está bloqueado (nunca crea la cookie), se espera una sola vez y después no se demora nada más.
const ESPERA_COOKIES_MS = 3000;
let pixelSinCookies = false;

// Llama a "listo" con las cookies, sin promesas de por medio: al abandonar la página el envío tiene que
// salir dentro del mismo aviso del navegador.
const esperarCookiesMeta = (listo) => {
  const inicio = Date.now();
  let timer = null;
  const terminar = () => {
    clearTimeout(timer);
    window.removeEventListener('pagehide', terminar);
    if (!readCookie('_fbp')) pixelSinCookies = true;
    listo(getMetaCookies());
  };
  const revisar = () => {
    if (readCookie('_fbp') || Date.now() - inicio >= ESPERA_COOKIES_MS) terminar();
    else timer = setTimeout(revisar, 100);
  };
  window.addEventListener('pagehide', terminar);
  revisar();
};

const eventOptions = (eventId) => (eventId ? { eventID: eventId } : undefined);

// Garantiza el init antes de cada evento; devuelve false si el tracking está apagado en este host.
const ready = () => {
  if (!initialized) initMetaPixel();
  return initialized;
};

export const trackPageView = (eventId = null) => {
  if (!ready()) return;
  fbq('track', 'PageView', {}, eventOptions(eventId));
};

export const trackEvent = (eventName, data = {}, eventId = null) => {
  if (!ready()) return;
  fbq('track', eventName, { ...data }, eventOptions(eventId));
};

export const trackCustomEvent = (eventName, data = {}, eventId = null) => {
  if (!ready()) return;
  fbq('trackCustom', eventName, { ...data }, eventOptions(eventId));
};

// Advanced matching: los datos personales NUNCA van dentro de los parámetros del evento.
// Se le pasan al Pixel con un nuevo init, y el Pixel los hashea antes de enviarlos.
// (El Pixel acepta ese segundo init solo si todavía no tenía datos del usuario.)
export const setUserData = ({ email, telefono, nombre } = {}) => {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (!ready()) return;

  const userData = {};
  if (email) userData.em = String(email).trim().toLowerCase();
  if (telefono) userData.ph = String(telefono).replace(/\D/g, '');
  if (nombre) userData.fn = String(nombre).trim().split(/\s+/)[0].toLowerCase();

  if (Object.keys(userData).length === 0) return;
  window.fbq('init', PIXEL_ID, userData);
};

// Igual que setUserData, pero con valores que ya vienen hasheados en SHA-256 desde el servidor
// (por ejemplo, el comprador que confirma Mercado Pago en la página de gracias). Así el Purchase
// del navegador lleva las mismas claves de coincidencia que el del servidor, sin exponer el dato.
const HASHED_KEYS = ['em', 'ph', 'fn', 'ln', 'external_id'];
const esHashSha256 = (valor) => typeof valor === 'string' && /^[a-f0-9]{64}$/i.test(valor);

export const setHashedUserData = (hashes = {}) => {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  if (!ready()) return;

  const userData = {};
  for (const key of HASHED_KEYS) {
    if (esHashSha256(hashes[key])) userData[key] = hashes[key].toLowerCase();
  }

  if (Object.keys(userData).length === 0) return;
  window.fbq('init', PIXEL_ID, userData);
};

// Dispara el evento en el Pixel (navegador) y en la API de Conversiones (servidor)
// con el mismo event_id, para que Meta lo cuente una sola vez.
export const trackConversion = (eventName, data = {}, user = {}) => {
  const eventId = generateEventId(eventName.toLowerCase());
  if (!ready()) return eventId;

  if (user.email || user.telefono || user.nombre) setUserData(user);
  trackEvent(eventName, data, eventId);

  // La URL se toma ahora: el envío puede salir un instante después, cuando ya están las cookies del Pixel
  const evento = {
    event_name: eventName,
    event_id: eventId,
    event_source_url: window.location.href,
    currency: data.currency,
    value: data.value,
    content_name: data.content_name,
    content_ids: data.content_ids,
    content_type: data.content_type,
    email: user.email,
    telefono: user.telefono,
    nombre: user.nombre,
  };

  const enviar = (cookies) =>
    fetch('/.netlify/functions/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true, // permite que el envío termine aunque el usuario cambie de página
      body: JSON.stringify({ ...evento, ...cookies }),
    }).catch((err) => console.warn('Error al enviar evento CAPI:', err));

  try {
    // Con las cookies listas sale en el momento (importa cuando enseguida se redirige a Mercado Pago)
    if (readCookie('_fbp') || pixelSinCookies) enviar(getMetaCookies());
    else esperarCookiesMeta(enviar);
  } catch (err) {
    console.warn('Error al enviar evento CAPI:', err);
  }

  return eventId;
};
