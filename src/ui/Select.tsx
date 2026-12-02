import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Select.module.css";

export interface SelectOption {
  value: string | number;
  label: string;
}
type SelectProps = Omit<ComponentPropsWithoutRef<"select">, "type"> & {
  options: SelectOption[];
  /** "white": the quiet toolbar style */
  type?: "white";
};

function Select({ options, value, onChange, type, className, ...props }: SelectProps) {
  return (
    <select value={value} onChange={onChange} className={cx(styles.select, type === "white" && styles.quiet, className)} {...props}>
      {options.map((option) => (
        <option value={option.value} key={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default Select;
