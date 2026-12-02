import { cx } from "../../utils/cx";
import styles from "./Bookings.module.css";

const LABEL: Record<string, string> = {
  unconfirmed: "Unconfirmed",
  "checked-in": "Checked in",
  "checked-out": "Checked out",
};

export default function BookingStatus({ status }: { status: string | null }) {
  return <span className={cx(styles.status, status !== null && styles[status])}>{status ? LABEL[status] ?? status.replace(/-/g, " ") : "Unknown status"}</span>;
}
