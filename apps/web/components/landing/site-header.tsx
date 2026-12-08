import Link from "next/link";

function Logo() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-md bg-white font-black tracking-tight text-zinc-950">
      A
    </span>
  );
}

const links = [
  { href: "/sobre-mi", label: "Sobre mí" },
  { href: "/programas", label: "Programas" },
  { href: "/suplementos", label: "Suplementos" },
  { href: "/como-funciona", label: "Cómo funciona" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090b]/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo />
          <span className="text-lg font-extrabold tracking-widest">ATLETIX</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-zinc-400 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="transition hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-[#ff5a1f]/60 hover:text-white sm:block"
          >
            Ingresar
          </Link>
          <Link
            href="/register"
            className="rounded-full bg-gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,90,31,0.28)] transition hover:brightness-110 hover:-translate-y-0.5"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
      <nav className="flex items-center gap-4 overflow-x-auto border-t border-white/5 px-6 py-2 text-xs font-medium text-zinc-400 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="whitespace-nowrap transition hover:text-white">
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
