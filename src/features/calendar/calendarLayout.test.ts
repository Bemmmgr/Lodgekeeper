import { describe, expect, it } from "vitest";
import { calendarDays, calendarMonths, calendarRows, calendarStart, mondayOf, windowOccupancy, type CalendarBooking } from "./calendarLayout";
import { dayNumber } from "../../utils/days";

const TODAY = new Date("2026-12-02T10:00:00Z"); // Wednesday
const monday = dayNumber("2026-11-30");

function booking(id: number, cabinId: number, start: string, end: string, status = "unconfirmed"): CalendarBooking {
  return { id, cabinId, startDate: `${start}T00:00:00`, endDate: `${end}T00:00:00`, status, numGuests: 2, guests: { fullName: `Guest ${id}` } };
}

describe("window", () => {
  it("starts on the Monday of the requested week, or of this week", () => {
    expect(calendarStart(null, TODAY)).toBe(monday);
    expect(calendarStart("2026-12-06", TODAY)).toBe(monday); // Sunday
    expect(calendarStart("2026-12-07", TODAY)).toBe(dayNumber("2026-12-07"));
    expect(calendarStart("not-a-date", TODAY)).toBe(monday);
    expect(mondayOf(dayNumber("2026-11-30"))).toBe(monday);
  });

  it("labels days, weekends, today and month changes", () => {
    const days = calendarDays(monday, TODAY, 7);
    expect(days.map((d) => d.weekday)).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
    expect(days.filter((d) => d.isToday).map((d) => d.date)).toEqual(["2026-12-02"]);
    expect(days.filter((d) => d.isWeekend).map((d) => d.dayOfMonth)).toEqual([5, 6]);
  });

  it("spans each month over its columns and shortens labels that would not fit", () => {
    expect(calendarMonths(calendarDays(monday, TODAY, 28))).toEqual([
      { label: "", column: 0, span: 1 }, // Nov 30 only
      { label: "Dec 2026", column: 1, span: 27 },
    ]);
    expect(calendarMonths(calendarDays(dayNumber("2026-12-29"), TODAY, 7))).toEqual([
      { label: "Dec 2026", column: 0, span: 3 },
      { label: "Jan 2027", column: 3, span: 4 },
    ]);
    expect(calendarMonths(calendarDays(dayNumber("2026-12-30"), TODAY, 4))[0].label).toBe("Dec");
  });
});

describe("rows and bars", () => {
  const cabins = [{ id: 2, name: "Fern" }, { id: 1, name: "Birch" }];

  it("places each stay on its cabin row and clips it to the window", () => {
    const rows = calendarRows(cabins, [
      booking(10, 1, "2026-11-27", "2026-12-02", "checked-in"),
      booking(11, 1, "2026-12-02", "2026-12-05"),
      booking(12, 2, "2026-12-24", "2027-01-03"),
    ], monday, 28);
    expect(rows.map((r) => r.cabin.name)).toEqual(["Birch", "Fern"]);
    expect(rows[0].bars).toEqual([
      expect.objectContaining({ bookingId: 10, column: 0, span: 2, startsBefore: true, endsAfter: false }),
      expect.objectContaining({ bookingId: 11, column: 2, span: 3, startsBefore: false, endsAfter: false }),
    ]);
    expect(rows[1].bars[0]).toMatchObject({ bookingId: 12, column: 24, span: 4, endsAfter: true, guestName: "Guest 12" });
  });

  it("leaves checkout days free for the next arrival", () => {
    const [birch] = calendarRows(cabins, [booking(11, 1, "2026-12-02", "2026-12-05")], monday, 7);
    expect(birch.freeColumns).toEqual([0, 1, 5, 6]);
  });

  it("ignores stays outside the window or without dates", () => {
    const rows = calendarRows(cabins, [
      booking(1, 1, "2026-11-20", "2026-11-30"),
      { ...booking(2, 1, "2026-12-01", "2026-12-03"), startDate: null },
    ], monday, 7);
    expect(rows[0].bars).toEqual([]);
  });

  it("reports the booked share of cabin-nights", () => {
    const rows = calendarRows(cabins, [booking(1, 1, "2026-11-30", "2026-12-07")], monday, 7);
    expect(windowOccupancy(rows, 7)).toBe(0.5);
    expect(windowOccupancy([], 7)).toBeNull();
  });
});
