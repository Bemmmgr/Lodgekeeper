-- Lodgekeeper: staff accounts and roles.
--
-- A signed-in user only has access if they have a row in public.staff.
-- Roles: 'admin' (pricing, cabins, settings, staff, deleting bookings) and
-- 'front_desk' (day-to-day bookings, check-in and check-out).
--
-- New staff are added by the invite-staff Edge Function, which uses the
-- service role and so bypasses row-level security. Admins can change roles,
-- names and remove staff; the database keeps at least one admin.
--
-- Re-runnable. Run in the Supabase SQL Editor BEFORE supabase/policies.sql.

begin;

create table if not exists public.staff (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null check (role in ('admin', 'front_desk')),
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.staff enable row level security;

-- Role checks used by every policy. SECURITY DEFINER so they can read
-- public.staff regardless of the caller's own policies; the empty
-- search_path avoids resolving names through a caller-controlled schema.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where id = (select auth.uid()));
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where id = (select auth.uid()) and role = 'admin');
$$;

revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Never remove or demote the last admin
create or replace function public.keep_one_admin()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.role = 'admin' and (tg_op = 'DELETE' or new.role <> 'admin') then
    if not exists (select 1 from public.staff where role = 'admin' and id <> old.id) then
      raise exception 'At least one admin is required' using errcode = 'P0001';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;

drop trigger if exists staff_keep_one_admin on public.staff;
create trigger staff_keep_one_admin
  before update or delete on public.staff
  for each row execute function public.keep_one_admin();

-- Signed-in users may change only the role and name columns (and only if
-- the policies below allow the row); id, email and invited_by are fixed.
revoke insert, update, delete on public.staff from anon, authenticated;
grant select, delete on public.staff to authenticated;
grant update (role, full_name) on public.staff to authenticated;

drop policy if exists "staff read staff"     on public.staff;
drop policy if exists "admin update staff"   on public.staff;
drop policy if exists "admin delete staff"   on public.staff;

create policy "staff read staff"   on public.staff for select to authenticated using ((select public.is_staff()));
create policy "admin update staff" on public.staff for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin delete staff" on public.staff for delete to authenticated using ((select public.is_admin()));

commit;
