import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";

export function CtaBand({
  title,
  subtitle,
}: {
  title?: ReactNode;
  subtitle?: string;
} = {}) {
  return (
    <section className="border-t border-zinc-900 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-6">
        <p className="mx-auto mb-8 max-w-2xl text-center text-xs leading-relaxed text-zinc-400">
          Entrenar tiene riesgos. Si tenés alguna condición de salud o hace
          mucho que no entrenás, consultá con tu médico antes de arrancar. Más
          info en el{" "}
          <Link
            href="/aviso-de-salud"
            className="font-semibold text-zinc-300 underline"
          >
            aviso de salud
          </Link>
          .
        </p>

        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 text-center sm:p-16">
          <h2 className="text-[2.1rem] leading-tight font-black tracking-tight text-balance sm:text-5xl">
            {title ?? (
              <>
                Los fuertes no nacen,{" "}
                <span className="text-gradient-brand">se entrenan</span>
              </>
            )}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-zinc-400">
            {subtitle ??
              "Elegí tu programa y entrená con un plan de verdad."}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register"
              prefetch={false}
              className="w-full rounded-full bg-white px-8 py-4 text-base font-bold text-zinc-950 transition hover:bg-zinc-200 sm:w-auto"
            >
              Crear mi cuenta
            </Link>
            <a
              href={siteConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full border border-zinc-700 px-8 py-4 text-base font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white sm:w-auto"
            >
              Hablemos antes de arrancar
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
