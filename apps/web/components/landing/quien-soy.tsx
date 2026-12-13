"use client";

import { useEffect, useRef, useState } from "react";

const FOTOS = [
  { src: "/quien-soy/gonza-01.webp", alt: "Gonza, coach de Atletix" },
  { src: "/quien-soy/gonza-04.webp", alt: "Gonza, coach de Atletix, en competencia" },
  { src: "/quien-soy/gonza-05.webp", alt: "Gonza, coach de Atletix, en competencia" },
  { src: "/quien-soy/gonza-08.webp", alt: "Gonza, coach de Atletix, power free" },
  { src: "/quien-soy/gonza-02.webp", alt: "Gonza, coach de Atletix, entrenando calistenia" },
];

type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  valueText?: string;
};

const STATS: Stat[] = [
  { value: 4, label: "años de experiencia" },
  { value: 30, prefix: "+", label: "alumnos" },
  { value: 0, valueText: "Coach", label: "certificado" },
  { value: 0, valueText: "🥇 1 oro · 🥈 2 platas", label: "" },
];

function useInView(threshold = 0.2) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

function CountUp({ value, prefix = "", suffix = "", active }: { value: number; prefix?: string; suffix?: string; active: boolean }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const duration = 1200;
    const start = performance.now();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reinicia la animación al entrar en viewport
    setN(0);
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setN(Math.round(eased * value));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);
  return <span>{prefix}{n}{suffix}</span>;
}

export function QuienSoySection({ full = false }: { full?: boolean }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(full);
  const { ref, visible } = useInView(0.15);
  const { ref: statsRef, visible: statsVisible } = useInView(0.3);

  return (
    <div
      ref={ref}
      className={`w-full ${full ? "max-w-2xl" : "max-w-[340px]"} rounded-2xl border border-zinc-800 bg-zinc-900/50 ${full ? "p-6 sm:p-8" : "p-4"} text-left shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <p className="text-[10px] font-bold tracking-[0.25em] text-zinc-500 uppercase">Detrás de Atletix</p>
      <p className="mt-2 text-sm font-semibold text-white">Una historia, un sueño y una forma de vivir el entrenamiento.</p>
      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <div className="relative aspect-[4/5] w-full">
          <img
            src={FOTOS[active].src}
            alt={FOTOS[active].alt}
            className="h-full w-full object-cover"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1">
        {FOTOS.map((foto, i) => (
          <button
            key={foto.src}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Ver foto ${i + 1}`}
            className={`relative aspect-square overflow-hidden rounded-md border transition ${
              active === i ? "border-white" : "border-zinc-800 opacity-60 hover:opacity-100"
            }`}
          >
            <img src={foto.src} alt={foto.alt} className="h-full w-full object-cover" loading="lazy" decoding="async" />
          </button>
        ))}
      </div>

      <div className={`mt-3 space-y-3 ${full ? "text-sm sm:text-base" : "text-xs"} leading-relaxed text-zinc-300 ${open ? "" : "max-h-56 overflow-hidden"}`}>
        <p>Hola, soy Gonzalo, tengo 21 años y soy creador de Atletix.</p>
        <p>Empecé a entrenar en 2022, sin imaginar todo lo que el entrenamiento iba a cambiar en mi vida. Al principio, como muchos, buscaba  ganar fuerza y superar mis propios límites. Pero con el paso del tiempo, la calistenia y el street workout se convirtieron en mucho más que una actividad física. Se transformaron en una pasión, una disciplina y una parte fundamental de quién soy.</p>
        <p>Cada entrenamiento, cada repetición y cada habilidad  me enseñaban algo nuevo. Aprendí que los resultados no llegan de un día para el otro, que el progreso muchas veces es lento y que detrás de cada objetivo alcanzado hay horas de esfuerzo, constancia y dedicación.</p>
        <p>Con el tiempo, empecé a interesarme cada vez más por la planificación, la técnica y la preparación física. Ya no quería solamente entrenar: quería entender cómo mejorar, cómo organizar los entrenamientos y cómo ayudar a otras personas/alumnos a conseguir sus propios objetivos.</p>
        <p>Fue ahí donde nació una idea.</p>
        <p className="font-semibold text-white">¿Por qué no crear un espacio donde otras personas también puedan vivir esta experiencia?</p>
        <p>Un lugar donde cualquier persona, sin importar su nivel, pudiera comenzar desde cero, desarrollar fuerza, mejorar su físico y descubrir de lo que realmente es capaz.</p>
        <p>Así comenzó a tomar forma Atletix.</p>
        <p>Con el tiempo, ese sueño empezó a crecer. Lo que comenzó como una pasión personal se convirtió en un proyecto mucho más grande: un equipo, asesorías, programas de entrenamiento y una comunidad de personas que comparten las mismas ganas de superarse.</p>
        <p>Pero sentía que todavía faltaba algo.</p>
        <p>Quería que Atletix pudiera llegar a más personas, que cada atleta tuviera sus entrenamientos organizados, que pudiera seguir su progreso y acceder a sus programas desde cualquier lugar. Quería construir algo que representara mi manera de entender el entrenamiento y que, al mismo tiempo, fuera accesible para todos.</p>
        <p>Por eso decidí crear mi propia aplicación de entrenamiento.</p>
        <p><span className="font-semibold text-white">La app de Atletix es una extensión de todo lo que fui construyendo estos años.</span> No nació simplemente para tener una aplicación, sino para ofrecer una herramienta que ayude a las personas a entrenar mejor, con una planificación clara, programas estructurados, videos demostrativos y un espacio donde puedan registrar sus avances.</p>
        <p>Sé que todavía queda muchísimo por construir. Atletix sigue creciendo, evolucionando y mejorando día a día.</p>
        <p>Se trata de aprender a ser constante, de superar obstáculos, de confiar en el proceso y de demostrarte que siempre podés ir un poco más allá.</p>
        <p className="font-semibold text-white">Atletix es mi historia, mi pasión y mi sueño hecho realidad.</p>
        <p>Y esto recién empieza.</p>
        <p className="italic text-zinc-400">ATLETIX — Donde los fuertes se crean.</p>
      </div>
      {!open ? (
        <div className="-mt-6 mb-1 h-6 bg-gradient-to-t from-zinc-900/90 to-transparent relative pointer-events-none" />
      ) : null}
      {!full ? (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="mt-1 text-xs font-semibold text-white underline decoration-zinc-600 underline-offset-2 hover:decoration-white"
        >
          {open ? "Ver menos" : "Leer historia completa"}
        </button>
      ) : null}

      <div ref={statsRef} className="mt-3 grid grid-cols-2 gap-1.5">
        {STATS.map((s) => (
          <div key={s.label || s.valueText || String(s.value)} className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-2 py-1.5 text-[11px] text-zinc-400">
            <span className="font-bold text-white">
              {s.valueText ? s.valueText : <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} active={statsVisible} />}
            </span>
            {s.label ? <> {s.label}</> : null}
          </div>
        ))}
      </div>

      <a
        href="https://wa.me/5493482651550?text=Hola!%20Vi%20tu%20historia%20y%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20Atletix."
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block w-full rounded-full bg-white px-4 py-2.5 text-center text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
      >
        Escribime por WhatsApp
      </a>
    </div>
  );
}
