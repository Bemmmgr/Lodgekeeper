import styles from "./Primitives.module.css";

function Empty({ resourceName }: { resourceName: string }) {
  return <p className={styles.empty}>No {resourceName} could be found.</p>;
}

export default Empty;
