# Lodgekeeper

[![CI](https://github.com/Bemmmgr/Lodgekeeper/actions/workflows/ci.yml/badge.svg)](https://github.com/Bemmmgr/Lodgekeeper/actions/workflows/ci.yml)

Operations dashboard for a small cabin-rental business. Staff manage cabins and bookings, check guests in and out, see occupancy on a calendar and follow revenue on a dashboard.

**Live demo: [lodgekeeper-delta.vercel.app](https://lodgekeeper-delta.vercel.app)** — choose *Admin* or *Front desk* under "Explore the demo". The data resets every night.

Built with React, TypeScript, TanStack Query and Supabase.

![Dashboard with revenue, occupancy, today's arrivals and departures, and length of stay](docs/screenshots/dashboard.png)

| Bookings | Calendar |
|---|---|
| ![Bookings list filtered to unconfirmed stays](docs/screenshots/bookings.png) | ![Four-week occupancy calendar, one row per cabin](docs/screenshots/calendar.png) |

## Features

- **Dashboard**: revenue, occupancy, average daily rate and RevPAR for the last 7–180 days, a revenue chart, length of stay, and today's arrivals and departures.
- **Calendar**: four weeks of occupancy, one row per cabin; click a stay to open it or a free night to book it.
- **Bookings**: filter, sort and paginate on the server; a three-step form for new bookings that checks availability, stay rules and capacity, and prices the stay.
- **Check-in and check-out**, with optional breakfast and payment confirmation.
- **Cabins**: create, edit, duplicate and delete, with photo upload.
- **Staff and roles**: admins invite staff by email and assign *admin* or *front desk*; invited staff set their own password.
- **Dark mode** and a collapsible sidebar.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 18, TypeScript (strict), React Router 6, TanStack Query 4, React Hook Form |
| UI | CSS Modules with design tokens, Radix Primitives, Recharts |
| Backend | Supabase: Postgres with row-level security, Auth, Storage, an Edge Function (Deno) |
| Quality | Vitest, React Testing Library, ESLint, GitHub Actions |
| Hosting | Vercel |

## Engineering highlights

- **Access control in the database.** Every table and storage bucket has row-level security policies keyed on the user's staff role, so hiding a button is only a convenience. Creating users needs the service-role key, so invitations go through an Edge Function that checks the caller is an admin; the key never reaches the browser.
- **A demo that is safe to share.** The demo accounts are flagged in the database: they can't see real staff, change roles or send invitations, and uploads are limited to small images. A scheduled GitHub Action restores the accounts and regenerates the data every night.
- **No double bookings.** The form checks availability as dates change, and a Postgres exclusion constraint rejects overlapping stays even when two bookings are saved at the same moment.
- **Validated at the data boundary.** Supabase responses are parsed at runtime before they reach the query cache, so a missing field fails loudly instead of rendering as `0`.
- **The URL holds the query.** Filters, sorting and paging live in the URL and are checked against allow-lists; an out-of-range page recovers to the last valid one, and neighbouring pages are prefetched.
- **Correct metrics.** Occupancy and revenue count only the nights inside the selected period, so stays that cross its edge are split rather than counted whole.
- **Loaded on demand.** Each page is its own chunk: the login page needs 165 kB of gzipped JavaScript instead of 312 kB for the old single bundle.

## Design

A borderless layout: sections are separated by space and alignment, list rows by a hover tint, and each page has one filled button for its main action. A single pine-green accent sits on neutral tones, with a matching dark theme. Colours, type, spacing and radii come from [`src/styles/tokens.css`](src/styles/tokens.css). Dialogs and menus use Radix for focus handling and keyboard support.

## Testing

262 unit and component tests in 40 files cover response parsers, query contracts, booking rules and pricing, dashboard metrics, the generated demo data, forms, role-based views and the invite function's authorisation. Supabase is replaced by test doubles, and any unexpected network request fails the test. CI runs lint, type checking, the tests and a production build on every push.

## Running it locally

Requires Node.js 18 or later and a Supabase project.

1. `npm install`, then copy `.env.example` to `.env.local` and fill in your Supabase URL and publishable key.
2. In the Supabase SQL Editor, with the `cabins`, `guests`, `bookings` and `settings` tables in place, run [`staff.sql`](supabase/staff.sql), [`policies.sql`](supabase/policies.sql) and [`constraints.sql`](supabase/constraints.sql) from `supabase/`. Create a user and make it an admin with [`bootstrap-staff.sql`](supabase/bootstrap-staff.sql).
3. Deploy the invite function: `npx supabase functions deploy invite-staff --project-ref <ref>`.
4. Load demo data with `npm run seed`, using that admin's `SEED_EMAIL` and `SEED_PASSWORD` in `.env.local`.
5. `npm run dev`

`npm test`, `npm run lint` and `npm run build` run the checks. `npm run reset-demo` restores the demo accounts and data with the service-role key; it is what the nightly workflow runs.

## Known limitations

- Revenue is the booked value spread over the nights of a stay, not payments received.
- There are no end-to-end tests; the test suite runs against a mocked Supabase client.
- The base table definitions are not in the repository yet, only the roles, policies and constraints added on top.
- Layouts are designed for desktop and tablet widths, not phones.
