import type { ComponentPropsWithoutRef } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cx } from "../utils/cx";
import styles from "./Button.module.css";

type Variation = "primary" | "secondary" | "soft" | "ghost" | "danger";
type Size = "small" | "medium" | "large";

interface Look {
  variation?: Variation;
  size?: Size;
}

const look = (variation: Variation, size: Size, className?: string) =>
  cx(styles.button, styles[variation], styles[size], className);

function Button({ variation = "primary", size = "medium", className, ...props }: Look & ComponentPropsWithoutRef<"button">) {
  // No default type: buttons inside forms still submit, as with a plain <button>
  return <button className={look(variation, size, className)} {...props} />;
}

/** A link that looks like a button, for navigation. */
export function LinkButton({ variation = "primary", size = "medium", className, ...props }: Look & LinkProps) {
  return <Link className={look(variation, size, className)} {...props} />;
}

export default Button;
