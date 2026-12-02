// Resets the Supabase project to deterministic demo data.
//
//   npm run seed              replace cabins, guests, bookings and settings
//   npm run seed -- --dry-run print what would be written, change nothing
//
// Signs in as an admin (SEED_EMAIL / SEED_PASSWORD in .env.local) and
// writes through the same row-level security policies as the app, so no
// service-role key is needed. Cabin photos are uploaded from
// supabase/seed-images/ when present. For the public demo, see reset-demo.mjs.

import { createClient } from "@supabase/supabase-js";
import { check, fail, loadEnv, prepareDemoData, writeDemoData } from "./demoSeed.mjs";

const data = prepareDemoData();
if (process.argv.includes("--dry-run")) {
  console.log("\nDry run: nothing was written.");
  process.exit(0);
}

const env = loadEnv();
const url = env.VITE_SUPABASE_URL;
const key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) fail("Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.");
if (!env.SEED_EMAIL || !env.SEED_PASSWORD) fail("Set SEED_EMAIL and SEED_PASSWORD (a staff account) in .env.local.");

const supabase = createClient(url, key, { auth: { persistSession: false } });
const session = await check(supabase.auth.signInWithPassword({ email: env.SEED_EMAIL, password: env.SEED_PASSWORD }), "Sign-in failed");

// Without the admin role, row-level security would silently skip the deletes
const staff = await check(supabase.from("staff").select("role").eq("id", session.user.id).maybeSingle(), "Reading the staff role");
if (staff?.role !== "admin") fail("The seed account must be an admin in public.staff (see supabase/bootstrap-staff.sql).");

await writeDemoData(supabase, url, data);
await supabase.auth.signOut();
console.log("\n✔ Demo data reset.");
