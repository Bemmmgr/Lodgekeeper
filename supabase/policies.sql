-- Lodgekeeper: row-level security and storage policies
--
-- Access model: Lodgekeeper is an internal staff tool. Only users listed in
-- public.staff have access (is_staff()); admin-only actions additionally need
-- the admin role (is_admin()). Both functions are defined in staff.sql.
-- Anonymous visitors (anyone holding the publishable key) get no access, and
-- public sign-up is disabled in the Supabase Auth settings.
--
--   any staff:   read everything; create and update guests and bookings
--                (including check-in and check-out); upload own avatar
--   admins only: cabins and cabin images, settings, deleting bookings and
--                guests, managing staff (staff.sql)
--
-- Re-runnable: each policy is dropped (if present) and created again.
-- Run in the Supabase SQL Editor AFTER staff.sql.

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
drop policy if exists "admin insert cabins"   on public.cabins;
drop policy if exists "admin update cabins"   on public.cabins;
drop policy if exists "admin delete cabins"   on public.cabins;
drop policy if exists "staff read guests"     on public.guests;
drop policy if exists "staff insert guests"   on public.guests;
drop policy if exists "staff update guests"   on public.guests;
drop policy if exists "staff delete guests"   on public.guests;
drop policy if exists "admin delete guests"   on public.guests;
drop policy if exists "staff read bookings"   on public.bookings;
drop policy if exists "staff insert bookings" on public.bookings;
drop policy if exists "staff update bookings" on public.bookings;
drop policy if exists "staff delete bookings" on public.bookings;
drop policy if exists "admin delete bookings" on public.bookings;
drop policy if exists "staff read settings"   on public.settings;
drop policy if exists "staff update settings" on public.settings;
drop policy if exists "admin update settings" on public.settings;

-- Cabins: everyone on the staff reads them; only admins change prices and inventory
create policy "staff read cabins"     on public.cabins   for select to authenticated using ((select public.is_staff()));
create policy "admin insert cabins"   on public.cabins   for insert to authenticated with check ((select public.is_admin()));
create policy "admin update cabins"   on public.cabins   for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete cabins"   on public.cabins   for delete to authenticated using ((select public.is_admin()));

-- Guests: created and updated at the front desk; only admins delete them
create policy "staff read guests"     on public.guests   for select to authenticated using ((select public.is_staff()));
create policy "staff insert guests"   on public.guests   for insert to authenticated with check ((select public.is_staff()));
create policy "staff update guests"   on public.guests   for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "admin delete guests"   on public.guests   for delete to authenticated using ((select public.is_admin()));

-- Bookings: created, checked in and out by any staff; deleting changes revenue history, so admins only
create policy "staff read bookings"   on public.bookings for select to authenticated using ((select public.is_staff()));
create policy "staff insert bookings" on public.bookings for insert to authenticated with check ((select public.is_staff()));
create policy "staff update bookings" on public.bookings for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "admin delete bookings" on public.bookings for delete to authenticated using ((select public.is_admin()));

-- Settings: a single configuration row; read by staff, changed by admins
create policy "staff read settings"   on public.settings for select to authenticated using ((select public.is_staff()));
create policy "admin update settings" on public.settings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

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
drop policy if exists "admin upload cabin images" on storage.objects;
drop policy if exists "admin update cabin images" on storage.objects;
drop policy if exists "admin delete cabin images" on storage.objects;
drop policy if exists "staff read avatars"        on storage.objects;
drop policy if exists "staff upload avatars"      on storage.objects;
drop policy if exists "owner update avatars"      on storage.objects;
drop policy if exists "owner delete avatars"      on storage.objects;

create policy "staff read cabin images"   on storage.objects for select to authenticated
  using (bucket_id = 'cabin-images' and (select public.is_staff()));
create policy "admin upload cabin images" on storage.objects for insert to authenticated
  with check (bucket_id = 'cabin-images' and (select public.is_admin()));
create policy "admin update cabin images" on storage.objects for update to authenticated
  using (bucket_id = 'cabin-images' and (select public.is_admin()))
  with check (bucket_id = 'cabin-images' and (select public.is_admin()));
create policy "admin delete cabin images" on storage.objects for delete to authenticated
  using (bucket_id = 'cabin-images' and (select public.is_admin()));

-- Avatars: any staff member may upload; only the uploader may change or remove a file.
create policy "staff read avatars"   on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (select public.is_staff()));
create policy "staff upload avatars" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (select public.is_staff()));
create policy "owner update avatars" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and owner_id = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and owner_id = (select auth.uid())::text);
create policy "owner delete avatars" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and owner_id = (select auth.uid())::text);

-- Uploads: images only, at most 2 MB (also limits what demo visitors can store)
update storage.buckets
set file_size_limit = 2097152,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id in ('cabin-images', 'avatars');

commit;
