import { describe, expect, it, vi } from "vitest";
import { handleInvite, type InviteDeps } from "./handler";

function deps(overrides: Partial<InviteDeps> = {}): InviteDeps {
  return {
    getCaller: vi.fn(async () => ({ id: "admin-1" })),
    getStaff: vi.fn(async () => ({ role: "admin", isDemo: false })),
    invite: vi.fn(async () => ({ id: "new-user" })),
    insertStaff: vi.fn(async () => true),
    ...overrides,
  };
}
const body = { email: " Fred@Example.com ", fullName: " Fred Desk ", role: "front_desk", redirectTo: "http://localhost:5173/set-password" };

describe("invite-staff handler", () => {
  it("invites the person and records them as staff, invited by the caller", async () => {
    const d = deps();
    const result = await handleInvite("Bearer token", body, d);
    expect(result).toEqual({ status: 201, body: { id: "new-user" } });
    expect(d.invite).toHaveBeenCalledWith("fred@example.com", "Fred Desk", "http://localhost:5173/set-password");
    expect(d.insertStaff).toHaveBeenCalledWith({
      id: "new-user", email: "fred@example.com", full_name: "Fred Desk", role: "front_desk", invited_by: "admin-1",
    });
  });

  it("requires a valid session", async () => {
    expect((await handleInvite(null, body, deps())).status).toBe(401);
    expect((await handleInvite("Bearer bad", body, deps({ getCaller: async () => null }))).status).toBe(401);
  });

  it("refuses callers who are not admins, before reading the request", async () => {
    const d = deps({ getStaff: async () => ({ role: "front_desk", isDemo: false }) });
    expect(await handleInvite("Bearer token", body, d)).toEqual({ status: 403, body: { error: "Only admins can invite staff." } });
    expect(d.invite).not.toHaveBeenCalled();
    expect((await handleInvite("Bearer token", body, deps({ getStaff: async () => null }))).status).toBe(403);
  });

  it("refuses demo admins, so visitors cannot send email through the project", async () => {
    const d = deps({ getStaff: async () => ({ role: "admin", isDemo: true }) });
    expect(await handleInvite("Bearer token", body, d)).toEqual({ status: 403, body: { error: "Invitations are turned off in the demo." } });
    expect(d.invite).not.toHaveBeenCalled();
  });

  it("validates email, name, role and redirect address", async () => {
    const d = deps();
    for (const bad of [null, { ...body, email: "nope" }, { ...body, fullName: " " }, { ...body, role: "owner" }, { ...body, redirectTo: "javascript:alert(1)" }]) {
      expect((await handleInvite("Bearer token", bad, d)).status).toBe(400);
    }
    expect(d.invite).not.toHaveBeenCalled();
  });

  it("reports existing accounts and failed emails without creating staff", async () => {
    const exists = deps({ invite: async () => ({ error: "exists" as const }) });
    expect((await handleInvite("Bearer token", body, exists)).status).toBe(409);
    expect(exists.insertStaff).not.toHaveBeenCalled();
    expect((await handleInvite("Bearer token", body, deps({ invite: async () => ({ error: "failed" as const }) }))).status).toBe(502);
  });

  it("says so when the staff record cannot be saved", async () => {
    const result = await handleInvite("Bearer token", body, deps({ insertStaff: async () => false }));
    expect(result.status).toBe(500);
  });
});
