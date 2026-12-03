import { useCallback, useEffect, useRef, useState } from "react";
import Icono from "../Icono";
import {
  LuArrowLeft,
  LuCalendarDays,
  LuCircleCheck,
  LuGift,
  LuHourglass,
  LuPartyPopper,
  LuRefreshCw,
  LuReply,
  LuSearch,
  LuSend,
  LuWallet,
} from "react-icons/lu";
import styles from "./style.module.css";
import { codigoGuardado, olvidarCodigo } from "./sesion";
import { cuando, diasEntre, fechaLarga, llamar, mensajeDe, nuevoPedido } from "./api";
import { EditorPerfil, Gustos, tieneAlgo } from "./Perfil";

// Errores después de los cuales conviene volver a pedir el estado (otra pestaña o el cierre del juego
// pueden haber cambiado algo)
const RECARGAR_SI = [
  "sin_pistas",
  "sin_intentos",
  "ya_adivinaste",
  "ya_respondida",
  "juego_terminado",
  "pistas_desactivadas",
  "respuestas_desactivadas",
];

// La página de cada participante: llega a ella al anotarse con el link de invitación (queda guardada en su
// navegador) y desde el link #c=... del mail del sorteo. Antes del sorteo espera y completa su perfil.
export default function Participante({ ir }) {
  const codigo = codigoGuardado("c");
  const [d, setD] = useState(null);
  const [carga, setCarga] = useState(codigo ? "cargando" : "sinCodigo"); // cargando | listo | error | sinCodigo
  // "Tu perfil" va arriba si al entrar está vacío, y abajo si ya lo completó: no cambia de lugar al guardarlo
  const perfilArriba = useRef(null);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    if (!codigo) return;
    const r = await llamar("estado", { codigo });
    if (r.status === "ok") {
      setD(r);
      setCarga("listo");
    } else if (r.status === "no_encontrado") {
      olvidarCodigo("c");
      setCarga("sinCodigo");
    } else {
      setError(mensajeDe(r.status));
      setCarga((actual) => (actual === "listo" ? actual : "error"));
    }
  }, [codigo]);

  // Al volver a la pestaña se actualiza: puede haber llegado una pista o una respuesta
  useEffect(() => {
    cargar();
    const alVolver = () => {
      if (document.visibilityState === "visible") cargar();
    };
    document.addEventListener("visibilitychange", alVolver);
    return () => document.removeEventListener("visibilitychange", alVolver);
  }, [cargar]);

  const hacer = async (accion, datos) => {
    const r = await llamar(accion, { codigo, ...datos });
    if (r.status === "ok") setD(r);
    else if (RECARGAR_SI.includes(r.status)) cargar();
    return r;
  };

  const pedirLink = () => {
    ir("inicio");
    setTimeout(() => document.getElementById("perdi-mi-link")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  if (carga === "sinCodigo") {
    return (
      <div className={styles.panel}>
        <h1 className={styles.panelTitulo}>Entrá desde tu link</h1>
        <p className={styles.ayuda}>
          Para ver tu página entrá desde el botón «Entrar a mi página» del mail del sorteo. Si no lo encontrás, te lo
          mandamos de nuevo.
        </p>
        <div className={styles.filaAcciones}>
          <button type="button" className={styles.btnSecundario} onClick={pedirLink}>
            Pedir mi link
          </button>
          <button type="button" className={styles.btnLink} onClick={() => ir("inicio")}>
            Armar un amigo invisible
          </button>
        </div>
      </div>
    );
  }
  if (carga === "cargando") return <p className={styles.cargando}>Cargando tu página...</p>;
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

  const { grupo, yo, leRegalo, perfilDeQuienRegalo, limites, misPistas, pistasRecibidas, intentosSobreMi, final } = d;
  const activo = grupo.estado === "activo";
  const faltan = diasEntre(grupo.hoy, grupo.fecha);
  const pistasQuedan = limites.pistas - misPistas.length;
  const descubierto = intentosSobreMi.some((i) => i.acierto);
  // Las pistas y las respuestas son opcionales: las activa o desactiva el organizador. Si las apaga con el
  // juego empezado, lo que ya se mandó queda a la vista, sin los cuadros para escribir.
  const conPistas = grupo.pistas !== false;
  const conRespuestas = grupo.respuestas !== false;
  const hayHistorial = misPistas.length > 0 || pistasRecibidas.length > 0 || intentosSobreMi.length > 0;
  if (perfilArriba.current === null) perfilArriba.current = !tieneAlgo(yo.perfil);

  const cabecera = (
    <>
      <div className={styles.volver}>
        <button type="button" className={styles.btnLink} onClick={() => ir("inicio")}>
          <Icono de={LuArrowLeft} /> Armar otro amigo invisible
        </button>
        {codigoGuardado("admin") && (
          <button type="button" className={styles.btnLink} onClick={() => ir("organizador")}>
            Panel del organizador
          </button>
        )}
      </div>

      <p className={styles.kicker}>Amigo invisible · {grupo.nombre}</p>
      <h1 className={styles.title}>
        Hola, <span className={styles.orange}>{yo.nombre}</span>
      </h1>
    </>
  );
  const datosDelIntercambio = (
    <p className={styles.destacadoDatos}>
      <span>
        <Icono de={LuCalendarDays} /> {fechaLarga(grupo.fecha)} ·{" "}
        {faltan <= 0 ? "es hoy" : faltan === 1 ? "es mañana" : `faltan ${faltan} días`}
      </span>
      {grupo.presupuesto && (
        <span>
          <Icono de={LuWallet} /> {grupo.presupuesto}
        </span>
      )}
    </p>
  );

  // Antes del sorteo: está anotado, espera y completa su perfil
  if (grupo.estado === "pendiente") {
    const anotados = [yo.nombre, ...d.participantes.map((p) => p.nombre)];
    return (
      <>
        {cabecera}
        <div className={styles.destacado}>
          <p className={styles.destacadoEtiqueta}>
            <Icono de={LuHourglass} /> Ya estás en el grupo
          </p>
          <p className={styles.destacadoNombre}>Falta el sorteo</p>
          {datosDelIntercambio}
          <p className={styles.destacadoTexto}>
            {yo.organiza
              ? "Cuando hagas el sorteo desde tu panel, te llega un mail con a quién le regalás."
              : `Cuando ${grupo.organizador} haga el sorteo, te llega un mail con a quién le regalás.`}
          </p>
        </div>

        <EditorPerfil perfil={yo.perfil} hacer={hacer} />

        <div className={styles.panel}>
          <h2 className={styles.panelTitulo}>
            {anotados.length === 1 ? "Por ahora estás solo vos" : `Ya son ${anotados.length}`}
          </h2>
          <div className={styles.anotados}>
            {anotados.map((nombre) => (
              <span key={nombre} className={styles.gusto}>
                {nombre}
              </span>
            ))}
          </div>
        </div>

        <div className={styles.panel}>
          <Novedades acepta={yo.novedades} hacer={hacer} />
          <p className={styles.ayuda}>
            Tu página queda guardada en este navegador. Para entrar desde otro dispositivo, pedí tu link con tu mail
            en «¿Perdiste tu link?», en el inicio.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      {cabecera}

      {final ? (
        <div className={styles.destacado}>
          <p className={styles.destacadoEtiqueta}>
            <Icono de={LuPartyPopper} /> Terminó el juego
          </p>
          <p className={styles.destacadoNombre}>
            {final.miAmigo ? (
              <>
                Tu amigo invisible era <span className={styles.orange}>{final.miAmigo}</span>
              </>
            ) : (
              "Así quedó el sorteo"
            )}
          </p>
          <ul className={styles.sorteoFinal}>
            {final.sorteo.map((x) => (
              <li key={x.de}>
                <strong>{x.de}</strong> le regaló a <strong>{x.para}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className={styles.destacado}>
          <p className={styles.destacadoEtiqueta}>
            <Icono de={LuGift} /> Te toca regalarle a
          </p>
          <p className={styles.destacadoNombre}>{leRegalo}</p>
          {datosDelIntercambio}
          {tieneAlgo(perfilDeQuienRegalo) ? (
            <Gustos perfil={perfilDeQuienRegalo} />
          ) : (
            <p className={styles.destacadoTexto}>
              {leRegalo} todavía no contó qué le gusta y qué no. Cuando lo haga, aparece acá.
            </p>
          )}
        </div>
      )}

      {activo && !conPistas && (
        <p className={styles.nota}>
          {hayHistorial || d.misIntentos.length > 0
            ? "Las pistas se desactivaron en este grupo: ya no se mandan ni se adivina. Abajo queda lo que ya se mandó."
            : "En este grupo se juega sin pistas: quién te regala se sabe después del intercambio, cuando a todos les llega por mail cómo quedó el sorteo."}
        </p>
      )}

      {activo && perfilArriba.current && <EditorPerfil perfil={yo.perfil} hacer={hacer} />}

      {(conPistas || hayHistorial) && (
        <div className={styles.columnas}>
          <section className={styles.panel}>
            <div className={styles.panelCabecera}>
              <h2 className={styles.panelTitulo}>Tus pistas para {leRegalo}</h2>
              {conPistas && (
                <span className={pistasQuedan > 0 ? styles.chip : styles.chipNo}>
                  {pistasQuedan > 0 ? `Te quedan ${pistasQuedan} de ${limites.pistas}` : "Sin pistas"}
                </span>
              )}
            </div>
            {activo && conPistas && pistasQuedan > 0 && (
              <>
                <p className={styles.ayuda}>
                  Le llegan sin tu nombre. Tenés {limites.pistas} en todo el juego: usalas de a poco, que no vuelven.
                </p>
                <FormMensaje
                  placeholder="Una pista sobre vos, sin que sea obvia"
                  boton={pistasQuedan === 1 ? "Mandar la última pista" : "Mandar pista"}
                  icono={LuSend}
                  largo={limites.largo}
                  onEnviar={(texto, pedido) => hacer("pista", { texto, pedido })}
                />
              </>
            )}
            {activo && conPistas && pistasQuedan <= 0 && (
              <p className={styles.ayuda}>Ya usaste tus {limites.pistas} pistas.</p>
            )}
            {!conPistas && misPistas.length === 0 && <p className={styles.ayuda}>No le mandaste ninguna pista.</p>}
            {misPistas.length > 0 && (
              <ol className={styles.mensajes}>
                {misPistas.map((p, i) => (
                  <li key={p.id} className={styles.mensajeItem}>
                    <div className={styles.burbujaMia}>
                      <span className={styles.burbujaMeta}>
                        Pista {i + 1} · {cuando(p.fecha)}
                      </span>
                      {p.texto}
                    </div>
                    {p.respuesta ? (
                      <div className={styles.burbuja}>
                        <span className={styles.burbujaMeta}>
                          {leRegalo} te contestó · {cuando(p.respuesta.fecha)}
                        </span>
                        {p.respuesta.texto}
                      </div>
                    ) : (
                      conRespuestas && <p className={styles.sinRespuesta}>Todavía no te contestó.</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {intentosSobreMi.length > 0 && (
              <div className={styles.intentosAjenos}>
                {descubierto ? (
                  <p className={styles.ok}>
                    <Icono de={LuSearch} /> {leRegalo} adivinó que sos su amigo invisible.
                  </p>
                ) : (
                  <p className={styles.ayuda}>
                    {leRegalo} trató de adivinar quién es su amigo invisible y dijo:{" "}
                    {intentosSobreMi.map((i) => i.nombre).join(", ")}. Todavía no te descubrió.
                  </p>
                )}
              </div>
            )}
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitulo}>Pistas de tu amigo invisible</h2>
            {activo && conPistas && !conRespuestas && (
              <p className={styles.ayuda}>En este grupo las pistas no se contestan: se leen y se trata de adivinar.</p>
            )}
            {pistasRecibidas.length === 0 ? (
              <p className={styles.ayuda}>
                {activo && conPistas
                  ? "Todavía no te mandó ninguna. Cuando llegue una, te avisamos por mail."
                  : "No te mandó ninguna pista."}
              </p>
            ) : (
              <ol className={styles.mensajes}>
                {pistasRecibidas.map((p, i) => (
                  <li key={p.id} className={styles.mensajeItem}>
                    <div className={styles.burbuja}>
                      <span className={styles.burbujaMeta}>
                        Pista {i + 1} · {cuando(p.fecha)}
                      </span>
                      {p.texto}
                    </div>
                    {p.respuesta ? (
                      <div className={styles.burbujaMia}>
                        <span className={styles.burbujaMeta}>Tu respuesta · {cuando(p.respuesta.fecha)}</span>
                        {p.respuesta.texto}
                      </div>
                    ) : (
                      activo &&
                      conRespuestas && (
                        <FormMensaje
                          compacto
                          placeholder="Contestale (una sola vez)"
                          boton="Contestar"
                          icono={LuReply}
                          largo={limites.largo}
                          onEnviar={(texto, pedido) => hacer("responder", { pista: p.id, texto, pedido })}
                        />
                      )
                    )}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}

      {(conPistas || d.misIntentos.length > 0) && (
        <Adivinar d={d} activo={activo} habilitado={conPistas} hacer={hacer} />
      )}

      {activo && !perfilArriba.current && <EditorPerfil perfil={yo.perfil} hacer={hacer} />}

      <div className={styles.panel}>
        <Novedades acepta={yo.novedades} hacer={hacer} />
        <p className={styles.ayuda}>
          Este link es solo tuyo: no lo compartas, que con él cualquiera ve a quién le regalás. Para entrar desde otro
          dispositivo, usá el botón del mail del sorteo.
        </p>
      </div>
    </>
  );
}

// Cuadro para escribir una pista o una respuesta
function FormMensaje({ placeholder, boton, icono, largo, onEnviar, compacto = false }) {
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  // Mismo texto, mismo pedido: si se reintenta un envío que en realidad llegó, no se guarda dos veces
  const pedido = useRef(nuevoPedido());

  const cambiar = (e) => {
    setTexto(e.target.value);
    pedido.current = nuevoPedido();
  };

  const enviar = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;
    setEnviando(true);
    setError("");
    const r = await onEnviar(texto.trim(), pedido.current);
    setEnviando(false);
    if (r.status === "ok") {
      setTexto("");
      pedido.current = nuevoPedido();
    } else {
      setError(r.status === "datos_invalidos" ? "Escribí algo antes de mandarlo." : mensajeDe(r.status));
    }
  };

  return (
    <form className={compacto ? styles.formMensajeCompacto : styles.formMensaje} onSubmit={enviar}>
      <textarea
        className={styles.campo}
        value={texto}
        onChange={cambiar}
        placeholder={placeholder}
        maxLength={largo}
        rows={compacto ? 2 : 3}
        aria-label={placeholder}
      />
      <div className={styles.formMensajePie}>
        <span className={styles.contador}>
          {texto.length}/{largo}
        </span>
        <button className={styles.btnPrimario} type="submit" disabled={enviando || !texto.trim()}>
          <Icono de={icono} /> {enviando ? "Enviando..." : boton}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  );
}

// "habilitado": si el grupo juega con pistas. Si el organizador las apagó, quedan a la vista los intentos hechos.
function Adivinar({ d, activo, habilitado, hacer }) {
  const [elegido, setElegido] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState("");
  const pedido = useRef(nuevoPedido());

  const { misIntentos, participantes, limites } = d;
  const acierto = misIntentos.find((i) => i.acierto);
  const descartados = new Set(misIntentos.map((i) => i.nombre));
  const opciones = participantes.filter((p) => !descartados.has(p.nombre));
  const quedan = limites.intentos - misIntentos.length;

  const arriesgar = async (e) => {
    e.preventDefault();
    if (!elegido) return;
    const nombre = participantes.find((p) => p.id === elegido)?.nombre;
    setEnviando(true);
    setResultado("");
    const r = await hacer("adivinar", { participante: elegido, pedido: pedido.current });
    setEnviando(false);
    if (r.status === "ok") {
      pedido.current = nuevoPedido();
      setElegido("");
      if (!r.acierto) setResultado(`No es ${nombre}.`);
    } else {
      setResultado(mensajeDe(r.status));
    }
  };

  return (
    <section className={styles.panel}>
      <div className={styles.panelCabecera}>
        <h2 className={styles.panelTitulo}>¿Quién es tu amigo invisible?</h2>
        {!acierto && habilitado && (
          <span className={quedan > 0 ? styles.chip : styles.chipNo}>
            {quedan > 0 ? `Te quedan ${quedan} de ${limites.intentos} intentos` : "Sin intentos"}
          </span>
        )}
      </div>

      {acierto ? (
        <p className={styles.ok}>
          <Icono de={LuCircleCheck} /> ¡Adivinaste! Tu amigo invisible es <strong>{acierto.nombre}</strong>.
        </p>
      ) : activo && habilitado && quedan > 0 ? (
        <form className={styles.formLinea} onSubmit={arriesgar}>
          <select
            className={styles.campo}
            value={elegido}
            onChange={(e) => {
              setElegido(e.target.value);
              pedido.current = nuevoPedido();
            }}
            aria-label="Quién creés que es"
          >
            <option value="">Elegí a quién arriesgás</option>
            {opciones.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
          <button className={styles.btnPrimario} type="submit" disabled={enviando || !elegido}>
            <Icono de={LuSearch} /> {enviando ? "Fijándonos..." : "Arriesgar"}
          </button>
        </form>
      ) : (
        <p className={styles.ayuda}>
          {!activo
            ? "El juego terminó: arriba está quién era."
            : habilitado
              ? "Te quedaste sin intentos. Lo vas a saber cuando termine el juego."
              : "Con las pistas desactivadas ya no se arriesga. Lo vas a saber cuando termine el juego."}
        </p>
      )}
      {resultado && !acierto && <p className={styles.error}>{resultado}</p>}

      {misIntentos.length > 0 && (
        <ul className={styles.intentos}>
          {misIntentos.map((i) => (
            <li key={i.fecha + i.nombre} className={i.acierto ? styles.chipOk : styles.chipNo}>
              {i.nombre}: {i.acierto ? "sí" : "no"}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Novedades({ acepta, hacer }) {
  const [guardando, setGuardando] = useState(false);
  const cambiar = async (e) => {
    setGuardando(true);
    await hacer("novedades", { acepta: e.target.checked });
    setGuardando(false);
  };
  return (
    <label className={styles.check}>
      <input type="checkbox" checked={acepta} onChange={cambiar} disabled={guardando} />
      Quiero recibir novedades y promos de los cursos de WEARESRV
    </label>
  );
}
