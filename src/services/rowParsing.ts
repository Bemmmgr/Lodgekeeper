// Small runtime checks for Supabase rows outside the cabin and booking
// schemas. A row that does not match fails loudly instead of rendering
// `undefined`.

export class InvalidResponseError extends Error {
  constructor(what: string) {
    super(`Unexpected ${what} data from the server`);
    this.name = "InvalidResponseError";
  }
}

export function record(value: unknown, what: string): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) return value as Record<string, unknown>;
  throw new InvalidResponseError(what);
}

export function list(value: unknown, what: string): unknown[] {
  if (Array.isArray(value)) return value;
  throw new InvalidResponseError(what);
}

export function wholeNumber(value: unknown, what: string): number {
  if (typeof value === "number" && Number.isSafeInteger(value)) return value;
  throw new InvalidResponseError(what);
}

export function nullableNumber(value: unknown, what: string): number | null {
  if (value === null || (typeof value === "number" && Number.isFinite(value))) return value;
  throw new InvalidResponseError(what);
}

export function nullableText(value: unknown, what: string): string | null {
  if (value === null || typeof value === "string") return value;
  throw new InvalidResponseError(what);
}
