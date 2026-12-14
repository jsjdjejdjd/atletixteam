import os from "node:os";
import type { NextConfig } from "next";

// En desarrollo Next.js bloquea por seguridad cualquier acceso desde una
// computadora/celular distinta de localhost. Permitimos las IPs locales
// automáticamente así la app se puede abrir desde el celular en la misma red
// (http://192.168.x.x:3000) sin romper los clics.
const localIpv4: string[] = [];
for (const list of Object.values(os.networkInterfaces())) {
  for (const ni of list ?? []) {
    if (ni.family === "IPv4" && !ni.internal) localIpv4.push(ni.address);
  }
}

// Las imágenes de public/ no llevan hash en el nombre, por eso usamos una
// cache moderada: 1 día de cache + 7 días de stale-while-revalidate. En la
// primera visita pesa igual, pero en las siguientes el navegador y el CDN
// responden al instante y revalidan de fondo.
const IMAGE_CACHE = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: localIpv4,
  poweredByHeader: false,
  // 55 para fotos de tarjetas (se ven bien y pesan ~30% menos); 75 por defecto.
  // AVIF primero (pesa menos), WebP de respaldo; cache larga de imágenes
  // optimizadas y sin tamaños gigantes que nadie pide en este sitio.
  images: {
    qualities: [55, 75],
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    // Hosts de portadas de programas ya cargadas. Deben coincidir con
    // components/optimized-image.tsx; si aparece un host nuevo, ese usa <img>.
    remotePatterns: [
      { protocol: "https", hostname: "i.pinimg.com" },
      { protocol: "https", hostname: "www.zonawod.com" },
      { protocol: "https", hostname: "cdn.calisteniapp.com" },
      { protocol: "https", hostname: "s1.abcstatics.com" },
      { protocol: "https", hostname: "i.blogs.es" },
      { protocol: "https", hostname: "calibase.org" },
      { protocol: "https", hostname: "media.glamour.mx" },
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "*.supabase.co" },
    ],
  },
  async headers() {
    return [
      { source: "/suplementos/:all*(webp|png|jpg|jpeg|avif)", headers: IMAGE_CACHE },
      { source: "/programas/:all*(webp|png|jpg|jpeg|avif)", headers: IMAGE_CACHE },
      { source: "/quien-soy/:all*(webp|png|jpg|jpeg|avif)", headers: IMAGE_CACHE },
      { source: "/og.jpg", headers: IMAGE_CACHE },
      { source: "/apple-touch-icon.png", headers: IMAGE_CACHE },
    ];
  },
};

export default nextConfig;
