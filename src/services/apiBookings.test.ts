import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteBooking, getStaysInPeriod, getStaysTodayActivity, updateBooking } from "./apiBookings";
import { supabaseQuery } from "../test/supabaseQuery";

const db = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("./supabase", () => ({ default: { from: db.from } }));
beforeEach(() => db.from.mockReset());

const stay = { id: 1, startDate: "2026-11-01T00:00:00", endDate: "2026-11-04T00:00:00", numNights: 3, status: "checked-out", cabinPrice: 600, extrasPrice: null };

describe("dashboard stays", () => {
  it("selects only the dashboard fields and validates each row", async () => {
    const query = supabaseQuery({ data: [stay], error: null });
    db.from.mockReturnValue(query);
    expect(await getStaysInPeriod("2026-11-01T00:00:00.000Z", "2026-11-30T00:00:00.000Z")).toEqual([stay]);
    expect(query.select).toHaveBeenCalledWith("id, startDate, endDate, numNights, status, cabinPrice, extrasPrice");
  });

  it("rejects rows with the wrong shape instead of rendering them", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: [{ ...stay, cabinPrice: "600" }], error: null }));
    await expect(getStaysInPeriod("a", "b")).rejects.toThrow("Unexpected booking data");
  });
});

describe("today's activity", () => {
  it("returns arrivals and departures with the guest", async () => {
    const row = { id: 7, status: "unconfirmed", numNights: 2, cabins: { name: "004" }, guests: { fullName: "Ada", nationality: "Dutch", countryFlag: null } };
    db.from.mockReturnValue(supabaseQuery({ data: [row], error: null }));
    expect(await getStaysTodayActivity()).toEqual([
      { id: 7, status: "unconfirmed", numNights: 2, cabinName: "004", guest: { fullName: "Ada", nationality: "Dutch", countryFlag: null } },
    ]);
  });

  it("rejects statuses that are not an arrival or departure", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: [{ id: 7, status: "checked-out", numNights: 2, guests: null }], error: null }));
    await expect(getStaysTodayActivity()).rejects.toThrow("Unexpected booking data");
  });
});

describe("booking writes", () => {
  it("returns the updated booking id", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: { id: 3 }, error: null }));
    expect(await updateBooking(3, { status: "checked-out" })).toEqual({ id: 3 });
  });

  it("treats a delete that row-level security filtered out as not allowed", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: [], error: null }));
    await expect(deleteBooking(3)).rejects.toThrow("Only admins can delete bookings");
  });
});
