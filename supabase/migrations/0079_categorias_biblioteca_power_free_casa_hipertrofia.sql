-- ============================================================
-- ATLETIX · CATEGORÍAS DE BIBLIOTECA
-- ------------------------------------------------------------
-- Agrega tres categorías transversales para ordenar la biblioteca:
--   · Power Free
--   · Calistenia en casa
--   · Hipertrofia
--
-- Además las usa para reclasificar los ejercicios que ya pertenecen a
-- cada línea de trabajo:
--   · Calistenia en casa  -> ejercicios del programa "Calistenia desde casa".
--   · Power Free          -> ejercicios de los programas Power Free /
--                            Calistenia 1-2-3 / Street Lifting.
--   · Hipertrofia         -> accesorios de Calistenia con objetivo Hipertrofia.
--
-- La categoría anterior queda guardada en `categoria_anterior` para poder
-- revertir el cambio. Este script es idempotente: se puede correr más de una vez.
--
-- Pegar en: Supabase -> SQL Editor -> Run
-- ============================================================

begin;

-- 1) CATEGORÍAS PERMITIDAS
alter table public.exercises drop constraint if exists exercises_categoria_check;
alter table public.exercises add constraint exercises_categoria_check
  check (categoria in (
    -- Calistenia (movimiento)
    'Empuje', 'Tirón', 'Core', 'Piernas', 'Skills', 'Dinámicos', 'Agarre',
    -- Calistenia (históricas, por compatibilidad)
    'Planche', 'Front Lever', 'Muscle Up', 'Handstand', 'Street Lifting',
    'Movilidad', 'Prehabilitación',
    -- Musculación
    'Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Antebrazos',
    'Cuádriceps', 'Isquiotibiales', 'Glúteos', 'Aductores', 'Abductores',
    'Pantorrillas', 'Tibial anterior', 'Cuerpo completo', 'Accesorios',
    'Prehabilitación y core',
    -- Nuevas categorías transversales
    'Power Free', 'Calistenia en casa', 'Hipertrofia'
  ));

-- 2) BACKUP DE LA CATEGORÍA ANTERIOR (solo disciplinas que tocamos)
alter table public.exercises
  add column if not exists categoria_anterior text;

update public.exercises
set categoria_anterior = categoria
where categoria_anterior is null
  and disciplina in ('Calistenia', 'Accesorios Calistenia');

-- 3) CALISTENIA EN CASA
-- Ejercicios que forman parte del programa "Calistenia desde casa".
update public.exercises e
set categoria = 'Calistenia en casa'
where e.id in (
  select distinct we.exercise_id
  from public.workout_exercises we
  join public.workouts w on w.id = we.workout_id
  join public.weeks wk on wk.id = w.week_id
  where wk.program_id = 'e5a45fb4-c12e-4962-9515-7b28afb34f6d'
    and we.exercise_id is not null
);

-- 4) POWER FREE
-- Ejercicios usados en los programas de Power Free / Calistenia 1-2-3 /
-- Street Lifting. No pisa los que ya quedaron como "Calistenia en casa".
update public.exercises e
set categoria = 'Power Free'
where e.id in (
  select distinct we.exercise_id
  from public.workout_exercises we
  join public.workouts w on w.id = we.workout_id
  join public.weeks wk on wk.id = w.week_id
  join public.programs p on p.id = wk.program_id
  where we.exercise_id is not null
    and (
      p.categoria = 'power_free'
      or lower(btrim(p.nombre)) in (
        'calistenia 1', 'calistenia 2', 'calistenia 3', 'street lifting'
      )
    )
)
and e.categoria <> 'Calistenia en casa';

-- 5) HIPERTROFIA
-- Accesorios de Calistenia cuyo objetivo principal es la hipertrofia.
-- La subcategoría (grupo muscular) se conserva intacta.
update public.exercises
set categoria = 'Hipertrofia'
where disciplina = 'Accesorios Calistenia'
  and objetivo = 'Hipertrofia'
  and categoria not in ('Calistenia en casa', 'Power Free');

commit;

-- 6) VERIFICACIÓN
select 'CATEGORIAS BIBLIOTECA OK' as estado,
  (select count(*) from public.exercises where categoria = 'Power Free') as power_free,
  (select count(*) from public.exercises where categoria = 'Calistenia en casa') as calistenia_en_casa,
  (select count(*) from public.exercises where categoria = 'Hipertrofia') as hipertrofia,
  (select count(*) from public.exercises where categoria_anterior is not null) as con_backup;
