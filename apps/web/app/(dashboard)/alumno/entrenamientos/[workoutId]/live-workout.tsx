"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button, Field, TextInput } from "@/components/ui";
import { NuevoEjercicioForm } from "@/components/nuevo-ejercicio-form";
import { YouTubeThumb } from "@/components/youtube-thumb";
import {
  CATEGORIAS_BIBLIOTECA_ESPECIALES,
  ordenarCategoriasBiblioteca,
} from "@/lib/levels";
import {
  iniciarCronometroNotificacion,
  detenerCronometroNotificacion,
} from "@/lib/rest-notifications";

type Serie = {
  serie: number;
  reps?: string | null;
  peso?: string | null;
  rir?: number | null;
  descanso?: number | null;
};

type Exercise = {
  id: string;
  exercise_id: string | null;
  athlete_id: string | null;
  orden: number;
  name: string;
  target: {
    series: number | null;
    repeticiones: string | null;
    tiempo: string | null;
    rir: number | null;
    descanso_segundos: number | null;
    peso: string | null;
    tempo: string | null;
    asistencia: string | null;
    notas: string | null;
    video_url: string | null;
    sugerencia_progresion: string | null;
  };
  log: { id: string; series: Serie[]; comentarios: string | null } | null;
};

type Row = { done: boolean; reps: string; peso: string; rir: string; descanso: string };

type DraftData = Record<
  string,
  { rows: Row[]; comentario: string; rondas?: string; descanso?: string }
>;
type Draft = { data: DraftData; updatedAt: string };

const DRAFT_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000;

function initFromExercises(exercises: Exercise[], activationMode = false): DraftData {
  const init: DraftData = {};
  for (const ex of exercises) {
    const fromLog = (ex.log?.series ?? []).map((s) => ({
      done: true,
      reps: s.reps ?? "",
      peso: s.peso ?? "",
      rir: s.rir != null ? String(s.rir) : "",
      descanso: s.descanso != null ? String(s.descanso) : "",
    }));
    if (fromLog.length > 0) {
      init[ex.id] = {
        rows: activationMode ? [fromLog[0] ?? { done: true, reps: "", peso: "", rir: "", descanso: "" }] : fromLog,
        comentario: ex.log?.comentarios ?? "",
      };
    } else {
      const n = activationMode ? 1 : (ex.target.series ?? 1);
      init[ex.id] = {
        rows: Array.from({ length: n }, () => ({
          done: false,
          reps: "",
          peso: "",
          rir: "",
          descanso: "",
        })),
        comentario: "",
      };
    }
  }
  return init;
}

function aplicarDraft(base: DraftData, draft: DraftData): DraftData {
  const next = { ...base };
  for (const [k, v] of Object.entries(draft)) {
    if (v && Array.isArray(v.rows)) {
      next[k] = {
        rows: v.rows,
        comentario: v.comentario ?? "",
        rondas: v.rondas,
        descanso: v.descanso,
      };
    }
  }
  return next;
}

function playBeep(opts?: { fuerte?: boolean; agudo?: boolean }) {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const freqs = opts?.fuerte ? [523.25, 659.25, 783.99] : opts?.agudo ? [1046.5] : [880];
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.type = opts?.fuerte ? "square" : "sine";
      o.frequency.value = f;
      const t0 = ctx.currentTime + i * 0.12;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.exponentialRampToValueAtTime(opts?.fuerte ? 0.5 : 0.25, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + (opts?.fuerte ? 0.35 : 0.12));
      o.start(t0);
      o.stop(t0 + (opts?.fuerte ? 0.36 : 0.13));
    });
  } catch {
    /* sin audio */
  }
}

