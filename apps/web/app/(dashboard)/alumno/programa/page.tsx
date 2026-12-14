import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  ActivationCard,
  PanelEmptyState,
  PanelPageHeader,
  ProgramCardMini,
  panelSecondaryButtonClass,
} from "@/components/dashboard/panel-ui";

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

const ACTIVACION_WORKOUT_ID = "4381de45-d4bb-4932-a457-bdf59948720c";

const header = (
  <PanelPageHeader
    kicker="Tus programas"
    title="Mis programas"
    description="Elegí un programa para ver sus semanas y días de entrenamiento."
  >
    <Link
      href="/alumno/programas"
      className={panelSecondaryButtonClass}
    >
      Agregar / cambiar programas
    </Link>
  </PanelPageHeader>
);

export default async function ProgramaAlumnoPage() {
  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!athlete) {
    return (
      <div className="flex flex-col gap-6 sm:gap-8">
        {header}
        <PanelEmptyState
          title="No estás anotado en ningún programa todavía"
          description="Entrá al catálogo y elegí los programas que quieras empezar."
          actionHref="/alumno/programas"
          actionLabel="Ver programas"
        />
      </div>
    );
  }

  const { data: assignments } = await supabase
    .from("athlete_programs")
    .select(
      "program_id, estado, fecha_inicio, program:programs(id, nombre, objetivo, nivel, duracion_semanas, descripcion, categoria, imagen_url)",
    )
    .eq("athlete_id", athlete.id)
    .eq("estado", "activo")
    .order("created_at", { ascending: true });

  const asignaciones = (assignments ?? []) as unknown as {
    program_id: string;
    estado: string;
    fecha_inicio: string | null;
    program: ProgramaConDatos["programa"] | null;
  }[];

  if (asignaciones.length === 0) {
    return (
      <div className="flex flex-col gap-6 sm:gap-8">
        {header}
        <PanelEmptyState
          title="Todavía no elegiste ningún programa"
          description="Entrá al catálogo, mirá las opciones y empezá las que más te sirvan."
          actionHref="/alumno/programas"
          actionLabel="Ver programas"
        />
      </div>
    );
  }

  // Los datos del programa ya vienen embebidos en la consulta anterior.
  const programs = asignaciones
    .map((a) => a.program)
    .filter((p): p is ProgramaConDatos["programa"] => Boolean(p));

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {header}

      <ActivationCard href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`} />

      {programs.length === 0 ? (
        <PanelEmptyState
          title="No se encontraron tus programas"
          description="Pedile a tu entrenador o revisá el catálogo."
          actionHref="/alumno/programas"
          actionLabel="Ver programas"
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {programs.map((programa) => (
            <ProgramCardMini
              key={programa.id}
              headingAs="h2"
              href={`/alumno/programa/${programa.id}`}
              nombre={programa.nombre}
              imagenUrl={programa.imagen_url}
              nivel={programa.nivel}
              duracionSemanas={programa.duracion_semanas}
              objetivo={programa.objetivo}
            />
          ))}
        </div>
      )}
    </div>
  );
}
