-- ============================================================================
-- Sunday Fit — Newsletter Subscribers & Tracking Enhancements (Safe to re-run)
-- ============================================================================

-- 1. Extend public.newsletter
alter table public.newsletter
  add column if not exists status text not null default 'active' check (status in ('active', 'unsubscribed')),
  add column if not exists source text default 'footer',
  add column if not exists unsubscribed_at timestamptz;

create unique index if not exists idx_newsletter_lower_email on public.newsletter (lower(email));

-- 2. RLS on newsletter: public insert only; admin read/update/delete
alter table public.newsletter enable row level security;

drop policy if exists "Anyone can subscribe newsletter" on public.newsletter;
create policy "Anyone can subscribe newsletter" on public.newsletter
  for insert with check (true);

drop policy if exists "Admins manage newsletter" on public.newsletter;
create policy "Admins manage newsletter" on public.newsletter
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. Verification
select 'newsletter' as table_name, count(*) as row_count from public.newsletter;