function formatTimerTime(total: number) {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

// Helper del timer de descanso a nivel módulo (fuera del análisis de hooks).
const REST_KEY = "atletix:rest";

function restEndsAt(seconds: number): number {
  return Date.now() + seconds * 1000;
}

function restRemaining(endsAt: number): number {
  return Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
}

function readStoredRest(): { endsAt: number; remaining: number } | null {
  try {
    // localStorage (y no sessionStorage): si Android/iOS mata la PWA en
    // segundo plano, el descanso igual se recupera al volver.
    const raw = localStorage.getItem(REST_KEY);
    if (!raw) return null;
    const { endsAt } = JSON.parse(raw) as { endsAt?: number };
    if (typeof endsAt !== "number") return null;
    const remaining = restRemaining(endsAt);
    if (remaining <= 0) {
      // El descanso ya terminó mientras la app estaba cerrada.
      localStorage.removeItem(REST_KEY);
      return null;
    }
    return { endsAt, remaining };
  } catch {
    return null;
  }
}

export function LiveWorkout({
  workoutId,
  workoutName,
  athleteId,
  exercises,
  canEdit = false,
  esCombo = false,
  draft = null,
  library = [],
  allowVideoUpload = false,
  activationMode = false,
  initialPickerOpen = false,
}: {
  workoutId: string;
  workoutName: string;
  athleteId: string;
  exercises: Exercise[];
  canEdit?: boolean;
  esCombo?: boolean;
  draft?: Draft | null;
  library?: {
    id: string;
    nombre: string;
    categoria: string | null;
    video_url: string | null;
  }[];
  allowVideoUpload?: boolean;
  activationMode?: boolean;
  initialPickerOpen?: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const draftKey = `atletix:live:${athleteId}:${workoutId}`;
  const hoy = new Date().toISOString().slice(0, 10);

  const supabaseRef = useRef(supabase);
  const draftTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef<DraftData>({});
  const finishedRef = useRef(false);

  const [items, setItems] = useState<Exercise[]>(exercises);
  const [pickerOpen, setPickerOpen] = useState(initialPickerOpen);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialPickerOpen) {
      pickerRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [initialPickerOpen]);

  useEffect(() => {
    const onFocusIn = () => {
      const el = document.activeElement;
      setTyping(
        !!el &&
          (el.tagName === "INPUT" ||
            el.tagName === "TEXTAREA" ||
            el.tagName === "SELECT")
      );
    };
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusIn);
    return () => {
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusIn);
    };
  }, []);

  const [data, setData] = useState<DraftData>(() => {
    const base = initFromExercises(exercises, activationMode);
    const applied = draft ? aplicarDraft(base, draft.data) : base;
    if (activationMode) {
      for (const [k, v] of Object.entries(applied)) {
        if (k === "combo") continue;
        if (v?.rows?.length > 1) applied[k] = { ...v, rows: [v.rows[0]] };
      }
    }
    if (esCombo) {
      applied.combo = {
        rows: [],
        comentario: "",
        rondas: applied.combo?.rondas ?? "",
        descanso: applied.combo?.descanso ?? "",
      };
    } else {
      delete applied.combo;
    }
    return applied;
  });

  useEffect(() => {
    latestRef.current = data;
  }, [data]);

  const guardarEnServidor = useCallback(() => {
    if (finishedRef.current) return;
    void supabaseRef.current
      .from("workout_drafts")
      .upsert(
        {
          athlete_id: athleteId,
          workout_id: workoutId,
          data: latestRef.current,
          fecha: hoy,
        },
        { onConflict: "athlete_id,workout_id" }
      )
      .then(() => undefined);
  }, [athleteId, workoutId, hoy]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          savedAt?: number;
          data?: DraftData;
        };
        const serverTs = draft ? Date.parse(draft.updatedAt) : 0;
        const localTs = parsed?.savedAt ?? 0;
        const fresco = Date.now() - localTs < DRAFT_MAX_AGE_MS;
        if (parsed?.data && fresco && localTs > serverTs) {
          const guardado = parsed.data;
          // Restauramos el borrador una sola vez al montar para no perder
          // lo cargado si el navegador descarta la pestaña.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setData((prev) => {
            const next = aplicarDraft(prev, guardado);
            if (activationMode) {
              for (const [k, v] of Object.entries(next)) {
                if (k === "combo") continue;
                if (v?.rows?.length > 1) next[k] = { ...v, rows: [v.rows[0]] };
              }
            }
            return next;
          });
        } else if (!fresco) {
          localStorage.removeItem(draftKey);
        }
      }
    } catch {
      /* sin borrador */
    }
    setHydrated(true);
  }, [draftKey, draft]);

  useEffect(() => {
    if (!hydrated) return;
    finishedRef.current = false;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({ savedAt: Date.now(), data })
      );
    } catch {
      /* almacenamiento lleno o bloqueado */
    }
    if (draftTimer.current) clearTimeout(draftTimer.current);
    draftTimer.current = setTimeout(guardarEnServidor, 1500);
  }, [data, draftKey, hydrated, guardarEnServidor]);

  useEffect(() => {
    const flush = () => {
      if (draftTimer.current) clearTimeout(draftTimer.current);
      guardarEnServidor();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
    };
    window.addEventListener("pagehide", flush);
    window.addEventListener("beforeunload", flush);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("pagehide", flush);
      window.removeEventListener("beforeunload", flush);
      document.removeEventListener("visibilitychange", onVisibility);
      flush();
    };
  }, [guardarEnServidor]);

  function setRow(exId: string, idx: number, patch: Partial<Row>) {
    setData((d) => {
      const rows = d[exId].rows.map((r, i) => (i === idx ? { ...r, ...patch } : r));
      return { ...d, [exId]: { ...d[exId], rows } };
    });
  }

  function addRow(exId: string) {
    setData((d) => ({
      ...d,
      [exId]: {
        ...d[exId],
        rows: [...d[exId].rows, { done: false, reps: "", peso: "", rir: "", descanso: "" }],
      },
    }));
  }

  function removeRow(exId: string, idx: number) {
    setData((d) => ({
      ...d,
      [exId]: { ...d[exId], rows: d[exId].rows.filter((_, i) => i !== idx) },
    }));
  }

  function setCombo(patch: Partial<{ rondas: string; descanso: string }>) {
    setData((d) => {
      const prev = d.combo ?? { rows: [], comentario: "" };
      return { ...d, combo: { ...prev, ...patch } };
    });
  }

  const categories = useMemo(() => {
    const set = new Set<string>(CATEGORIAS_BIBLIOTECA_ESPECIALES);
    for (const l of library) {
      if (l.categoria && l.categoria.trim()) set.add(l.categoria.trim());
    }
    return ordenarCategoriasBiblioteca(Array.from(set));
  }, [library]);

  const hasFilter = categoryFilter !== "" || search.trim().length > 0;

  const filteredLibrary = useMemo(() => {
    // Sin categoría ni búsqueda no mostramos la biblioteca completa.
    if (!hasFilter) return [];
    const q = search.trim().toLowerCase();
    return library.filter((l) => {
      const matchesName = !q || l.nombre.toLowerCase().includes(q);
      const matchesCat = !categoryFilter || (l.categoria ?? "") === categoryFilter;
      return matchesName && matchesCat;
    });
  }, [library, search, categoryFilter, hasFilter]);

  async function addExercise(lib: {
    id: string;
    nombre: string;
    video_url: string | null;
  }) {
    setError(null);
    const nextOrden = Math.max(0, ...items.map((i) => i.orden)) + 1;
    const { data: creado, error: insErr } = await supabase
      .from("workout_exercises")
      .insert({
        workout_id: workoutId,
        exercise_id: lib.id,
        athlete_id: athleteId,
        orden: nextOrden,
        series: 3,
        descanso_segundos: 90,
      })
      .select("id")
      .single();
    if (insErr || !creado) {
      setError(insErr?.message ?? "No se pudo agregar el ejercicio.");
      return;
    }
    const nuevo: Exercise = {
      id: creado.id,
      exercise_id: lib.id,
      athlete_id: athleteId,
      orden: nextOrden,
      name: lib.nombre,
      target: {
        series: 3,
        repeticiones: null,
        tiempo: null,
        rir: null,
        descanso_segundos: 90,
        peso: null,
        tempo: null,
        asistencia: null,
        notas: null,
        video_url: lib.video_url,
        sugerencia_progresion: null,
      },
      log: null,
    };
    setItems((prev) => [...prev, nuevo]);
    setData((prev) => ({
      ...prev,
      [nuevo.id]: {
        rows: Array.from({ length: 3 }, () => ({
          done: false,
          reps: "",
          peso: "",
          rir: "",
          descanso: "",
        })),
        comentario: "",
      },
    }));
    setSearch("");
    setCategoryFilter("");
    setPickerOpen(false);
  }

  async function handleCreateNew(
    name: string,
    disciplina: string,
    categoria: string,
    dificultad: string
  ) {
    setError(null);
    const { data: creado, error: insErr } = await supabase
      .from("exercises")
      .insert({
        nombre: name.trim(),
        disciplina,
        categoria,
        tipo: disciplina,
        dificultad,
        activo: true,
      })
      .select("id")
      .single();
    if (insErr || !creado) {
      setError(insErr?.message ?? "No se pudo crear el ejercicio.");
      return;
    }
    const nextOrden = Math.max(0, ...items.map((i) => i.orden)) + 1;
    const { data: weRow, error: weErr } = await supabase
      .from("workout_exercises")
      .insert({
        workout_id: workoutId,
        exercise_id: creado.id,
        athlete_id: athleteId,
        orden: nextOrden,
        series: 3,
        descanso_segundos: 90,
      })
      .select("id")
      .single();
    if (weErr || !weRow) {
      setError(weErr?.message ?? "No se pudo agregar el ejercicio.");
      return;
    }
    const nuevo: Exercise = {
      id: weRow.id,
      exercise_id: creado.id,
      athlete_id: athleteId,
      orden: nextOrden,
      name: name.trim(),
      target: {
        series: 3,
        repeticiones: null,
        tiempo: null,
        rir: null,
        descanso_segundos: 90,
        peso: null,
        tempo: null,
        asistencia: null,
        notas: null,
        video_url: null,
        sugerencia_progresion: null,
      },
      log: null,
    };
    setItems((prev) => [...prev, nuevo]);
    setData((prev) => ({
      ...prev,
      [nuevo.id]: {
        rows: Array.from({ length: 3 }, () => ({
          done: false,
          reps: "",
          peso: "",
          rir: "",
          descanso: "",
        })),
        comentario: "",
      },
    }));
    setCreateOpen(false);
  }

  async function removeExercise(exercise: Exercise) {
    setError(null);
    if (exercise.athlete_id === athleteId) {
      const { error: delErr } = await supabase
        .from("workout_exercises")
        .delete()
        .eq("id", exercise.id);
      if (delErr) {
        setError(delErr.message);
        return;
      }
    } else {
      const { error: ovErr } = await supabase
        .from("workout_exercise_overrides")
        .upsert(
          {
            athlete_id: athleteId,
            workout_exercise_id: exercise.id,
            oculto: true,
          },
          { onConflict: "athlete_id,workout_exercise_id" }
        );
      if (ovErr) {
        setError(ovErr.message);
        return;
      }
    }
    setItems((prev) => prev.filter((i) => i.id !== exercise.id));
    setData((prev) => {
      const copy = { ...prev };
      delete copy[exercise.id];
      return copy;
    });
  }

  async function moveExercise(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    [reordered[index], reordered[target]] = [
      reordered[target],
      reordered[index],
    ];
    const conOrden = reordered.map((it, i) => ({ ...it, orden: i + 1 }));
    setItems(conOrden);

    const propios = conOrden
      .filter((it) => it.athlete_id === athleteId)
      .map((it) => ({ id: it.id, orden: it.orden }));

    const overrideRows = conOrden
      .filter((it) => it.athlete_id !== athleteId)
      .map((it) => ({
        athlete_id: athleteId,
        workout_exercise_id: it.id,
        orden: it.orden,
      }));

    await Promise.all([
      propios.length > 0
        ? supabase
            .from("workout_exercises")
            .upsert(propios, { onConflict: "id" })
            .then((r) => r)
        : Promise.resolve({ error: null } as { error: null }),
      overrideRows.length > 0
        ? supabase
            .from("workout_exercise_overrides")
            .upsert(overrideRows, { onConflict: "athlete_id,workout_exercise_id" })
        : Promise.resolve({ error: null } as { error: null }),
    ]);
  }

  const anyDone = useMemo(
    () =>
      Object.values(data).some((g) => g.rows.some((r) => r.done) || g.comentario.trim()),
    [data]
  );

  const [timerRemaining, setTimerRemaining] = useState<number | null>(() => readStoredRest()?.remaining ?? null);
  const [timerRunning, setTimerRunning] = useState<boolean>(() => {
    const stored = readStoredRest();
    return !!stored && stored.remaining > 0;
  });
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const timerEndRef = useRef<number | null>(readStoredRest()?.endsAt ?? null);
  const timerFinishedRef = useRef(false);
  const warned5sRef = useRef(false);

  // Wake Lock: evita que la pantalla se apague durante el descanso,
  // así el cronómetro queda visible sobre la pantalla de bloqueo.
  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release?.().catch(() => {});
    wakeLockRef.current = null;
  }, []);

  const persistRest = useCallback((endsAt: number | null, running: boolean, remaining: number | null) => {
    try {
      if (endsAt === null || remaining === null || !running) {
        localStorage.removeItem(REST_KEY);
      } else {
        localStorage.setItem(REST_KEY, JSON.stringify({ endsAt, remaining }));
      }
    } catch { /* sin storage */ }
  }, []);

  // Al volver de un cierre en segundo plano el aviso del service worker puede
  // haber quedado desincronizado: lo re-sincronizamos con el descanso guardado.
  useEffect(() => {
    const stored = readStoredRest();
    if (stored) void iniciarCronometroNotificacion(stored.remaining);
    else void detenerCronometroNotificacion();
  }, []);

  const notifyRestFinished = useCallback(async () => {
    try {
      if (!("Notification" in window)) return;
      if (Notification.permission === "default") {
        const res = await Notification.requestPermission();
        if (res !== "granted") return;
      }
      if (Notification.permission !== "granted") return;
      // Si la app está en foco, la barra y el beep ya avisan; no duplicar.
      if (document.visibilityState === "visible" && document.hasFocus()) return;
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification("Descanso terminado", {
          body: "A entrenar de nuevo 💪",
          tag: "atletix-rest",
          silent: true,
        });
      } else {
        new Notification("Descanso terminado", {
          body: "A entrenar de nuevo 💪",
          tag: "atletix-rest",
          silent: true,
        });
      }
    } catch { /* sin notificaciones */ }
  }, []);

  const finishRest = useCallback(() => {
    if (timerFinishedRef.current) return;
    timerFinishedRef.current = true;
    releaseWakeLock();
    persistRest(null, false, null);
    playBeep({ fuerte: true });
    notifyRestFinished();
    setTimerRunning(false);
  }, [releaseWakeLock, persistRest, notifyRestFinished]);

  useEffect(() => {
    if (!timerRunning || timerEndRef.current === null) return;
    const tick = () => {
      const end = timerEndRef.current;
      if (end === null) return;
      const next = restRemaining(end);
      setTimerRemaining((prev) => (prev === null || next !== prev ? next : prev));
      if (next === 5 && !warned5sRef.current) {
        warned5sRef.current = true;
        playBeep({ agudo: true });
      } else if (next < 5) {
        warned5sRef.current = true;
      }
      if (next === 0) finishRest();
    };
    tick();
    const id = setInterval(tick, 1000);
    const onVis = () => {
      if (document.visibilityState === "visible") tick();
    };
    const onFocus = () => tick();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onFocus);
    };
  }, [timerRunning, finishRest]);

  useEffect(() => {
    if (timerRemaining === null) return;
    if (timerRunning) {
      if ("wakeLock" in navigator && !wakeLockRef.current) {
        (navigator as Navigator & { wakeLock: { request: (t?: "screen") => Promise<WakeLockSentinel> } })
          .wakeLock
          .request("screen")
          .then((s) => {
            wakeLockRef.current = s;
            s.addEventListener("release", () => {
              wakeLockRef.current = null;
            });
          })
          .catch(() => {});
      }
    } else {
      releaseWakeLock();
    }
  }, [timerRunning, timerRemaining, releaseWakeLock]);

  function startTimer(seconds: number) {
    timerFinishedRef.current = false;
    const endsAt = restEndsAt(seconds);
    timerEndRef.current = endsAt;
    setTimerRemaining(seconds);
    setTimerRunning(true);
    persistRest(endsAt, true, seconds);
    void iniciarCronometroNotificacion(seconds);
  }

  function toggleTimer() {
    if (timerRunning) {
      persistRest(null, false, null);
      setTimerRunning(false);
      void detenerCronometroNotificacion();
    } else if (timerRemaining !== null && timerRemaining > 0) {
      const endsAt = restEndsAt(timerRemaining);
      timerEndRef.current = endsAt;
      setTimerRunning(true);
      persistRest(endsAt, true, timerRemaining);
      void iniciarCronometroNotificacion(timerRemaining);
    }
  }

  function stopTimer() {
    timerFinishedRef.current = false;
    timerEndRef.current = null;
    releaseWakeLock();
    setTimerRunning(false);
    setTimerRemaining(null);
    persistRest(null, false, null);
    void detenerCronometroNotificacion();
  }

  async function handleFinish() {
    setSaving(true);
    setError(null);

    const ids = items.map((e) => e.id);

    await supabase
      .from("workout_logs")
      .delete()
      .eq("athlete_id", athleteId)
      .eq("fecha", hoy)
      .in("workout_exercise_id", ids);

    try {
      for (const ex of items) {
        const g = data[ex.id] ?? { rows: [], comentario: "" };
        const series = g.rows
          .filter((r) => r.done)
          .map((r, i) => ({
            serie: i + 1,
            reps: r.reps.trim() || null,
            peso: r.peso.trim() || null,
            rir: r.rir ? Number(r.rir) : null,
            descanso: r.descanso ? Number(r.descanso) : null,
          }));

        if (series.length === 0 && !g.comentario.trim()) continue;

        const { error } = await supabase.from("workout_logs").insert({
          workout_exercise_id: ex.id,
          athlete_id: athleteId,
          series_data: series,
          comentarios: g.comentario.trim() || null,
          completado: true,
          fecha: hoy,
        });

        if (error) throw error;
      }

      if (esCombo) {
        const comboG = data.combo;
        const { error: cbErr } = await supabase
          .from("workout_combo_logs")
          .upsert(
            {
              workout_id: workoutId,
              athlete_id: athleteId,
              rondas: comboG?.rondas ? Number(comboG.rondas) : null,
              descanso_rondas: comboG?.descanso ? Number(comboG.descanso) : null,
              completado: true,
              fecha: hoy,
            },
            { onConflict: "athlete_id,workout_id,fecha" }
          );
        if (cbErr) throw cbErr;
      }
    } catch (err) {
      setError((err as { message?: string }).message ?? "Error al guardar.");
      setSaving(false);
      return;
    }

    finishedRef.current = true;
    if (draftTimer.current) clearTimeout(draftTimer.current);
    setSaving(false);
    setSaved(true);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* nada */
    }
    await supabase
      .from("workout_drafts")
      .delete()
      .eq("athlete_id", athleteId)
      .eq("workout_id", workoutId);
    setTimeout(() => setSaved(false), 4000);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {esCombo ? (
        <div className="rounded-2xl border border-amber-900/60 bg-amber-950/20 px-5 py-4">
          <p className="text-sm font-bold text-amber-200">
            Combo / circuito · {items.length} ejercicios
          </p>
          <p className="mt-1 text-sm text-amber-300/80">
            Hacé los ejercicios uno atrás de otro. Al terminar, anotá las rondas
            que completaste y el descanso entre rondas.
          </p>
        </div>
      ) : null}
      {canEdit ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-400">
              Ajustá tu rutina mientras entrenás (los cambios son solo para
              vos): reordená con ↑ ↓, quitá o agregá ejercicios de la
              biblioteca, o creá uno nuevo si falta.
            </p>
            <div className="flex flex-wrap gap-3">
              {!createOpen ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setPickerOpen((v) => !v);
                    setSearch("");
                    setCategoryFilter("");
                  }}
                >
                  {pickerOpen ? "Cerrar" : "+ Agregar ejercicio"}
                </Button>
              ) : null}
              {!pickerOpen ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setCreateOpen((v) => !v)}
                >
                  {createOpen ? "← Buscar en la biblioteca" : "+ Crear ejercicio que no existe"}
                </Button>
              ) : null}
            </div>
          </div>
          {createOpen ? (
            <NuevoEjercicioForm
              descripcion="El ejercicio se agrega a la biblioteca compartida y también a esta sesión."
              onCancel={() => setCreateOpen(false)}
              onSave={handleCreateNew}
            />
          ) : null}
          {pickerOpen ? (
            <div ref={pickerRef}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 outline-none transition focus:border-zinc-500 sm:max-w-[240px]"
                >
                  <option value="">Elegí una categoría</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <TextInput
                  autoFocus
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="O buscá por nombre…"
                />
              </div>
              {!hasFilter ? (
                <p className="mt-3 rounded-lg border border-dashed border-zinc-800 px-3 py-4 text-sm text-zinc-500">
                  Elegí una categoría (Power Free, Calistenia en casa,
                  Hipertrofia, Empuje, Tirón…) o escribí un nombre para ver
                  ejercicios.
                </p>
              ) : (
                <ul className="mt-3 flex max-h-72 flex-col gap-1 overflow-y-auto">
                  {filteredLibrary.length === 0 ? (
                    <li className="px-2 py-3 text-sm text-zinc-600">
                      No se encontraron ejercicios con esos filtros. Podés crear
                      uno nuevo con el botón “+ Crear ejercicio que no existe”.
                    </li>
                  ) : (
                    filteredLibrary.map((l) => {
                      const yaEsta = items.some((i) => i.exercise_id === l.id);
                      return (
                        <li key={l.id}>
                          <button
                            type="button"
                            disabled={yaEsta}
                            onClick={() => addExercise(l)}
                            className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-zinc-900 disabled:opacity-40"
                          >
                            <span className="font-medium">{l.nombre}</span>
                            {yaEsta ? (
                              <span className="text-xs text-zinc-500">ya está</span>
                            ) : null}
                          </button>
                        </li>
                      );
                    })
                  )}
                </ul>
              )}
            </div>
          ) : null}
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-zinc-400">
            Esta sesión todavía no tiene ejercicios
          </p>
          {canEdit ? (
            <p className="mt-1 text-sm text-zinc-600">
              Usá “+ Agregar ejercicio” para armar tu rutina.
            </p>
          ) : null}
        </div>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((ex, i) => {
            const g = data[ex.id] ?? { rows: [], comentario: "" };
            return (
              <ExerciseCard
                key={ex.id}
                index={i}
                exercise={ex}
                rows={g.rows}
                onRow={(idx, patch) => setRow(ex.id, idx, patch)}
                onAddRow={() => addRow(ex.id)}
                onRemoveRow={(idx) => removeRow(ex.id, idx)}
                onRestStart={() => startTimer(ex.target.descanso_segundos ?? 90)}
                comentario={g.comentario}
                onComentario={(v) =>
                  setData((d) => ({
                    ...d,
                    [ex.id]: { rows: d[ex.id]?.rows ?? [], comentario: v },
                  }))
                }
                canEdit={canEdit}
                total={items.length}
                onMoveUp={() => moveExercise(i, -1)}
                onMoveDown={() => moveExercise(i, 1)}
                onRemove={() => removeExercise(ex)}
                activationMode={activationMode}
                allowVideoUpload={allowVideoUpload}
                athleteId={athleteId}
              />
            );
          })}
        </ol>
      )}

      {esCombo ? (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5 sm:grid-cols-2">
          <Field label="Rondas completadas">
            <input
              type="number"
              min={0}
              value={data.combo?.rondas ?? ""}
              onChange={(e) => setCombo({ rondas: e.target.value })}
              placeholder="Ej: 3"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-zinc-500"
            />
          </Field>
          <Field label="Descanso entre rondas (min)">
            <input
              type="number"
              min={0}
              value={data.combo?.descanso ?? ""}
              onChange={(e) => setCombo({ descanso: e.target.value })}
              placeholder="Ej: 2"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-zinc-500"
            />
          </Field>
        </div>
      ) : null}

      <div
        className={`${typing ? "relative" : "sticky bottom-4"} flex flex-col gap-3 rounded-2xl border border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur`}
      >
        {!activationMode ? (
          <RestTimerBar
            remaining={timerRemaining}
            running={timerRunning}
            onStart={startTimer}
            onToggle={toggleTimer}
            onStop={stopTimer}
          />
        ) : null}
        <div className={`flex flex-wrap items-center justify-between gap-3 ${activationMode ? "" : "border-t border-zinc-800 pt-3"}`}>
          <div>
            {anyDone ? (
              <p className="text-sm text-zinc-400">
                Vas guardando {workoutName} · marcá cada serie cuando la completes
              </p>
            ) : (
              <p className="text-sm text-zinc-500">
                Marcá las series que vayas completando.
              </p>
            )}
          </div>
          <Button type="button" onClick={handleFinish} disabled={saving || !anyDone}>
            {saving ? "Guardando…" : "Finalizar y guardar ✓"}
          </Button>
        </div>
      </div>

      {saved && (
        <div className="rounded-2xl border border-emerald-800/70 bg-emerald-950/40 px-6 py-4 text-center">
          <p className="font-bold text-emerald-300">
            Entrenamiento guardado ✓
          </p>
          <p className="text-sm text-emerald-400/80">
            Tu entrenador ya puede ver tu registro.
          </p>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

const REST_PRESETS_MIN = [1, 2, 3, 5];

function RestTimerBar({
  remaining,
  running,
  onStart,
  onToggle,
  onStop,
}: {
  remaining: number | null;
  running: boolean;
  onStart: (s: number) => void;
  onToggle: () => void;
  onStop: () => void;
}) {
  const idle = remaining === null;
  const finished = remaining === 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">
          Descanso
        </span>
        {idle ? (
          <span className="text-xs text-zinc-600">
            marcá una serie y arranca solo
          </span>
        ) : (
          <>
            <span
              className={`font-mono text-xl font-black tabular-nums ${
                finished ? "text-emerald-300" : "text-white"
              }`}
            >
              {formatTimerTime(remaining)}
            </span>
            <div className="flex items-center gap-1.5">
              {finished ? (
                <span className="rounded-lg bg-emerald-950 px-2 py-1 text-xs font-bold text-emerald-300">
                  ¡Descanso listo!
                </span>
              ) : (
                <>
                  <Button
                    variant="secondary"
                    type="button"
                    className="px-2.5 py-1 text-xs"
                    onClick={onToggle}
                  >
                    {running ? "Pausa" : "Reanudar"}
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    className="px-2.5 py-1 text-xs"
                    onClick={() => onStart(remaining + 60)}
                  >
                    +1 min
                  </Button>
                </>
              )}
              <button
                onClick={onStop}
                className="rounded-lg px-2 py-1 text-xs text-zinc-500 transition hover:text-red-400"
                title="Detener cronómetro"
              >
                ✕
              </button>
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-zinc-600">Rápido:</span>
        {REST_PRESETS_MIN.map((m) => (
          <button
            key={m}
            onClick={() => onStart(m * 60)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition hover:border-zinc-500 ${
              remaining === m * 60 ? "border-white bg-white text-zinc-950" : "border-zinc-800 text-zinc-300"
            }`}
          >
            {m} min
          </button>
        ))}
      </div>
    </div>
  );
}

function ExerciseCard({
  index,
  exercise,
  rows,
  onRow,
  onAddRow,
  onRemoveRow,
  onRestStart,
  comentario,
  onComentario,
  canEdit = false,
  total = 1,
  onMoveUp,
  onMoveDown,
  onRemove,
  activationMode = false,
  allowVideoUpload = false,
  athleteId,
}: {
  index: number;
  exercise: Exercise;
  rows: Row[];
  onRow: (idx: number, patch: Partial<Row>) => void;
  onAddRow: () => void;
  onRemoveRow: (idx: number) => void;
  onRestStart: () => void;
  comentario: string;
  onComentario: (v: string) => void;
  canEdit?: boolean;
  total?: number;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove?: () => void;
  activationMode?: boolean;
  allowVideoUpload?: boolean;
  athleteId?: string;
}) {
  const t = exercise.target;

  const [confirmRemove, setConfirmRemove] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [videoMsg, setVideoMsg] = useState<string | null>(null);
  const supabase = createClient();

  async function handleVideoUpload(file: File | null) {
    if (!file || !athleteId) return;
    setUploadingVideo(true);
    setVideoMsg(null);
    try {
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `${athleteId}/${exercise.id}/${Date.now()}.${ext || "mp4"}`;
      const { error: upErr } = await supabase.storage.from("videos").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
      });
      if (upErr) throw upErr;
      const { error: insErr } = await supabase.from("videos").insert({
        athlete_id: athleteId,
        workout_exercise_id: exercise.id,
        storage_path: path,
        estado: "pendiente",
      });
      if (insErr) throw insErr;
      setVideoMsg("Video enviado para corrección ✓");
    } catch (e) {
      setVideoMsg((e as { message?: string }).message ?? "No se pudo subir el video.");
    } finally {
      setUploadingVideo(false);
    }
  }

  return (
    <li className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-800 text-xs font-bold text-zinc-300">
          {index + 1}
        </span>
        <h2 className="text-base font-bold uppercase">{exercise.name}</h2>
        {canEdit ? (
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={index === 0}
              title="Subir"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-sm text-zinc-400 transition hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              ↑
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={index === total - 1}
              title="Bajar"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-sm text-zinc-400 transition hover:border-zinc-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
            >
              ↓
            </button>
            {confirmRemove ? (
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onRemove}
                  className="rounded-md bg-red-950 px-2 py-1 text-xs font-semibold text-red-200 transition hover:bg-red-900"
                >
                  Quitar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmRemove(false)}
                  className="rounded-md border border-zinc-800 px-2 py-1 text-xs text-zinc-400 transition hover:border-zinc-600"
                >
                  No
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmRemove(true)}
                title="Quitar ejercicio"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-zinc-800 text-xs text-zinc-500 transition hover:border-red-800 hover:text-red-300"
              >
                ✕
              </button>
            )}
          </div>
        ) : null}
      </div>

      {t.video_url ? (
        <YouTubeThumb
          url={t.video_url}
          title={exercise.name}
          className="mt-2.5 w-full max-w-[240px]"
        />
      ) : null}

      {activationMode ? (
        <div className="mt-3 flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {t.series ? <span className="rounded-md bg-white px-2.5 py-1 font-bold text-zinc-950">{t.series} serie{t.series > 1 ? "s" : ""}</span> : null}
            {t.repeticiones ? <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">{t.repeticiones}</span> : null}
            {t.tiempo ? <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">{t.tiempo}</span> : null}
            {t.descanso_segundos != null ? <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">Desc. {t.descanso_segundos}s</span> : null}
          </div>
          {t.notas ? <p className="whitespace-pre-wrap text-sm text-zinc-400">{t.notas}</p> : null}
          <label className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/40 px-3 py-3">
            <input
              type="checkbox"
              checked={rows[0]?.done ?? false}
              onChange={(e) => onRow(0, { done: e.target.checked })}
              className="h-5 w-5 accent-emerald-500"
            />
            <div>
              <p className="text-sm font-semibold text-zinc-200">Completado</p>
              <p className="text-xs text-zinc-500">Marcá cuando lo hagas</p>
            </div>
          </label>
        </div>
      ) : (
        <>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
            {t.series ? (
              <span className="rounded-md bg-white px-2.5 py-1 font-bold text-zinc-950">
                {t.series}× {t.repeticiones || (t.tiempo ? "" : "—")}
              </span>
            ) : null}
            {t.repeticiones ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">
                {t.repeticiones} reps
              </span>
            ) : null}
            {t.tiempo ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">
                {t.tiempo}
              </span>
            ) : null}
            {t.rir != null ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-300">
                RIR {t.rir}
              </span>
            ) : null}
            {t.peso ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 font-semibold text-zinc-300">
                {t.peso}
              </span>
            ) : null}
            {t.tempo ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-400">
                Tempo {t.tempo}
              </span>
            ) : null}
            {t.asistencia ? (
              <span className="rounded-md border border-zinc-700 px-2.5 py-1 text-zinc-400">
                Asistencia: {t.asistencia}
              </span>
            ) : null}
          </div>

          {t.sugerencia_progresion ? (
            <p className="mt-2.5 rounded-lg border border-amber-800/70 bg-amber-950/40 px-3 py-2.5 text-sm text-amber-200">
              <span className="font-bold">Sugerencia de tu entrenador:</span>{" "}
              {t.sugerencia_progresion}
            </p>
          ) : null}

          {t.notas ? (
            <p className="mt-2.5 text-sm text-zinc-400">
              <span className="font-semibold text-zinc-300">Notas:</span> {t.notas}
            </p>
          ) : null}

          <div className="mt-3.5 flex flex-col gap-2">
            <div className="grid grid-cols-[2rem_minmax(5rem,1.2fr)_4rem_3rem_3.5rem] items-center gap-2 rounded-t-xl border border-zinc-800 bg-zinc-950/60 px-2 py-1.5 text-[11px] font-semibold text-zinc-500">
              <span>✓</span>
              <span>Reps / Tiempo</span>
              <span>Peso</span>
              <span>RIR</span>
              <span className="text-right">Desc. (min)</span>
            </div>
            {rows.map((r, idx) => (
              <div
                key={idx}
                className={`grid grid-cols-[2rem_minmax(5rem,1.2fr)_4rem_3rem_3.5rem] items-center gap-2 rounded-xl border px-2 py-1.5 ${
                  r.done
                    ? "border-emerald-800/70 bg-emerald-950/30"
                    : "border-zinc-800 bg-zinc-950/40"
                }`}
              >
                <input
                  type="checkbox"
                  checked={r.done}
                  onChange={(e) => {
                    onRow(idx, { done: e.target.checked });
                    if (e.target.checked) onRestStart();
                  }}
                  className="h-4 w-4 accent-emerald-500"
                />
                <input
                  value={r.reps}
                  onChange={(e) => onRow(idx, { reps: e.target.value })}
                  placeholder={t.repeticiones || "—"}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-2 text-base text-zinc-100 outline-none focus:border-zinc-500"
                />
                <div className="flex items-center gap-1">
                  <input
                    value={r.peso}
                    onChange={(e) => onRow(idx, { peso: e.target.value })}
                    placeholder={t.peso || "0"}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-zinc-500"
                  />
                </div>
                <input
                  type="number"
                  value={r.rir}
                  onChange={(e) => onRow(idx, { rir: e.target.value })}
                  placeholder={t.rir != null ? String(t.rir) : "0"}
                  className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-zinc-500"
                />
                <div className="flex items-center justify-end gap-1">
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={r.descanso}
                    onChange={(e) => onRow(idx, { descanso: e.target.value })}
                    placeholder="2"
                    className="w-14 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1.5 text-sm text-zinc-100 outline-none focus:border-zinc-500"
                  />
                  <button
                    onClick={() => onRemoveRow(idx)}
                    className="text-xs text-zinc-600 transition hover:text-red-400"
                    title="Eliminar serie"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={onAddRow}
              className="w-fit rounded-md border border-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
            >
              + Agregar serie
            </button>
          </div>

          <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
            <input
              value={comentario}
              onChange={(e) => onComentario(e.target.value)}
              placeholder="Comentario de la sesión (opcional)"
              className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-100 outline-none focus:border-zinc-500 sm:max-w-md"
            />
          </div>
        </>
      )}

      {allowVideoUpload ? (
        <div className="mt-3.5 rounded-xl border border-zinc-800 bg-zinc-950/40 p-3">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-400">Video para corrección</p>
          <p className="mt-1 text-xs text-zinc-500">Grabá o subí un video del ejercicio para que lo revisen.</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className={`inline-flex cursor-pointer rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-200 transition hover:border-zinc-500 ${uploadingVideo ? 'opacity-50 pointer-events-none' : ''}`}>
              {uploadingVideo ? 'Subiendo…' : 'Grabar / Subir video'}
              <input
                type="file"
                accept="video/*"
                capture="environment"
                className="hidden"
                disabled={uploadingVideo}
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  void handleVideoUpload(f);
                  e.currentTarget.value = '';
                }}
              />
            </label>
            {videoMsg ? <span className="text-xs text-zinc-400">{videoMsg}</span> : null}
          </div>
        </div>
      ) : null}
    </li>
  );
}
