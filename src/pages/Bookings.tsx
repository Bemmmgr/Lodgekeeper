import { HiPlus } from "react-icons/hi2";
import { LinkButton } from "../ui/Button";
import BookingTable from "../features/bookings/BookingTable";
import BookingTableOperations from "../features/bookings/BookingTableOperations";
import styles from "../features/bookings/Bookings.module.css";

function Bookings() {
  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Bookings</h1>
        <LinkButton to="/bookings/new">
          <HiPlus aria-hidden="true" />
          New booking
        </LinkButton>
      </div>
      <BookingTableOperations />
      <BookingTable />
    </>
  );
}

export default Bookings;
