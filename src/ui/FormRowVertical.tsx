import { isValidElement, type ReactNode } from "react";
import styles from "./Form.module.css";

function FormRowVertical({ label, error, children }: { label?: string; error?: string; children: ReactNode }) {
  const id = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  return (
    <div className={styles.vertical}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default FormRowVertical;
