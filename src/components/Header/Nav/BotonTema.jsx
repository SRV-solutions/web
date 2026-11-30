import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { LuMoon, LuSun } from "react-icons/lu";
import { guardarPreferido, leerPreferido, temaDeRuta, tieneTema } from "../../../data/tema";

// Botón de modo claro / oscuro (arriba a la derecha). Es el único que toca data-tema después de cargar:
// lo pone en "claro" en las páginas que ya tienen modo claro (src/data/tema.js) si se eligió así,
// y lo saca en las demás.
export default function BotonTema({ className }) {
  const { pathname } = useLocation();
  const [preferido, setPreferido] = useState(() => leerPreferido());
  const tema = temaDeRuta(preferido, pathname);

  useEffect(() => {
    const raiz = document.documentElement;
    if (tema === "claro") raiz.dataset.tema = "claro";
    else delete raiz.dataset.tema;
    // La barra del navegador del celular, del mismo color que el fondo del tema (sale de src/tema.css)
    const meta = document.querySelector('meta[name="theme-color"]');
    const fondo = getComputedStyle(raiz).getPropertyValue("--fondo").trim();
    if (meta && fondo) meta.setAttribute("content", fondo);
  }, [tema]);

  if (!tieneTema(pathname)) return null;

  const claro = tema === "claro";
  const cambiar = () => {
    const nuevo = claro ? "oscuro" : "claro";
    guardarPreferido(nuevo);
    setPreferido(nuevo);
  };

  return (
    <button
      type="button"
      className={className}
      onClick={cambiar}
      aria-label={claro ? "Pasar a modo oscuro" : "Pasar a modo claro"}
      title={claro ? "Modo oscuro" : "Modo claro"}
    >
      {claro ? <LuMoon aria-hidden="true" focusable="false" /> : <LuSun aria-hidden="true" focusable="false" />}
    </button>
  );
}
