import styles from "./style.module.css";

// La etiqueta que imprime TrazAr en lugar del papelito. El QR es de verdad: abre wearesrv.com/trazar.
// Es papel, así que queda blanca en los dos modos.
const QR =
  "M0 0h7v1h-7zM8 0h1v1h-1zM11 0h1v1h-1zM15 0h2v1h-2zM19 0h2v1h-2zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h1v1h-1zM11 1h2v1h-2zM14 1h2v1h-2zM20 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h2v1h-2zM13 2h3v1h-3zM19 2h2v1h-2zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM11 3h1v1h-1zM16 3h2v1h-2zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM9 4h1v1h-1zM13 4h1v1h-1zM17 4h1v1h-1zM19 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM14 5h1v1h-1zM19 5h2v1h-2zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM11 7h1v1h-1zM13 7h2v1h-2zM17 7h3v1h-3zM0 8h1v1h-1zM2 8h2v1h-2zM5 8h3v1h-3zM10 8h1v1h-1zM13 8h2v1h-2zM16 8h3v1h-3zM22 8h1v1h-1zM25 8h1v1h-1zM27 8h2v1h-2zM0 9h2v1h-2zM3 9h1v1h-1zM5 9h1v1h-1zM8 9h1v1h-1zM11 9h1v1h-1zM15 9h3v1h-3zM19 9h1v1h-1zM21 9h4v1h-4zM28 9h1v1h-1zM0 10h1v1h-1zM2 10h1v1h-1zM4 10h3v1h-3zM10 10h2v1h-2zM14 10h2v1h-2zM21 10h1v1h-1zM23 10h2v1h-2zM26 10h2v1h-2zM0 11h1v1h-1zM2 11h2v1h-2zM5 11h1v1h-1zM10 11h1v1h-1zM13 11h3v1h-3zM19 11h4v1h-4zM28 11h1v1h-1zM0 12h2v1h-2zM3 12h2v1h-2zM6 12h5v1h-5zM16 12h2v1h-2zM19 12h1v1h-1zM23 12h1v1h-1zM25 12h2v1h-2zM4 13h2v1h-2zM7 13h3v1h-3zM11 13h3v1h-3zM17 13h1v1h-1zM19 13h1v1h-1zM21 13h2v1h-2zM26 13h3v1h-3zM2 14h3v1h-3zM6 14h4v1h-4zM11 14h1v1h-1zM14 14h1v1h-1zM19 14h2v1h-2zM22 14h2v1h-2zM26 14h3v1h-3zM2 15h2v1h-2zM5 15h1v1h-1zM7 15h3v1h-3zM12 15h2v1h-2zM15 15h1v1h-1zM19 15h2v1h-2zM22 15h1v1h-1zM24 15h1v1h-1zM27 15h1v1h-1zM0 16h1v1h-1zM6 16h2v1h-2zM10 16h3v1h-3zM18 16h4v1h-4zM23 16h3v1h-3zM27 16h1v1h-1zM2 17h2v1h-2zM7 17h3v1h-3zM12 17h2v1h-2zM18 17h1v1h-1zM20 17h2v1h-2zM23 17h1v1h-1zM25 17h3v1h-3zM0 18h1v1h-1zM4 18h1v1h-1zM6 18h2v1h-2zM9 18h1v1h-1zM17 18h2v1h-2zM20 18h2v1h-2zM23 18h2v1h-2zM26 18h1v1h-1zM2 19h2v1h-2zM8 19h2v1h-2zM11 19h1v1h-1zM15 19h3v1h-3zM19 19h2v1h-2zM22 19h1v1h-1zM26 19h1v1h-1zM1 20h2v1h-2zM5 20h2v1h-2zM8 20h2v1h-2zM13 20h1v1h-1zM15 20h1v1h-1zM19 20h8v1h-8zM8 21h2v1h-2zM13 21h3v1h-3zM17 21h2v1h-2zM20 21h1v1h-1zM24 21h5v1h-5zM0 22h7v1h-7zM8 22h1v1h-1zM10 22h4v1h-4zM16 22h1v1h-1zM18 22h3v1h-3zM22 22h1v1h-1zM24 22h2v1h-2zM27 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM8 23h1v1h-1zM11 23h1v1h-1zM16 23h2v1h-2zM20 23h1v1h-1zM24 23h2v1h-2zM27 23h1v1h-1zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM10 24h1v1h-1zM12 24h1v1h-1zM14 24h2v1h-2zM20 24h5v1h-5zM26 24h3v1h-3zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h1v1h-1zM10 25h1v1h-1zM12 25h3v1h-3zM16 25h2v1h-2zM21 25h1v1h-1zM23 25h3v1h-3zM27 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM8 26h1v1h-1zM10 26h2v1h-2zM14 26h3v1h-3zM20 26h2v1h-2zM23 26h1v1h-1zM26 26h1v1h-1zM28 26h1v1h-1zM0 27h1v1h-1zM6 27h1v1h-1zM9 27h3v1h-3zM14 27h1v1h-1zM16 27h1v1h-1zM20 27h1v1h-1zM23 27h1v1h-1zM25 27h1v1h-1zM27 27h1v1h-1zM0 28h7v1h-7zM8 28h6v1h-6zM15 28h3v1h-3zM20 28h1v1h-1zM22 28h1v1h-1zM25 28h1v1h-1zM27 28h1v1h-1z";

const ETAPAS = ["En producción", "Corte", "Anillado", "Control"];

export default function Etiqueta() {
  return (
    <div className={styles.papel}>
      <div className={styles.papelArriba}>
        <strong>46FET</strong>
        <svg viewBox="0 0 29 29" role="img" aria-label="Código QR que abre esta página" shapeRendering="crispEdges">
          <path d={QR} fill="currentColor" />
        </svg>
      </div>
      <p className={styles.papelCliente}>Ana</p>
      <p>
        Termina en <b>4821</b>
      </p>
      <p className={styles.papelTrabajo}>2 × Apunte de química</p>
      <p>Tapa azul</p>
      <ul>
        {ETAPAS.map((e, i) => (
          <li key={e} className={i < 2 ? styles.papelHecha : undefined}>
            {e}
          </li>
        ))}
      </ul>
      <p>
        Para el <b>lunes 28</b>
      </p>
    </div>
  );
}
