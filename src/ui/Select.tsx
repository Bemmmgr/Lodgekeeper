import type { ComponentPropsWithoutRef } from "react";
import styled from "styled-components";

export interface SelectOption {
  value: string | number;
  label: string;
}
type SelectProps = Omit<ComponentPropsWithoutRef<"select">, "type"> & {
  options: SelectOption[];
  /** "white" uses a lighter border, for toolbars */
  type?: "white";
};

const StyledSelect = styled.select<{ $type?: "white" }>`
  font-size: 1.4rem;
  padding: 0.8rem 1.2rem;
  border: 1px solid
    ${(props) =>
      props.$type === "white"
        ? "var(--color-grey-100)"
        : "var(--color-grey-300)"};
  border-radius: var(--border-radius-sm);
  background-color: var(--color-grey-0);
  font-weight: 500;
  box-shadow: var(--shadow-sm);
`;

function Select({ options, value, onChange, type, ...props }: SelectProps) {
  return (
    <StyledSelect value={value} onChange={onChange} $type={type} {...props}>
      {options.map((option) => (
        <option value={option.value} key={option.value}>
          {option.label}
        </option>
      ))}
    </StyledSelect>
  );
}

export default Select;
