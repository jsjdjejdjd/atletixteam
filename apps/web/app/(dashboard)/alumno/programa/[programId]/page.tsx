import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { EmptyState } from "@/components/ui";
import { esProgramaPlanificable, labelSesion } from "@/lib/levels";
import { UnenrollButton } from "../../programas/unenroll-button";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ programId: string }> };

export default async function ProgramaDetalleAlumnoPage({ params }: PageProps) {
  const { programId } = await params;
  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!athlete) notFound();

  const { data: assignment } = await supabase
    .from("athlete_programs")
    .select("id")
    .eq("athlete_id", athlete.id)
    .eq("program_id", programId)
    .eq("estado", "activo")
    .maybeSingle();

  if (!assignment) notFound();

  const { data: program } = await supabase
    .from("programs")
    .select("id, nombre, objetivo, nivel, duracion_semanas, descripcion, categoria, imagen_url")
    .eq("id", programId)
    .maybeSingle();

  if (!program) notFound();

  const { data: weeksRaw } = await supabase
    .from("weeks")
    .select("id, numero, objetivo, es_descarga")
    .eq("program_id", programId)
    .order("numero", { ascending: true });

  const weeks = (weeksRaw ?? []) as {
    id: string;
    numero: number;
    objetivo: string | null;
    es_descarga: boolean;
  }[];

  const weekIds = weeks.map((w) => w.id);
  const { data: workoutsRaw } = weekIds.length
    ? await supabase
        .from("workouts")
        .select("id, week_id, nombre, dia, descripcion, es_combo")
        .in("week_id", weekIds)
        .order("orden", { ascending: true })
    : { data: null };

  const workouts = (workoutsRaw ?? []) as {
    id: string;
    week_id: string;
    nombre: string;
    dia: number | null;
    descripcion: string | null;
    es_combo: boolean;
  }[];

  const workoutsByWeek = new Map<string, typeof workouts>();
  for (const wo of workouts) {
    if (!workoutsByWeek.has(wo.week_id)) workoutsByWeek.set(wo.week_id, []);
    workoutsByWeek.get(wo.week_id)!.push(wo);
  }

  const editable = esProgramaPlanificable(program.nombre, program.categoria);
  const imagenUrl = (program as { imagen_url?: string | null }).imagen_url;

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/alumno/programa"
        className="text-sm font-medium text-zinc-400 transition hover:text-white"
      >
        ← Mis programas
      </Link>

      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 sm:flex-row sm:items-start sm:p-5">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 sm:h-28 sm:w-28">
          {imagenUrl ? (
            <img src={imagenUrl} alt={program.nombre} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-black text-zinc-700">ATX</div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{program.nombre}</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {program.objetivo ?? "Objetivo por definir"} · {program.duracion_semanas ?? "?"} semanas
          </p>
          {program.descripcion ? (
            <p className="mt-1 text-sm text-zinc-500">{program.descripcion}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {program.nivel ? (
              <span className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300">{program.nivel}</span>
            ) : null}
          </div>
        </div>
        <div className="shrink-0">
          <UnenrollButton programId={program.id} />
        </div>
      </section>

      {editable ? (
        <p className="rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-200">
          Este programa es de planificación compartida: los anotados pueden abrir cada día y armar su rutina con los ejercicios de la biblioteca (o crear uno nuevo si falta).
        </p>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase">Semanas</h2>
          <span className="text-xs text-zinc-500">{weeks.length} semanas</span>
        </div>

        {weeks.length === 0 ? (
          <EmptyState
            title="Este programa todavía no tiene semanas"
            description="Tu entrenador está armando la planificación."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {weeks.map((week) => {
              const sesiones = workoutsByWeek.get(week.id) ?? [];
              return (
                <details
                  key={week.id}
                  className={`group rounded-2xl border ${
                    week.es_descarga
                      ? "border-amber-900/70 bg-amber-950/20"
                      : "border-zinc-800 bg-zinc-900/40"
                  }`}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">Semana {week.numero}</span>
                        {week.es_descarga ? (
                          <span className="rounded-full bg-amber-950 px-2 py-0.5 text-[11px] font-semibold text-amber-300">Descarga</span>
                        ) : null}
                        <span className="text-xs text-zinc-500">{sesiones.length} día{sesiones.length === 1 ? "" : "s"}</span>
                      </div>
                      {week.objetivo ? (
                        <p className="mt-0.5 truncate text-xs text-zinc-400">{week.objetivo}</p>
                      ) : null}
                    </div>
                    <span className="shrink-0 text-zinc-500 transition group-open:rotate-90">›</span>
                  </summary>

                  <div className="border-t border-zinc-800/80 px-4 py-3">
                    {sesiones.length === 0 ? (
                      <p className="text-sm text-zinc-600">Sin sesiones cargadas todavía.</p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {sesiones.map((s) => (
                          <li key={s.id}>
                            <Link
                              href={`/alumno/entrenamientos/${s.id}`}
                              className="group/day flex items-center justify-between gap-3 rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-4 py-3 transition hover:border-emerald-600"
                            >
                              <div className="min-w-0">
                                <span className="font-semibold text-emerald-200">
                                  {labelSesion(s.dia, s.nombre)}
                                </span>
                                {s.es_combo ? (
                                  <span className="ml-2 rounded-full bg-amber-950 px-2 py-0.5 text-[11px] font-bold text-amber-300">Combo</span>
                                ) : null}
                                {s.descripcion ? (
                                  <p className="mt-0.5 truncate text-xs text-zinc-500">{s.descripcion}</p>
                                ) : null}
                              </div>
                              <span className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-zinc-950 transition group-hover/day:bg-zinc-200">
                                Empezar
                              </span>
                            </Link>
                            {editable ? (
                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/alumno/entrenamientos/${s.id}?agregar=1`}
                                  className="inline-flex w-fit rounded-lg border border-emerald-800/70 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:border-emerald-500 hover:text-emerald-100"
                                >
                                  + Agregar ejercicio
                                </Link>
                                <Link
                                  href={`/alumno/programa/sesiones/${s.id}`}
                                  className="inline-flex w-fit rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white"
                                >
                                  Editar sesión · armar rutina
                                </Link>
                              </div>
                            ) : (
                              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/alumno/entrenamientos/${s.id}?agregar=1`}
                                  className="inline-flex w-fit rounded-lg border border-emerald-800/70 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:border-emerald-500 hover:text-emerald-100"
                                >
                                  + Agregar ejercicio
                                </Link>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </details>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
