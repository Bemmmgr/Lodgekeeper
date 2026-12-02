import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Field.module.css";

const Textarea = forwardRef<HTMLTextAreaElement, ComponentPropsWithoutRef<"textarea">>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cx(styles.field, styles.textarea, className)} {...props} />;
});

export default Textarea;
