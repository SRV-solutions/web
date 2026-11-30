import React, { useEffect, useState } from "react";
import Seo from "../Seo";
import { useSearchParams, Link } from "react-router-dom";
import { trackEvent, setHashedUserData, getMetaCookies } from "../../data/metaPixel";
import { CURSOS_GRABADOS, estaEnPreventa, nombreCurso } from "../../data/cursosGrabados";
import { cursosDePack } from "../../data/packs";
import Icono from "../Icono";
import { LuCircleCheck, LuCircleX, LuHourglass, LuInfo, LuLoaderCircle } from "react-icons/lu";

const MENSAJES = {
  approved: {
    icono: LuCircleCheck,
    color: "var(--verde-exito)",
    titulo: "¡Pago Confirmado con Éxito!",
    texto: "Hemos recibido tu pago correctamente. En los próximos minutos recibirás el acceso al material en tu Email.",
  },
  pending: {
    icono: LuHourglass,
    color: "var(--naranja-texto)",
    titulo: "Tu pago está pendiente",
    texto: "Apenas Mercado Pago lo acredite, te enviamos el acceso al material por Email automáticamente.",
  },
  rejected: {
    icono: LuCircleX,
    color: "var(--rojo-texto)",
    titulo: "El pago no se pudo completar",
    texto: "Mercado Pago rechazó la operación. Podés intentarlo de nuevo con otro medio de pago.",
  },
};

// Textos para los Intensivos de Verano (cursoKey="intensivo"): el acceso es a Discord y WhatsApp
const INTENSIVO = { ruta: "full-stack" };
const TEXTOS_INTENSIVO = {
  approved: "Tu lugar en los Intensivos de Verano 2027 está confirmado. En los próximos minutos te llega un mail con los accesos al Discord y a los grupos de WhatsApp.",
  pending: "Apenas Mercado Pago lo acredite, te enviamos por Email los accesos al Discord y a los grupos de WhatsApp automáticamente.",
  unknown: "Si ya pagaste, en los próximos minutos recibirás en tu Email los accesos al Discord y a los grupos de WhatsApp.",
};

// Cursos en preventa: el acceso a la carpeta de Drive llega al instante y las clases se suben en la fecha de lanzamiento
// yaHayClases: la carpeta ya tiene clases y se completa en esa fecha (SQL y Bases de Datos)
const textosPreventa = (fecha, yaHayClases) => yaHayClases ? ({
  approved: `Tu compra quedó al precio de preventa. En los próximos minutos te llega al Email el acceso a tu carpeta de Google Drive: ya vas a encontrar las clases dadas hasta hoy, y el ${fecha} el curso queda completo. Guardá ese mail.`,
  pending: `Apenas Mercado Pago lo acredite, te enviamos por Email el acceso a tu carpeta de Google Drive, con las clases que ya están. El curso queda completo el ${fecha}.`,
  unknown: `Si ya pagaste, en los próximos minutos recibirás en tu Email el acceso a tu carpeta de Google Drive, con las clases que ya están. El curso queda completo el ${fecha}.`,
}) : ({
  approved: `Tu lugar quedó reservado al precio de preventa. En los próximos minutos te llega al Email el acceso a tu carpeta de Google Drive, y el ${fecha} vas a encontrar ahí las clases. Guardá ese mail.`,
  pending: `Apenas Mercado Pago lo acredite, te enviamos por Email el acceso a tu carpeta de Google Drive. Las clases se habilitan ahí el ${fecha}.`,
  unknown: `Si ya pagaste, en los próximos minutos recibirás en tu Email el acceso a tu carpeta de Google Drive. Las clases se habilitan ahí el ${fecha}.`,
});

