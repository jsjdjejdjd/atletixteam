import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { ProgramCard } from "@/components/landing/program-card";
import { FaqList } from "@/components/landing/faq-list";
import { CtaBand } from "@/components/landing/cta-band";
import { PROGRAMAS } from "@/lib/programs";
import { FAQS } from "@/lib/faqs";

const PILARES = [
  {
    titulo: "Un plan según tu nivel",
    desc: "Elegís tu programa según dónde estás hoy. Adentro tenés semanas, días y ejercicios con series, repeticiones y descansos: abrís la app y ya sabés qué te toca.",
    icon: (
      <path d="M9 6h6M9 12h6M9 18h6M5 4h14a1 1 0 0 1 1 1v15l-3-2-3 2-3-2-3 2V5a1 1 0 0 1 1-1Z" />
    ),
  },
  {
    titulo: "Seguimiento de verdad",
    desc: "Registrás cada sesión con series, cargas y RIR. Con eso se ajustan las próximas semanas: nada de repetir rutinas de internet a ver si pegan.",
    icon: (
      <path d="M4 19V5m0 14h16M8 16v-5m4 5V8m4 8v-3m4 3V6" />
    ),
  },
  {
    titulo: "Progreso que se ve",
    desc: "Peso corporal, PRs de dominadas y fondos y tu evolución en skills como planche o front lever, en gráficos simples de leer.",
    icon: (
      <path d="M12 3v3m0 12v3M3 12h3m12 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
    ),
  },
];

