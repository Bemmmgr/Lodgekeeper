import type { StaffMember, StaffRole } from "../features/staff/staffTypes";

export function staffMember(role: StaffRole = "admin", overrides: Partial<StaffMember> = {}): StaffMember {
  return {
    id: `${role}-id`,
    email: `${role}@example.com`,
    full_name: role === "admin" ? "Ada Admin" : "Fred Desk",
    role,
    is_demo: false,
    created_at: "2026-12-01T10:00:00Z",
    ...overrides,
  };
}
