import type { ComponentPropsWithoutRef } from "react";
import styled from "styled-components";

/** Colour name from the theme palette, e.g. "green" for --color-green-700. */
export type TagColor = "blue" | "green" | "silver" | "red" | "yellow" | "indigo" | "grey";

const StyledTag = styled.span<{ $type: TagColor }>`
  width: fit-content;
  text-transform: uppercase;
  font-size: 1.1rem;
  font-weight: 600;
  padding: 0.4rem 1.2rem;
  border-radius: 100px;

  /* Make these dynamic, based on the received prop */
  color: var(--color-${(props) => props.$type}-700);
  background-color: var(--color-${(props) => props.$type}-100);
`;

function Tag({ type, ...props }: { type: TagColor } & ComponentPropsWithoutRef<"span">) {
  return <StyledTag $type={type} {...props} />;
}

export default Tag;
