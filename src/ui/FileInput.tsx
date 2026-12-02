import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Field.module.css";

const FileInput = forwardRef<HTMLInputElement, ComponentPropsWithoutRef<"input">>(function FileInput({ className, ...props }, ref) {
  return <input ref={ref} type="file" className={cx(styles.file, className)} {...props} />;
});

export default FileInput;
