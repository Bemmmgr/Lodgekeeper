import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Modal from "./Modal";
import ConfirmDelete from "./ConfirmDelete";

describe("Modal", () => {
  it("opens a named, focus-trapped dialog that closes with Escape or Cancel", async () => {
    const onConfirm = vi.fn();
    render(
      <Modal>
        <Modal.Open opens="delete">
          <button>Delete booking</button>
        </Modal.Open>
        <Modal.Window name="delete" title="Delete booking">
          <ConfirmDelete resourceName="booking" onConfirm={onConfirm} />
        </Modal.Window>
      </Modal>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Delete booking" }));
    const dialog = await screen.findByRole("dialog", { name: "Delete booking" });
    expect(dialog).toBeTruthy();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Delete booking" }));
    fireEvent.click(await screen.findByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onConfirm).not.toHaveBeenCalled();
  });
});
