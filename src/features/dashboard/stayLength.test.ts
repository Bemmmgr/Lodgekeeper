import { describe, expect, it } from "vitest";
import { stayLengthData } from "./stayLength";

const stays = (...nights: (number | null)[]) => nights.map((numNights) => ({ numNights }));

describe("stayLengthData", () => {
  it("counts stays per bucket and leaves out empty buckets", () => {
    expect(stayLengthData(stays(1, 2, 2, 5, null), false).map(({ duration, value }) => [duration, value])).toEqual([
      ["1 night", 1],
      ["2 nights", 2],
      ["4-5 nights", 1],
    ]);
  });

  it("counts a 21-night stay once, in 15-21", () => {
    expect(stayLengthData(stays(21, 22), false).map(({ duration, value }) => [duration, value])).toEqual([
      ["15-21 nights", 1],
      ["22+ nights", 1],
    ]);
  });
});
