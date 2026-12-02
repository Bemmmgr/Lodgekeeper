import type { ComponentPropsWithoutRef } from "react";
import styles from "./Primitives.module.css";

/** A text-only button, for back links and similar quiet actions. */
function ButtonText(props: ComponentPropsWithoutRef<"button">) {
  return <button type="button" className={styles.buttonText} {...props} />;
}

export default ButtonText;
