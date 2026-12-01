import { requireProfile } from "@/lib/auth";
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
    <div className="flex flex-col gap-6">
      <section>
        <p className="text-sm font-medium text-zinc-500">Exploración</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight">Anatomía 3D</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          Inspeccioná el cuerpo en 3D, seleccioná un grupo muscular y descubrí ejercicios de ATLETIX relacionados.
        </p>
      </section>
      <AnatomiaViewer exercises={exercises} />
    </div>
  );
}
