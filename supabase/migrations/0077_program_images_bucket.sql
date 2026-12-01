-- ============================================================
-- ATLETIX · Imágenes de portada de programas
-- Bucket público para lectura, escritura solo admin.
-- Ejecutar en Supabase → SQL Editor → Run
-- ============================================================

-- 1) Bucket público
insert into storage.buckets (id, name, public)
values ('program-images', 'program-images', true)
on conflict (id) do update set public = true;

-- 2) Lectura pública (cualquiera puede ver portadas)
drop policy if exists "storage_program_images_select_public" on storage.objects;
create policy "storage_program_images_select_public" on storage.objects
  for select
  using (bucket_id = 'program-images');

-- 3) Escritura solo admin
drop policy if exists "storage_program_images_insert_admin" on storage.objects;
create policy "storage_program_images_insert_admin" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'program-images'
    and public.is_admin()
  );

drop policy if exists "storage_program_images_update_admin" on storage.objects;
create policy "storage_program_images_update_admin" on storage.objects
  for update to authenticated
  using (bucket_id = 'program-images' and public.is_admin())
  with check (bucket_id = 'program-images' and public.is_admin());

drop policy if exists "storage_program_images_delete_admin" on storage.objects;
create policy "storage_program_images_delete_admin" on storage.objects
  for delete to authenticated
  using (bucket_id = 'program-images' and public.is_admin());

-- Verificación
select '0077 OK' as estado,
  (select count(*) from storage.buckets where id = 'program-images') as bucket_program_images,
  (select count(*) from information_schema.columns
   where table_schema='public' and table_name='programs' and column_name='imagen_url') as col_imagen_url;
