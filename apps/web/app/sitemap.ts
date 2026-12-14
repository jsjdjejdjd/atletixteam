import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

export const dynamic = "force-dynamic";

/** Solo páginas públicas e indexables. Nada de login, carrito ni paneles. */
const RUTAS_PUBLICAS = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/programas", priority: 0.9, changeFrequency: "weekly" },
  { path: "/como-funciona", priority: 0.8, changeFrequency: "monthly" },
  { path: "/sobre-mi", priority: 0.7, changeFrequency: "monthly" },
  { path: "/suplementos", priority: 0.6, changeFrequency: "weekly" },
  { path: "/aviso-de-salud", priority: 0.5, changeFrequency: "yearly" },
  { path: "/terminos", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacidad", priority: 0.4, changeFrequency: "yearly" },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const ahora = new Date();
  return RUTAS_PUBLICAS.map((ruta) => ({
    url: absoluteUrl(ruta.path),
    lastModified: ahora,
    changeFrequency: ruta.changeFrequency,
    priority: ruta.priority,
  }));
}
