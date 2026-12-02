import supabase from "./supabase";
import { isStaffRole, type StaffMember, type StaffRole } from "../features/staff/staffTypes";

const COLUMNS = "id, email, full_name, role, is_demo, created_at";

function parseStaff(row: unknown): StaffMember | null {
  if (!row || typeof row !== "object") return null;
  const { id, email, full_name, role, is_demo, created_at } = row as Record<string, unknown>;
  if (typeof id !== "string" || typeof email !== "string" || !isStaffRole(role)) return null;
  return {
    id,
    email,
    full_name: typeof full_name === "string" ? full_name : "",
    role,
    is_demo: is_demo === true,
    created_at: typeof created_at === "string" ? created_at : "",
  };
}

/** The staff row of a signed-in user, or null when they have no staff access. */
export async function getStaffMember(userId: string): Promise<StaffMember | null> {
  const { data, error } = await supabase.from("staff").select(COLUMNS).eq("id", userId).maybeSingle();
  if (error) throw new Error("Your staff access could not be checked");
  return parseStaff(data);
}

export async function listStaff(): Promise<StaffMember[]> {
  const { data, error } = await supabase.from("staff").select(COLUMNS).order("full_name");
  if (error) throw new Error("Staff could not be loaded");
  return (data ?? []).flatMap((row) => parseStaff(row) ?? []);
}

/** Database errors raised by the keep_one_admin trigger arrive with this message. */
function friendlyStaffError(message: string | undefined, fallback: string) {
  return message?.includes("At least one admin") ? "There must always be at least one admin." : fallback;
}

export async function updateStaffRole(id: string, role: StaffRole): Promise<void> {
  const { data, error } = await supabase.from("staff").update({ role }).eq("id", id).select("id");
  if (error) throw new Error(friendlyStaffError(error.message, "The role could not be changed"));
  // Row-level security turns an unauthorised update into "0 rows" rather than an error
  if (!data?.length) throw new Error("Only admins can change roles");
}

export async function removeStaff(id: string): Promise<void> {
  const { data, error } = await supabase.from("staff").delete().eq("id", id).select("id");
  if (error) throw new Error(friendlyStaffError(error.message, "The staff member could not be removed"));
  if (!data?.length) throw new Error("Only admins can remove staff");
}

export interface InviteStaffInput {
  email: string;
  fullName: string;
  role: StaffRole;
}

/**
 * Asks the invite-staff Edge Function to email an invitation and create the
 * staff record. The invitation link brings the new user to /set-password.
 */
export async function inviteStaff(input: InviteStaffInput): Promise<string> {
  const { data, error } = await supabase.functions.invoke("invite-staff", {
    body: { ...input, redirectTo: `${window.location.origin}/set-password` },
  });
  if (error) {
    // The function answers with { error: "..." } and an HTTP status
    let message = "The invitation could not be sent";
    const context: unknown = (error as { context?: unknown }).context;
    if (context instanceof Response) {
      try {
        const payload: unknown = await context.json();
        if (payload && typeof payload === "object" && typeof (payload as { error?: unknown }).error === "string")
          message = (payload as { error: string }).error;
      } catch {
        // keep the generic message
      }
    }
    throw new Error(message);
  }
  return typeof data?.id === "string" ? data.id : "";
}
