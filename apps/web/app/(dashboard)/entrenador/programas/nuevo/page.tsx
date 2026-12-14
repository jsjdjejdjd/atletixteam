import Link from "next/link";
import {
  PanelPageHeader,
  panelSecondaryButtonClass,
} from "@/components/dashboard/panel-ui";
import { ProgramForm } from "../program-form";

export const dynamic = "force-dynamic";

export default function NuevoProgramaPage() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader kicker="Programas" title="Nuevo programa">
        <Link
          href="/entrenador/programas"
          prefetch={false}
          className={panelSecondaryButtonClass}
        >
          Cancelar
        </Link>
      </PanelPageHeader>

      <ProgramForm />
    </div>
  );
}
