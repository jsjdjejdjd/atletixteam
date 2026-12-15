import Link from "next/link";
import { requireProfile } from "@/lib/auth";
import { EmptyState, SectionCard } from "@/components/ui";
import { panelSecondaryButtonClass } from "@/components/dashboard/panel-ui";
import { OptimizedImage } from "@/components/optimized-image";
import { categoriaLabel, esProgramaCombo } from "@/lib/levels";
import { WeekForm } from "./week-form";
import { DeleteButton } from "@/components/delete-button";

export const dynamic = "force-dynamic";

export default async function ProgramaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireProfile();

  const selectFields = "id, nombre, objetivo, nivel, categoria, duracion_semanas, descripcion, imagen_url";
  const selectFallback = "id, nombre, objetivo, nivel, categoria, duracion_semanas, descripcion";

  // El programa y sus semanas no dependen entre sí: van en paralelo.
  const [programRes, weeksRes] = await Promise.all([
    supabase.from("programs").select(selectFields).eq("id", id).maybeSingle(),
    supabase
      .from("weeks")
      .select("id, numero, bloque, objetivo, es_descarga, notas, workouts(id)")
      .eq("program_id", id)
      .order("numero", { ascending: true }),
  ]);

  let program = programRes.data as {
    id: string;
    nombre: string;
    objetivo: string | null;
    nivel: string | null;
    categoria: string | null;
    duracion_semanas: number | null;
    descripcion: string | null;
    imagen_url?: string | null;
  } | null;
  if (!program) {
    const fb = await supabase
      .from("programs")
      .select(selectFallback)
      .eq("id", id)
      .maybeSingle();
    program = fb.data as typeof program;
  }

  if (!program) {
    return <p className="text-zinc-400">Programa no encontrado.</p>;
  }

  const esComboAllowed = esProgramaCombo(program.categoria, program.nombre);
  const weeks = weeksRes.data;

  const list = ((weeks ?? []) as unknown as {
    id: string;
    numero: number;
    bloque: number | null;
    objetivo: string | null;
    es_descarga: boolean;
    notas: string | null;
    workouts: { id: string }[] | null;
  }[]);

  // Agrupar por mes (4 semanas por mes): Mes 1 = semanas 1–4, Mes 2 = 5–8, etc.
  const meses = new Map<number, typeof list>();
  for (const w of list) {
    const mes = Math.max(1, Math.ceil(w.numero / 4));
    if (!meses.has(mes)) meses.set(mes, []);
    meses.get(mes)!.push(w);
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <section className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <Link
              href="/entrenador/programas"
              className="rounded hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
            >
              Programas
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-zinc-200">{program.nombre}</span>
          </div>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-balance sm:text-4xl">
            {program.nombre}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {program.objetivo ?? "Objetivo por definir"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">
              {categoriaLabel(program.categoria)}
            </span>
            <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">
              Nivel {program.nivel ?? "—"}
            </span>
            <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">
              {program.duracion_semanas ?? "?"} semanas
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <Link
              href={`/entrenador/programas/${id}/editar`}
              className={panelSecondaryButtonClass}
            >
              Editar
            </Link>
            <DeleteButton
              tabla="programs"
              id={id}
              label="Eliminar"
              confirmLabel="Eliminar programa"
              redirectTo="/entrenador/programas"
            />
          </div>
          <p className="max-w-56 text-right text-xs text-zinc-400">
            Los alumnos lo ven en su panel; también podés asignarlo desde
            Alumnos.
          </p>
        </div>
      </section>

      <div className="relative aspect-video max-h-80 w-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
        {(program as { imagen_url?: string | null }).imagen_url ? (
          <OptimizedImage
            src={(program as { imagen_url?: string | null }).imagen_url!}
            alt={`Portada de ${program.nombre}`}
            sizes="(min-width: 1024px) 960px, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/30 text-sm text-zinc-400">
            Sin imagen de portada — podés agregarla desde Editar
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/30 px-6 py-4 text-sm text-zinc-400">
        <p className="font-bold text-zinc-300">Cómo cargar ejercicio:</p>
        <ol className="mt-2 list-inside list-decimal space-y-1">
          <li>Creá una <strong>semana</strong> con el formulario de abajo.</li>
          <li>
            Entrá a la semana y creá una <strong>sesión</strong> (ej: Día 1 –
            Empuje).
          </li>
          <li>
            Abrí la sesión y usá <strong>Agregar ejercicio</strong> para cargar
            cada ejercicio con sus series, RIR, cargas y descansos.
          </li>
        </ol>
      </div>

      <SectionCard title="Agregar semana">
        <div className="p-6">
          <WeekForm programId={id} />
        </div>
      </SectionCard>

      {esComboAllowed ? (
        <SectionCard title="Crear combos / circuitos">
          <div className="p-6">
            {list.length === 0 ? (
              <p className="text-sm text-zinc-500">
                Primero creá una semana (formulario de arriba). Después agregás
                combos dentro de esa semana.
              </p>
            ) : (
              <>
                <p className="mb-4 text-sm text-zinc-400">
                  Un combo es una sesión con 5-8 ejercicios en cadena
                  (circuito). Elegí en qué semana lo querés:
                </p>
                <div className="flex flex-wrap gap-2">
                  {list.map((w) => (
                    <Link
                      key={w.id}
                      href={`/entrenador/programas/${id}/semanas/${w.id}`}
                      className="rounded-full border border-amber-900/70 bg-amber-950/30 px-4 py-2 text-sm font-semibold text-amber-200 transition hover:border-amber-500"
                    >
                      + Crear combo · Semana {w.numero}
                    </Link>
                  ))}
                </div>
                <p className="mt-4 text-xs text-zinc-500">
                  Al entrar a la semana, en {"\u201c"}Agregar sesión{"\u201d"} marcá la casilla
                  {"\u201c"}Es un combo / circuito{"\u201d"}.
                </p>
              </>
            )}
          </div>
        </SectionCard>
      ) : null}

      {list.length === 0 ? (
        <EmptyState
          title="Este programa no tiene semanas todavía"
          description="Agregá la semana 1 usando el formulario de arriba."
        />
      ) : (
        <div className="flex flex-col gap-6">
          {[...meses.entries()].map(([mes, semanas]) => (
            <section key={mes}>
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-400 uppercase">
                  Mes {mes}
                </h2>
                <span className="text-xs text-zinc-400">
                  Semanas {semanas[0].numero}–{semanas[semanas.length - 1].numero}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {semanas.map((w) => {
                  const dias = (w.workouts ?? []).length;
                  return (
                  <div
                    key={w.id}
                    className={`flex flex-col rounded-2xl border p-5 transition hover:border-zinc-600 ${
                      w.es_descarga
                        ? "border-amber-900/70 bg-amber-950/20"
                        : "border-zinc-800 bg-zinc-900/40"
                    }`}
                  >
                    <Link
                      href={`/entrenador/programas/${id}/semanas/${w.id}`}
                      className="flex flex-1 flex-col"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-2xl font-black">Semana {w.numero}</p>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-300">
                            {dias} día{dias === 1 ? "" : "s"}
                          </span>
                          {w.es_descarga ? (
                            <span className="rounded-full bg-amber-950 px-3 py-1 text-xs font-semibold text-amber-300">
                              Descarga
                            </span>
                          ) : null}
                        </div>
                      </div>
                      <p className="mt-3 text-xs font-medium text-zinc-400 transition group-hover:text-zinc-200">
                        Ver sesiones →
                      </p>
                    </Link>
                    <div className="mt-3 flex justify-end">
<DeleteButton
                        tabla="weeks"
                        id={w.id}
                        label="Eliminar semana"
                        confirmLabel="Eliminar"
                      />
                    </div>
                  </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}