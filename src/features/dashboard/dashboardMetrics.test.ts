import { describe, expect, it } from "vitest";
import {
  arrivalsInPeriod,
  chartGranularity,
  computeStayMetrics,
  dashboardPeriod,
  dayNumber,
  dayToIso,
  nightsInPeriod,
  parseDashboardDays,
  revenueSeries,
  type StayRow,
} from "./dashboardMetrics";

const TODAY = new Date("2026-06-30T15:00:00Z");
const day = (iso: string) => dayNumber(iso);

function stay(start: string, end: string, overrides: Partial<StayRow> = {}): StayRow {
  const nights = day(end) - day(start);
  return {
    startDate: `${start}T00:00:00+00:00`,
    endDate: `${end}T00:00:00+00:00`,
    numNights: nights,
    status: "checked-out",
    cabinPrice: nights * 100,
    extrasPrice: nights * 20,
    ...overrides,
  };
}

describe("period and parsing", () => {
  it("accepts only the offered ranges and defaults to 30 days", () => {
    expect(parseDashboardDays("180")).toBe(180);
    expect(parseDashboardDays("7")).toBe(7);
    expect(parseDashboardDays("45")).toBe(30);
    expect(parseDashboardDays("abc")).toBe(30);
    expect(parseDashboardDays(null)).toBe(30);
  });

  it("ends the period today in UTC and includes exactly N nights", () => {
    const period = dashboardPeriod(7, TODAY);
    expect(period.lastDay).toBe(day("2026-06-30"));
    expect(period.firstDay).toBe(day("2026-06-24"));
    expect(dayToIso(period.firstDay)).toBe("2026-06-24T00:00:00.000Z");
  });

  it("reads timestamps without an offset as UTC", () => {
    expect(dayNumber("2026-06-30T00:00:00")).toBe(day("2026-06-30"));
  });
});

describe("nights inside the period", () => {
  const period = dashboardPeriod(7, TODAY); // nights 24–30 June

  it("clips stays that cross either boundary", () => {
    expect(nightsInPeriod(stay("2026-06-20", "2026-06-26"), period)).toBe(2); // 24, 25
    expect(nightsInPeriod(stay("2026-06-28", "2026-07-04"), period)).toBe(3); // 28, 29, 30
    expect(nightsInPeriod(stay("2026-06-01", "2026-07-31"), period)).toBe(7);
  });

  it("does not count the checkout day as a night", () => {
    expect(nightsInPeriod(stay("2026-06-20", "2026-06-24"), period)).toBe(0);
  });
});

describe("stay metrics", () => {
  const period = dashboardPeriod(7, TODAY);

  it("computes occupancy, revenue, ADR and RevPAR from clipped nights", () => {
    const metrics = computeStayMetrics(
      [stay("2026-06-20", "2026-06-26"), stay("2026-06-28", "2026-07-04", { status: "checked-in" })],
      2,
      period,
    );
    expect(metrics.occupiedNights).toBe(5);
    expect(metrics.availableNights).toBe(14);
    expect(metrics.occupancy).toBeCloseTo(5 / 14);
    expect(metrics.roomRevenue).toBeCloseTo(500);
    expect(metrics.extrasRevenue).toBeCloseTo(100);
    expect(metrics.totalRevenue).toBeCloseTo(600);
    expect(metrics.adr).toBeCloseTo(100);
    expect(metrics.revpar).toBeCloseTo(500 / 14);
  });

  it("ignores stays that never took place", () => {
    const metrics = computeStayMetrics([stay("2026-06-25", "2026-06-27", { status: "unconfirmed" })], 1, period);
    expect(metrics.occupiedNights).toBe(0);
    expect(metrics.adr).toBeNull();
    expect(metrics.occupancy).toBe(0);
  });

  it("returns null ratios without cabins instead of NaN", () => {
    const metrics = computeStayMetrics([], 0, period);
    expect(metrics.occupancy).toBeNull();
    expect(metrics.revpar).toBeNull();
  });

  it("treats missing prices as zero and skips stays with invalid dates", () => {
    const metrics = computeStayMetrics(
      [stay("2026-06-25", "2026-06-27", { cabinPrice: null, extrasPrice: null }), stay("2026-06-27", "2026-06-25")],
      1,
      period,
    );
    expect(metrics.occupiedNights).toBe(2);
    expect(metrics.totalRevenue).toBe(0);
  });
});

describe("arrivals", () => {
  it("keeps stays that checked in during the period", () => {
    const period = dashboardPeriod(7, TODAY);
    const arrivals = arrivalsInPeriod(
      [stay("2026-06-20", "2026-06-26"), stay("2026-06-25", "2026-06-27"), stay("2026-06-26", "2026-06-28", { status: "unconfirmed" })],
      period,
    );
    expect(arrivals.map((s) => s.startDate?.slice(0, 10))).toEqual(["2026-06-25"]);
  });
});

describe("revenue series", () => {
  it("charts short periods per day", () => {
    const period = dashboardPeriod(7, TODAY);
    const series = revenueSeries([stay("2026-06-29", "2026-07-02")], period);
    expect(chartGranularity(period)).toBe("day");
    expect(series).toHaveLength(7);
    expect(series[0]?.label).toBe("Jun 24");
    expect(series[series.length - 1]).toEqual({ label: "Jun 30", room: 100, extras: 20 });
  });

  it("charts 180 days per week and keeps the totals", () => {
    const period = dashboardPeriod(180, TODAY);
    const stays = [stay("2026-01-05", "2026-01-12"), stay("2026-03-30", "2026-04-02"), stay("2026-06-29", "2026-07-03")];
    const weekly = revenueSeries(stays, period);
    const total = computeStayMetrics(stays, 1, period);
    expect(chartGranularity(period)).toBe("week");
    expect(weekly.length).toBeGreaterThanOrEqual(26);
    expect(weekly.length).toBeLessThanOrEqual(27);
    const sum = weekly.reduce((acc, p) => acc + p.room + p.extras, 0);
    expect(sum).toBeCloseTo(total.totalRevenue);
  });
});
