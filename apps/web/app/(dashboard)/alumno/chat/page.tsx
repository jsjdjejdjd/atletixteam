import { requireProfile } from "@/lib/auth";
import { SectionCard } from "@/components/ui";
import { ChatRoom } from "@/components/chat/chat-room";
import { PanelPageHeader } from "@/components/dashboard/panel-ui";

export const dynamic = "force-dynamic";

export default async function ChatAlumnoPage() {
  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("entrenador_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const titulo = "Tu entrenador";

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <PanelPageHeader
        kicker="Mi cuenta"
        title="Chat"
        description="Hablemos directo con tu entrenador. Los mensajes llegan al instante y quedan guardados."
      />

      <SectionCard title={titulo}>
        <div className="p-6">
          <ChatRoom
            meId={user.id}
            otroUserId={athlete?.entrenador_id ?? null}
            miRol="alumno"
            titulo={titulo}
          />
        </div>
      </SectionCard>
    </div>
  );
}