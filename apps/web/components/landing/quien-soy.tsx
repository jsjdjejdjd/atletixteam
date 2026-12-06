"use client";

import { useEffect, useRef, useState } from "react";

const FOTOS = [
  { src: "/quien-soy/gonza-1.webp", alt: "Gonza, coach de Atletix, entrenando calistenia" },
  { src: "/quien-soy/gonza-2.webp", alt: "Gonza, coach de Atletix, en entrenamiento de fuerza" },
  { src: "/quien-soy/gonza-3.webp", alt: "Gonza, coach de Atletix, durante una sesión de calistenia" },
  { src: "/quien-soy/gonza-4.webp", alt: "Gonza, coach de Atletix, practicando street lifting" },
  { src: "/quien-soy/gonza-5.webp", alt: "Gonza, coach de Atletix" },
];

type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  label: string;
  icon?: string;
  valueText?: string;
};

const STATS: Stat[] = [
  { value: 4, label: "años de experiencia" },
  { value: 30, prefix: "+", label: "alumnos acompañados" },
  { value: 0, valueText: "Coach", label: "certificado" },
  { value: 0, valueText: "🥈🥈 + 🥇", label: "2 podios en competencias nacionales + 1 en street lifting" },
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
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const duration = 1200;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setN(Math.round(eased * value));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, value]);
  return (
    <span>
      {prefix}
      {n}
      {suffix}
    </span>
  );
}

export function QuienSoySection() {
  const [active, setActive] = useState(0);
  const { ref, visible } = useInView(0.15);
  const statsView = useInView(0.3);

  return (
    <section id="quien-soy" className="border-t border-zinc-900 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div
          ref={ref}
          className={`transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
        >
          <div className="flex flex-col items-center text-center">
            <p className="text-sm font-bold tracking-[0.3em] text-zinc-500 uppercase">Quién soy</p>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
              Detrás de Atletix
            </h2>
            <p className="mt-3 max-w-2xl text-zinc-400">
              Entrenar con propósito empieza por conocer a quién te guía
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start lg:gap-12">
            {/* Fotos */}
            <div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.35)]">
                <img
                  src={FOTOS[active].src}
                  alt={FOTOS[active].alt}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="mt-4 grid grid-cols-5 gap-2 sm:gap-3">
                {FOTOS.map((foto, i) => (
                  <button
                    key={foto.src}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Ver foto ${i + 1}`}
                    className={`relative aspect-square overflow-hidden rounded-xl border transition ${
                      active === i
                        ? "border-white ring-1 ring-white"
                        : "border-zinc-800 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={foto.src}
                      alt={foto.alt}
                      className="h-full w-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Texto */}
            <div className="flex flex-col">
              <div className="space-y-4 text-[15px] leading-relaxed text-zinc-300 sm:text-base">
                <p>
                  Soy <span className="font-semibold text-white">Gonza</span>, tengo 21 años y soy de Reconquista (Argentina).
                </p>
                <p>
                  Empecé a entrenar en 2021, en plena cuarentena, sin equipamiento: una barra, algunas pesas hechas con cemento y rutinas que buscaba en YouTube. Entrenaba sin rumbo.
                </p>
                <p>
                  Con el tiempo me enfoqué en la calistenia. Pasé casi un año entrenando los básicos y, a la par, me fui metiendo en el street lifting: dominadas y fondos con peso. Ahora estoy en la rama de <span className="font-semibold text-white">power free</span> (en la parte de trucos), donde sigo buscando mi mejor performance.
                </p>
                <p>
                  Durante mucho tiempo entrené sin dirección: no sabía qué ejercicios sumar, cuáles me servían y cuáles no, y me mataba 2 horas por día, 6 días a la semana. Con los años entendí algo que cambió todo: no hace falta entrenar tanto. Con 3 o 4 días por semana, 1 hora por día, constancia y buenos hábitos, se progresa de verdad.
                </p>
                <p>
                  <span className="font-semibold text-white">Atletix nació de ahí</span>: de ver a muchísima gente entrenando fuerte pero sin guía, igual que yo antes. Hoy ayudo a personas a empezar desde cero, a mejorar su rendimiento y a prepararse para competir, con planificaciones reales, seguimiento y ajustes según su evolución, para que cada hora que entrenes cuente.
                </p>
              </div>

              <blockquote className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/40 px-6 py-5">
                <p className="text-lg font-black tracking-tight text-white sm:text-xl">
                  “No se trata de entrenar más, se trata de entrenar mejor.”
                </p>
              </blockquote>

              <div ref={statsView.ref} className="mt-8 grid grid-cols-2 gap-3 sm:gap-4">
                {STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-2xl border border-zinc-800 bg-zinc-900/40 px-4 py-4"
                  >
                    <p className="text-2xl font-black text-white">
                      {s.icon ? <span className="mr-1.5">{s.icon}</span> : null}
                      {s.valueText ? (
                        <span>{s.valueText}</span>
                      ) : (
                        <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} active={statsView.visible} />
                      )}
                    </p>
                    <p className="mt-1 text-sm leading-snug text-zinc-400">{s.label}</p>
                  </div>
                ))}
              </div>

              <a
                href="https://wa.me/5493482651550?text=Hola!%20Vi%20tu%20historia%20y%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20Atletix."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-white px-8 py-4 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-fit"
              >
                Hablemos por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
