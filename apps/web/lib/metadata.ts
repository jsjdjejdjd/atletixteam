import type { Metadata } from "next";
import { siteConfig, absoluteUrl } from "@/config/site";

type PageMetadataOptions = {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
};

/**
 * Metadata completa por página: canonical, OG y Twitter apuntan siempre a la
 * ruta correcta. Next hereda los valores del layout raíz si no se overridean,
 * por eso acá se setean todos juntos.
 */
export function pageMetadata({
  title,
  description,
  path,
  image = siteConfig.ogImage,
  noindex = false,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noindex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url,
      title,
      description,
      images: [
        {
          url: image,
          width: siteConfig.ogImageWidth,
          height: siteConfig.ogImageHeight,
          alt: siteConfig.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/** Metadata para páginas privadas o transaccionales (sin canonical público). */
export function privateMetadata(title: string, description: string): Metadata {
  return {
    title,
    description,
    robots: { index: false, follow: false },
  };
}
