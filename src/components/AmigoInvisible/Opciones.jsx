import styles from "./style.module.css";
import { INTENTOS_MAX, PISTAS_MAX } from "./reglas";

// Un interruptor de activado / desactivado, con su explicación al costado
function Interruptor({ titulo, detalle, activo, onCambiar, disabled = false }) {
  return (
    <label className={disabled ? `${styles.interruptor} ${styles.interruptorQuieto}` : styles.interruptor}>
      <span className={styles.interruptorTexto}>
        <strong>{titulo}</strong>
        <span>{detalle}</span>
      </span>
      <span className={styles.interruptorControl}>
        <input
          type="checkbox"
          role="switch"
          checked={activo}
          disabled={disabled}
          onChange={(e) => onCambiar(e.target.checked)}
        />
        <span className={styles.interruptorPista} aria-hidden="true" />
        <span className={styles.interruptorEstado} aria-hidden="true">
          {activo ? "Activado" : "Desactivado"}
        </span>
      </span>
    </label>
  );
}

// Lo que el organizador puede prender o apagar del juego: las pistas anónimas (y con ellas, adivinar) y las
// respuestas a las pistas. Se usa al armar el grupo y en el panel. Las hace cumplir el Apps Script.
// "onCambiar" recibe solo lo que cambió: { pistas } o { respuestas }.
export default function OpcionesJuego({ pistas, respuestas, onCambiar, ocupado = false }) {
  return (
    <div className={styles.opciones}>
      <Interruptor
        titulo="Pistas anónimas"
        detalle={`Cada uno le puede mandar hasta ${PISTAS_MAX} pistas a quien le regala, y tiene ${INTENTOS_MAX} intentos para adivinar quién es su amigo invisible.`}
        activo={pistas}
        disabled={ocupado}
        onCambiar={(valor) => onCambiar({ pistas: valor })}
      />
      <Interruptor
        titulo="Respuestas a las pistas"
        detalle={
          pistas
            ? "Quien recibe una pista la puede contestar una vez, sin saber quién se la mandó."
            : "Para que se puedan contestar, primero activá las pistas."
        }
        activo={pistas && respuestas}
        disabled={ocupado || !pistas}
        onCambiar={(valor) => onCambiar({ respuestas: valor })}
      />
    </div>
  );
}
