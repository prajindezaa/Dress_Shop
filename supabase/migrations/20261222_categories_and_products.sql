-- ============================================================================
-- Sunday Fit — Categories & Products Schema + RLS (Safe to re-run)
-- Run in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Extend public.categories
alter table public.categories
  add column if not exists cover_image_url text,
  add column if not exists is_visible boolean not null default true;

alter table public.categories enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read visible categories" on public.categories
  for select using (is_visible = true or public.is_admin());

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories" on public.categories
  for all using (public.is_admin()) with check (public.is_admin());

-- 2. Extend public.products
alter table public.products
  add column if not exists description text,
  add column if not exists category_id uuid references public.categories(id) on delete restrict,
  add column if not exists compare_at_price_inr integer,
  add column if not exists sku text,
  add column if not exists care text,
  add column if not exists status text not null default 'published' check (status in ('draft', 'published')),
  add column if not exists is_archived boolean not null default false;

-- 3. Extend public.product_variants & public.product_images
alter table public.product_variants
  add column if not exists low_stock_threshold integer not null default 5;

alter table public.product_images
  add column if not exists alt text,
  add column if not exists is_primary boolean not null default false;

-- 4. Storage bucket for category cover images
insert into storage.buckets (id, name, public)
values ('category-images', 'category-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view category images" on storage.objects;
create policy "Public can view category images" on storage.objects
  for select using (bucket_id = 'category-images');

drop policy if exists "Admins can upload category images" on storage.objects;
create policy "Admins can upload category images" on storage.objects
  for insert with check (bucket_id = 'category-images' and public.is_admin());

drop policy if exists "Admins can delete category images" on storage.objects;
create policy "Admins can delete category images" on storage.objects
  for delete using (bucket_id = 'category-images' and public.is_admin());

-- 5. Verification
select 'categories' as table_name, count(*) as row_count from public.categories
union all
select 'products', count(*) from public.products
union all
select 'product_variants', count(*) from public.product_variants
union all
select 'product_images', count(*) from public.product_images;
