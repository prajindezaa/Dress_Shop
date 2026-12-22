-- ============================================================================
-- Sunday Fit — Inventory (stock_movements, adjust_stock, low_stock_variants)
-- & Storefront Seed (Safe to re-run)
-- ============================================================================

-- 1. Stock Movements table
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  variant_id uuid not null references public.product_variants(id) on delete cascade,
  change integer not null,
  reason text not null check (reason in ('sale', 'cancel', 'manual', 'restock')),
  order_id uuid references public.orders(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.stock_movements enable row level security;

drop policy if exists "Admins manage stock_movements" on public.stock_movements;
create policy "Admins manage stock_movements" on public.stock_movements
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Atomic adjust_stock() RPC with row lock & negative-stock protection
create or replace function public.adjust_stock(
  p_variant_id uuid,
  p_change integer,
  p_reason text,
  p_order_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_current integer;
  v_next integer;
begin
  select stock into v_current
  from public.product_variants
  where id = p_variant_id
  for update;

  if not found then
    raise exception 'Variant not found';
  end if;

  v_next := v_current + p_change;
  if v_next < 0 then
    raise exception 'Insufficient stock (current: %, requested change: %)', v_current, p_change;
  end if;

  update public.product_variants
  set stock = v_next
  where id = p_variant_id;

  insert into public.stock_movements (variant_id, change, reason, order_id, actor_id)
  values (p_variant_id, p_change, p_reason, p_order_id, auth.uid());

  return v_next;
end;
$$;

-- 3. Low-stock & out-of-stock view
create or replace view public.low_stock_variants as
select
  pv.id,
  pv.product_id,
  p.name as product_name,
  pv.size,
  pv.color,
  pv.stock,
  pv.low_stock_threshold
from public.product_variants pv
join public.products p on p.id = pv.product_id
where pv.stock <= pv.low_stock_threshold;

-- 4. Seed Categories
insert into public.categories (name, slug, description, image_url, sort_order, is_visible) values
  ('T-Shirts', 't-shirts', 'Heavyweight combed cotton', '/products/prod-1.png', 1, true),
  ('Shirts', 'shirts', 'Relaxed linen & oxford', '/products/prod-2.png', 2, true),
  ('Polos', 'polos', 'Classic knit collar', '/products/prod-3.png', 3, true),
  ('Hoodies & Sweatshirts', 'hoodies', 'Brushed French terry', '/products/prod-4.png', 4, true),
  ('Pants & Joggers', 'pants', 'Tailored ease for daily wear', '/products/prod-5.png', 5, true)
on conflict (slug) do nothing;

-- 5. Verification
select 'categories' as table_name, count(*) as row_count from public.categories
union all
select 'stock_movements', count(*) from public.stock_movements
union all
select 'low_stock_variants', count(*) from public.low_stock_variants;
