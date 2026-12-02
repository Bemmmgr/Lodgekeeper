import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Field.module.css";

const Input = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input">>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cx(styles.field, className)} {...props} />;
});

export default Input;
