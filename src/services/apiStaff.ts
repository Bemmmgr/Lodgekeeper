import supabase from "./supabase";
import { isStaffRole, type StaffMember, type StaffRole } from "../features/staff/staffTypes";

const COLUMNS = "id, email, full_name, role, created_at";

function parseStaff(row: unknown): StaffMember | null {
  if (!row || typeof row !== "object") return null;
  const { id, email, full_name, role, created_at } = row as Record<string, unknown>;
  if (typeof id !== "string" || typeof email !== "string" || !isStaffRole(role)) return null;
  return {
    id,
    email,
    full_name: typeof full_name === "string" ? full_name : "",
    role,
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
