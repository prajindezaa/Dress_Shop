-- ============================================================================
-- Sunday Fit — Store Settings, Site Content, & Admin Profile (Safe to re-run)
-- ============================================================================

-- 1. Extend public.profiles with avatar_url
alter table public.profiles
  add column if not exists avatar_url text;

-- 2. Seed default store_settings & announcement_bar
insert into public.settings (key, value) values
  ('store_settings', '{
    "store_name": "Sunday Fit",
    "contact_email": "support@sundayfit.in",
    "contact_phone": "+91 80 4123 4567",
    "whatsapp": "919876543210",
    "delivery_charge_inr": 79,
    "free_delivery_limit_inr": 999,
    "cod_enabled": true,
    "low_stock_threshold": 5
  }'::jsonb)
on conflict (key) do nothing;

insert into public.site_content (key, value) values
  ('announcement_bar', '{
    "text": "Free shipping above ₹999 · 7-day easy returns & exchanges",
    "link": "/shop",
    "active": true
  }'::jsonb)
on conflict (key) do nothing;

-- 3. Public read policy for store_settings (non-sensitive storefront config)
drop policy if exists "Public can read store_settings" on public.settings;
create policy "Public can read store_settings" on public.settings
  for select using (key = 'store_settings' or public.is_admin());

-- 4. Avatars Storage bucket (public read, user-folder-only upload/delete)
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

drop policy if exists "Public can view avatars" on storage.objects;
create policy "Public can view avatars" on storage.objects
  for select using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar" on storage.objects
  for insert with check (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar" on storage.objects
  for delete using (
    bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 5. Verification
select 'settings' as table_name, count(*) as row_count from public.settings
union all
select 'site_content', count(*) from public.site_content
union all
select 'profiles', count(*) from public.profiles;
