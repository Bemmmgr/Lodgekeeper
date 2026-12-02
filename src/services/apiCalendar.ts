import supabase from "./supabase";
import type { CalendarBooking } from "../features/calendar/calendarLayout";

/** Stays with at least one night in [from, to) (timestamps at UTC midnight). */
export async function getCalendarBookings(from: string, to: string): Promise<CalendarBooking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, cabinId, startDate, endDate, status, numGuests, guests(fullName)")
    .lt("startDate", to)
    .gt("endDate", from);
  if (error) throw new Error("The calendar could not be loaded");
  // Without generated database types the many-to-one join is typed as an array;
  // PostgREST returns a single object (or null) at runtime. Accept both.
  return (data ?? []).flatMap((row): CalendarBooking[] => {
    if (typeof row?.id !== "number") return [];
    const guest: unknown = Array.isArray(row.guests) ? row.guests[0] ?? null : row.guests;
    const fullName = guest && typeof guest === "object" && "fullName" in guest ? (guest.fullName as string | null) : null;
    return [{
      id: row.id,
      cabinId: row.cabinId ?? null,
      startDate: row.startDate ?? null,
      endDate: row.endDate ?? null,
      status: row.status ?? null,
      numGuests: row.numGuests ?? null,
      guests: guest ? { fullName } : null,
    }];
  });
}
