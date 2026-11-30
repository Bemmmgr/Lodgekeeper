import { beforeEach, describe, expect, it, vi } from "vitest";
import { updateCurrentUser } from "./apiAuth";

const sb = vi.hoisted(() => ({ updateUser: vi.fn(), upload: vi.fn(), storageFrom: vi.fn() }));
vi.mock("./supabase", () => ({
  default: { auth: { updateUser: sb.updateUser }, storage: { from: sb.storageFrom } },
  supabaseUrl: "https://example.test",
}));

const avatar = new File(["img"], "me.png", { type: "image/png" });

beforeEach(() => {
  sb.updateUser.mockReset().mockResolvedValue({ data: { user: { id: "u1" } }, error: null });
  sb.upload.mockReset();
  sb.storageFrom.mockReset().mockReturnValue({ upload: sb.upload });
});

describe("updateCurrentUser avatar upload", () => {
  it("rejects and does not save an avatar URL when the upload fails", async () => {
    sb.upload.mockResolvedValue({ error: { message: "Storage quota exceeded" } });

    await expect(updateCurrentUser({ password: undefined, fullName: "Ada", avatar })).rejects.toThrow(
      "Storage quota exceeded",
    );
    expect(sb.updateUser).toHaveBeenCalledTimes(1);
  });

  it("saves the public avatar URL after a successful upload", async () => {
    sb.upload.mockResolvedValue({ error: null });

    await updateCurrentUser({ password: undefined, fullName: "Ada", avatar });

    expect(sb.updateUser).toHaveBeenCalledTimes(2);
    expect(sb.updateUser.mock.calls[1][0].data.avatar).toMatch(
      /^https:\/\/example\.test\/storage\/v1\/object\/public\/avatars\/avatar-u1-/,
    );
  });
});
