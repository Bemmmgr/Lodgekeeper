import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Primitives.module.css";

type RowType = "horizontal" | "vertical";

function Row({ type = "vertical", className, ...props }: { type?: RowType } & ComponentPropsWithoutRef<"div">) {
  return <div className={cx(styles.row, styles[type], className)} {...props} />;
}

export default Row;
