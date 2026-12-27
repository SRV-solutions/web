import test from "node:test";
import assert from "node:assert/strict";
import { calcularPlancha } from "./plancha.js";

test("100 stickers de 5 cm: 35 por hoja en plancha y 28 cortados uno por uno, como en TrazAr", () => {
  const datos = { cantidad: 100, ancho: 50, alto: 50 };
  const plancha = calcularPlancha(datos);
  assert.deepEqual([plancha.porHoja, plancha.hojas, plancha.sobran], [35, 3, 5]);
  const individual = calcularPlancha({ ...datos, corte: "individual" });
  assert.deepEqual([individual.porHoja, individual.hojas], [28, 4]);
});

test("gira el sticker solo si así entran más", () => {
  const plan = calcularPlancha({ cantidad: 10, ancho: 80, alto: 130 });
  assert.equal(plan.girado, true);
  assert.equal(plan.porHoja, 8);
  assert.equal(calcularPlancha({ cantidad: 10, ancho: 50, alto: 50 }).girado, false);
});

test("sin datos no calcula y una medida enorme no entra", () => {
  assert.equal(calcularPlancha({ cantidad: NaN, ancho: 50, alto: 50 }), null);
  assert.equal(calcularPlancha({ cantidad: 0, ancho: 50, alto: 50 }), null);
  assert.equal(calcularPlancha({ cantidad: 5, ancho: 600, alto: 600 }).porHoja, 0);
});
