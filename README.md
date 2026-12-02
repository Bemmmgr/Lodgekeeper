# Lodgekeeper

Operations dashboard for a small cabin-rental business. Staff use it to manage cabins, look up and filter bookings, check guests in and out, and follow occupancy and sales on a dashboard.

Built with React, TypeScript, TanStack Query and Supabase.

## Features

- **Cabins**: create, edit, duplicate and delete cabins with image upload; filter by discount and sort.
- **Bookings**: filter by status, sort by date or amount, server-side pagination; booking detail view.
- **Check-in / check-out**: optional breakfast priced from the app settings, payment confirmation before check-in.
- **Dashboard**: bookings, sales, check-ins and occupancy for the last 7, 30 or 90 days; sales and stay-length charts; today's arrivals and departures.
- **Settings and accounts**: business settings, staff sign-up, profile, avatar and password updates.
- **Dark mode**, following the system preference by default.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, styled-components, Recharts, React Icons |
| Language | TypeScript (strict) for the cabin and booking modules; the rest is JavaScript and being migrated |
| Routing | React Router 6 |
| Server state | TanStack Query 4 |
| Forms | React Hook Form |
| Backend | Supabase: Postgres, Auth, Storage |
| Testing | Vitest, React Testing Library, jsdom |
| Tooling | Vite, ESLint, TypeScript ESLint |

## Engineering notes

- **Incremental TypeScript migration.** JavaScript and TypeScript live side by side (`allowJs`). Migrated modules treat Supabase responses as `unknown` and validate them at runtime before they enter the query cache, so a missing field or an unexpected `null` fails loudly instead of rendering as `0` or `undefined`.
- **The URL holds the booking query.** Filter, sort and page come from the URL and are validated against allow-lists. If a page goes out of range, for example after deletions, the app refetches the total and moves to the last valid page. Neighbouring pages are prefetched.
- **Stale data is read-only.** When a background refresh fails, booking lists keep showing cached data with a warning but hide check-in, check-out and delete actions.
- **Safer image writes.** Cabin images are uploaded before the database write. An uncertain failure is reported to the user instead of triggering a "compensating" delete that could remove an existing cabin.
- **Separate read, form and write models** for cabins, with a discriminated union for "existing image URL" versus "new file to upload".

## Getting started

Requires Node.js 18 or later.

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project. The project needs `cabins`, `guests`, `bookings` and `settings` tables. Row-level security and storage policies are in [`supabase/policies.sql`](supabase/policies.sql); run it once in the Supabase SQL Editor. Public sign-up should be disabled in the Auth settings, because every signed-in user is treated as staff. In development builds, the sidebar shows a sample-data tool that resets the tables with seed data.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the test suite |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run lint` | Lint JavaScript and TypeScript (zero warnings allowed) |
| `npm run build` | Type-check, then build for production |

## Project structure

```
src/
  features/   cabins, bookings, check-in-out, dashboard, settings, authentication
  services/   Supabase queries, response parsers and their tests
  ui/         shared components (Modal, Menus and Table use the compound-component pattern)
  pages/      route components
  test/       fixtures and test helpers
```

## Known limitations

- There is one role: every signed-in user is a staff member with full access (see `supabase/policies.sql`). Staff accounts are created by an admin; the in-app sign-up form needs public sign-up and is due to be replaced by invitations.
- Dashboard "sales" adds up booking totals by creation date, not received payments.
- Tests cover units and component integration with a mocked Supabase client; there are no end-to-end tests yet.
