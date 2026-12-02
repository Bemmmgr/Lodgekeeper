# Lodgekeeper

Operations dashboard for a small cabin-rental business. Staff use it to manage cabins, look up and filter bookings, check guests in and out, and follow occupancy and sales on a dashboard.

Built with React, TypeScript, TanStack Query and Supabase.

## Features

- **Cabins**: create, edit, duplicate and delete cabins with image upload; filter by discount and sort.
- **Bookings**: filter by status, sort by date or amount, server-side pagination; booking detail view.
- **Check-in / check-out**: optional breakfast priced from the app settings, payment confirmation before check-in.
- **Dashboard**: bookings, sales, check-ins and occupancy for the last 7, 30 or 90 days; sales and stay-length charts; today's arrivals and departures.
- **Settings and accounts**: business settings; profile, avatar and password updates.
- **Dark mode**, following the system preference by default.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, styled-components, Recharts, React Icons |
| Language | TypeScript (strict) for the cabin and booking modules; the rest is JavaScript and being migrated |
| Routing | React Router 6 |
| Server state | TanStack Query 4 |
| Forms | React Hook Form |
| Backend | Supabase: Postgres, Auth, Storage, row-level security |
| Testing | Vitest, React Testing Library, jsdom |
| Tooling | Vite, ESLint, TypeScript ESLint |

## Architecture

The app is a single-page client with no server of its own. Supabase provides the database, authentication and file storage; the client owns the query contracts, validation and workflow rules.

```mermaid
flowchart LR
  URL["URL params"] --> Q["Validated query"]
  Q --> Key["Query key"]
  Key --> Svc["Service: Supabase query"]
  Svc --> Parse["Runtime parser"]
  Parse --> Cache[("Query cache")]
  Cache --> UI["Components"]
  UI -->|"mutation"| Cmd["Write command"]
  Cmd --> Write["Supabase write"]
  Write -->|"invalidate"| Cache
```

**Data model**

| Table | Holds |
|---|---|
| `cabins` | Name, capacity, nightly price, discount, image |
| `guests` | Name, email, nationality |
| `bookings` | Cabin and guest, dates, nights, guests, prices, breakfast, payment and status |
| `settings` | One row: stay length limits, guests per booking, breakfast price |

## Engineering notes

- **Incremental TypeScript migration.** JavaScript and TypeScript live side by side (`allowJs`). Migrated modules treat Supabase responses as `unknown` and validate them at runtime before they enter the query cache, so a missing field or an unexpected `null` fails loudly instead of rendering as `0` or `undefined`.
- **The URL holds the booking query.** Filter, sort and page come from the URL and are validated against allow-lists. If a page goes out of range, for example after deletions, the app refetches the total and moves to the last valid page. Neighbouring pages are prefetched.
- **Stale data is read-only.** When a background refresh fails, booking lists keep showing cached data with a warning but hide check-in, check-out and delete actions.
- **Safer image writes.** Cabin images are uploaded before the database write. An uncertain failure is reported to the user instead of triggering a "compensating" delete that could remove an existing cabin.
- **Separate read, form and write models** for cabins, with a discriminated union for "existing image URL" versus "new file to upload".

## Access control

- Every signed-in user is a staff member; anonymous visitors cannot read or change anything. Public sign-up is disabled, so accounts are created by an admin.
- Row-level security on all four tables allows access to signed-in users only.
- Images are served through public URLs, but only signed-in users can upload, replace or delete them, and avatars can only be changed by the user who uploaded them.
- All policies are versioned in [`supabase/policies.sql`](supabase/policies.sql).

## Testing

159 tests in 15 files, run with Vitest and React Testing Library.

- Parsers and query contracts: null handling, invalid responses, allow-lists, page bounds.
- Service layer: query parameters, error classification, upload-before-write ordering, uncertain write outcomes.
- Components and hooks: URL normalisation, pagination recovery, stale-cache behaviour, form submission and failure paths.
- Regression tests for fixed bugs, each confirmed to fail on the old code.

Supabase is replaced by test doubles, and any unexpected network request fails the test.

## Getting started

Requires Node.js 18 or later.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project.
3. Create the `cabins`, `guests`, `bookings` and `settings` tables, then run [`supabase/policies.sql`](supabase/policies.sql) in the Supabase SQL Editor. Disable public sign-up in the Auth settings and create a staff user under Authentication → Users.
4. Start the dev server: `npm run dev`

In development builds, the sidebar shows a sample-data tool that resets the tables with seed data.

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
supabase/     access policies
```

## Roadmap

- Staff-created bookings with date-conflict checks and the stay rules from settings
- Cabin occupancy calendar
- Admin and front-desk roles, with staff invitations replacing sign-up
- Realistic demo data and a six-month dashboard range
- Redesigned interface
- End-to-end tests, CI and a live demo

## Known limitations

- There is one role, and every signed-in user has full access. The in-app sign-up form relies on public sign-up, which is disabled; it will be replaced by invitations.
- Dashboard "sales" adds up booking totals by creation date, not received payments, and occupancy counts whole stays rather than clipping them to the selected period.
- Tests use a mocked Supabase client; there are no end-to-end tests yet.
