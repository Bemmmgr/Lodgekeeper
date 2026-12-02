import type { ReactNode } from "react";
import { useIsAdmin } from "./staffContext";

/** Shows its content to admins only; other staff see a short explanation. */
function AdminOnly({ children }: { children: ReactNode }) {
  if (!useIsAdmin()) return <p role="alert">Only admins can open this page.</p>;
  return <>{children}</>;
}

export default AdminOnly;
