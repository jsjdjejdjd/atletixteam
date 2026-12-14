import { redirect } from "next/navigation";
import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { SectionCard } from "@/components/ui";
import { ChatRoom } from "@/components/chat/chat-room";
import { PanelPageHeader } from "@/components/dashboard/panel-ui";

export const dynamic = "force-dynamic";

export default async function ChatConAlumnoPage({
  params,
}: {
  params: Promise<{ athleteId: string }>;
}) {
  const { athleteId } = await params;
  const { supabase, user, profile } = await requireProfile();

  if (profile.rol !== "admin") redirect("/alumno");

  const { data: athlete } = await supabase
    .from("athletes")
    .select("user_id")
    .eq("id", athleteId)
    .maybeSingle();

  if (!athlete) {
    return <p className="text-zinc-400">Alumno no encontrado.</p>;
  }

  const { data: profileData } = await supabase
    .from("profiles")
    .select("nombre, apellido, email")
    .eq("id", athlete.user_id)
    .maybeSingle();

  const nombre =
    [profileData?.nombre, profileData?.apellido].filter(Boolean).join(" ") ||
    profileData?.email ||
    "Alumno";

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Link
            href="/entrenador/chat"
            prefetch={false}
            className="rounded hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
          >
            Chat
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-200">Conversación</span>
        </div>
        <PanelPageHeader title={nombre} />
      </div>

      <SectionCard title={nombre}>
        <div className="p-6">
          <ChatRoom
            meId={user.id}
            otroUserId={athlete.user_id}
            miRol="entrenador"
            titulo={`Conversación con ${nombre}`}
          />
        </div>
      </SectionCard>
    </div>
  );
}