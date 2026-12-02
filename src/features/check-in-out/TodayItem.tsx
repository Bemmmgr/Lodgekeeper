import { LinkButton } from "../../ui/Button";
import CheckoutButton from "./CheckoutButton";
import type { TodayActivity } from "../../services/apiBookings";
import { cx } from "../../utils/cx";
import styles from "../dashboard/Dashboard.module.css";

function initials(name: string | null | undefined) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

function TodayItem({ activity }: { activity: TodayActivity }) {
  const { id, status, guest, numNights, cabinName } = activity;
  const arriving = status === "unconfirmed";
  const detail = [
    arriving ? "Arriving" : "Departing",
    cabinName && `Cabin ${cabinName}`,
    numNights !== null && `${numNights} ${numNights === 1 ? "night" : "nights"}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <li className={styles.row}>
      <span className={cx(styles.initials, arriving ? styles.arriving : styles.departing)} aria-hidden="true">
        {initials(guest?.fullName)}
      </span>
      <div className={styles.who}>
        <div className={styles.name}>{guest?.fullName ?? "Unknown guest"}</div>
        <div className={styles.detail}>{detail}</div>
      </div>
      {arriving ? (
        <LinkButton variation="soft" size="small" to={`/checkin/${id}`}>
          Check in
        </LinkButton>
      ) : (
        <CheckoutButton bookingId={id} />
      )}
    </li>
  );
}

export default TodayItem;
