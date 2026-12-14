import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import {
  PanelPageHeader,
  panelSecondaryButtonClass,
} from "@/components/dashboard/panel-ui";
import { CrearProgramaForm } from "../crear-programa";

export const dynamic = "force-dynamic";

export default async function NuevoProgramaAlumnoPage() {
  const { supabase } = await requireProfile();

  const { data: exercises } = await supabase
    .from("exercises")
    .select("id, nombre, categoria, dificultad")
    .eq("activo", true)
    .order("nombre", { ascending: true });

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Programas"
        title="Crear mi programa"
        description="Armá tus días con los ejercicios de la biblioteca y empezá a entrenar cuando quieras."
      >
        <Link
          href="/alumno/programas"
          prefetch={false}
          className={panelSecondaryButtonClass}
        >
          Cancelar
        </Link>
      </PanelPageHeader>

      <CrearProgramaForm
        exercises={
          (exercises ?? []) as {
            id: string;
            nombre: string;
            categoria: string | null;
            dificultad: string | null;
          }[]
        }
      />
    </div>
  );
}
