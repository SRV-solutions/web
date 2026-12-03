import { useState } from "react";
import { Link } from "react-router-dom";
import Icono from "../Icono";
import { LuArrowLeft, LuCircleCheck, LuLightbulb, LuMail, LuUserPlus, LuUsers } from "react-icons/lu";
import styles from "./style.module.css";
import CrearGrupo from "./CrearGrupo";
import { codigoGuardado } from "./sesion";
import { llamar, mensajeDe } from "./api";
import { INTENTOS_MAX, MAX_PARTICIPANTES, MIN_PARTICIPANTES, PISTAS_MAX } from "./reglas";

export default function Inicio({ ir }) {
  const tieneJuego = Boolean(codigoGuardado("c"));
  const tienePanel = Boolean(codigoGuardado("admin"));

  return (
    <>
      {(tieneJuego || tienePanel) && (
        <div className={styles.volver}>
          {tieneJuego && (
            <button type="button" className={styles.btnLink} onClick={() => ir("participante")}>
              <Icono de={LuArrowLeft} /> Volver a mi página del juego
            </button>
          )}
          {tienePanel && (
            <button type="button" className={styles.btnLink} onClick={() => ir("organizador")}>
              <Icono de={LuArrowLeft} /> Volver al panel del organizador
            </button>
          )}
        </div>
      )}

      <p className={styles.kicker}>Gratis · Sin registrarse · Con pistas anónimas</p>
      <h1 className={styles.title}>
        Amigo invisible <span className={styles.orange}>online</span>
      </h1>
      <p className={styles.lead}>
        Armá el grupo y pasá el link por WhatsApp: cada uno se anota solo y cuenta qué le gusta y qué no. Cuando
        están todos, hacés el sorteo y a cada uno le llega un mail con a quién le regala. Y si querés sumarle
        juego, cada uno le puede mandar hasta {PISTAS_MAX} pistas anónimas a quien le tocó, y todos tratan de
        adivinar quién es su amigo invisible.
      </p>

      <ol className={styles.pasos}>
        <li className={styles.paso}>
          <Icono de={LuUsers} className={styles.pasoIcono} />
          <h2>Armá el grupo</h2>
          <p>
            Nombre, fecha del intercambio y monto del regalo, con mínimo y máximo. Te damos un link para pasar por
            WhatsApp: no hace falta cargar a nadie.
          </p>
        </li>
        <li className={styles.paso}>
          <Icono de={LuUserPlus} className={styles.pasoIcono} />
          <h2>Cada uno se anota</h2>
          <p>
            Con su mail, y cuenta tres cosas que le gustan y tres que no, así quien le regale sabe por dónde ir.
          </p>
        </li>
        <li className={styles.paso}>
          <Icono de={LuMail} className={styles.pasoIcono} />
          <h2>Sorteo por mail</h2>
          <p>
            Cuando están todos, hacés el sorteo: a cada uno le llega a quién le regala y el link a su página. Ni el
            organizador sabe a quién le tocó quién.
          </p>
        </li>
        <li className={styles.paso}>
          <Icono de={LuLightbulb} className={styles.pasoIcono} />
          <h2>Pistas y a adivinar</h2>
          <p>
            Es opcional: si las dejás activadas, cada uno tiene {PISTAS_MAX} pistas anónimas para todo el juego y{" "}
            {INTENTOS_MAX} intentos para descubrir a su amigo invisible. El día después del intercambio, a todos les
            llega cómo quedó el sorteo.
          </p>
        </li>
      </ol>

      <CrearGrupo />

      <Reenviar />

      <div className={styles.preguntas}>
        <h2>Preguntas frecuentes</h2>
        <details>
          <summary>¿Hay que crear una cuenta?</summary>
          <p>
            No. Cada uno se anota con su nombre y su mail desde el link del grupo, y el día del sorteo le llega por
            mail un link que es solo suyo para entrar a su página. Si lo pierde, lo pide de nuevo con su mail en
            «¿Perdiste tu link?».
          </p>
        </details>
        <details>
          <summary>¿Y si alguien no puede anotarse solo?</summary>
          <p>
            Lo suma el organizador desde su panel, con su nombre y su mail, y le llega un mail con el link a su
            página. También puede sacar a quien se anotó por error, siempre antes del sorteo.
          </p>
        </details>
        <details>
          <summary>¿Quién ve lo que me gusta y lo que no?</summary>
          <p>
            Solo tu amigo invisible: la persona a la que le tocó regalarte. Lo podés completar o cambiar desde tu
            página hasta el día del intercambio.
          </p>
        </details>
        <details>
          <summary>¿El organizador ve quién le regala a quién?</summary>
          <p>
            No. Desde su panel ve quién se anotó, quién ya entró a su página y le puede reenviar el mail a quien no
            lo encuentre, pero el sorteo es secreto para todos hasta el final.
          </p>
        </details>
        <details>
          <summary>¿Cuántas pistas se pueden mandar?</summary>
          <p>
            {PISTAS_MAX} por persona en todo el juego, no por día: conviene guardarlas. Cada pista se puede contestar
            una vez.
          </p>
        </details>
        <details>
          <summary>¿Se puede jugar sin pistas?</summary>
          <p>
            Sí, las pistas y las respuestas son opcionales. El organizador las activa o desactiva al armar el grupo
            o después, desde su panel: puede sacar las pistas (y con ellas, el adivinar) o dejar las pistas y sacar
            solo las respuestas. Sin pistas queda el amigo invisible de siempre: el sorteo y lo que le gusta a cada
            uno.
          </p>
        </details>
        <details>
          <summary>¿Cuántos pueden participar?</summary>
          <p>
            De {MIN_PARTICIPANTES} a {MAX_PARTICIPANTES} personas, contando al organizador si también juega. Cada uno
            necesita su propio mail.
          </p>
        </details>
        <details>
          <summary>¿Qué pasa con los mails?</summary>
          <p>
            Los usamos para el juego y quedan registrados en WEARESRV. Solo le mandamos novedades a quien lo pide
            tildando la casilla. Más detalles en la <Link to="/privacidad">política de privacidad</Link>.
          </p>
        </details>
      </div>

      <p className={styles.firma}>
        Amigo Invisible SRV es gratis y lo hace <Link to="/">WEARESRV</Link>, donde enseñamos programación, IA y
        Excel.
      </p>
    </>
  );
}

