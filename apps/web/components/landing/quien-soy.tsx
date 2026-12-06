"use client";

import { useEffect, useRef, useState } from "react";

const FOTOS = [
  { src: "/quien-soy/gonza-01.webp", alt: "Gonza, coach de Atletix" },
  { src: "/quien-soy/gonza-02.webp", alt: "Gonza, coach de Atletix, entrenando calistenia" },
  { src: "/quien-soy/gonza-03.webp", alt: "Gonza, coach de Atletix, en entrenamiento" },
  { src: "/quien-soy/gonza-04.webp", alt: "Gonza, coach de Atletix, en competencia" },
  { src: "/quien-soy/gonza-05.webp", alt: "Gonza, coach de Atletix, en competencia" },
  { src: "/quien-soy/gonza-06.webp", alt: "Gonza, coach de Atletix, en la calle" },
  { src: "/quien-soy/gonza-07.webp", alt: "Gonza, coach de Atletix, entrenamiento de fuerza" },
  { src: "/quien-soy/gonza-08.webp", alt: "Gonza, coach de Atletix, power free" },
  { src: "/quien-soy/gonza-09.webp", alt: "Gonza, coach de Atletix, en el gimnasio" },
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
  { value: 0, valueText: "🥈🥈 + 🥇", label: "podios nacionales + street lifting" },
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
    <section id="quien-soy" className="border-t border-zinc-900 py-10 sm:py-12">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div
          ref={ref}
          className={`transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
        >
          <div className="grid grid-cols-1 gap-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 p-5 sm:p-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start lg:gap-8">
            {/* Fotos */}
            <div>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
                <img
                  src={FOTOS[active].src}
                  alt={FOTOS[active].alt}
                  className="h-full w-full object-cover"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {FOTOS.map((foto, i) => (
                  <button
                    key={foto.src}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Ver foto ${i + 1}`}
                    className={`relative aspect-square overflow-hidden rounded-lg border transition ${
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

            {/* Texto compacto */}
            <div className="flex flex-col">
              <p className="text-xs font-bold tracking-[0.25em] text-zinc-500 uppercase">Detrás de Atletix</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                Entrenar con propósito empieza por conocer a quién te guía
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                Soy <span className="font-semibold text-white">Gonza</span>, tengo 21 años y soy coach de Atletix de Reconquista. Empecé en 2021 en cuarentena, sin equipamiento y sin rumbo. Pasé por calistenia y street lifting, y hoy compito en <span className="font-semibold text-white">power free</span>. Aprendí que no hace falta matarse entrenando: con 3 o 4 días por semana, buena planificación y constancia, se progresa de verdad.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Creé Atletix para ayudar a personas que entrenan fuerte pero sin guía, con planificaciones reales y seguimiento según su evolución.
              </p>

              <blockquote className="mt-4 border-l-2 border-emerald-400/60 pl-4">
                <p className="text-sm font-bold text-white sm:text-base">
                  “La calidad del entrenamiento supera a la cantidad.”
                </p>
              </blockquote>

              <div ref={statsView.ref} className="mt-5 flex flex-wrap gap-2">
                {STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-full border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-300"
                  >
                    <span className="font-bold text-white">
                      {s.icon ? <span className="mr-1">{s.icon}</span> : null}
                      {s.valueText ? s.valueText : <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} active={statsView.visible} />}
                    </span>{" "}
                    <span className="text-zinc-400">{s.label}</span>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <a
                  href="https://wa.me/5493482651550?text=Hola!%20Vi%20tu%20historia%20y%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20Atletix."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Hablemos por WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
