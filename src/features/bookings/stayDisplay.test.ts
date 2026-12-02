import { describe, expect, it } from "vitest";
import { stayDetail, stayRange } from "./bookingDisplay";

const today = new Date("2026-12-02T15:00:00Z");
const booking = (startDate: string, endDate: string, status: string, numNights = 3) => ({ startDate, endDate, status, numNights });

describe("stay display", () => {
  it("shows the date range, with the year only outside the current year", () => {
    expect(stayRange("2026-12-03T00:00:00", "2026-12-06T00:00:00", today)).toBe("Dec 3 → Dec 6");
    expect(stayRange("2025-06-03T00:00:00", "2025-06-06T00:00:00", today)).toBe("Jun 3 → Jun 6, 2025");
    expect(stayRange(null, "2026-12-06T00:00:00", today)).toBe("Dates unavailable");
  });

  it("says where the guest is in the stay", () => {
    expect(stayDetail(booking("2026-12-03T00:00:00", "2026-12-06T00:00:00", "unconfirmed"), today)).toBe("3 nights · arrives tomorrow");
    expect(stayDetail(booking("2026-12-12T00:00:00", "2026-12-19T00:00:00", "unconfirmed", 7), today)).toBe("7 nights · arrives in 10 days");
    expect(stayDetail(booking("2026-11-30T00:00:00", "2026-12-02T00:00:00", "checked-in", 2), today)).toBe("2 nights · leaves today");
    expect(stayDetail(booking("2026-11-26T00:00:00", "2026-11-30T00:00:00", "checked-out", 4), today)).toBe("4 nights · left 2 days ago");
    expect(stayDetail(booking("2026-11-30T00:00:00", "2026-12-01T00:00:00", "unconfirmed", 1), today)).toBe("1 night · was due 2 days ago");
  });
});
