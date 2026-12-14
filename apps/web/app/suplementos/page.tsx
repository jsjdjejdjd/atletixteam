import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { ProductCard } from "@/components/supplements/product-card";
import { CartBar } from "@/components/shop/cart-bar";
import { PRODUCTOS, linkWhatsApp } from "@/lib/supplements";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Suplementos | ATLETIX",
  description:
    "Suplementos Star Nutrition original. Proteína, creatina, magnesio y más. Consultá disponibilidad y precios.",
  path: "/suplementos",
});

export default function SuplementosPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              as="h1"
              kicker="Tienda"
              title="Suplementos"
              sub="Star Nutrition original. Entrená fuerte, recuperá mejor."
            />
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {PRODUCTOS.map((p) => (
                <ProductCard key={p.id} producto={p} />
              ))}
            </div>
            <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8 text-center sm:flex-row sm:justify-between sm:text-left">
              <p className="font-bold text-zinc-200">
                ¿No sabés cuál te sirve? Escribime y te asesoro.
              </p>
              <a
                href={linkWhatsApp()}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
              >
                Consultar por WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
      <CartBar />
    </div>
  );
}
