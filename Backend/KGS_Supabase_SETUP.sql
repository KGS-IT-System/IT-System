-- =====================================================================
-- KGS IT System — Supabase setup (r17: + Google Sheet user · r41: Sheet may also add signing answers)
-- Run in Supabase › SQL Editor › New query.  Safe to run again.
--   STEP 1  (this whole block)  : tables, security (RLS), history
--   STEP 2  (bottom of file)    : give your Supabase user(s) access
-- Never put the secret / service_role key or the database password in the app.
-- =====================================================================

-- ---------- STEP 1: tables ----------
create table if not exists public.kgs_members (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  role       text not null default 'officer' check (role in ('officer','sheet')),   -- officer = people using the app · sheet = the Google Sheet (reads all, adds QR items only)
  created_at timestamptz not null default now()
);

-- one row per record of every module (assets, employees, issues, supportLog, intake, ...)
create table if not exists public.kgs_records (
  coll       text not null check (coll ~ '^[A-Za-z0-9_]{1,40}$'),
  id         text not null check (length(id) between 1 and 80),
  data       jsonb not null default '{}'::jsonb,
  deleted    boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  primary key (coll, id)
);
create index if not exists kgs_records_updated_idx on public.kgs_records (updated_at);

-- every change keeps the previous version (audit trail + recovery)
create table if not exists public.kgs_history (
  hid         bigint generated always as identity primary key,
  coll        text not null,
  id          text not null,
  op          text not null,            -- update | delete | restore
  old_data    jsonb,
  changed_by  uuid,
  changed_at  timestamptz not null default now()
);
create index if not exists kgs_history_doc_idx on public.kgs_history (coll, id, changed_at desc);

-- ---------- helper: is the signed-in user a KGS member? ----------
create or replace function public.kgs_is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.kgs_members m where m.user_id = auth.uid());
$$;
revoke all on function public.kgs_is_member() from public, anon;
grant execute on function public.kgs_is_member() to authenticated;

create or replace function public.kgs_role()
returns text language sql stable security definer set search_path = public as $$
  select m.role from public.kgs_members m where m.user_id = auth.uid();
$$;
revoke all on function public.kgs_role() from public, anon;
grant execute on function public.kgs_role() to authenticated;

-- ---------- server time + who changed it + history ----------
create or replace function public.kgs_touch()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if new.data is not distinct from old.data and new.deleted = old.deleted then
      return null;                                   -- nothing changed: skip (no new timestamp)
    end if;
    insert into public.kgs_history (coll, id, op, old_data, changed_by)
    values (old.coll, old.id,
            case when new.deleted and not old.deleted then 'delete'
                 when old.deleted and not new.deleted then 'restore'
                 else 'update' end,
            old.data, auth.uid());
  end if;
  new.updated_at := clock_timestamp();
  new.updated_by := auth.uid();
  return new;
end $$;
revoke all on function public.kgs_touch() from public, anon, authenticated;

drop trigger if exists kgs_records_touch on public.kgs_records;
create trigger kgs_records_touch before insert or update on public.kgs_records
  for each row execute function public.kgs_touch();

-- ---------- security: only signed-in KGS members; anon key alone sees nothing ----------
alter table public.kgs_members enable row level security;
alter table public.kgs_records enable row level security;
alter table public.kgs_history enable row level security;

drop policy if exists kgs_members_self   on public.kgs_members;
drop policy if exists kgs_records_read   on public.kgs_records;
drop policy if exists kgs_records_insert on public.kgs_records;
drop policy if exists kgs_records_update on public.kgs_records;
drop policy if exists kgs_history_read   on public.kgs_history;

create policy kgs_members_self   on public.kgs_members for select to authenticated using (user_id = auth.uid());
create policy kgs_records_read   on public.kgs_records for select to authenticated using (public.kgs_is_member());
create policy kgs_records_insert on public.kgs_records for insert to authenticated
  with check (public.kgs_role() = 'officer' or (public.kgs_role() = 'sheet' and coll in ('intake', 'signResp')));
create policy kgs_records_update on public.kgs_records for update to authenticated
  using (public.kgs_role() = 'officer') with check (public.kgs_role() = 'officer');
create policy kgs_history_read   on public.kgs_history for select to authenticated using (public.kgs_is_member());
-- no DELETE policy: the app never hard-deletes (it marks deleted = true, history keeps the old data)

revoke all on public.kgs_members, public.kgs_records, public.kgs_history from anon;
revoke all on public.kgs_members, public.kgs_records, public.kgs_history from authenticated;
grant select                 on public.kgs_members to authenticated;
grant select, insert, update on public.kgs_records to authenticated;
grant select                 on public.kgs_history to authenticated;


-- =====================================================================
-- STEP 2 — run AFTER you created the 2 users in Authentication › Users
-- (Add user › Create new user › tick "Auto Confirm User"):
--   • your own e-mail          → role 'officer'  (sign in to the app)
--   • a 2nd e-mail for the Sheet → role 'sheet' (used only inside Google Apps Script)
-- Change the two e-mail addresses, remove the "--" at the start of the 4 lines, then run only those lines.
-- =====================================================================
-- insert into public.kgs_members (user_id, email, role)
-- select id, email, case when email = 'SHEET-EMAIL@example.com' then 'sheet' else 'officer' end
-- from auth.users where email in ('YOUR-EMAIL@example.com', 'SHEET-EMAIL@example.com')
-- on conflict (user_id) do update set role = excluded.role;
--
-- check:  select * from public.kgs_members;
-- data :  select coll, count(*) from public.kgs_records where not deleted group by coll order by 1;
