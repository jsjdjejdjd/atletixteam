import { requireProfile } from "@/lib/auth";
import { EmptyState, LinkButton } from "@/components/ui";
import { categoriaLabel, LEVELS, FAMILIA_ASESORIAS } from "@/lib/levels";
import { EnrollButton } from "./enroll-button";
import { UnenrollButton } from "./unenroll-button";

export const dynamic = "force-dynamic";

const ORDER = ["general", "planche", "front_lever", "power_free"] as const;
const CALISTENIA_DESDE_0_ID = "7ca38595-b9d4-4392-a156-605aedef3ce3";
const CALISTENIA_DESDE_CASA_ID = "e5a45fb4-c12e-4962-9515-7b28afb34f6d";
const VERTICAL_PARADA_ID = "2e68aa8d-b7f3-4851-9ed9-8bfed9dd6870";
const MUSCLE_UP_ID = "e0a3f50d-e175-4c53-8ff5-1a450ea5e063";
const BACK_LEVER_ID = "25ce2bab-5c1e-4651-886b-f415e9bd6b1e";
const FRONT_LEVER_ID = "ac292bb3-3053-4b0a-827c-4c0e647675bd";
const PLANCHA_ID = "7464b7da-0d56-446f-a7d0-333ad639de33";
const HIPERTROFIA_PUBLIC_ID = "5da91d6a-7e74-4c6b-a6bf-77f9613cc99d";
const ACTIVACION_PROGRAM_ID = "22218928-ee7a-4666-9d5e-55f0d82240c5";
const ACTIVACION_WORKOUT_ID = "4381de45-d4bb-4932-a457-bdf59948720c";
const NUEVOS_PROGRAM_IDS = [
  CALISTENIA_DESDE_0_ID,
  CALISTENIA_DESDE_CASA_ID,
  HIPERTROFIA_PUBLIC_ID,
  VERTICAL_PARADA_ID,
  MUSCLE_UP_ID,
  BACK_LEVER_ID,
  FRONT_LEVER_ID,
  PLANCHA_ID,
];
const NUEVOS_PROGRAM_ID_SET = new Set(NUEVOS_PROGRAM_IDS);
const PUBLIC_PROGRAM_IDS = new Set([
  CALISTENIA_DESDE_0_ID,
  CALISTENIA_DESDE_CASA_ID,
  VERTICAL_PARADA_ID,
  MUSCLE_UP_ID,
  BACK_LEVER_ID,
  FRONT_LEVER_ID,
  PLANCHA_ID,
  HIPERTROFIA_PUBLIC_ID,
]);
const PROXIMAMENTE_IDS = new Set([
  VERTICAL_PARADA_ID,
  MUSCLE_UP_ID,
  BACK_LEVER_ID,
  FRONT_LEVER_ID,
  PLANCHA_ID,
  HIPERTROFIA_PUBLIC_ID,
]);

type Program = {
  id: string;
  nombre: string;
  objetivo: string | null;
  descripcion: string | null;
  nivel: string | null;
  categoria: string | null;
  duracion_semanas: number | null;
  imagen_url?: string | null;
};

