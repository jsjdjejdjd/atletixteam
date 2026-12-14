import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { ProgressSections } from "@/components/progress-sections";
import {
  AssignProgramForm,
  UnassignProgramButton,
} from "./assign-program-form";

export const dynamic = "force-dynamic";

export default async function AlumnoDetallePage({
  params,
}: {
  params: Promise<{ athleteId: string }>;
}) {
  const { athleteId } = await params;

  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id, user_id, nivel, objetivo, estado, fecha_inicio")
    .eq("id", athleteId)
    .eq("entrenador_id", user.id)
    .maybeSingle();

  if (!athlete) {
    return <p className="text-zinc-400">Alumno no encontrado.</p>;
  }

  const [profileRes, assignRes, programsRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("nombre, apellido, email")
      .eq("id", athlete.user_id)
      .maybeSingle(),
    supabase
      .from("athlete_programs")
      .select("program_id")
      .eq("athlete_id", athlete.id)
      .eq("estado", "activo"),
    supabase
      .from("programs")
      .select("id, nombre")
      .eq("entrenador_id", user.id)
      .eq("activo", true)
      .order("nombre", { ascending: true }),
  ]);

  const profile = profileRes.data;
  const nombre =
    [profile?.nombre, profile?.apellido].filter(Boolean).join(" ") ||
    profile?.email ||
    "Alumno";

  const assignedIds = (assignRes.data ?? []).map((a) => a.program_id);
  const trainerPrograms = (programsRes.data ?? []) as {
    id: string;
    nombre: string;
  }[];

  let assignedPrograms: { id: string; nombre: string }[] = [];
  if (assignedIds.length > 0) {
    const { data } = await supabase
      .from("programs")
      .select("id, nombre")
      .in("id", assignedIds);
    assignedPrograms = (data ?? []) as { id: string; nombre: string }[];
  }

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Link
            href="/entrenador/alumnos"
            className="rounded hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
          >
            Alumnos
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200">{nombre}</span>
        </div>
        <h1 className="mt-2 text-3xl font-black tracking-tight">{nombre}</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Nivel: {athlete.nivel ?? "—"} · Objetivo:{" "}
          {athlete.objetivo ?? "—"} · Desde el {athlete.fecha_inicio ?? "—"}
        </p>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight text-white">
          Programas asignados
        </h2>
        {assignedPrograms.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-400">
            Este alumno todavía no tiene programas activos.
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {assignedPrograms.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 px-4 py-3"
              >
                <Link
                  href={`/entrenador/programas/${p.id}`}
                  className="rounded text-sm font-bold text-white hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                >
                  {p.nombre}
                </Link>
                <UnassignProgramButton
                  athleteId={athlete.id}
                  programId={p.id}
                  nombre={p.nombre}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:p-6">
        <h2 className="text-lg font-extrabold tracking-tight text-white">
          Asignar un programa
        </h2>
        <p className="mt-1 mb-4 text-sm text-zinc-400">
          El programa tiene que estar activo y ser tuyo. El alumno lo ve al
          instante en su panel.
        </p>
        <AssignProgramForm
          athleteId={athlete.id}
          programs={trainerPrograms}
          yaAsignados={assignedIds}
        />
      </section>

      <ProgressSections athleteId={athlete.user_id} />
    </div>
  );
}
