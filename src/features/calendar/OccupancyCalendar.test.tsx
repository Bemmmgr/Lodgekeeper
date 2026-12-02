import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OccupancyCalendar from "./OccupancyCalendar";
import { getCalendarBookings } from "../../services/apiCalendar";
import { testQueryClient } from "../../test/queryClient";

vi.mock("../../services/apiCalendar", () => ({ getCalendarBookings: vi.fn() }));
vi.mock("../cabins/useCabins", () => ({
  useCabins: () => ({ isLoading: false, isError: false, cabins: [{ id: 2, name: "Fern" }, { id: 1, name: "Birch" }] }),
}));

let client = testQueryClient();
function Location() {
  const location = useLocation();
  return <output aria-label="location">{location.pathname + location.search}</output>;
}
function renderCalendar(path = "/calendar?from=2030-01-07") {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes><Route path="/calendar" element={<OccupancyCalendar />} /><Route path="*" element={null} /></Routes>
        <Location />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  client = testQueryClient();
  vi.mocked(getCalendarBookings).mockReset().mockResolvedValue([
    { id: 11, cabinId: 1, startDate: "2030-01-08T00:00:00", endDate: "2030-01-11T00:00:00", status: "checked-in", numGuests: 2, guests: { fullName: "Sanne de Vries" } },
    { id: 12, cabinId: 2, startDate: "2030-01-01T00:00:00", endDate: "2030-01-09T00:00:00", status: "unconfirmed", numGuests: 3, guests: { fullName: "Lena Weber" } },
  ]);
});
afterEach(() => client.clear());

describe("OccupancyCalendar", () => {
  it("loads four weeks from the requested Monday and links each stay to its booking", async () => {
    renderCalendar();
    const bar = await screen.findByRole("link", { name: /Sanne de Vries, Birch, Jan 8 to Jan 11, Checked in/ });
    expect(bar.getAttribute("href")).toBe("/bookings/11");
    expect(screen.getByRole("link", { name: /Lena Weber, Fern, Jan 1 to Jan 9, Unconfirmed/ })).toBeTruthy();
    expect(getCalendarBookings).toHaveBeenCalledWith("2030-01-07T00:00:00", "2030-02-04T00:00:00");
    expect(screen.getByText(/Jan 7 – Feb 3/)).toBeTruthy();
  });

  it("offers a prefilled new booking on free nights only", async () => {
    renderCalendar();
    await screen.findByText("Sanne de Vries");
    const free = screen.getByRole("link", { name: "New booking: Birch from Jan 11" });
    expect(free.getAttribute("href")).toBe("/bookings/new?cabin=1&start=2030-01-11");
    expect(screen.queryByRole("link", { name: "New booking: Birch from Jan 9" })).toBeNull();
  });

  it("moves by a week through the URL", async () => {
    renderCalendar();
    await screen.findByText("Sanne de Vries");
    fireEvent.click(screen.getByRole("button", { name: "Next week" }));
    await waitFor(() => expect(screen.getByLabelText("location").textContent).toBe("/calendar?from=2030-01-14"));
    await waitFor(() => expect(getCalendarBookings).toHaveBeenLastCalledWith("2030-01-14T00:00:00", "2030-02-11T00:00:00"));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    await waitFor(() => expect(screen.getByLabelText("location").textContent).toBe("/calendar"));
  });
});
