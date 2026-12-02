import type { ComponentPropsWithoutRef } from "react";
import { cx } from "../utils/cx";
import styles from "./Form.module.css";

type FormType = "regular" | "modal";

function Form({ type = "regular", className, ...props }: { type?: FormType } & ComponentPropsWithoutRef<"form">) {
  return <form className={cx(styles.form, type === "modal" && styles.modal, className)} {...props} />;
}

export default Form;
