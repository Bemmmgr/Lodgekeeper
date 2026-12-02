import { beforeEach, describe, expect, it, vi } from "vitest";
import { BookingWriteError, createBooking, getBookedRanges, searchGuests } from "./apiBookingWrites";
import type { NewBookingCommand } from "../features/bookings/newBooking";

const db = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("./supabase", () => ({ default: { from: db.from } }));

function query(result: unknown) {
  const promise = Promise.resolve(result);
  const q = {
    select: vi.fn(), eq: vi.fn(), lt: vi.fn(), gt: vi.fn(), or: vi.fn(), order: vi.fn(), limit: vi.fn(), insert: vi.fn(),
    single: vi.fn().mockResolvedValue(result), then: promise.then.bind(promise),
  };
  for (const m of [q.select, q.eq, q.lt, q.gt, q.or, q.order, q.limit, q.insert]) m.mockReturnValue(q);
  return q;
}

const command: NewBookingCommand = {
  cabinId: 3, guestId: 7, startDate: "2026-12-03T00:00:00", endDate: "2026-12-06T00:00:00",
  numNights: 3, numGuests: 2, cabinPrice: 540, extrasPrice: 0, totalPrice: 540,
  hasBreakfast: false, isPaid: false, observations: "", status: "unconfirmed",
};

beforeEach(() => db.from.mockReset());

describe("booking writes", () => {
  it("inserts the command and returns the new id", async () => {
    const q = query({ data: { id: 501 }, error: null });
    db.from.mockReturnValue(q);
    await expect(createBooking(command)).resolves.toBe(501);
    expect(db.from).toHaveBeenCalledWith("bookings");
    expect(q.insert).toHaveBeenCalledWith(command);
  });

  it("reports a stay booked in the meantime when the overlap constraint fires", async () => {
    db.from.mockReturnValue(query({ data: null, error: { code: "23P01", message: "conflicting key value" } }));
    await expect(createBooking(command)).rejects.toMatchObject({ code: "overlap" });
  });

  it("separates rule violations from other failures", async () => {
    db.from.mockReturnValueOnce(query({ data: null, error: { code: "23514" } }));
    await expect(createBooking(command)).rejects.toMatchObject({ code: "invalid" });
    db.from.mockReturnValueOnce(query({ data: null, error: { code: "08006" } }));
    await expect(createBooking(command)).rejects.toBeInstanceOf(BookingWriteError);
  });
});

describe("availability and guest search", () => {
  it("asks for stays in the cabin that share a night with the period", async () => {
    const rows = [{ startDate: "2026-12-10T00:00:00", endDate: "2026-12-14T00:00:00" }, { startDate: null, endDate: null }];
    const q = query({ data: rows, error: null });
    db.from.mockReturnValue(q);
    await expect(getBookedRanges(3, "2026-12-09T00:00:00", "2026-12-12T00:00:00")).resolves.toEqual([rows[0]]);
    expect(q.eq).toHaveBeenCalledWith("cabinId", 3);
    expect(q.lt).toHaveBeenCalledWith("startDate", "2026-12-12T00:00:00");
    expect(q.gt).toHaveBeenCalledWith("endDate", "2026-12-09T00:00:00");
  });

  it("strips filter syntax from the search term and skips very short terms", async () => {
    const q = query({ data: [], error: null });
    db.from.mockReturnValue(q);
    await searchGuests("de,(Vries)");
    expect(q.or).toHaveBeenCalledWith("fullName.ilike.*de  Vries*,email.ilike.*de  Vries*");
    await expect(searchGuests("a")).resolves.toEqual([]);
    expect(db.from).toHaveBeenCalledTimes(1);
  });
});
