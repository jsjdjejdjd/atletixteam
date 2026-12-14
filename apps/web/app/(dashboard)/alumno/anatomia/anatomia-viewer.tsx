"use client";

import { createElement, useEffect, useMemo, useState, type ElementType } from "react";

export type ExerciseItem = {
  id: string;
  nombre: string;
  muscle_group: string | null;
  musculos_primarios: string[] | null;
  musculos_secundarios: string[] | null;
  categoria: string | null;
  video_url: string | null;
  disciplina: string | null;
};

type MuscleGroup = {
  id: string;
  label: string;
  keywords: string[];
  hotspot?: { position: string; normal: string };
};

const GROUPS: MuscleGroup[] = [
  { id: "pecho", label: "Pecho", keywords: ["pecho", "pectoral", "pectorales"], hotspot: { position: "0m 1.32m 0.11m", normal: "0m 0m 1m" } },
  { id: "espalda", label: "Espalda / Dorsales", keywords: ["espalda", "dorsal", "dorsales", "romboides", "trapecio"], hotspot: { position: "0m 1.28m -0.10m", normal: "0m 0m -1m" } },
  { id: "hombros", label: "Hombros", keywords: ["hombro", "hombros", "deltoides"], hotspot: { position: "0.22m 1.42m 0.02m", normal: "1m 0m 0m" } },
  { id: "biceps", label: "Bíceps", keywords: ["bicep", "bíceps", "biceps", "braquial"], hotspot: { position: "0.28m 1.18m 0.04m", normal: "1m 0m 0m" } },
  { id: "triceps", label: "Tríceps", keywords: ["tricep", "tríceps", "triceps"], hotspot: { position: "0.28m 1.18m -0.05m", normal: "1m 0m -0.2m" } },
  { id: "antebrazos", label: "Antebrazos / Agarre", keywords: ["antebrazo", "antebrazos", "agarre", "flexores de muñeca", "extensores"], hotspot: { position: "0.32m 0.95m 0.02m", normal: "1m 0m 0m" } },
  { id: "core", label: "Core / Abdomen", keywords: ["core", "abdominal", "abdomen", "oblicuo", "lumbar", "serrato"], hotspot: { position: "0m 1.05m 0.10m", normal: "0m 0m 1m" } },
  { id: "gluteos", label: "Glúteos", keywords: ["gluteo", "glúteo", "gluteos", "glúteos"], hotspot: { position: "0m 0.92m -0.10m", normal: "0m 0m -1m" } },
  { id: "cuadriceps", label: "Cuádriceps", keywords: ["cuadricep", "cuádricep", "cuadriceps", "cuádriceps"], hotspot: { position: "0.11m 0.68m 0.09m", normal: "0m 0m 1m" } },
  { id: "isquios", label: "Isquiotibiales", keywords: ["isquio", "isquiotibial", "isquiotibiales", "femoral"], hotspot: { position: "0.11m 0.68m -0.08m", normal: "0m 0m -1m" } },
  { id: "pantorrillas", label: "Pantorrillas", keywords: ["pantorrilla", "pantorrillas", "gemelo", "gemelos", "soleo", "sóleo"], hotspot: { position: "0.10m 0.33m -0.07m", normal: "0m 0m -1m" } },
];

const MODEL_URL = "/models/muscular-system.glb";
const MODEL_FALLBACK_URL = "https://www.innerscene.com/api/library/full-body-muscular-system-superficial-layer-8e9b43f6/download";

