import React, { useEffect, useState } from "react";
import Seo from "../Seo";
import styles from "./style.module.css";
import { codigoGuardado, tomarCodigoDeLaUrl, vinoDelLink } from "./sesion";
import Inicio from "./Inicio";
import Organizador from "./Organizador";
import Participante from "./Participante";
import Sumarse from "./Sumarse";

// Amigo invisible gratis: el organizador arma el grupo y pasa el link de invitación, cada uno se anota solo
// con su perfil (qué le gusta y qué no), el sorteo llega por mail y cada uno tiene su página para mandarle
// pistas anónimas a quien le regala, contestar las que recibe y adivinar quién es su amigo invisible. Todo
// el juego está en appscript-amigo-invisible.gs; la página le habla a través de
// netlify/functions/amigo-invisible.js (en local, con npm run dev y las variables AMIGO_ en el .env).
//
// Una sola ruta con cuatro vistas: el inicio (armar un grupo), la invitación para anotarse (#g=...), el panel
// del organizador (#admin=...) y la página de cada participante (#c=...). Los códigos de los links los guarda
// sesion.js.
const VISTA_DEL_LINK = { c: "participante", admin: "organizador", g: "sumarse" };

function vistaInicial() {
  const delLink = vinoDelLink();
  if (delLink) return VISTA_DEL_LINK[delLink];
  // Una invitación que quedó sin terminar va primero: se olvida al anotarse o al salir de ella
  if (codigoGuardado("g")) return "sumarse";
  if (codigoGuardado("c")) return "participante";
  if (codigoGuardado("admin")) return "organizador";
  return "inicio";
}

export default function AmigoInvisible() {
  const [vista, setVista] = useState(vistaInicial);
  // Cambia cuando llega otro código: la vista se arma de nuevo con el código nuevo
  const [version, setVersion] = useState(0);

  const ir = (destino) => {
    setVista(destino);
    window.scrollTo({ top: 0 });
  };

  // Un link pegado con la página ya abierta solo cambia el #: el navegador no recarga
  useEffect(() => {
    const alCambiar = () => {
      const tipo = tomarCodigoDeLaUrl();
      if (!tipo) return;
      setVersion((v) => v + 1);
      ir(VISTA_DEL_LINK[tipo]);
    };
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  return (
    <section className={styles.page}>
      <Seo pagina="/amigo-invisible" />
      <div className={styles.inner}>
        {vista === "participante" && <Participante key={version} ir={ir} />}
        {vista === "organizador" && <Organizador key={version} ir={ir} />}
        {vista === "sumarse" && <Sumarse key={version} ir={ir} />}
        {vista === "inicio" && <Inicio key={version} ir={ir} />}
      </div>
    </section>
  );
}
