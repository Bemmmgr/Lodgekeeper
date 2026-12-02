import type { StayRow } from "./dashboardMetrics";

const BUCKETS = [
  { duration: "1 night", min: 1, max: 1, light: "#ef4444", dark: "#b91c1c" },
  { duration: "2 nights", min: 2, max: 2, light: "#f97316", dark: "#c2410c" },
  { duration: "3 nights", min: 3, max: 3, light: "#eab308", dark: "#a16207" },
  { duration: "4-5 nights", min: 4, max: 5, light: "#84cc16", dark: "#4d7c0f" },
  { duration: "6-7 nights", min: 6, max: 7, light: "#22c55e", dark: "#15803d" },
  { duration: "8-14 nights", min: 8, max: 14, light: "#14b8a6", dark: "#0f766e" },
  { duration: "15-21 nights", min: 15, max: 21, light: "#3b82f6", dark: "#1d4ed8" },
  { duration: "22+ nights", min: 22, max: Infinity, light: "#a855f7", dark: "#7e22ce" },
];

export interface DurationSlice {
  duration: string;
  value: number;
  color: string;
}

/** Number of stays per length-of-stay bucket; empty buckets are left out. */
export function stayLengthData(stays: Pick<StayRow, "numNights">[], isDarkMode: boolean): DurationSlice[] {
  return BUCKETS.map((bucket) => ({
    duration: bucket.duration,
    value: stays.filter(({ numNights }) => numNights !== null && numNights >= bucket.min && numNights <= bucket.max).length,
    color: isDarkMode ? bucket.dark : bucket.light,
  })).filter((slice) => slice.value > 0);
}
