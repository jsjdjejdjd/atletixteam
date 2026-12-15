import Image from "next/image";
import type { Programa } from "@/lib/programs";
import { linkProgramaWhatsApp } from "@/lib/programs";

type ProgramCardProps = {
  programa: Programa;
  /** `preview` oculta los bullets y usa el resumen corto. */
  variant?: "full" | "preview";
  /** En /programas las tarjetas son h2; en la home, h3. */
  headingAs?: "h2" | "h3";
  /** Solo para la primera imagen visible: evita cargarla tarde. */
  preloadImage?: boolean;
};

export function ProgramCard({
  programa,
  variant = "full",
  headingAs: Heading = "h3",
  preloadImage = false,
}: ProgramCardProps) {
  const preview = variant === "preview";
  const href = programa.whatsapp ?? linkProgramaWhatsApp(programa.nombre);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-700 hover:bg-zinc-900/60">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-900">
        <Image
          src={programa.imagen}
          alt={programa.imagenAlt}
          fill
          sizes="(min-width: 1280px) 380px, (min-width: 640px) 46vw, 88vw"
          quality={80}
          className="object-cover transition duration-500 group-hover:scale-[1.02]"
          preload={preloadImage}
          fetchPriority={preloadImage ? "high" : undefined}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/10 to-transparent" />
        <p className="absolute bottom-3 left-4 text-[11px] font-black tracking-[0.2em] text-zinc-100 uppercase">
          {programa.kicker}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Heading className="text-lg font-extrabold sm:text-xl">
          {programa.nombre}
        </Heading>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {preview ? programa.resumen : programa.desc}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {programa.niveles.slice(0, preview ? 2 : undefined).map((n) => (
            <span
              key={n}
              className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
            >
              {n}
            </span>
          ))}
        </div>

        {!preview && programa.disciplinas ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {programa.disciplinas.map((d) => (
              <span
                key={d}
                className="rounded-full border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-zinc-300"
              >
                {d}
              </span>
            ))}
          </div>
        ) : null}

        {!preview ? (
          <ul className="mt-4 flex flex-col gap-2">
            {programa.puntos.map((punto) => (
              <li
                key={punto}
                className="flex items-start gap-2 text-sm leading-snug text-zinc-300"
              >
                <span aria-hidden="true" className="mt-0.5 text-emerald-400">
                  ✓
                </span>
                {punto}
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto pt-5">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full rounded-full bg-white px-4 py-2.5 text-center text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            {programa.cta}
          </a>
          <p className="mt-3 text-center text-xs text-zinc-400">
            {programa.precio ? (
              <>
                Desde{" "}
                <span className="font-semibold text-zinc-300">
                  {programa.precio}
                </span>{" "}
                ·{" "}
              </>
            ) : null}
            Primera consulta sin compromiso
          </p>
        </div>
      </div>
    </article>
  );
}