export default async function ProgramasCatalogoPage() {
  const { supabase, user } = await requireProfile();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id, entrenador_id")
    .eq("user_id", user.id)
    .maybeSingle();

  const trainerId = athlete?.entrenador_id ?? null;

  const selectFields =
    "id, nombre, objetivo, descripcion, nivel, categoria, duracion_semanas, imagen_url";
  const selectFieldsFallback =
    "id, nombre, objetivo, descripcion, nivel, categoria, duracion_semanas";

  async function fetchPrograms() {
    const base = trainerId
      ? supabase
          .from("programs")
          .select(selectFields)
          .eq("activo", true)
          .or(`entrenador_id.eq.${trainerId},entrenador_id.is.null`)
          .order("nombre", { ascending: true })
      : supabase
          .from("programs")
          .select(selectFields)
          .eq("activo", true)
          .is("entrenador_id", null)
          .order("nombre", { ascending: true });
    let res: { data: any[] | null; error: any } = await base;
    if (res.error) {
      const fb = trainerId
        ? supabase
            .from("programs")
            .select(selectFieldsFallback)
            .eq("activo", true)
            .or(`entrenador_id.eq.${trainerId},entrenador_id.is.null`)
            .order("nombre", { ascending: true })
        : supabase
            .from("programs")
            .select(selectFieldsFallback)
            .eq("activo", true)
            .is("entrenador_id", null)
            .order("nombre", { ascending: true });
      res = await fb;
    }
    return res.data;
  }

  async function fetchMine() {
    let res: { data: any[] | null; error: any } = await supabase
      .from("programs")
      .select(selectFields)
      .eq("created_by", user.id)
      .order("created_at", { ascending: false });
    if (res.error) {
      res = await supabase
        .from("programs")
        .select(selectFieldsFallback)
        .eq("created_by", user.id)
        .order("created_at", { ascending: false });
    }
    return res.data;
  }

  const [programs, mine] = await Promise.all([fetchPrograms(), fetchMine()]);

  const listAll = (programs ?? []) as Program[];
  const misProgramas = (mine ?? []) as Program[];
  const esUsuarioSinEntrenador = !trainerId;

  const activacionProgram = listAll.find((p) => p.id === ACTIVACION_PROGRAM_ID) ?? null;
  const list = listAll.filter((p) => {
    if (p.id === ACTIVACION_PROGRAM_ID) return false;
    if (p.nombre in FAMILIA_ASESORIAS) return false;
    if (esUsuarioSinEntrenador) return PUBLIC_PROGRAM_IDS.has(p.id);
    return true;
  });
  const nuevos = NUEVOS_PROGRAM_IDS.map((id) => list.find((p) => p.id === id)).filter(
    (p): p is Program => !!p,
  );
  const listSinNuevos = list.filter((p) => !NUEVOS_PROGRAM_ID_SET.has(p.id));
  const listAsesorias = esUsuarioSinEntrenador
    ? []
    : listAll.filter((p) => p.nombre in FAMILIA_ASESORIAS && p.id !== ACTIVACION_PROGRAM_ID);

  let miProgramaIds = new Set<string>();
  if (athlete) {
    const { data: active } = await supabase
      .from("athlete_programs")
      .select("program_id")
      .eq("athlete_id", athlete.id)
      .eq("estado", "activo");
    miProgramaIds = new Set((active ?? []).map((a) => a.program_id));
  }

  const nivelOrder = (n: string | null) => {
    const i = LEVELS.indexOf(n ?? "");
    return i === -1 ? LEVELS.length : i;
  };

  const grupos = ORDER.map((cat) => {
    const items = listSinNuevos.filter((p) => (p.categoria ?? "general") === cat);
    const familias: Program[][] = [];
    const famIdx = new Map<string, number>();
    for (const p of items) {
      const i = famIdx.get(p.nombre);
      if (i === undefined) {
        famIdx.set(p.nombre, familias.length);
        familias.push([p]);
      } else {
        familias[i].push(p);
      }
    }
    return {
      cat,
      label: categoriaLabel(cat),
      familias,
    };
  }).filter((g) => g.familias.length > 0);

  const familiasAsesorias: Program[][] =
    listAsesorias.length > 0 ? [listAsesorias] : [];

  const renderFamilia = (fam: Program[]) => {
    const config = FAMILIA_ASESORIAS[fam[0].nombre];
    const etiqueta = config?.etiquetaOpcion ?? "nivel";
    const titulo = config?.titulo ?? fam[0].nombre;
    const opciones = [...fam].sort(
      (a, b) => nivelOrder(a.nivel) - nivelOrder(b.nivel)
    );
    return (
      <div
        key={fam[0].nombre}
        className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6"
      >
        <h3 className="text-lg font-bold">{titulo}</h3>
        {etiqueta === "nivel" ? (
          <>
            {fam[0].objetivo ? (
              <p className="mt-2 text-sm text-zinc-400">{fam[0].objetivo}</p>
            ) : null}
            {fam[0].descripcion ? (
              <p className="mt-1 line-clamp-2 text-sm text-zinc-500">
                {fam[0].descripcion}
              </p>
            ) : null}
          </>
        ) : null}
        <div className="mt-4 flex flex-col gap-2">
          {opciones.map((o) => {
            const esMio = miProgramaIds.has(o.id);
            return (
              <div
                key={o.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                  esMio
                    ? "border-emerald-800/70 bg-emerald-950/20"
                    : "border-zinc-800 bg-zinc-950/40"
                }`}
              >
                <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-zinc-950 sm:w-40 sm:shrink-0">
                  {o.imagen_url ? (
                    <img src={o.imagen_url} alt={o.nombre} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                      <span className="text-[10px] font-semibold tracking-[0.2em] text-zinc-600 uppercase">ATLETIX</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 to-transparent" />
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">
                    {o.categoria === "power_free"
                      ? "POWER FREE · LIBERADO"
                      : etiqueta === "descripcion"
                        ? (o.descripcion ?? "—")
                        : (o.nivel ?? "—")}
                  </span>
                  <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">
                    {o.duracion_semanas ?? "?"} semanas
                  </span>
                  {PROXIMAMENTE_IDS.has(o.id) ? (
                    <span className="rounded-full bg-amber-950 px-3 py-1 font-semibold text-amber-300">
                      Próximamente
                    </span>
                  ) : null}
                  {esMio ? (
                    <span className="rounded-full bg-emerald-950 px-3 py-1 font-semibold text-emerald-300">
                      Ya estás inscripto
                    </span>
                  ) : null}
                </div>
                {PROXIMAMENTE_IDS.has(o.id) ? (
                  <span className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-400">
                    Próximamente
                  </span>
                ) : (
                  <EnrollButton programId={o.id} isCurrent={esMio} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-zinc-500">Catálogo de entrenamiento</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight">Programas</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Elegí los programas que quieras del catálogo (podés estar en varios a
            la vez) o creá el tuyo propio con los ejercicios de la biblioteca.
          </p>
        </div>
        <LinkButton href="/alumno/programas/nuevo" variant="primary">
          + Crear mi programa
        </LinkButton>
      </section>

      <section className="rounded-2xl border border-amber-800/60 bg-amber-950/20 p-6">
        <p className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase">
          Para todos
        </p>
        <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
          Activación / Calentamiento
        </h2>
        <p className="mt-2 max-w-xl text-sm text-amber-100/80">
          Rutina general para activar y calentar el cuerpo antes de cualquier entrenamiento o programa.
        </p>
        <a
          href={`/alumno/entrenamientos/${ACTIVACION_WORKOUT_ID}`}
          className="mt-4 inline-flex rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200"
        >
          Ver activación →
        </a>
      </section>

      {nuevos.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase">Nuevos programas</h2>
            <span className="text-xs text-zinc-500">{nuevos.length} programas</span>
          </div>
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 snap-x snap-mandatory">
            {nuevos.map((p) => {
              const esMio = miProgramaIds.has(p.id);
              return (
                <div
                  key={p.id}
                  className={`group flex w-64 shrink-0 snap-start flex-col overflow-hidden rounded-2xl border transition sm:w-72 ${
                    esMio ? "border-emerald-800/70 bg-emerald-950/20" : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-600"
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
                    {p.imagen_url ? (
                      <img src={p.imagen_url} alt={p.nombre} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                        <span className="text-[10px] font-semibold tracking-[0.3em] text-zinc-600 uppercase">ATLETIX</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/25 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-3">
                      <h3 className="line-clamp-2 text-sm font-extrabold leading-tight text-white drop-shadow">{p.nombre}</h3>
                    </div>
                    {PROXIMAMENTE_IDS.has(p.id) ? (
                      <span className="absolute right-2 top-2 rounded-full bg-amber-950/90 px-2.5 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-sm">Próximamente</span>
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-full bg-white px-2.5 py-1 font-bold text-zinc-950">{p.nivel ?? "—"}</span>
                      <span className="rounded-full border border-zinc-700 px-2.5 py-1 text-zinc-300">{p.duracion_semanas ?? "?"} sem</span>
                      {esMio ? <span className="rounded-full bg-emerald-950 px-2.5 py-1 font-semibold text-emerald-300">Inscripto</span> : null}
                    </div>
                    <div className="mt-3 flex justify-end">
                      {PROXIMAMENTE_IDS.has(p.id) ? (
                        <span className="rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-400">Próximamente</span>
                      ) : (
                        <EnrollButton programId={p.id} isCurrent={esMio} />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {misProgramas.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase">
            Mis programas
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {misProgramas.map((p) => {
              const esMio = miProgramaIds.has(p.id);
              return (
                <div
                  key={p.id}
                  className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                    esMio
                      ? "border-emerald-800/70 bg-emerald-950/20"
                      : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-600"
                  }`}
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
                    {p.imagen_url ? (
                      <img src={p.imagen_url} alt={p.nombre} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                        <span className="text-xs font-semibold tracking-[0.3em] text-zinc-600 uppercase">ATLETIX</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="text-lg font-extrabold leading-tight text-white drop-shadow">{p.nombre}</h3>
                    </div>
                    <span className="absolute right-3 top-3 rounded-full bg-zinc-800/90 px-3 py-1 text-xs font-semibold text-zinc-200 backdrop-blur-sm">Propio</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">
                        {p.categoria === "power_free" ? "POWER FREE · LIBERADO" : (p.nivel ?? "—")}
                      </span>
                      <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">1 semana</span>
                      {PROXIMAMENTE_IDS.has(p.id) ? <span className="rounded-full bg-amber-950 px-3 py-1 font-semibold text-amber-300">Próximamente</span> : null}
                    </div>
                    {p.objetivo ? <p className="mt-3 text-sm text-zinc-400">{p.objetivo}</p> : null}
                    <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                      {PROXIMAMENTE_IDS.has(p.id) ? (
                        <span className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-400">Próximamente</span>
                      ) : (
                        <>
                          <a
                            href="/alumno/programa"
                            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:bg-zinc-800"
                          >
                            Continuar
                          </a>
                          <UnenrollButton programId={p.id} />
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-6">
          <div>
            <h2 className="text-lg font-bold">Armalo a tu gusto</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Elegí los días y los ejercicios de la biblioteca que más te sirvan.
            </p>
          </div>
          <LinkButton href="/alumno/programas/nuevo" variant="primary">
            + Crear mi programa
          </LinkButton>
        </section>
      )}

      {nuevos.length === 0 && grupos.length === 0 && familiasAsesorias.length === 0 ? (
        <EmptyState
          title="No hay programas disponibles por ahora"
          description="Pronto vas a ver programas abiertos para entrenar. Mientras tanto, podés explorar la activación o crear tu propio programa."
        />
      ) : (
        <div className="flex flex-col gap-8">
          {grupos.map((grupo) => {
            const simples = grupo.familias.filter((f) => f.length === 1).flat();
            const fusionadas = grupo.familias.filter((f) => f.length > 1);
            const heading =
              grupo.familias.length === 1 && fusionadas.length === 1
                ? (FAMILIA_ASESORIAS[fusionadas[0][0].nombre]?.titulo ??
                  fusionadas[0][0].nombre)
                : grupo.label;
            return (
              <section key={grupo.cat}>
                <h2 className="mb-3 text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase">
                  {heading}
                </h2>
                {simples.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {simples.map((p) => {
                      const esMio = miProgramaIds.has(p.id);
                      return (
                        <div
                          key={p.id}
                          className={`group flex flex-col overflow-hidden rounded-2xl border transition ${
                            esMio
                              ? "border-emerald-800/70 bg-emerald-950/20"
                              : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-600"
                          }`}
                        >
                          <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
                            {p.imagen_url ? (
                              <img src={p.imagen_url} alt={p.nombre} className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]" />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950/40">
                                <span className="text-xs font-semibold tracking-[0.3em] text-zinc-600 uppercase">ATLETIX</span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent" />
                            <div className="absolute inset-x-0 bottom-0 p-4">
                              <h3 className="text-lg font-extrabold leading-tight text-white drop-shadow">{p.nombre}</h3>
                            </div>
                            {PROXIMAMENTE_IDS.has(p.id) ? (
                              <span className="absolute right-3 top-3 rounded-full bg-amber-950/90 px-3 py-1 text-xs font-semibold text-amber-300 backdrop-blur-sm">
                                Próximamente
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-1 flex-col p-5">
                            <div className="flex flex-wrap gap-2 text-xs">
                              <span className="rounded-full bg-white px-3 py-1 font-bold text-zinc-950">{p.nivel ?? "—"}</span>
                              <span className="rounded-full border border-zinc-700 px-3 py-1 text-zinc-300">{p.duracion_semanas ?? "?"} semanas</span>
                              {esMio ? <span className="rounded-full bg-emerald-950 px-3 py-1 font-semibold text-emerald-300">Ya estás inscripto</span> : null}
                            </div>
                            {p.objetivo ? <p className="mt-3 text-sm text-zinc-400">{p.objetivo}</p> : null}
                            {p.descripcion ? <p className="mt-1 line-clamp-2 text-sm text-zinc-500">{p.descripcion}</p> : null}
                            <div className="mt-4 flex justify-end">
                              {PROXIMAMENTE_IDS.has(p.id) ? (
                                <span className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-400">Próximamente</span>
                              ) : (
                                <EnrollButton programId={p.id} isCurrent={esMio} />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                {fusionadas.map((fam) => renderFamilia(fam))}
              </section>
            );
          })}
        </div>
      )}

      {familiasAsesorias.length > 0 ? (
        <section className="flex flex-col gap-4">
          <h2 className="text-sm font-bold tracking-[0.2em] text-zinc-500 uppercase">
            Asesorías online
          </h2>
          {familiasAsesorias.map((fam) => renderFamilia(fam))}
        </section>
      ) : null}
    </div>
  );
}