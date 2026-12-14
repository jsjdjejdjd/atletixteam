import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { pageMetadata } from "@/lib/metadata";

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

const faqs = [
  {
    q: "¿Necesito equipo?",
    a: "No. La base son los ejercicios con tu propio peso: dominadas, fondos y progresiones. Una barra fija alcanza para empezar.",
  },
  {
    q: "¿Sirve para arrancar de cero?",
    a: "Sí. Cada programa comienza por el nivel que te corresponde y las progresiones van subiendo de a poco, sin saltarte pasos.",
  },
  {
    q: "¿Puedo cambiar de programa cuando quiera?",
    a: "Por supuesto. Elegí el programa en el catálogo y empezá cuando quieras; podés cambiarlo en cualquier momento.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "Depende del programa y del tipo de seguimiento. Escribime por WhatsApp y te paso la opción que mejor se adapta a tu objetivo (primera consulta sin compromiso).",
  },
  {
    q: "¿Cómo es el seguimiento?",
    a: "Recibís tu planificación, registrás tus entrenamientos y te doy ajustes según tu evolución. También podés consultarme por WhatsApp cuando lo necesites.",
  },
  {
    q: "¿Sirve para mujeres?",
    a: "Sí. Hay programas para todos los niveles y también GAP Funcional, pensado para mujeres que quieren entrenar glúteos, abdomen y piernas en gimnasio o en casa.",
  },
  {
    q: "¿Puedo entrenar en el gimnasio?",
    a: "Sí. Tengo programas para calistenia, para gimnasio/musculación y opciones que se adaptan según el equipamiento que tengas.",
  },
  {
    q: "¿Cuánto tarda en verse el progreso?",
    a: "Depende de tu punto de partida y tu constancia, pero en las primeras semanas ya vas a notar más orden, mejor técnica y mejores sensaciones. El progreso real se construye semana a semana.",
  },
];

export default function ComoFuncionaPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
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
                  <p className="mt-5 font-bold">{p.t}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="para-quien" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              kicker="Qué incluye"
              title="Todo lo que hace profesional tu entrenamiento"
            />
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {features.map((f) => (
                <div key={f.t} className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-7 sm:p-8">
                  <p className="font-bold">{f.t}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl px-6">
            <SectionTitle kicker="Preguntas frecuentes" title="Dudas que nos llegan seguido" />
            <div className="mt-10 flex flex-col gap-3">
              {faqs.map((f, i) => (
                <details key={i} className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
                  <summary className="cursor-pointer list-none font-bold">
                    <span className="flex items-center justify-between gap-4">
                      {f.q}
                      <span className="text-zinc-400 transition group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <p className="mx-auto mb-8 max-w-2xl text-center text-xs leading-relaxed text-zinc-400">
              Entrenar implica riesgos. Antes de empezar, consultá con un
              profesional de la salud y leé el{" "}
              <Link href="/aviso-de-salud" className="font-semibold text-zinc-300 underline">
                aviso de salud
              </Link>
              .
            </p>
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 text-center sm:p-16">
              <h2 className="text-[2.1rem] leading-tight font-black tracking-tight text-balance sm:text-5xl">
                Los fuertes no nacen, <span className="text-zinc-500">se entrenan</span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-zinc-400">
                Elegí tu programa y entrená con un plan de verdad.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className="w-full rounded-full bg-white px-8 py-4 text-base font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-auto"
                >
                  Crear mi cuenta
                </Link>
                <Link
                  href="/login"
                  className="w-full rounded-full border border-zinc-800 px-8 py-4 text-base font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white sm:w-auto"
                >
                  Ingresar
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
