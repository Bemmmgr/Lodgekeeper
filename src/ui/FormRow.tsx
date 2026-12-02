import { isValidElement, type ReactNode } from "react";
import styles from "./Form.module.css";

/** Label beside its field; without a label the children are the form's actions. */
function FormRow({ label, error, children }: { label?: string; error?: string; children: ReactNode }) {
  const id = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  return (
    <div className={styles.row}>
      {label ? (
        <>
          <label className={styles.label} htmlFor={id}>
            {label}
          </label>
          {children}
        </>
      ) : (
        <div className={styles.actions}>{children}</div>
      )}
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default FormRow;
