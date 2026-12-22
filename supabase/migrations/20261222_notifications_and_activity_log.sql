-- ============================================================================
-- Sunday Fit — Notifications, Push Tokens, Triggers & Activity Log Indexes
-- Safe to re-run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Notifications table
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('new_order', 'low_stock', 'status_change', 'system')),
  title text not null,
  body text not null,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.notifications enable row level security;

drop policy if exists "Admins manage notifications" on public.notifications;
create policy "Admins manage notifications" on public.notifications
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Push Tokens table
create table if not exists public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete cascade,
  token text unique not null,
  device text,
  created_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;

drop policy if exists "Admins read push_tokens" on public.push_tokens;
create policy "Admins read push_tokens" on public.push_tokens
  for select using (public.is_admin());

-- 3. Trigger: create notification on new order
create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (type, title, body, link)
  values (
    'new_order',
    'New Order ' || new.order_number,
    new.customer_name || ' placed an order for ₹' || new.total_inr::text,
    '/admin/orders/' || new.id::text
  );
  return new;
end;
$$;

drop trigger if exists trg_notify_new_order on public.orders;
create trigger trg_notify_new_order
  after insert on public.orders
  for each row execute function public.notify_new_order();

-- 4. Trigger: create notification when variant stock drops to/below threshold
create or replace function public.notify_low_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  if new.stock <= new.low_stock_threshold and (old.stock is null or old.stock > new.low_stock_threshold) then
    select name into v_name from public.products where id = new.product_id;
    insert into public.notifications (type, title, body, link)
    values (
      'low_stock',
      'Low Stock: ' || coalesce(v_name, 'Product'),
      new.size || ' / ' || new.color || ' has ' || new.stock::text || ' left',
      '/admin/inventory'
    );
  end if;
  return new;
end;
$$;

drop trigger if exists trg_notify_low_stock on public.product_variants;
create trigger trg_notify_low_stock
  after update of stock on public.product_variants
  for each row execute function public.notify_low_stock();

-- 5. Activity Log indexes
create index if not exists idx_activity_log_created_at on public.activity_log(created_at desc);
create index if not exists idx_activity_log_actor_id on public.activity_log(actor_id);
create index if not exists idx_activity_log_entity on public.activity_log(entity);

-- 6. Verification
select 'notifications' as table_name, count(*) as row_count from public.notifications
union all
select 'push_tokens', count(*) from public.push_tokens
union all
select 'activity_log', count(*) from public.activity_log;
