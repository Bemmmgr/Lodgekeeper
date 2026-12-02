import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import StaffManager from "./StaffManager";
import { StaffContext } from "./staffContext";
import { inviteStaff, listStaff, updateStaffRole } from "../../services/apiStaff";
import { testQueryClient } from "../../test/queryClient";
import { staffMember } from "../../test/staffFixtures";

vi.mock("../../services/apiStaff", () => ({
  listStaff: vi.fn(), inviteStaff: vi.fn(), updateStaffRole: vi.fn(), removeStaff: vi.fn(),
}));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const admin = staffMember("admin");
const desk = staffMember("front_desk");
let client = testQueryClient();

function renderManager(me = admin) {
  return render(
    <QueryClientProvider client={client}>
      <StaffContext.Provider value={me}>
        <StaffManager />
      </StaffContext.Provider>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  client = testQueryClient();
  vi.mocked(listStaff).mockReset().mockResolvedValue([admin, desk]);
  vi.mocked(inviteStaff).mockReset().mockResolvedValue("new-id");
  vi.mocked(updateStaffRole).mockReset().mockResolvedValue();
});
afterEach(() => client.clear());

describe("StaffManager", () => {
  it("lists staff with their roles and does not let admins remove themselves", async () => {
    renderManager();
    const myRow = (await screen.findByText(/Ada Admin/)).closest("li")!;
    expect(within(myRow).getByText("(you)")).toBeTruthy();
    expect(within(myRow).queryByRole("button", { name: /Remove/ })).toBeNull();
    expect(screen.getByRole("button", { name: "Remove Fred Desk" })).toBeTruthy();
    expect((screen.getByLabelText("Role of Fred Desk") as HTMLSelectElement).value).toBe("front_desk");
  });

  it("changes a role", async () => {
    renderManager();
    fireEvent.change(await screen.findByLabelText("Role of Fred Desk"), { target: { value: "admin" } });
    await waitFor(() => expect(updateStaffRole).toHaveBeenCalledWith("front_desk-id", "admin"));
  });

  it("validates and sends an invitation", async () => {
    renderManager();
    await screen.findByText(/Ada Admin/);
    fireEvent.click(screen.getByRole("button", { name: "Send invitation" }));
    expect(screen.getByRole("alert").textContent).toContain("Enter a name.");
    expect(inviteStaff).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: " Noor Bos " } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "noor@example.com" } });
    fireEvent.change(screen.getByLabelText("Role"), { target: { value: "admin" } });
    fireEvent.click(screen.getByRole("button", { name: "Send invitation" }));
    await waitFor(() =>
      expect(inviteStaff).toHaveBeenCalledWith({ email: "noor@example.com", fullName: "Noor Bos", role: "admin" }),
    );
  });

  it("is read-only for demo accounts", async () => {
    renderManager(staffMember("admin", { is_demo: true }));
    expect(((await screen.findByLabelText("Role of Fred Desk")) as HTMLSelectElement).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: /Remove/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Send invitation" })).toBeNull();
    expect(screen.getByText(/turned off in the demo/)).toBeTruthy();
  });
});
