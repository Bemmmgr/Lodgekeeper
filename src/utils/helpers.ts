import { formatDistance, parseISO } from "date-fns";

/** "3 days ago" / "In 2 days" for an ISO date string. */
export const formatDistanceFromNow = (dateStr: string) =>
  formatDistance(parseISO(dateStr), new Date(), { addSuffix: true })
    .replace("about ", "")
    .replace("in", "In");

/**
 * Today at UTC midnight (or the last millisecond of today with `end`), as an
 * ISO string. Stable within a day, so it can be part of a query.
 */
export function getToday(options: { end?: boolean } = {}): string {
  const today = new Date();
  if (options.end) today.setUTCHours(23, 59, 59, 999);
  else today.setUTCHours(0, 0, 0, 0);
  return today.toISOString();
}

// Prices are in euros, formatted for an English-language interface
const currencyFormat = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

export const formatCurrency = (value: number) => currencyFormat.format(value);
