-- Sunday Fit — Complete Schema Migration & Row Level Security (Non-destructive)

-- 1. Extend existing tables safely
alter table public.products
  add column if not exists is_published boolean not null default true,
  add column if not exists mrp_inr integer,
  add column if not exists tags text[] default '{}',
  add column if not exists seo_title text,
  add column if not exists seo_description text;

alter table public.product_variants
  add column if not exists sku text;

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  slug text unique not null,
  description text,
  image_url text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 3. Addresses
create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null,
  street_address text not null,
  city text not null,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Carts
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  color text not null,
  quantity integer not null default 1 check (quantity > 0),
  updated_at timestamptz not null default now(),
  unique (user_id, product_id, size, color)
);

-- 5. Wishlist
create table if not exists public.wishlist (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 6. Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  method text not null check (method in ('cod', 'upi', 'card', 'netbanking')),
  amount_inr integer not null check (amount_inr >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  provider_ref text,
  created_at timestamptz not null default now()
);

-- 7. Order Status History
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);

-- 8. Coupons
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text not null check (discount_type in ('percent', 'flat')),
  discount_value integer not null check (discount_value > 0),
  min_order_inr integer not null default 0,
  usage_limit integer,
  used_count integer not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- 9. Contact Messages
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  order_number text,
  topic text not null,
  body text not null,
  status text not null default 'unread' check (status in ('unread', 'read', 'replied', 'closed')),
  created_at timestamptz not null default now()
);

-- 10. Newsletter
create table if not exists public.newsletter (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

-- 11. Site Content & Settings & Activity Log
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  details jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_order_number on public.orders(order_number);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_product_variants_product_id on public.product_variants(product_id);
create index if not exists idx_addresses_user_id on public.addresses(user_id);
create index if not exists idx_carts_user_id on public.carts(user_id);
create index if not exists idx_wishlist_user_id on public.wishlist(user_id);

-- Helper: check if current user is admin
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

-- Prevent users from changing their own role
create or replace function public.prevent_role_self_update()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and not public.is_admin() then
    raise exception 'Cannot change your own role';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_self_update on public.profiles;
create trigger trg_prevent_role_self_update
  before update on public.profiles
  for each row execute function public.prevent_role_self_update();

-- Enable RLS on all new tables
alter table public.categories enable row level security;
alter table public.addresses enable row level security;
alter table public.carts enable row level security;
alter table public.wishlist enable row level security;
alter table public.payments enable row level security;
alter table public.order_status_history enable row level security;
alter table public.coupons enable row level security;
alter table public.messages enable row level security;
alter table public.newsletter enable row level security;
alter table public.site_content enable row level security;
alter table public.settings enable row level security;
alter table public.activity_log enable row level security;

-- Public read policies (published products & public content only)
drop policy if exists "Public can read products" on public.products;
create policy "Public can read published products" on public.products
  for select using (is_published = true or public.is_admin());

create policy "Public can read categories" on public.categories for select using (true);
create policy "Public can read site_content" on public.site_content for select using (true);
create policy "Public can read active coupons" on public.coupons for select using (is_active = true or public.is_admin());

-- Public insert for contact messages & newsletter
create policy "Anyone can submit contact message" on public.messages for insert with check (true);
create policy "Anyone can subscribe newsletter" on public.newsletter for insert with check (true);

-- Customer self-access policies
create policy "Users manage own addresses" on public.addresses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own carts" on public.carts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own wishlist" on public.wishlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view own payments" on public.payments for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);
create policy "Users view own order status history" on public.order_status_history for select using (
  exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
);

-- Admin full-management policies
create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product_variants" on public.product_variants for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage product_images" on public.product_images for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage categories" on public.categories for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage orders" on public.orders for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage order_items" on public.order_items for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage payments" on public.payments for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage order_status_history" on public.order_status_history for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage coupons" on public.coupons for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage messages" on public.messages for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage newsletter" on public.newsletter for select using (public.is_admin());
create policy "Admins manage site_content" on public.site_content for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins manage activity_log" on public.activity_log for all using (public.is_admin()) with check (public.is_admin());

-- Storage bucket for product images (public read, admin-only upload/delete)
insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public can view product images" on storage.objects
  for select using (bucket_id = 'product-images');

create policy "Admins can upload product images" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admins can delete product images" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_admin());
