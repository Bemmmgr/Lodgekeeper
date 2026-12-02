import type { FallbackProps } from "react-error-boundary";
import AuthLayout from "./AuthLayout";
import Button from "./Button";
import styles from "./AuthLayout.module.css";

// Shown by the top-level error boundary
function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <AuthLayout title="Something went wrong">
      <p className={styles.text}>{error instanceof Error ? error.message : String(error)}</p>
      <div>
        <Button onClick={resetErrorBoundary}>Try again</Button>
      </div>
    </AuthLayout>
  );
}

export default ErrorFallback;
