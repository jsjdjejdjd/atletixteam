"use client";

import Image from "next/image";
import { useState } from "react";

/**
 * Hosts externos permitidos para optimizar con next/image (deben coincidir con
 * remotePatterns de next.config.ts). Si la URL viene de otro lado, se usa un
 * <img> común con carga diferida: nunca rompe por un host nuevo.
 */
const HOSTS_OPTIMIZABLES = new Set([
  "i.pinimg.com",
  "www.zonawod.com",
  "cdn.calisteniapp.com",
  "s1.abcstatics.com",
  "i.blogs.es",
  "calibase.org",
  "media.glamour.mx",
  "cdn.sanity.io",
]);

function sePuedeOptimizar(src: string): boolean {
  if (src.startsWith("/")) return true;
  try {
    const u = new URL(src);
    return (
      u.protocol === "https:" &&
      (HOSTS_OPTIMIZABLES.has(u.hostname) || u.hostname.endsWith(".supabase.co"))
    );
  } catch {
    return false;
  }
}

/**
 * Imagen del panel: optimiza locales y hosts conocidos (AVIF/WebP al tamaño
 * real) y cae a <img> lazy si el host no está permitido o la optimización falla.
 * El contenedor padre tiene que ser `relative` (usa fill).
 */
export function OptimizedImage({
  src,
  alt,
  className,
  sizes = "(min-width: 1024px) 400px, 92vw",
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
}) {
  const [fallo, setFallo] = useState(false);

  if (!sePuedeOptimizar(src) || fallo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- fallback seguro para hosts no permitidos o errores del optimizador
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      quality={80}
      className={className}
      onError={() => setFallo(true)}
    />
  );
}
