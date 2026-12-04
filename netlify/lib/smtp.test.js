import { test, after } from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { clasificarError, configSmtp } from "./smtp.js";
import { armarMail, claveValida, handler } from "../functions/amigo-mail.js";

// Un servidor SMTP de mentira: acepta la contraseña "buena" y responde lo que diga `respuestas` en cada paso
function servidorSmtp(respuestas = {}) {
  const recibidos = [];
  const server = net.createServer((socket) => {
    let enDatos = false;
    let datos = "";
    let resto = "";
    const decir = (linea) => socket.write(linea + "\r\n");
    decir("220 prueba ESMTP");
    socket.on("data", (chunk) => {
      const lineas = (resto + chunk.toString()).split("\r\n");
      resto = lineas.pop();
      for (const linea of lineas) {
        if (enDatos) {
          if (linea === ".") {
            enDatos = false;
            recibidos.push(datos);
            decir(respuestas.datos || "250 OK");
          } else {
            datos += linea + "\n";
          }
          continue;
        }
        const cmd = linea.slice(0, 4).toUpperCase();
        if (cmd === "EHLO") decir("250-prueba\r\n250 AUTH PLAIN");
        else if (cmd === "AUTH") {
          const plano = Buffer.from(linea.split(" ")[2] || "", "base64").toString();
          decir(plano.endsWith("\0buena") ? "235 OK" : "535 5.7.8 Authentication failed");
        } else if (cmd === "MAIL") decir(respuestas.mail || "250 OK");
        else if (cmd === "RCPT") decir(respuestas.rcpt || "250 OK");
        else if (cmd === "DATA") {
          enDatos = true;
          datos = "";
          decir("354 Go");
        } else if (cmd === "QUIT") {
          decir("221 Bye");
          socket.end();
        } else decir("250 OK");
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, puerto: server.address().port, recibidos }));
  });
}

const servidores = [];
after(() => servidores.forEach((s) => s.server.close()));

async function llamar({ respuestas, clave = "buena", auth = "Bearer secreto", body } = {}) {
  const s = await servidorSmtp(respuestas);
  servidores.push(s);
  Object.assign(process.env, {
    AMIGO_WEBHOOK_SECRET: "secreto",
    SMTP_CLAVE: clave,
    SMTP_HOST: "127.0.0.1",
    SMTP_PUERTO: String(s.puerto),
    SMTP_USUARIO: "info@wearesrv.com",
  });
  const res = await handler({
    httpMethod: "POST",
    headers: { authorization: auth },
    body: JSON.stringify(
      body || { para: "ana@ejemplo.com", asunto: "Amigo invisible «Familia»", html: "<p>Hola</p>", texto: "Hola", nombre: "Amigo Invisible SRV" },
    ),
  });
  return { status: JSON.parse(res.body).status, codigo: res.statusCode, recibidos: s.recibidos };
}

test("manda el mail desde la casilla, con el nombre del juego", async () => {
  const r = await llamar();
  assert.equal(r.status, "ok");
  assert.equal(r.recibidos.length, 1);
  assert.match(r.recibidos[0], /^From: Amigo Invisible SRV <info@wearesrv\.com>$/m);
  assert.match(r.recibidos[0], /^To: ana@ejemplo\.com$/m);
});

test("sin la clave del juego no manda nada", async () => {
  const r = await llamar({ auth: "Bearer otra" });
  assert.equal(r.status, "unauthorized");
  assert.equal(r.recibidos.length, 0);
});

test("contraseña de la casilla mala: no_configurado (el Apps Script lo manda por Gmail)", async () => {
  const r = await llamar({ clave: "mala" });
  assert.equal(r.status, "no_configurado");
  assert.equal(r.codigo, 503);
});

test("la dirección rechazada es error; el límite del servidor, sin_cuota", async () => {
  assert.equal((await llamar({ respuestas: { rcpt: "550 5.1.1 No such user" } })).status, "error");
  assert.equal((await llamar({ respuestas: { mail: "550 5.7.1 Daily sending limit exceeded" } })).status, "sin_cuota");
  assert.equal((await llamar({ respuestas: { rcpt: "451 4.7.1 Try again later" } })).status, "sin_cuota");
});

test("sin SMTP_CLAVE: no_configurado", () => {
  assert.equal(configSmtp({}), null);
  assert.deepEqual(configSmtp({ SMTP_CLAVE: "x" }), {
    host: "smtp.hostinger.com",
    port: 465,
    secure: true,
    auth: { user: "info@wearesrv.com", pass: "x" },
  });
  assert.equal(configSmtp({ SMTP_CLAVE: "x", SMTP_PUERTO: "587" }).secure, false);
});

test("clasificarError", () => {
  assert.equal(clasificarError({ code: "EAUTH", responseCode: 535 }), "no_configurado");
  assert.equal(clasificarError({ code: "ETIMEDOUT", message: "Connection timeout" }), "sin_cuota");
  assert.equal(clasificarError({ code: "EENVELOPE", responseCode: 553, response: "553 sender rejected" }), "error");
  assert.equal(clasificarError({ responseCode: 552, response: "552 5.2.2 Mailbox full" }), "error");
  assert.equal(clasificarError({ responseCode: 421, response: "421 Too many connections" }), "sin_cuota");
});

test("claveValida y armarMail", () => {
  assert.equal(claveValida("Bearer secreto", "secreto"), true);
  assert.equal(claveValida("Bearer secret", "secreto"), false);
  assert.equal(claveValida("", ""), false);
  const base = { para: "Ana@Ejemplo.com", asunto: "Hola", html: "<p>x</p>" };
  assert.equal(armarMail(base).para, "ana@ejemplo.com");
  assert.equal(armarMail(base).nombre, "Amigo Invisible SRV");
  assert.equal(armarMail({ ...base, para: "a@b.com, c@d.com" }), null);
  assert.equal(armarMail({ ...base, html: "" }), null);
  assert.equal(armarMail({ ...base, nombre: 'Juego "raro" <x>' }).nombre, "Juego raro x");
});
