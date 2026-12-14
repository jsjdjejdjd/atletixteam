import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  ActivationCard,
  PanelEmptyState,
  ProgramCardMini,
  panelLinkClass,
  panelPrimaryButtonClass,
  panelSecondaryButtonClass,
} from "@/components/dashboard/panel-ui";
import { cn } from "@/lib/utils";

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
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/50 p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,90,31,0.16),transparent_60%)]"
        />
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.25em] text-zinc-400 uppercase">
            ATLETIX · Tu espacio
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-balance sm:text-4xl">
            Hola, {nombre || "atleta"}
          </h1>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-zinc-300">
            Acá vas a encontrar tu programa, tus entrenamientos y tu evolución.
          </p>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {draftActual ? (
              <Link
                href={`/alumno/entrenamientos/${draftActual.workoutId}`}
                prefetch={false}
                className={panelPrimaryButtonClass}
              >
                Continuar entrenamiento →
              </Link>
            ) : programs.length > 0 ? (
              <Link
                href="/alumno/programa"
                prefetch={false}
                className={panelPrimaryButtonClass}
              >
                Ver mis programas →
              </Link>
            ) : (
              <Link
                href="/alumno/programas"
                prefetch={false}
                className={panelPrimaryButtonClass}
              >
                Elegir un programa →
              </Link>
            )}
            <Link
              href="/alumno/progreso"
              prefetch={false}
              className={panelSecondaryButtonClass}
            >
              Ver mi progreso
            </Link>
            <Link
              href="/alumno/chat"
              prefetch={false}
              className={panelSecondaryButtonClass}
            >
              Ir al chat
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Entrenamientos registrados" value={totalEntrenamientos} />
        <StatCard
          label="Último entrenamiento"
          value={ultimosLogs[0]?.completado ? "Completado" : "Sin registrar"}
        />
        <StatCard label="Programas activos" value={programs.length} />
      </section>

      {draftActual ? (
        <section className="rounded-2xl border border-emerald-800/70 bg-emerald-950/30 p-5 sm:p-6">
          <p className="text-xs font-bold tracking-[0.25em] text-emerald-300 uppercase">
            Entrenamiento en curso
          </p>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            {draftActual.nombre}
            {draftActual.dia ? (
              <span className="ml-2 text-base font-semibold text-emerald-300/80">
                · Día {draftActual.dia}
              </span>
            ) : null}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-emerald-100/80">
            Lo que cargaste quedó guardado automáticamente. Retomá la sesión
            donde la dejaste, aunque la app se haya cerrado.
          </p>
          <Link
            href={`/alumno/entrenamientos/${draftActual.workoutId}`}
            prefetch={false}
            className={cn(panelSecondaryButtonClass, "mt-4 border-emerald-700/70 hover:border-emerald-400")}
          >
            Retomar sesión →
          </Link>
        </section>
      ) : null}

      <ActivationCard href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`} />

      {programs.length > 0 ? (
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Tus programas
            </h2>
            <Link href="/alumno/programa" prefetch={false} className={panelLinkClass}>
              Ver todos →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {programs.map((program) => (
              <ProgramCardMini
                key={program.id}
                href={`/alumno/programa/${program.id}`}
                nombre={program.nombre}
                imagenUrl={program.imagen_url}
                nivel={program.nivel}
                duracionSemanas={program.duracion_semanas}
                objetivo={program.objetivo}
              />
            ))}
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-4">
          <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Tus programas
          </h2>
          <PanelEmptyState
            title="Aún no tenés programas"
            description="Elegí los programas del catálogo o creá los tuyos con los ejercicios de la biblioteca."
            actionHref="/alumno/programas"
            actionLabel="Ver programas y crear el mío →"
          />
        </section>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
      <p className="text-xs font-semibold tracking-wide text-zinc-400 uppercase">
        {label}
      </p>
      <p className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
        {value}
      </p>
    </div>
  );
}
