import { fireEvent } from "@testing-library/react";

/** Opens a Radix dropdown from its trigger the way a keyboard user would. */
export function openMenu(trigger: HTMLElement) {
  trigger.focus();
  fireEvent.keyDown(trigger, { key: "Enter" });
}
