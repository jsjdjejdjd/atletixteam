import { requireProfile } from "@/lib/auth";
import { ProgressSections } from "@/components/progress-sections";
import { HistorialEntrenamientos } from "@/components/historial-entrenamientos";
import { PanelPageHeader } from "@/components/dashboard/panel-ui";

export const dynamic = "force-dynamic";

export default async function ProgresoAlumnoPage() {
  const { user } = await requireProfile();

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Tu evolución"
        title="Mi progreso"
        description="Pesajes, tests y récords de tus entrenamientos registrados."
      />

      <HistorialEntrenamientos athleteId={user.id} />

      <ProgressSections athleteId={user.id} />
    </div>
  );
}
