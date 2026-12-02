-- Lodgekeeper: row-level security and storage policies
--
-- Access model: Lodgekeeper is an internal staff tool. Every signed-in user is
-- a staff member and may read and change operational data. Anonymous visitors
-- (anyone holding the publishable key) get no access. Public sign-up is
-- disabled in Supabase Auth settings, so accounts are created by an admin.
--
-- Re-runnable: each policy is dropped (if present) and created again.
-- Run in the Supabase SQL Editor.

begin;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
alter table public.cabins   enable row level security;
alter table public.guests   enable row level security;
alter table public.bookings enable row level security;
alter table public.settings enable row level security;

-- Policies created by the initial setup
drop policy if exists "Enable read access for all users"   on public.cabins;
drop policy if exists "Enable insert access for all users" on public.cabins;
drop policy if exists "Enable update access for all users" on public.cabins;
drop policy if exists "Enable delete access for all users" on public.cabins;
drop policy if exists "Enable read access for all users"   on public.guests;
drop policy if exists "Enable insert access for all users" on public.guests;
drop policy if exists "Enable update access for all users" on public.guests;
drop policy if exists "Enable delete access for all users" on public.guests;
drop policy if exists "Enable read access for all users"   on public.bookings;
drop policy if exists "Enable insert access for all users" on public.bookings;
drop policy if exists "Enable update access for all users" on public.bookings;
drop policy if exists "Enable delete access for all users" on public.bookings;
drop policy if exists "Enable read access for all users"   on public.settings;
drop policy if exists "Enable update access for all users" on public.settings;

-- Policies managed by this file
drop policy if exists "staff read cabins"     on public.cabins;
drop policy if exists "staff insert cabins"   on public.cabins;
drop policy if exists "staff update cabins"   on public.cabins;
drop policy if exists "staff delete cabins"   on public.cabins;
drop policy if exists "staff read guests"     on public.guests;
drop policy if exists "staff insert guests"   on public.guests;
drop policy if exists "staff update guests"   on public.guests;
drop policy if exists "staff delete guests"   on public.guests;
drop policy if exists "staff read bookings"   on public.bookings;
drop policy if exists "staff insert bookings" on public.bookings;
drop policy if exists "staff update bookings" on public.bookings;
drop policy if exists "staff delete bookings" on public.bookings;
drop policy if exists "staff read settings"   on public.settings;
drop policy if exists "staff update settings" on public.settings;

create policy "staff read cabins"     on public.cabins   for select to authenticated using (true);
create policy "staff insert cabins"   on public.cabins   for insert to authenticated with check (true);
create policy "staff update cabins"   on public.cabins   for update to authenticated using (true) with check (true);
create policy "staff delete cabins"   on public.cabins   for delete to authenticated using (true);

create policy "staff read guests"     on public.guests   for select to authenticated using (true);
create policy "staff insert guests"   on public.guests   for insert to authenticated with check (true);
create policy "staff update guests"   on public.guests   for update to authenticated using (true) with check (true);
create policy "staff delete guests"   on public.guests   for delete to authenticated using (true);

create policy "staff read bookings"   on public.bookings for select to authenticated using (true);
create policy "staff insert bookings" on public.bookings for insert to authenticated with check (true);
create policy "staff update bookings" on public.bookings for update to authenticated using (true) with check (true);
create policy "staff delete bookings" on public.bookings for delete to authenticated using (true);

-- Settings is a single configuration row: staff may read and update it only.
create policy "staff read settings"   on public.settings for select to authenticated using (true);
create policy "staff update settings" on public.settings for update to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Storage
-- Both buckets are public, so images load through their public URLs without
-- any policy. The policies below only govern API access (list, upload,
-- overwrite, delete).
-- ---------------------------------------------------------------------------

-- Policies created by the initial setup. The cabin-images ones were granted to
-- the "public" role, which let anonymous clients upload, overwrite and delete.
drop policy if exists "Allow all operations qy2d3w_0"       on storage.objects;
drop policy if exists "Allow all operations qy2d3w_1"       on storage.objects;
drop policy if exists "Allow all operations qy2d3w_2"       on storage.objects;
drop policy if exists "Allow all operations qy2d3w_3"       on storage.objects;
drop policy if exists "Allow access for auth users 1oj01fe_0" on storage.objects;
drop policy if exists "Allow access for auth users 1oj01fe_1" on storage.objects;
drop policy if exists "Allow access for auth users 1oj01fe_2" on storage.objects;
drop policy if exists "Allow access for auth users 1oj01fe_3" on storage.objects;

-- Policies managed by this file
drop policy if exists "staff read cabin images"   on storage.objects;
drop policy if exists "staff upload cabin images" on storage.objects;
drop policy if exists "staff update cabin images" on storage.objects;
drop policy if exists "staff delete cabin images" on storage.objects;
drop policy if exists "staff read avatars"        on storage.objects;
drop policy if exists "staff upload avatars"      on storage.objects;
drop policy if exists "owner update avatars"      on storage.objects;
drop policy if exists "owner delete avatars"      on storage.objects;

create policy "staff read cabin images"   on storage.objects for select to authenticated
  using (bucket_id = 'cabin-images');
create policy "staff upload cabin images" on storage.objects for insert to authenticated
  with check (bucket_id = 'cabin-images');
create policy "staff update cabin images" on storage.objects for update to authenticated
  using (bucket_id = 'cabin-images') with check (bucket_id = 'cabin-images');
create policy "staff delete cabin images" on storage.objects for delete to authenticated
  using (bucket_id = 'cabin-images');

-- Avatars: any staff member may upload; only the uploader may change or remove a file.
create policy "staff read avatars"   on storage.objects for select to authenticated
  using (bucket_id = 'avatars');
create policy "staff upload avatars" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars');
create policy "owner update avatars" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and owner_id = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and owner_id = (select auth.uid())::text);
create policy "owner delete avatars" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and owner_id = (select auth.uid())::text);

commit;
