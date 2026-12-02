import { averageNights, stayLengthData } from "./stayLength";
import type { StayRow } from "./dashboardMetrics";
import styles from "./Dashboard.module.css";

const RADIUS = 84;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GAP = 3;

// Share of arrivals per length of stay, as a ring in one ordered green scale
function StayLengthChart({ stays }: { stays: Pick<StayRow, "numNights">[] }) {
  const slices = stayLengthData(stays);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  const average = averageNights(stays);

  let start = 0;
  const arcs = slices.map((slice) => {
    const length = (slice.value / total) * CIRCUMFERENCE;
    const visible = slices.length > 1 ? Math.max(length - GAP, 1) : length;
    const arc = { ...slice, dash: `${visible} ${CIRCUMFERENCE - visible}`, offset: -start, share: Math.round((slice.value / total) * 100) };
    start += length;
    return arc;
  });

  return (
    <section aria-labelledby="stay-length-title">
      <div className={styles.sectionHead}>
        <h2 id="stay-length-title" className={styles.sectionTitle}>
          Length of stay
        </h2>
        <p className={styles.muted}>Arrivals in period</p>
      </div>

      {total === 0 ? (
        <p className={styles.empty}>No arrivals in this period.</p>
      ) : (
        <div className={styles.ringLayout}>
          <div className={styles.ring}>
            <svg width="208" height="208" viewBox="0 0 208 208" aria-hidden="true">
              <g transform="rotate(-90 104 104)">
                {arcs.map((arc) => (
                  <circle
                    key={arc.duration}
                    cx="104"
                    cy="104"
                    r={RADIUS}
                    fill="none"
                    stroke={`var(--seq-${arc.step})`}
                    strokeWidth="20"
                    strokeDasharray={arc.dash}
                    strokeDashoffset={arc.offset}
                  />
                ))}
              </g>
            </svg>
            <div className={styles.ringCenter}>
              <span className={styles.ringValue}>{average === null ? "—" : average.toFixed(1)}</span>
              <span className={styles.muted}>nights on average</span>
            </div>
          </div>
          <ul className={styles.ringKey}>
            {arcs.map((arc) => (
              <li key={arc.duration}>
                <span className={styles.dot} style={{ background: `var(--seq-${arc.step})` }} />
                <span>{arc.duration}</span>
                <span className={styles.share}>{arc.share}%</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export default StayLengthChart;
