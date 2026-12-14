import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { EmptyState, SectionCard } from "@/components/ui";
import { DeleteButton } from "@/components/delete-button";
import { labelSesion, esProgramaCombo } from "@/lib/levels";
import { WorkoutForm } from "./workout-form";

export const dynamic = "force-dynamic";

export default async function SemanaPage({
  params,
}: {
  params: Promise<{ id: string; weekId: string }>;
}) {
  const { id, weekId } = await params;
  const { supabase } = await requireProfile();

  // Semana + programa embebido y sesiones en una sola tanda: antes eran 3
  // consultas encadenadas (semana -> programa -> sesiones).
  const [weekRes, workoutsRes] = await Promise.all([
    supabase
      .from("weeks")
      .select(
        "id, numero, objetivo, es_descarga, program_id, program:programs(categoria, nombre)",
      )
      .eq("id", weekId)
      .maybeSingle(),
    supabase
      .from("workouts")
      .select("id, nombre, dia, descripcion, es_combo")
      .eq("week_id", weekId)
      .order("orden", { ascending: true }),
  ]);

  const week = weekRes.data as {
    id: string;
    numero: number;
    objetivo: string | null;
    es_descarga: boolean;
    program_id: string | null;
    program: { categoria: string | null; nombre: string | null } | null;
  } | null;

  if (!week) {
    return <p className="text-zinc-400">Semana no encontrada.</p>;
  }

  const esComboAllowed = esProgramaCombo(
    week.program?.categoria ?? null,
    week.program?.nombre ?? null
  );

  const list = (workoutsRes.data ?? []) as {
    id: string;
    nombre: string;
    dia: number | null;
    descripcion: string | null;
    es_combo: boolean;
  }[];

  return (
    <div className="flex flex-col gap-8">
      <section>
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <Link href="/entrenador/programas" className="hover:text-zinc-300">
            Programas
          </Link>
          <span>/</span>
          <Link href={`/entrenador/programas/${id}`} className="hover:text-zinc-300">
            Programa
          </Link>
          <span>/</span>
          <span className="text-zinc-300">
            Semana {week.numero}
            {week.es_descarga ? " (Descarga)" : ""}
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-black tracking-tight">
          Semana {week.numero}
        </h1>
        {week.objetivo ? (
          <p className="mt-1 text-sm text-zinc-400">{week.objetivo}</p>
        ) : null}
      </section>

      <SectionCard
        title={
          esComboAllowed
            ? "Agregar sesión (o combo / circuito)"
            : "Agregar sesión de entrenamiento"
        }
      >
        <div className="p-6">
          <WorkoutForm weekId={weekId} esComboAllowed={esComboAllowed} />
        </div>
      </SectionCard>

      {list.length === 0 ? (
        <EmptyState
          title="Esta semana no tiene sesiones"
          description="Agregá la primera sesión (ej: Día 1 – Empuje)."
        />
      ) : (
        <SectionCard title="Sesiones">
          <ul className="divide-y divide-zinc-800">
            {list.map((wo) => (
              <li key={wo.id}>
                <div className="flex items-center justify-between gap-4 px-6 py-4 transition hover:bg-zinc-900/60">
                  <Link
                    href={`/entrenador/programas/${id}/semanas/${weekId}/entrenamientos/${wo.id}`}
                    className="flex flex-1 items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-semibold">
                        {labelSesion(wo.dia, wo.nombre)}
                        {wo.es_combo ? (
                          <span className="ml-2 rounded-full bg-amber-950 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                            Combo
                          </span>
                        ) : null}
                      </p>
                      {wo.descripcion ? (
                        <p className="text-sm text-zinc-500">{wo.descripcion}</p>
                      ) : null}
                    </div>
                    <span className="text-xs font-medium text-zinc-500">
                      Armar ejercicios →
                    </span>
                  </Link>
                  <DeleteButton
                    tabla="workouts"
                    id={wo.id}
                    label="Eliminar"
                    confirmLabel="Eliminar sesión"
                  />
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}
    </div>
  );
}