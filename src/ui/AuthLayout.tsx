import type { ReactNode } from "react";
import Logo from "./Logo";
import styles from "./AuthLayout.module.css";

/** Centred single column for sign-in pages, error pages and similar. */
function AuthLayout({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.panel}>
        <Logo />
        <h1 className={styles.title}>{title}</h1>
        {children}
      </div>
    </main>
  );
}

export default AuthLayout;
