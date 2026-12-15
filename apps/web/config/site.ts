/**
 * Configuración única del sitio.
 *
 * Todo dato público (nombre, URL, contacto, textos base) vive acá para que
 * metadata, sitemap, robots, header y footer no se contradigan.
 *
 * Regla: si un dato no está confirmado, queda en `null` y no se muestra.
 * No inventar CUIT, email, redes, precios ni certificaciones.
 */

const RAW_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const FALLBACK_URL = "https://www.atletix.online";

/** URL pública sin barra final. */
export const siteUrl =
  (RAW_URL && /^https?:\/\//i.test(RAW_URL) ? RAW_URL : FALLBACK_URL).replace(
    /\/+$/,
    "",
  );

export const siteConfig = {
  name: "ATLETIX",
  url: siteUrl,
  locale: "es_AR",
  lang: "es-AR",

  coach: "Gonzalo Casalis",
  city: "Reconquista",
  region: "Santa Fe",
  country: "AR",

  whatsappNumber: "5493482651550",
  whatsappDisplay: "+54 9 3482 65-1550",
  whatsappUrl: "https://wa.me/5493482651550",

  instagramHandle: "@casalisgonza_",
  instagramUrl: "https://www.instagram.com/casalisgonza_/",

  title: "ATLETIX | Calistenia, street workout y musculación en Reconquista",
  description:
    "Programas de calistenia, street workout, power free, musculación y GAP funcional. Entrená con un plan claro, registro de sesiones y seguimiento online desde Reconquista, Santa Fe.",

  ogImage: "/og.jpg",
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "Gonza, coach de ATLETIX, entrenamiento y calistenia",

  /** Pendientes de confirmar. No mostrar hasta tener el dato real. */
  email: null as string | null,
  cuit: null as string | null,
  direccion: null as string | null,
} as const;

/** Arma una URL absoluta a partir de una ruta interna. */
export function absoluteUrl(path = "/") {
  return `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}
