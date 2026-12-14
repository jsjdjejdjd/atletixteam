import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { QuienSoySection } from "@/components/landing/quien-soy";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Sobre mí | ATLETIX",
  description: "Conocé la historia detrás de ATLETIX y de Gonzalo, su creador.",
  path: "/sobre-mi",
});

export default function SobreMiPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="flex flex-col items-center text-center">
              <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">Sobre mí</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
                Detrás de Atletix
              </h1>
              <p className="mt-3 max-w-2xl text-zinc-400">
                Una historia, un sueño y una forma de vivir el entrenamiento.
              </p>
            </div>
            <div className="mt-10 flex justify-center">
              <QuienSoySection full />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
