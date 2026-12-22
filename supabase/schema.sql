-- Sunday Fit — Supabase Schema, RLS, Atomic Order RPC & 10-Product Seed

create extension if not exists "pgcrypto";

-- 1. Profiles with roles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null check (category in ('T-Shirts', 'Polos', 'Shirts', 'Hoodies', 'Sweatshirts', 'Pants', 'Joggers')),
  gender text not null check (gender in ('Men', 'Women', 'Unisex')),
  price_inr integer not null check (price_inr > 0),
  fit_note text not null,
  fabric text not null,
  is_new_arrival boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  sort_order integer not null default 0
);

-- 4. Product Variants (size, colour, stock)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  size text not null,
  color text not null,
  stock integer not null default 10 check (stock >= 0),
  unique (product_id, size, color)
);

-- 5. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  user_id uuid references auth.users(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  shipping_address text not null,
  city text not null,
  pincode text not null,
  payment_method text not null check (payment_method in ('cod', 'upi', 'card')),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  shipping_inr integer not null check (shipping_inr >= 0),
  total_inr integer not null check (total_inr >= 0),
  status text not null default 'placed',
  created_at timestamptz not null default now()
);

-- 6. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  variant_id uuid not null references public.product_variants(id),
  product_name text not null,
  size text not null,
  color text not null,
  quantity integer not null check (quantity > 0),
  unit_price_inr integer not null check (unit_price_inr > 0)
);

-- Enable Row Level Security on all tables
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public catalog read policies
create policy "Public can read products" on public.products for select using (true);
create policy "Public can read product images" on public.product_images for select using (true);
create policy "Public can read product variants" on public.product_variants for select using (true);

-- Profiles: users can read/update only their own profile
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Orders: authenticated users can only read their own orders; guests cannot read any orders
create policy "Users can view own orders" on public.orders for select using (auth.uid() is not null and auth.uid() = user_id);
create policy "Users can view own order items" on public.order_items for select using (
  exists (
    select 1 from public.orders o
    where o.id = order_id and auth.uid() is not null and o.user_id = auth.uid()
  )
);

-- Atomic server-side order placement RPC:
-- Calculates prices on the server, locks variants, blocks when stock is 0/insufficient, reduces stock in one transaction.
create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_shipping_address text,
  p_city text,
  p_pincode text,
  p_payment_method text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_subtotal integer := 0;
  v_shipping integer := 0;
  v_total integer := 0;
  v_item jsonb;
  v_variant record;
  v_qty integer;
begin
  if jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;

  v_order_number := 'SF-' || floor(100000 + random() * 900000)::text;

  -- First pass: lock variants, verify stock > 0, compute server-side subtotal
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty <= 0 then
      raise exception 'Invalid quantity';
    end if;

    select pv.id as variant_id, pv.stock, pv.size, pv.color, p.id as product_id, p.name, p.price_inr
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where p.slug = (v_item->>'slug')
      and pv.size = (v_item->>'size')
      and pv.color = (v_item->>'color')
    for update of pv;

    if not found then
      raise exception 'Product variant not found';
    end if;

    if v_variant.stock <= 0 or v_variant.stock < v_qty then
      raise exception 'Out of stock for % (% / %)', v_variant.name, v_variant.size, v_variant.color;
    end if;

    v_subtotal := v_subtotal + (v_variant.price_inr * v_qty);
  end loop;

  v_shipping := case when v_subtotal >= 999 then 0 else 79 end;
  v_total := v_subtotal + v_shipping;

  insert into public.orders (
    order_number, user_id, customer_name, customer_phone, customer_email,
    shipping_address, city, pincode, payment_method,
    subtotal_inr, shipping_inr, total_inr
  ) values (
    v_order_number, auth.uid(), p_customer_name, p_customer_phone, p_customer_email,
    p_shipping_address, p_city, p_pincode, p_payment_method,
    v_subtotal, v_shipping, v_total
  )
  returning id into v_order_id;

  -- Second pass: decrement stock & insert order items
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::integer;

    select pv.id as variant_id, pv.size, pv.color, p.id as product_id, p.name, p.price_inr
    into v_variant
    from public.product_variants pv
    join public.products p on p.id = pv.product_id
    where p.slug = (v_item->>'slug')
      and pv.size = (v_item->>'size')
      and pv.color = (v_item->>'color');

    update public.product_variants
    set stock = stock - v_qty
    where id = v_variant.variant_id;

    insert into public.order_items (
      order_id, product_id, variant_id, product_name, size, color, quantity, unit_price_inr
    ) values (
      v_order_id, v_variant.product_id, v_variant.variant_id,
      v_variant.name, v_variant.size, v_variant.color, v_qty, v_variant.price_inr
    );
  end loop;

  return jsonb_build_object(
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal_inr', v_subtotal,
    'shipping_inr', v_shipping,
    'total_inr', v_total
  );
