import CabinTable from "../features/cabins/CabinTable";
import AddCabin from "../features/cabins/AddCabin";
import CabinTableOperations from "../features/cabins/CabinTableOperations";
import { useIsAdmin } from "../features/staff/staffContext";
import NarrowPage from "../ui/NarrowPage";
import styles from "../features/cabins/Cabins.module.css";

function Cabins() {
  const isAdmin = useIsAdmin();

  return (
    <NarrowPage>
      <div className={styles.header}>
        <h1 className={styles.title}>Cabins</h1>
        {isAdmin && <AddCabin />}
      </div>
      <CabinTableOperations />
      <CabinTable />
    </NarrowPage>
  );
}

export default Cabins;
