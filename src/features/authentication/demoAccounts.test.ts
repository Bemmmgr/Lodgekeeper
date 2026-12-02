import { describe, expect, it } from "vitest";
import { demoAccounts } from "./demoAccounts";

describe("demoAccounts", () => {
  it("lists the configured accounts with the shared password", () => {
    expect(
      demoAccounts({
        VITE_DEMO_ADMIN_EMAIL: "demo-admin@example.com",
        VITE_DEMO_FRONT_DESK_EMAIL: " demo-desk@example.com ",
        VITE_DEMO_PASSWORD: "secret",
      }),
    ).toEqual([
      { role: "admin", label: "Admin", email: "demo-admin@example.com", password: "secret" },
      { role: "front_desk", label: "Front desk", email: "demo-desk@example.com", password: "secret" },
    ]);
  });

  it("offers no demo without a password, and skips accounts without an email", () => {
    expect(demoAccounts({ VITE_DEMO_ADMIN_EMAIL: "demo-admin@example.com" })).toEqual([]);
    expect(demoAccounts({ VITE_DEMO_FRONT_DESK_EMAIL: "d@example.com", VITE_DEMO_PASSWORD: "x" }).map((a) => a.role)).toEqual(["front_desk"]);
  });
});
