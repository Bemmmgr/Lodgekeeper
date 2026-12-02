import type { HTMLAttributes } from "react";
import { cx } from "../utils/cx";
import styles from "./Heading.module.css";

type Level = "h1" | "h2" | "h3" | "h4";

/** The style follows `type`, or the rendered element (`as`) when no type is given. */
function Heading({ type, as: Tag = "h1", className, ...props }: { as?: Level; type?: Level } & HTMLAttributes<HTMLHeadingElement>) {
  return <Tag className={cx(styles.heading, styles[type ?? Tag], className)} {...props} />;
}

export default Heading;
