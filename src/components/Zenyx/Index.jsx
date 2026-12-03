import { useState } from "react";
import { Link } from "react-router-dom";
import { LazyMotion, MotionConfig, domAnimation, m } from "framer-motion";
import { LuShieldCheck } from "react-icons/lu";
import styles from "./style.module.css";
import Seo from "../Seo";
import Icono from "../Icono";
import { LEGAL, whatsappLink } from "../../data/legal";
import { trackConversion, trackEvent } from "../../data/metaPixel";
import Calculadora from "./Calculadora";
import {
  APPS,
  FAQ,
  FUENTES_PROBLEMA,
  FUNCIONES,
  FUNDADORES,
  INQUILINOS,
  PASOS,
  PLAN_HOGAR,
  PRECIOS,
  PRESTADORES,
  PROBLEMA,
  PROPIETARIOS,
  SECCIONES,
  SEGURIDAD,
  pesos,
} from "./contenido";

// Página de producto de Zenyx (plataforma para inmobiliarias). El contenido sale de Desktop/Zenyx/web/WEB.md y está
// en ./contenido.js. Las pantallas (public/zenyx-pantallas) son de ejemplo y muestran «Arroyo del Monte», una inmobiliaria
// inventada. El pedido de demo llega por mail (netlify/functions/zenyx.js, con Resend); si no sale, la página
// ofrece mandarlo por WhatsApp.
const WHATSAPP_DEMO = whatsappLink("Hola, quiero una demo de Zenyx para mi inmobiliaria");
const SALTO = String.fromCharCode(10);

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Zenyx",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    url: "https://wearesrv.com/zenyx",
    description:
      "Plataforma para inmobiliarias: ventas y portales, contratos, ajustes por índice, cobranza, liquidaciones, reclamos con prestadores verificados y WhatsApp, email y chat en una sola bandeja. Con una app para el inquilino, el propietario y el prestador.",
    publisher: { "@id": "https://wearesrv.com/#organization" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  },
];

// Clic en un botón de WhatsApp: evento de Meta (trackEvent solo manda desde wearesrv.com) y de Tag Manager
const medirContacto = () => {
  trackEvent("Contact", { content_name: "Zenyx" });
  window.dataLayer?.push({ event: "zenyx_whatsapp_click" });
};

// Entrada suave de textos y tarjetas la primera vez que se ven
const aparecer = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: "easeOut" },
};
const aparecerEn = (i) => ({ ...aparecer, transition: { ...aparecer.transition, delay: i * 0.07 } });

// Pantalla de escritorio dentro de una ventana de navegador
function Pantalla({ nombre, alt, cargarYa = false }) {
  return (
    <figure className={styles.ventana}>
      <div className={styles.ventanaBarra} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <img
        src={`/zenyx-pantallas/${nombre}.webp`}
        width="1600"
        height="1000"
        alt={alt}
        loading={cargarYa ? "eager" : "lazy"}
        decoding="async"
      />
    </figure>
  );
}

