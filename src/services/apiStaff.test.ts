import { beforeEach, describe, expect, it, vi } from "vitest";
import { inviteStaff, removeStaff, updateStaffRole } from "./apiStaff";

const sb = vi.hoisted(() => ({ from: vi.fn(), invoke: vi.fn() }));
vi.mock("./supabase", () => ({ default: { from: sb.from, functions: { invoke: sb.invoke } } }));

function query(result: unknown) {
  const promise = Promise.resolve(result);
  const q = { update: vi.fn(), delete: vi.fn(), eq: vi.fn(), select: vi.fn(), then: promise.then.bind(promise) };
  for (const m of [q.update, q.delete, q.eq, q.select]) m.mockReturnValue(q);
  return q;
}

beforeEach(() => {
  sb.from.mockReset();
  sb.invoke.mockReset();
});

describe("staff writes", () => {
  it("treats an update that row-level security filtered out as not allowed", async () => {
    sb.from.mockReturnValue(query({ data: [], error: null }));
    await expect(updateStaffRole("u1", "admin")).rejects.toThrow("Only admins can change roles");
    sb.from.mockReturnValue(query({ data: [{ id: "u1" }], error: null }));
    await expect(updateStaffRole("u1", "admin")).resolves.toBeUndefined();
  });

  it("explains the last-admin rule from the database trigger", async () => {
    sb.from.mockReturnValue(query({ data: null, error: { message: "At least one admin is required" } }));
    await expect(removeStaff("u1")).rejects.toThrow("There must always be at least one admin.");
  });
});

describe("invitations", () => {
  it("calls the Edge Function with a link back to the set-password page", async () => {
    sb.invoke.mockResolvedValue({ data: { id: "new" }, error: null });
    await expect(inviteStaff({ email: "fred@example.com", fullName: "Fred", role: "front_desk" })).resolves.toBe("new");
    expect(sb.invoke).toHaveBeenCalledWith("invite-staff", {
      body: { email: "fred@example.com", fullName: "Fred", role: "front_desk", redirectTo: `${window.location.origin}/set-password` },
    });
  });

  it("shows the function's own error message", async () => {
    const context = new Response(JSON.stringify({ error: "This email address already has an account." }), { status: 409 });
    sb.invoke.mockResolvedValue({ data: null, error: { message: "non-2xx", context } });
    await expect(inviteStaff({ email: "a@b.co", fullName: "A", role: "admin" })).rejects.toThrow("already has an account");
  });
});
