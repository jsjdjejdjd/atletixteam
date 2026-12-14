import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { FaqList } from "@/components/landing/faq-list";
import { CtaBand } from "@/components/landing/cta-band";
import { pageMetadata } from "@/lib/metadata";
import { FAQS } from "@/lib/faqs";

export const metadata: Metadata = pageMetadata({
  title: "Cómo funciona | ATLETIX",
  description:
    "Creá tu cuenta, elegí tu programa y entrená con planificación y seguimiento real.",
  path: "/como-funciona",
});

const pasos = [
  { n: "01", t: "Creá tu cuenta", d: "Registrate y contanos desde qué nivel arrancás." },
  { n: "02", t: "Elegí tu programa", d: "Calistenia, Rendimiento, Nivel competitivo, Gimnasio o GAP Funcional, con bloques pensados para vos." },
  { n: "03", t: "Entrená y registrá", d: "Cada sesión queda anotada: series, cargas, RIR y videos de tu técnica." },
  { n: "04", t: "Planificá y rompela", d: "Entrenar sin plan es entrenar a ciegas. Con una progresión clara, cada semana suma." },
];

const features = [
  { t: "Tu plan siempre a mano", d: "El programa completo en tu celular, sesión por sesión y semana por semana." },
  { t: "Registro de cada sesión", d: "Series, reps, cargas, RIR y descansos: tu entrenador ve exactamente lo que hiciste." },
  { t: "Videos de tu técnica", d: "Filmá tus series y guardá el video junto a tu registro para revisarlo cuando quieras." },
  { t: "Progreso medible", d: "Peso corporal, PR de dominadas y fondos, y niveles de planche y front lever en gráficos." },
  { t: "Chat directo", d: "Consultá dudas de técnica, planificación o movilidad sin vueltas." },
  { t: "Sugerencias personalizadas", d: "Cada alumno recibe ajustes según su evolución real, no recetas copiadas." },
];

export default function ComoFuncionaPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              as="h1"
              kicker="Cómo funciona"
              title="Cuatro pasos para transformar tu cuerpo"
              sub="Creá tu cuenta, elegí tu programa y empezá a entrenar. Si tenés dudas, escribime por WhatsApp."
            />
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {pasos.map((p) => (
                <div key={p.n} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-7 sm:p-8">
                  <p className="text-3xl font-black text-zinc-500">{p.n}</p>
                  <h2 className="mt-5 text-xl font-bold text-white">{p.t}</h2>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="para-quien" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              kicker="Qué incluye"
              title="Todo lo que hace profesional tu entrenamiento"
            />
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {features.map((f) => (
                <div key={f.t} className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-7 sm:p-8">
                  <h3 className="font-bold text-white">{f.t}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="preguntas-frecuentes"
          className="border-t border-zinc-900 py-16 sm:py-20"
        >
          <div className="mx-auto w-full max-w-3xl px-5 sm:px-6">
            <SectionTitle
              kicker="Preguntas frecuentes"
              title="Dudas que nos llegan seguido"
              sub="Si te queda otra duda, escribime por WhatsApp y te respondo."
            />
            <div className="mt-10">
              <FaqList items={FAQS} />
            </div>
          </div>
        </section>

        <CtaBand subtitle="Elegí tu programa y entrená con un plan de verdad." />
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
