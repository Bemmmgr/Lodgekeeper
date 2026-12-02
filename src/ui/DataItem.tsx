import type { ReactNode } from "react";
import styles from "./Primitives.module.css";

function DataItem({ icon, label, children }: { icon: ReactNode; label: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.dataItem}>
      <span className={styles.dataLabel}>
        {icon}
        <span>{label}</span>
      </span>
      {children}
    </div>
  );
}

export default DataItem;
