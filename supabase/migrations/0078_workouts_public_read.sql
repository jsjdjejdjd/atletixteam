-- Permite leer workouts/semanas/ejercicios de programas activos para usuarios autenticados.
-- Necesario para programas públicos/abiertos (ej. Activación) que se pueden ver sin estar inscriptos en athlete_programs.

drop policy if exists "workouts_select_active_program" on public.workouts;
create policy "workouts_select_active_program"
  on public.workouts for select
  to authenticated
  using (
    exists (
      select 1
      from public.weeks w
      join public.programs p on p.id = w.program_id
      where w.id = week_id and p.activo = true
    )
  );

drop policy if exists "weeks_select_active_program" on public.weeks;
create policy "weeks_select_active_program"
  on public.weeks for select
  to authenticated
  using (
    exists (
      select 1
      from public.programs p
      where p.id = program_id and p.activo = true
    )
  );

drop policy if exists "workout_exercises_select_active_program" on public.workout_exercises;
create policy "workout_exercises_select_active_program"
  on public.workout_exercises for select
  to authenticated
  using (
    exists (
      select 1
      from public.workouts wo
      join public.weeks w on w.id = wo.week_id
      join public.programs p on p.id = w.program_id
      where wo.id = workout_id and p.activo = true
    )
  );