const PASOS = [
  {
    n: "01",
    t: "Creá tu cuenta",
    d: "Registrate y contanos en qué punto estás: desde cero, retomando después de un parate o buscando rendir más.",
  },
  {
    n: "02",
    t: "Elegí tu programa",
    d: "Calistenia, musculación, GAP funcional o preparación para competir. Si no sabés cuál, escribime y lo vemos juntos.",
  },
  {
    n: "03",
    t: "Entrená y registrá",
    d: "Abrí la sesión del día, marcá cada serie y anotá cargas, RIR y videos. Todo queda guardado para la próxima.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main id="contenido" className="flex-1">
        {/* ===== Hero ===== */}
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(255,90,31,0.14),transparent_55%)]"
          />
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pt-24 lg:pb-24">
            <div className="text-center lg:text-left">
              <p className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/60 px-4 py-2 text-[11px] font-bold tracking-[0.2em] text-zinc-300 uppercase">
                Calistenia · Street workout · Power free · Musculación
              </p>
              <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-black tracking-tight text-balance sm:text-6xl sm:leading-tight">
                DEJÁ DE ENTRENAR{" "}
                <span className="text-gradient-brand">A CIEGAS</span>.
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-zinc-300 sm:mt-8 lg:mx-0">
                Un plan claro, tus sesiones registradas y progreso que{" "}
                <span className="font-bold text-white">se ve semana a semana</span>.
              </p>
              <p className="mx-auto mt-4 max-w-xl text-pretty text-zinc-400 lg:mx-0">
                Programas para empezar de cero, volver después de un parate o
                preparar tu próxima competencia. Todo cargado en la app: qué
                entrenar, cuánto y cómo venís.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 lg:justify-start">
                <Link
                  href="/register"
                  prefetch={false}
                  className="w-full rounded-full bg-white px-8 py-4 text-base font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-auto"
                >
                  Crear mi cuenta
                </Link>
                <Link
                  href="/programas"
                  prefetch={false}
                  className="w-full rounded-full border border-zinc-700 px-8 py-4 text-base font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white sm:w-auto"
                >
                  Ver programas
                </Link>
              </div>

              <p className="mt-5 text-sm text-zinc-400">
                Reconquista, Santa Fe · Programas online
              </p>

              <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-zinc-300 lg:justify-start">
                {["Plan según tu nivel", "Series, cargas y RIR", "Seguimiento por WhatsApp"].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="text-emerald-400">
                      ✓
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto w-full max-w-sm lg:max-w-md">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-zinc-800 bg-zinc-900">
                <Image
                  src="/quien-soy/gonza-02.webp"
                  alt="Gonzalo Casalis, coach de ATLETIX, haciendo una plancha en barras"
                  fill
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover object-[center_35%]"
                  preload
                  fetchPriority="high"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-zinc-950/85 p-4">
                  <p className="text-sm font-bold text-white">
                    Gonzalo Casalis
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-300">
                    Coach de ATLETIX · Reconquista
                  </p>
                </div>
              </div>
              <div className="absolute -top-3 -right-3 hidden rounded-2xl border border-zinc-700 bg-zinc-900/90 px-4 py-3 text-center shadow-lg backdrop-blur sm:block">
                <p className="text-lg font-black text-white">Online</p>
                <p className="text-[10px] font-bold tracking-[0.15em] text-zinc-400 uppercase">
                  Coaching
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Pilares ===== */}
        <section className="border-t border-zinc-900 py-14 sm:py-16">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <h2 className="sr-only">Cómo entrenamos en ATLETIX</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {PILARES.map((p) => (
                <div
                  key={p.titulo}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-[#ff5a1f]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="h-5 w-5"
                    >
                      {p.icon}
                    </svg>
                  </span>
                  <h3 className="mt-4 font-bold text-white">{p.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Programas ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              kicker="Programas"
              title="¿Dónde estás hoy?"
              sub="Si arrancás de cero tenés Calistenia desde 0. Si ya venís entrenando, hay intermedio, avanzado, musculación, GAP funcional y preparación para competir."
            />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PROGRAMAS.slice(0, 3).map((programa) => (
                <ProgramCard
                  key={programa.slug}
                  programa={programa}
                  variant="preview"
                />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/programas"
                className="inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-zinc-300"
              >
                Ver todos los programas
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ===== Cómo funciona ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
            <SectionTitle
              kicker="Cómo funciona"
              title="Tres pasos y estás entrenando"
              sub="Sin vueltas: creás tu cuenta, elegís el programa que va con tu nivel y arrancás la primera sesión desde el celular."
            />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {PASOS.map((paso) => (
                <div
                  key={paso.n}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 sm:p-7"
                >
                  <p className="text-3xl font-black text-zinc-500">{paso.n}</p>
                  <h3 className="mt-4 text-lg font-bold text-white">
                    {paso.t}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {paso.d}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/como-funciona"
                className="inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-zinc-300"
              >
                Ver cómo funciona
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ===== Sobre mí ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="relative mx-auto w-full max-w-md">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
                <Image
                  src="/quien-soy/gonza-04.webp"
                  alt="Gonzalo Casalis entrenando calistenia"
                  fill
                  sizes="(min-width: 1024px) 440px, 90vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
              </div>
            </div>

            <div>
              <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">
                Sobre mí
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
                Detrás de ATLETIX
              </h2>
              <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-zinc-300">
                <p>
                  Soy Gonzalo Casalis, creador de ATLETIX. Empecé a entrenar en
                  2022 y convertí la calistenia y el street workout en una forma
                  de vida.
                </p>
                <p>
                  Hoy ayudo a otras personas a entrenar con un plan claro, desde
                  su nivel real y sin depender de la suerte. Porque entrenar sin
                  plan es entrenar a ciegas.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {["Calistenia", "Street workout", "Power Free", "Coaching online"].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1 text-xs font-semibold text-zinc-300"
                    >
                      {tag}
                    </span>
                  ),
                )}
              </div>
              <Link
                href="/sobre-mi"
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-zinc-300"
              >
                Conocer mi historia
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        {/* ===== Preguntas frecuentes ===== */}
        <section
          id="preguntas-frecuentes"
          className="border-t border-zinc-900 py-16 sm:py-20"
        >
          <div className="mx-auto w-full max-w-3xl px-5 sm:px-6">
            <SectionTitle
              kicker="Preguntas frecuentes"
              title="Lo que suelen preguntarme antes de arrancar"
            />
            <div className="mt-10">
              <FaqList items={FAQS.slice(0, 5)} />
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/como-funciona#preguntas-frecuentes"
                className="inline-flex items-center gap-2 text-sm font-bold text-white transition hover:text-zinc-300"
              >
                Ver todas las preguntas
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </section>

        <CtaBand subtitle="Creá tu cuenta, elegí tu programa y hacé la primera sesión hoy. Si no sabés por dónde arrancar, escribime por WhatsApp y lo vemos juntos." />
      </main>

      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
