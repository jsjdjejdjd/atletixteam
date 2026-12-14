"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function AssignProgramForm({
  athleteId,
  programs,
  yaAsignados,
}: {
  athleteId: string;
  programs: { id: string; nombre: string }[];
  yaAsignados: string[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const disponibles = programs.filter((p) => !yaAsignados.includes(p.id));
  const [programId, setProgramId] = useState(disponibles[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (disponibles.length === 0) {
    return (
      <p className="text-sm leading-relaxed text-zinc-400">
        No hay más programas disponibles para asignar. Podés crear uno nuevo en
        Programas.
      </p>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!programId) return;
    setError(null);
    setOk(null);
    setLoading(true);

    const { data: existing } = await supabase
      .from("athlete_programs")
      .select("id")
      .eq("athlete_id", athleteId)
      .eq("program_id", programId)
      .eq("estado", "activo")
      .maybeSingle();

    if (existing) {
      setError("Ese programa ya está asignado a este alumno.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.from("athlete_programs").insert({
      athlete_id: athleteId,
      program_id: programId,
      estado: "activo",
    });

    if (error) {
      setError("No se pudo asignar el programa. Intentá de nuevo.");
      setLoading(false);
      return;
    }

    setOk("Programa asignado. El alumno ya lo ve en su panel.");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-sm font-medium text-zinc-200">Programa</span>
          <select
            value={programId}
            onChange={(e) => setProgramId(e.target.value)}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-zinc-500 focus-visible:ring-2 focus-visible:ring-[#ff5a1f]/50"
          >
            {disponibles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Asignando…" : "Asignar programa"}
        </button>
      </div>
      {ok ? (
        <p role="status" className="text-sm text-emerald-300">
          {ok}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-red-300">
          {error}
        </p>
      ) : null}
    </form>
  );
}

export function UnassignProgramButton({
  athleteId,
  programId,
  nombre,
}: {
  athleteId: string;
  programId: string;
  nombre: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (loading) return;
    const ok = window.confirm(
      `¿Quitar "${nombre}" de los programas activos de este alumno?`,
    );
    if (!ok) return;
    setLoading(true);
    setError(null);

    const { error: updError } = await supabase
      .from("athlete_programs")
      .update({ estado: "finalizado" })
      .eq("athlete_id", athleteId)
      .eq("program_id", programId)
      .eq("estado", "activo");

    if (updError) {
      setError("No se pudo quitar el programa.");
      setLoading(false);
      return;
    }

    setLoading(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-full border border-red-900/70 px-4 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-950/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Quitando…" : "Quitar"}
      </button>
      {error ? (
        <p role="alert" className="text-xs text-red-300">
          {error}
        </p>
      ) : null}
    </div>
  );
}
