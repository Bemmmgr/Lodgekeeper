import Spinner from "./Spinner";
import styles from "./AuthLayout.module.css";

/** A centred spinner for screens shown before the app layout exists. */
function FullPageSpinner() {
  return (
    <div className={styles.fullPage}>
      <Spinner />
    </div>
  );
}

export default FullPageSpinner;
