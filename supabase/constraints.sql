-- Lodgekeeper: data rules for bookings, enforced by the database.
--
-- The app checks availability before saving, but two staff members can still
-- book the same cabin at the same moment. The exclusion constraint makes the
-- database reject the second booking (error 23P01), which the app reports as
-- "booked in the meantime".
--
-- Re-runnable. Run in the Supabase SQL Editor after supabase/policies.sql.
-- Existing rows must already satisfy the rules (the demo data does).

begin;

-- Lets a GiST index combine "same cabin" (=) with "overlapping dates" (&&)
create extension if not exists btree_gist with schema extensions;

alter table public.bookings drop constraint if exists bookings_dates_valid;
alter table public.bookings
  add constraint bookings_dates_valid check ("endDate" > "startDate");

alter table public.bookings drop constraint if exists bookings_guests_positive;
alter table public.bookings
  add constraint bookings_guests_positive check ("numGuests" > 0);

-- A stay occupies [startDate, endDate): the checkout day is free for the next arrival.
alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings
  add constraint bookings_no_overlap
  exclude using gist ("cabinId" with =, tsrange("startDate", "endDate", '[)') with &&);

commit;
