-- Fotos de las actividades: privadas y visibles solo para quien ve la actividad.
-- En `actividades.foto_url` se guarda la ruta dentro del almacén
-- (<usuario>/<archivo>.jpg); la app pide enlaces temporales para enseñarlas.

update storage.buckets
set public = false,
    file_size_limit = 2097152, -- 2 MB: la app las reduce antes de subirlas
    allowed_mime_types = array['image/jpeg']
where id = 'fotos-actividades';

create policy "Subir fotos propias" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'fotos-actividades'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Borrar fotos propias" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'fotos-actividades'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- La consulta a `actividades` pasa por su RLS: solo encuentra las propias y las
-- que cuentan en un grupo común. Se exige que la foto sea de quien hizo la
-- actividad para que nadie vea una ajena apuntando su ruta en una suya.
create policy "Ver fotos propias y las de actividades que puedo ver" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'fotos-actividades'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or exists (
        select 1 from public.actividades a
        where a.foto_url = objects.name
          and a.user_id::text = (storage.foldername(objects.name))[1]
      )
    )
  );
