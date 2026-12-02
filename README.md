# Lodgekeeper

Operations dashboard for a small cabin-rental business. Staff use it to manage cabins, look up and filter bookings, check guests in and out, and follow occupancy and sales on a dashboard.

Built with React, TypeScript, TanStack Query and Supabase.

## Features

- **Calendar**: four weeks of cabin occupancy, one row per cabin, with each stay linking to its booking; clicking a free night starts a new booking for that cabin and date. The visible week is kept in the URL.
- **Cabins**: create, edit, duplicate and delete cabins with image upload; filter by discount and sort.
- **Bookings**: filter by status, sort by date or amount, server-side pagination; booking detail view.
- **New bookings**: a three-step form (stay, guest, review) that checks availability, the stay rules from settings and cabin capacity, prices the stay, and finds an existing guest or adds a new one.
- **Check-in / check-out**: optional breakfast priced from the app settings, payment confirmation before check-in.
- **Dashboard**: revenue, occupancy, average daily rate (ADR) and revenue per available cabin-night (RevPAR) for the last 7, 30, 90 or 180 days; a revenue chart (daily, or weekly beyond 90 days); length of stay for arrivals; today's arrivals and departures.
- **Staff**: admins invite staff by email, change roles and remove access; invited staff set their own password from the link.
- **Settings and accounts**: business settings; profile, avatar and password updates.
- **Dark mode**, following the system preference by default.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 18, CSS Modules with design tokens, Radix Primitives, Recharts, React Icons, DM Sans (self-hosted) |
| Language | TypeScript (strict) |
| Routing | React Router 6 |
| Server state | TanStack Query 4 |
| Forms | React Hook Form |
| Backend | Supabase: Postgres, Auth, Storage, row-level security, an Edge Function (Deno) |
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
| `staff` | One row per staff user: name, role, who invited them |

## Engineering notes

- **Typed at the data boundary.** The app is strict TypeScript, migrated module by module from JavaScript. Supabase responses are treated as `unknown` and validated at runtime before they enter the query cache, so a missing field or an unexpected `null` fails loudly instead of rendering as `0` or `undefined`.
- **The URL holds the booking query.** Filter, sort and page come from the URL and are validated against allow-lists. If a page goes out of range, for example after deletions, the app refetches the total and moves to the last valid page. Neighbouring pages are prefetched.
- **Stale data is read-only.** When a background refresh fails, booking lists keep showing cached data with a warning but hide check-in, check-out and delete actions.
- **Safer image writes.** Cabin images are uploaded before the database write. An uncertain failure is reported to the user instead of triggering a "compensating" delete that could remove an existing cabin.
- **Separate read, form and write models** for cabins, with a discriminated union for "existing image URL" versus "new file to upload".
- **Period-correct metrics.** Occupancy and revenue count only the nights of each stay that fall inside the selected period, and only stays that took place, so a stay crossing the period boundary is split rather than counted whole.
- **No double bookings.** The form checks availability as dates change, and a Postgres exclusion constraint rejects overlapping stays in the same cabin even if two bookings are saved at the same moment; the app reports that case as "booked in the meantime".
- **Reproducible demo data.** A seeded generator builds six months of history and three months of bookings around today. It enforces the same rules as the app (no overlapping stays, stay length, capacity, pricing) and is checked by tests.

## Design notes

- **Look.** No cards or borders: sections are separated by space and alignment, list rows by a hover tint. One pine green accent; everything else is neutral. Each page has at most one filled button, its main action.
- **Tokens.** [`src/styles/tokens.css`](src/styles/tokens.css) holds colour roles (surface, text, accent, status and an ordered green scale for charts), the type scale, spacing on a 4 px grid and radii, with a dark set swapped in by a class on `<html>`. Components read only tokens.
- **Status colours** are low-saturation and paired with text labels: unconfirmed is timber brown, checked in is pine, checked out is grey.
- **Charts.** Money charts have a euro y axis. Revenue over time is an area chart; length of stay, a share of a whole, is a ring in one ordered green scale with the average in the middle.
- **Navigation.** A sidebar instead of a top bar. It collapses to icons with tooltips and remembers the choice; account, dark mode and log out sit in a menu on the signed-in person.
- **Styling approach.** The app started on styled-components, which entered maintenance mode in 2025. The redesign moved every component to CSS Modules and plain CSS, one page per commit, with both systems side by side until the last page; then styled-components was removed. Interactive pieces (dialogs, dropdown menus, tooltips) use Radix Primitives for focus handling, keyboard support and ARIA, styled with the same tokens.
- **Accessibility.** Dialogs trap focus and close with Escape; row action menus work with the keyboard; row actions appear on hover and on keyboard focus, and stay visible on touch screens; icon-only buttons have names; focus rings use the accent colour.

