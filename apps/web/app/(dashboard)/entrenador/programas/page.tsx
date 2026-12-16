import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  PanelEmptyState,
  PanelPageHeader,
  panelPrimaryButtonClass,
} from "@/components/dashboard/panel-ui";
import { categoriaLabel } from "@/lib/levels";
import { OptimizedImage } from "@/components/optimized-image";

export const dynamic = "force-dynamic";

type Program = {
  id: string;
  nombre: string;
  objetivo: string | null;
  descripcion: string | null;
  nivel: string | null;
  categoria: string | null;
  duracion_semanas: number | null;
  activo: boolean;
  imagen_url?: string | null;
};

const ORDER = ["general", "musculacion", "power_free", "planche", "front_lever"];

const ACTIVACION_CALENTAMIENTO_ID = "22218928-ee7a-4666-9d5e-55f0d82240c5";

export default async function ProgramasPage() {
  const { supabase, user, profile } = await requireProfile();
  // Los admin (Gonzalo y Bruno) ven todo el catálogo oficial de Atletix, aunque
  // el programa tenga otro entrenador o entrenador_id null (cargados por catálogo).
  const esAdmin = profile.rol === "admin";
  const propiasFilter = `entrenador_id.eq.${user.id},id.eq.${ACTIVACION_CALENTAMIENTO_ID}`;

  const query = supabase
    .from("programs")
    .select("id, nombre, objetivo, descripcion, nivel, categoria, duracion_semanas, activo, imagen_url")
    .order("created_at", { ascending: false });
  const res = await (esAdmin ? query : query.or(propiasFilter));
  let programs = res.data;
  if (res.error) {
    const fbQuery = supabase
      .from("programs")
      .select("id, nombre, objetivo, descripcion, nivel, categoria, duracion_semanas, activo")
      .order("created_at", { ascending: false });
    const fb = await (esAdmin ? fbQuery : fbQuery.or(propiasFilter));
    programs = fb.data as typeof programs;
  }

  // Los programas ARCHIVO son respaldos internos de semanas reemplazadas: no se
  // listan en el panel, pero siguen existiendo en Supabase para conservar historiales.
  const list = ((programs ?? []) as Program[]).filter((p) => !p.nombre.startsWith("ARCHIVO"));
  const listAsesorias = list.filter((p) => (p.categoria ?? "general") === "asesoria_online");
  const visibles = list
    .filter((p) => (p.categoria ?? "general") !== "asesoria_online")
    .sort((a, b) => {
      if (a.id === ACTIVACION_CALENTAMIENTO_ID) return -1;
      if (b.id === ACTIVACION_CALENTAMIENTO_ID) return 1;
      return 0;
    });

  const grupos = ORDER.map((cat) => ({
    cat,
    label: categoriaLabel(cat),
    items: visibles.filter((p) => (p.categoria ?? "general") === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Panel del entrenador"
        title="Programas"
        description="Calistenia General · Planche · Front Lever — cada uno con niveles (Principiante, Intermedio, Avanzado, Elite)."
      >
        <Link
          href="/entrenador/programas/nuevo"
          className={panelPrimaryButtonClass}
        >
          + Nuevo programa
        </Link>
      </PanelPageHeader>

      {visibles.length === 0 ? (
        <PanelEmptyState
          title="Todavía no creaste programas"
          description="Creá tu primer programa eligiendo categoría (General, Planche o Front Lever) y su nivel."
          actionHref="/entrenador/programas/nuevo"
          actionLabel="+ Nuevo programa"
        />
      ) : (
        <div className="flex flex-col gap-8">
          {grupos.map((grupo) => (
            <section key={grupo.cat}>
              <h2 className="mb-3 text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">
                {grupo.label}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {grupo.items.map((p) => (
                  <Link
                    key={p.id}
                    href={`/entrenador/programas/${p.id}`}
                    className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
                      {p.imagen_url ? (
                        <OptimizedImage
                          src={p.imagen_url}
                          alt={p.nombre}
                          sizes="(min-width: 640px) 500px, 92vw"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                          <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">ATLETIX</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="text-lg font-bold leading-tight text-white">{p.nombre}</h2>
                          <span
                            className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                              p.activo ? "bg-emerald-950/90 text-emerald-300" : "bg-zinc-800/90 text-zinc-300"
                            }`}
                          >
                            {p.activo ? "Activo" : "Inactivo"}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="p-5">
                      <p className="line-clamp-2 text-sm text-zinc-400">
                        {p.objetivo ?? "Objetivo por definir"}
                      </p>
                      <div className="mt-3 flex gap-2 text-xs">
                        <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">
                          {p.nivel ?? "—"}
                        </span>
                        <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">
                          {p.duracion_semanas ?? "?"} semanas
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      {listAsesorias.length > 0 ? (
          <section>
            <h2 className="mb-3 text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">
              Asesorías online
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {listAsesorias.map((p) => (
                <Link
                  key={p.id}
                  href={`/entrenador/programas/${p.id}`}
                  className="group overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40 transition hover:border-zinc-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
                    {p.imagen_url ? (
                      <img src={p.imagen_url} alt={p.nombre} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                        <span className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">ATLETIX</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-lg font-bold leading-tight text-white">{p.nombre}</h2>
                        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${p.activo ? "bg-emerald-950/90 text-emerald-300" : "bg-zinc-800/90 text-zinc-300"}`}>
                          {p.activo ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-5">
                    <p className="line-clamp-2 text-sm text-zinc-400">{p.objetivo ?? "Objetivo por definir"}</p>
                    <div className="mt-3 flex gap-2 text-xs">
                      <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">{p.descripcion ?? p.nivel ?? "—"}</span>
                      <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">{p.duracion_semanas ?? "?"} semanas</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
    </div>
  );
}