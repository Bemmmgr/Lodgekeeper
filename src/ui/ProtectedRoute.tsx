import Spinner from "./Spinner";
import { useUser } from "../features/authentication/useUser";
import { useNavigate } from "react-router-dom";
import { useEffect, type ReactNode } from "react";
import styles from "./AuthLayout.module.css";

/** Renders its children only for a signed-in user; otherwise goes to /login. */
function ProtectedRoute({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  // 1. load the authenticated user
  const { isLoading, isAuthenticated } = useUser();

  // 3. if no authenticated user, redirected to /login page
  useEffect(
    function () {
      if (!isAuthenticated && !isLoading) navigate("/login");
    },
    [isAuthenticated, isLoading, navigate],
  );

  // 2. While loading, show a spinner
  if (isLoading)
    return (
      <div className={styles.fullPage}>
        <Spinner />
      </div>
    );

  // 4. if there is a user, render app
  return isAuthenticated ? <>{children}</> : null;
}

export default ProtectedRoute;
