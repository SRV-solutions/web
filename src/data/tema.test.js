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

test("todas las páginas tienen modo claro: cursos, institucionales, productos, la 404 y una página nueva", () => {
  for (const ruta of ["/python/inscripcion", "/full-stack/inscripcion", "/scratch/gracias", "/terminos", "/baja",
    "/certificates/ABC-123", "/redes", "/sentryx", "/gestioncoop", "/zenyx", "/trazar", "/amigo-invisible", "/no-existe", "/una-pagina-nueva"]) {
    assert.equal(tieneTema(ruta), true, ruta);
  }
});

test("El Develop queda oscuro aunque se haya elegido claro", () => {
  for (const ruta of ["/el-develop", "/el-develop/"]) {
    assert.equal(tieneTema(ruta), false, ruta);
    assert.equal(temaDeRuta("claro", ruta), "oscuro", ruta);
  }
});

test("la excepción de El Develop no se come rutas parecidas", () => {
  assert.equal(tieneTema("/el-developers"), true);
  assert.equal(tieneTema("/develop"), true);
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

// color-scheme decide el color de lo que dibuja el navegador: el ícono del calendario, la lista de un <select>,
// las flechas de un número. tema.css lo cambia con el modo; si una página lo fija en dark, en modo claro esos
// controles quedan blancos sobre fondo claro.
test("solo tema.css pone color-scheme", () => {
  const src = new URL("../", import.meta.url);
  const conColorScheme = fs
    .readdirSync(src, { recursive: true })
    .filter((archivo) => archivo.endsWith(".css") && !archivo.endsWith("tema.css"))
    .filter((archivo) => /color-scheme\s*:/.test(fs.readFileSync(new URL(archivo.replace(/\\/g, "/"), src), "utf8")));
  assert.deepEqual(conColorScheme, []);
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