## Access control

- Two roles. **Front desk** staff create and update bookings and guests and check guests in and out. **Admins** can also manage cabins and their images, change settings, delete bookings and guests, and manage staff.
- Access depends on a row in the `staff` table, not just on being signed in: a user without one sees nothing. Row-level security checks the role in the database (`is_staff()`, `is_admin()`), so hiding buttons in the interface is only a convenience.
- The database keeps at least one admin, and signed-in users can only change a staff member's role and name.
- Anonymous visitors cannot read or change anything, and public sign-up is disabled.
- Images are served through public URLs; only admins can upload, replace or delete cabin images, and avatars can only be changed by the user who uploaded them.
- Invitations go through the `invite-staff` Edge Function, because creating users needs the service-role key, which never reaches the browser. The function checks that the caller is an admin before reading the request, validates it, sends the invitation and adds the staff row.
- Roles are defined in [`supabase/staff.sql`](supabase/staff.sql) and all policies in [`supabase/policies.sql`](supabase/policies.sql); data rules such as the no-overlap constraint are in [`supabase/constraints.sql`](supabase/constraints.sql).

## Testing

251 tests in 37 files, run with Vitest and React Testing Library.

- Parsers and query contracts: null handling, invalid responses, allow-lists, page bounds.
- Service layer: query parameters, error classification, upload-before-write ordering, uncertain write outcomes.
- Components and hooks: URL normalisation, pagination recovery, stale-cache behaviour, form submission and failure paths.
- Calendar layout: week alignment, clipping stays to the window, checkout-day turnovers, URL navigation.
- Staff and invitations: role gating in the interface, the invite function's authorisation and validation, the staff page and the set-password page.
- Booking rules and the new-booking form: stay limits, capacity, overlaps (including checkout-day turnovers), pricing, and the database overlap error.
- Dashboard metrics and demo data: period clipping, ADR and RevPAR, weekly aggregation; booking rules for generated data across several days and seeds.
- Regression tests for fixed bugs, each confirmed to fail on the old code.

Supabase is replaced by test doubles, and any unexpected network request fails the test.

## Getting started

Requires Node.js 18 or later.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` from your Supabase project.
3. Create the `cabins`, `guests`, `bookings` and `settings` tables, then run, in the Supabase SQL Editor and in this order: [`supabase/staff.sql`](supabase/staff.sql), [`supabase/policies.sql`](supabase/policies.sql) and [`supabase/constraints.sql`](supabase/constraints.sql). Disable public sign-up in the Auth settings, create your first user under Authentication → Users, and make it an admin with [`supabase/bootstrap-staff.sql`](supabase/bootstrap-staff.sql).
4. Deploy the invite function: `supabase functions deploy invite-staff --project-ref <your-project-ref>`. Add `<your-site>/set-password` (for example `http://localhost:5173/set-password`) to the redirect URLs under Authentication → URL Configuration. Supabase's built-in email service only sends to members of your project team, so set up custom SMTP to invite anyone else.
5. Load demo data: add `SEED_EMAIL` and `SEED_PASSWORD` for that admin to `.env.local`, then run `npm run seed` (`npm run seed -- --dry-run` previews without writing). Cabin photos are read from [`supabase/seed-images/`](supabase/seed-images/README.md).
6. Start the dev server: `npm run dev`

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm test` | Run the test suite |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run lint` | Lint JavaScript and TypeScript (zero warnings allowed) |
| `npm run build` | Type-check, then build for production |
| `npm run seed` | Replace the data with demo data generated for today |

## Project structure

```
src/
  features/   cabins, bookings, calendar, check-in-out, dashboard, settings, staff, authentication
  services/   Supabase queries, response parsers and their tests
  ui/         shared components on CSS Modules (Modal, Menus and Table use the compound-component pattern)
  styles/     design tokens and base styles
  pages/      route components
  seed/       demo data generator and its tests
  test/       fixtures and test helpers
scripts/      seed script
supabase/     roles, access policies, data constraints, the invite-staff function, cabin photos for seeding
```

## Roadmap

- End-to-end tests, CI and a live demo

## Known limitations

- Revenue is booked value spread over the nights of a stay, not received payments.
- Demo data is reset by running the seed script; there is no scheduled reset yet.
- Tests use a mocked Supabase client; there are no end-to-end tests yet.
- The app ships as one JavaScript bundle of about 1 MB; routes are not split yet.
- The layout works down to tablet width; phone layouts are not designed yet.
