-- Imagen de portada para programas (elemento/habilidad a desbloquear)
alter table public.programs
  add column if not exists imagen_url text;
