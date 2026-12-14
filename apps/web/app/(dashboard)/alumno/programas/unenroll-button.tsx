"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function UnenrollButton({ programId }: { programId: string }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUnenroll() {
    if (loading) return;
    const ok = window.confirm("¿Querés dejar de seguir este programa? Podrás volver a inscribirte después.");
    if (!ok) return;
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { setError("No se pudo identificar tu cuenta."); setLoading(false); return; }

    const { data: athlete } = await supabase
      .from("athletes")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!athlete?.id) { setError("No se encontró tu perfil de alumno."); setLoading(false); return; }

    const { error: updErr } = await supabase
      .from("athlete_programs")
      .update({ estado: "finalizado" })
      .eq("athlete_id", athlete.id)
      .eq("program_id", programId)
      .eq("estado", "activo");

    if (updErr) { setError(updErr.message); setLoading(false); return; }
    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleUnenroll}
        disabled={loading}
        className="rounded-full border border-red-900/70 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Quitando…" : "Dejar de seguir"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
