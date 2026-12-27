# Web de WEARESRV (wearesrv.com)

React 18 + Vite 6, publicada en Netlify, con funciones en `netlify/functions`. Repo `github.com:SRV-solutions/web`;
Netlify publica `master`. Nada se sube ni se mergea sin el OK de Marcos.

- Correr en local: `npm run dev -- --port 3480` (el 3000 está ocupado en esta PC). Vite no corre las Netlify
  Functions: en local los botones de pago y los formularios que llaman a `/.netlify/functions/...` no funcionan.
- No leer `.env`: tiene tokens reales de Mercado Pago y Meta.
- Precios: lo que se MUESTRA está en `src/data/cursosGrabados.js` y `src/data/packs.js`; lo que se COBRA, en
  `netlify/lib/cursos.js` y `netlify/lib/intensivos.js`; el mínimo que acepta el webhook, en `appscript-cursos.gs`
  (Apps Script de Google, se implementa a mano). Un cambio de precio toca los tres.
- Datos legales (razón social, CUIT, domicilio, Data Fiscal) y promociones con sus fechas: `src/data/legal.js`.
  Páginas legales: `src/components/Legal/`.
- Apps Script de compras (proyecto «Cursos» de la cuenta de SRV): `appscript-cursos.gs` es su `Código.gs` y
  `appscript-estellarium.gs`, su `estellarium.gs` (alta de alumnos en E-stellarium). Iguales a Google al
  20/11/2026. Antes de subir cambios, comparar con lo que hay en Google y aplicar solo las diferencias: allá
  también se edita a mano.
- Amigo invisible (`/amigo-invisible`): todo el juego está en `appscript-amigo-invisible.gs`, un proyecto de Apps
  Script aparte con su propia Sheet. La página le habla por `netlify/functions/amigo-invisible.js`
  (`AMIGO_WEBHOOK_URL` y `AMIGO_WEBHOOK_SECRET`; con esas dos en `.env` también anda con `npm run dev`). El
  organizador arma el grupo y pasa el link de invitación (`#g=`): cada uno se anota solo y completa su perfil (qué
  le gusta y qué no), que ve quien le regala. Las reglas (5 pistas, 3 intentos, 3 gustos) están en el `CONFIG` del
  script y repetidas en `src/components/AmigoInvisible/reglas.js`. Las pistas y las respuestas son opcionales: el
  organizador las activa o desactiva al armar el grupo o desde su panel (columnas «Pistas» y «Respuestas» de
  Grupos; sin pistas tampoco se adivina). No se borra ningún mail: todo queda en la
  planilla como registro de quienes lo usaron (a quien el organizador saca se le pone fecha de baja). Una columna
  nueva va al final de su tabla en `TABLAS`: el script la agrega sola a la planilla. Los mails del juego salen
  de info@wearesrv.com (Hostinger): el script le pasa cada uno a `netlify/functions/amigo-mail.js`, que lo manda
  por SMTP (`netlify/lib/smtp.js`, variable `SMTP_CLAVE` de Netlify). Sin esa variable salen por Gmail desde la
  cuenta de SRV, como antes.
- GestiónCoop (`/gestioncoop`): cada pedido de demo o cotización manda dos mails con Resend
  (`netlify/functions/gestioncoop.js`, ruta `/api/gestioncoop`): el aviso a `LEADS_DESTINO` (hoy
  marcos.schmite@gmail.com) y la confirmación a quien lo pidió, en nombre de SRV. Variables de Netlify:
  `RESEND_API_KEY` (la misma de GestiónCoop en Railway), `LEADS_DESTINO` y `LEADS_REMITENTE` (Resend no acepta
  acentos ni comillas: la función los limpia). No se guarda nada; si el aviso no sale, la página ofrece WhatsApp.
  Los errores quedan en Netlify → Logs → Functions → gestioncoop. Datos de ejemplo: «Cooperativa Arroyo
  del Monte» (inventada); nunca una cooperativa real.
- Zenyx (`/zenyx`, plataforma para inmobiliarias, lista desde el 3/12/2026): textos y precios en
  `src/components/Zenyx/contenido.js` (salen de `Desktop/Zenyx/web/WEB.md`; un precio se cambia solo en `PRECIOS`).
  No inventar clientes. App Store y Google Play: solo «próximamente», sin hablar del trámite. Las pantallas
  (`public/zenyx-pantallas`) son de ejemplo y muestran «Arroyo del Monte», inventada. El pedido de demo o de socio
  fundador va por `netlify/functions/zenyx.js` (`/api/zenyx`), igual que GestiónCoop: lo común está en
  `netlify/lib/leads.js`.
- TrazAr (`/trazar`, sistema para gráficas e imprentas, desde el 27/12/2026): textos en
  `src/components/TrazAr/contenido.js`; salen de lo que la app ya hace (`Desktop/TrazAR`, README y
  `docs/DECISIONES.md`). Sin precio definido: «se cotiza». No nombrar a la gráfica que lo usa primero ni publicar sus
  precios. Las pantallas (`public/trazar-pantallas`) son de la app con su base de prueba y muestran «Arroyo del
  Monte», inventada. La calculadora de stickers (`plancha.js`) hace la misma cuenta que la app. El pedido de demo va
  por `netlify/functions/trazar.js` (`/api/trazar`), igual que Zenyx.
- Promo con fecha: variable `PROMO` de Netlify (`nombre;desde;hasta;porcentaje[;cursos]`, reglas en
  `netlify/lib/promo.js`); se carga y se vuelve a publicar. El webhook la acepta solo con el `appscript-cursos.gs`
  del 20/11/2026 pegado en Apps Script.
- Título, descripción y vista previa de cada página: `src/data/seo.js` (y `src/data/seoCursos.js` para el inicio
  y los cursos, con `tituloBusqueda` en `cursosGrabados.js`). Al compilar, `scripts/seo-html.mjs` escribe un HTML
  por ruta con esos tags. Una ruta nueva en `App.jsx` necesita su entrada ahí o una regla en `public/_redirects`,
  y las indexables van también en `public/sitemap.xml`: si falta, el build se corta.
- Plan de mejoras en curso: `docs/plan-mejoras-2027.md`, en la rama `mejoras-plan-2027`.
- Estilo: fondo negro, azul `#0b78fb`, naranja `#f6950a`, verde `#30a05a`. Textos en español rioplatense con voseo.
- Colores: variables en `src/tema.css`, con su valor oscuro y claro (nada de colores fijos en las páginas; fijos
  solo los de terceros, como Mercado Pago, y el texto sobre esos rellenos). Modo claro en todas las páginas menos
  El Develop, que Marcos decidió dejar oscuro: `SIN_TEMA` en `src/data/tema.js`, repetido en un script de
  `index.html` que lo aplica antes de pintar (`npm test` controla que coincidan en todas las rutas de `App.jsx`);
  lo cambia `Header/Nav/BotonTema.jsx`. Una página nueva tiene modo claro sola: tiene que usar las variables.
  Quedan iguales en los dos modos el diploma de los certificados y las pantallas simuladas de
  `GestionCoop/animaciones/`. El menú completo de la barra se ve desde
  1280 px; debajo, botón de menú.
- Pruebas: `npm test` (runner de Node, archivos `*.test.js`). `npm run lint` (ESLint, `eslint.config.js`) tiene
  que dar 0 problemas; cada regla que se aparta de la recomendada tiene su motivo escrito en la config.
