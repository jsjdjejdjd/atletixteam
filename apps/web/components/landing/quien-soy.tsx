"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";

const FOTOS = [
  { src: "/quien-soy/gonza-01.webp", alt: "Gonzalo Casalis, coach de ATLETIX" },
  { src: "/quien-soy/gonza-04.webp", alt: "Gonzalo Casalis posando frente al espejo" },
  { src: "/quien-soy/gonza-05.webp", alt: "Gonzalo Casalis entrenando frente al espejo" },
  { src: "/quien-soy/gonza-08.webp", alt: "Gonzalo Casalis posando de perfil" },
  { src: "/quien-soy/gonza-02.webp", alt: "Gonzalo Casalis haciendo una plancha en barras" },
];

const PILARES = [
  "Calistenia",
  "Street workout",
  "Power Free",
  "Coaching online",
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

export function QuienSoySection({ full = false }: { full?: boolean }) {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(full);
  const { ref, visible } = useInView(0.15);

  return (
    <div
      ref={ref}
      className={`w-full ${full ? "max-w-2xl" : "max-w-[340px]"} rounded-2xl border border-zinc-800 bg-zinc-900/50 ${full ? "p-6 sm:p-8" : "p-4"} text-left shadow-[0_8px_30px_rgba(0,0,0,0.25)] backdrop-blur transition-all duration-700 ${visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
    >
      <p className="text-[10px] font-bold tracking-[0.25em] text-zinc-400 uppercase">Detrás de Atletix</p>
      <p className="mt-2 text-sm font-semibold text-white">De arrancar en 2022 a armar mi propia app de entrenamiento.</p>
      <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <div className="relative aspect-[4/5] w-full">
          <Image
            src={FOTOS[active].src}
            alt={FOTOS[active].alt}
            fill
            sizes="(min-width: 1024px) 560px, 90vw"
            className="object-cover"
            preload={full && active === 0}
            fetchPriority={full && active === 0 ? "high" : undefined}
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
            <Image
              src={foto.src}
              alt={foto.alt}
              fill
              sizes="72px"
              className="object-cover"
            />
          </button>
        ))}
      </div>

      <div className={`mt-3 space-y-3 ${full ? "text-sm sm:text-base" : "text-xs"} leading-relaxed text-zinc-300 ${open ? "" : "max-h-56 overflow-hidden"}`}>
        <p>Hola, soy Gonzalo, tengo 21 años y soy el creador de Atletix.</p>
        <p>Arranqué a entrenar en 2022, sin imaginarme todo lo que el entrenamiento iba a cambiar en mi vida. Al principio, como a muchos, me movía la idea de ganar fuerza y superar mis propios límites. Con el tiempo, la calistenia y el street workout se volvieron una disciplina que me ordena el día y me saca de la zona de confort.</p>
        <p>Cada entrenamiento y cada habilidad nueva me dejaron algo: que el progreso no es de un día para el otro, que las repeticiones que no salen también enseñan y que detrás de cada skill hay meses de constancia.</p>
        <p>Después empecé a meterme más en la planificación, la técnica y la preparación física. Ya no me alcanzaba con entrenar: quería entender por qué funcionaba lo que hacía y cómo ayudar a otros a conseguir sus propios objetivos.</p>
        <p>Ahí nació la idea.</p>
        <p className="font-semibold text-white">¿Por qué no armar un espacio donde cualquier persona, sea cual sea su nivel, pueda empezar de cero, ganar fuerza, mejorar su físico y descubrir de lo que es capaz?</p>
        <p>Así empezó a tomar forma Atletix.</p>
        <p>Lo que arrancó como una pasión personal fue creciendo: un equipo, asesorías, programas de entrenamiento y una comunidad de personas que entrenan y se desafían todos los días.</p>
        <p>Pero me faltaba algo: que Atletix llegara a más gente, que cada atleta tuviera sus entrenamientos ordenados, pudiera seguir su progreso y abrir sus programas desde cualquier lado. Quería algo que representara mi forma de ver el entrenamiento y que fuera simple de usar.</p>
        <p>Por eso me armé mi propia app de entrenamiento.</p>
        <p><span className="font-semibold text-white">La app de Atletix es todo lo que vengo construyendo estos años, pero en un solo lugar.</span> No la hice por tener una app, sino para que entrenar sea más simple: planificación clara, programas armados por semanas y días, videos de técnica y un registro de cada serie para ver cómo venís.</p>
        <p>Sé que falta mucho. Atletix sigue creciendo y cambiando todo el tiempo.</p>
        <p>Entrenar es aprender a ser constante, bancarse los días que no salen y confiar en el proceso. Se trata de demostrarte que siempre podés ir un poco más allá.</p>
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

      <div className="mt-3 flex flex-wrap gap-1.5">
        {PILARES.map((pilar) => (
          <span
            key={pilar}
            className="rounded-full border border-zinc-700 bg-zinc-950/50 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
          >
            {pilar}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <a
          href="https://wa.me/5493482651550?text=Hola!%20Vi%20tu%20historia%20y%20quiero%20m%C3%A1s%20informaci%C3%B3n%20sobre%20Atletix."
          target="_blank"
          rel="noopener noreferrer"
          className="block flex-1 rounded-full bg-white px-4 py-2.5 text-center text-xs font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          Contame tu objetivo
        </a>
        <a
          href={siteConfig.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block flex-1 rounded-full border border-zinc-700 px-4 py-2.5 text-center text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
        >
          Instagram {siteConfig.instagramHandle}
        </a>
      </div>
    </div>
  );
}
