import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { QuienSoySection } from "@/components/landing/quien-soy";
import { SectionTitle } from "@/components/landing/section-title";
import { CtaBand } from "@/components/landing/cta-band";
import { pageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = pageMetadata({
  title: "Sobre mí | ATLETIX",
  description: "Conocé la historia detrás de ATLETIX y de Gonzalo, su creador.",
  path: "/sobre-mi",
});

const VALORES = [
  {
    t: "Constancia antes que intensidad",
    d: "Entrenar todos los días sin plan no sirve. Sostener un plan posible, sí.",
  },
  {
    t: "Técnica primero",
    d: "La carga y la velocidad llegan después. Primero se aprende a mover bien.",
  },
  {
    t: "Progresión con registro",
    d: "Si no sabés qué hiciste la semana pasada, no sabés si estás avanzando.",
  },
];

export default function SobreMiPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              as="h1"
              kicker="Sobre mí"
              title="Detrás de ATLETIX"
              sub="De arrancar en 2022 a armar mi propia app de entrenamiento."
            />

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start lg:gap-12">
              <div className="flex justify-center lg:justify-start">
                <QuienSoySection full />
              </div>

              <aside className="flex flex-col gap-6">
                <div>
                  <h2 className="text-2xl font-black tracking-tight">
                    Mi forma de entrenar
                  </h2>
                  <div className="mt-5 flex flex-col gap-5">
                    {VALORES.map((valor, i) => (
                      <div key={valor.t} className="flex gap-4">
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-xs font-black text-zinc-300"
                        >
                          0{i + 1}
                        </span>
                        <div>
                          <h3 className="font-bold text-white">{valor.t}</h3>
                          <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                            {valor.d}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
                  <p className="font-bold text-white">¿Empezamos?</p>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-400">
                    Contame tu objetivo y te ayudo a elegir el programa que
                    mejor se adapta a tu nivel.
                  </p>
                  <a
                    href={siteConfig.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 block w-full rounded-full bg-white px-5 py-3 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
                  >
                    Contame tu objetivo
                  </a>
                  <a
                    href={siteConfig.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 block w-full rounded-full border border-zinc-700 px-5 py-3 text-center text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                  >
                    Seguime en Instagram {siteConfig.instagramHandle}
                  </a>
                  <Link
                    href="/programas"
                    className="mt-3 block text-center text-sm font-semibold text-zinc-300 underline decoration-zinc-600 underline-offset-2 transition hover:text-white"
                  >
                    Ver programas
                  </Link>
                </div>
              </aside>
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
