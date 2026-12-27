import test from "node:test";
import assert from "node:assert/strict";
import { SUSPENDIDOS } from "./suspendidos.js";
import { cursosQueEntrega } from "./cursos.js";
import { handler } from "../functions/crear-preferencia.js";
import { CURSOS_TODO, UNIDADES, agregablesPara, packTodo } from "../../src/data/packs.js";
import { CURSOS_CON_PAGINA } from "../../src/data/seoCursos.js";

test("un curso suspendido no se ofrece en ninguna página ni pack", () => {
  for (const key of SUSPENDIDOS) {
    assert.ok(!CURSOS_CON_PAGINA.includes(key));
    assert.ok(!CURSOS_TODO.includes(key));
    assert.ok(!packTodo().cursos.some((c) => c.key === key));
    for (const u of UNIDADES) assert.ok(!agregablesPara(u.key).includes(key), u.key);
  }
});

test("crear-preferencia rechaza lo que incluya un curso suspendido", async () => {
  const pedir = (curso) =>
    handler({ httpMethod: "POST", headers: { origin: "https://wearesrv.com" }, body: JSON.stringify({ curso }) });
  for (const curso of ["excel", "excel-scripting", "pack-excel-python", "pack-excelscripting-python"]) {
    if (!cursosQueEntrega(curso).some((k) => SUSPENDIDOS.includes(k))) continue;
    assert.equal((await pedir(curso)).statusCode, 410, curso);
  }
});
