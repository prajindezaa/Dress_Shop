-- ============================================================================
-- Sunday Fit — Dashboard & Analytics RPCs (IST Timezone, is_admin() Protected)
-- Safe to re-run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Index on order_items(product_id)
create index if not exists idx_order_items_product_id on public.order_items(product_id);

-- 2. Dashboard Summary RPC (IST)
create or replace function public.admin_dashboard_summary()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_yesterday date := ((now() at time zone 'Asia/Kolkata')::date - 1);
  v_month_start date := date_trunc('month', now() at time zone 'Asia/Kolkata')::date;
  v_today_rev integer := 0;
  v_yesterday_rev integer := 0;
  v_month_rev integer := 0;
  v_today_orders integer := 0;
  v_yesterday_orders integer := 0;
  v_pending_orders integer := 0;
  v_low_stock integer := 0;
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin role required';
  end if;

  select
    coalesce(sum(case when (created_at at time zone 'Asia/Kolkata')::date = v_today and status <> 'cancelled' then total_inr else 0 end), 0),
    coalesce(sum(case when (created_at at time zone 'Asia/Kolkata')::date = v_yesterday and status <> 'cancelled' then total_inr else 0 end), 0),
    coalesce(sum(case when (created_at at time zone 'Asia/Kolkata')::date >= v_month_start and status <> 'cancelled' then total_inr else 0 end), 0),
    count(*) filter (where (created_at at time zone 'Asia/Kolkata')::date = v_today),
    count(*) filter (where (created_at at time zone 'Asia/Kolkata')::date = v_yesterday),
    count(*) filter (where status in ('placed', 'confirmed'))
  into v_today_rev, v_yesterday_rev, v_month_rev, v_today_orders, v_yesterday_orders, v_pending_orders
  from public.orders;

  select count(*) into v_low_stock
  from public.product_variants
  where stock <= low_stock_threshold;

  return jsonb_build_object(
    'today_revenue_inr', v_today_rev,
    'yesterday_revenue_inr', v_yesterday_rev,
    'month_revenue_inr', v_month_rev,
    'today_orders', v_today_orders,
    'yesterday_orders', v_yesterday_orders,
    'pending_orders', v_pending_orders,
    'low_stock_count', v_low_stock
  );
end;
$$;

-- 3. Sales by Day RPC (IST)
create or replace function public.admin_sales_by_day(p_days integer default 30)
returns table (
  day date,
  orders_count bigint,
  revenue_inr bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin role required';
  end if;

  return query
  select
    (o.created_at at time zone 'Asia/Kolkata')::date as day,
    count(*)::bigint as orders_count,
    coalesce(sum(case when o.status <> 'cancelled' then o.total_inr else 0 end), 0)::bigint as revenue_inr
  from public.orders o
  where (o.created_at at time zone 'Asia/Kolkata')::date >= ((now() at time zone 'Asia/Kolkata')::date - (p_days - 1))
  group by 1
  order by 1 asc;
end;
$$;

-- 4. Top Products RPC
create or replace function public.admin_top_products(p_limit integer default 5)
returns table (
  product_id uuid,
  product_name text,
  units_sold bigint,
  revenue_inr bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Forbidden: admin role required';
  end if;

  return query
  select
    oi.product_id,
    oi.product_name,
    sum(oi.quantity)::bigint as units_sold,
    sum(oi.quantity * oi.unit_price_inr)::bigint as revenue_inr
  from public.order_items oi
  join public.orders o on o.id = oi.order_id
  where o.status <> 'cancelled'
  group by oi.product_id, oi.product_name
  order by units_sold desc
  limit p_limit;
end;
$$;

-- 5. Verification
select 'idx_order_items_product_id' as check_name, count(*) as exists_count
from pg_indexes
where schemaname = 'public' and indexname = 'idx_order_items_product_id';
