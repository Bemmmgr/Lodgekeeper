import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UpdateUserDataForm from "./UpdateUserDataForm";

const mock = vi.hoisted(() => ({ updateUser: vi.fn(), user: vi.fn() }));
vi.mock("./useUser", () => ({ useUser: () => ({ user: mock.user() }) }));
vi.mock("./useUpdateUser", () => ({
  useUpdateUser: () => ({ updateUser: mock.updateUser, isUpdating: false }),
}));

const avatar = new File(["img"], "me.png", { type: "image/png" });

function chooseAvatar() {
  const input = document.getElementById("avatar") as HTMLInputElement;
  fireEvent.change(input, { target: { files: [avatar] } });
}

beforeEach(() => {
  mock.updateUser.mockReset();
  mock.user.mockReturnValue({ email: "staff@example.test", user_metadata: {} });
});

describe("UpdateUserDataForm", () => {
  it("explains why nothing is saved when an account without a name submits only an avatar", () => {
    render(<UpdateUserDataForm />);
    chooseAvatar();
    fireEvent.click(screen.getByRole("button", { name: "Update account" }));

    expect(screen.getByRole("alert").textContent).toBe("Full name is required");
    expect(mock.updateUser).not.toHaveBeenCalled();
  });

  it("submits the name together with the chosen avatar", () => {
    render(<UpdateUserDataForm />);
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Ada Staff" } });
    chooseAvatar();
    fireEvent.click(screen.getByRole("button", { name: "Update account" }));

    expect(mock.updateUser).toHaveBeenCalledWith(
      { fullName: "Ada Staff", avatar },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
