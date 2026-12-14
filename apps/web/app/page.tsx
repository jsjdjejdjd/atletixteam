import Link from "next/link";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";

const secciones = [
  {
    href: "/programas",
    kicker: "Programas",
    titulo: "Programas para cada etapa",
    desc: "Calistenia, rendimiento, nivel competitivo, gimnasio y GAP funcional.",
    imagen: "/programas/calistenia-desde-cero.jpg",
    cta: "Ver programas",
  },
  {
    href: "/como-funciona",
    kicker: "Método",
    titulo: "Cómo funciona",
    desc: "Cuatro pasos, seguimiento real y respuestas a tus dudas.",
    imagen: "/programas/rendimiento-calistenia.jpg",
    cta: "Ver cómo funciona",
  },
  {
    href: "/sobre-mi",
    kicker: "Sobre mí",
    titulo: "Detrás de Atletix",
    desc: "Conocé la historia, el sueño y la forma de vivir el entrenamiento.",
    imagen: "/quien-soy/gonza-01.webp",
    cta: "Conocer la historia",
  },
  {
    href: "/suplementos",
    kicker: "Tienda",
    titulo: "Suplementos",
    desc: "Proteína, creatina y más. Consultá disponibilidad y precios.",
    imagen: "/suplementos/bcaa.webp",
    cta: "Ver suplementos",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />

      <main id="contenido" className="flex-1">
        {/* ===== Hero / Presentación ===== */}
        <section className="mx-auto w-full max-w-6xl px-5 pt-16 pb-14 sm:px-6 sm:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 px-5 py-2 text-xs font-semibold tracking-[0.25em] text-zinc-400 uppercase">
              ATLETIX TRAINING SYSTEM
            </p>
            <h1 className="mx-auto max-w-4xl text-[2.6rem] leading-[1.05] font-black tracking-tight text-balance sm:text-6xl sm:leading-tight">
              ENTRENÁ CON <span className="text-zinc-400">PROPÓSITO</span>.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-zinc-300 sm:mt-8">
              No se trata solamente de entrenar más.
              <br />
              Se trata de <span className="font-bold text-white">entrenar mejor</span>.
            </p>
            <p className="mx-auto mt-5 max-w-2xl text-pretty text-zinc-400">
              Planificación personalizada, seguimiento de tu rendimiento y progresiones
              diseñadas para que puedas avanzar de forma estructurada hacia tu
              próximo nivel.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/register"
                className="w-full rounded-full bg-white px-8 py-4 text-base font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-auto"
              >
                EMPEZAR MI PROGRAMA
              </Link>
              <Link
                href="/programas"
                className="w-full rounded-full border border-zinc-800 px-8 py-4 text-base font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white sm:w-auto"
              >
                VER PROGRAMAS
              </Link>
            </div>
            <p className="mt-4 text-sm text-zinc-400">
              Reconquista, Santa Fe · Programas presenciales y online
            </p>
            <p className="mt-8 text-xs font-bold tracking-[0.3em] text-zinc-400 uppercase">
              PLANIFICÁ. ENTRENÁ. MEDÍ. EVOLUCIONÁ.
            </p>
          </div>
        </section>

        {/* ===== Explorar secciones ===== */}
        <section className="cv-auto border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="flex flex-col items-center text-center">
              <p className="text-sm font-bold tracking-[0.3em] text-zinc-400 uppercase">Explorá</p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
                Todo Atletix, en un solo lugar
              </h2>
              <p className="mt-3 max-w-2xl text-zinc-400">
                Elegí qué querés ver y entrá a cada sección.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-6">
              {secciones.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-600 hover:bg-zinc-900/70"
                >
                  <div className="relative aspect-[16/8] w-full overflow-hidden bg-zinc-900">
                    <img
                      src={s.imagen}
                      alt={s.titulo}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />
                    <p className="absolute bottom-3 left-4 text-[11px] font-black tracking-[0.2em] text-zinc-200 uppercase">
                      {s.kicker}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="text-xl font-extrabold">{s.titulo}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{s.desc}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-white">
                      {s.cta}
                      <span aria-hidden="true" className="transition group-hover:translate-x-1">→</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Cierre ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 text-center sm:p-16">
              <h2 className="text-[2.1rem] leading-tight font-black tracking-tight text-balance sm:text-5xl">
                Los fuertes no nacen, <span className="text-zinc-400">se entrenan</span>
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
