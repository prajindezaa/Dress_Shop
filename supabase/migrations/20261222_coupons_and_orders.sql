-- ============================================================================
-- Sunday Fit — Coupons, Redemptions, Order Indexes & Realtime (Safe to re-run)
-- ============================================================================

-- 1. Extend public.coupons
alter table public.coupons
  add column if not exists max_discount_inr integer,
  add column if not exists starts_at timestamptz,
  add column if not exists ends_at timestamptz;

alter table public.coupons enable row level security;

drop policy if exists "Public can read active coupons" on public.coupons;
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Coupon Redemptions table
create table if not exists public.coupon_redemptions (
  id uuid primary key default gen_random_uuid(),
  coupon_id uuid not null references public.coupons(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  customer_phone text not null,
  discount_inr integer not null check (discount_inr >= 0),
  created_at timestamptz not null default now()
);

alter table public.coupon_redemptions enable row level security;

drop policy if exists "Admins manage coupon_redemptions" on public.coupon_redemptions;
create policy "Admins manage coupon_redemptions" on public.coupon_redemptions
  for all using (public.is_admin()) with check (public.is_admin());

-- 3. Server-side validate_coupon() RPC
create or replace function public.validate_coupon(
  p_code text,
  p_subtotal integer,
  p_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_coupon record;
  v_discount integer := 0;
begin
  select * into v_coupon
  from public.coupons
  where upper(code) = upper(trim(p_code))
    and is_active = true;

  if not found then
    return jsonb_build_object('valid', false, 'error', 'Invalid coupon code.');
  end if;

  if v_coupon.starts_at is not null and now() < v_coupon.starts_at then
    return jsonb_build_object('valid', false, 'error', 'Coupon is not active yet.');
  end if;

  if v_coupon.ends_at is not null and now() > v_coupon.ends_at then
    return jsonb_build_object('valid', false, 'error', 'Coupon has expired.');
  end if;

  if p_subtotal < v_coupon.min_order_inr then
    return jsonb_build_object('valid', false, 'error', format('Minimum order ₹%s required.', v_coupon.min_order_inr));
  end if;

  if v_coupon.usage_limit is not null and v_coupon.used_count >= v_coupon.usage_limit then
    return jsonb_build_object('valid', false, 'error', 'Coupon usage limit reached.');
  end if;

  if v_coupon.discount_type = 'percent' then
    v_discount := round((p_subtotal * v_coupon.discount_value) / 100.0);
    if v_coupon.max_discount_inr is not null then
      v_discount := least(v_discount, v_coupon.max_discount_inr);
    end if;
  else
    v_discount := least(v_coupon.discount_value, p_subtotal);
  end if;

  return jsonb_build_object(
    'valid', true,
    'coupon_id', v_coupon.id,
    'code', v_coupon.code,
    'discount_inr', v_discount
  );
end;
$$;

-- 4. Order indexes for fast admin filtering
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_customer_phone on public.orders(customer_phone);

-- 5. Enable Supabase Realtime on public.orders
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;

-- 6. Verification
select 'coupons' as table_name, count(*) as row_count from public.coupons
union all
select 'coupon_redemptions', count(*) from public.coupon_redemptions
union all
select 'orders', count(*) from public.orders;
