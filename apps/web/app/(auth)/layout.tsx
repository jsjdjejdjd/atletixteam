import type { Metadata } from "next";
import Link from "next/link";
import { privateMetadata } from "@/lib/metadata";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = privateMetadata(
  "Acceso | ATLETIX",
  "Ingresá o creá tu cuenta de ATLETIX.",
);

const BENEFICIOS = [
  "Planificación a tu medida",
  "Seguimiento real",
  "Progreso que se mide",
];

const linkFoco =
  "rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

const whatsappAyuda = `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
  "Hola! Tengo una duda para crear mi cuenta en ATLETIX.",
)}`;

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-10 sm:px-6 sm:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(255,90,31,0.14),transparent_55%)]"
      />

      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-stretch lg:gap-10">
        {/* Panel de marca: solo escritorio */}
        <aside className="relative hidden overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50 p-10 lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,58,237,0.22),transparent_60%)]"
          />
          <div className="relative">
            <Link href="/" className={`inline-flex items-center gap-2.5 ${linkFoco}`}>
              <span
                aria-hidden="true"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-xl font-black text-zinc-950"
              >
                A
              </span>
              <span className="text-xl font-extrabold tracking-widest text-white">
                ATLETIX
              </span>
            </Link>

            <p className="mt-10 text-4xl leading-[1.05] font-black tracking-tight text-balance">
              Entrená con{" "}
              <span className="text-gradient-brand">propósito</span>.
            </p>
            <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-zinc-300">
              Creá tu cuenta, elegí tu programa y seguí tu progreso desde
              cualquier lugar.
            </p>
          </div>

          <ul className="relative mt-10 flex flex-col gap-3 text-sm font-semibold text-zinc-200">
            {BENEFICIOS.map((beneficio) => (
              <li key={beneficio} className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-zinc-950/60 text-emerald-400"
                >
                  ✓
                </span>
                {beneficio}
              </li>
            ))}
          </ul>

          <p className="relative mt-10 text-xs text-zinc-400">
            Reconquista, Santa Fe · Coaching online
          </p>
        </aside>

        {/* Columna del formulario */}
        <main className="mx-auto flex w-full max-w-md flex-col justify-center lg:mx-0">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Link href="/" className={`inline-flex items-center gap-2.5 ${linkFoco}`}>
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-lg font-black text-zinc-950"
              >
                A
              </span>
              <span className="text-lg font-extrabold tracking-widest text-white">
                ATLETIX
              </span>
            </Link>
            <Link
              href="/"
              className={`text-xs font-semibold text-zinc-300 hover:text-white ${linkFoco}`}
            >
              ← Volver al inicio
            </Link>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
            {children}
          </div>

          <p className="mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs text-zinc-400">
            <Link
              href="/"
              className={`hidden font-semibold text-zinc-300 hover:text-white lg:inline ${linkFoco}`}
            >
              ← Volver al inicio
            </Link>
            <span aria-hidden="true" className="hidden text-zinc-600 lg:inline">
              ·
            </span>
            <a
              href={whatsappAyuda}
              target="_blank"
              rel="noopener noreferrer"
              className={`font-semibold text-zinc-300 hover:text-white ${linkFoco}`}
            >
              ¿Dudas? Escribime por WhatsApp
            </a>
          </p>
        </main>
      </div>
    </div>
  );
}
