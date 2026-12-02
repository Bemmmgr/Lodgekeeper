// Resets the Supabase project to deterministic demo data.
//
//   npm run seed              replace cabins, guests, bookings and settings
//   npm run seed -- --dry-run print what would be written, change nothing
//
// Signs in as an admin (SEED_EMAIL / SEED_PASSWORD in .env.local) and
// writes through the same row-level security policies as the app, so no
// service-role key is needed. Cabin photos are uploaded from
// supabase/seed-images/ when present.

import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import { DEMO_CABINS, generateDemoData, validateDemoData } from "../src/seed/demoData.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dryRun = process.argv.includes("--dry-run");

function loadEnv() {
  const env = { ...process.env };
  for (const file of [".env", ".env.local"]) {
    const path = resolve(root, file);
    if (!existsSync(path)) continue;
    for (const line of readFileSync(path, "utf8").split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match && env[match[1]] === undefined) env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
  return env;
}

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

async function check(promise, what) {
  const { data, error } = await promise;
  if (error) fail(`${what}: ${error.message}`);
  return data;
}

function chunks(items, size) {
  const result = [];
  for (let i = 0; i < items.length; i += size) result.push(items.slice(i, i + size));
  return result;
}

const today = new Date();
const data = generateDemoData({ today });
const problems = validateDemoData(data, today);
if (problems.length) fail(`Generated data breaks the booking rules:\n  ${problems.join("\n  ")}`);

const counts = data.bookings.reduce((acc, b) => ({ ...acc, [b.status]: (acc[b.status] ?? 0) + 1 }), {});
console.log(`Demo data for ${today.toISOString().slice(0, 10)}: ${data.cabins.length} cabins, ${data.guests.length} guests, ${data.bookings.length} bookings`);
console.log(`  ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}`);
console.log(`  stays from ${data.bookings[0].startDate.slice(0, 10)} to ${data.bookings.at(-1).endDate.slice(0, 10)}`);
if (dryRun) {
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

// Cabin photos
const imageDir = resolve(root, "supabase/seed-images");
const missing = [];
for (const cabin of DEMO_CABINS) {
  const path = resolve(imageDir, cabin.imageFile);
  if (!existsSync(path)) {
    missing.push(cabin.imageFile);
    continue;
  }
  await check(
    supabase.storage.from("cabin-images").upload(cabin.imageFile, readFileSync(path), { contentType: "image/jpeg", upsert: true }),
    `Uploading ${cabin.imageFile}`,
  );
}
if (missing.length) console.warn(`  ! No local photo for ${missing.join(", ")}; existing files in the bucket are kept.`);

// Replace data: bookings first, because they reference cabins and guests
console.log("Deleting existing data…");
await check(supabase.from("bookings").delete().gt("id", 0), "Deleting bookings");
await check(supabase.from("guests").delete().gt("id", 0), "Deleting guests");
await check(supabase.from("cabins").delete().gt("id", 0), "Deleting cabins");

const settingsRows = await check(supabase.from("settings").select("id").limit(1), "Reading settings");
if (!settingsRows.length) fail("The settings table has no row; create one in the Supabase table editor first.");
await check(supabase.from("settings").update(data.settings).eq("id", settingsRows[0].id), "Updating settings");

console.log("Inserting cabins, guests and bookings…");
const imageBase = `${url}/storage/v1/object/public/cabin-images/`;
const cabins = await check(
  supabase
    .from("cabins")
    .insert(data.cabins.map(({ key: _key, imageFile, ...cabin }) => ({ ...cabin, image: imageBase + imageFile })))
    .select("id, name"),
  "Inserting cabins",
);
const cabinIds = new Map(data.cabins.map((c) => [c.key, cabins.find((row) => row.name === c.name)?.id]));

const guestIds = new Map();
for (const batch of chunks(data.guests, 100)) {
  const rows = await check(
    supabase.from("guests").insert(batch.map(({ key: _key, ...guest }) => guest)).select("id, fullName"),
    "Inserting guests",
  );
  for (const guest of batch) guestIds.set(guest.key, rows.find((row) => row.fullName === guest.fullName)?.id);
}

for (const batch of chunks(data.bookings, 100)) {
  await check(
    supabase.from("bookings").insert(
      batch.map(({ cabinKey, guestKey, ...booking }) => ({
        ...booking,
        cabinId: cabinIds.get(cabinKey),
        guestId: guestIds.get(guestKey),
      })),
    ),
    "Inserting bookings",
  );
}

await supabase.auth.signOut();
console.log("\n✔ Demo data reset.");
