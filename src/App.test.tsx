import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as HotToast from "react-hot-toast";
import App from "./App";

vi.mock("./services/apiAuth", () => ({
  getCurrentUser: async () => ({
    id: "admin-id",
    role: "authenticated",
    user_metadata: { fullName: "Ada Staff", avatar: "" },
  }),
  logout: async () => {},
}));
const toaster = vi.hoisted(() => ({ props: {} as Record<string, unknown> }));
vi.mock("react-hot-toast", async (importOriginal) => {
  const actual = await importOriginal<typeof HotToast>();
  return {
    ...actual,
    Toaster: (props: Record<string, unknown>) => {
      toaster.props = props;
      return null;
    },
  };
});
vi.mock("./services/apiStaff", () => ({
  getStaffMember: async () => ({ id: "admin-id", email: "admin@example.com", full_name: "Ada Admin", role: "admin", is_demo: false, created_at: "" }),
}));
vi.mock("./pages/Dashboard", () => ({ default: () => <p>dashboard page</p> }));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  window.history.pushState({}, "", "/");
});

describe("App shell", () => {
  it("redirects the root path to the dashboard for a signed-in user", async () => {
    render(<App />);

    expect(await screen.findByText("dashboard page")).toBeTruthy();
    expect(window.location.pathname).toBe("/dashboard");
  });

  it("passes notification options to the Toaster under the supported prop name", () => {
    render(<App />);

    expect(toaster.props).not.toHaveProperty("toasterOptions");
    expect(toaster.props.toastOptions).toMatchObject({
      success: { duration: 3000 },
      error: { duration: 3000 },
    });
  });
});
