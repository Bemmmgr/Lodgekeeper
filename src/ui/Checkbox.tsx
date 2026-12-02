import type { ChangeEventHandler, ReactNode } from "react";
import styles from "./Primitives.module.css";

interface CheckboxProps {
  checked: boolean;
  onChange: ChangeEventHandler<HTMLInputElement>;
  disabled?: boolean;
  id: string;
  children: ReactNode;
}

function Checkbox({ checked, onChange, disabled = false, id, children }: CheckboxProps) {
  return (
    <div className={styles.checkbox}>
      <input type="checkbox" id={id} checked={checked} onChange={onChange} disabled={disabled} />
      <label htmlFor={id}>{children}</label>
    </div>
  );
}

export default Checkbox;
