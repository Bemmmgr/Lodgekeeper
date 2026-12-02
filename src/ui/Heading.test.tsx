import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Heading from "./Heading";

describe("Heading", () => {
  it("styles a heading by its element when no type is given", () => {
    render(<Heading as="h3">Update password</Heading>);
    const heading = screen.getByRole("heading", { level: 3, name: "Update password" });
    // Regression: level 3 used to be 1rem, 10px under the legacy 62.5% root size
    expect(getComputedStyle(heading).fontSize).toBe("18px");
    expect(getComputedStyle(heading).fontWeight).toBe("600");
  });
});
