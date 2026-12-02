import { Flag } from "../../ui/Flag";
import { bookingAmount, bookingDate, stayDetail, stayRange } from "./bookingDisplay";
import type { BookingDetailData } from "./bookingTypes";
import styles from "./BookingDetail.module.css";

function PaymentStatus({ isPaid }: { isPaid: boolean | null }) {
  if (isPaid === null) return <span className={styles.unknown}>Payment status unknown</span>;
  return isPaid ? <span className={styles.paid}>Paid</span> : <span className={styles.unpaid}>Will pay at property</span>;
}

function BookingDataBox({ booking }: { booking: BookingDetailData }) {
  const { created_at, startDate, endDate, numNights, numGuests, cabinPrice, extrasPrice, totalPrice, hasBreakfast, observations, isPaid, guests, cabins } =
    booking;
  const extraGuests = numGuests !== null && numGuests > 1 ? ` + ${numGuests - 1} ${numGuests === 2 ? "guest" : "guests"}` : "";

  return (
    <>
      <div className={styles.summary}>
        <p className={styles.stay}>
          {numNights ?? "Unknown"} {numNights === 1 ? "night" : "nights"} in Cabin {cabins?.name ?? "unavailable"}
        </p>
        <p className={styles.when}>
          {stayRange(startDate, endDate)} · {stayDetail(booking).split(" · ").slice(1).join(" · ") || bookingDate(startDate)}
        </p>
      </div>

      <div className={styles.columns}>
        <section aria-labelledby="guest-title">
          <h2 id="guest-title" className={styles.sectionTitle}>
            Guest
          </h2>
          <dl className={styles.list}>
            <dt>Name</dt>
            <dd>
              {guests?.countryFlag && <Flag src={guests.countryFlag} alt={`Flag of ${guests.nationality ?? "unknown country"}`} />}
              {(guests?.fullName ?? "Guest unavailable") + extraGuests}
            </dd>
            <dt>Email</dt>
            <dd>{guests?.email ?? "Unavailable"}</dd>
            <dt>National ID</dt>
            <dd>{guests?.nationalID ?? "Unavailable"}</dd>
            <dt>Breakfast</dt>
            <dd>{hasBreakfast === null ? "Unknown" : hasBreakfast ? "Included" : "Not included"}</dd>
            {observations && (
              <>
                <dt>Notes</dt>
                <dd>{observations}</dd>
              </>
            )}
          </dl>
        </section>

        <section aria-labelledby="payment-title">
          <h2 id="payment-title" className={styles.sectionTitle}>
            Payment
          </h2>
          <p className={styles.total}>{bookingAmount(totalPrice)}</p>
          <p className={styles.breakdown}>
            {bookingAmount(cabinPrice)} cabin{hasBreakfast ? ` + ${bookingAmount(extrasPrice)} breakfast` : ""}
          </p>
          <PaymentStatus isPaid={isPaid} />
        </section>
      </div>

      <p className={styles.booked}>Booked {bookingDate(created_at, "EEE, MMM d yyyy, p")}</p>
    </>
  );
}

export default BookingDataBox;
