// Resets the public demo: demo accounts, uploads and data.
//
//   npm run reset-demo
//
// Runs on a schedule in GitHub Actions (.github/workflows/reset-demo.yml) and
// can be run by hand. Needs the service-role key, because it restores the
// demo accounts' passwords and profiles, which only the Auth admin API can do:
//
//   SUPABASE_URL (or VITE_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY,
//   DEMO_ADMIN_EMAIL, DEMO_FRONT_DESK_EMAIL, DEMO_PASSWORD
//
// Staff who are not demo accounts are left untouched; their data in cabins,
// guests, bookings and settings is replaced like everyone else's.

import { createClient } from "@supabase/supabase-js";
import { DEMO_IMAGE_FILES, check, fail, loadEnv, prepareDemoData, writeDemoData } from "./demoSeed.mjs";

const env = loadEnv();
const url = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;
const password = env.DEMO_PASSWORD;
if (!url || !serviceKey) fail("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
if (!password || password.length < 8) fail("Set DEMO_PASSWORD (at least 8 characters).");

const DEMO_ACCOUNTS = [
  { email: env.DEMO_ADMIN_EMAIL, fullName: "Demo Admin", role: "admin" },
  { email: env.DEMO_FRONT_DESK_EMAIL, fullName: "Demo Front Desk", role: "front_desk" },
];
if (DEMO_ACCOUNTS.some((account) => !account.email)) fail("Set DEMO_ADMIN_EMAIL and DEMO_FRONT_DESK_EMAIL.");

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function findUserByEmail(email) {
  for (let page = 1; ; page++) {
    const { users } = await check(supabase.auth.admin.listUsers({ page, perPage: 200 }), "Listing users");
    const match = users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (match || users.length < 200) return match ?? null;
  }
}

// 1. Demo accounts: exist, confirmed, original password and profile, flagged is_demo
console.log("Restoring demo accounts…");
const demoIds = [];
for (const { email, fullName, role } of DEMO_ACCOUNTS) {
  const attributes = { password, email_confirm: true, user_metadata: { fullName, avatar: "" } };
  const existing = await findUserByEmail(email);
  const { user } = existing
    ? await check(supabase.auth.admin.updateUserById(existing.id, attributes), `Updating ${email}`)
    : await check(supabase.auth.admin.createUser({ email, ...attributes }), `Creating ${email}`);
  await check(
    supabase.from("staff").upsert({ id: user.id, email, full_name: fullName, role, is_demo: true }),
    `Saving the staff record of ${email}`,
  );
  demoIds.push(user.id);
  console.log(`  ${role.padEnd(10)} ${email}`);
}

// 2. Uploads: demo avatars, and cabin photos the demo data doesn't use
async function removeFiles(bucket, keep) {
  const files = await check(supabase.storage.from(bucket).list("", { limit: 1000 }), `Listing ${bucket}`);
  const names = files.map((file) => file.name).filter((name) => name && !keep(name));
  if (names.length) await check(supabase.storage.from(bucket).remove(names), `Cleaning ${bucket}`);
  return names.length;
}
const avatars = await removeFiles("avatars", (name) => !demoIds.some((id) => name.startsWith(`avatar-${id}-`)));

// 3. Data
const data = prepareDemoData();
await writeDemoData(supabase, url, data);
const photos = await removeFiles("cabin-images", (name) => DEMO_IMAGE_FILES.includes(name));

console.log(`Removed ${avatars} demo avatar(s) and ${photos} uploaded cabin photo(s).`);
console.log("\n✔ Demo reset.");
