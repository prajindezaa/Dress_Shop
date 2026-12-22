-- ============================================================================
-- Sunday Fit — Common Rules: Profiles Role, is_admin(), & Activity Log
-- Safe to re-run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Ensure public.profiles has role column supporting customer, admin, owner
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check check (role in ('customer', 'admin', 'owner'));

-- 2. Create public.is_admin() returning true for admin and owner
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'owner')
  );
$$;

-- 3. Create public.activity_log with entity & entity_id columns
create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.activity_log
  add column if not exists entity text,
  add column if not exists entity_id text;

-- 4. Enable RLS on activity_log: admin read only; inserts via server/service-role
alter table public.activity_log enable row level security;

drop policy if exists "Admins manage activity_log" on public.activity_log;
drop policy if exists "Admins can read activity_log" on public.activity_log;
create policy "Admins can read activity_log" on public.activity_log
  for select using (public.is_admin());

-- 5. Verification query
select 'activity_log_columns' as check_name, count(*) as col_count
from information_schema.columns
where table_schema = 'public' and table_name = 'activity_log';
