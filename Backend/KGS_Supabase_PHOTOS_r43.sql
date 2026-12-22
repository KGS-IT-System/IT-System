-- =====================================================================
-- KGS IT System — r43 photo storage (run ONCE in Supabase › SQL Editor › New query › Run)
-- What it does:
--   1. Creates a PRIVATE storage bucket "kgs-photos" for full-size photo evidence
--      (max 2 MB per file; WebP / JPEG / PNG only). Nobody can open it without signing in.
--   2. Lets app users ("officer" in kgs_members) view, add and replace photos in that bucket.
--      Nobody can delete photos (evidence is kept). The Google Sheet user ("sheet") has no access.
-- Needs KGS_Supabase_SETUP.sql to have been run before (uses public.kgs_role()).
-- Safe to run again.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('kgs-photos', 'kgs-photos', false, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
  set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists kgs_photos_read   on storage.objects;
drop policy if exists kgs_photos_insert on storage.objects;
drop policy if exists kgs_photos_update on storage.objects;

create policy kgs_photos_read on storage.objects for select to authenticated
  using (bucket_id = 'kgs-photos' and public.kgs_role() = 'officer');
create policy kgs_photos_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'kgs-photos' and public.kgs_role() = 'officer');
create policy kgs_photos_update on storage.objects for update to authenticated
  using (bucket_id = 'kgs-photos' and public.kgs_role() = 'officer')
  with check (bucket_id = 'kgs-photos' and public.kgs_role() = 'officer');

-- check: should show 1 row (kgs-photos, public = false) and 3 policies
select id, public, file_size_limit from storage.buckets where id = 'kgs-photos';
select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname like 'kgs_photos_%';
