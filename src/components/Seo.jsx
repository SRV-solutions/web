import { useEffect } from "react";
import { SITE_URL, IMAGEN_POR_DEFECTO, SEO_PAGINAS } from "../data/seo";

export { SITE_URL };

// Título, descripción, canonical, Open Graph, Twitter y datos estructurados de cada página.
// El HTML ya llega con esos tags (index.html, y el de cada ruta que escribe scripts/seo-html.mjs con los mismos
// datos): acá se actualizan al navegar dentro del sitio, que no vuelve a pedir HTML.
// Con pagina="/ruta" toma el título, la descripción y la imagen de src/data/seo.js, que es de donde también
// los lee el build para escribir el HTML de esa ruta: así lo que ve Google sin JavaScript es lo mismo.
export default function Seo({ pagina, jsonLd, ...propios }) {
  const datos = { ...(pagina ? { path: pagina, ...SEO_PAGINAS[pagina] } : {}), ...propios };
  const { title, description, path = "/", image = IMAGEN_POR_DEFECTO, type = "website", noindex = false } = datos;
  const url = `${SITE_URL}${path}`;
  // Como texto, para que un jsonLd armado de nuevo en cada render no vuelva a correr el efecto
  const jsonLdTexto = JSON.stringify(jsonLd ? [jsonLd].flat() : []);

  useEffect(() => {
    document.title = title;
    ponerMeta("name", "description", description);
    ponerCanonical(url);
    if (noindex) ponerMeta("name", "robots", "noindex, follow");
    else document.head.querySelector('meta[name="robots"]')?.remove();

    ponerMeta("property", "og:type", type);
    ponerMeta("property", "og:title", title);
    ponerMeta("property", "og:description", description);
    ponerMeta("property", "og:url", url);
    ponerMeta("property", "og:image", image);

    ponerMeta("name", "twitter:title", title);
    ponerMeta("name", "twitter:description", description);
    ponerMeta("name", "twitter:image", image);

    // Los datos estructurados son de cada página: se van con ella (el de la marca, fijo en index.html, queda)
    const scripts = JSON.parse(jsonLdTexto).map((schema) => {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(schema);
      return document.head.appendChild(script);
    });
    return () => scripts.forEach((script) => script.remove());
  }, [title, description, url, noindex, type, image, jsonLdTexto]);

  return null;
}

// Cambia el tag si ya está en el <head> y, si no, lo agrega
function ponerMeta(atributo, nombre, contenido) {
  let meta = document.head.querySelector(`meta[${atributo}="${nombre}"]`);
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute(atributo, nombre);
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", contenido);
}

function ponerCanonical(url) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
}
