import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { EmptyState } from "@/components/ui";

export const dynamic = "force-dynamic";

type ProgramaConDatos = {
  programa: {
    id: string;
    nombre: string;
    objetivo: string | null;
    nivel: string | null;
    duracion_semanas: number | null;
    descripcion: string | null;
    categoria: string | null;
    imagen_url: string | null;
  };
};

export default async function ProgramaAlumnoPage() {
  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!athlete) {
    return (
      <div className="flex flex-col gap-6">
        <EmptyState
          title="No estás anotado en ningún programa todavía"
          description="Entrá al catálogo y elegí los programas que quieras empezar."
        />
        <div>
          <Link
            href="/alumno/programas"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950"
          >
            Ver programas
          </Link>
        </div>
      </div>
    );
  }

  const { data: assignments } = await supabase
    .from("athlete_programs")
    .select("program_id, estado, fecha_inicio")
    .eq("athlete_id", athlete.id)
    .eq("estado", "activo")
    .order("created_at", { ascending: true });

  const asignaciones = (assignments ?? []) as {
    program_id: string;
    estado: string;
    fecha_inicio: string | null;
  }[];

  if (asignaciones.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <EmptyState
          title="Todavía no elegiste ningún programa"
          description="Entrá al catálogo, mirá las opciones y empezá las que más te sirvan."
        />
        <div>
          <Link
            href="/alumno/programas"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950"
          >
            Ver programas
          </Link>
        </div>
      </div>
    );
  }

  const programIds = asignaciones.map((a) => a.program_id);

  const { data: programsRaw } = await supabase
    .from("programs")
    .select("id, nombre, objetivo, nivel, duracion_semanas, descripcion, categoria, imagen_url")
    .in("id", programIds);

  const programs = (programsRaw ?? []) as ProgramaConDatos["programa"][];

  const ACTIVACION_WORKOUT_ID = "4381de45-d4bb-4932-a457-bdf59948720c";

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-2xl border border-amber-800/60 bg-amber-950/20 p-5">
        <p className="text-xs font-bold tracking-[0.2em] text-amber-400 uppercase">Antes de entrenar</p>
        <h2 className="mt-2 text-xl font-extrabold tracking-tight">Activación / Calentamiento</h2>
        <p className="mt-1 text-sm text-amber-100/80">Hacé esta rutina antes de empezar cualquier sesión. 1 serie por ejercicio, con video.</p>
        <a href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`} className="mt-3 inline-flex rounded-lg bg-white px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200">Ver activación →</a>
      </section>

      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-zinc-500">Tus programas</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Mis programas</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Elegí un programa para ver sus semanas y días de entrenamiento.
          </p>
        </div>
        <Link
          href="/alumno/programas"
          className="rounded-lg border border-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:text-white"
        >
          Agregar / cambiar programas
        </Link>
      </section>

      {programs.length === 0 ? (
        <EmptyState
          title="No se encontraron tus programas"
          description="Pedile a tu entrenador o revisá el catálogo."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {programs.map((programa) => (
            <Link
              key={programa.id}
              href={`/alumno/programa/${programa.id}`}
              className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-3 transition hover:border-zinc-600 hover:bg-zinc-900/70"
            >
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                {programa.imagen_url ? (
                  <img
                    src={programa.imagen_url}
                    alt={programa.nombre}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xl font-black text-zinc-700">
                    ATX
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-extrabold tracking-tight text-white">
                  {programa.nombre}
                </h2>
                <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
                  {programa.descripcion ?? programa.objetivo ?? "Objetivo por definir"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                  {programa.nivel ? (
                    <span className="rounded-full border border-zinc-700 px-2 py-0.5">{programa.nivel}</span>
                  ) : null}
                  <span className="rounded-full border border-zinc-700 px-2 py-0.5">
                    {programa.duracion_semanas ?? "?"} sem
                  </span>
                </div>
              </div>
              <span className="shrink-0 text-zinc-600 transition group-hover:text-white">→</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}