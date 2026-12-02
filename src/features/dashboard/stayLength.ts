import type { StayRow } from "./dashboardMetrics";

const BUCKETS = [
  { duration: "1 night", min: 1, max: 1 },
  { duration: "2 nights", min: 2, max: 2 },
  { duration: "3 nights", min: 3, max: 3 },
  { duration: "4-5 nights", min: 4, max: 5 },
  { duration: "6-7 nights", min: 6, max: 7 },
  { duration: "8-14 nights", min: 8, max: 14 },
  { duration: "15-21 nights", min: 15, max: 21 },
  { duration: "22+ nights", min: 22, max: Infinity },
];

export interface DurationSlice {
  duration: string;
  value: number;
  /** 1 (shortest) to 8 (longest): picks the shade of the ordered palette. */
  step: number;
}

/** Number of stays per length-of-stay bucket; empty buckets are left out. */
export function stayLengthData(stays: Pick<StayRow, "numNights">[]): DurationSlice[] {
  return BUCKETS.map((bucket, index) => ({
    duration: bucket.duration,
    value: stays.filter(({ numNights }) => numNights !== null && numNights >= bucket.min && numNights <= bucket.max).length,
    step: index + 1,
  })).filter((slice) => slice.value > 0);
}

/** Mean nights per stay, or null without stays that have a length. */
export function averageNights(stays: Pick<StayRow, "numNights">[]): number | null {
  const nights = stays.flatMap(({ numNights }) => (numNights === null ? [] : [numNights]));
  return nights.length ? nights.reduce((sum, n) => sum + n, 0) / nights.length : null;
}
