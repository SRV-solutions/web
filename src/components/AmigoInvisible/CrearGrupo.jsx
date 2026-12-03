import { useState } from "react";
import { Link } from "react-router-dom";
import Icono from "../Icono";
import { LuCircleCheck } from "react-icons/lu";
import styles from "./style.module.css";
import { hoyLocal, llamar, mensajeDe, nuevoPedido, sumarDias } from "./api";
import { MAX_DIAS_HASTA_INTERCAMBIO } from "./reglas";
import { presupuesto } from "./presupuesto";
import Invitacion from "./Invitacion";
import OpcionesJuego from "./Opciones";

const mailValido = (mail) => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail.trim());

// El mismo control que hace el Apps Script, para avisar antes de mandar
function revisar(datos) {
  if (!datos.grupo.nombre.trim()) return { campo: "grupo" };
  const { fecha } = datos.grupo;
  if (!fecha || fecha < hoyLocal() || fecha > sumarDias(hoyLocal(), MAX_DIAS_HASTA_INTERCAMBIO)) return { campo: "fecha" };
  if (!datos.organizador.nombre.trim()) return { campo: "organizador" };
  if (!mailValido(datos.organizador.mail)) return { campo: "mailOrganizador" };
  return null;
}

function textoDelProblema({ campo }) {
  switch (campo) {
    case "grupo":
      return "Ponele un nombre al grupo.";
    case "fecha":
      return `Elegí la fecha del intercambio: de hoy a ${MAX_DIAS_HASTA_INTERCAMBIO} días.`;
    case "montoInvalido":
      return "Escribí los montos en pesos, solo con números y sin centavos: por ejemplo, 20000 o 20.000.";
    case "montoAlReves":
      return "El monto mínimo no puede ser más alto que el máximo.";
    case "organizador":
      return "Escribí tu nombre.";
    case "mailOrganizador":
      return "Revisá tu mail: parece que tiene un error.";
    case "enlace":
      return "Los nombres no pueden tener links ni direcciones web.";
    default:
      return mensajeDe("datos_invalidos");
  }
}

