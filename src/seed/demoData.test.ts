import { describe, expect, it } from "vitest";
import { DEMO_CABINS, generateDemoData, validateDemoData } from "./demoData";
import { computeStayMetrics, dashboardPeriod } from "../features/dashboard/dashboardMetrics";

const TODAY = new Date("2026-12-02T10:30:00Z");
const todayStamp = "2026-12-02T00:00:00";

describe("demo data generator", () => {
  const data = generateDemoData({ today: TODAY });

  it("is deterministic for the same seed and day", () => {
    expect(generateDemoData({ today: TODAY })).toEqual(data);
    expect(generateDemoData({ today: TODAY, seed: 7 })).not.toEqual(data);
  });

  it("follows the booking rules: no overlaps, stay limits, capacity, prices, statuses", () => {
    expect(validateDemoData(data, TODAY)).toEqual([]);
  });

  it("holds for other days and seeds too", () => {
    for (const [today, seed] of [[new Date("2026-02-14T08:00:00Z"), 1], [new Date("2026-07-31T23:30:00Z"), 99]] as const) {
      expect(validateDemoData(generateDemoData({ today, seed }), today)).toEqual([]);
    }
  });

  it("covers about six months back and three months ahead", () => {
    const starts = data.bookings.map((b) => b.startDate).sort();
    expect(starts[0] < "2026-06-15").toBe(true);
    expect(starts[starts.length - 1] > "2027-02-01").toBe(true);
  });

  it("always has arrivals and departures today", () => {
    const arrivals = data.bookings.filter((b) => b.status === "unconfirmed" && b.startDate === todayStamp);
    const departures = data.bookings.filter((b) => b.status === "checked-in" && b.endDate === todayStamp);
    expect(arrivals.length).toBeGreaterThanOrEqual(2);
    expect(departures.length).toBeGreaterThanOrEqual(2);
  });

  it("produces a plausible occupancy for each dashboard range", () => {
    const stays = data.bookings.map((b) => ({ ...b }));
    for (const days of [30, 90, 180] as const) {
      const metrics = computeStayMetrics(stays, DEMO_CABINS.length, dashboardPeriod(days, TODAY));
      expect(metrics.occupancy).toBeGreaterThan(0.45);
      expect(metrics.occupancy).toBeLessThan(0.85);
      expect(metrics.adr).toBeGreaterThan(100);
    }
  });

  it("uses fictional guests with reserved example email addresses", () => {
    expect(data.guests.every((g) => g.email.endsWith("@example.com"))).toBe(true);
    expect(new Set(data.guests.map((g) => g.fullName)).size).toBe(data.guests.length);
  });
});
