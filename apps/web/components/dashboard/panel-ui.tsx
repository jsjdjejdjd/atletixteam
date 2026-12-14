import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Piezas visuales compartidas por las pantallas del panel del alumno. */

export const panelPrimaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

export const panelSecondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

export const panelLinkClass =
  "rounded text-sm font-semibold text-zinc-300 underline-offset-2 transition hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]";

export function PanelPageHeader({
  kicker,
  title,
  description,
  children,
}: {
  kicker?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {kicker ? (
          <p className="text-xs font-bold tracking-[0.25em] text-zinc-400 uppercase">
            {kicker}
          </p>
        ) : null}
        <h1 className="mt-2 text-3xl font-black tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            {description}
          </p>
        ) : null}
      </div>
      {children ? (
        <div className="flex shrink-0 flex-wrap gap-2">{children}</div>
      ) : null}
    </section>
  );
}

export function PanelEmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: {
  title: string;
  description?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-10 text-center">
      <p className="text-base font-bold text-white">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
      ) : null}
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          prefetch={false}
          className={cn(panelPrimaryButtonClass, "mt-5")}
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function ActivationCard({ href }: { href: string }) {
  return (
    <section className="rounded-2xl border border-amber-800/60 bg-amber-950/20 p-5 sm:p-6">
      <p className="text-xs font-bold tracking-[0.25em] text-amber-300 uppercase">
        Antes de entrenar
      </p>
      <h2 className="mt-2 text-xl font-extrabold tracking-tight text-amber-50 sm:text-2xl">
        Activación / Calentamiento
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-amber-100/80">
        Hacé esta rutina antes de empezar cualquier sesión. 1 serie por
        ejercicio, con video.
      </p>
      <Link
        href={href}
        prefetch={false}
        className={cn(panelPrimaryButtonClass, "mt-4")}
      >
        Ver activación →
      </Link>
    </section>
  );
}

export function ProgramCardMini({
  href,
  nombre,
  imagenUrl,
  nivel,
  duracionSemanas,
  objetivo,
  headingAs: Heading = "h3",
}: {
  href: string;
  nombre: string;
  imagenUrl: string | null;
  nivel: string | null;
  duracionSemanas: number | null;
  objetivo?: string | null;
  headingAs?: "h2" | "h3";
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-3 transition hover:border-zinc-700 hover:bg-zinc-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
    >
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
        {imagenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- la URL viene de la base y puede ser externa
          <img
            src={imagenUrl}
            alt={nombre}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center text-lg font-black text-zinc-600"
          >
            ATX
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <Heading className="truncate text-base font-extrabold tracking-tight text-white">
          {nombre}
        </Heading>
        {objetivo ? (
          <p className="mt-0.5 truncate text-xs text-zinc-400">{objetivo}</p>
        ) : null}
        <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold text-zinc-300">
          {nivel ? (
            <span className="rounded-full border border-zinc-700 bg-zinc-950/60 px-2.5 py-0.5">
              {nivel}
            </span>
          ) : null}
          <span className="rounded-full border border-zinc-700 bg-zinc-950/60 px-2.5 py-0.5">
            {duracionSemanas ?? "?"} sem
          </span>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="shrink-0 pr-1 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-white"
      >
        →
      </span>
    </Link>
  );
}
