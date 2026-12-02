import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Form.module.css";

type FormType = "regular" | "modal" | "settings";

function Form({ type = "regular", className, ...props }: { type?: FormType } & ComponentPropsWithoutRef<"form">) {
  return <form className={cx(styles.form, type !== "regular" && styles[type], className)} {...props} />;
}

export default Form;
