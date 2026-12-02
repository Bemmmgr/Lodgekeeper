import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import Spinner from "./Spinner";
import Sidebar from "./Sidebar";
import styles from "./AppLayout.module.css";

function AppLayout() {
  return (
    <div className={styles.layout}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.content}>
          {/* Keeps the sidebar on screen while the next page loads */}
          <Suspense fallback={<Spinner />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

export default AppLayout;
