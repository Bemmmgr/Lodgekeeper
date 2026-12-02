import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CreateBookingForm from "./CreateBookingForm";
import { BookingWriteError, createBooking, createGuest, getBookedRanges, searchGuests } from "../../services/apiBookingWrites";
import { testQueryClient } from "../../test/queryClient";
import { dayNumber, dayToDateInput } from "../../utils/days";
import type * as BookingWrites from "../../services/apiBookingWrites";

vi.mock("../../services/apiBookingWrites", async (importOriginal) => {
  const actual = await importOriginal<typeof BookingWrites>();
  return { ...actual, getBookedRanges: vi.fn(), searchGuests: vi.fn(), createGuest: vi.fn(), createBooking: vi.fn() };
});
vi.mock("../cabins/useCabins", () => ({
  useCabins: () => ({
    isLoading: false,
    cabins: [
      { id: 3, name: "Heath", maxCapacity: 4, regularPrice: 190, discount: 10, created_at: "", description: null, image: null },
    ],
  }),
}));
vi.mock("../settings/useSettings", () => ({
  useSettings: () => ({
    isLoading: false,
    data: { id: 1, minBookingLength: 2, maxBookingLength: 21, maxGuestsPerBooking: 8, breakfastPrice: 18 },
  }),
}));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const day = (offset: number) => dayToDateInput(dayNumber(new Date()) + offset);
let client = testQueryClient();

function Location() {
  return <output aria-label="location">{useLocation().pathname}</output>;
}

function renderForm(path = "/bookings/new") {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/bookings/new" element={<CreateBookingForm />} />
          <Route path="*" element={null} />
        </Routes>
        <Location />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function fillStay(start: number, end: number, guests: number) {
  fireEvent.change(screen.getByLabelText("Cabin"), { target: { value: "3" } });
  fireEvent.change(screen.getByLabelText("Check-in"), { target: { value: day(start) } });
  fireEvent.change(screen.getByLabelText("Check-out"), { target: { value: day(end) } });
  fireEvent.change(screen.getByLabelText("Guests"), { target: { value: String(guests) } });
}

beforeEach(() => {
  client = testQueryClient();
  vi.mocked(getBookedRanges).mockReset().mockResolvedValue([]);
  vi.mocked(searchGuests).mockReset().mockResolvedValue([]);
  vi.mocked(createGuest).mockReset().mockResolvedValue(900);
  vi.mocked(createBooking).mockReset().mockResolvedValue(501);
});
afterEach(() => client.clear());

describe("CreateBookingForm", () => {
  it("blocks the next step when the cabin is already booked for those nights", async () => {
    vi.mocked(getBookedRanges).mockResolvedValue([
      { startDate: `${day(4)}T00:00:00`, endDate: `${day(8)}T00:00:00` },
    ]);
    renderForm();
    fillStay(5, 7, 2);
    expect(await screen.findByText("The cabin is already booked for some of these nights.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" }).hasAttribute("disabled")).toBe(true);
    expect(getBookedRanges).toHaveBeenLastCalledWith(3, `${day(5)}T00:00:00`, `${day(7)}T00:00:00`);
  });

  it("applies the settings and capacity limits", async () => {
    renderForm();
    fillStay(1, 2, 6);
    expect(await screen.findByText("Stays are at least 2 nights.")).toBeTruthy();
    expect(screen.getByText("This cabin takes at most 4 guests.")).toBeTruthy();
  });

  it("creates a new guest and a priced booking, then opens it", async () => {
    renderForm();
    fillStay(3, 6, 2);
    await screen.findByText(/Available · 3 nights/);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.click(screen.getByRole("button", { name: "New guest" }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("alert").textContent).toContain("Enter the guest's full name.");

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Sanne de Vries" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "sanne@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.click(screen.getByLabelText(/Add breakfast/));
    expect(screen.getByText("€648.00")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Create booking" }));

    await waitFor(() => expect(screen.getByLabelText("location").textContent).toBe("/bookings/501"));
    expect(createGuest).toHaveBeenCalledWith({
      fullName: "Sanne de Vries", email: "sanne@example.com", nationality: "Netherlands",
      countryFlag: "https://flagcdn.com/nl.svg", nationalID: "",
    });
    expect(createBooking).toHaveBeenCalledWith(expect.objectContaining({
      cabinId: 3, guestId: 900, numNights: 3, numGuests: 2,
      cabinPrice: 540, extrasPrice: 108, totalPrice: 648, hasBreakfast: true, status: "unconfirmed",
    }));
  });

  it("returns to the stay step when the database reports an overlap", async () => {
    vi.mocked(searchGuests).mockResolvedValue([{ id: 12, fullName: "Lena Weber", email: "lena@example.com", nationality: "Germany" }]);
    vi.mocked(createBooking).mockRejectedValue(new BookingWriteError("overlap", "The cabin was booked for some of these nights in the meantime"));
    renderForm();
    fillStay(3, 6, 2);
    await screen.findByText(/Available/);
    fireEvent.click(screen.getByRole("button", { name: "Next" }));

    fireEvent.change(screen.getByLabelText("Search by name or email"), { target: { value: "lena" } });
    fireEvent.click(await screen.findByRole("button", { name: /Lena Weber/ }));
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    fireEvent.click(screen.getByRole("button", { name: "Create booking" }));

    expect(await screen.findByText(/booked for some of these nights in the meantime/)).toBeTruthy();
    expect(screen.getByText(/Step 1 of 3/)).toBeTruthy();
    expect(createGuest).not.toHaveBeenCalled();
    expect(createBooking).toHaveBeenCalledWith(expect.objectContaining({ guestId: 12 }));
  });

  it("starts from the cabin and date chosen on the calendar", async () => {
    renderForm(`/bookings/new?cabin=3&start=${day(5)}`);
    expect((screen.getByLabelText("Cabin") as HTMLSelectElement).value).toBe("3");
    expect((screen.getByLabelText("Check-in") as HTMLInputElement).value).toBe(day(5));
    expect((screen.getByLabelText("Check-out") as HTMLInputElement).value).toBe(day(7));
    expect(await screen.findByText(/Available · 2 nights/)).toBeTruthy();
  });
});
