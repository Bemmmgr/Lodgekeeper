import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import TodayActivity from "./TodayActivity";
import type { TodayActivity as Activity } from "../../services/apiBookings";

const activities: Activity[] = Array.from({ length: 7 }, (_, i) => ({
  id: i + 1,
  status: i < 3 ? "checked-in" : "unconfirmed",
  numNights: 2,
  cabinName: "Birch",
  guest: { fullName: `Guest ${i + 1}`, nationality: null, countryFlag: null },
}));
vi.mock("./useTodayActivity", () => ({ useTodayActivity: () => ({ isLoading: false, isError: false, data: activities }) }));
vi.mock("./CheckoutButton", () => ({ default: () => <button>Check out</button> }));

describe("TodayActivity", () => {
  it("shows five rows, then the rest on request", () => {
    render(<TodayActivity />, { wrapper: MemoryRouter });
    expect(screen.getByText("4 arrivals · 3 departures")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(5);

    const more = screen.getByRole("button", { name: "Show 2 more" });
    expect(more.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(more);
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    fireEvent.click(screen.getByRole("button", { name: "Show less" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });
});
