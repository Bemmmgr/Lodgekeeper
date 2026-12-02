// Dashboard metrics for a selected period ending today.
//
// Booking dates are stored at UTC midnight, so all date arithmetic here works on
// whole UTC day numbers. A stay from startDate to endDate occupies the nights
// startDate .. endDate - 1; the checkout day itself is not a night.

export const DASHBOARD_RANGES = [7, 30, 90, 180] as const;
export type DashboardRange = (typeof DASHBOARD_RANGES)[number];
export const DEFAULT_DASHBOARD_RANGE: DashboardRange = 30;

/** Ranges longer than this are charted per week instead of per day. */
const DAILY_CHART_MAX_DAYS = 90;
const DAY_MS = 86_400_000;
const OCCUPIED_STATUSES = new Set(["checked-in", "checked-out"]);

export interface DashboardPeriod {
  days: DashboardRange;
  /** First night in the period (UTC day number). */
  firstDay: number;
  /** Last night in the period, today (UTC day number). */
  lastDay: number;
}

export interface StayRow {
  startDate: string | null;
  endDate: string | null;
  numNights: number | null;
  status: string | null;
  cabinPrice: number | null;
  extrasPrice: number | null;
}

export interface StayMetrics {
  occupiedNights: number;
  availableNights: number;
  roomRevenue: number;
  extrasRevenue: number;
  totalRevenue: number;
  /** Share of available cabin-nights that were occupied; null without cabins. */
  occupancy: number | null;
  /** Average daily rate: room revenue per occupied night; null without occupied nights. */
  adr: number | null;
  /** Room revenue per available cabin-night; null without cabins. */
  revpar: number | null;
}

export interface RevenuePoint {
  label: string;
  room: number;
  extras: number;
}

export function parseDashboardDays(value: string | null): DashboardRange {
  const days = Number(value);
  return (DASHBOARD_RANGES as readonly number[]).includes(days)
    ? (days as DashboardRange)
    : DEFAULT_DASHBOARD_RANGE;
}

function hasTimezone(value: string) {
  return /(z|[+-]\d\d:?\d\d)$/i.test(value);
}

/** Whole UTC day number of a date, an ISO date ("2026-12-02") or an ISO timestamp. */
export function dayNumber(value: string | Date): number {
  if (value instanceof Date) return Math.floor(value.getTime() / DAY_MS);
  const iso = value.length === 10 ? `${value}T00:00:00Z` : hasTimezone(value) ? value : `${value}Z`;
  return Math.floor(Date.parse(iso) / DAY_MS);
}

/** ISO timestamp at UTC midnight of a day number, the format bookings are stored in. */
export function dayToIso(day: number): string {
  return new Date(day * DAY_MS).toISOString();
}

export function dashboardPeriod(days: DashboardRange, today: Date = new Date()): DashboardPeriod {
  const lastDay = dayNumber(today);
  return { days, firstDay: lastDay - days + 1, lastDay };
}

interface StayNights {
  start: number;
  /** Checkout day (exclusive). */
  end: number;
  nights: number;
}

function stayNights(stay: StayRow): StayNights | null {
  if (!stay.startDate || !stay.endDate) return null;
  const start = dayNumber(stay.startDate);
  const end = dayNumber(stay.endDate);
  const nights = end - start;
  if (!Number.isFinite(nights) || nights <= 0) return null;
  return { start, end, nights };
}

function isOccupied(stay: StayRow) {
  return stay.status !== null && OCCUPIED_STATUSES.has(stay.status);
}

/** Nights of a stay that fall inside the period. */
export function nightsInPeriod(stay: StayRow, period: DashboardPeriod): number {
  const range = stayNights(stay);
  if (!range) return 0;
  const first = Math.max(range.start, period.firstDay);
  const last = Math.min(range.end - 1, period.lastDay);
  return Math.max(0, last - first + 1);
}

/**
 * Occupancy and revenue for the period. Only stays that actually took place
 * (checked in or checked out) count; revenue is spread evenly over a stay's
 * nights, so a stay crossing the period boundary contributes only its nights
 * inside the period.
 */
export function computeStayMetrics(
  stays: StayRow[],
  cabinCount: number,
  period: DashboardPeriod,
): StayMetrics {
  let occupiedNights = 0;
  let roomRevenue = 0;
  let extrasRevenue = 0;

  for (const stay of stays) {
    if (!isOccupied(stay)) continue;
    const range = stayNights(stay);
    const nights = nightsInPeriod(stay, period);
    if (!range || nights === 0) continue;
    occupiedNights += nights;
    roomRevenue += ((stay.cabinPrice ?? 0) / range.nights) * nights;
    extrasRevenue += ((stay.extrasPrice ?? 0) / range.nights) * nights;
  }

  const availableNights = cabinCount * period.days;
  return {
    occupiedNights,
    availableNights,
    roomRevenue,
    extrasRevenue,
    totalRevenue: roomRevenue + extrasRevenue,
    occupancy: availableNights > 0 ? occupiedNights / availableNights : null,
    adr: occupiedNights > 0 ? roomRevenue / occupiedNights : null,
    revpar: availableNights > 0 ? roomRevenue / availableNights : null,
  };
}

/** Stays that checked in during the period (arrivals), for the stay-length chart. */
export function arrivalsInPeriod<T extends StayRow>(stays: T[], period: DashboardPeriod): T[] {
  return stays.filter((stay) => {
    if (!isOccupied(stay) || !stay.startDate) return false;
    const start = dayNumber(stay.startDate);
    return start >= period.firstDay && start <= period.lastDay;
  });
}

const dayLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export function formatDay(day: number): string {
  return dayLabel.format(new Date(day * DAY_MS));
}

/** Monday of the week containing a day. */
function weekStart(day: number): number {
  const weekday = new Date(day * DAY_MS).getUTCDay(); // 0 = Sunday
  return day - ((weekday + 6) % 7);
}

export function chartGranularity(period: DashboardPeriod): "day" | "week" {
  return period.days > DAILY_CHART_MAX_DAYS ? "week" : "day";
}

/**
 * Revenue per night of stay, per day for short periods and per week (starting
 * Monday, labelled by its first day in the period) for long ones.
 */
export function revenueSeries(stays: StayRow[], period: DashboardPeriod): RevenuePoint[] {
  const perDay = new Map<number, { room: number; extras: number }>();
  for (let day = period.firstDay; day <= period.lastDay; day++) perDay.set(day, { room: 0, extras: 0 });

  for (const stay of stays) {
    if (!isOccupied(stay)) continue;
    const range = stayNights(stay);
    if (!range) continue;
    const roomRate = (stay.cabinPrice ?? 0) / range.nights;
    const extrasRate = (stay.extrasPrice ?? 0) / range.nights;
    const from = Math.max(range.start, period.firstDay);
    const to = Math.min(range.end - 1, period.lastDay);
    for (let day = from; day <= to; day++) {
      const bucket = perDay.get(day)!;
      bucket.room += roomRate;
      bucket.extras += extrasRate;
    }
  }

  const granularity = chartGranularity(period);
  const points = new Map<number, RevenuePoint>();
  for (const [day, value] of perDay) {
    const key = granularity === "day" ? day : Math.max(weekStart(day), period.firstDay);
    const point = points.get(key) ?? { label: formatDay(key), room: 0, extras: 0 };
    point.room += value.room;
    point.extras += value.extras;
    points.set(key, point);
  }
  return [...points.values()].map((point) => ({
    ...point,
    room: Math.round(point.room * 100) / 100,
    extras: Math.round(point.extras * 100) / 100,
  }));
}
