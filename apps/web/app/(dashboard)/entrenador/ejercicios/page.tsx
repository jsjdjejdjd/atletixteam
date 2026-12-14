import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  PanelEmptyState,
  PanelPageHeader,
  panelPrimaryButtonClass,
} from "@/components/dashboard/panel-ui";
import EjerciciosBrowser, { type Exercise } from "@/components/ejercicios-browser";

export const dynamic = "force-dynamic";

const CAMPOS_COMPLETOS =
  "id, nombre, nombre_en, aliases, categoria, subcategoria, dificultad, tipo, disciplina, tipo_ejercicio, tipo_resistencia, equipamiento, patron, musculos_primarios, musculos_secundarios, objetivo, unilateral, movement_type, skill, muscle_group, estado_clasificacion, duplicado_de, video_url";

const CAMPOS_BASE =
  "id, nombre, categoria, dificultad, tipo, video_url";

export default async function EjerciciosPage() {
  const { supabase } = await requireProfile();

  let data: Exercise[] | null = (
    await supabase
      .from("exercises")
      .select(CAMPOS_COMPLETOS)
      .order("nombre", { ascending: true })
  ).data as Exercise[] | null;

  if (!data) {
    data = (
      await supabase
        .from("exercises")
        .select(CAMPOS_BASE)
        .order("nombre", { ascending: true })
    ).data as Exercise[] | null;
  }

  const list = data ?? [];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Panel del entrenador"
        title="Biblioteca de ejercicios"
        description="Calistenia y musculación viven en la misma base pero separadas por disciplina. Usá las pestañas para no mezclarlas."
      >
        <Link
          href="/entrenador/ejercicios/nuevo"
          prefetch={false}
          className={panelPrimaryButtonClass}
        >
          + Nuevo ejercicio
        </Link>
      </PanelPageHeader>

      {list.length === 0 ? (
        <PanelEmptyState
          title="Todavía no hay ejercicios"
          description="Creá el primero para empezar a armar tus programas."
          actionHref="/entrenador/ejercicios/nuevo"
          actionLabel="+ Nuevo ejercicio"
        />
      ) : (
        <EjerciciosBrowser exercises={list} />
      )}
    </div>
  );
}
