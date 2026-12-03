import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icono from "../Icono";
import { LuArrowLeft, LuCalendarDays, LuRefreshCw, LuUserPlus, LuWallet } from "react-icons/lu";
import styles from "./style.module.css";
import { codigoGuardado, guardarCodigo, olvidarCodigo } from "./sesion";
import { fechaLarga, llamar, mensajeDe, nuevoPedido } from "./api";
import { CamposPerfil, aCampos, sinVacios } from "./Perfil";

// La página del link de invitación (#g=...), el que el organizador pasa por WhatsApp: cada uno se anota solo
// con su nombre, su mail y su perfil. Al anotarse queda en su página (Participante), a esperar el sorteo.
export default function Sumarse({ ir }) {
  const codigo = codigoGuardado("g");
  const [d, setD] = useState(null);
  const [carga, setCarga] = useState(codigo ? "cargando" : "sinCodigo"); // cargando | listo | error | sinCodigo
  const [errorCarga, setErrorCarga] = useState("");
  const [campos, setCampos] = useState(() => aCampos());
  const [envio, setEnvio] = useState("inicial"); // inicial | enviando | error
  const [error, setError] = useState("");
  // Mismos datos, mismo pedido: si la respuesta se perdió, reintentar devuelve la inscripción que ya se guardó
  const pedido = useRef(nuevoPedido());

  const cargar = useCallback(async () => {
    if (!codigo) return;
    setCarga("cargando");
    const r = await llamar("invitacion", { codigo });
    if (r.status === "ok") {
      // El sorteo ya se hizo o la fecha pasó: el link no sirve más, así que no hace falta recordarlo
      if (!r.abierto) olvidarCodigo("g");
      setD(r);
      setCarga("listo");
    } else if (r.status === "no_encontrado") {
      olvidarCodigo("g");
      setCarga("sinCodigo");
    } else {
      setErrorCarga(mensajeDe(r.status));
      setCarga("error");
    }
  }, [codigo]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const salirA = (destino) => {
    olvidarCodigo("g");
    ir(destino);
  };

  const anotarme = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const nombre = String(form.get("nombre") || "").trim();
    const mail = String(form.get("mail") || "").trim();
    if (!nombre) {
      setError("Escribí tu nombre.");
      setEnvio("error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(mail)) {
      setError("Revisá tu mail: parece que tiene un error.");
      setEnvio("error");
      return;
    }

    setEnvio("enviando");
    setError("");
    const r = await llamar("sumarse", {
      codigo,
      nombre,
      mail,
      ...sinVacios(campos),
      novedades: form.get("novedades") === "on",
      empresa: form.get("empresa"),
      pedido: pedido.current,
    });
    if (r.status === "ok" && r.codigo) {
      guardarCodigo("c", r.codigo);
      olvidarCodigo("g");
      ir("participante");
      return;
    }
    setError(textoDelProblema(r));
    setEnvio("error");
    if (r.status === "cerrado") cargar();
  };

  if (carga === "sinCodigo") {
    return (
      <div className={styles.panel}>
        <h1 className={styles.panelTitulo}>Este link de invitación no es válido</h1>
        <p className={styles.ayuda}>Pedile a quien organiza que te lo pase de nuevo, entero.</p>
        <button type="button" className={styles.btnSecundario} onClick={() => ir("inicio")}>
          Ir al inicio del amigo invisible
        </button>
      </div>
    );
  }
  if (carga === "cargando") return <p className={styles.cargando}>Cargando la invitación...</p>;
  if (carga === "error") {
    return (
      <div className={styles.panel}>
        <p className={styles.error}>{errorCarga}</p>
        <button type="button" className={styles.btnSecundario} onClick={cargar}>
          <Icono de={LuRefreshCw} /> Probar de nuevo
        </button>
      </div>
    );
  }

  const { grupo, abierto, anotados, lugares } = d;
  const tienePagina = Boolean(codigoGuardado("c"));
  const tienePanel = Boolean(codigoGuardado("admin"));

  return (
    <>
      {(tienePagina || tienePanel) && (
        <div className={styles.volver}>
          {tienePagina && (
            <button type="button" className={styles.btnLink} onClick={() => salirA("participante")}>
              <Icono de={LuArrowLeft} /> ¿Ya te anotaste? Volver a mi página
            </button>
          )}
          {tienePanel && (
            <button type="button" className={styles.btnLink} onClick={() => salirA("organizador")}>
              <Icono de={LuArrowLeft} /> Panel del organizador
            </button>
          )}
        </div>
      )}

      <p className={styles.kicker}>Amigo invisible · Invitación</p>
      <h1 className={styles.title}>
        {grupo.organizador} te invita a <span className={styles.orange}>{grupo.nombre}</span>
      </h1>
      <p className={`${styles.destacadoDatos} ${styles.datosInvitacion}`}>
        <span>
          <Icono de={LuCalendarDays} /> Intercambio el {fechaLarga(grupo.fecha)}
        </span>
        {grupo.presupuesto && (
          <span>
            <Icono de={LuWallet} /> {grupo.presupuesto}
          </span>
        )}
      </p>

      {!abierto ? (
        <div className={styles.panel}>
          <h2 className={styles.panelTitulo}>
            {grupo.estado === "pendiente" ? "La fecha del intercambio ya pasó" : "El sorteo ya se hizo"}
          </h2>
          <p className={styles.ayuda}>
            {grupo.estado === "pendiente"
              ? "Ya no se puede anotar nadie en este grupo."
              : "Ya no se puede anotar nadie más. Si te habías anotado, te llegó un mail con a quién le regalás: si no lo encontrás, pedilo de nuevo con tu mail en «¿Perdiste tu link?», en el inicio."}
          </p>
          <button type="button" className={styles.btnSecundario} onClick={() => ir("inicio")}>
            Ir al inicio del amigo invisible
          </button>
        </div>
      ) : (
        <>
          <p className={styles.lead}>
            Anotate con tu mail: cuando {grupo.organizador} haga el sorteo, te llega a quién le regalás.
            {grupo.pistas !== false &&
              " Después le podés mandar pistas anónimas y tratar de adivinar quién es tu amigo invisible."}
          </p>

          {anotados.length > 0 && (
            <div className={styles.anotados}>
              <span className={styles.gustosTitulo}>
                {anotados.length === 1 ? "Ya se anotó" : `Ya se anotaron ${anotados.length}`}
              </span>
              {anotados.map((nombre) => (
                <span key={nombre} className={styles.gusto}>
                  {nombre}
                </span>
              ))}
            </div>
          )}

          {lugares <= 0 ? (
            <div className={styles.panel}>
              <p className={styles.error}>El grupo ya está completo: avisale a {grupo.organizador}.</p>
            </div>
          ) : (
            <div className={`${styles.panel} ${styles.panelArmar}`}>
              <h2 className={styles.panelTitulo}>Anotate</h2>
              <form className={styles.form} onSubmit={anotarme} noValidate>
                <fieldset className={styles.bloque}>
                  <legend>Vos</legend>
                  <div className={styles.grilla}>
                    <label className={styles.etiqueta}>
                      Tu nombre (como te conocen en el grupo)
                      <input
                        className={styles.campo}
                        name="nombre"
                        maxLength={60}
                        required
                        autoComplete="given-name"
                        onChange={() => (pedido.current = nuevoPedido())}
                      />
                    </label>
                    <label className={styles.etiqueta}>
                      Tu mail (ahí te llega el sorteo)
                      <input
                        className={styles.campo}
                        type="email"
                        name="mail"
                        maxLength={120}
                        required
                        autoComplete="email"
                        onChange={() => (pedido.current = nuevoPedido())}
                      />
                    </label>
                  </div>
                </fieldset>

                <fieldset className={styles.bloque}>
                  <legend>Para que te regalen algo que te guste (opcional)</legend>
                  <CamposPerfil valor={campos} onCambiar={setCampos} />
                  <p className={styles.ayuda}>
                    Lo ve solo quien te regala. Lo podés completar o cambiar después desde tu página.
                  </p>
                </fieldset>

                <label className={styles.check}>
                  <input type="checkbox" name="novedades" />
                  Quiero recibir novedades y promos de los cursos de WEARESRV
                </label>
                <input
                  className={styles.trampa}
                  type="text"
                  name="empresa"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />

                <button className={styles.btnPrimario} type="submit" disabled={envio === "enviando"}>
                  <Icono de={LuUserPlus} /> {envio === "enviando" ? "Anotándote..." : "Anotarme"}
                </button>
                <p className={styles.consentimiento}>
                  Al anotarte aceptás nuestra <Link to="/privacidad">política de privacidad</Link>. Tu mail se usa
                  solo para el juego.
                </p>
                {envio === "error" && error && <p className={styles.error}>{error}</p>}
              </form>
            </div>
          )}
        </>
      )}
    </>
  );
}

function textoDelProblema(r) {
  if (r.status === "ya_anotado") {
    return "Ese mail ya está anotado en este grupo. Si sos vos y querés volver a tu página, pedí tu link con tu mail en «¿Perdiste tu link?», en el inicio.";
  }
  if (r.status === "completo") return "El grupo ya está completo: avisale a quien organiza.";
  if (r.status === "cerrado") return "El sorteo ya se hizo: ya no se puede anotar nadie más.";
  if (r.status !== "datos_invalidos") return mensajeDe(r.status);
  switch (r.campo) {
    case "nombre":
      return "Escribí tu nombre.";
    case "mail":
      return "Revisá tu mail: parece que tiene un error.";
    case "nombreRepetido":
      return `Ya hay alguien anotado como ${r.detalle}: agregá tu apellido o un apodo, así se distinguen al adivinar.`;
    case "enlace":
      return "Ni el nombre ni los gustos pueden tener links o direcciones web.";
    default:
      return mensajeDe("datos_invalidos");
  }
}
