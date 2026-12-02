import type { ComponentPropsWithoutRef } from "react";
import styles from "./Primitives.module.css";

export function Flag(props: ComponentPropsWithoutRef<"img">) {
  return <img className={styles.flag} {...props} />;
}