// "Perdí el mail": le manda a esa dirección todos sus links (de participante y de organizador)
function Reenviar() {
  const [envio, setEnvio] = useState("inicial"); // inicial | enviando | listo | error
  const [error, setError] = useState("");

  const pedir = async (e) => {
    e.preventDefault();
    const mail = new FormData(e.target).get("mail");
    setEnvio("enviando");
    const r = await llamar("reenviar", { mail });
    if (r.status === "ok") {
      setEnvio("listo");
      return;
    }
    setError(r.status === "datos_invalidos" ? "Revisá el mail: parece que tiene un error." : mensajeDe(r.status));
    setEnvio("error");
  };

  return (
    <div className={styles.panel} id="perdi-mi-link">
      <h2 className={styles.panelTitulo}>¿Perdiste tu link?</h2>
      {envio === "listo" ? (
        <p className={styles.ok}>
          <Icono de={LuCircleCheck} /> Si ese mail está en algún amigo invisible, te llega en unos minutos un mail con
          tus links. Revisá también el spam.
        </p>
      ) : (
        <form className={styles.formLinea} onSubmit={pedir}>
          <p className={styles.ayuda}>Escribí tu mail y te mandamos de nuevo el link a tu página o a tu panel de organizador.</p>
          <input className={styles.campo} type="email" name="mail" placeholder="Tu mail" required autoComplete="email" aria-label="Tu mail" />
          <button className={styles.btnSecundario} type="submit" disabled={envio === "enviando"}>
            {envio === "enviando" ? "Enviando..." : "Mandarme mis links"}
          </button>
          {envio === "error" && <p className={styles.error}>{error}</p>}
        </form>
      )}
    </div>
  );
}
