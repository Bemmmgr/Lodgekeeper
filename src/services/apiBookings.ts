import type { KnownBookingStatus } from "../features/bookings/bookingTypes";
import type { StayRow } from "../features/dashboard/dashboardMetrics";
import { getToday } from "../utils/helpers";
import { InvalidResponseError, list, nullableNumber, nullableText, record, wholeNumber } from "./rowParsing";
import supabase from "./supabase";

export type DashboardStay = StayRow & { id: number };

export interface TodayActivity {
  id: number;
  status: "unconfirmed" | "checked-in";
  numNights: number | null;
  cabinName: string | null;
  guest: { fullName: string | null; nationality: string | null; countryFlag: string | null } | null;
}

export type BookingPatch = Partial<{
  status: KnownBookingStatus;
  isPaid: boolean;
  hasBreakfast: boolean;
  extrasPrice: number;
  totalPrice: number;
}>;

function stay(value: unknown): DashboardStay {
  const row = record(value, "booking");
  return {
    id: wholeNumber(row.id, "booking"),
    startDate: nullableText(row.startDate, "booking"),
    endDate: nullableText(row.endDate, "booking"),
    numNights: nullableNumber(row.numNights, "booking"),
    status: nullableText(row.status, "booking"),
    cabinPrice: nullableNumber(row.cabinPrice, "booking"),
    extrasPrice: nullableNumber(row.extrasPrice, "booking"),
  };
}

function activity(value: unknown): TodayActivity {
  const row = record(value, "booking");
  const status = row.status;
  if (status !== "unconfirmed" && status !== "checked-in") throw new InvalidResponseError("booking");
  const guest = row.guests === null ? null : record(row.guests, "guest");
  const cabin = row.cabins == null ? null : record(row.cabins, "cabin");
  return {
    id: wholeNumber(row.id, "booking"),
    status,
    numNights: nullableNumber(row.numNights, "booking"),
    cabinName: cabin === null ? null : nullableText(cabin.name, "cabin"),
    guest: guest && {
      fullName: nullableText(guest.fullName, "guest"),
      nationality: nullableText(guest.nationality, "guest"),
      countryFlag: nullableText(guest.countryFlag, "guest"),
    },
  };
}

// Stays with at least one night between firstDay and lastDay (ISO timestamps at
// UTC midnight). Only the fields the dashboard needs are selected.
export async function getStaysInPeriod(firstDay: string, lastDay: string): Promise<DashboardStay[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, startDate, endDate, numNights, status, cabinPrice, extrasPrice")
    .lte("startDate", lastDay)
    .gt("endDate", firstDay);

  if (error) {
    console.error(error);
    throw new Error("Bookings could not be loaded");
  }
  return list(data, "booking").map(stay);
}

/** Guests arriving today (not yet checked in) or leaving today (still checked in). */
export async function getStaysTodayActivity(): Promise<TodayActivity[]> {
  const today = getToday();
  const { data, error } = await supabase
    .from("bookings")
    .select("id, status, numNights, cabins(name), guests(fullName, nationality, countryFlag)")
    .or(`and(status.eq.unconfirmed,startDate.eq.${today}),and(status.eq.checked-in,endDate.eq.${today})`)
    .order("created_at");

  if (error) {
    console.error(error);
    throw new Error("Bookings could not be loaded");
  }
  return list(data, "booking").map(activity);
}

export async function updateBooking(id: number, patch: BookingPatch): Promise<{ id: number }> {
  const { data, error } = await supabase.from("bookings").update(patch).eq("id", id).select("id").single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }
  return { id: wholeNumber(record(data, "booking").id, "booking") };
}

export async function deleteBooking(id: number): Promise<void> {
  const { data, error } = await supabase.from("bookings").delete().eq("id", id).select("id");

  if (error) {
    console.error(error);
    throw new Error("Booking could not be deleted");
  }
  // Row-level security filters out the row for non-admins instead of failing
  if (!data?.length) throw new Error("Only admins can delete bookings");
}
