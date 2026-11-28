import React, { useState } from "react";
import Icono from "../Icono";
import { LuCircleCheck, LuHeart, LuPencil, LuThumbsDown } from "react-icons/lu";
import styles from "./style.module.css";
import { mensajeDe } from "./api";
import { GUSTOS_MAX, LARGO_GUSTO } from "./reglas";

// El perfil de cada uno: hasta GUSTOS_MAX cosas que le gustan y otras tantas que no. Lo ve solo quien le
// regala (en el mail del sorteo y en su página), para saber por dónde ir y por dónde no.
const EJEMPLOS = {
  gustos: ["El mate", "Las novelas de misterio", "Cocinar"],
  noGustos: ["Lo muy dulce", "Las velas aromáticas", "Los adornos"],
};

const rellenar = (lista = []) => Array.from({ length: GUSTOS_MAX }, (_, i) => lista[i] || "");

// Del perfil guardado ({ gustos: [...], noGustos: [...] }) a los campos del formulario, y de vuelta
export const aCampos = (perfil) => ({ gustos: rellenar(perfil?.gustos), noGustos: rellenar(perfil?.noGustos) });
export const sinVacios = (campos) => ({
  gustos: campos.gustos.map((t) => t.trim()).filter(Boolean),
  noGustos: campos.noGustos.map((t) => t.trim()).filter(Boolean),
});
export const tieneAlgo = (perfil) => Boolean(perfil?.gustos?.length || perfil?.noGustos?.length);

// Los seis campos: van dentro de un <form>
export function CamposPerfil({ valor, onCambiar }) {
  const cambiar = (lista, i, texto) =>
    onCambiar({ ...valor, [lista]: valor[lista].map((actual, j) => (j === i ? texto : actual)) });

  const grupo = (lista, titulo, icono) => (
    <div className={styles.grupoGustos}>
      <span className={styles.gustosTitulo}>
        <Icono de={icono} /> {titulo}
      </span>
      {valor[lista].map((texto, i) => (
        <input
          key={i}
          className={styles.campo}
          value={texto}
          onChange={(e) => cambiar(lista, i, e.target.value)}
          placeholder={EJEMPLOS[lista][i] || ""}
          aria-label={`${titulo}: ${i + 1}`}
          maxLength={LARGO_GUSTO}
          autoComplete="off"
        />
      ))}
    </div>
  );

  return (
    <div className={styles.camposPerfil}>
      {grupo("gustos", "Tres cosas que te gustan", LuHeart)}
      {grupo("noGustos", "Tres cosas que no te gustan", LuThumbsDown)}
    </div>
  );
}

// Los gustos de alguien, para leer: los de aquel a quien le regala ("Le gusta") o los propios ("Te gusta")
export function Gustos({ perfil, propio = false }) {
  const renglon = (cosas, titulo, icono) =>
    cosas.length > 0 && (
      <li className={styles.gustosFila}>
        <span className={styles.gustosTitulo}>
          <Icono de={icono} /> {titulo}
        </span>
        {cosas.map((c) => (
          <span key={c} className={styles.gusto}>
            {c}
          </span>
        ))}
      </li>
    );
  return (
    <ul className={styles.gustos}>
      {renglon(perfil.gustos, propio ? "Te gusta" : "Le gusta", LuHeart)}
      {renglon(perfil.noGustos, propio ? "No te gusta" : "No le gusta", LuThumbsDown)}
    </ul>
  );
}

// El recuadro "Tu perfil" de la página de cada uno: lo muestra y lo deja cambiar
export function EditorPerfil({ perfil, hacer }) {
  const completo = tieneAlgo(perfil);
  const [editando, setEditando] = useState(!completo);
  const [campos, setCampos] = useState(() => aCampos(perfil));
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null); // { tipo: "ok" | "error", texto }

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setAviso(null);
    const r = await hacer("perfil", sinVacios(campos));
    setGuardando(false);
    if (r.status === "ok") {
      setCampos(aCampos(r.yo.perfil));
      setEditando(!tieneAlgo(r.yo.perfil));
      setAviso({ tipo: "ok", texto: "Guardado." });
    } else {
      setAviso({
        tipo: "error",
        texto: r.status === "datos_invalidos" ? "Sin links ni direcciones web, por favor." : mensajeDe(r.status),
      });
    }
  };

  return (
    <section className={styles.panel}>
      <div className={styles.panelCabecera}>
        <h2 className={styles.panelTitulo}>Tu perfil</h2>
        {!editando && (
          <button type="button" className={styles.btnChico} onClick={() => setEditando(true)}>
            <Icono de={LuPencil} /> Cambiar
          </button>
        )}
      </div>
      <p className={styles.ayuda}>
        {completo
          ? "Lo ve solo tu amigo invisible, para saber por dónde ir con el regalo."
          : "Contale a tu amigo invisible qué te gusta y qué no, así sabe por dónde ir con el regalo. Lo ve solo él o ella."}
      </p>
      {editando ? (
        <form className={styles.form} onSubmit={guardar}>
          <CamposPerfil valor={campos} onCambiar={setCampos} />
          <div className={styles.filaAcciones}>
            <button className={styles.btnPrimario} type="submit" disabled={guardando}>
              {guardando ? "Guardando..." : "Guardar mi perfil"}
            </button>
            {completo && (
              <button
                type="button"
                className={styles.btnSecundario}
                onClick={() => {
                  setCampos(aCampos(perfil));
                  setEditando(false);
                }}
                disabled={guardando}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      ) : (
        <Gustos perfil={perfil} propio />
      )}
      {aviso && (
        <p className={aviso.tipo === "ok" ? styles.ok : styles.error}>
          {aviso.tipo === "ok" && <Icono de={LuCircleCheck} />} {aviso.texto}
        </p>
      )}
    </section>
  );
}
