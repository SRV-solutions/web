import { useState } from "react";
import { Link } from "react-router-dom";
import styles from "./style.module.css";
import Seo from "../Seo";
import Icono from "../Icono";
import { LEGAL, whatsappLink } from "../../data/legal";
import { trackConversion, trackEvent } from "../../data/metaPixel";
import Calculadora from "./Calculadora";
import Etiqueta from "./Etiqueta";
import { CUIDADOS, FAQ, FUNCIONES, MODULOS, PASOS, PROBLEMA, RECORRIDO, SECCIONES, WEB } from "./contenido";

// Página de producto de TrazAr (gestión para gráficas e imprentas). Los textos están en ./contenido.js. Las
// pantallas (public/trazar-pantallas) son de la app con datos de prueba: «Arroyo del Monte» es una gráfica
// inventada. El pedido de demo llega por mail (netlify/functions/trazar.js, con Resend); si no sale, la página
// ofrece mandarlo por WhatsApp.
const WHATSAPP_DEMO = whatsappLink("Hola, quiero una demo de TrazAr para mi gráfica");
const SALTO = String.fromCharCode(10);

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "TrazAr",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: "https://wearesrv.com/trazar",
    description:
      "Sistema de gestión para gráficas e imprentas: encargos con código y QR, cotizador, mensajes de WhatsApp y mail, carga del taller, caja, cuentas corrientes, stock y web con cotizador.",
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
  trackEvent("Contact", { content_name: "TrazAr" });
  window.dataLayer?.push({ event: "trazar_whatsapp_click" });
};

function Pantalla({ nombre, alt, cargarYa = false }) {
  return (
    <img
      className={styles.pantalla}
      src={`/trazar-pantallas/${nombre}.webp`}
      width="1600"
      height="1000"
      alt={alt}
      loading={cargarYa ? "eager" : "lazy"}
      decoding="async"
    />
  );
}

function Telefono({ nombre, alt }) {
  return (
    <img
      className={styles.telefono}
      src={`/trazar-pantallas/${nombre}.webp`}
      width="624"
      height="1350"
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  );
}

const Puntos = ({ items }) => (
  <ul className={styles.puntos}>
    {items.map((punto) => (
      <li key={punto}>{punto}</li>
    ))}
  </ul>
);

function Funcion({ id, invertida = false, children }) {
  const f = FUNCIONES[id];
  return (
    <section className={styles.seccion} id={id}>
      <div className={`${styles.funcion} ${invertida ? styles.funcionInvertida : ""}`}>
        <div className={styles.funcionTexto}>
          <p className={styles.etiqueta}>{f.etiqueta}</p>
          <h2 className={styles.titulo}>{f.titulo}</h2>
          <Puntos items={f.puntos} />
        </div>
        <div className={styles.funcionVisual}>
          <Pantalla nombre={f.pantalla} alt={f.alt} />
        </div>
      </div>
      {children}
    </section>
  );
}

const MENSAJE_CAMPO = {
  nombre: "Revisá tu nombre.",
  grafica: "Revisá el nombre de la gráfica.",
  celular: "Revisá el celular: con característica, por ejemplo 11 2345-6789.",
  email: "Revisá el email.",
};

const VACIO = { nombre: "", grafica: "", celular: "", email: "", locales: "", sistema: "", comentario: "" };

