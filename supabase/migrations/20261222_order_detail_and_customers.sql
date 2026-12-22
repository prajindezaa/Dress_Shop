-- ============================================================================
-- Sunday Fit — Order Notes, Customer Addresses & Order-Customer Link
-- Safe to re-run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Order Notes table
create table if not exists public.order_notes (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  note text not null,
  created_at timestamptz not null default now()
);

alter table public.order_notes enable row level security;

drop policy if exists "Admins manage order_notes" on public.order_notes;
create policy "Admins manage order_notes" on public.order_notes
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Extend public.customers with notes & create customer_addresses
alter table public.customers
  add column if not exists notes text;

create table if not exists public.customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  street_address text not null,
  city text not null,
  pincode text not null,
  created_at timestamptz not null default now()
);

alter table public.customer_addresses enable row level security;

drop policy if exists "Admins manage customer_addresses" on public.customer_addresses;
create policy "Admins manage customer_addresses" on public.customer_addresses
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. Link orders.customer_id
alter table public.orders
  add column if not exists customer_id uuid references public.customers(id) on delete set null;

create index if not exists idx_orders_customer_id on public.orders(customer_id);

-- 4. Backfill orders.customer_id from customers.phone
update public.orders o
set customer_id = c.id
from public.customers c
where o.customer_phone = c.phone
  and o.customer_id is null;

-- 5. Verification
select 'order_notes' as table_name, count(*) as row_count from public.order_notes
union all
select 'customer_addresses', count(*) from public.customer_addresses
union all
select 'linked_orders', count(*) from public.orders where customer_id is not null;
