import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Primitives.module.css";

/** A text-only button, for back links and similar quiet actions. */
function ButtonText({ className, ...props }: ComponentPropsWithoutRef<"button">) {
  return <button type="button" className={cx(styles.buttonText, className)} {...props} />;
}

export default ButtonText;
