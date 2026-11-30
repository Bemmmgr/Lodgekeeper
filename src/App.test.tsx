import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

vi.mock("./services/apiAuth", () => ({
  getCurrentUser: async () => ({
    role: "authenticated",
    user_metadata: { fullName: "Ada Staff", avatar: "" },
  }),
  logout: async () => {},
}));
vi.mock("./pages/Dashboard", () => ({ default: () => <p>dashboard page</p> }));

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  window.history.pushState({}, "", "/");
});

describe("App routing", () => {
  it("redirects the root path to the dashboard for a signed-in user", async () => {
    render(<App />);

    expect(await screen.findByText("dashboard page")).toBeTruthy();
    expect(window.location.pathname).toBe("/dashboard");
  });
});
