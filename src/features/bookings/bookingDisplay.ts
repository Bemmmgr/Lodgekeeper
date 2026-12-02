import { format, isToday, isValid, parseISO } from "date-fns";
import { DAY_MS, dayNumber } from "../../utils/days";
import { formatCurrency, formatDistanceFromNow } from "../../utils/helpers";

function date(value: string | null): Date | null {
  if (value === null) return null;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : null;
}

export function bookingDate(value: string | null, pattern = "MMM dd yyyy"): string {
  const parsed = date(value);
  return parsed ? format(parsed, pattern) : "Date unavailable";
}

export function bookingRelativeDate(value: string | null): string {
  const parsed = date(value);
  if (!parsed || value === null) return "Date unavailable";
  return isToday(parsed) ? "Today" : formatDistanceFromNow(value);
}

export function bookingAmount(value: number | null): string {
  return value === null ? "Unavailable" : formatCurrency(value);
}

const MONTH_DAY = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const YEAR = new Intl.DateTimeFormat("en-US", { year: "numeric", timeZone: "UTC" });

/** "Dec 3 → Dec 6", with the year added when the stay is not in the current year. */
export function stayRange(startDate: string | null, endDate: string | null, today: Date = new Date()): string {
  if (startDate === null || endDate === null) return "Dates unavailable";
  const start = new Date(dayNumber(startDate) * DAY_MS);
  const end = new Date(dayNumber(endDate) * DAY_MS);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "Dates unavailable";
  const range = `${MONTH_DAY.format(start)} → ${MONTH_DAY.format(end)}`;
  return YEAR.format(end) === YEAR.format(today) ? range : `${range}, ${YEAR.format(end)}`;
}

function relativeDay(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  if (days === -1) return "yesterday";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

/** "3 nights · arrives tomorrow": length of stay and where the guest is in it. */
export function stayDetail(
  booking: { startDate: string | null; endDate: string | null; numNights: number | null; status: string | null },
  today: Date = new Date(),
): string {
  const { startDate, endDate, numNights, status } = booking;
  const nights = numNights === null ? null : `${numNights} ${numNights === 1 ? "night" : "nights"}`;
  const now = dayNumber(today);
  let moment: string | null = null;
  if (status === "unconfirmed" && startDate) {
    const days = dayNumber(startDate) - now;
    moment = days >= 0 ? `arrives ${relativeDay(days)}` : `was due ${relativeDay(days)}`;
  } else if (status === "checked-in" && endDate) {
    const days = dayNumber(endDate) - now;
    moment = days >= 0 ? `leaves ${relativeDay(days)}` : `was due to leave ${relativeDay(days)}`;
  } else if (status === "checked-out" && endDate) {
    moment = `left ${relativeDay(dayNumber(endDate) - now)}`;
  }
  return [nights, moment].filter(Boolean).join(" · ") || "Length unavailable";
}
