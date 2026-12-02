import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import SetPassword from "./SetPassword";
import { updateCurrentUser } from "../services/apiAuth";

const auth = vi.hoisted(() => ({ user: vi.fn() }));
vi.mock("../features/authentication/useUser", () => ({ useUser: () => ({ isLoading: false, user: auth.user() }) }));
vi.mock("../services/apiAuth", () => ({ updateCurrentUser: vi.fn() }));
vi.mock("../ui/Logo", () => ({ default: () => null }));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/set-password"]}>
      <Routes>
        <Route path="/set-password" element={<SetPassword />} />
        <Route path="/dashboard" element={<p>Dashboard</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  auth.user.mockReturnValue({ id: "u1" });
  vi.mocked(updateCurrentUser).mockReset().mockResolvedValue({ user: { id: "u1" } } as Awaited<ReturnType<typeof updateCurrentUser>>);
});

describe("SetPassword", () => {
  it("explains an expired or used link", () => {
    auth.user.mockReturnValue(null);
    renderPage();
    expect(screen.getByText("This link has expired or was already used")).toBeTruthy();
  });

  it("checks length and confirmation, then saves and continues", async () => {
    renderPage();
    const save = screen.getByRole("button", { name: "Save and continue" });
    fireEvent.change(screen.getByLabelText(/Password \(at least 8/), { target: { value: "short" } });
    fireEvent.click(save);
    expect(screen.getByRole("alert").textContent).toBe("Use at least 8 characters.");

    fireEvent.change(screen.getByLabelText(/Password \(at least 8/), { target: { value: "long-enough-1" } });
    fireEvent.change(screen.getByLabelText("Repeat password"), { target: { value: "different-1" } });
    fireEvent.click(save);
    expect(screen.getByRole("alert").textContent).toBe("The passwords do not match.");
    expect(updateCurrentUser).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Repeat password"), { target: { value: "long-enough-1" } });
    fireEvent.click(save);
    expect(await screen.findByText("Dashboard")).toBeTruthy();
    await waitFor(() => expect(updateCurrentUser).toHaveBeenCalledWith({ password: "long-enough-1", fullName: undefined, avatar: undefined }));
  });
});