function Telefono({ nombre, alt, cargarYa = false }) {
  return (
    <img
      className={styles.telefono}
      src={`/zenyx-pantallas/${nombre}.webp`}
      width="640"
      height="1385"
      alt={alt}
      loading={cargarYa ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

const Puntos = ({ items }) => (
  <ul className={styles.features}>
    {items.map((punto) => (
      <li key={punto}>{punto}</li>
    ))}
  </ul>
);

const PEDIDOS = [
  { id: "demo", texto: "Una demo", frase: "una demo de Zenyx" },
  { id: "socio", texto: "Ser socio fundador", frase: "postularme como socio fundador de Zenyx" },
];

const MENSAJE_CAMPO = {
  nombre: "Revisá tu nombre.",
  inmobiliaria: "Revisá el nombre de la inmobiliaria.",
  celular: "Revisá el celular: con característica, por ejemplo 11 2345-6789.",
  email: "Revisá el email.",
};

// Solo números enteros, para la cantidad de contratos y de sucursales
const soloNumeros = (texto) => texto.replace(/\D/g, "").slice(0, 6);

function FormularioDemo({ pedido, setPedido }) {
  const [datos, setDatos] = useState({
    nombre: "",
    inmobiliaria: "",
    cargo: "",
    celular: "",
    email: "",
    contratos: "",
    sucursales: "",
    sistema: "",
    comentario: "",
  });
  const [empresa, setEmpresa] = useState("");
  // null | "enviando" | "listo" | { error, whatsapp }
  const [estado, setEstado] = useState(null);

  const cambiar = (campo, limpiar = (v) => v) => (e) => setDatos((d) => ({ ...d, [campo]: limpiar(e.target.value) }));

  // Si el mail no sale, el mismo pedido queda listo para mandarlo por WhatsApp
  const linkWhatsapp = () => {
    const frase = PEDIDOS.find((p) => p.id === pedido).frase;
    const lineas = [
      `Hola, soy ${datos.nombre.trim()}${datos.cargo.trim() ? ` (${datos.cargo.trim()})` : ""}, de ${datos.inmobiliaria.trim()}.`,
      `Quiero ${frase}.`,
      datos.contratos ? `Administramos ${datos.contratos} contratos.` : "",
      datos.sucursales ? `Tenemos ${datos.sucursales} sucursales.` : "",
      datos.sistema.trim() ? `Hoy usamos: ${datos.sistema.trim()}.` : "",
    ].filter(Boolean);
    return whatsappLink(lineas.join(SALTO));
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (estado === "enviando") return;
    setEstado("enviando");
    try {
      const res = await fetch("/api/zenyx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, pedido, empresa }),
      });
      if (res.ok) {
        // Conversión para Meta, sin datos personales (en local y en los deploy previews no manda nada)
        trackConversion("Lead", { content_name: "Zenyx" });
        window.dataLayer?.push({ event: "zenyx_demo_submit" });
        setEstado("listo");
        return;
      }
      const respuesta = await res.json().catch(() => ({}));
      setEstado({ error: MENSAJE_CAMPO[respuesta.campo] ?? null, whatsapp: linkWhatsapp() });
    } catch {
      setEstado({ error: null, whatsapp: linkWhatsapp() });
    }
  };

  if (estado === "listo") {
    return (
      <div className={styles.formulario}>
        <p className={styles.formListo} role="status">
          ¡Listo, {datos.nombre.trim().split(" ")[0]}! Recibimos tu pedido y te mandamos un mail de confirmación a{" "}
          {datos.email.trim()}. Te escribimos en menos de un día hábil. ¿Preferís hablar ya?{" "}
          <a href={linkWhatsapp()} target="_blank" rel="noopener noreferrer" onClick={medirContacto}>
            Escribinos por WhatsApp
          </a>
          .
        </p>
      </div>
    );
  }

  return (
    <form className={styles.formulario} onSubmit={enviar}>
      {/* Trampa para bots: una persona no ve ni completa este campo */}
      <label className={styles.trampa} aria-hidden="true">
        Empresa
        <input type="text" tabIndex={-1} autoComplete="off" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
      </label>

      <fieldset className={styles.grupo}>
        <legend>¿Qué querés?</legend>
        <div className={styles.chips}>
          {PEDIDOS.map((p) => (
            <label key={p.id} className={styles.chip}>
              <input type="radio" name="pedido" value={p.id} checked={pedido === p.id} onChange={() => setPedido(p.id)} />
              <span>{p.texto}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className={styles.campos}>
        <label className={styles.campo}>
          <span>Tu nombre</span>
          <input type="text" value={datos.nombre} onChange={cambiar("nombre")} autoComplete="name" maxLength={80} required />
        </label>
        <label className={styles.campo}>
          <span>Inmobiliaria</span>
          <input
            type="text"
            value={datos.inmobiliaria}
            onChange={cambiar("inmobiliaria")}
            autoComplete="organization"
            maxLength={120}
            required
          />
        </label>
        <label className={styles.campo}>
          <span>
            Cargo <small>(opcional)</small>
          </span>
          <input type="text" value={datos.cargo} onChange={cambiar("cargo")} autoComplete="organization-title" maxLength={80} />
        </label>
        <label className={styles.campo}>
          <span>Celular o WhatsApp</span>
          <input
            type="tel"
            value={datos.celular}
            onChange={cambiar("celular")}
            autoComplete="tel"
            inputMode="tel"
            maxLength={25}
            required
          />
        </label>
        <label className={`${styles.campo} ${styles.campoAncho}`}>
          <span>Email</span>
          <input type="email" value={datos.email} onChange={cambiar("email")} autoComplete="email" maxLength={120} required />
        </label>
        <label className={styles.campo}>
          <span>
            Contratos de alquiler <small>(opcional)</small>
          </span>
          <input type="text" inputMode="numeric" value={datos.contratos} onChange={cambiar("contratos", soloNumeros)} />
        </label>
        <label className={styles.campo}>
          <span>
            Sucursales <small>(opcional)</small>
          </span>
          <input type="text" inputMode="numeric" value={datos.sucursales} onChange={cambiar("sucursales", soloNumeros)} />
        </label>
        <label className={`${styles.campo} ${styles.campoAncho}`}>
          <span>
            ¿Qué sistema usan hoy? <small>(opcional)</small>
          </span>
          <input
            type="text"
            value={datos.sistema}
            onChange={cambiar("sistema")}
            placeholder="Un sistema, planillas, WhatsApp…"
            maxLength={120}
          />
        </label>
        <label className={`${styles.campo} ${styles.campoAncho}`}>
          <span>
            Comentario <small>(opcional)</small>
          </span>
          <textarea value={datos.comentario} onChange={cambiar("comentario")} rows={3} maxLength={600} />
        </label>
      </div>

      <button type="submit" className={styles.btnPrimary} disabled={estado === "enviando"}>
        {estado === "enviando" ? "Enviando…" : "Enviar pedido →"}
      </button>
      <p className={styles.formNota}>
        Te llega un mail de confirmación y te escribimos en menos de un día hábil. Usamos tus datos solo para responderte.
      </p>
      {estado?.whatsapp && (
        <p className={styles.formError} role="alert">
          {estado.error ?? "No pudimos enviar el pedido."}{" "}
          {!estado.error && (
            <>
              Mandalo por{" "}
              <a href={estado.whatsapp} target="_blank" rel="noopener noreferrer" onClick={medirContacto}>
                WhatsApp
              </a>{" "}
              y te respondemos por ahí.
            </>
          )}
        </p>
      )}
    </form>
  );
}

// Ejemplo de liquidación al propietario: el cargo de Zenyx frente a la comisión de administración
function Liquidacion() {
  const alquiler = PRECIOS.alquilerEjemplo;
  const comision = Math.round(alquiler * PRECIOS.comisionEjemplo);
  const porcentaje = ((PRECIOS.porContrato / alquiler) * 100).toLocaleString("es-AR", { maximumFractionDigits: 2 });
  return (
    <div className={styles.liquidacion}>
      <p className={styles.liquidacionTitulo}>Ejemplo de liquidación</p>
      <dl>
        <div>
          <dt>Alquiler cobrado</dt>
          <dd>{pesos(alquiler)}</dd>
        </div>
        <div>
          <dt>Administración ({Math.round(PRECIOS.comisionEjemplo * 100)}%)</dt>
          <dd>− {pesos(comision)}</dd>
        </div>
        <div>
          <dt>Zenyx</dt>
          <dd>− {pesos(PRECIOS.porContrato)}</dd>
        </div>
        <div className={styles.liquidacionTotal}>
          <dt>Recibe el propietario</dt>
          <dd>{pesos(alquiler - comision - PRECIOS.porContrato)}</dd>
        </div>
      </dl>
      <p className={styles.liquidacionNota}>
        Zenyx es el {porcentaje}% de este alquiler, contra una comisión de administración que en el mercado va del 4% al
        10%.
      </p>
    </div>
  );
}

export default function Zenyx() {
  const [pedido, setPedido] = useState("demo");

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className={styles.page}>
          <Seo pagina="/zenyx" jsonLd={JSON_LD} />

          {/* Hero: el fondo ocupa todo el ancho y el contenido queda centrado */}
          <div className={styles.heroFondo}>
            <section className={styles.hero}>
              <m.div
                className={styles.heroTexto}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
              >
                <div className={styles.marca}>
                  <img src="/zenyx-icon.svg" width="44" height="44" alt="" />
                  <span>Zenyx</span>
                </div>
                <div className={styles.badge}>Para inmobiliarias</div>
                <h1 className={styles.heroTitle}>
                  Toda la inmobiliaria, <span className={styles.blue}>en una sola app</span>
                  <span className={styles.orange}>.</span>
                </h1>
                <p className={styles.heroSubtitle}>
                  Ventas, portales, sitio web, alquileres, cobranza, reclamos y WhatsApp. Una app para el equipo, los
                  inquilinos, los propietarios y los prestadores, con el nombre de tu inmobiliaria adelante.
                </p>
                <div className={styles.acciones}>
                  <a href="#demo" className={styles.btnPrimary}>
                    Pedí una demo
                  </a>
                  <a href="#funciones" className={styles.btnSecondary}>
                    Ver cómo funciona
                  </a>
                </div>
                <p className={styles.lista}>
                  <span className={styles.punto} aria-hidden="true" />
                  <span>
                    Lista para usar. Las primeras inmobiliarias entran con <strong>3 meses sin cargo</strong>.{" "}
                    <a href="#socios">Ver beneficios de socio fundador</a>.
                  </span>
                </p>
              </m.div>
              <m.div
                className={styles.heroVisual}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
              >
                <div className={styles.heroPantallas}>
                  <Pantalla
                    nombre="d-hoy"
                    alt="Pantalla «Hoy» de Zenyx: lo cobrado en el mes, la mora, los reclamos abiertos, los ajustes de la semana y los pagos para confirmar"
                    cargarYa
                  />
                  <Telefono
                    nombre="p-inicio"
                    alt="App del inquilino: el total del mes con el detalle del alquiler, las expensas y el botón para pagar"
                    cargarYa
                  />
                </div>
                <p className={styles.pieVisual}>
                  Pantallas de ejemplo: la inmobiliaria, las personas y los montos son inventados.
                </p>
              </m.div>
            </section>
            <nav className={styles.indice} aria-label="En esta página">
              {SECCIONES.map((s) => (
                <a key={s.id} href={`#${s.id}`}>
                  {s.texto}
                </a>
              ))}
            </nav>
          </div>

          {/* El problema */}
          <section className={styles.seccion}>
            <m.div {...aparecer}>
              <span className={styles.etiqueta}>El problema</span>
              <h2 className={styles.titulo}>
                Alquilar hoy es caro, confuso <span className={styles.orange}>y se resuelve por WhatsApp.</span>
              </h2>
            </m.div>
            <div className={styles.problema}>
              {PROBLEMA.map((p, i) => (
                <m.div key={p.quien} className={styles.problemaTarjeta} {...aparecerEn(i)}>
                  <h3>
                    <Icono de={p.icono} /> {p.quien}
                  </h3>
                  {p.texto && <p className={styles.problemaTexto}>{p.texto}</p>}
                  {p.datos.map((d) => (
                    <p key={d.numero} className={styles.dato}>
                      <strong>{d.numero}</strong> {d.texto}
                    </p>
                  ))}
                </m.div>
              ))}
            </div>
            <p className={styles.fuentes}>{FUENTES_PROBLEMA}</p>
          </section>

          {/* Las cuatro apps */}
          <section className={styles.seccion}>
            <m.div {...aparecer}>
              <span className={styles.etiqueta}>La solución</span>
              <h2 className={styles.titulo}>
                Una plataforma, <span className={styles.blue}>cuatro apps.</span>
              </h2>
              <p className={styles.bajada}>
                Cada persona ve solo lo suyo. Todo queda registrado: quién pagó, quién aprobó y quién arregló.
              </p>
            </m.div>
            <ul className={styles.apps}>
              {APPS.map((a, i) => (
                <m.li key={a.titulo} className={styles.app} {...aparecerEn(i)}>
                  <span className={styles.appIcono}>
                    <Icono de={a.icono} />
                  </span>
                  <h3>{a.titulo}</h3>
                  <Puntos items={a.puntos} />
                </m.li>
              ))}
            </ul>
          </section>

          {/* Funciones de la inmobiliaria, una por bloque */}
          <div className={styles.bloques} id="funciones">
            {FUNCIONES.map((f, i) => (
              <section key={f.id} id={f.id} className={`${styles.bloque} ${i % 2 ? styles.bloqueInvertido : ""}`}>
                <m.div className={styles.bloqueTexto} {...aparecer}>
                  <span className={styles.etiqueta}>{f.etiqueta}</span>
                  <h2>{f.titulo}</h2>
                  <Puntos items={f.puntos} />
                  {f.nota && <p className={styles.notaChica}>{f.nota}</p>}
                </m.div>
                <m.div className={styles.bloqueVisual} {...aparecer}>
                  <Pantalla nombre={f.pantalla} alt={f.alt} />
                </m.div>
              </section>
            ))}
          </div>

          {/* Inquilinos */}
          <section className={`${styles.seccion} ${styles.parte}`} id="inquilinos">
            <m.div className={styles.parteTexto} {...aparecer}>
              <span className={styles.etiqueta}>App del inquilino</span>
              <h2 className={styles.titulo}>Cuánto debe, por qué, y pagar en un toque.</h2>
              <Puntos items={INQUILINOS} />
              <p className={styles.destacado}>
                <strong>Para el inquilino no tiene costo extra.</strong> En los alquileres de vivienda no se le cobra nada
                (en CABA, Ley 5.859). La usa desde el celular o la compu, y próximamente también desde App Store y Google Play.
              </p>
            </m.div>
            <m.div className={styles.telefonos} {...aparecer}>
              <Telefono
                nombre="p-pagar"
                alt="App del inquilino: elegir cómo pagar, por transferencia con el alias y el comprobante o con Mercado Pago"
              />
              <Telefono
                nombre="p-reclamo"
                alt="App del inquilino: un reclamo por una pérdida, con fotos y cada etapa hasta el plomero agendado"
              />
            </m.div>
          </section>

          {/* Chat y Plan Hogar */}
          <section className={`${styles.seccion} ${styles.parte} ${styles.parteInvertida}`} id="plan-hogar">
            <m.div className={styles.parteTexto} {...aparecer}>
              <span className={styles.etiqueta}>Chat y Plan Hogar</span>
              <h2 className={styles.titulo}>Una inmobiliaria que responde, y una casa cubierta.</h2>
              <p className={styles.bajada}>
                El chat con la inmobiliaria está dentro de la app, con el detalle de cada aumento. Y el inquilino que
                quiere puede sumar el <strong>Plan Hogar</strong>, por {pesos(PRECIOS.planHogar)} por mes:
              </p>
              <Puntos items={PLAN_HOGAR} />
              <p className={styles.destacado}>
                <strong>La inmobiliaria gana el {Math.round(PRECIOS.parteInmobiliaria * 100)}%</strong> de cada Plan
                Hogar que contraten sus inquilinos.
              </p>
            </m.div>
            <m.div className={styles.telefonos} {...aparecer}>
              <Telefono
                nombre="p-chat"
                alt="Chat del inquilino con la inmobiliaria: el aviso del ajuste por ICL con la cuenta y el comprobante enviado"
              />
              <Telefono nombre="p-hogar" alt="Plan Hogar en la app del inquilino: qué incluye y cuánto cuesta por mes" />
            </m.div>
          </section>

          {/* Propietarios */}
          <section className={`${styles.seccion} ${styles.parte}`} id="propietarios">
            <m.div className={styles.parteTexto} {...aparecer}>
              <span className={styles.etiqueta}>App del propietario</span>
              <h2 className={styles.titulo}>El dueño, tranquilo. Sin llamar para preguntar «¿pagó?».</h2>
              <Puntos items={PROPIETARIOS} />
              <h3 className={styles.subtitulo}>¿Por qué paga {pesos(PRECIOS.porContrato)}?</h3>
              <p className={styles.bajada}>
                Es parte del servicio de administración y se descuenta de su liquidación. Ideal para los propietarios
                inversores que viven afuera o tienen varias unidades.
              </p>
              <Liquidacion />
            </m.div>
            <m.div className={styles.telefonos} {...aparecer}>
              <Telefono
                nombre="p-propietario"
                alt="App del propietario: la liquidación del mes, un presupuesto para aprobar y el estado de cada propiedad"
              />
            </m.div>
          </section>

          {/* Prestadores */}
          <section className={`${styles.seccion} ${styles.parte} ${styles.parteInvertida}`} id="prestadores">
            <m.div className={styles.parteTexto} {...aparecer}>
              <span className={styles.etiqueta}>Red de oficios Constelación</span>
              <h2 className={styles.titulo}>El técnico, organizado. El reclamo, resuelto.</h2>
              <p className={styles.bajada}>
                Plomeros, gasistas, electricistas y fumigadores con matrícula y calificaciones, a precio de red. Cada uno
                tiene su app:
              </p>
              <Puntos items={PRESTADORES} />
            </m.div>
            <m.div className={styles.telefonos} {...aparecer}>
              <Telefono
                nombre="p-prestador"
                alt="App del prestador: los trabajos del día con la dirección, el botón «Llegué» y las fotos"
              />
            </m.div>
          </section>

          {/* Precios */}
          <section className={styles.seccion} id="precios">
            <m.div {...aparecer}>
              <span className={styles.etiqueta}>Precio</span>
              <h2 className={styles.titulo}>
                A la inmobiliaria <span className={styles.green}>no le cuesta nada.</span>
              </h2>
            </m.div>
            <div className={styles.precios}>
              <m.div className={styles.precioPrincipal} {...aparecer}>
                <p className={styles.precioMonto}>
                  {pesos(PRECIOS.porContrato)} <small>por contrato por mes</small>
                </p>
                <p className={styles.precioCero}>
                  <strong>$ 0</strong> para la inmobiliaria
                </p>
                <Puntos
                  items={[
                    "Se descuenta del alquiler, en la liquidación al propietario.",
                    "Todas las apps incluidas: inmobiliaria, inquilino, propietario y prestador.",
                    "Sin costo de alta y sin mínimo de contratos.",
                  ]}
                />
                <a href="#demo" className={styles.btnPrimary}>
                  Pedí una demo
                </a>
              </m.div>
              <div className={styles.opcionales}>
                <m.div className={styles.opcional} {...aparecerEn(1)}>
                  <span className={styles.opcionalEtiqueta}>Opcional para la inmobiliaria</span>
                  <h3>Ventas, portales y sitio web</h3>
                  <p>
                    <strong>{pesos(PRECIOS.ventasPorSucursal)}</strong> por sucursal por mes. Con el sitio web con la
                    marca de la inmobiliaria.
                  </p>
                </m.div>
                <m.div className={styles.opcional} {...aparecerEn(2)}>
                  <span className={styles.opcionalEtiqueta}>Opcional para el inquilino</span>
                  <h3>Plan Hogar</h3>
                  <p>
                    <strong>{pesos(PRECIOS.planHogar)}</strong> por mes. La inmobiliaria recibe el{" "}
                    {Math.round(PRECIOS.parteInmobiliaria * 100)}%.
                  </p>
                </m.div>
                <p className={styles.notaChica}>
                  ¿Por qué por contrato? Es la unidad real: un contrato puede tener dos inquilinos o tres dueños, y un dueño
                  puede tener cinco propiedades. En los alquileres comerciales se puede pactar que lo pague el inquilino.
                  Precios en pesos, con ajuste trimestral por IPC.
                </p>
              </div>
            </div>
            <Calculadora onContacto={medirContacto} />
          </section>

          {/* Seguridad */}
          <section className={styles.seccion} id="seguridad">
            <m.div {...aparecer}>
              <span className={styles.etiqueta}>Tecnología y seguridad</span>
              <h2 className={styles.titulo}>Hecho por el equipo de Sentryx y Event Box.</h2>
              <p className={styles.bajada}>
                Los mismos cuidados que usamos con los datos de los colegios y de las empresas de eventos.
              </p>
            </m.div>
            <div className={styles.tarjetas}>
              {SEGURIDAD.map((s, i) => (
                <m.div key={s.titulo} className={styles.tarjeta} {...aparecerEn(i)}>
                  <span className={styles.tarjetaIcono}>
                    <Icono de={s.icono} />
                  </span>
                  <h3>{s.titulo}</h3>
                  <p>{s.texto}</p>
                </m.div>
              ))}
            </div>
          </section>

          {/* Socios fundadores y cómo empezamos */}
          <section className={styles.seccion} id="socios">
            <div className={styles.fundadores}>
              <m.div {...aparecer}>
                <span className={styles.etiqueta}>Socios fundadores</span>
                <h2 className={styles.titulo}>
                  Las primeras inmobiliarias <span className={styles.orange}>entran con 3 meses sin cargo.</span>
                </h2>
                <p className={styles.bajada}>
                  Zenyx ya está lista. Las primeras inmobiliarias que se sumen son socios fundadores y reciben:
                </p>
                <ul className={styles.beneficios}>
                  {FUNDADORES.map((b) => (
                    <li key={b.texto}>
                      <Icono de={b.icono} /> {b.texto}
                    </li>
                  ))}
                </ul>
                <a href="#demo" className={styles.btnPrimary} onClick={() => setPedido("socio")}>
                  Postular a mi inmobiliaria
                </a>
              </m.div>
              <div>
                <h3 className={styles.subtitulo}>Cómo empezamos, sin cortar nada</h3>
                <ol className={styles.pasos}>
                  {PASOS.map((p, i) => (
                    <m.li key={p.titulo} {...aparecerEn(i)}>
                      <span className={styles.pasoIcono}>
                        <Icono de={p.icono} />
                      </span>
                      <span>
                        <span className={styles.pasoNumero}>{i === 0 ? "Primero" : `Etapa ${i}`}</span>
                        <strong>{p.titulo}</strong>
                        <small>{p.texto}</small>
                      </span>
                    </m.li>
                  ))}
                </ol>
                <p className={styles.notaChica}>Las fechas de cada etapa se acuerdan en el relevamiento.</p>
              </div>
            </div>
          </section>

          {/* Preguntas frecuentes: las mismas del JSON-LD FAQPage */}
          <section className={styles.seccion} id="preguntas">
            <h2 className={`${styles.titulo} ${styles.tituloFaq}`}>Preguntas frecuentes</h2>
            <div className={styles.faq}>
              {FAQ.map((f) => (
                <details key={f.q} className={styles.faqItem}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Pedido de demo o de socio fundador */}
          <section className={styles.seccion} id="demo">
            <div className={styles.demo}>
              <m.div className={styles.demoTexto} {...aparecer}>
                <h2 className={styles.titulo}>
                  ¿Te mostramos Zenyx <span className={styles.orange}>en 30 minutos?</span>
                </h2>
                <p className={styles.bajada}>
                  Contanos de tu inmobiliaria y te mostramos la app funcionando. Te respondemos en menos de un día hábil.
                </p>
                <p className={styles.contacto}>
                  <a href={WHATSAPP_DEMO} target="_blank" rel="noopener noreferrer" onClick={medirContacto}>
                    WhatsApp {LEGAL.whatsapp}
                  </a>{" "}
                  · <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
                </p>
                <p className={styles.seguro}>
                  <Icono de={LuShieldCheck} /> La plata de los alquileres va directo a la cuenta de la inmobiliaria.
                </p>
              </m.div>
              <FormularioDemo pedido={pedido} setPedido={setPedido} />
            </div>
          </section>

          <section className={styles.backSection}>
            <Link to="/" className={styles.backLink}>
              ← Volver al inicio
            </Link>
            <p className={styles.hermanos}>
              Zenyx es de SRV, como <Link to="/sentryx">Sentryx</Link>, <Link to="/eventbox">Event Box</Link> y{" "}
              <Link to="/gestioncoop">GestiónCoop</Link>.
            </p>
          </section>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
