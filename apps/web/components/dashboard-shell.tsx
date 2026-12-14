"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type NavLink = {
  href: string;
  label: string;
  badge?: string;
};

const ADMIN_LINKS: NavLink[] = [
  { href: "/entrenador", label: "Dashboard" },
  { href: "/entrenador/programas", label: "Programas" },
  { href: "/entrenador/ejercicios", label: "Ejercicios" },
  { href: "/entrenador/alumnos", label: "Alumnos" },
  { href: "/entrenador/registros", label: "Registros" },
  { href: "/entrenador/pedidos", label: "Pedidos", badge: "TIENDA" },
  { href: "/entrenador/cupones", label: "Cupones" },
  { href: "/entrenador/chat", label: "Chat" },
];

const ATHLETE_LINKS: NavLink[] = [
  { href: "/alumno", label: "Entrenar" },
  { href: "/alumno/programa", label: "Mi Programa" },
  { href: "/alumno/programas", label: "Programas", badge: "NUEVO" },
  { href: "/alumno/anatomia", label: "Anatomía", badge: "NUEVO" },
  { href: "/alumno/progreso", label: "Progreso" },
  { href: "/alumno/carga", label: "Análisis de carga" },
  { href: "/alumno/compras", label: "Mis compras" },
  { href: "/alumno/chat", label: "Chat" },
];

/** El índice solo queda activo en su ruta exacta; el resto, también en subrutas. */
function esActivo(pathname: string, href: string, esIndice: boolean) {
  if (esIndice) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function DashboardShell({
  rol,
  nombre,
  children,
}: {
  rol: string;
  nombre: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const links = rol === "admin" ? ADMIN_LINKS : ATHLETE_LINKS;
  const indices = rol === "admin" ? ["/entrenador"] : ["/alumno"];
  const inicial = nombre.trim().charAt(0).toUpperCase() || "A";

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
          <Link
            href="/"
            aria-label="ATLETIX, ir al inicio"
            className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 items-center justify-center rounded-md bg-white font-black text-zinc-950"
            >
              A
            </span>
            <span className="hidden text-base font-extrabold tracking-widest sm:block">
              ATLETIX
            </span>
          </Link>

          <nav
            aria-label="Navegación del panel"
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {links.map((link) => {
              const active = esActivo(pathname, link.href, indices.includes(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] sm:px-4 ${
                    active
                      ? "bg-white text-zinc-950"
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  {link.label}
                  {link.badge ? (
                    <span className="rounded-full bg-lime-400 px-1.5 py-0.5 text-[10px] leading-none font-bold text-zinc-950">
                      {link.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 lg:flex">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-xs font-bold text-zinc-200"
              >
                {inicial}
              </span>
              <span className="max-w-36 truncate text-sm text-zinc-400">
                {nombre}
              </span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="shrink-0 rounded-full border border-zinc-800 px-3 py-2 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] sm:px-4"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:gap-8 sm:px-6 sm:py-10">
        {children}
      </main>
    </div>
  );
}
