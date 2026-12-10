import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { PwaRegister } from "@/components/pwa-register";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#09090b",
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.atletix.online"),
  title: "ATLETIX | Calistenia, gimnasio y powerlifting en Reconquista",
  description:
    "Programas de calistenia, gimnasio, powerlifting y GAP funcional para mujeres. Entrená con planificación real, seguimiento y coaching online desde Reconquista, Argentina.",
  applicationName: "ATLETIX",
  authors: [{ name: "Gonzalo Casalis" }],
  keywords: [
    "calistenia",
    "gimnasio",
    "powerlifting",
    "power free",
    "programas para mujeres",
    "GAP funcional",
    "entrenamiento online",
    "coach Reconquista",
    "Argentina",
    "street lifting",
  ],
  openGraph: {
    title: "ATLETIX | Calistenia, gimnasio y powerlifting en Reconquista",
    description:
      "Programas de calistenia, gimnasio, powerlifting y GAP funcional para mujeres. Planificación real, seguimiento y coaching online desde Reconquista, Argentina.",
    url: "https://www.atletix.online/",
    siteName: "ATLETIX",
    locale: "es_AR",
    type: "website",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Gonza, coach de ATLETIX, entrenamiento y calistenia",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ATLETIX | Calistenia, gimnasio y powerlifting en Reconquista",
    description:
      "Programas de calistenia, gimnasio, powerlifting y GAP funcional para mujeres. Coaching online desde Reconquista, Argentina.",
    images: ["/og.jpg"],
  },
  icons: {
    icon: "/icon.svg",
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ATLETIX",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "ATLETIX",
  url: "https://www.atletix.online/",
  image: "https://www.atletix.online/og.jpg",
  description:
    "Coaching y programas de calistenia, gimnasio, powerlifting y GAP funcional para mujeres. Online desde Reconquista, Argentina.",
  telephone: "+5493482651550",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Reconquista",
    addressRegion: "Santa Fe",
    addressCountry: "AR",
  },
  areaServed: ["Reconquista", "Argentina", "Online"],
  sameAs: ["https://wa.me/5493482651550"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
    >
      <head>
        <meta name="atletix-build" content="ea248c0" />
        <link rel="preconnect" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <link rel="preconnect" href="https://www.youtube.com" />
        <link rel="dns-prefetch" href="https://www.youtube.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
