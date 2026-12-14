import Link from "next/link";

function Logo() {
  return (
    <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-md bg-white font-black tracking-tight text-zinc-950">
      A
    </span>
  );
}

const links = [
  { href: "/programas", label: "Programas" },
  { href: "/como-funciona", label: "Cómo funciona" },
  { href: "/sobre-mi", label: "Sobre mí" },
  { href: "/suplementos", label: "Suplementos" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/85 backdrop-blur-md">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-zinc-950"
      >
        Saltar al contenido
      </a>
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="text-lg font-extrabold tracking-widest">
            ATLETIX<span className="sr-only">, ir al inicio</span>
          </span>
        </Link>
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 text-sm font-medium text-zinc-400 md:flex"
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              prefetch={false}
              className="transition hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            prefetch={false}
            className="rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#ff5a1f]/60 hover:text-white sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            prefetch={false}
            className="rounded-full bg-gradient-brand px-3 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(255,90,31,0.28)] transition hover:brightness-110 hover:-translate-y-0.5 sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
      <nav
        aria-label="Navegación principal móvil"
        className="flex items-center gap-4 overflow-x-auto border-t border-white/5 px-6 py-2 text-xs font-medium text-zinc-400 md:hidden"
      >
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            prefetch={false}
            className="whitespace-nowrap transition hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function LogoMark() {
  return <Logo />;
}
