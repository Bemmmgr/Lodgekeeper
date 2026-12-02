import { useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import TodayItem from "./TodayItem";
import { useTodayActivity } from "./useTodayActivity";
import styles from "../dashboard/Dashboard.module.css";

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** Rows shown before the list is expanded */
export const TODAY_PREVIEW = 5;

function TodayActivity() {
  const { isLoading, isError, data: activities } = useTodayActivity();
  const [expanded, setExpanded] = useState(false);
  const hidden = Math.max((activities?.length ?? 0) - TODAY_PREVIEW, 0);
  const shown = expanded ? activities : activities?.slice(0, TODAY_PREVIEW);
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
        <>
          <ul className={styles.list} id="today-list">
            {shown?.map((activity) => (
              <TodayItem activity={activity} key={activity.id} />
            ))}
          </ul>
          {hidden > 0 && (
            <Button
              variation="ghost"
              size="small"
              className={styles.more}
              aria-expanded={expanded}
              aria-controls="today-list"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? "Show less" : `Show ${hidden} more`}
              <HiChevronDown aria-hidden="true" />
            </Button>
          )}
        </>
      ) : (
        <p className={styles.empty}>No arrivals or departures today.</p>
      )}
    </section>
  );
}

export default TodayActivity;
