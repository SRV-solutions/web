import React, { useState } from "react";
import Icono from "../Icono";
import { LuCheck, LuCopy, LuMessageCircle } from "react-icons/lu";
import styles from "./style.module.css";
import { copiar } from "./api";
import { linkDeInvitacion } from "./sesion";

// El link para que cada uno se anote solo: se copia o se manda por WhatsApp. Lo muestran la página al armar
// el grupo y el panel del organizador mientras no se haya hecho el sorteo.
export default function Invitacion({ codigo, grupo }) {
  const [copiado, setCopiado] = useState(false);
  const link = linkDeInvitacion(codigo);
  const mensaje = `Armé el amigo invisible «${grupo}». El que quiera jugar se anota acá: ${link}`;

  const alCopiar = async () => {
    if (!(await copiar(link))) return;
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  return (
    <div className={styles.invitacion}>
      <input
        className={styles.campo}
        value={link}
        readOnly
        onFocus={(e) => e.target.select()}
        aria-label="Link de invitación"
      />
      <div className={styles.filaAcciones}>
        <a
          className={styles.btnWhatsapp}
          href={`https://wa.me/?text=${encodeURIComponent(mensaje)}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icono de={LuMessageCircle} /> Mandar por WhatsApp
        </a>
        <button type="button" className={styles.btnSecundario} onClick={alCopiar}>
          <Icono de={copiado ? LuCheck : LuCopy} /> {copiado ? "Copiado" : "Copiar link"}
        </button>
      </div>
    </div>
  );
}
