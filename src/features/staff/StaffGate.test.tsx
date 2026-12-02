import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StaffGate from "./StaffGate";
import AdminOnly from "./AdminOnly";
import { useIsAdmin } from "./staffContext";
import { getStaffMember } from "../../services/apiStaff";
import { testQueryClient } from "../../test/queryClient";
import { staffMember } from "../../test/staffFixtures";

vi.mock("../../services/apiStaff", () => ({ getStaffMember: vi.fn() }));
vi.mock("../authentication/useUser", () => ({ useUser: () => ({ user: { id: "user-1" } }) }));
vi.mock("../authentication/useLogout", () => ({ useLogout: () => ({ logout: vi.fn(), isLoading: false }) }));

let client = testQueryClient();
function RoleProbe() {
  return <p>{useIsAdmin() ? "admin view" : "front desk view"}</p>;
}
function renderGate(children = <RoleProbe />) {
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <StaffGate>{children}</StaffGate>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  client = testQueryClient();
  vi.mocked(getStaffMember).mockReset();
});
afterEach(() => client.clear());

describe("StaffGate", () => {
  it("keeps signed-in users without a staff record out of the app", async () => {
    vi.mocked(getStaffMember).mockResolvedValue(null);
    renderGate();
    expect((await screen.findByRole("alert")).textContent).toContain("does not have staff access");
    expect(screen.queryByText(/view/)).toBeNull();
    expect(getStaffMember).toHaveBeenCalledWith("user-1");
  });

  it("shares the role with the app", async () => {
    vi.mocked(getStaffMember).mockResolvedValue(staffMember("front_desk"));
    renderGate();
    expect(await screen.findByText("front desk view")).toBeTruthy();
  });

  it("lets only admins open admin pages", async () => {
    vi.mocked(getStaffMember).mockResolvedValue(staffMember("front_desk"));
    renderGate(<AdminOnly><p>Settings form</p></AdminOnly>);
    expect((await screen.findByRole("alert")).textContent).toBe("Only admins can open this page.");
    expect(screen.queryByText("Settings form")).toBeNull();

    client.clear();
    vi.mocked(getStaffMember).mockResolvedValue(staffMember("admin"));
    client = testQueryClient();
    renderGate(<AdminOnly><p>Settings form</p></AdminOnly>);
    expect(await screen.findByText("Settings form")).toBeTruthy();
  });
});
