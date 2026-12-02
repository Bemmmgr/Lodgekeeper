import Table from "../../ui/Table";
import BookingStatus from "./BookingStatus";
import BookingRowActions from "./BookingRowActions";
import { bookingAmount, stayDetail, stayRange } from "./bookingDisplay";
import type { BookingListItem } from "./bookingTypes";
import styles from "./Bookings.module.css";

function BookingRow({ booking, readOnly = false }: { booking: BookingListItem; readOnly?: boolean }) {
  const { startDate, endDate, totalPrice, status, guests, cabins } = booking;

  return (
    <Table.Row>
      <div className={styles.cabin}>{cabins?.name ?? "Cabin unavailable"}</div>
      <div>
        <div className={styles.primary}>{guests?.fullName ?? "Guest unavailable"}</div>
        <div className={styles.secondary}>{guests?.email ?? "Email unavailable"}</div>
      </div>
      <div>
        <div className={styles.dates}>{stayRange(startDate, endDate)}</div>
        <div className={styles.secondary}>{stayDetail(booking)}</div>
      </div>
      <div>
        <BookingStatus status={status} />
      </div>
      <div className={styles.amount}>{bookingAmount(totalPrice)}</div>
      <BookingRowActions booking={booking} readOnly={readOnly} />
    </Table.Row>
  );
}

export default BookingRow;
