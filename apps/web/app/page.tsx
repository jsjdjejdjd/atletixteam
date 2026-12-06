import Link from "next/link";
import { PRODUCTOS, WHATSAPP_NUMERO, linkWhatsApp } from "@/lib/supplements";
import { ProductCard } from "@/components/supplements/product-card";
import { QuienSoySection } from "@/components/landing/quien-soy";

function linkProgramaWhatsApp(nombre: string): string {
  const texto = `Hola! Quiero más información sobre el programa ${nombre}.`;
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

function Logo() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white font-black tracking-tight text-zinc-950">
      A
    </span>
  );
}

const pasos = [
  { n: "01", t: "Creá tu cuenta", d: "Registrate gratis y contanos desde qué nivel arrancás." },
  { n: "02", t: "Elegí tu programa", d: "Calistenia General, Planche o Front Lever, con bloques pensados para vos." },
  { n: "03", t: "Entrená y registrá", d: "Cada sesión queda anotada: series, cargas, RIR y videos de tu técnica." },
  { n: "04", t: "Planificá y rompela", d: "Entrenar sin plan es entrenar a ciegas. Con una progresión clara, cada semana suma." },
];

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
  },
  {
    nombre: "Nivel competitivo",
    kicker: "Calistenia y fuerza",
    imagen: "/programas/nivel-competitivo.jpg",
    imagenAlt: "Atleta en competencia de calistenia",
    desc: "Entrená como un atleta. Competí como uno. Elegí tu disciplina y te armamos la ruta para llegar a la competencia en tu mejor forma.",
    niveles: nivelesBase,
    puntos: [
      "Planificación específica para tu disciplina",
      "Bloques, picos y descargas para llegar en el punto justo",
      "Seguimiento constante y ajustes según tu evolución",
    ],
    cta: "Quiero competir, ¿me ayudás? →",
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
  },
];

const features = [
  { t: "Tu plan siempre a mano", d: "El programa completo en tu celular, sesión por sesión y semana por semana." },
  { t: "Registro de cada sesión", d: "Series, reps, cargas, RIR y descansos: tu entrenador ve exactamente lo que hiciste." },
  { t: "Videos para corregir técnica", d: "Filmá tus series y subí el video. Tu entrenador te da feedback puntual." },
  { t: "Progreso medible", d: "Peso corporal, PR de dominadas y fondos, y niveles de planche y front lever en gráficos." },
  { t: "Chat directo", d: "Consultá dudas de técnica, planificación o movilidad sin vueltas." },
  { t: "Sugerencias personalizadas", d: "Cada alumno recibe ajustes según su evolución real, no recetas copiadas." },
];

