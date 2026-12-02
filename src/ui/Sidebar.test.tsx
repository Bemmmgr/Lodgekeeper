import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Sidebar from "./Sidebar";
import { DarkModeContext } from "../context/darkMode";
import { StaffContext } from "../features/staff/staffContext";
import { staffMember } from "../test/staffFixtures";
import type { StaffRole } from "../features/staff/staffTypes";

const logout = vi.hoisted(() => vi.fn());
vi.mock("../features/authentication/useLogout", () => ({ useLogout: () => ({ logout, isLoading: false }) }));
vi.mock("../features/authentication/useUser", () => ({
  useUser: () => ({ user: { id: "u1", email: "ada@example.com", user_metadata: { fullName: "Ada Admin" } } }),
}));

const toggleDarkMode = vi.fn();

function renderSidebar(role: StaffRole = "admin", isDarkMode = false) {
  return render(
    <MemoryRouter initialEntries={["/bookings"]}>
      <DarkModeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
        <StaffContext.Provider value={staffMember(role)}>
          <Sidebar />
        </StaffContext.Provider>
      </DarkModeContext.Provider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  logout.mockReset();
  toggleDarkMode.mockReset();
});

describe("Sidebar", () => {
  it("marks the current page and shows admin pages only to admins", () => {
    renderSidebar("admin");
    expect(screen.getByRole("link", { name: "Bookings" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Staff" })).toBeTruthy();

    renderSidebar("front_desk");
    expect(screen.getAllByRole("link", { name: "Staff" })).toHaveLength(1);
  });

  it("shows who is signed in with their role", () => {
    renderSidebar("front_desk");
    expect(screen.getByText("Ada Admin")).toBeTruthy();
    expect(screen.getByText("Front desk")).toBeTruthy();
  });

  it("collapses to icons, keeps the links named, and remembers the choice", () => {
    const { unmount } = renderSidebar();
    fireEvent.click(screen.getByRole("button", { name: "Collapse sidebar" }));
    expect(screen.getByRole("navigation", { name: "Main" }).getAttribute("data-collapsed")).toBe("true");
    expect(screen.getByRole("link", { name: "Home" })).toBeTruthy();
    unmount();

    renderSidebar();
    expect(screen.getByRole("button", { name: "Expand sidebar" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("opens account, dark mode and log out from the person menu", async () => {
    renderSidebar("admin", true);
    const trigger = screen.getByRole("button", { name: /Ada Admin/ });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "Enter" });
    const dark = await screen.findByRole("menuitemcheckbox", { name: "Dark mode" });
    expect(dark.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(dark);
    expect(toggleDarkMode).toHaveBeenCalledOnce();
    expect(screen.getByRole("menuitem", { name: "Account" })).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: "Log out" }));
    expect(logout).toHaveBeenCalledOnce();
  });
});