function norm(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function matchesGroup(ex: ExerciseItem, g: MuscleGroup) {
  const haystack = norm([
    ex.muscle_group ?? "",
    ex.categoria ?? "",
    ex.nombre ?? "",
    ...(ex.musculos_primarios ?? []),
    ...(ex.musculos_secundarios ?? []),
  ].join(" "));
  return g.keywords.some((k) => haystack.includes(norm(k)));
}

/* model-viewer is a web component loaded at runtime */
const ModelViewer = "model-viewer" as unknown as ElementType;

type ModelViewerElement = HTMLElement & { __atxBound?: boolean };

export function AnatomiaViewer({ exercises }: { exercises: ExerciseItem[] }) {
  const [selected, setSelected] = useState<string>("pecho");
  // El modelo 3D (~1 MB comprimido) no se descarga ni se inicializa WebGL
  // hasta que la persona lo pide. Así entrar a Anatomía en un celular es
  // instantáneo y no se congela la app.
  const [want3d, setWant3d] = useState(false);
  const [intento, setIntento] = useState(0);
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [src, setSrc] = useState(MODEL_URL);

  useEffect(() => {
    if (!want3d) return;
    if (customElements.get("model-viewer")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- el web component solo existe en el cliente
      setReady(true);
      return;
    }
    setLoadError(null);
    const s = document.createElement("script");
    s.type = "module";
    s.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js";
    s.onload = () => setReady(true);
    s.onerror = () => {
      s.remove();
      setReady(false);
      setLoadError("No se pudo cargar el visor 3D.");
    };
    document.head.appendChild(s);
    return () => {
      s.onload = null;
      s.onerror = null;
      s.remove();
    };
  }, [want3d, intento]);

  const active = GROUPS.find((g) => g.id === selected) ?? GROUPS[0];
  const related = useMemo(() => exercises.filter((ex) => matchesGroup(ex, active)).slice(0, 24), [exercises, active]);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/40">
        <div className="border-b border-zinc-800 px-4 py-3">
          <p className="text-sm font-semibold text-zinc-200">Modelo 3D</p>
          <p className="text-xs text-zinc-400">Rotá, hacé zoom y tocá un grupo muscular.</p>
        </div>
        <div className="relative h-[420px] bg-gradient-to-b from-zinc-950 to-zinc-900 sm:h-[520px]">
          {loadError ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-zinc-400">
              <p>{loadError}</p>
              <p className="text-xs text-zinc-400">Verificá tu conexión o recargá la página.</p>
              <button
                type="button"
                onClick={() => {
                  setSrc(MODEL_URL);
                  setIntento((n) => n + 1);
                }}
                className="rounded-full border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]"
              >
                Reintentar
              </button>
            </div>
          ) : !want3d ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
              <p className="text-sm font-semibold text-zinc-200">Modelo muscular en 3D</p>
              <p className="max-w-xs text-xs leading-relaxed text-zinc-400">
                Se descarga solo si lo pedís. El resto de la página funciona
                igual sin cargarlo.
              </p>
              <button
                type="button"
                onClick={() => setWant3d(true)}
                className="mt-1 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-zinc-950 transition hover:bg-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              >
                Cargar modelo 3D
              </button>
            </div>
          ) : ready ? (
            createElement(
              ModelViewer,
              {
                src,
                alt: "Modelo anatómico muscular 3D",
                "camera-controls": true,
                "touch-action": "pan-y",
                "shadow-intensity": "0.7",
                exposure: "0.9",
                "camera-orbit": "0deg 75deg 2.8m",
                "min-camera-orbit": "auto auto 1.8m",
                "max-camera-orbit": "auto auto 4m",
                loading: "lazy",
                reveal: "auto",
                style: { width: "100%", height: "100%", background: "transparent" },
                ref: (el: ModelViewerElement | null) => {
                  if (!el || el.__atxBound) return;
                  el.__atxBound = true;
                  el.addEventListener("error", () => {
                    if (src !== MODEL_FALLBACK_URL) setSrc(MODEL_FALLBACK_URL);
                    else setLoadError("No se pudo cargar el modelo 3D.");
                  });
                },
              },
              GROUPS.map((g) => g.hotspot ? (
                <button
                  key={g.id}
                  slot={`hotspot-${g.id}`}
                  data-position={g.hotspot.position}
                  data-normal={g.hotspot.normal}
                  data-visibility-attribute="visible"
                  onClick={() => setSelected(g.id)}
                  aria-pressed={selected === g.id}
                  className={`rounded-full border px-2 py-1 text-[10px] font-bold backdrop-blur transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] ${
                    selected === g.id
                      ? "border-lime-400 bg-lime-400 text-zinc-950"
                      : "border-zinc-600 bg-zinc-950/80 text-zinc-200 hover:border-lime-400 hover:text-lime-300"
                  }`}
                >
                  {g.label}
                </button>
              ) : null)
            )
          ) : (
            <div role="status" className="flex h-full items-center justify-center text-sm text-zinc-400">
              Cargando visor 3D…
            </div>
          )}
        </div>
        <div className="border-t border-zinc-800 px-4 py-3 text-[11px] text-zinc-400">
          Modelo: “Full-body muscular system - superficial layer” por Innerscene, <a className="rounded underline hover:text-zinc-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]" href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0</a>. Uso educativo/visual, no reemplaza asesoramiento médico.
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
        <div>
          <p className="text-sm font-semibold text-zinc-200">Grupos musculares</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {GROUPS.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelected(g.id)}
                aria-pressed={selected === g.id}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f] ${
                  selected === g.id ? "bg-lime-400 text-zinc-950" : "border border-zinc-700 text-zinc-300 hover:border-zinc-500"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-zinc-200">{active.label}</p>
          <p className="mt-1 text-xs text-zinc-400">{related.length} ejercicio{related.length === 1 ? "" : "s"} relacionado{related.length === 1 ? "" : "s"} en ATLETIX.</p>
        </div>

        <div className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1 sm:max-h-[520px]">
          {related.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-800 p-4 text-sm text-zinc-400">
              No encontré ejercicios cargados para este grupo todavía.
            </div>
          ) : related.map((ex) => (
            <div key={ex.id} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-3">
              <p className="text-sm font-semibold text-zinc-100">{ex.nombre}</p>
              <p className="mt-1 text-xs text-zinc-400">
                {[ex.muscle_group, ex.categoria, ex.disciplina].filter(Boolean).join(" · ") || "Ejercicio"}
              </p>
              {ex.video_url ? (
                <a href={ex.video_url} target="_blank" rel="noreferrer" className="mt-2 inline-block rounded text-xs font-semibold text-lime-300 hover:text-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff5a1f]">
                  Ver video →
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
