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
  valueText?: string;
};

const STATS: Stat[] = [
  { value: 4, label: "años de experiencia" },
  { value: 30, prefix: "+", label: "alumnos" },
  { value: 0, valueText: "Coach", label: "certificado" },
  { value: 0, valueText: "🥈🥈+🥇", label: "podios" },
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
  return <span>{prefix}{n}{suffix}</span>;
}

export function QuienSoySection() {
  const [active, setActive] = useState(0);
  const { ref, visible } = useInView(0.15);
  const statsView = useInView(0.3);

  return (
    <div
      ref={ref}
      className={`w-full max-w-[340px] rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 text-left shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <p className="text-[10px] font-bold tracking-[0.25em] text-zinc-500 uppercase">Detrás de Atletix</p>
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
      <div className="mt-2 grid grid-cols-9 gap-1">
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

      <p className="mt-3 text-sm leading-relaxed text-zinc-300">
        Soy <span className="font-semibold text-white">Gonza</span> (21), coach de Atletix. De entrenar sin rumbo en 2021 a competir en <span className="font-semibold text-white">power free</span>.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
        “La calidad del entrenamiento supera a la cantidad.”
      </p>

      <div ref={statsView.ref} className="mt-3 grid grid-cols-2 gap-1.5">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-lg border border-zinc-800 bg-zinc-950/50 px-2 py-1.5 text-[11px] text-zinc-400">
            <span className="font-bold text-white">
              {s.valueText ? s.valueText : <CountUp value={s.value} prefix={s.prefix} suffix={s.suffix} active={statsView.visible} />}
            </span>{" "}
            {s.label}
          </div>
        ))}
      </div>

      <a
        href="https://wa.me/5493482651550?text=Hola!%20Vi%20tu%20historia%20y%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20Atletix."
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 block w-full rounded-full bg-white px-4 py-2.5 text-center text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
      >
        Hablemos por WhatsApp
      </a>
    </div>
  );
}
