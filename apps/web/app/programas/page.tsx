import type { Metadata } from "next";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { WhatsAppFloat } from "@/components/landing/whatsapp-float";
import { SectionTitle } from "@/components/landing/section-title";
import { pageMetadata } from "@/lib/metadata";
import { WHATSAPP_NUMERO } from "@/lib/supplements";

export const metadata: Metadata = pageMetadata({
  title: "Programas | ATLETIX",
  description:
    "Programas de calistenia, gimnasio y GAP funcional. Elegí tu punto de partida y entrená con un plan real.",
  path: "/programas",
});

function linkProgramaWhatsApp(nombre: string): string {
  const texto = `Hola! Quiero más información sobre el programa ${nombre}.`;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

const nivelesBase = ["Principiante (desde cero)", "Intermedio", "Avanzado", "Élite"];

const programas = [
  {
    nombre: "Arrancá desde cero",
    kicker: "Calistenia",
    imagen: "/programas/calistenia-desde-cero.jpg",
    imagenAlt: "Persona entrenando calistenia al aire libre",
    desc: "El primer paso es el más importante. Nosotros te lo hacemos fácil. ¿Hace años que no entrenás, o nunca lo hiciste? Perfecto, este plan es para vos. Empezamos de a poco, sin presión y a tu ritmo. Primero construimos el hábito; la fuerza viene sola.",
    niveles: nivelesBase,
    puntos: [
      "Rutinas cortas que realmente vas a cumplir",
      "Sin equipamiento ni experiencia: entrenás en casa, hoy mismo",
      "Arrancás desde tu nivel real, no desde el de otro",
    ],
    cta: "Quiero empezar ahora →",
    precio: "",
  },
  {
    nombre: "Rendimiento",
    kicker: "Calistenia",
    imagen: "/programas/rendimiento-calistenia.jpg",
    imagenAlt: "Atleta entrenando calistenia",
    desc: "Dejá de adivinar. Empezá a progresar. Planes serios para quienes quieren más fuerza y verla reflejada en los números, semana a semana.",
    niveles: nivelesBase,
    puntos: [
      "Fuerza con tu peso corporal y con cargas",
      "RIR, descargas y seguimiento para que nunca te estanques",
    ],
    cta: "Quiero mejorar mi rendimiento →",
    precio: "",
  },
  {
    nombre: "Nivel competitivo",
    kicker: "Calistenia y fuerza",
    imagen: "/programas/nivel-competitivo.jpg",
    imagenAlt: "Atleta en competencia de calistenia",
    desc: "Entrená como un atleta. Competí como uno. Elegí tu disciplina y te armamos la ruta para llegar a la competencia en tu mejor forma.",
    niveles: nivelesBase,
    disciplinas: ["Powerlifting", "Power Free", "Básicos"],
    puntos: [
      "Planificación específica para tu disciplina",
      "Bloques, picos y descargas para llegar en el punto justo",
      "Seguimiento constante y ajustes según tu evolución",
    ],
    cta: "Quiero competir, ¿me ayudás? →",
    precio: "",
  },
  {
    nombre: "Musculación / Gimnasio",
    kicker: "Gimnasio",
    imagen: "/programas/musculacion-gimnasio.jpg",
    imagenAlt: "Persona entrenando en el gimnasio",
    desc: "Ir al gimnasio no alcanza. Hay que ir con un plan. ¿Entrenás pero sentís que no avanzás? Te armamos una planificación a tu medida para que cada semana sume de verdad, sin perder tiempo ni energía.",
    niveles: nivelesBase,
    puntos: [
      "Rutinas según tu objetivo: fuerza, volumen o ambas",
      "Cargas, series y RIR planificados especialmente para vos",
      "Seguimiento y ajustes según cómo evolucionás",
    ],
    cta: "Quiero mi planificación →",
    precio: "",
  },
  {
    nombre: "GAP Funcional",
    kicker: "Para mujeres · Gimnasio y casa",
    imagen: "/programas/gap-funcional.jpg",
    imagenAlt: "Mujer entrenando glúteos, abdomen y piernas",
    desc: "Fuerza, tono y energía. Entrená con un plan, no a ciegas. Un programa pensado para trabajar glúteos, abdomen y piernas con ejercicios funcionales, progresivos y adaptados a tu nivel. Sin extremos, sin mil horas: entrenás mejor y ves cambios reales.",
    niveles: ["Principiante (desde cero)", "Intermedio", "Avanzado"],
    puntos: [
      "Rutinas de 3 o 4 días por semana, de 1 hora o menos",
      "Podés entrenar en el gimnasio o en casa, con poco equipamiento",
      "Fuerza + movilidad + core, no solo estética",
      "Progresión semanal y ajustes según tu evolución",
      "Seguimiento personalizado por WhatsApp",
    ],
    cta: "Quiero mi plan GAP →",
    whatsapp: "https://wa.me/5493482651550?text=Hola!%20Quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20el%20programa%20GAP%20Funcional.",
    precio: "",
  },
];

export default function ProgramasPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader />
      <main id="contenido" className="flex-1">
        <section className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              as="h1"
              kicker="Programas"
              title="Programas para cada etapa"
              sub="Del sedentario al atleta: elegí tu punto de partida, el plan se adapta."
            />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {programas.map((c, i) => (
                <div key={c.nombre} className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                    <img
                      src={c.imagen}
                      alt={c.imagenAlt}
                      className="h-full w-full object-cover"
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                      decoding="async"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/10 to-transparent" />
                    <p className="absolute bottom-3 left-4 text-[11px] font-black tracking-[0.2em] text-zinc-200 uppercase">
                      {c.kicker}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-extrabold">{c.nombre}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">{c.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {c.niveles.map((n) => (
                        <span
                          key={n}
                          className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
                        >
                          {n}
                        </span>
                      ))}
                    </div>
                    {"disciplinas" in c && c.disciplinas ? (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {c.disciplinas.map((d) => (
                          <span key={d} className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">{d}</span>
                        ))}
                      </div>
                    ) : null}
                    <ul className="mt-4 flex flex-col gap-2">
                      {c.puntos.map((pt) => (
                        <li key={pt} className="flex items-start gap-2 text-sm leading-snug text-zinc-300">
                          <span className="mt-0.5 text-emerald-400">✓</span>
                          {pt}
                        </li>
                      ))}
                    </ul>
                    <a
                      href={"whatsapp" in c && c.whatsapp ? c.whatsapp : linkProgramaWhatsApp(c.nombre)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 block w-full rounded-full bg-white px-4 py-2.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
                    >
                      {c.cta}
                    </a>
                    <p className="mt-3 text-center text-xs text-zinc-400">
                      {c.precio ? <>Desde <span className="font-semibold text-zinc-300">{c.precio}</span> · </> : null}
                      Primera consulta sin compromiso
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFloat />
    </div>
  );
}
