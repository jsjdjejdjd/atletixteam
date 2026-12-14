import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth";
import { SectionCard } from "@/components/ui";
import { CoachChatList } from "@/components/chat/coach-chat-list";
import { PanelPageHeader } from "@/components/dashboard/panel-ui";

export const dynamic = "force-dynamic";

export default async function ChatEntrenadorPage() {
  const { user, profile } = await requireProfile();

  if (profile.rol !== "admin") redirect("/alumno");

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Panel del entrenador"
        title="Chat"
        description="Las conversaciones con tus alumnos. Los no leídos aparecen marcados."
      />

      <SectionCard title="Conversaciones">
        <div className="p-6">
          <CoachChatList meId={user.id} />
          <p className="mt-4 text-xs text-zinc-400">
            Los mensajes se actualizan solos cada pocos segundos.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}