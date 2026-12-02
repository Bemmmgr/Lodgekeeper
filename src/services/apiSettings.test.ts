import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSettings, updateSetting } from "./apiSettings";
import { supabaseQuery } from "../test/supabaseQuery";

const db = vi.hoisted(() => ({ from: vi.fn() }));
vi.mock("./supabase", () => ({ default: { from: db.from } }));
beforeEach(() => db.from.mockReset());

const settings = { minBookingLength: 2, maxBookingLength: 21, maxGuestsPerBooking: 8, breakfastPrice: null };

describe("settings", () => {
  it("returns the settings row, keeping values an admin has not filled in as null", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: { id: 1, ...settings }, error: null }));
    expect(await getSettings()).toEqual(settings);
  });

  it("rejects a value with the wrong type", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: { ...settings, breakfastPrice: "15" }, error: null }));
    await expect(getSettings()).rejects.toThrow("Unexpected settings data");
  });

  it("treats an update that row-level security filtered out as not allowed", async () => {
    db.from.mockReturnValue(supabaseQuery({ data: [], error: null }));
    await expect(updateSetting({ breakfastPrice: 15 })).rejects.toThrow("Only admins can change settings");
    db.from.mockReturnValue(supabaseQuery({ data: [{ id: 1 }], error: null }));
    await expect(updateSetting({ breakfastPrice: 15 })).resolves.toBeUndefined();
  });
});
