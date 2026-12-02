-- One-off: give existing accounts a role after running staff.sql.
-- Replace the emails, then run in the Supabase SQL Editor.
-- Later staff are added through invitations in the app.

insert into public.staff (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data ->> 'fullName', ''), 'admin'
from auth.users
where email = 'admin@example.com'
on conflict (id) do update set role = excluded.role;

insert into public.staff (id, email, full_name, role)
select id, email, coalesce(raw_user_meta_data ->> 'fullName', ''), 'front_desk'
from auth.users
where email = 'frontdesk@example.com'
on conflict (id) do update set role = excluded.role;

select email, role from public.staff order by role, email;
