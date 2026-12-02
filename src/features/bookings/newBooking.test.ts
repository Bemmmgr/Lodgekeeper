import { describe, expect, it } from "vitest";
import {
  bookableCabins,
  buildBookingCommand,
  checkStay,
  nightsBetween,
  overlapsBooked,
  parseStayRules,
  priceStay,
  stayIssueMessage,
  type BookableCabin,
  type StayRules,
} from "./newBooking";

const rules: StayRules = { minBookingLength: 2, maxBookingLength: 21, maxGuestsPerBooking: 8, breakfastPrice: 18 };
const cabin: BookableCabin = { id: 3, name: "Heath", maxCapacity: 4, regularPrice: 190, discount: 10 };
const today = new Date("2026-12-02T09:00:00Z");
const booked = [{ startDate: "2026-12-10T00:00:00", endDate: "2026-12-14T00:00:00" }];
const stay = (startDate: string, endDate: string, numGuests = 2) => ({ cabinId: 3, startDate, endDate, numGuests });
const check = (s: ReturnType<typeof stay>, c: BookableCabin | undefined = cabin) =>
  checkStay(s, { cabin: c, rules, booked, today }).issues;

describe("parsing settings and cabins", () => {
  it("accepts complete settings and rejects missing or inconsistent values", () => {
    expect(parseStayRules({ ...rules, id: 1 })).toEqual(rules);
    expect(parseStayRules({ ...rules, breakfastPrice: null })).toBeNull();
    expect(parseStayRules({ ...rules, maxBookingLength: 1 })).toBeNull();
    expect(parseStayRules(undefined)).toBeNull();
  });

  it("keeps only cabins that can be priced and booked", () => {
    const rows = [
      { id: 1, name: "Birch", maxCapacity: 2, regularPrice: 145, discount: 0 },
      { id: 2, name: null, maxCapacity: 2, regularPrice: 165, discount: 15 },
      { id: 3, name: "Heath", maxCapacity: 4, regularPrice: 190, discount: 500 },
    ];
    expect(bookableCabins(rows)).toEqual([
      { id: 1, name: "Birch", maxCapacity: 2, regularPrice: 145, discount: 0 },
      { id: 3, name: "Heath", maxCapacity: 4, regularPrice: 190, discount: 0 },
    ]);
  });
});

describe("stay checks", () => {
  it("accepts a valid stay", () => {
    expect(check(stay("2026-12-03", "2026-12-06"))).toEqual([]);
    expect(nightsBetween("2026-12-03", "2026-12-06")).toBe(3);
  });

  it("applies the stay length limits from settings", () => {
    expect(check(stay("2026-12-03", "2026-12-04"))).toContain("too-short");
    expect(check(stay("2026-12-03", "2026-12-30"))).toContain("too-long");
  });

  it("rejects reversed dates and check-in in the past, but allows today", () => {
    expect(check(stay("2026-12-06", "2026-12-03"))).toEqual(["invalid-dates"]);
    expect(check(stay("2026-12-01", "2026-12-04"))).toContain("in-the-past");
    expect(check(stay("2026-12-02", "2026-12-04"))).toEqual([]);
  });

  it("caps guests at the lower of cabin capacity and the settings limit", () => {
    expect(check(stay("2026-12-03", "2026-12-06", 5))).toEqual(["too-many-guests"]);
    expect(check(stay("2026-12-03", "2026-12-06", 0))).toEqual(["no-guests"]);
    const big = { ...cabin, maxCapacity: 10 };
    expect(checkStay(stay("2026-12-03", "2026-12-06", 9), { cabin: big, rules, booked: [], today }).issues).toEqual(["too-many-guests"]);
  });

  it("detects overlaps but lets a stay start on another's checkout day", () => {
    expect(check(stay("2026-12-12", "2026-12-16"))).toContain("unavailable");
    expect(check(stay("2026-12-08", "2026-12-11"))).toContain("unavailable");
    expect(check(stay("2026-12-14", "2026-12-17"))).toEqual([]);
    expect(check(stay("2026-12-07", "2026-12-10"))).toEqual([]);
    expect(overlapsBooked("2026-12-09", "2026-12-15", booked)).toBe(true);
  });

  it("asks for a cabin when none is chosen", () => {
    const input = { cabinId: null, startDate: "2026-12-03", endDate: "2026-12-06", numGuests: 2 };
    expect(checkStay(input, { cabin: undefined, rules, booked, today }).issues).toEqual(["missing-cabin"]);
  });

  it("explains each issue with the relevant limit", () => {
    expect(stayIssueMessage("too-short", rules, 4)).toBe("Stays are at least 2 nights.");
    expect(stayIssueMessage("too-many-guests", rules, 4)).toBe("This cabin takes at most 4 guests.");
  });
});

describe("pricing and the saved command", () => {
  it("charges the discounted nightly price plus breakfast per guest per night", () => {
    expect(priceStay(cabin, rules, 3, 2, false)).toEqual({ cabinPrice: 540, extrasPrice: 0, totalPrice: 540 });
    expect(priceStay(cabin, rules, 3, 2, true)).toEqual({ cabinPrice: 540, extrasPrice: 108, totalPrice: 648 });
  });

  it("builds an unconfirmed booking stored at UTC midnight", () => {
    const command = buildBookingCommand({
      stay: stay("2026-12-03", "2026-12-06"), cabin, rules, guestId: 77,
      hasBreakfast: true, isPaid: false, observations: "  Late arrival  ",
    });
    expect(command).toEqual({
      cabinId: 3, guestId: 77, startDate: "2026-12-03T00:00:00", endDate: "2026-12-06T00:00:00",
      numNights: 3, numGuests: 2, cabinPrice: 540, extrasPrice: 108, totalPrice: 648,
      hasBreakfast: true, isPaid: false, observations: "Late arrival", status: "unconfirmed",
    });
  });
});
