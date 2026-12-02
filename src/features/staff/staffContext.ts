import { createContext, useContext } from "react";
import type { StaffMember } from "./staffTypes";

/** The signed-in user's staff record, provided by StaffGate. */
export const StaffContext = createContext<StaffMember | null>(null);

export function useCurrentStaff(): StaffMember | null {
  return useContext(StaffContext);
}

/** Whether to show admin-only controls. The database enforces the same rule. */
export function useIsDemo(): boolean {
  return useCurrentStaff()?.is_demo === true;
}

export function useIsAdmin(): boolean {
  return useCurrentStaff()?.role === "admin";
}
