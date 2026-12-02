import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./ButtonGroup.module.css";

function ButtonGroup({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cx(styles.group, className)} {...props} />;
}

export default ButtonGroup;
