import type { ReactNode } from "react";
import styles from "./NarrowPage.module.css";

/** Page content for short tables and forms, so they don't stretch across a wide screen. */
function NarrowPage({ children }: { children: ReactNode }) {
  return <div className={styles.page}>{children}</div>;
}

export default NarrowPage;
