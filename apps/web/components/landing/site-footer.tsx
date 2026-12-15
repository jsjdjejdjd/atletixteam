import Link from "next/link";
import { siteConfig } from "@/config/site";
import { LogoMark } from "./site-header";

const explorar = [
  { href: "/programas", label: "Programas" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/sobre-mi", label: "Sobre mí" },
  { href: "/suplementos", label: "Suplementos" },
];

const cuenta = [
  { href: "/login", label: "Iniciar sesión" },
  { href: "/register", label: "Crear cuenta" },
];

const legales = [
  { href: "/terminos", label: "Términos de uso" },
  { href: "/privacidad", label: "Privacidad" },
  { href: "/aviso-de-salud", label: "Aviso de salud" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-900 py-12 pb-24 sm:pb-12">
      <div className="mx-auto w-full max-w-6xl px-6">
        <div className="flex flex-col gap-10 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <LogoMark />
              <span className="font-extrabold tracking-widest">ATLETIX</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
              >
                Contame tu objetivo →
              </a>
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Seguime en Instagram ${siteConfig.instagramHandle}`}
                className="inline-flex rounded-full border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white"
              >
                Instagram {siteConfig.instagramHandle}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <nav aria-label="Explorar" className="flex flex-col gap-2">
              <p className="text-xs font-bold tracking-[0.2em] text-zinc-400 uppercase">
                Explorar
              </p>
              {explorar.map((l) => (
                <Link key={l.href} href={l.href} className="text-zinc-400 transition hover:text-white">
                  {l.label}
                </Link>
              ))}
            </nav>

            <nav aria-label="Tu cuenta" className="flex flex-col gap-2">
              <p className="text-xs font-bold tracking-[0.2em] text-zinc-400 uppercase">
                Tu cuenta
              </p>
              {cuenta.map((l) => (
                <Link key={l.href} href={l.href} className="text-zinc-400 transition hover:text-white">
                  {l.label}
                </Link>
              ))}
              <a
                href={siteConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-400 transition hover:text-white"
              >
                Contacto
              </a>
            </nav>

            <nav aria-label="Legales" className="col-span-2 flex flex-col gap-2 sm:col-span-1">
              <p className="text-xs font-bold tracking-[0.2em] text-zinc-400 uppercase">
                Legal
              </p>
              {legales.map((l) => (
                <Link key={l.href} href={l.href} className="text-zinc-400 transition hover:text-white">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="mt-10 border-t border-zinc-900 pt-6">
          <p className="text-xs leading-relaxed text-zinc-400">
            ATLETIX ofrece programas e información de entrenamiento con fines
            educativos y de acondicionamiento físico. No reemplaza la consulta,
            el diagnóstico ni el tratamiento de un profesional de la salud.
            Antes de empezar, consultá con tu médico.
          </p>
          <div className="mt-4 flex flex-col gap-1 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} ATLETIX · Todos los derechos reservados.
            </p>
            <p>
              {siteConfig.city}, {siteConfig.region} · Argentina
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
