import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import StayLengthChart from "./StayLengthChart";

const stays = (...nights: (number | null)[]) => nights.map((numNights) => ({ numNights }));

describe("StayLengthChart", () => {
  it("shows each length's share of arrivals and the average stay", () => {
    render(<StayLengthChart stays={stays(1, 2, 2, 3)} />);
    expect(screen.getByText("2.0")).toBeTruthy();
    expect(screen.getByText("2 nights").parentElement?.textContent).toContain("50%");
    expect(screen.getByText("1 night").parentElement?.textContent).toContain("25%");
  });

  it("says so when there are no arrivals", () => {
    render(<StayLengthChart stays={[]} />);
    expect(screen.getByText("No arrivals in this period.")).toBeTruthy();
  });
});
