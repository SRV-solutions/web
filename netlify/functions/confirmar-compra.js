import { getCurso, webhookCursosUrl, claveDeReferencia, pagoCorrespondeA } from "../lib/cursos.js";
import { planDesdeReferencia } from "../lib/intensivos.js";
import { sendMetaEvent, hashedUserData } from "../lib/metaCapi.js";
import { SITE_URL, json, isAllowedOrigin, parseBody } from "../lib/http.js";

// Respaldo de la notificación de Mercado Pago: le avisa al Apps Script de cursos que este pago
// está aprobado, por si el webhook de MP no llegó o falló. El Apps Script vuelve a consultar el pago
// a MP y no da acceso dos veces (lock + antiduplicados en la hoja), así que avisar de más no hace daño.
async function avisarAppsScript(paymentId) {
  const url = webhookCursosUrl();
  if (!url) return;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment", data: { id: paymentId } }),
      signal: controller.signal,
    });
    console.log(`Apps Script cursos (pago ${paymentId}): HTTP ${res.status} ${(await res.text()).slice(0, 100)}`);
  } catch (error) {
    // Timeout o error de red: el Apps Script igual puede terminar de procesar, y MP reintenta su webhook
    console.error(`Apps Script cursos (pago ${paymentId}):`, error.name === "AbortError" ? "timeout" : error);
  } finally {
    clearTimeout(timer);
  }
}

// Plazo para informar el Purchase a Meta: una hora menos que las 48 que dura su deduplicación
const PLAZO_PURCHASE_MS = 47 * 60 * 60 * 1000;

const textoODefault = (valor) => (typeof valor === "string" && valor.trim() ? valor.trim() : undefined);

// La página de "gracias" llama a esta función con el payment_id que devuelve Mercado Pago.
// Acá se verifica el pago real contra la API de MP y, si está aprobado, se envía el Purchase
// a Meta por CAPI. El navegador dispara el Pixel con el mismo event_id solo si esto confirma,
// así Meta deduplica y nadie puede inventar una compra cambiando la URL.
export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return json(405, { error: "Method Not Allowed" });
  }

  if (!isAllowedOrigin(event)) {
    return json(403, { error: "Origen no permitido" });
  }

  const { payment_id, curso: cursoKey, fbp, fbc } = parseBody(event);
  // "intensivo" = Intensivos de Verano (Frontend / Backend / Fullstack); el plan sale del pago
  const esIntensivo = cursoKey === "intensivo";
  const curso = esIntensivo ? null : getCurso(cursoKey);
  const paymentId = String(payment_id || "");

  // El ID debe ser numérico: evita inyectar rutas en la URL de la API
  if ((!esIntensivo && !curso) || !/^\d{1,20}$/.test(paymentId)) {
    return json(400, { status: "invalid" });
  }

  try {
    const response = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { Authorization: `Bearer ${process.env.MP_ACCESS_TOKEN}` },
    });

    if (!response.ok) {
      return json(404, { status: "not_found" });
    }

    const payment = await response.json();

    // El pago tiene que pertenecer a este curso (o a una suma que lo incluye)
    const ref = String(payment.external_reference || "");
    let producto;
    // Clave de lo que realmente se pagó (el curso, o un combo "Sumá a tu compra" que lo incluye)
    let cursoPagado = cursoKey;

    if (esIntensivo) {
      const plan = planDesdeReferencia(ref);
      if (!plan) {
        return json(404, { status: "not_found" });
      }
      producto = { itemId: plan.itemId, contentName: plan.titulo, precio: plan.precio, ruta: "full-stack" };
    } else {
      const pagadoKey = claveDeReferencia(ref);
      const pagado = pagoCorrespondeA(pagadoKey, cursoKey) ? getCurso(pagadoKey) : null;
      // Respaldo: pagos viejos sin external_reference, identificados por el ítem
      const items = (payment.additional_info && payment.additional_info.items) || [];
      const esDeEsteCurso = Boolean(pagado) || items.some((item) => String(item.id) === curso.itemId);

      if (!esDeEsteCurso) {
        return json(404, { status: "not_found" });
      }
      producto = pagado || curso;
      if (pagado) cursoPagado = pagadoKey;
    }

    if (payment.status !== "approved") {
      // pending / in_process / rejected: la página muestra el estado, sin Purchase
      return json(200, { status: payment.status });
    }

    const value = Number(payment.transaction_amount) || producto.precio;
    const currency = payment.currency_id || "ARS";
    // Mismo event_id que usa el webhook (appscript-cursos.gs): Meta cuenta una sola compra
    const eventId = `purchase_${paymentId}`;
    const payer = payment.payer || {};
    const metadata = payment.metadata || {};
    // Mercado Pago no siempre devuelve el teléfono y el nombre del pagador: en los intensivos se completa
    // con lo que la persona cargó en el formulario de inscripción (queda en el metadata del pago)
    const telefono = payer.phone && payer.phone.number
      ? `${payer.phone.area_code || ""}${payer.phone.number}`
      : textoODefault(metadata.telefono);
    const email = payer.email || textoODefault(metadata.email);
    const nombre = payer.first_name || textoODefault(metadata.nombre);

    // Los intensivos tienen su propio Apps Script (lo avisa la notification_url de inscripcion-intensivo)
    const respaldoAcceso = esIntensivo ? Promise.resolve() : avisarAppsScript(paymentId);

    // Meta junta los eventos con el mismo event_id solo si llegan con menos de 48 horas de diferencia.
    // Si alguien vuelve a abrir esta página días después (una pestaña que quedó en el celular), la compra
    // ya se informó: mandarla de nuevo la contaría dos veces. Pasado ese plazo no se envía nada a Meta.
    const aprobadoEn = Date.parse(payment.date_approved || payment.date_created || "") || Date.now();
    const informarAMeta = Date.now() - aprobadoEn < PLAZO_PURCHASE_MS;

    if (informarAMeta) {
      await sendMetaEvent(event, {
        eventName: "Purchase",
        eventId,
        // Mismo momento que informa el webhook: cuando se aprobó el pago
        eventTime: aprobadoEn / 1000,
        // La página de gracias en la que está el comprador (la del curso, aunque haya pagado un combo)
        eventSourceUrl: `${SITE_URL}/${esIntensivo ? producto.ruta : curso.ruta}/gracias`,
        email,
        telefono,
        nombre,
        // Cookies del navegador; si no llegan, las que se guardaron al crear la preferencia
        fbp: fbp || metadata.fbp,
        fbc: fbc || metadata.fbc,
        clientIp: metadata.client_ip,
        userAgent: metadata.user_agent,
        customData: {
          currency,
          value,
          content_name: producto.contentName,
          content_ids: [producto.itemId],
          content_type: "product",
          order_id: paymentId,
        },
      });
    }
    await respaldoAcceso;

    return json(200, {
      status: "approved",
      // Sin event_id la página de gracias no dispara el Purchase del Pixel
      event_id: informarAMeta ? eventId : undefined,
      value,
      currency,
      content_name: producto.contentName,
      content_id: producto.itemId,
      // Clave de lo pagado: si es un combo, la página de gracias lista los cursos que incluye
      curso_pagado: cursoPagado,
      // Solo hashes SHA-256 (nunca el dato en claro): el Pixel los manda como advanced matching
      // en el Purchase del navegador, igual que el evento de servidor de arriba.
      user_data: informarAMeta ? hashedUserData({ email, telefono, nombre }) : undefined,
    });
  } catch (error) {
    console.error("Error confirmando compra:", error);
    return json(500, { status: "error" });
  }
}