export default function GraciasCurso({ cursoKey }) {
  const esIntensivo = cursoKey === "intensivo";
  const curso = esIntensivo ? INTENSIVO : CURSOS_GRABADOS[cursoKey];
  const preventa = !esIntensivo && estaEnPreventa(curso);
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("payment_id");
  const [estado, setEstado] = useState(paymentId ? "loading" : "unknown");
  // Si el pago fue de un pack "Sumá a tu compra", se listan los cursos que incluye
  const [cursosPack, setCursosPack] = useState(null);

  useEffect(() => {
    if (!paymentId) return;
    let cancelado = false;

    // El servidor verifica el pago con Mercado Pago y envía el Purchase por CAPI.
    // El Pixel se dispara recién cuando el servidor confirma, con el mismo event_id.
    fetch("/.netlify/functions/confirmar-compra", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payment_id: paymentId, curso: cursoKey, ...getMetaCookies() }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (cancelado) return;

        if (data.status === "approved") {
          setCursosPack(cursosDePack(data.curso_pagado));
          // Evita repetir el Purchase si el usuario recarga la página. Si el servidor no manda event_id
          // (la compra es de hace días y ya se informó), tampoco se dispara acá.
          const storageKey = `srv_purchase_${paymentId}`;
          if (data.event_id && !localStorage.getItem(storageKey)) {
            // Mismas claves de coincidencia (ya hasheadas) que el Purchase que mandó el servidor
            setHashedUserData(data.user_data);
            trackEvent("Purchase", {
              content_name: data.content_name,
              content_ids: [data.content_id],
              content_type: "product",
              currency: data.currency,
              value: data.value,
            }, data.event_id);
            localStorage.setItem(storageKey, "1");
          }
          setEstado("approved");
        } else if (data.status === "pending" || data.status === "in_process") {
          setEstado("pending");
        } else if (data.status === "rejected" || data.status === "cancelled") {
          setEstado("rejected");
        } else {
          setEstado("unknown");
        }
      })
      .catch(() => !cancelado && setEstado("unknown"));

    return () => {
      cancelado = true;
    };
  }, [paymentId, cursoKey]);

  let mensaje = MENSAJES[estado] || {
    icono: estado === "loading" ? LuLoaderCircle : LuInfo,
    color: "var(--azul-texto)",
    titulo: estado === "loading" ? "Verificando tu pago..." : "Estamos procesando tu compra",
    texto: estado === "loading"
      ? "Esto tarda unos segundos."
      : "Si ya pagaste, en los próximos minutos recibirás el acceso al material en tu Email.",
  };
  if (esIntensivo && TEXTOS_INTENSIVO[estado]) {
    mensaje = { ...mensaje, texto: TEXTOS_INTENSIVO[estado] };
  }
  if (preventa) {
    const yaHayClases = Boolean(curso.preventa.yaHayClases);
    const textos = textosPreventa(curso.preventa.fechaTexto, yaHayClases);
    if (textos[estado]) {
      mensaje = { ...mensaje, titulo: estado === "approved" && !yaHayClases ? "¡Lugar reservado!" : mensaje.titulo, texto: textos[estado] };
    }
  }

  return (
    <div style={{ padding: "4rem 2rem", textAlign: "center", color: "var(--texto)", backgroundColor: "var(--fondo)", minHeight: "70vh" }}>
      <Seo title="¡Gracias por tu compra! | WEARESRV" description="Confirmación de compra en WEARESRV." path={`/${curso.ruta}/gracias`} noindex />
      <div style={{ fontSize: "3rem", lineHeight: 1, color: mensaje.color }}>
        <Icono de={mensaje.icono} />
      </div>
      <h1 style={{ fontSize: "2rem", marginTop: "1rem" }}>{mensaje.titulo}</h1>
      <p style={{ fontSize: "1.1rem", color: "var(--texto-2)", maxWidth: "600px", margin: "1rem auto" }}>
        {mensaje.texto}
      </p>
      {cursosPack && (
        <p style={{ fontSize: "1rem", color: "var(--azul-suave)", maxWidth: "600px", margin: "0 auto 1rem" }}>
          Tu compra incluye <strong style={{ color: "var(--texto)" }}>{cursosPack.map(nombreCurso).join(" + ")}</strong>.
          Te llega un solo mail con el acceso a la carpeta de cada curso
          {cursosPack
            .filter((c) => estaEnPreventa(c))
            .map((c) => ` (las clases de ${nombreCurso(c)} se habilitan el ${c.preventa.fechaTexto}; las demás ya están)`)
            .join("")}
          .
        </p>
      )}
      <div style={{ background: "var(--superficie)", border: "1px solid var(--azul)", padding: "1.5rem", borderRadius: "8px", display: "inline-block", marginTop: "1.5rem" }}>
        <p style={{ margin: 0, color: "var(--naranja-texto)", fontWeight: "bold" }}>N° de Transacción: {paymentId || "Procesando..."}</p>
        <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.9rem", color: "var(--texto-3)" }}>
          Revisa también tu bandeja de Spam o Promociones.
        </p>
      </div>
      <div style={{ marginTop: "2rem" }}>
        {estado === "rejected" ? (
          <Link to={`/${curso.ruta}/inscripcion`} style={{ color: "var(--azul-texto)", textDecoration: "underline" }}>Volver a intentar el pago</Link>
        ) : (
          <Link to="/" style={{ color: "var(--azul-texto)", textDecoration: "underline" }}>Volver al inicio</Link>
        )}
      </div>
    </div>
  );
}