// Arma el grupo con lo básico. Nadie carga a nadie: al terminar aparece el link de invitación para pasar por
// WhatsApp, y cada uno se anota solo. El acceso al panel (para ver quién se anotó y sortear) llega por mail.
export default function CrearGrupo() {
  const [envio, setEnvio] = useState("inicial"); // inicial | enviando | listo | error
  const [error, setError] = useState("");
  const [armado, setArmado] = useState(null); // { grupo, mail, invitacion }
  const [opciones, setOpciones] = useState({ pistas: true, respuestas: true });

  const hoy = hoyLocal();

  const crear = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const monto = presupuesto(form.get("montoMinimo"), form.get("montoMaximo"));
    const datos = {
      grupo: {
        nombre: form.get("grupo"),
        fecha: form.get("fecha"),
        presupuesto: monto.texto,
        pistas: opciones.pistas,
        respuestas: opciones.pistas && opciones.respuestas,
      },
      organizador: { nombre: form.get("nombre"), mail: form.get("mail") },
      participa: form.get("participa") === "on",
      novedades: form.get("novedades") === "on",
      empresa: form.get("empresa"),
    };
    const problema = revisar(datos) || (monto.error && { campo: monto.error });
    if (problema) {
      setError(textoDelProblema(problema));
      setEnvio("error");
      return;
    }

    setEnvio("enviando");
    setError("");
    const r = await llamar("crear", { ...datos, pedido: nuevoPedido() });
    if (r.status === "ok") {
      setArmado({ grupo: datos.grupo.nombre.trim(), mail: datos.organizador.mail.trim(), invitacion: r.invitacion || "" });
      setEnvio("listo");
      return;
    }
    setError(
      r.status === "datos_invalidos"
        ? textoDelProblema(r)
        : r.status === "limite"
          ? "Ya armaste varios grupos seguidos con este mail. Probá de nuevo en unas horas."
          : mensajeDe(r.status)
    );
    setEnvio("error");
  };

  if (envio === "listo") {
    return (
      <div className={`${styles.panel} ${styles.panelArmar}`} id="armar">
        <h2 className={styles.panelTitulo}>
          <span className={styles.orange}>{armado.grupo}</span> ya está armado
        </h2>
        {armado.invitacion && (
          <>
            <p className={styles.pasoTitulo}>1. Pasales este link a los que quieran jugar</p>
            <p className={styles.ayuda}>
              Cada uno entra, se anota con su mail y cuenta qué le gusta y qué no. Nadie queda anotado sin querer.
            </p>
            <Invitacion codigo={armado.invitacion} grupo={armado.grupo} />
          </>
        )}
        <p className={styles.pasoTitulo}>{armado.invitacion ? "2. " : ""}Cuando estén todos, hacé el sorteo desde tu panel</p>
        <p className={styles.ok}>
          <Icono de={LuCircleCheck} /> Te mandamos a <strong>{armado.mail}</strong> el botón para entrar a tu panel:
          ahí ves quién se anotó y hacés el sorteo. Si no lo ves en unos minutos, buscalo en el spam o en
          Promociones.
        </p>
        <p className={styles.ayuda}>El link de invitación también está en ese mail y en el panel.</p>
      </div>
    );
  }

  return (
    <div className={`${styles.panel} ${styles.panelArmar}`} id="armar">
      <h2 className={styles.panelTitulo}>Armá tu amigo invisible</h2>
      <form className={styles.form} onSubmit={crear} noValidate>
        <fieldset className={styles.bloque}>
          <legend>El grupo</legend>
          <div className={styles.grilla}>
            <label className={styles.etiqueta}>
              Nombre del grupo
              <input className={styles.campo} name="grupo" placeholder="Navidad en familia" maxLength={60} required />
            </label>
            <label className={styles.etiqueta}>
              Fecha del intercambio
              <input
                className={styles.campo}
                type="date"
                name="fecha"
                min={hoy}
                max={sumarDias(hoy, MAX_DIAS_HASTA_INTERCAMBIO)}
                required
              />
            </label>
            <div className={styles.etiqueta} role="group" aria-labelledby="monto-regalo">
              <span id="monto-regalo">Monto del regalo (opcional)</span>
              <div className={styles.montos}>
                <input
                  className={styles.campo}
                  name="montoMinimo"
                  inputMode="numeric"
                  placeholder="Mínimo"
                  aria-label="Monto mínimo del regalo"
                  maxLength={12}
                  autoComplete="off"
                />
                <input
                  className={styles.campo}
                  name="montoMaximo"
                  inputMode="numeric"
                  placeholder="Máximo"
                  aria-label="Monto máximo del regalo"
                  maxLength={12}
                  autoComplete="off"
                />
              </div>
            </div>
          </div>
        </fieldset>

        <fieldset className={styles.bloque}>
          <legend>Vos, que organizás</legend>
          <div className={styles.grilla}>
            <label className={styles.etiqueta}>
              Tu nombre
              <input className={styles.campo} name="nombre" maxLength={60} required autoComplete="given-name" />
            </label>
            <label className={styles.etiqueta}>
              Tu mail (ahí te llega el acceso a tu panel)
              <input className={styles.campo} type="email" name="mail" maxLength={120} required autoComplete="email" />
            </label>
          </div>
          <label className={styles.check}>
            <input type="checkbox" name="participa" defaultChecked />
            Yo también participo del sorteo
          </label>
        </fieldset>

        <fieldset className={styles.bloque}>
          <legend>El juego (opcional)</legend>
          <OpcionesJuego
            pistas={opciones.pistas}
            respuestas={opciones.respuestas}
            onCambiar={(cambio) => setOpciones((actual) => ({ ...actual, ...cambio }))}
            ocupado={envio === "enviando"}
          />
          <p className={styles.ayuda}>
            Si desactivás las pistas, queda el amigo invisible de siempre: el sorteo y lo que le gusta a cada uno. Lo
            podés cambiar después desde tu panel.
          </p>
        </fieldset>

        <p className={styles.ayuda}>
          No hace falta cargar a nadie: al armar el grupo te damos un link para pasar por WhatsApp y cada uno se anota
          solo. Si alguien no puede, después lo sumás vos desde tu panel.
        </p>

        <label className={styles.check}>
          <input type="checkbox" name="novedades" />
          Quiero recibir novedades y promos de los cursos de WEARESRV
        </label>
        <input className={styles.trampa} type="text" name="empresa" tabIndex={-1} autoComplete="off" aria-hidden="true" />

        <button className={styles.btnPrimario} type="submit" disabled={envio === "enviando"}>
          {envio === "enviando" ? "Armando el grupo..." : "Armar el grupo"}
        </button>
        <p className={styles.consentimiento}>
          Al armar el grupo aceptás nuestra <Link to="/privacidad">política de privacidad</Link>. Los mails se usan
          solo para el juego.
        </p>
        {envio === "error" && error && <p className={styles.error}>{error}</p>}
      </form>
    </div>
  );
}
