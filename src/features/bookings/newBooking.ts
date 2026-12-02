// Rules for creating a booking at the front desk: stay limits from settings,
// cabin capacity, availability and pricing. Pure functions, shared by the form
// and its tests; the database enforces non-overlapping stays as well.

import { dayNumber, dayToTimestamp } from "../../utils/days";

export interface StayRules {
  minBookingLength: number;
  maxBookingLength: number;
  maxGuestsPerBooking: number;
  breakfastPrice: number;
}

export interface BookableCabin {
  id: number;
  name: string;
  maxCapacity: number;
  regularPrice: number;
  discount: number;
}

export interface BookedRange {
  startDate: string;
  endDate: string;
}

export interface StayInput {
  cabinId: number | null;
  /** "YYYY-MM-DD" */
  startDate: string;
  /** "YYYY-MM-DD", the checkout day */
  endDate: string;
  numGuests: number;
}

export type StayIssue =
  | "missing-cabin"
  | "invalid-dates"
  | "in-the-past"
  | "too-short"
  | "too-long"
  | "no-guests"
  | "too-many-guests"
  | "unavailable";

export interface StayCheck {
  nights: number;
  maxGuests: number;
  issues: StayIssue[];
}

export interface StayPrice {
  cabinPrice: number;
  extrasPrice: number;
  totalPrice: number;
}

export interface NewBookingCommand extends StayPrice {
  cabinId: number;
  guestId: number;
  startDate: string;
  endDate: string;
  numNights: number;
  numGuests: number;
  hasBreakfast: boolean;
  isPaid: boolean;
  observations: string;
  status: "unconfirmed";
}

const isWhole = (value: unknown): value is number => typeof value === "number" && Number.isInteger(value);
const isAmount = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value >= 0;

/** Stay rules from the settings row, or null when a value is missing or invalid. */
export function parseStayRules(settings: Record<string, unknown> | null | undefined): StayRules | null {
  if (!settings) return null;
  const { minBookingLength, maxBookingLength, maxGuestsPerBooking, breakfastPrice } = settings;
  if (!isWhole(minBookingLength) || !isWhole(maxBookingLength) || !isWhole(maxGuestsPerBooking) || !isAmount(breakfastPrice))
    return null;
  if (minBookingLength < 1 || maxBookingLength < minBookingLength || maxGuestsPerBooking < 1) return null;
  return { minBookingLength, maxBookingLength, maxGuestsPerBooking, breakfastPrice };
}

/** Cabins with the fields needed to book them; incomplete rows are left out. */
export function bookableCabins(cabins: Array<Record<string, unknown>>): BookableCabin[] {
  return cabins.flatMap((cabin) => {
    const { id, name, maxCapacity, regularPrice, discount } = cabin;
    if (!isWhole(id) || typeof name !== "string" || !isWhole(maxCapacity) || maxCapacity < 1 || !isAmount(regularPrice))
      return [];
    const safeDiscount = isAmount(discount) && discount < regularPrice ? discount : 0;
    return [{ id, name, maxCapacity, regularPrice, discount: safeDiscount }];
  });
}

const DATE_INPUT = /^\d{4}-\d{2}-\d{2}$/;

export function nightsBetween(startDate: string, endDate: string): number {
  if (!DATE_INPUT.test(startDate) || !DATE_INPUT.test(endDate)) return NaN;
  return dayNumber(endDate) - dayNumber(startDate);
}

/** Whether [startDate, endDate) shares a night with any booked range. */
export function overlapsBooked(startDate: string, endDate: string, booked: BookedRange[]): boolean {
  const start = dayNumber(startDate);
  const end = dayNumber(endDate);
  return booked.some((range) => dayNumber(range.startDate) < end && dayNumber(range.endDate) > start);
}

export function checkStay(
  input: StayInput,
  context: { cabin: BookableCabin | undefined; rules: StayRules; booked: BookedRange[]; today: Date },
): StayCheck {
  const issues: StayIssue[] = [];
  const { cabin, rules } = context;
  const maxGuests = cabin ? Math.min(cabin.maxCapacity, rules.maxGuestsPerBooking) : rules.maxGuestsPerBooking;
  const nights = nightsBetween(input.startDate, input.endDate);

  if (!cabin) issues.push("missing-cabin");
  if (!Number.isFinite(nights) || nights <= 0) issues.push("invalid-dates");
  else {
    if (dayNumber(input.startDate) < dayNumber(context.today)) issues.push("in-the-past");
    if (nights < rules.minBookingLength) issues.push("too-short");
    if (nights > rules.maxBookingLength) issues.push("too-long");
    if (cabin && overlapsBooked(input.startDate, input.endDate, context.booked)) issues.push("unavailable");
  }
  if (!Number.isInteger(input.numGuests) || input.numGuests < 1) issues.push("no-guests");
  else if (input.numGuests > maxGuests) issues.push("too-many-guests");

  return { nights: Number.isFinite(nights) ? Math.max(0, nights) : 0, maxGuests, issues };
}

export function priceStay(cabin: BookableCabin, rules: StayRules, nights: number, numGuests: number, hasBreakfast: boolean): StayPrice {
  const cabinPrice = nights * (cabin.regularPrice - cabin.discount);
  const extrasPrice = hasBreakfast ? nights * numGuests * rules.breakfastPrice : 0;
  return { cabinPrice, extrasPrice, totalPrice: cabinPrice + extrasPrice };
}

export function buildBookingCommand(args: {
  stay: StayInput;
  cabin: BookableCabin;
  rules: StayRules;
  guestId: number;
  hasBreakfast: boolean;
  isPaid: boolean;
  observations: string;
}): NewBookingCommand {
  const { stay, cabin, rules } = args;
  const nights = nightsBetween(stay.startDate, stay.endDate);
  return {
    cabinId: cabin.id,
    guestId: args.guestId,
    startDate: dayToTimestamp(dayNumber(stay.startDate)),
    endDate: dayToTimestamp(dayNumber(stay.endDate)),
    numNights: nights,
    numGuests: stay.numGuests,
    ...priceStay(cabin, rules, nights, stay.numGuests, args.hasBreakfast),
    hasBreakfast: args.hasBreakfast,
    isPaid: args.isPaid,
    observations: args.observations.trim(),
    status: "unconfirmed",
  };
}

export function stayIssueMessage(issue: StayIssue, rules: StayRules, maxGuests: number): string {
  switch (issue) {
    case "missing-cabin":
      return "Choose a cabin.";
    case "invalid-dates":
      return "Check-out must be after check-in.";
    case "in-the-past":
      return "Check-in cannot be in the past.";
    case "too-short":
      return `Stays are at least ${rules.minBookingLength} nights.`;
    case "too-long":
      return `Stays are at most ${rules.maxBookingLength} nights.`;
    case "no-guests":
      return "Enter at least one guest.";
    case "too-many-guests":
      return `This cabin takes at most ${maxGuests} guests.`;
    case "unavailable":
      return "The cabin is already booked for some of these nights.";
  }
}
