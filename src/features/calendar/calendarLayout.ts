// Layout for the occupancy calendar: one row per cabin, one column per night,
// and one bar per stay clipped to the visible window.

import { DAY_MS, dayNumber, dayToDateInput } from "../../utils/days";

export const CALENDAR_DAYS = 28;

export interface CalendarBooking {
  id: number;
  cabinId: number | null;
  startDate: string | null;
  endDate: string | null;
  status: string | null;
  numGuests: number | null;
  guests: { fullName: string | null } | null;
}

export interface CalendarCabin {
  id: number;
  name: string | null;
}

export interface CalendarDay {
  day: number;
  /** "YYYY-MM-DD" */
  date: string;
  weekday: string;
  dayOfMonth: number;
  monthLabel: string | null;
  isToday: boolean;
  isWeekend: boolean;
}

export interface CalendarBar {
  bookingId: number;
  guestName: string;
  status: string;
  numGuests: number | null;
  /** First visible night, 0-based column in the window. */
  column: number;
  span: number;
  startsBefore: boolean;
  endsAfter: boolean;
  startDate: string;
  endDate: string;
}

export interface CalendarRow {
  cabin: CalendarCabin;
  bars: CalendarBar[];
  /** Window columns without a stay, where a new booking can start. */
  freeColumns: number[];
}

const weekdayFormat = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** Monday of the week containing a day. */
export function mondayOf(day: number): number {
  const weekday = new Date(day * DAY_MS).getUTCDay();
  return day - ((weekday + 6) % 7);
}

/** First day of the window: the Monday of the week in `from`, or of this week. */
export function calendarStart(from: string | null, today: Date = new Date()): number {
  const valid = from !== null && /^\d{4}-\d{2}-\d{2}$/.test(from) && Number.isFinite(dayNumber(from));
  return mondayOf(valid ? dayNumber(from) : dayNumber(today));
}

export function calendarDays(firstDay: number, today: Date = new Date(), count = CALENDAR_DAYS): CalendarDay[] {
  const todayDay = dayNumber(today);
  return Array.from({ length: count }, (_, index) => {
    const day = firstDay + index;
    const date = new Date(day * DAY_MS);
    const weekday = date.getUTCDay();
    return {
      day,
      date: dayToDateInput(day),
      weekday: weekdayFormat.format(date),
      dayOfMonth: date.getUTCDate(),
      monthLabel: index === 0 || date.getUTCDate() === 1 ? monthFormat.format(date) : null,
      isToday: day === todayDay,
      isWeekend: weekday === 0 || weekday === 6,
    };
  });
}

export function calendarRows(
  cabins: CalendarCabin[],
  bookings: CalendarBooking[],
  firstDay: number,
  count = CALENDAR_DAYS,
): CalendarRow[] {
  const lastDay = firstDay + count - 1;
  const sortedCabins = [...cabins].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));

  return sortedCabins.map((cabin) => {
    const occupied = new Set<number>();
    const bars: CalendarBar[] = [];
    for (const booking of bookings) {
      if (booking.cabinId !== cabin.id || !booking.startDate || !booking.endDate) continue;
      const start = dayNumber(booking.startDate);
      const end = dayNumber(booking.endDate); // checkout day, not a night
      const first = Math.max(start, firstDay);
      const last = Math.min(end - 1, lastDay);
      if (!Number.isFinite(start) || !Number.isFinite(end) || last < first) continue;
      for (let day = first; day <= last; day++) occupied.add(day - firstDay);
      bars.push({
        bookingId: booking.id,
        guestName: booking.guests?.fullName ?? "Unknown guest",
        status: booking.status ?? "unknown",
        numGuests: booking.numGuests,
        column: first - firstDay,
        span: last - first + 1,
        startsBefore: start < firstDay,
        endsAfter: end - 1 > lastDay,
        startDate: dayToDateInput(start),
        endDate: dayToDateInput(end),
      });
    }
    bars.sort((a, b) => a.column - b.column);
    const freeColumns = Array.from({ length: count }, (_, column) => column).filter((column) => !occupied.has(column));
    return { cabin, bars, freeColumns };
  });
}

/** Share of cabin-nights in the window that are booked (any status). */
export function windowOccupancy(rows: CalendarRow[], count = CALENDAR_DAYS): number | null {
  if (rows.length === 0) return null;
  const booked = rows.reduce((sum, row) => sum + (count - row.freeColumns.length), 0);
  return booked / (rows.length * count);
}
