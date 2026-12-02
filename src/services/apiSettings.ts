import { nullableNumber, record } from "./rowParsing";
import supabase from "./supabase";

/** The single settings row. Values can be missing until an admin fills them in. */
export type Settings = {
  minBookingLength: number | null;
  maxBookingLength: number | null;
  maxGuestsPerBooking: number | null;
  breakfastPrice: number | null;
};
export type SettingField = keyof Settings;

const SETTINGS_ID = 1;

export function parseSettings(value: unknown): Settings {
  const row = record(value, "settings");
  return {
    minBookingLength: nullableNumber(row.minBookingLength, "settings"),
    maxBookingLength: nullableNumber(row.maxBookingLength, "settings"),
    maxGuestsPerBooking: nullableNumber(row.maxGuestsPerBooking, "settings"),
    breakfastPrice: nullableNumber(row.breakfastPrice, "settings"),
  };
}

export async function getSettings(): Promise<Settings> {
  const { data, error } = await supabase
    .from("settings")
    .select("minBookingLength, maxBookingLength, maxGuestsPerBooking, breakfastPrice")
    .eq("id", SETTINGS_ID)
    .single();

  if (error) {
    console.error(error);
    throw new Error("Settings could not be loaded");
  }
  return parseSettings(data);
}

export async function updateSetting(patch: Partial<Record<SettingField, number>>): Promise<void> {
  const { data, error } = await supabase.from("settings").update(patch).eq("id", SETTINGS_ID).select("id");

  if (error) {
    console.error(error);
    throw new Error("Settings could not be updated");
  }
  // Row-level security filters out the row for non-admins instead of failing
  if (!data?.length) throw new Error("Only admins can change settings");
}
