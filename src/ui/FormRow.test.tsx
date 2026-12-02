import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import FormRow from "./FormRow";
import Input from "./Input";

describe("FormRow", () => {
  it("labels the field and links the hint as its description", () => {
    render(
      <FormRow label="Breakfast price" hint="€ per guest per night">
        <Input id="breakfast-price" type="number" />
      </FormRow>,
    );
    const hintId = screen.getByLabelText("Breakfast price").getAttribute("aria-describedby");
    expect(hintId).toBe("breakfast-price-hint");
    expect(document.getElementById(hintId!)?.textContent).toBe("€ per guest per night");
  });

  it("renders a label without a hint as before", () => {
    render(
      <FormRow label="Name">
        <Input id="name" />
      </FormRow>,
    );
    expect(screen.getByLabelText("Name").hasAttribute("aria-describedby")).toBe(false);
  });
});
