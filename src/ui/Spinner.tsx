import type { ComponentPropsWithoutRef } from "react";
import styles from "./Primitives.module.css";

function Spinner(props: ComponentPropsWithoutRef<"div">) {
  return <div className={styles.spinner} {...props} />;
}

export default Spinner;
