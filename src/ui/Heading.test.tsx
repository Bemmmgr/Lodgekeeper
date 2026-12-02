import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Heading from "./Heading";
import styles from "./Heading.module.css";

describe("Heading", () => {
  it("styles a heading by its element when no type is given", () => {
    render(<Heading as="h3">Update password</Heading>);
    const heading = screen.getByRole("heading", { level: 3, name: "Update password" });
    // Regression: level 3 used to be 1rem, 10px under the legacy 62.5% root size
    expect(styles.h3).toBeTruthy();
    expect(heading.classList.contains(styles.h3)).toBe(true);
  });

  it("lets type override the element's style", () => {
    render(
      <Heading as="h2" type="h1">
        Booking #42
      </Heading>,
    );
    expect(screen.getByRole("heading", { level: 2 }).classList.contains(styles.h1)).toBe(true);
  });
});
