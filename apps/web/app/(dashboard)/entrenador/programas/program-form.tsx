"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, Field, LinkButton, Select, TextArea, TextInput } from "@/components/ui";
import { LEVELS, CATEGORIAS } from "@/lib/levels";

type ProgramFormProps = {
  programId?: string;
  initial?: {
    nombre: string;
    objetivo: string;
    nivel: string;
    duracion_semanas: string;
    descripcion: string;
    categoria: string;
    imagen_url?: string;
  };
};

export function ProgramForm({ programId, initial }: ProgramFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const esEdicion = !!programId;

  const [form, setForm] = useState({
    nombre: initial?.nombre ?? "",
    objetivo: initial?.objetivo ?? "",
    nivel: initial?.nivel ?? "Intermedio",
    duracion_semanas: initial?.duracion_semanas ?? "8",
    descripcion: initial?.descripcion ?? "",
    categoria: initial?.categoria ?? "general",
  });
  const [imagenUrl, setImagenUrl] = useState(initial?.imagen_url ?? "");
  const [imagenFile, setImagenFile] = useState<File | null>(null);
  const [imagenPreview, setImagenPreview] = useState<string | null>(initial?.imagen_url ?? null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function onImageChange(file: File | null) {
    if (imagenPreview && imagenPreview.startsWith("blob:")) URL.revokeObjectURL(imagenPreview);
    setImagenFile(file);
    setImagenPreview(file ? URL.createObjectURL(file) : imagenUrl || null);
  }

  async function uploadProgramImage(targetProgramId: string) {
    if (!imagenFile) return imagenUrl || null;
    const ext = (imagenFile.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `programs/${targetProgramId}/${Date.now()}.${ext || "jpg"}`;
    const { error: upErr } = await supabase.storage
      .from("program-images")
      .upload(path, imagenFile, { upsert: true, contentType: imagenFile.type || undefined });
    if (upErr) throw upErr;
    const { data } = supabase.storage.from("program-images").getPublicUrl(path);
    return data.publicUrl;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const payload: Record<string, unknown> = {
        nombre: form.nombre.trim(),
        objetivo: form.objetivo.trim() || null,
        nivel: form.nivel,
        duracion_semanas: Number(form.duracion_semanas) || null,
        descripcion: form.descripcion.trim() || null,
        categoria: form.categoria,
      };

      if (esEdicion) {
        const nextImageUrl = await uploadProgramImage(programId!);
        payload.imagen_url = nextImageUrl;
        const { error } = await supabase.from("programs").update(payload).eq("id", programId);
        if (error) throw error;
        setImagenUrl(nextImageUrl ?? "");
        setImagenFile(null);
        setImagenPreview(nextImageUrl ?? null);
        setSuccess("Programa guardado correctamente.");
        router.push(`/entrenador/programas/${programId}`);
        router.refresh();
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      const { data: program, error } = await supabase
        .from("programs")
        .insert({
          ...payload,
          entrenador_id: user?.id ?? null,
          activo: true,
        })
        .select("id")
        .single();

      if (error) throw error;

      if (imagenFile && program?.id) {
        const nextImageUrl = await uploadProgramImage(program.id);
        const { error: imgErr } = await supabase
          .from("programs")
          .update({ imagen_url: nextImageUrl })
          .eq("id", program.id);
        if (imgErr) throw imgErr;
      }

      setSuccess("Programa creado correctamente.");
      router.push(`/entrenador/programas/${program!.id}`);
      router.refresh();
    } catch (err) {
      setError((err as { message?: string }).message ?? "Error al guardar el programa.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-5 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
    >
      <Field label="Nombre *">
        <TextInput
          required
          value={form.nombre}
          onChange={(e) => set("nombre", e.target.value)}
          placeholder="Ej: Intermedio Fuerza Total"
        />
      </Field>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Categoría de programa">
          <Select
            value={form.categoria}
            onChange={(e) => set("categoria", e.target.value)}
          >
            {CATEGORIAS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Nivel">
          <Select
            value={form.nivel}
            onChange={(e) => set("nivel", e.target.value)}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Objetivo">
        <TextInput
          value={form.objetivo}
          onChange={(e) => set("objetivo", e.target.value)}
          placeholder="Ej: Lograr el full planche"
        />
      </Field>

      <Field label="Duración (semanas)">
        <TextInput
          type="number"
          min={1}
          value={form.duracion_semanas}
          onChange={(e) => set("duracion_semanas", e.target.value)}
        />
      </Field>

      <Field label="Descripción">
        <TextArea
          value={form.descripcion}
          onChange={(e) => set("descripcion", e.target.value)}
          placeholder="Resumen del programa"
        />
      </Field>

      <Field label="Imagen de portada">
        <div className="flex flex-col gap-3">
          {imagenPreview ? (
            <div className="overflow-hidden rounded-xl border border-zinc-800">
              <img src={imagenPreview} alt="Vista previa portada" className="aspect-video w-full object-cover" />
            </div>
          ) : (
            <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-zinc-700 bg-zinc-950/40 text-sm text-zinc-500">
              Sin imagen de portada
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-zinc-500">
              {imagenPreview ? "Cambiar imagen" : "Subir imagen"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => onImageChange(e.target.files?.[0] ?? null)}
              />
            </label>
            {imagenPreview ? (
              <button
                type="button"
                onClick={() => {
                  if (imagenPreview.startsWith("blob:")) URL.revokeObjectURL(imagenPreview);
                  setImagenFile(null);
                  setImagenUrl("");
                  setImagenPreview(null);
                }}
                className="rounded-lg border border-red-900/60 px-4 py-2 text-sm font-semibold text-red-300 transition hover:bg-red-950/40"
              >
                Quitar imagen
              </button>
            ) : null}
          </div>
          <p className="text-xs text-zinc-500">Formato recomendado 16:9. La imagen se guarda en Supabase Storage al guardar el programa.</p>
        </div>
      </Field>

      {error && (
        <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg border border-emerald-900/60 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
          {success}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <LinkButton href={esEdicion ? `/entrenador/programas/${programId}` : "/entrenador/programas"}>
          Cancelar
        </LinkButton>
        <Button type="submit" disabled={loading}>
          {loading
            ? esEdicion
              ? "Guardando…"
              : "Creando…"
            : esEdicion
              ? "Guardar cambios"
              : "Crear programa"}
        </Button>
      </div>
    </form>
  );
}