-- ============================================================================
-- Sunday Fit — Fix Orders, Customers, Analytics & Admin RLS (Idempotent)
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create customers table (populated automatically from orders)
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text not null,
  total_orders integer not null default 0,
  total_spent_inr integer not null default 0,
  last_order_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (phone)
);

-- 2. Enable RLS on customers
alter table public.customers enable row level security;

-- 3. Ensure public.is_admin() checks profiles.role = 'admin'
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 4. Admin-only read/write policy on customers
drop policy if exists "Admins manage customers" on public.customers;
create policy "Admins manage customers" on public.customers
  for all using (public.is_admin()) with check (public.is_admin());

-- 5. Trigger function to upsert customer on every new order
create or replace function public.sync_customer_from_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.customers (full_name, phone, email, total_orders, total_spent_inr, last_order_at)
  values (new.customer_name, new.customer_phone, new.customer_email, 1, new.total_inr, new.created_at)
  on conflict (phone) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    total_orders = public.customers.total_orders + 1,
    total_spent_inr = public.customers.total_spent_inr + excluded.total_spent_inr,
    last_order_at = greatest(public.customers.last_order_at, excluded.last_order_at);
  return new;
end;
$$;

-- 6. Attach trigger to public.orders
drop trigger if exists trg_sync_customer_from_order on public.orders;
create trigger trg_sync_customer_from_order
  after insert on public.orders
  for each row execute function public.sync_customer_from_order();

-- 7. Backfill customers from any existing orders
insert into public.customers (full_name, phone, email, total_orders, total_spent_inr, last_order_at)
select
  max(customer_name),
  customer_phone,
  max(customer_email),
  count(*)::integer,
  coalesce(sum(total_inr), 0)::integer,
  max(created_at)
from public.orders
group by customer_phone
on conflict (phone) do update set
  total_orders = excluded.total_orders,
  total_spent_inr = excluded.total_spent_inr,
  last_order_at = excluded.last_order_at;

-- 8. Seed Navy and Olive variants for all existing products so checkout never fails on colour
insert into public.product_variants (product_id, size, color, stock)
select p.id, pv.size, c.color, 15
from public.products p
join public.product_variants pv on pv.product_id = p.id
cross join (values ('Navy'), ('Olive')) as c(color)
on conflict (product_id, size, color) do nothing;

-- 9. Promote prajindezaa142@gmail.com to admin in public.profiles
insert into public.profiles (id, full_name, role)
select id, coalesce(raw_user_meta_data->>'full_name', 'Admin'), 'admin'
from auth.users
where lower(email) = 'prajindezaa142@gmail.com'
on conflict (id) do update set role = 'admin';

-- 10. Verification queries (check counts after running)
select 'products' as table_name, count(*) as row_count from public.products
union all
select 'product_variants', count(*) from public.product_variants
union all
select 'orders', count(*) from public.orders
union all
select 'customers', count(*) from public.customers
union all
select 'admin_profiles', count(*) from public.profiles where role = 'admin';
