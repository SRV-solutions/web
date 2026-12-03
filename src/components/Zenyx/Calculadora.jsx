import { useState } from "react";
import styles from "./style.module.css";
import { whatsappLink } from "../../data/legal";
import { PRECIOS, pesos } from "./contenido";

// Cuánto sale Zenyx para una inmobiliaria: los contratos los paga el propietario (se descuentan de su liquidación),
// las ventas son opcionales por sucursal y la inmobiliaria se queda con una parte de cada Plan Hogar.
const MAXIMO_CONTRATOS = 20000;
const MAXIMO_SUCURSALES = 200;
const PORCENTAJES_HOGAR = [0, 10, 20, 30];

const aNumero = (texto, maximo) => Math.min(maximo, Math.max(0, Math.floor(Number(texto)) || 0));
const cantidad = (n, uno, varios) => `${n.toLocaleString("es-AR")} ${n === 1 ? uno : varios}`;

export default function Calculadora({ onContacto }) {
  // Los números se guardan como texto para que el campo se pueda vaciar mientras se escribe
  const [valores, setValores] = useState({ contratos: "300", sucursales: "2" });
  const [ventas, setVentas] = useState(false);
  const [hogar, setHogar] = useState(10);

  const contratos = aNumero(valores.contratos, MAXIMO_CONTRATOS);
  const sucursales = aNumero(valores.sucursales, MAXIMO_SUCURSALES);

  const pagaPropietarios = contratos * PRECIOS.porContrato;
  const pagaInmobiliaria = ventas ? sucursales * PRECIOS.ventasPorSucursal : 0;
  const planes = Math.round((contratos * hogar) / 100);
  const ganaInmobiliaria = planes * PRECIOS.planHogar * PRECIOS.parteInmobiliaria;
  const saldo = ganaInmobiliaria - pagaInmobiliaria;

  const mensaje =
    `Hola, quiero una demo de Zenyx. Mi inmobiliaria administra ${cantidad(contratos, "contrato", "contratos")} ` +
    `y tiene ${cantidad(sucursales, "sucursal", "sucursales")}` +
    `${ventas ? ", y nos interesan ventas, portales y sitio web" : ""}.`;

  const cambiar = (campo) => (e) => setValores({ ...valores, [campo]: e.target.value });

  return (
    <div className={styles.calculadora} id="calculadora">
      <div className={styles.calculadoraEncabezado}>
        <h3 className={styles.calculadoraTitulo}>Calculá cuánto sale para tu inmobiliaria</h3>
        <p className={styles.calculadoraBajada}>
          Poné cuántos contratos de alquiler administran y mirá quién paga qué cada mes.
        </p>
      </div>

      <div className={styles.calculadoraCampos}>
        <div className={styles.calcCampo}>
          <label htmlFor="calc-contratos">Contratos de alquiler</label>
          <input
            id="calc-contratos"
            type="number"
            inputMode="numeric"
            min="0"
            max={MAXIMO_CONTRATOS}
            step="1"
            value={valores.contratos}
            onChange={cambiar("contratos")}
          />
        </div>

        <div className={styles.calcCampo}>
          <label htmlFor="calc-sucursales">Sucursales</label>
          <input
            id="calc-sucursales"
            type="number"
            inputMode="numeric"
            min="0"
            max={MAXIMO_SUCURSALES}
            step="1"
            value={valores.sucursales}
            onChange={cambiar("sucursales")}
          />
        </div>

        <div className={styles.calcCampo}>
          <span id="calc-ventas-etiqueta">Ventas, portales y sitio web</span>
          <div className={styles.calculadoraSelector} role="group" aria-labelledby="calc-ventas-etiqueta">
            {[false, true].map((v) => (
              <button
                key={String(v)}
                type="button"
                aria-pressed={ventas === v}
                className={ventas === v ? styles.calculadoraOpcionActiva : styles.calculadoraOpcion}
                onClick={() => setVentas(v)}
              >
                {v ? "Sí" : "No"}
              </button>
            ))}
          </div>
          <span className={styles.calcAyuda}>Opcional: {pesos(PRECIOS.ventasPorSucursal)} por sucursal por mes.</span>
        </div>

        <div className={styles.calcCampo}>
          <span id="calc-hogar-etiqueta">Inquilinos con Plan Hogar</span>
          <div className={styles.calculadoraSelector} role="group" aria-labelledby="calc-hogar-etiqueta">
            {PORCENTAJES_HOGAR.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={hogar === p}
                className={hogar === p ? styles.calculadoraOpcionActiva : styles.calculadoraOpcion}
                onClick={() => setHogar(p)}
              >
                {p}%
              </button>
            ))}
          </div>
          <span className={styles.calcAyuda}>
            Es opcional para cada inquilino: {pesos(PRECIOS.planHogar)} por mes. Es un supuesto, no una promesa.
          </span>
        </div>
      </div>

      <div className={styles.calculadoraResultado} aria-live="polite">
        <p className={styles.calculadoraRotulo}>Lo que paga la inmobiliaria por mes</p>
        <p className={styles.calculadoraTotal}>{pesos(pagaInmobiliaria)}</p>
        <ul className={styles.calculadoraDetalle}>
          <li>
            <span>
              Contratos: {cantidad(contratos, "contrato", "contratos")} × {pesos(PRECIOS.porContrato)}, lo pagan los
              propietarios
            </span>
            <strong>{pesos(pagaPropietarios)}</strong>
          </li>
          {ventas && (
            <li>
              <span>
                Ventas: {cantidad(sucursales, "sucursal", "sucursales")} × {pesos(PRECIOS.ventasPorSucursal)}
              </span>
              <strong>{pesos(pagaInmobiliaria)}</strong>
            </li>
          )}
          {hogar > 0 && (
            <li className={styles.calculadoraGana}>
              <span>
                Gana la inmobiliaria: {cantidad(planes, "Plan Hogar", "Planes Hogar")} ×{" "}
                {Math.round(PRECIOS.parteInmobiliaria * 100)}% de {pesos(PRECIOS.planHogar)}
              </span>
              <strong>+ {pesos(ganaInmobiliaria)}</strong>
            </li>
          )}
        </ul>
        {(ventas || hogar > 0) && (
          <p className={styles.calculadoraSaldo}>
            {saldo >= 0 ? "A favor de la inmobiliaria: " : "Le queda pagar: "}
            <strong>{pesos(Math.abs(saldo))}</strong> por mes.
          </p>
        )}
        <p className={styles.calculadoraNota}>
          Es una estimación. Precios en pesos, con ajuste trimestral por IPC.
        </p>
        <a
          href={whatsappLink(mensaje)}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.btnPrimary}
          onClick={onContacto}
        >
          Pedir una demo con estos números →
        </a>
      </div>
    </div>
  );
}
