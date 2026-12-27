import { useState } from "react";
import styles from "./style.module.css";
import { CORTES, HOJA, calcularPlancha } from "./plancha";

const soloNumeros = (texto) => texto.replace(/\D/g, "").slice(0, 5);
const numero = (n) => n.toLocaleString("es-AR");

// La primera hoja a escala: azul lo que se pidió, punteado los lugares libres
function Hoja({ plan, cantidad }) {
  const { columnas, filas, ancho, alto, separacion, porHoja } = plan;
  const inicioX = (HOJA.ancho - columnas * ancho - (columnas - 1) * separacion) / 2;
  const inicioY = (HOJA.alto - filas * alto - (filas - 1) * separacion) / 2;
  // Con stickers muy chicos serían miles de dibujos: se muestra solo el área que ocupan
  const muchos = porHoja > 600;
  return (
    <svg
      className={styles.hoja}
      viewBox={`-4 -4 ${HOJA.ancho + 8} ${HOJA.alto + 8}`}
      role="img"
      aria-label={`Hoja A3 con ${porHoja} stickers: ${columnas} de ancho por ${filas} de alto`}
    >
      <rect className={styles.hojaPapel} width={HOJA.ancho} height={HOJA.alto} rx="3" />
      {muchos ? (
        <rect
          className={styles.sticker}
          x={inicioX}
          y={inicioY}
          width={HOJA.ancho - 2 * inicioX}
          height={HOJA.alto - 2 * inicioY}
        />
      ) : (
        Array.from({ length: porHoja }, (_, i) => (
          <rect
            key={i}
            className={i < cantidad ? styles.sticker : styles.stickerLibre}
            x={inicioX + (i % columnas) * (ancho + separacion)}
            y={inicioY + Math.floor(i / columnas) * (alto + separacion)}
            width={ancho}
            height={alto}
            rx={Math.min(ancho, alto) * 0.12}
          />
        ))
      )}
    </svg>
  );
}

const CAMPOS = [
  { id: "cantidad", texto: "Cuántos" },
  { id: "ancho", texto: "Ancho (mm)" },
  { id: "alto", texto: "Alto (mm)" },
];

export default function Calculadora() {
  const [datos, setDatos] = useState({ cantidad: "100", ancho: "50", alto: "50" });
  const [corte, setCorte] = useState("plancha");
  const cantidad = Number(datos.cantidad);
  const plan = calcularPlancha({ cantidad, ancho: Number(datos.ancho), alto: Number(datos.alto), corte });

  return (
    <div className={styles.calculadora}>
      <div className={styles.calculadoraDatos}>
        <h3>Probala: ¿cuántas hojas A3 van?</h3>
        <div className={styles.calculadoraCampos}>
          {CAMPOS.map((c) => (
            <label key={c.id} className={styles.campo}>
              <span>{c.texto}</span>
              <input
                type="text"
                inputMode="numeric"
                value={datos[c.id]}
                onChange={(e) => setDatos((d) => ({ ...d, [c.id]: soloNumeros(e.target.value) }))}
              />
            </label>
          ))}
        </div>
        <fieldset className={styles.grupo}>
          <legend>Cómo se los lleva</legend>
          <div className={styles.chips}>
            {Object.entries(CORTES).map(([id, c]) => (
              <label key={id} className={styles.chip}>
                <input type="radio" name="corte" checked={corte === id} onChange={() => setCorte(id)} />
                <span>{c.texto}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className={styles.calculadoraResultado} role="status">
          {!plan && <p>Completá la cantidad y las medidas.</p>}
          {plan && !plan.porHoja && <p>Esa medida no entra en una hoja A3.</p>}
          {plan && plan.porHoja > 0 && (
            <>
              <p className={styles.calculadoraTotal}>
                {numero(plan.hojas)} {plan.hojas === 1 ? "hoja" : "hojas"}
              </p>
              <p>
                Entran {numero(plan.porHoja)} por hoja ({plan.columnas} × {plan.filas}
                {plan.girado ? ", girados" : ""})
                {plan.sobran > 0 ? ` y sobran ${numero(plan.sobran)} ${plan.sobran === 1 ? "lugar" : "lugares"}` : ""}.
              </p>
            </>
          )}
        </div>
        <p className={styles.notaChica}>
          Con 15 mm de margen y {CORTES[corte].separacion} mm entre stickers. En TrazAr, el margen y la separación son los
          de tus máquinas, y con las hojas sale el precio de tu lista.
        </p>
      </div>
      {plan?.porHoja > 0 && <Hoja plan={plan} cantidad={cantidad} />}
    </div>
  );
}
