-- Run this once in the Supabase SQL editor (Dashboard > SQL Editor).
-- 1. Replace YOUR_ADMIN_EMAIL below with the email of your admin user.
-- 2. In Dashboard > Authentication: create that user, then turn OFF "Allow new users to sign up".

create table if not exists public.site_content (
  id         text primary key check (id in ('profile','about','projects','hackathons','openSource','theses','skills')),
  data       jsonb not null check (octet_length(data::text) < 200000),
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;

-- Anyone can read the content (the public site needs it).
drop policy if exists "content is public" on public.site_content;
create policy "content is public" on public.site_content
  for select to anon, authenticated using (true);

-- Only the admin can change it. Everyone else is rejected by the database itself.
drop policy if exists "admin insert" on public.site_content;
create policy "admin insert" on public.site_content
  for insert to authenticated
  with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "admin update" on public.site_content;
create policy "admin update" on public.site_content
  for update to authenticated
  using      ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL')
  with check ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

drop policy if exists "admin delete" on public.site_content;
create policy "admin delete" on public.site_content
  for delete to authenticated
  using ((auth.jwt() ->> 'email') = 'YOUR_ADMIN_EMAIL');

-- Optional, stronger: also require two-factor login (enable TOTP in Authentication > MFA).
-- Add this line inside each of the three admin policies above:
--   and (auth.jwt() ->> 'aal') = 'aal2'