function FormularioDemo() {
  const [datos, setDatos] = useState(VACIO);
  const [empresa, setEmpresa] = useState("");
  // null | "enviando" | "listo" | { error, whatsapp }
  const [estado, setEstado] = useState(null);

  const cambiar = (campo) => (e) => setDatos((d) => ({ ...d, [campo]: e.target.value }));

  // Si el mail no sale, el mismo pedido queda listo para mandarlo por WhatsApp
  const linkWhatsapp = () =>
    whatsappLink(
      [
        `Hola, soy ${datos.nombre.trim()}, de ${datos.grafica.trim()}.`,
        "Quiero una demo de TrazAr.",
        datos.locales ? `Tenemos ${datos.locales} ${datos.locales === "1" ? "local" : "locales"}.` : "",
        datos.sistema.trim() ? `Hoy nos organizamos con: ${datos.sistema.trim()}.` : "",
      ]
        .filter(Boolean)
        .join(SALTO),
    );

  const enviar = async (e) => {
    e.preventDefault();
    if (estado === "enviando") return;
    setEstado("enviando");
    try {
      const res = await fetch("/api/trazar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...datos, empresa }),
      });
      if (res.ok) {
        // Conversión para Meta, sin datos personales (en local y en los deploy previews no manda nada)
        trackConversion("Lead", { content_name: "TrazAr" });
        window.dataLayer?.push({ event: "trazar_demo_submit" });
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
      <p className={styles.formListo} role="status">
        ¡Listo, {datos.nombre.trim().split(" ")[0]}! Recibimos tu pedido. Te escribimos en menos de un día hábil. ¿Preferís
        hablar ya?{" "}
        <a href={linkWhatsapp()} target="_blank" rel="noopener noreferrer" onClick={medirContacto}>
          Escribinos por WhatsApp
        </a>
        .
      </p>
    );
  }

  return (
    <form className={styles.formulario} onSubmit={enviar}>
      {/* Trampa para bots: una persona no ve ni completa este campo */}
      <label className={styles.trampa} aria-hidden="true">
        Empresa
        <input type="text" tabIndex={-1} autoComplete="off" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
      </label>
      <div className={styles.campos}>
        <label className={styles.campo}>
          <span>Tu nombre</span>
          <input type="text" value={datos.nombre} onChange={cambiar("nombre")} autoComplete="name" maxLength={80} required />
        </label>
        <label className={styles.campo}>
          <span>Gráfica o imprenta</span>
          <input
            type="text"
            value={datos.grafica}
            onChange={cambiar("grafica")}
            autoComplete="organization"
            maxLength={120}
            required
          />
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
        <label className={styles.campo}>
          <span>Email</span>
          <input type="email" value={datos.email} onChange={cambiar("email")} autoComplete="email" maxLength={120} required />
        </label>
        <label className={styles.campo}>
          <span>
            Locales <small>(opcional)</small>
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={datos.locales}
            onChange={(e) => setDatos((d) => ({ ...d, locales: e.target.value.replace(/\D/g, "").slice(0, 4) }))}
          />
        </label>
        <label className={styles.campo}>
          <span>
            ¿Cómo se organizan hoy? <small>(opcional)</small>
          </span>
          <input
            type="text"
            value={datos.sistema}
            onChange={cambiar("sistema")}
            placeholder="Papel, Trello, Excel…"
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
        {estado === "enviando" ? "Enviando…" : "Pedir la demo"}
      </button>
      <p className={styles.notaChica}>Usamos tus datos solo para responderte.</p>
      {estado?.whatsapp && (
        <p className={styles.formError} role="alert">
          {estado.error ?? (
            <>
              No pudimos enviar el pedido. Mandalo por{" "}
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

export default function TrazAr() {
  return (
    <div className={styles.page}>
      <Seo pagina="/trazar" jsonLd={JSON_LD} />

      <header className={styles.hero}>
        <div className={styles.heroTexto}>
          <p className={styles.marca}>
            <img src="/trazar-icon.svg" width="44" height="44" alt="" />
            <span>
              Traz<b>Ar</b>
            </span>
          </p>
          <h1>
            Cada trabajo de tu gráfica, <span className={styles.trazo}>a la vista.</span>
          </h1>
          <p className={styles.heroBajada}>
            El sistema para gráficas e imprentas que sigue cada encargo desde la consulta hasta el retiro: dónde está, qué
            pidió el cliente, cuánto debe y para cuándo es.
          </p>
          <div className={styles.acciones}>
            <a href="#demo" className={styles.btnPrimary}>
              Pedí una demo
            </a>
            <a href="#recorrido" className={styles.btnSecondary}>
              Ver cómo funciona
            </a>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <Pantalla
            nombre="d-tablero"
            alt="Tablero de trabajos de TrazAr: cada encargo con su código, cliente y fecha, en columnas desde «Por confirmar» hasta «Listo»"
            cargarYa
          />
          <div className={styles.heroEtiqueta}>
            <Etiqueta />
          </div>
        </div>
      </header>
      <nav className={styles.indice} aria-label="En esta página">
        {SECCIONES.map((s) => (
          <a key={s.id} href={`#${s.id}`}>
            {s.texto}
          </a>
        ))}
      </nav>

      <section className={styles.seccion}>
        <h2 className={styles.titulo}>
          Lo que hoy depende de la memoria de alguien
        </h2>
        <ul className={styles.problema}>
          {PROBLEMA.map((p) => (
            <li key={p.antes}>
              <Icono de={p.icono} />
              <s>{p.antes}</s>
              <p>{p.ahora}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.seccion} id="recorrido">
        <div>
          <h2 className={styles.titulo}>Un código, de punta a punta</h2>
          <p className={styles.bajada}>
            Cada trabajo tiene su código. Se escribe en la compu o se escanea con el celular, y todos ven lo mismo.
          </p>
        </div>
        <ol className={styles.recorrido}>
          {RECORRIDO.map((r) => (
            <li key={r.titulo}>
              <h3>{r.titulo}</h3>
              <p>{r.texto}</p>
            </li>
          ))}
        </ol>
        <div className={styles.telefonos}>
          <Telefono
            nombre="p-taller"
            alt="Cola del taller en el celular: los trabajos por fecha, con el botón OK para pasar cada uno a la etapa siguiente"
          />
          <Telefono
            nombre="p-trabajo"
            alt="Un trabajo en el celular: el código 46FET, las etapas hechas, lo que pidió el cliente y el botón «OK: anillado»"
          />
        </div>
      </section>

      <Funcion id="retiros" />
      <Funcion id="precios" invertida>
        <Calculadora />
      </Funcion>
      <Funcion id="mensajes" />
      <Funcion id="taller" invertida />
      <Funcion id="plata" />

      <section className={styles.seccion} id="web">
        <div className={`${styles.funcion} ${styles.funcionInvertida}`}>
          <div className={styles.funcionTexto}>
            <p className={styles.etiqueta}>Tu web</p>
            <h2 className={styles.titulo}>Una web que cotiza y toma pedidos.</h2>
            <Puntos items={WEB} />
          </div>
          <div className={styles.telefonos}>
            <Telefono
              nombre="p-web"
              alt="Web de una gráfica hecha con TrazAr: el cliente pide 100 stickers de vinilo de 5 por 5 cm y ve el precio"
            />
            <Telefono
              nombre="p-seguimiento"
              alt="Lo que ve el cliente en su enlace: sus dos trabajos, uno en terminación y otro en diseño, con la fecha estimada"
            />
          </div>
        </div>
      </section>

      <section className={styles.seccion}>
        <h2 className={styles.titulo}>Todo en el mismo sistema</h2>
        <ul className={styles.modulos}>
          {MODULOS.map((x) => (
            <li key={x.nombre}>
              <Icono de={x.icono} /> {x.nombre}
            </li>
          ))}
        </ul>
        <dl className={styles.cuidados}>
          {CUIDADOS.map((c) => (
            <div key={c.titulo}>
              <dt>
                <Icono de={c.icono} /> {c.titulo}
              </dt>
              <dd>{c.texto}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.seccion}>
        <h2 className={styles.titulo}>Cómo empezamos</h2>
        <ol className={styles.pasos}>
          {PASOS.map((p) => (
            <li key={p.titulo}>
              <Icono de={p.icono} />
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Preguntas frecuentes: las mismas del JSON-LD FAQPage */}
      <section className={styles.seccion} id="preguntas">
        <h2 className={styles.titulo}>Preguntas frecuentes</h2>
        <div className={styles.faq}>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.seccion} id="demo">
        <div className={styles.demo}>
          <div>
            <h2 className={styles.titulo}>Traé un encargo de los tuyos y lo cargamos juntos</h2>
            <p className={styles.bajada}>
              En la demo ves TrazAr funcionando con un trabajo real de tu gráfica. Te respondemos en menos de un día hábil.
            </p>
            <p className={styles.contacto}>
              <a href={WHATSAPP_DEMO} target="_blank" rel="noopener noreferrer" onClick={medirContacto}>
                WhatsApp {LEGAL.whatsapp}
              </a>
              <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>
            </p>
          </div>
          <FormularioDemo />
        </div>
      </section>

      <footer className={styles.cierre}>
        <Link to="/">← Volver al inicio</Link>
        <p>
          Las pantallas son de TrazAr con datos de ejemplo: la gráfica, las personas y los montos son inventados. TrazAr es
          de SRV, como <Link to="/sentryx">Sentryx</Link>, <Link to="/eventbox">Event Box</Link>,{" "}
          <Link to="/gestioncoop">GestiónCoop</Link> y <Link to="/zenyx">Zenyx</Link>.
        </p>
      </footer>
    </div>
  );
}
