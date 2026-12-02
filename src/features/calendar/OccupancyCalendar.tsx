import { Link, useSearchParams } from "react-router-dom";
import type { CSSProperties } from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import { useCabins } from "../cabins/useCabins";
import { useCalendar } from "./useCalendar";
import { CALENDAR_DAYS, calendarDays, calendarMonths, calendarRows, windowOccupancy, type CalendarBar } from "./calendarLayout";
import { dayNumber, dayToDateInput } from "../../utils/days";
import { formatDay } from "../dashboard/dashboardMetrics";
import { cx } from "../../utils/cx";
import styles from "./Calendar.module.css";

const STATUS_LABEL: Record<string, string> = {
  unconfirmed: "Unconfirmed",
  "checked-in": "Checked in",
  "checked-out": "Checked out",
};
const SWATCH: Record<string, string> = {
  "checked-in": "var(--accent-fill)",
  unconfirmed: "var(--status-unconfirmed-fg)",
  "checked-out": "var(--status-checked-out-fg)",
};

function barLabel(bar: CalendarBar, cabinName: string) {
  const status = STATUS_LABEL[bar.status] ?? bar.status;
  return `${bar.guestName}, ${cabinName}, ${formatDay(dayNumber(bar.startDate))} to ${formatDay(dayNumber(bar.endDate))}, ${status}`;
}

function OccupancyCalendar() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { firstDay, data: bookings, isLoading, isError, isFetching, refetch } = useCalendar();
  const { cabins, isLoading: cabinsLoading, isError: cabinsError } = useCabins();

  function goTo(day: number | null) {
    const next = new URLSearchParams(searchParams);
    if (day === null) next.delete("from");
    else next.set("from", dayToDateInput(day));
    setSearchParams(next);
  }

  if (isLoading || cabinsLoading) return <Spinner />;
  if (isError || cabinsError || !cabins || !bookings)
    return (
      <div role="alert">
        <p>The calendar could not be loaded.</p>
        <Button size="small" variation="secondary" onClick={() => void refetch()}>Retry</Button>
      </div>
    );

  const days = calendarDays(firstDay);
  const rows = calendarRows(cabins, bookings, firstDay);
  const share = windowOccupancy(rows);
  const today = dayNumber(new Date());
  const lastDay = firstDay + CALENDAR_DAYS - 1;
  const at = (column: number, span = 1): CSSProperties => ({ gridColumn: `${column} / span ${span}` });

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Calendar</h1>
        <div className={styles.nav}>
          <Button className={styles.iconButton} variation="ghost" aria-label="Previous week" onClick={() => goTo(firstDay - 7)}>
            <HiChevronLeft aria-hidden="true" />
          </Button>
          <p className={styles.range} aria-live="polite">
            {formatDay(firstDay)} – {formatDay(lastDay)}
          </p>
          <Button className={styles.iconButton} variation="ghost" aria-label="Next week" onClick={() => goTo(firstDay + 7)}>
            <HiChevronRight aria-hidden="true" />
          </Button>
          <Button variation="soft" onClick={() => goTo(null)}>
            Today
          </Button>
        </div>
      </div>

      <div className={styles.summary}>
        <span>
          {share === null ? "" : `${Math.round(share * 100)}% of nights booked in these four weeks`}
          {isFetching ? " · updating…" : ""}
        </span>
        <ul className={styles.legend} aria-label="Legend">
          {Object.entries(STATUS_LABEL).map(([status, label]) => (
            <li key={status}>
              <span className={styles.swatch} style={{ background: SWATCH[status] }} />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.scroller}>
        <div className={styles.grid} style={{ "--days": CALENDAR_DAYS } as CSSProperties} aria-label="Cabin occupancy calendar">
          <div className={styles.corner} />
          {calendarMonths(days).map((month) => (
            <div key={month.column} className={styles.month} style={at(month.column + 2, month.span)}>
              {month.label}
            </div>
          ))}
          {days.map((d, column) => (
            <div
              key={d.day}
              className={cx(styles.day, d.isWeekend && styles.weekend, d.isToday && styles.today)}
              style={at(column + 2)}
              aria-current={d.isToday ? "date" : undefined}
            >
              <span>{d.weekday}</span>
              <strong>{d.dayOfMonth}</strong>
            </div>
          ))}

          {rows.map((row) => {
            const name = row.cabin.name ?? `Cabin ${row.cabin.id}`;
            const free = new Set(row.freeColumns);
            return [
              <div key={`name-${row.cabin.id}`} className={styles.cabin}>
                {name}
              </div>,
              <div key={`lane-${row.cabin.id}`} className={styles.lane} aria-label={`${name}: ${row.bars.length} stays in view`}>
                {days.map((d, column) => (
                  <div key={d.day} className={cx(styles.night, d.isWeekend && styles.weekend)} style={at(column + 1)}>
                    {free.has(column) && d.day >= today && (
                      <Link
                        className={styles.free}
                        to={`/bookings/new?cabin=${row.cabin.id}&start=${d.date}`}
                        tabIndex={-1}
                        aria-label={`New booking: ${name} from ${formatDay(d.day)}`}
                        title={`New booking: ${name} from ${formatDay(d.day)}`}
                      />
                    )}
                  </div>
                ))}
                {row.bars.map((bar) => (
                  <Link
                    key={bar.bookingId}
                    to={`/bookings/${bar.bookingId}`}
                    className={cx(styles.bar, styles[bar.status], bar.startsBefore && styles.openStart, bar.endsAfter && styles.openEnd)}
                    style={at(bar.column + 1, bar.span)}
                    aria-label={barLabel(bar, name)}
                    title={barLabel(bar, name)}
                  >
                    <span>{bar.guestName}</span>
                  </Link>
                ))}
              </div>,
            ];
          })}
          <div className={styles.end} />
        </div>
      </div>
    </>
  );
}

export default OccupancyCalendar;
