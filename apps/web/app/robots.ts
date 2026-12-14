import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/auth/",
          "/login",
          "/register",
          "/recuperar",
          "/reset-password",
          "/alumno/",
          "/entrenador/",
          "/suplementos/carrito",
          "/suplementos/checkout",
          "/suplementos/pedido/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
