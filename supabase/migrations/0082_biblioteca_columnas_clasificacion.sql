-- ============================================================
-- 0082 — Columnas de clasificación de la biblioteca de ejercicios
-- ------------------------------------------------------------
-- La web (biblioteca del entrenador, alta de ejercicios y buscador del
-- editor de programas) usa columnas de clasificación que todavía NO
-- existen en la base de producción: disciplina, subcategoria, tipo,
-- musculos, etc.
--
-- Esta migración es ADITIVA e IDEMPOTENTE: agrega solo las columnas que
-- faltan, sin tocar ni borrar datos. Se puede correr más de una vez.
--
-- Después de correrla:
--   · La biblioteca muestra las pestañas Calistenia / Musculación /
--     Accesorios Calistenia y los filtros por subcategoría, músculo, etc.
--   · Los ejercicios que ya existían quedan con disciplina NULL, así que
--     aparecen en la pestaña "Sin clasificar" (y en "Todas") hasta que se
--     les asigne una disciplina.
--
-- Pegar en: Supabase -> SQL Editor -> Run
-- ============================================================

begin;

alter table public.exercises
  add column if not exists nombre_en              text,
  add column if not exists aliases                text,
  add column if not exists disciplina             text,
  add column if not exists subcategoria           text,
  add column if not exists tipo                   text,
  add column if not exists tipo_ejercicio         text,
  add column if not exists tipo_resistencia       text,
  add column if not exists patron                 text,
  add column if not exists musculos_primarios     text[],
  add column if not exists musculos_secundarios   text[],
  add column if not exists musculos_estabilizadores text[],
  add column if not exists objetivo               text,
  add column if not exists unilateral             boolean not null default false,
  add column if not exists movement_type          text,
  add column if not exists skill                  text,
  add column if not exists muscle_group           text,
  add column if not exists estado_clasificacion   text not null default 'clasificado',
  add column if not exists duplicado_de           uuid references public.exercises (id) on delete set null,
  add column if not exists cadena_cinetica        text,
  add column if not exists series_sugeridas       smallint,
  add column if not exists reps_sugeridas         text,
  add column if not exists descanso_seg           smallint,
  add column if not exists rir_sugerido           smallint,
  add column if not exists errores_comunes        text,
  add column if not exists precauciones           text,
  add column if not exists criterio_progresion    text,
  add column if not exists regresion              text,
  add column if not exists variantes              text[],
  add column if not exists sustitutos             text[];

create index if not exists idx_exercises_disciplina
  on public.exercises (disciplina);

commit;
