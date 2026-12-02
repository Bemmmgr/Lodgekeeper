import { cloneElement, isValidElement, type ReactNode } from "react";
import styles from "./Form.module.css";

interface Props {
  label?: string;
  /** Short help shown under the label and linked to the field. */
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** Label beside its field; without a label the children are the form's actions. */
function FormRow({ label, hint, error, children }: Props) {
  const id = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  const hintId = hint && id ? `${id}-hint` : undefined;
  const field =
    hintId && isValidElement<{ "aria-describedby"?: string }>(children)
      ? cloneElement(children, { "aria-describedby": hintId })
      : children;
  const labelElement = label && (
    <label className={styles.label} htmlFor={id}>
      {label}
    </label>
  );

  return (
    <div className={styles.row}>
      {label ? (
        <>
          {hint ? (
            <div className={styles.labelGroup}>
              {labelElement}
              <span className={styles.hint} id={hintId}>
                {hint}
              </span>
            </div>
          ) : (
            labelElement
          )}
          {field}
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