function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <p className="text-sm font-bold tracking-[0.3em] text-zinc-500 uppercase">{kicker}</p>
      <h2 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {sub ? <p className="mt-3 max-w-2xl text-zinc-400">{sub}</p> : null}
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      {/* ===== Encabezado ===== */}
      <header className="sticky top-0 z-10 border-b border-zinc-900 bg-zinc-950/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-lg font-extrabold tracking-widest">ATLETIX</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-400 md:flex">
            <a href="#metodo" className="transition hover:text-white">Método</a>
            <a href="#categorias" className="transition hover:text-white">Programas</a>
            <a href="#suplementos" className="transition hover:text-white">Suplementos</a>
            <a href="#para-quien" className="transition hover:text-white">Para quién</a>
            <a href="#contacto" className="transition hover:text-white">Contacto</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-full border border-zinc-800 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white sm:block"
            >
              Ingresar
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              Crear cuenta
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ===== Hero ===== */}
        <section className="mx-auto w-full max-w-6xl px-5 pt-16 pb-14 sm:px-6 sm:pt-20">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
            <div className="text-center lg:pt-6 lg:text-left">
              <p className="mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-800 px-5 py-2 text-xs font-semibold tracking-[0.25em] text-zinc-400 uppercase">
                ATLETIX TRAINING SYSTEM
              </p>
              <h1 className="mx-auto max-w-4xl text-[2.6rem] leading-[1.05] font-black tracking-tight text-balance sm:text-6xl sm:leading-tight lg:mx-0">
                ENTRENÁ CON <span className="text-zinc-500">PROPÓSITO</span>.
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-zinc-300 sm:mt-8 lg:mx-0">
                No se trata solamente de entrenar más.
                <br />
                Se trata de <span className="font-bold text-white">entrenar mejor</span>.
              </p>
              <p className="mx-auto mt-5 max-w-2xl text-pretty text-zinc-400 lg:mx-0">
                Planificación personalizada, seguimiento de tu rendimiento y progresiones
                diseñadas para que puedas avanzar de forma estructurada hacia tu
                próximo nivel.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4 lg:justify-start">
                <Link
                  href="/register"
                  className="w-full rounded-full bg-white px-8 py-4 text-base font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-auto"
                >
                  EMPEZAR MI PROGRAMA
                </Link>
                <Link
                  href="/login"
                  className="w-full rounded-full border border-zinc-800 px-8 py-4 text-base font-semibold text-zinc-300 transition hover:border-zinc-600 hover:text-white sm:w-auto"
                >
                  INICIAR SESIÓN
                </Link>
              </div>
              <p className="mt-10 text-xs font-bold tracking-[0.3em] text-zinc-500 uppercase">
                PLANIFICÁ. ENTRENÁ. MEDÍ. EVOLUCIONÁ.
              </p>
            </div>

            <div className="mx-auto w-full max-w-[340px] lg:mx-0 lg:justify-self-end">
              <QuienSoySection />
            </div>
          </div>
        </section>

        {/* ===== Método ===== */}
        <section id="metodo" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              kicker="Cómo funciona"
              title="Cuatro pasos para transformar tu cuerpo"
            />
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {pasos.map((p) => (
                <div key={p.n} className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-7 sm:p-8">
                  <p className="text-3xl font-black text-zinc-700">{p.n}</p>
                  <p className="mt-5 font-bold">{p.t}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-zinc-400">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Categorías ===== */}
        <section id="categorias" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              kicker="Programas"
              title="Programas para cada etapa"
              sub="Del sedentario al atleta: elegí tu punto de partida, el plan se adapta."
            />
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {programas.map((c) => (
                <div key={c.nombre} className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
                    <img
                      src={c.imagen}
                      alt={c.imagenAlt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/10 to-transparent" />
                    <p className="absolute bottom-3 left-4 text-[11px] font-black tracking-[0.2em] text-zinc-200 uppercase">
                      {c.kicker}
                    </p>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-lg font-extrabold">{c.nombre}</h3>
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
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Suplementos ===== */}
        <section id="suplementos" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              kicker="Tienda"
              title="Suplementos"
              sub="Star Nutrition original. Entrená fuerte, recuperá mejor."
            />
            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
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

        {/* ===== Para quién ===== */}
        <section id="para-quien" className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
            <SectionTitle
              kicker="Para quién"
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

        {/* ===== FAQ ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-3xl px-6">
            <SectionTitle kicker="Preguntas frecuentes" title="Dudas que nos llegan seguido" />
            <div className="mt-10 flex flex-col gap-3">
              {[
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
              ].map((f, i) => (
                <details key={i} className="group rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
                  <summary className="cursor-pointer list-none font-bold">
                    <span className="flex items-center justify-between gap-4">
                      {f.q}
                      <span className="text-zinc-500 transition group-open:rotate-45">+</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Cierre ===== */}
        <section className="border-t border-zinc-900 py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-6">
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
                  Empezá gratis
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

      {/* ===== Pie ===== */}
      <footer id="contacto" className="border-t border-zinc-900 py-12">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-6 px-6 text-center">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-extrabold tracking-widest">ATLETIX</span>
          </div>
          <p className="max-w-md text-sm text-zinc-500">
            Donde los fuertes se crean. Asesoramiento online de calistenia y
            street workout.
          </p>
          <div className="flex flex-col items-center gap-2 text-sm text-zinc-400">
            <p className="text-zinc-600">
              ¿Querés tu propia web con ATLETIX? Consultá por tu plan.
            </p>
          </div>
          <p className="text-xs text-zinc-700">
            © {new Date().getFullYear()} ATLETIX · Todos los derechos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}