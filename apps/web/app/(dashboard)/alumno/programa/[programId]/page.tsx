import Link from "next/link";
import { notFound } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { EmptyState } from "@/components/ui";
import { esProgramaPlanificable, labelSesion } from "@/lib/levels";
import { UnenrollButton } from "../../programas/unenroll-button";
import { OptimizedImage } from "@/components/optimized-image";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ programId: string }> };

type WorkoutSemana = {
  id: string;
  week_id: string;
  nombre: string;
  dia: number | null;
  descripcion: string | null;
  es_combo: boolean;
  orden: number | null;
};

type SemanaConDias = {
  id: string;
  numero: number;
  es_descarga: boolean;
  workouts: WorkoutSemana[] | null;
};

export default async function ProgramaDetalleAlumnoPage({ params }: PageProps) {
  const { programId } = await params;
  const { supabase, user } = await requireProfile();

  // Todo lo que depende solo de los ids viaja junto: antes eran 5 consultas
  // encadenadas (atleta -> inscripción -> programa -> semanas -> días) y en
  // celular se sentía como que la pantalla no cargaba.
  const [athleteRes, programRes, weeksRes] = await Promise.all([
    supabase
      .from("athletes")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("programs")
      .select("id, nombre, objetivo, nivel, duracion_semanas, descripcion, categoria, imagen_url")
      .eq("id", programId)
      .maybeSingle(),
    supabase
      .from("weeks")
      .select(
        "id, numero, es_descarga, workouts(id, week_id, nombre, dia, descripcion, es_combo, orden)",
      )
      .eq("program_id", programId)
      .order("numero", { ascending: true }),
  ]);

  const athlete = athleteRes.data;
  if (!athlete) notFound();

  const { data: assignment } = await supabase
    .from("athlete_programs")
    .select("id")
    .eq("athlete_id", athlete.id)
    .eq("program_id", programId)
    .eq("estado", "activo")
    .maybeSingle();

  if (!assignment) notFound();

  const program = programRes.data;
  if (!program) notFound();

  const weeks = ((weeksRes.data ?? []) as SemanaConDias[]).map((w) => ({
    ...w,
    workouts: [...(w.workouts ?? [])].sort(
      (a, b) => (a.orden ?? 0) - (b.orden ?? 0),
    ),
  }));

  // Agrupar por mes (4 semanas por mes): Mes 1 = semanas 1–4, Mes 2 = 5–8, etc.
  const meses = new Map<number, typeof weeks>();
  for (const w of weeks) {
    const mes = Math.max(1, Math.ceil(w.numero / 4));
    if (!meses.has(mes)) meses.set(mes, []);
    meses.get(mes)!.push(w);
  }

  const editable = esProgramaPlanificable(program.nombre, program.categoria);
  const imagenUrl = (program as { imagen_url?: string | null }).imagen_url;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <Link
        href="/alumno/programa"
        className="w-fit rounded text-sm font-medium text-zinc-400 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
      >
        ← Mis programas
      </Link>

      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4 sm:flex-row sm:items-start sm:p-5">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 sm:h-28 sm:w-28">
          {imagenUrl ? (
            <OptimizedImage
              src={imagenUrl}
              alt={program.nombre}
              sizes="112px"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-black text-zinc-600">
              ATX
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-black tracking-tight text-balance sm:text-3xl">
            {program.nombre}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {program.duracion_semanas ?? "?"} semanas
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {program.nivel ? (
              <span className="rounded-full border border-zinc-700 px-2.5 py-1 text-xs text-zinc-300">
                {program.nivel}
              </span>
            ) : null}
          </div>
        </div>
        <div className="shrink-0">
          <UnenrollButton programId={program.id} />
        </div>
      </section>

      {editable ? (
        <p className="rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-4 py-3 text-sm text-emerald-200">
          Este programa es de planificación compartida: los anotados pueden abrir
          cada día, ordenar su rutina y crear ejercicios nuevos si falta.
        </p>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">
            Semanas
          </h2>
          <span className="text-xs text-zinc-400">{weeks.length} semanas</span>
        </div>

        {weeks.length === 0 ? (
          <EmptyState
            title="Este programa todavía no tiene semanas"
            description="Tu entrenador está armando la planificación."
          />
        ) : (
          <div className="flex flex-col gap-5">
            {[...meses.entries()].map(([mes, semanas]) => (
              <section key={mes} className="flex flex-col gap-2">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-xs font-bold tracking-[0.2em] text-zinc-300 uppercase">
                    Mes {mes}
                  </h3>
                  <span className="text-xs text-zinc-400">
                    Semanas {semanas[0].numero}–{semanas[semanas.length - 1].numero}
                  </span>
                </div>
                {semanas.map((week) => {
                  const sesiones = week.workouts ?? [];
                  return (
                    <details
                      key={week.id}
                      className={`group rounded-2xl border ${
                        week.es_descarga
                          ? "border-amber-900/70 bg-amber-950/20"
                          : "border-zinc-800 bg-zinc-900/40"
                      }`}
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] [&::-webkit-details-marker]:hidden">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-bold text-white">
                            Semana {week.numero}
                          </span>
                          {week.es_descarga ? (
                            <span className="rounded-full bg-amber-950 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                              Descarga
                            </span>
                          ) : null}
                        </div>
                        <div className="flex shrink-0 items-center gap-3">
                          <span className="text-xs text-zinc-400">
                            {sesiones.length} día
                            {sesiones.length === 1 ? "" : "s"}
                          </span>
                          <span
                            aria-hidden="true"
                            className="text-zinc-400 transition group-open:rotate-90"
                          >
                            ›
                          </span>
                        </div>
                      </summary>

                  <div className="border-t border-zinc-800/80 px-4 py-3">
                    {sesiones.length === 0 ? (
                      <p className="text-sm text-zinc-400">
                        Sin sesiones cargadas todavía.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {sesiones.map((s) => (
                          <li key={s.id}>
                            <Link
                              href={`/alumno/entrenamientos/${s.id}`}
                              className="group/day flex items-center justify-between gap-3 rounded-xl border border-emerald-900/60 bg-emerald-950/20 px-4 py-3 transition hover:border-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                            >
                              <div className="min-w-0">
                                <span className="font-semibold text-emerald-200">
                                  {labelSesion(s.dia, s.nombre)}
                                </span>
                                {s.es_combo ? (
                                  <span className="ml-2 rounded-full bg-amber-950 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                                    Combo
                                  </span>
                                ) : null}
                                {s.descripcion ? (
                                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                                    {s.descripcion}
                                  </p>
                                ) : null}
                              </div>
                              <span className="shrink-0 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-zinc-950 transition group-hover/day:bg-zinc-200">
                                Empezar
                              </span>
                            </Link>
                            {editable ? (
                              <Link
                                href={`/alumno/programa/sesiones/${s.id}`}
                                className="mt-1.5 inline-flex w-fit rounded-full border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                              >
                                Editar sesión · armar rutina
                              </Link>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                    </details>
                  );
                })}
              </section>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
