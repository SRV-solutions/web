import { estaSuspendido } from "../../netlify/lib/suspendidos.js";

const WHATSAPP_URL =
  "https://wa.me/5491123869799?text=Hola,%20quiero%20cotizar%20un%20software";
const YOUTUBE_URL = "https://www.youtube.com/@weareSRV";
const DISCORD_URL = "https://discord.com/invite/QuAmDxrNMu";

const menuData = [
  {
    title: "SERVICIOS",
    disabled: false,
    links: [
      { label: "Software a Medida", to: WHATSAPP_URL, isExternal: true },
      { label: "Backend & APIs", to: "/#backend", isExternal: false },
      { label: "Plataformas Web & SaaS", to: "/#saas", isExternal: false },
      {
        label: "Automatización & Cloud",
        to: "/#automatizacion",
        isExternal: false,
      },
      { label: "Sentryx", to: "/sentryx", isExternal: false, isNew: true },
      { label: "Event Box", to: "/eventbox", isExternal: false, isNew: true },
      { label: "GestiónCoop", to: "/gestioncoop", isExternal: false, isNew: true },
      { label: "Zenyx", to: "/zenyx", isExternal: false, isNew: true },
      { label: "Empresas e Instituciones", to: "/empresas", isExternal: false, isNew: true },
    ],
  },
  {
    title: "FORMACIONES",
    // estellarium: true marca los cursos que dan cuenta en E-stellarium (ícono de órbita en el menú). Mismos cursos
    // que enEstellarium en src/data/cursosGrabados.js
    disabled: false,
    isExternal: false,
    hasNotification: true,
    badgeCount: 6,
    links: [
      {
        label: "Scratch para Chicos",
        to: "/scratch/inscripcion",
        estellarium: true,
        isNew: true
      },
      {
        label: "Scripting con IA",
        to: "/scripting/inscripcion",
        estellarium: true,
        isNew: false
      },
      {
        label: "Master en Python con IA",
        to: "/python/inscripcion",
        estellarium: true
      },
      {
        label: "Ruta Backend: JavaScript + Node",
        to: "/ruta-backend/inscripcion",
        estellarium: true
      },
      {
        label: "Fullstack con C# y React",
        to: "/fullstack-csharp/inscripcion",
        estellarium: true,
        isNew: true
      },
      {
        label: "Redes, Linux y AWS · Preventa",
        to: "/redes/inscripcion"
      },
      ...(estaSuspendido("excel")
        ? []
        : [{ label: "Excel y Sheets con IA · Preventa", to: "/excel/inscripcion", isNew: true }]),
      {
        label: "SQL y Bases de Datos · Preventa",
        estellarium: true,
        to: "/sql/inscripcion",
        isNew: true
      },
      {
        label: "Full Stack",
        to: "/full-stack/inscripcion",
        isNew: true
      },
      {
        label: "Fundamentos IA · Gratis",
        to: "/fundamentos-ia",
        isNew: true
      },
      {
        label: "Próximos cursos · Lista de espera",
        to: "/proximos-cursos",
        isNew: true
      }
    ],
  },
  {
    title: "JUEGO",
    disabled: false,
    links: [
      { label: "El Develop", to: "/el-develop", isNew: false },
      { label: "Dev Clicker", to: "https://dev-clicker.wearesrv.com/", isNew: false },
      { label: "Amigo invisible", to: "/amigo-invisible", isNew: true },
    ],
  },
  {
    title: "COMUNIDAD",
    disabled: false,
    links: [
      { label: "Discord Oficial", to: DISCORD_URL, isExternal: true },
      { label: "Canal de YouTube", to: YOUTUBE_URL, isExternal: true },
      {
        label: "Instagram",
        to: "https://www.instagram.com/wearesrv/",
        isExternal: true,
      },
      {
        label: "TikTok",
        to: "https://www.tiktok.com/@wearesrv",
        isExternal: true,
      },
    ],
  },
  {
    title: "NOSOTROS",
    disabled: false,
    links: [
      { label: "Manifiesto", to: "/#manifiesto", isExternal: false },
      { label: "Cotizaciones", to: WHATSAPP_URL, isExternal: true },
    ],
  },
];

export default menuData;
