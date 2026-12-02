export type StaffRole = "admin" | "front_desk";

export interface StaffMember {
  id: string;
  email: string;
  full_name: string;
  role: StaffRole;
  created_at: string;
}

export const ROLE_LABEL: Record<StaffRole, string> = {
  admin: "Admin",
  front_desk: "Front desk",
};

export function isStaffRole(value: unknown): value is StaffRole {
  return value === "admin" || value === "front_desk";
}
