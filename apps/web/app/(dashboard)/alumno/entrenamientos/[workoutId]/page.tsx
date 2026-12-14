import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { LiveWorkout } from "./live-workout";

export const dynamic = "force-dynamic";

const DRAFT_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

type We = {
  id: string;
  athlete_id: string | null;
  exercise_id: string | null;
  orden: number;
  series: number | null;
  repeticiones: string | null;
  tiempo: string | null;
  rir: number | null;
  descanso_segundos: number | null;
  peso: string | null;
  tempo: string | null;
  asistencia: string | null;
  notas: string | null;
  video_url: string | null;
  sugerencia_progresion: string | null;
};

type Serie = {
  serie: number;
  reps?: string | null;
  peso?: string | null;
  rir?: number | null;
  descanso?: number | null;
};

type WorkoutWeek = {
  program_id: string | null;
  program: { activo: boolean | null } | null;
};

type WorkoutRow = {
  id: string;
  nombre: string;
  dia: number | null;
  week_id: string | null;
  es_combo: boolean | null;
  week: WorkoutWeek | WorkoutWeek[] | null;
};

export default async function EntrenamientoAlumnoPage({
  params,
}: {
  params: Promise<{ workoutId: string }>;
}) {
  const { workoutId } = await params;
  const { supabase, user } = await requireProfile();

  const hoy = new Date().toISOString().slice(0, 10);

  const [workoutRes, initialWeRes, libRes, draftRes] = await Promise.all([
    supabase
      .from("workouts")
      .select("id, nombre, dia, week_id, es_combo, week:weeks(program_id, program:programs(activo))")
      .eq("id", workoutId)
      .single(),
    supabase
      .from("workout_exercises")
      .select("*")
      .eq("workout_id", workoutId)
      .order("orden", { ascending: true }),
    supabase
      .from("exercises")
      .select("id, nombre, categoria, video_url")
      .order("nombre", { ascending: true }),
    // No depende de nada de arriba, por eso viaja en la misma tanda.
    supabase
      .from("workout_drafts")
      .select("data, updated_at")
      .eq("athlete_id", user.id)
      .eq("workout_id", workoutId)
      .maybeSingle(),
  ]);
  let weRes = initialWeRes;

  let workout = workoutRes.data as WorkoutRow | null;
  // Fallback: workouts de programas activos/publicos pueden no estar asignados via athlete_programs.
  if (!workout && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createAdminClient();
    const adminWorkout = await admin
      .from("workouts")
      .select("id, nombre, dia, week_id, es_combo, week:weeks(program_id, program:programs(activo))")
      .eq("id", workoutId)
      .single();
    const w = adminWorkout.data as WorkoutRow | null;
    const programActivo = Array.isArray(w?.week) ? w.week[0]?.program?.activo : w?.week?.program?.activo;
    if (w && programActivo) {
      workout = w;
      const adminWe = await admin
        .from("workout_exercises")
        .select("*")
        .eq("workout_id", workoutId)
        .order("orden", { ascending: true });
      weRes = adminWe as unknown as typeof weRes;
    }
  }

  if (!workout) {
    return <p className="text-zinc-400">Entrenamiento no encontrado.</p>;
  }

  const raw = (weRes.data ?? []) as We[];
  const baseIds = raw.filter((w) => !w.athlete_id).map((w) => w.id);
  const allIds = raw.map((w) => w.id);

  // overrides y logs dependen solo de raw, asi que van juntos. Los logs se piden
  // para todas las filas (no solo las visibles): el filtro de oculto se aplica
  // despues en memoria, asi el resultado no cambia pero se ahorra una tanda.
  const [overridesData, logsRes] = await Promise.all([
    baseIds.length
      ? supabase
          .from("workout_exercise_overrides")
          .select("workout_exercise_id, oculto, orden")
          .eq("athlete_id", user.id)
          .in("workout_exercise_id", baseIds)
          .then((r) => r.data)
      : Promise.resolve([] as {
          workout_exercise_id: string;
          oculto: boolean;
          orden: number | null;
        }[]),
    allIds.length
      ? supabase
          .from("workout_logs")
          .select("id, workout_exercise_id, series_data, comentarios, completado")
          .eq("athlete_id", user.id)
          .eq("fecha", hoy)
          .in("workout_exercise_id", allIds)
          .then((r) => r.data)
      : Promise.resolve([] as {
          id: string;
          workout_exercise_id: string;
          series_data: unknown;
          comentarios: string | null;
          completado: boolean;
        }[]),
  ]);

  const overrideMap = new Map(
    (overridesData ?? []).map((o) => [o.workout_exercise_id, o])
  );

  const items = raw
    .filter((w) => !overrideMap.get(w.id)?.oculto)
    .sort((a, b) => {
      const oa = overrideMap.get(a.id)?.orden ?? a.orden;
      const ob = overrideMap.get(b.id)?.orden ?? b.orden;
      if (oa !== ob) return oa - ob;
      return a.orden - b.orden;
    });

  const lib = new Map(
    (libRes.data ?? []).map(
      (l: { id: string }) => [l.id, l] as const
    )
  );

  const logMap = new Map(
    (logsRes ?? []).map((l) => [l.workout_exercise_id, l])
  );

  const draftRow = draftRes.data;

  let draft: {
    data: Record<
      string,
      {
        rows: {
          done: boolean;
          reps: string;
          peso: string;
          rir: string;
          descanso: string;
        }[];
        comentario: string;
      }
    >;
    updatedAt: string;
  } | null = null;

  if (draftRow) {
    const updatedAt = draftRow.updated_at as string;
    const edad = new Date().getTime() - new Date(updatedAt).getTime();
    if (edad < DRAFT_MAX_AGE_MS) {
      const data = draftRow.data as {
        [k: string]: {
          rows: {
            done: boolean;
            reps: string;
            peso: string;
            rir: string;
            descanso: string;
          }[];
          comentario: string;
        };
      };
      draft = { data, updatedAt };
    }
  }

  const exercises = items.map((w) => {
    const info = w.exercise_id ? lib.get(w.exercise_id) : null;
    const log = logMap.get(w.id);
    return {
      id: w.id,
      exercise_id: w.exercise_id,
      athlete_id: w.athlete_id,
      orden: w.orden,
      name: (info as { nombre?: string } | null)?.nombre ?? "Sin nombre",
      target: {
        series: w.series,
        repeticiones: w.repeticiones,
        tiempo: w.tiempo,
        rir: w.rir,
        descanso_segundos: w.descanso_segundos,
        peso: w.peso,
        tempo: w.tempo,
        asistencia: w.asistencia,
        notas: w.notas,
        video_url: w.video_url ?? (info as { video_url?: string | null } | null)?.video_url ?? null,
        sugerencia_progresion: w.sugerencia_progresion,
      },
      log: log
        ? {
            id: log.id,
            series: (log.series_data ?? []) as Serie[],
            comentarios: log.comentarios,
          }
        : null,
    };
  });

  const ACTIVACION_WORKOUT_ID = "4381de45-d4bb-4932-a457-bdf59948720c";
  const CALISTENIA_DESDE_0_ID = "7ca38595-b9d4-4392-a156-605aedef3ce3";
  const CALISTENIA_DESDE_CASA_ID = "e5a45fb4-c12e-4962-9515-7b28afb34f6d";
  const weekRel = (workout as { week?: { program_id?: string } | { program_id?: string }[] | null }).week;
  const programId = Array.isArray(weekRel) ? weekRel[0]?.program_id : weekRel?.program_id;
  const allowVideoUpload =
    programId === CALISTENIA_DESDE_0_ID || programId === CALISTENIA_DESDE_CASA_ID;
  const activationMode = workoutId === ACTIVACION_WORKOUT_ID;

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section>
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Link
            href="/alumno/programa"
            prefetch={false}
            className="rounded hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
          >
            Programa
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200">{workout.nombre}</span>
        </div>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-balance sm:text-4xl">
          {workout.nombre}
        </h1>
        {workout.dia && !activationMode ? (
          <p className="mt-1 text-sm text-zinc-400">Día {workout.dia}</p>
        ) : null}
      </section>

      {!activationMode ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-800/60 bg-amber-950/20 p-4 sm:p-5">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-amber-300 uppercase">
              Antes de empezar
            </p>
            <p className="text-sm text-amber-100/80">
              Hacé la activación/calentamiento antes de esta sesión.
            </p>
          </div>
          <Link
            href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`}
            prefetch={false}
            className="inline-flex items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            Ir a Activación / Calentamiento
          </Link>
        </div>
      ) : null}

      <LiveWorkout
        workoutId={workoutId}
        workoutName={workout.nombre}
        athleteId={user.id}
        exercises={exercises}
        canEdit={!activationMode}
        esCombo={Boolean((workout as { es_combo?: boolean }).es_combo)}
        draft={draft}
        allowVideoUpload={allowVideoUpload}
        activationMode={activationMode}
      />
    </div>
  );
}