end;
$$;

-- Seed 10 Sunday Fit products
insert into public.products (slug, name, category, gender, price_inr, fit_note, fabric, is_new_arrival) values
  ('sunday-relaxed-overshirt', 'Sunday Relaxed Overshirt', 'Shirts', 'Men', 2299, 'Relaxed boxy drape', '100% Cotton Twill', true),
  ('morning-linen-camp-shirt', 'Morning Linen Camp Shirt', 'Shirts', 'Women', 1899, 'Easy resort collar', 'Linen-Cotton Blend', true),
  ('classic-knit-polo', 'Classic Knit Polo', 'Polos', 'Men', 1699, 'Regular tailored fit', 'Breathable Piqué Knit', true),
  ('heavyweight-sunday-hoodie', 'Heavyweight Sunday Hoodie', 'Hoodies', 'Unisex', 2499, 'Dropped shoulder, 420 GSM', 'Organic French Terry', true),
  ('pleated-everyday-trousers', 'Pleated Everyday Trousers', 'Pants', 'Women', 2199, 'High-rise wide leg', 'Soft Cotton Chino', true),
  ('essential-supima-tee', 'Essential Supima Tee', 'T-Shirts', 'Unisex', 999, 'Clean crew neck', '240 GSM Combed Cotton', true),
  ('tapered-sunday-joggers', 'Tapered Sunday Joggers', 'Joggers', 'Men', 1799, 'Elasticated waist, ankle taper', 'Loopback Cotton Fleece', false),
  ('terry-crewneck-sweatshirt', 'Terry Crewneck Sweatshirt', 'Sweatshirts', 'Women', 1999, 'Slightly cropped, relaxed', '380 GSM French Terry', false),
  ('weekend-oxford-shirt', 'Weekend Oxford Shirt', 'Shirts', 'Men', 1999, 'Relaxed button-down', '100% Brushed Oxford', false),
  ('everyday-straight-chinos', 'Everyday Straight Chinos', 'Pants', 'Men', 2099, 'Clean straight leg', 'Stretch Cotton Twill', false)
on conflict (slug) do nothing;

-- Seed default variants (S/M/L/XL in Off-White) for all 10 products
insert into public.product_variants (product_id, size, color, stock)
select p.id, s.size, 'Off-White', 15
from public.products p
cross join (values ('S'), ('M'), ('L'), ('XL')) as s(size)
where p.category <> 'Pants'
on conflict (product_id, size, color) do nothing;

insert into public.product_variants (product_id, size, color, stock)
select p.id, s.size, 'Off-White', 15
from public.products p
cross join (values ('28'), ('30'), ('32'), ('34'), ('36')) as s(size)
where p.category = 'Pants'
on conflict (product_id, size, color) do nothing;

-- Promote prajindezaa142@gmail.com to admin if registered in auth.users
insert into public.profiles (id, full_name, role)
select id, coalesce(raw_user_meta_data->>'full_name', 'Admin'), 'admin'
from auth.users
where lower(email) = 'prajindezaa142@gmail.com'
on conflict (id) do update set role = 'admin';
