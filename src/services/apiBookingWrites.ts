import supabase from "./supabase";
import type { BookedRange, NewBookingCommand } from "../features/bookings/newBooking";
import type { Guest } from "../features/bookings/bookingTypes";

export class BookingWriteError extends Error {
  constructor(
    public readonly code: "overlap" | "invalid" | "save",
    message: string,
  ) {
    super(message);
    this.name = "BookingWriteError";
  }
}

// Postgres error codes raised by the constraints in supabase/constraints.sql
const EXCLUSION_VIOLATION = "23P01";
const CHECK_VIOLATION = "23514";

/** Stays in a cabin that share at least one night with [from, to). */
export async function getBookedRanges(cabinId: number, from: string, to: string): Promise<BookedRange[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("startDate, endDate")
    .eq("cabinId", cabinId)
    .lt("startDate", to)
    .gt("endDate", from);
  if (error) throw new Error("Availability could not be checked");
  return (data ?? []).filter(
    (row): row is BookedRange => typeof row.startDate === "string" && typeof row.endDate === "string",
  );
}

export type GuestOption = Pick<Guest, "id" | "fullName" | "email" | "nationality">;

/** Guests whose name or email contains the term (at most 8). */
export async function searchGuests(term: string): Promise<GuestOption[]> {
  // Characters with a meaning in PostgREST filter syntax are dropped.
  const safe = term.replace(/[,()*%\\]/g, " ").trim();
  if (safe.length < 2) return [];
  const { data, error } = await supabase
    .from("guests")
    .select("id, fullName, email, nationality")
    .or(`fullName.ilike.*${safe}*,email.ilike.*${safe}*`)
    .order("fullName")
    .limit(8);
  if (error) throw new Error("Guests could not be loaded");
  return data ?? [];
}

export interface NewGuestInput {
  fullName: string;
  email: string;
  nationality: string;
  countryFlag: string;
  nationalID: string;
}

export async function createGuest(guest: NewGuestInput): Promise<number> {
  const { data, error } = await supabase.from("guests").insert(guest).select("id").single();
  if (error || typeof data?.id !== "number") throw new BookingWriteError("save", "The guest could not be saved");
  return data.id;
}

export async function createBooking(command: NewBookingCommand): Promise<number> {
  const { data, error } = await supabase.from("bookings").insert(command).select("id").single();
  if (error?.code === EXCLUSION_VIOLATION)
    throw new BookingWriteError("overlap", "The cabin was booked for some of these nights in the meantime");
  if (error?.code === CHECK_VIOLATION) throw new BookingWriteError("invalid", "The booking breaks a data rule");
  if (error || typeof data?.id !== "number") throw new BookingWriteError("save", "The booking could not be saved");
  return data.id;
}
