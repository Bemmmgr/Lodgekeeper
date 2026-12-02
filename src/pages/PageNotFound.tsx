import AuthLayout from "../ui/AuthLayout";
import Button from "../ui/Button";
import { useMoveBack } from "../hooks/useMoveBack";
import styles from "../ui/AuthLayout.module.css";

function PageNotFound() {
  const moveBack = useMoveBack();

  return (
    <AuthLayout title="This page doesn't exist">
      <p className={styles.text}>The link may be out of date, or the address mistyped.</p>
      <div>
        <Button variation="secondary" onClick={moveBack}>
          &larr; Go back
        </Button>
      </div>
    </AuthLayout>
  );
}

export default PageNotFound;
