-- Run this once in Supabase SQL Editor before deploying the updated website.
-- Adds an optional race-car image to each driver profile and shared Roll of Honour entries.

alter table public.drivers
  add column if not exists car_image_url text;

create table if not exists public.championship_honours (
  id uuid primary key default gen_random_uuid(),
  formula text not null check (formula in ('National Bangers','ProStocks','Stockrods','Saloon Stockcars')),
  season text not null,
  champion_name text not null,
  achievement text,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.championship_honours enable row level security;

drop policy if exists "Public can read championship honours" on public.championship_honours;
create policy "Public can read championship honours"
  on public.championship_honours for select using (true);

drop policy if exists "BSA admins can manage championship honours" on public.championship_honours;
create policy "BSA admins can manage championship honours"
  on public.championship_honours for all
  using (public.is_bsa_admin())
  with check (public.is_bsa_admin());

-- Gallery deletion uses DELETE on public.photos and object removal from storage.
-- Ensure your existing photos table policy and bsa-photos storage policies allow
-- authenticated BSA admins to delete rows/objects. Do not grant public delete access.

drop policy if exists "BSA admins can delete bsa photos" on storage.objects;
create policy "BSA admins can delete bsa photos"
  on storage.objects for delete to authenticated
  using (bucket_id = 'bsa-photos' and public.is_bsa_admin());
