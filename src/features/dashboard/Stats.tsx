import { formatCurrency } from "../../utils/helpers";
import type { StayMetrics } from "./dashboardMetrics";
import styles from "./Dashboard.module.css";

const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value * 100)}%`);
const money = (value: number | null) => (value === null ? "—" : formatCurrency(Math.round(value)).replace(/\.00$/, ""));

function Stats({ metrics, arrivals }: { metrics: StayMetrics; arrivals: number }) {
  const items = [
    { label: "Occupancy", value: percent(metrics.occupancy) },
    { label: "Avg. daily rate", value: money(metrics.adr) },
    { label: "RevPAR", value: money(metrics.revpar) },
    { label: "Arrivals", value: String(arrivals) },
  ];

  return (
    <dl className={styles.stats}>
      {items.map(({ label, value }) => (
        <div className={styles.stat} key={label}>
          <dd className={styles.statValue}>{value}</dd>
          <dt className={styles.statLabel}>{label}</dt>
        </div>
      ))}
    </dl>
  );
}

export default Stats;
