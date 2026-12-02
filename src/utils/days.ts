// Booking dates are stored at UTC midnight in "timestamp without time zone"
// columns. Working with whole UTC day numbers keeps date arithmetic exact and
// independent of the browser's time zone.

export const DAY_MS = 86_400_000;

function hasTimezone(value: string) {
  return /(z|[+-]\d\d:?\d\d)$/i.test(value);
}

/** Whole UTC day number of a date, an ISO date ("2026-12-02") or an ISO timestamp. */
export function dayNumber(value: string | Date): number {
  if (value instanceof Date) return Math.floor(value.getTime() / DAY_MS);
  const iso = value.length === 10 ? `${value}T00:00:00Z` : hasTimezone(value) ? value : `${value}Z`;
  return Math.floor(Date.parse(iso) / DAY_MS);
}

/** ISO timestamp at UTC midnight of a day number. */
export function dayToIso(day: number): string {
  return new Date(day * DAY_MS).toISOString();
}

/** "YYYY-MM-DD" of a day number, the value format of date inputs. */
export function dayToDateInput(day: number): string {
  return dayToIso(day).slice(0, 10);
}

/** Timestamp-without-time-zone value for a day number, as stored in bookings. */
export function dayToTimestamp(day: number): string {
  return dayToIso(day).slice(0, 19);
}
