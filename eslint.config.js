// ESLint (`npm run lint`). Hay tres entornos: el sitio (src/, corre en el navegador), las funciones de Netlify,
// los scripts y vite.config.js (corren en Node), y las pruebas (*.test.js, con el runner de Node).
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  { ignores: ["dist/"] },

  js.configs.recommended,

  {
    files: ["src/**/*.{js,jsx}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        // Lo reemplaza Vite al compilar (define en vite.config.js): la promo con fecha de la variable PROMO
        __PROMO__: "readonly",
      },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: "18.3" } },
    plugins: { react, "react-hooks": reactHooks },
    rules: {
      ...react.configs.recommended.rules,
      // JSX automático (el de Vite): no hace falta importar React para escribir JSX
      ...react.configs["jsx-runtime"].rules,
      ...reactHooks.configs.recommended.rules,
      // El sitio no usa PropTypes (ni TypeScript): los datos se validan donde entran, no en cada componente
      "react/prop-types": "off",
      // Las comillas y los apóstrofos en los textos se escriben tal cual; solo > y } se prestan a confusión en JSX
      "react/no-unescaped-entities": ["error", { forbid: [">", "}"] }],
      // Con noopener alcanza (y los navegadores ya lo aplican solos); el referrer sirve para medir de dónde viene
      // cada visita
      "react/jsx-no-target-blank": ["error", { allowReferrer: true }],
      // React 18 todavía no conoce fetchPriority y avisa: se escribe en minúscula (con React 19, fetchPriority)
      "react/no-unknown-property": ["error", { ignore: ["fetchpriority"] }],
    },
  },

  {
    files: ["src/**/*.test.js", "netlify/**/*.js", "scripts/**/*.mjs", "vite.config.js", "eslint.config.js"],
    languageOptions: { globals: globals.node },
  },
];
