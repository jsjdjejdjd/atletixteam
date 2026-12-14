import { requireProfile } from "@/lib/auth";
import { PanelPageHeader } from "@/components/dashboard/panel-ui";
import { AnatomiaViewer, type ExerciseItem } from "./anatomia-viewer";

export const dynamic = "force-dynamic";

export default async function AnatomiaPage() {
  const { supabase } = await requireProfile();

  const { data } = await supabase
    .from("exercises")
    .select("id,nombre,muscle_group,musculos_primarios,musculos_secundarios,categoria,video_url,disciplina")
    .eq("activo", true)
    .order("nombre", { ascending: true })
    .limit(500);

  const exercises = (data ?? []) as ExerciseItem[];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Exploración"
        title="Anatomía 3D"
        description="Inspeccioná el cuerpo en 3D, seleccioná un grupo muscular y descubrí ejercicios de ATLETIX relacionados."
      />
      <AnatomiaViewer exercises={exercises} />
    </div>
  );
}
