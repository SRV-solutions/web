// Pruebas del monto mínimo y máximo del regalo. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { presupuesto } from "./presupuesto.js";

test("sin montos no hay presupuesto", () => {
  assert.deepEqual(presupuesto("", ""), { texto: "" });
  assert.deepEqual(presupuesto(null, undefined), { texto: "" });
  assert.deepEqual(presupuesto("  ", " $ "), { texto: "" });
});

test("con los dos montos queda el rango", () => {
  assert.deepEqual(presupuesto("10000", "20000"), { texto: "De $10.000 a $20.000" });
});

test("con uno solo queda el piso o el techo", () => {
  assert.deepEqual(presupuesto("", "20000"), { texto: "Hasta $20.000" });
  assert.deepEqual(presupuesto("10000", ""), { texto: "Desde $10.000" });
});

test("si el mínimo y el máximo son iguales queda un solo monto", () => {
  assert.deepEqual(presupuesto("15000", "15.000"), { texto: "$15.000" });
});

test("acepta los montos como se escriben en Argentina", () => {
  assert.deepEqual(presupuesto("$10.000", " 25.500 "), { texto: "De $10.000 a $25.500" });
  assert.deepEqual(presupuesto("$ 1.000.000", ""), { texto: "Desde $1.000.000" });
  assert.deepEqual(presupuesto("", "500"), { texto: "Hasta $500" });
});

test("rechaza lo que no es un monto en pesos enteros", () => {
  for (const malo of ["20 mil", "10k", "15,50", "20,000", "1.00", "10.0000", "-5000", "0", "000", "123456789"]) {
    assert.deepEqual(presupuesto(malo, ""), { error: "montoInvalido" }, `mínimo «${malo}»`);
    assert.deepEqual(presupuesto("", malo), { error: "montoInvalido" }, `máximo «${malo}»`);
  }
});

test("el mínimo no puede pasar al máximo", () => {
  assert.deepEqual(presupuesto("30000", "20000"), { error: "montoAlReves" });
});

test("el texto más largo entra en lo que guarda el juego (40 caracteres)", () => {
  const { texto } = presupuesto("99.999.998", "99999999");
  assert.equal(texto, "De $99.999.998 a $99.999.999");
  assert.ok(texto.length <= 40);
});
