/* global Deno */
// Supabase Edge Function: lets an admin invite a new staff member.
// Deploy: supabase functions deploy invite-staff --project-ref <ref>
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase; the
// service-role key never leaves the server.

import { createClient } from "npm:@supabase/supabase-js@2";
import { handleInvite } from "./handler.ts";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (request.method !== "POST")
    return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers: { ...CORS, "Content-Type": "application/json" } });

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    body = null;
  }

  const result = await handleInvite(request.headers.get("Authorization"), body, {
    getCaller: async (jwt) => {
      const { data, error } = await admin.auth.getUser(jwt);
      return error || !data.user ? null : { id: data.user.id };
    },
    getStaff: async (userId) => {
      const { data } = await admin.from("staff").select("role, is_demo").eq("id", userId).maybeSingle();
      return data ? { role: data.role, isDemo: data.is_demo === true } : null;
    },
    invite: async (email, fullName, redirectTo) => {
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { data: { fullName }, redirectTo });
      if (error) return { error: /already|registered|exists/i.test(error.message) ? "exists" : "failed" };
      return { id: data.user.id };
    },
    insertStaff: async (row) => {
      const { error } = await admin.from("staff").insert(row);
      return !error;
    },
  });

  return new Response(JSON.stringify(result.body), {
    status: result.status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
});
