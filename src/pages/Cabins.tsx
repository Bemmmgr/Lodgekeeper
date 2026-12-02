import CabinTable from "../features/cabins/CabinTable";
import AddCabin from "../features/cabins/AddCabin";
import CabinTableOperations from "../features/cabins/CabinTableOperations";
import { useIsAdmin } from "../features/staff/staffContext";
import styles from "../features/cabins/Cabins.module.css";

function Cabins() {
  const isAdmin = useIsAdmin();

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Cabins</h1>
        {isAdmin && <AddCabin />}
      </div>
      <CabinTableOperations />
      <CabinTable />
    </>
  );
}

export default Cabins;
