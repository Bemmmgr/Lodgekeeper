import type { ReactNode } from "react";
import styles from "./TableOperations.module.css";

function TableOperations({ children }: { children: ReactNode }) {
  return <div className={styles.operations}>{children}</div>;
}

export default TableOperations;
