// Pruebas del modo claro. Correr con: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { CLAVE_TEMA, tieneTema, temaDeRuta, leerPreferido, guardarPreferido } from "./tema.js";

const almacen = (inicial = {}) => {
  const datos = { ...inicial };
  return { getItem: (k) => (k in datos ? datos[k] : null), setItem: (k, v) => { datos[k] = String(v); }, datos };
};
const almacenRoto = { getItem() { throw new Error("bloqueado"); }, setItem() { throw new Error("bloqueado"); } };

// Todas las rutas de App.jsx, con los parámetros reemplazados por un valor de ejemplo
const app = fs.readFileSync(new URL("../App.jsx", import.meta.url), "utf8");
const RUTAS_APP = [...app.matchAll(/path="([^"]+)"/g)]
  .map((m) => m[1])
  .map((r) => (r === "*" ? "/no-existe" : r.replace(/:[^/]+/g, "ejemplo")));

test("App.jsx tiene rutas para probar", () => {
  assert.ok(RUTAS_APP.length > 30, `solo ${RUTAS_APP.length} rutas`);
});

test("en una página con tema manda la preferencia guardada", () => {
  assert.equal(tieneTema("/"), true);
  assert.equal(temaDeRuta("claro", "/"), "claro");
  assert.equal(temaDeRuta("oscuro", "/"), "oscuro");
});

test("las páginas de venta y de gracias de los cursos tienen modo claro", () => {
  for (const ruta of ["/python/inscripcion", "/full-stack/inscripcion", "/scratch/gracias", "/full-stack/gracias"]) {
    assert.equal(tieneTema(ruta), true, ruta);
  }
  assert.equal(tieneTema("/python/inscripcion/extra"), false);
});

test("las páginas institucionales tienen modo claro", () => {
  for (const ruta of ["/terminos", "/privacidad", "/arrepentimiento", "/baja", "/empresas", "/proximos-cursos",
    "/fundamentos-ia", "/certificates/ABC-123"]) {
    assert.equal(tieneTema(ruta), true, ruta);
  }
  assert.equal(tieneTema("/certificates/a/b"), false);
});

test("la guía de redes, los productos y el amigo invisible tienen modo claro", () => {
  for (const ruta of ["/redes", "/eventbox", "/sentryx", "/amigo-invisible", "/gestioncoop"]) {
    assert.equal(tieneTema(ruta), true, ruta);
  }
});

test("en una página que todavía no tiene modo claro es oscuro, aunque se haya elegido claro", () => {
  assert.equal(tieneTema("/el-develop"), false);
  assert.equal(temaDeRuta("claro", "/el-develop"), "oscuro");
});

test("una ruta parecida no se cuela", () => {
  assert.equal(tieneTema("//"), false);
  assert.equal(tieneTema("/?x=1"), false);
});

test("sin preferencia, con un valor raro o sin almacenamiento, es oscuro", () => {
  assert.equal(leerPreferido(almacen()), "oscuro");
  assert.equal(leerPreferido(almacen({ [CLAVE_TEMA]: "rosa" })), "oscuro");
  assert.equal(leerPreferido(almacenRoto), "oscuro");
  assert.equal(leerPreferido(undefined), "oscuro");
});

test("la elección queda guardada y se vuelve a leer", () => {
  const a = almacen();
  guardarPreferido("claro", a);
  assert.equal(leerPreferido(a), "claro");
  guardarPreferido("oscuro", a);
  assert.equal(leerPreferido(a), "oscuro");
});

test("si el navegador no deja guardar, no rompe la página", () => {
  assert.doesNotThrow(() => guardarPreferido("claro", almacenRoto));
});

// El script de index.html aplica el tema antes de pintar: en cada ruta tiene que decidir lo mismo que temaDeRuta
test("el script de index.html decide igual que el módulo en todas las rutas", () => {
  const html = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
  const bloque = html.match(/<script>\s*\/\/ Modo claro[\s\S]*?<\/script>/);
  assert.ok(bloque, "falta el script del modo claro en index.html");
  const codigo = bloque[0].replace(/^<script>|<\/script>$/g, "");
  for (const ruta of RUTAS_APP) {
    for (const guardado of [null, "claro", "oscuro", "rosa"]) {
      const raiz = { dataset: {} };
      const ctx = {
        location: { pathname: ruta },
        localStorage: almacen(guardado === null ? {} : { [CLAVE_TEMA]: guardado }),
        document: { documentElement: raiz },
      };
      vm.runInNewContext(codigo, ctx);
      const esperado = temaDeRuta(leerPreferido(ctx.localStorage), ruta);
      assert.equal(raiz.dataset.tema || "oscuro", esperado, `${ruta} con ${guardado}`);
    }
  }
});
