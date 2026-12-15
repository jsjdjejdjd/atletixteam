import type { createClient } from "@/lib/supabase/client";

type SupabaseBrowser = ReturnType<typeof createClient>;

export type ResultadoCrearEjercicio =
  | { ok: true; id: string }
  | { ok: false; code: string | null; message: string };

/**
 * true cuando el error de Supabase/PostgREST es porque la columna todavía no
 * existe en la base (por ejemplo, falta correr la migración 0082).
 */
export function esColumnaFaltante(
  error: { code?: string | null; message?: string | null } | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "PGRST204") return true;
  const mensaje = error.message ?? "";
  return /could not find the '.*' column|column .* does not exist|schema cache/i.test(
    mensaje,
  );
}

/**
 * Crea un ejercicio en la biblioteca.
 *
 * Primero intenta guardar la clasificación completa (disciplina, tipo). Si la
 * base todavía no tiene esas columnas, guarda igual los datos básicos para que
 * el alta no falle. Cuando la migración 0082 esté aplicada siempre se guarda
 * todo.
 */
export async function crearEjercicioEnBiblioteca(
  supabase: SupabaseBrowser,
  datos: {
    nombre: string;
    disciplina: string;
    categoria: string;
    dificultad: string;
  },
): Promise<ResultadoCrearEjercicio> {
  const nombre = datos.nombre.trim();

  const completo = await supabase
    .from("exercises")
    .insert({
      nombre,
      disciplina: datos.disciplina,
      categoria: datos.categoria,
      tipo: datos.disciplina,
      dificultad: datos.dificultad,
      activo: true,
    })
    .select("id")
    .single();

  if (!completo.error && completo.data) {
    return { ok: true, id: completo.data.id };
  }

  if (esColumnaFaltante(completo.error)) {
    const basico = await supabase
      .from("exercises")
      .insert({
        nombre,
        categoria: datos.categoria,
        dificultad: datos.dificultad,
        activo: true,
      })
      .select("id")
      .single();

    if (!basico.error && basico.data) {
      return { ok: true, id: basico.data.id };
    }
    return {
      ok: false,
      code: basico.error?.code ?? null,
      message: basico.error?.message ?? "No se pudo crear el ejercicio.",
    };
  }

  return {
    ok: false,
    code: completo.error?.code ?? null,
    message: completo.error?.message ?? "No se pudo crear el ejercicio.",
  };
}
