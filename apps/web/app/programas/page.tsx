import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { ProgramCard } from "@/components/landing/program-card";
import { CtaBand } from "@/components/landing/cta-band";
import { pageMetadata } from "@/lib/metadata";
import { PROGRAMAS } from "@/lib/programs";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Programas | ATLETIX",
  description:
    "Programas de calistenia, gimnasio y GAP funcional. Elegí tu punto de partida y entrená con un plan real.",
  path: "/programas",
});

const linkAyuda = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
  "Hola! No sé qué programa elegir. ¿Me ayudás a encontrar el que mejor se adapta a mi nivel y objetivo?",
)}`;

export default function ProgramasPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              as="h1"
              kicker="Programas"
              title="Programas para cada etapa"
              sub="Del sedentario al atleta: elegí tu punto de partida, el plan se adapta."
            />

            <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="font-bold text-white">¿No sabés cuál elegir?</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Contame tu nivel y tu objetivo y te ayudo a encontrar el
                  programa que mejor se adapta.
                </p>
              </div>
              <a
                href={linkAyuda}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-full bg-white px-6 py-3 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
              >
                Te oriento por WhatsApp
              </a>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {PROGRAMAS.map((programa, i) => (
                <ProgramCard
                  key={programa.slug}
                  programa={programa}
                  headingAs="h2"
                  preloadImage={i === 0}
                />
              ))}
            </div>
          </div>
        </section>

        <CtaBand subtitle="Creá tu cuenta y empezá con el programa que mejor se adapte a tu nivel." />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
