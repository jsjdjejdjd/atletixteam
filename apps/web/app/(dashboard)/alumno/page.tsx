import { requireProfile } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Igual que en la pantalla de entrenamiento: un borrador más viejo que esto ya
// no se restaura, así que tampoco tiene sentido ofrecer "continuar".
const DRAFT_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

export default async function AlumnoPage() {
  const { supabase, user, profile } = await requireProfile();

  const athleteRes = await supabase
    .from("athletes")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  let athlete = athleteRes.data;
  const CALISTENIA_DESDE_CASA_ID = "e5a45fb4-c12e-4962-9515-7b28afb34f6d";
  const ACTIVACION_WORKOUT_ID = "4381de45-d4bb-4932-a457-bdf59948720c";

  // Auto-asignar "Calistenia desde casa" a usuarios sin entrenador (no son alumnos de un coach)
  if (athlete && !athlete.entrenador_id) {
    const { data: existing } = await supabase
      .from("athlete_programs")
      .select("id")
      .eq("athlete_id", athlete.id)
      .eq("program_id", CALISTENIA_DESDE_CASA_ID)
      .eq("estado", "activo")
      .maybeSingle();
    if (!existing) {
      await supabase.from("athlete_programs").insert({
        athlete_id: athlete.id,
        program_id: CALISTENIA_DESDE_CASA_ID,
        estado: "activo",
      });
    }
  } else if (!athlete) {
    // Crear athlete y asignar programa inicial para usuarios nuevos sin coach
    const { data: created } = await supabase
      .from("athletes")
      .insert({ user_id: user.id, entrenador_id: null, estado: "activo" })
      .select("*")
      .maybeSingle();
    if (created) {
      athlete = created;
      await supabase.from("athlete_programs").insert({
        athlete_id: created.id,
        program_id: CALISTENIA_DESDE_CASA_ID,
        estado: "activo",
      });
    }
  }

  const [programRes, weekRes, draftRes] = await Promise.all([
    supabase
      .from("athlete_programs")
      .select("id, program_id, estado")
      .eq("athlete_id", athlete?.id ?? "")
      .eq("estado", "activo"),
    supabase
      .from("workout_logs")
      .select("id, fecha, completado", { count: "exact" })
      .eq("athlete_id", user.id)
      .order("fecha", { ascending: false })
      .limit(10),
    // Borrador más reciente = sesión que quedó a medias (app cerrada, batería,
    // cambio de app). Sirve para ofrecer "continuar entrenamiento" al volver.
    supabase
      .from("workout_drafts")
      .select("workout_id, updated_at")
      .eq("athlete_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const draftRow = draftRes.data as
    | { workout_id: string; updated_at: string }
    | null;

  let draftActual: {
    workoutId: string;
    nombre: string;
    dia: number | null;
    actualizado: string;
  } | null = null;

  if (draftRow) {
    const edad = new Date().getTime() - new Date(draftRow.updated_at).getTime();
    if (edad < DRAFT_MAX_AGE_MS) {
      const { data: workout } = await supabase
        .from("workouts")
        .select("id, nombre, dia")
        .eq("id", draftRow.workout_id)
        .maybeSingle();
      if (workout) {
        draftActual = {
          workoutId: workout.id,
          nombre: workout.nombre,
          dia: workout.dia,
          actualizado: draftRow.updated_at,
        };
      }
    }
  }


  const programIds = (programRes.data ?? [])
    .map((a) => a.program_id)
    .filter((x): x is string => !!x);

  let programs: {
    id: string;
    nombre: string;
    objetivo: string | null;
    nivel: string | null;
    duracion_semanas: number | null;
    imagen_url: string | null;
  }[] = [];
  if (programIds.length > 0) {
    const { data } = await supabase
      .from("programs")
      .select("id, nombre, objetivo, nivel, duracion_semanas, imagen_url")
      .in("id", programIds);
    programs = (data ?? []) as typeof programs;
  }

  const ultimosLogs = weekRes.data ?? [];
  const totalEntrenamientos = weekRes.count ?? ultimosLogs.length;

  const nombre = [profile.nombre, profile.apellido].filter(Boolean).join(" ");

  return (
    <div className="flex flex-col gap-8">
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-8">
        <p className="text-sm font-medium text-zinc-500">
          ATLETIX · Tu espacio
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight">
          Hola, {nombre || "atleta"} 👋
        </h1>
        <p className="mt-3 max-w-lg text-zinc-400">
          Acá vas a encontrar tu programa, tus entrenamientos y tu evolución.
        </p>
      </section>

      <section className="rounded-2xl border border-amber-800/60 bg-amber-950/20 p-6">
        <p className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">
          Antes de entrenar
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
          Activación / Calentamiento
        </h2>
        <p className="mt-2 max-w-xl text-sm text-amber-100/80">
          Hacé esta rutina antes de empezar cualquier sesión. 1 serie por ejercicio, con video.
        </p>
        <a
          href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`}
          className="mt-4 inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          Ver activación →
        </a>
      </section>

      {draftActual ? (
        <section className="rounded-2xl border border-emerald-800/70 bg-emerald-950/30 p-6">
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-400 uppercase">
            Entrenamiento en curso
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
            {draftActual.nombre}
            {draftActual.dia ? (
              <span className="ml-2 text-base font-semibold text-emerald-300/80">
                · Día {draftActual.dia}
              </span>
            ) : null}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-emerald-100/70">
            Lo que cargaste quedó guardado automáticamente. Retomá la sesión
            donde la dejaste, aunque la app se haya cerrado.
          </p>
          <a
            href={`/alumno/entrenamientos/${draftActual.workoutId}`}
            className="mt-4 inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
          >
            Continuar entrenamiento →
          </a>
        </section>
      ) : null}

      {programs.length > 0 ? (
        <section className="flex flex-col gap-3">
          <p className="text-xs font-bold tracking-[0.25em] text-zinc-500 uppercase">
            Tus programas
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {programs.map((program) => (
              <a
                key={program.id}
                href={`/alumno/programa/${program.id}`}
                className="group flex items-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-3 transition hover:border-zinc-600 hover:bg-zinc-900/70"
              >
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                  {program.imagen_url ? (
                    <img
                      src={program.imagen_url}
                      alt={program.nombre}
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
                    {program.nombre}
                  </h2>
                  <p className="mt-0.5 line-clamp-2 text-xs text-zinc-400">
                    {program.objetivo ?? "Objetivo por definir"}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                    <span className="rounded-full border border-zinc-700 px-2 py-0.5">
                      {program.nivel ?? "—"}
                    </span>
                    <span className="rounded-full border border-zinc-700 px-2 py-0.5">
                      {program.duracion_semanas ?? "?"} sem
                    </span>
                  </div>
                </div>
                <span className="shrink-0 text-zinc-600 transition group-hover:text-white">→</span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <section className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-6">
          <h2 className="text-lg font-bold">Aún no tenés programas</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Elegí los programas del catálogo o creá los tuyos con los ejercicios de la biblioteca.
          </p>
          <div className="mt-4">
            <a
              href="/alumno/programas"
              className="inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
            >
              Ver programas y crear el mío →
            </a>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Entrenamientos registrados" value={totalEntrenamientos} />
        <StatCard
          label="Último entrenamiento"
          value={ultimosLogs[0]?.completado ? "Completado" : "Sin registrar"}
        />
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
      <p className="text-xs font-medium text-zinc-500">{label}</p>
      <p className="mt-2 text-3xl font-black">{value}</p>
    </div>
  );
}