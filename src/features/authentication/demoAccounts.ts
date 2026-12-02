import type { StaffRole } from "../staff/staffTypes";

export interface DemoAccount {
  role: StaffRole;
  label: string;
  email: string;
  password: string;
}

type Env = Partial<Record<"VITE_DEMO_ADMIN_EMAIL" | "VITE_DEMO_FRONT_DESK_EMAIL" | "VITE_DEMO_PASSWORD", string>>;

/**
 * The shared accounts of the public demo. These values are meant to be public:
 * the accounts are flagged is_demo in the database, which turns off staff
 * management, and the data is reset on a schedule.
 */
export function demoAccounts(env: Env = import.meta.env): DemoAccount[] {
  const password = env.VITE_DEMO_PASSWORD?.trim();
  if (!password) return [];
  const accounts: DemoAccount[] = [];
  const admin = env.VITE_DEMO_ADMIN_EMAIL?.trim();
  const frontDesk = env.VITE_DEMO_FRONT_DESK_EMAIL?.trim();
  if (admin) accounts.push({ role: "admin", label: "Admin", email: admin, password });
  if (frontDesk) accounts.push({ role: "front_desk", label: "Front desk", email: frontDesk, password });
  return accounts;
}
