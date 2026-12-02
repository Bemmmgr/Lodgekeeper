import Spinner from "../../ui/Spinner";
import TodayItem from "./TodayItem";
import { useTodayActivity } from "./useTodayActivity";
import styles from "../dashboard/Dashboard.module.css";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function TodayActivity() {
  const { isLoading, isError, data: activities } = useTodayActivity();
  const arrivals = activities?.filter((a) => a.status === "unconfirmed").length ?? 0;
  const departures = (activities?.length ?? 0) - arrivals;

  return (
    <section aria-labelledby="today-title">
      <div className={styles.sectionHead}>
        <h2 id="today-title" className={styles.sectionTitle}>
          Today
        </h2>
        {activities && activities.length > 0 && (
          <p className={styles.muted}>
            {count(arrivals, "arrival")} · {count(departures, "departure")}
          </p>
        )}
      </div>

      {isLoading ? (
        <Spinner />
      ) : isError || !activities ? (
        <p className={styles.empty} role="alert">
          Today's arrivals and departures could not be loaded.
        </p>
      ) : activities.length > 0 ? (
        <ul className={styles.list}>
          {activities.map((activity) => (
            <TodayItem activity={activity} key={activity.id} />
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>No arrivals or departures today.</p>
      )}
    </section>
  );
}

export default TodayActivity;
