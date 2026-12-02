import { createClient } from "@supabase/supabase-js";

// Project URL and publishable key come from the environment (.env.local in
// development, the hosting provider's settings in production). The publishable
// key is meant to be public; data access is enforced by row-level security.
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY. Copy .env.example to .env.local and fill in your Supabase project values.",
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
