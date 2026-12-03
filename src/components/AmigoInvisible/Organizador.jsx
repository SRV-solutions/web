import { useCallback, useEffect, useRef, useState } from "react";
import Icono from "../Icono";
import { LuArrowLeft, LuCircleCheck, LuMail, LuRefreshCw, LuShuffle, LuUserMinus, LuUserPlus } from "react-icons/lu";
import styles from "./style.module.css";
import { codigoGuardado, guardarCodigo, olvidarCodigo } from "./sesion";
import { fechaLarga, llamar, mensajeDe, nuevoPedido } from "./api";
import Invitacion from "./Invitacion";
import OpcionesJuego from "./Opciones";

// Panel del organizador (link #admin=... del mail que le llega al armar el grupo). Antes del sorteo: pasa el
// link de invitación, ve quién se anotó, suma a alguien a mano o saca a quien no corresponda, y sortea.
// Después: ve a quién le llegó el mail y quién ya entró, y reenvía el mail. No ve a quién le tocó quién.
// Hasta que termina el juego puede activar o desactivar las pistas y las respuestas.
export default function Organizador({ ir }) {
  const codigo = codigoGuardado("admin");
  const [datos, setDatos] = useState(null);
  const [carga, setCarga] = useState(codigo ? "cargando" : "sinCodigo"); // cargando | listo | error | sinCodigo
  const [error, setError] = useState("");
  const [actualizando, setActualizando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [sorteando, setSorteando] = useState(false);
  const [reenviando, setReenviando] = useState(null);
  const [porSacar, setPorSacar] = useState(null); // id del que se está por sacar (pide confirmación)
  const [sacando, setSacando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo: "ok" | "error", texto }
  const [guardandoOpciones, setGuardandoOpciones] = useState(false);
  const [errorOpciones, setErrorOpciones] = useState("");

  const cargar = useCallback(async () => {
    if (!codigo) return;
    setActualizando(true);
    const r = await llamar("organizador", { codigo });
    setActualizando(false);
    if (r.status === "ok") {
      setDatos(r);
      setCarga("listo");
    } else if (r.status === "no_encontrado") {
      olvidarCodigo("admin");
      setCarga("sinCodigo");
    } else {
      setError(mensajeDe(r.status));
      setCarga((actual) => (actual === "listo" ? actual : "error"));
    }
  }, [codigo]);

  // Al volver a la pestaña se actualiza: mientras tanto se puede haber anotado alguien
  useEffect(() => {
    cargar();
    const alVolver = () => {
      if (document.visibilityState === "visible") cargar();
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [cargar]);

  const sortear = async () => {
    setSorteando(true);
    setAviso(null);
    const r = await llamar("sortear", { codigo });
    setSorteando(false);
    setConfirmando(false);
    if (r.status === "ok") {
      setDatos(r);
      const pendientes = r.participantes.filter((p) => !p.mailEnviado).length;
      setAviso({
        tipo: "ok",
        texto: pendientes
          ? `¡Listo! Ya se hizo el sorteo. A ${pendientes} todavía no les salió el mail: sale solo en la próxima hora.`
          : "¡Listo! Ya se hizo el sorteo y a cada uno le llegó su mail.",
      });
    } else if (r.status === "en_proceso") {
      setAviso({ tipo: "ok", texto: "El sorteo está hecho y los mails están saliendo. En un minuto se actualiza la lista." });
      setTimeout(cargar, 15000);
    } else {
      setAviso({ tipo: "error", texto: mensajeDe(r.status) });
      if (r.status === "faltan_participantes") cargar();
    }
  };

  const reenviar = async (p) => {
    setReenviando(p.id);
    setAviso(null);
    const r = await llamar("reenviarParticipante", { codigo, participante: p.id });
    setReenviando(null);
    if (r.status === "ok") {
      setDatos(r);
      setAviso({ tipo: "ok", texto: `Le reenviamos el mail a ${p.nombre}.` });
    } else {
      setAviso({
        tipo: "error",
        texto:
          r.status === "limite"
            ? `A ${p.nombre} ya le reenviamos el mail hace un rato. Probá de nuevo en 10 minutos.`
            : mensajeDe(r.status),
      });
    }
  };

  const sacar = async (p) => {
    setSacando(true);
    setAviso(null);
    const r = await llamar("sacar", { codigo, participante: p.id });
    setSacando(false);
    setPorSacar(null);
    if (r.status === "ok") {
      setDatos(r);
      setConfirmando(false);
      setAviso({ tipo: "ok", texto: `Sacaste a ${p.nombre} del grupo.` });
    } else {
      setAviso({ tipo: "error", texto: mensajeDe(r.status) });
      if (r.status === "cerrado") cargar();
    }
  };

  // "cambio" es { pistas } o { respuestas }: se guarda en el momento
  const cambiarOpciones = async (cambio) => {
    setGuardandoOpciones(true);
    setErrorOpciones("");
    const r = await llamar("opciones", { codigo, ...cambio });
    setGuardandoOpciones(false);
    if (r.status === "ok") {
      setDatos(r);
    } else {
      setErrorOpciones(mensajeDe(r.status));
      if (r.status === "juego_terminado") cargar();
    }
  };

  const irAMiPagina = () => {
    guardarCodigo("c", datos.miCodigo);
    ir("participante");
  };

  if (carga === "sinCodigo") {
    return (
      <div className={styles.panel}>
        <h1 className={styles.panelTitulo}>No encontramos tu panel</h1>
        <p className={styles.ayuda}>
          Entrá desde el botón «Abrir mi panel» del mail que te llegó cuando armaste el grupo. Si no lo encontrás,
          pedilo de nuevo con tu mail.
        </p>
        <button type="button" className={styles.btnSecundario} onClick={() => ir("inicio")}>
          Ir al inicio del amigo invisible
        </button>
      </div>
    );
  }
  if (carga === "cargando") return <p className={styles.cargando}>Cargando el panel...</p>;
  if (carga === "error") {
    return (
      <div className={styles.panel}>
        <p className={styles.error}>{error}</p>
        <button type="button" className={styles.btnSecundario} onClick={cargar}>
          <Icono de={LuRefreshCw} /> Probar de nuevo
        </button>
      </div>
    );
  }

  const { grupo, participantes, invitacion, miCodigo, limites } = datos;
  const pendiente = grupo.estado === "pendiente";
  const vencido = pendiente && !invitacion; // sin sortear y con la fecha del intercambio ya pasada
  const faltan = limites.minimo - participantes.length;
  const yo = miCodigo ? participantes.find((p) => p.esOrganizador) : null;
  // Un panel abierto mientras se publica una versión nueva puede no traer las opciones: valen como activadas
  const conPistas = grupo.pistas !== false;
  const conRespuestas = grupo.respuestas !== false;
  const titulo =
    participantes.length === 0
      ? "Todavía no se anotó nadie"
      : participantes.length === 1
        ? pendiente ? "1 anotado" : "1 participante"
        : `${participantes.length} ${pendiente ? "anotados" : "participantes"}`;

  return (
    <>
      <div className={styles.volver}>
        <button type="button" className={styles.btnLink} onClick={() => ir("inicio")}>
          <Icono de={LuArrowLeft} /> Inicio del amigo invisible
        </button>
        {miCodigo && (
          <button type="button" className={styles.btnLink} onClick={irAMiPagina}>
            Ir a mi página del juego
          </button>
        )}
      </div>

      <p className={styles.kicker}>Panel del organizador</p>
      <h1 className={styles.title}>{grupo.nombre}</h1>
      <p className={styles.lead}>
        Intercambio el <strong>{fechaLarga(grupo.fecha)}</strong>
        {grupo.presupuesto && <> · Presupuesto: {grupo.presupuesto}</>}.{" "}
        {pendiente &&
          !vencido &&
          "Pasales el link, y cuando estén todos hacé el sorteo. Después ya no se puede cambiar quién participa."}
        {vencido && "La fecha del intercambio ya pasó sin que se hiciera el sorteo: armá el grupo de nuevo con otra fecha."}
        {grupo.estado === "activo" &&
          "El sorteo ya está hecho. Acá ves a quién le llegó el mail y quién ya entró a su página. Ni vos ves a quién le tocó quién."}
        {grupo.estado === "terminado" && "El juego terminó: a todos les llega por mail cómo quedó el sorteo."}
      </p>

      {pendiente && invitacion && (
        <div className={`${styles.panel} ${styles.panelArmar}`}>
          <h2 className={styles.panelTitulo}>Link para anotarse</h2>
          <p className={styles.ayuda}>
            Mandalo al grupo: cada uno se anota con su mail y cuenta qué le gusta y qué no. Sirve hasta que hagas el
            sorteo.
          </p>
          <Invitacion codigo={invitacion} grupo={grupo.nombre} />
        </div>
      )}

      <div className={styles.panel}>
        <div className={styles.panelCabecera}>
          <h2 className={styles.panelTitulo}>{titulo}</h2>
          {pendiente && (
            <button type="button" className={styles.btnChico} onClick={cargar} disabled={actualizando}>
              <Icono de={LuRefreshCw} /> {actualizando ? "Actualizando..." : "Actualizar"}
            </button>
          )}
        </div>

        {pendiente && yo && !yo.conPerfil && (
          <p className={styles.nota}>
            Vos también jugás: contá qué te gusta y qué no, así quien te regale sabe por dónde ir.{" "}
            <button type="button" className={styles.btnLink} onClick={irAMiPagina}>
              Completar mi perfil
            </button>
          </p>
        )}

        <ul className={styles.tabla}>
          {participantes.map((p) => (
            <li key={p.id} className={styles.tablaFila}>
              <div className={styles.tablaPersona}>
                <strong>{p.nombre}</strong>
                <span>{p.mail}</span>
              </div>
              {pendiente ? (
                <div className={styles.tablaEstado}>
                  <span className={styles.chipNo}>
                    {p.esOrganizador ? "Sos vos" : p.porLink ? "Se anotó con el link" : "Lo sumaste vos"}
                  </span>
                  <span className={p.conPerfil ? styles.chipOk : styles.chip}>
                    {p.conPerfil ? "Con perfil" : "Sin perfil"}
                  </span>
                  {p.avisoError && <span className={styles.chipNo}>No le llegó el mail</span>}
                  {porSacar === p.id ? (
                    <>
                      <button type="button" className={styles.btnChico} onClick={() => sacar(p)} disabled={sacando}>
                        {sacando ? "Sacando..." : "Sí, sacar"}
                      </button>
                      <button type="button" className={styles.btnChico} onClick={() => setPorSacar(null)} disabled={sacando}>
                        No
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className={styles.btnChico}
                      onClick={() => setPorSacar(p.id)}
                      disabled={sacando}
                      aria-label={`Sacar a ${p.nombre}`}
                    >
                      <Icono de={LuUserMinus} /> Sacar
                    </button>
                  )}
                </div>
              ) : (
                <div className={styles.tablaEstado}>
                  <span className={p.mailEnviado ? styles.chipOk : p.mailError ? styles.chipNo : styles.chip}>
                    {p.mailEnviado ? "Mail enviado" : p.mailError ? "No se pudo mandar" : "Mail en camino"}
                  </span>
                  <span className={p.entro ? styles.chipOk : styles.chip}>{p.entro ? "Ya entró" : "Todavía no entró"}</span>
                  {grupo.estado === "activo" && (
                    <button
                      type="button"
                      className={styles.btnChico}
                      onClick={() => reenviar(p)}
                      disabled={reenviando !== null}
                    >
                      <Icono de={LuMail} /> {reenviando === p.id ? "Enviando..." : "Reenviar mail"}
                    </button>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>

        {pendiente && !vencido && participantes.length < limites.maximo && (
          <Agregar codigo={codigo} setDatos={setDatos} setAviso={setAviso} />
        )}

        {pendiente && !vencido && !confirmando && (
          <>
            <button type="button" className={styles.btnPrimario} onClick={() => setConfirmando(true)} disabled={faltan > 0}>
              <Icono de={LuShuffle} /> Hacer el sorteo
            </button>
            {faltan > 0 && (
              <p className={styles.ayuda}>
                {faltan === 1 ? "Falta 1 persona" : `Faltan ${faltan} personas`} para poder sortear: tienen que ser{" "}
                {limites.minimo} como mínimo.
              </p>
            )}
          </>
        )}
        {pendiente && confirmando && (
          <div className={styles.confirmar}>
            <p>
              ¿Están todos? Al sortear, a cada uno de los {participantes.length} le llega su mail y ya no se puede
              anotar nadie más ni cambiar quién participa.
            </p>
            <div className={styles.filaAcciones}>
              <button type="button" className={styles.btnPrimario} onClick={sortear} disabled={sorteando}>
                {sorteando ? "Sorteando y mandando los mails..." : "Sí, sortear"}
              </button>
              <button type="button" className={styles.btnSecundario} onClick={() => setConfirmando(false)} disabled={sorteando}>
                Cancelar
              </button>
            </div>
          </div>
        )}

        {aviso && (
          <p className={aviso.tipo === "ok" ? styles.ok : styles.error}>
            {aviso.tipo === "ok" && <Icono de={LuCircleCheck} />} {aviso.texto}
          </p>
        )}
      </div>

      {!vencido && grupo.estado !== "terminado" && (
        <div className={styles.panel}>
          <h2 className={styles.panelTitulo}>Pistas y respuestas</h2>
          <p className={styles.ayuda}>
            Son opcionales: elegí si en este grupo se mandan pistas anónimas y si se pueden contestar.{" "}
            {pendiente
              ? "Lo podés cambiar cuando quieras, también después del sorteo."
              : "Si cambiás algo ahora, lo que ya se mandó queda a la vista y cada uno lo ve al entrar a su página."}
          </p>
          <OpcionesJuego
            pistas={conPistas}
            respuestas={conRespuestas}
            onCambiar={cambiarOpciones}
            ocupado={guardandoOpciones}
          />
          {errorOpciones && <p className={styles.error}>{errorOpciones}</p>}
        </div>
      )}
    </>
  );
}

// Para quien no pueda anotarse solo: el organizador lo suma con su nombre y su mail
function Agregar({ codigo, setDatos, setAviso }) {
  const [nombre, setNombre] = useState("");
  const [mail, setMail] = useState("");
  const [enviando, setEnviando] = useState(false);
  // Mismos datos, mismo pedido: reintentar no lo suma dos veces
  const pedido = useRef(nuevoPedido());

  const cambiar = (poner) => (e) => {
    poner(e.target.value);
    pedido.current = nuevoPedido();
  };

  const agregar = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setAviso(null);
    const r = await llamar("agregar", { codigo, nombre, mail, pedido: pedido.current });
    setEnviando(false);
    if (r.status === "ok") {
      setDatos(r);
      const quien = nombre.trim();
      // "aviso": qué pasó con el mail que le avisa que lo sumaron (trae el link a su página)
      setAviso(
        r.aviso === "error"
          ? { tipo: "error", texto: `Sumaste a ${quien}, pero no pudimos mandarle el mail: revisá que ${mail.trim()} esté bien escrito. Si está mal, sacalo y sumalo de nuevo.` }
          : {
              tipo: "ok",
              texto:
                r.aviso === "pendiente"
                  ? `Sumaste a ${quien}. Hoy ya mandamos todos los mails que podíamos: el suyo, con el link a su página, sale apenas se pueda.`
                  : `Sumaste a ${quien} y le mandamos un mail con el link a su página, para que complete su perfil.`,
            }
      );
      setNombre("");
      setMail("");
      pedido.current = nuevoPedido();
      return;
    }
    const textos = {
      nombre: "Escribí el nombre.",
      mail: "Revisá el mail: parece que tiene un error.",
      nombreRepetido: `Ya hay alguien anotado como ${r.detalle}: agregale el apellido o un apodo, así se distinguen al adivinar.`,
      enlace: "El nombre no puede tener links ni direcciones web.",
    };
    setAviso({
      tipo: "error",
      texto: r.status === "datos_invalidos" ? textos[r.campo] || mensajeDe(r.status) : mensajeDe(r.status),
    });
  };

  return (
    <form className={styles.formAgregar} onSubmit={agregar} noValidate>
      <p className={styles.ayuda}>
        ¿Alguien no puede anotarse solo? Sumalo vos: le llega un mail con el link a su página para que complete su
        perfil, y el día del sorteo otro con a quién le regala.
      </p>
      <input
        className={styles.campo}
        value={nombre}
        onChange={cambiar(setNombre)}
        placeholder="Nombre"
        aria-label="Nombre de quien sumás"
        maxLength={60}
        autoComplete="off"
      />
      <input
        className={styles.campo}
        type="email"
        value={mail}
        onChange={cambiar(setMail)}
        placeholder="Mail"
        aria-label="Mail de quien sumás"
        maxLength={120}
        autoComplete="off"
      />
      <button className={styles.btnSecundario} type="submit" disabled={enviando || !nombre.trim() || !mail.trim()}>
        <Icono de={LuUserPlus} /> {enviando ? "Sumando..." : "Sumar"}
      </button>
    </form>
  );
}
