-- =====================================================================
-- KGS IT System — r41 signing links (run ONCE in Supabase › SQL Editor › New query › Run)
-- What it changes: the Google Sheet user ("sheet") may now ADD signing answers (collection signResp)
-- as well as QR support requests (intake). It still cannot change or delete anything.
-- People using the app ("officer") are not affected. Safe to run again.
-- =====================================================================
drop policy if exists kgs_records_insert on public.kgs_records;
create policy kgs_records_insert on public.kgs_records for insert to authenticated
  with check (public.kgs_role() = 'officer' or (public.kgs_role() = 'sheet' and coll in ('intake', 'signResp')));

-- check: should show 1 row with "intake", "signResp"
select policyname, with_check from pg_policies where tablename = 'kgs_records' and policyname = 'kgs_records_insert';
