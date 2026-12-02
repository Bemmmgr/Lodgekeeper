import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Heading from "./Heading";

describe("Heading", () => {
  it("styles a heading by its element when no type is given", () => {
    render(<Heading as="h2">Revenue</Heading>);
    const heading = screen.getByRole("heading", { level: 2, name: "Revenue" });
    expect(getComputedStyle(heading).fontSize).toBe("2rem");
  });
});
