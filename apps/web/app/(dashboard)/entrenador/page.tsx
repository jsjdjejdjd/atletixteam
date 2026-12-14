import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  PanelEmptyState,
  PanelPageHeader,
} from "@/components/dashboard/panel-ui";

export const dynamic = "force-dynamic";

type AthleteRow = {
  id: string;
  user_id: string;
  nivel: string | null;
  objetivo: string | null;
  estado: string | null;
  fecha_inicio: string | null;
};

export default async function EntrenadorPage() {
  const { supabase, user } = await requireProfile();

  const [athletesRes, programsRes] = await Promise.all([
    supabase
      .from("athletes")
      .select("id, user_id, nivel, objetivo, estado, fecha_inicio")
      .eq("entrenador_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("programs")
      .select("id, nombre, activo")
      .eq("entrenador_id", user.id)
      .eq("activo", true),
  ]);

  const athletes = (athletesRes.data ?? []) as AthleteRow[];
  const programas = programsRes.data ?? [];

  const activos = athletes.filter((a) => a.estado === "activo").length;

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, nombre, apellido, email")
    .in(
      "id",
      athletes.map((a) => a.user_id)
    );

  const profileMap = new Map(
    (profiles ?? []).map((p) => [
      p.id,
      [p.nombre, p.apellido].filter(Boolean).join(" ") || p.email || "Alumno",
    ])
  );

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Panel del entrenador"
        title="Dashboard"
        description="Resumen de tus alumnos y programas."
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Alumnos totales" value={athletes.length} />
        <StatCard label="Alumnos activos" value={activos} />
        <StatCard label="Programas activos" value={programas.length} />
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40">
        <div className="border-b border-zinc-800 px-6 py-4">
          <h2 className="text-lg font-extrabold tracking-tight text-white">
            Tus alumnos
          </h2>
        </div>

        {athletes.length === 0 ? (
          <div className="p-6">
            <PanelEmptyState
              title="Todavía no tenés alumnos vinculados"
              description="Entrá a Alumnos para vincularlos con su email y asignarles programas."
              actionHref="/entrenador/alumnos"
              actionLabel="Ir a Alumnos"
            />
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800">
            {athletes.map((athlete) => (
              <li
                key={athlete.id}
                className="flex items-center justify-between gap-4 px-6 py-4"
              >
                <div className="min-w-0">
                  <Link
                    href={`/entrenador/alumnos/${athlete.id}`}
                    prefetch={false}
                    className="rounded font-semibold text-white hover:text-zinc-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
                  >
                    {profileMap.get(athlete.user_id) ?? "Sin nombre"}
                  </Link>
                  <p className="text-sm text-zinc-400">
                    {athlete.nivel ?? "—"} {athlete.objetivo ? `· ${athlete.objetivo}` : ""}
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                    athlete.estado === "activo"
                      ? "bg-emerald-950 text-emerald-300"
                      : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {athlete.estado === "activo" ? "Activo" : "Inactivo"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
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