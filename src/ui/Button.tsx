import type { ComponentPropsWithoutRef } from "react";
import { Link, type LinkProps } from "react-router-dom";
import styled, { css } from "styled-components";

const sizes = {
  small: css`
    font-size: 1.2rem;
    padding: 0.4rem 0.8rem;
    text-transform: uppercase;
    font-weight: 600;
    text-align: center;
  `,
  medium: css`
    font-size: 1.4rem;
    padding: 1.2rem 1.6rem;
    font-weight: 500;
  `,
  large: css`
    font-size: 1.6rem;
    padding: 1.2rem 2.4rem;
    font-weight: 500;
  `,
};

const variations = {
  primary: css`
    color: var(--color-brand-50);
    background-color: var(--color-brand-600);

    &:hover {
      background-color: var(--color-brand-700);
    }
  `,
  secondary: css`
    color: var(--color-grey-600);
    background: var(--color-grey-0);
    border: 1px solid var(--color-grey-200);

    &:hover {
      background-color: var(--color-grey-50);
    }
  `,
  danger: css`
    color: var(--color-red-100);
    background-color: var(--color-red-700);

    &:hover {
      background-color: var(--color-red-800);
    }
  `,
};

type Size = keyof typeof sizes;
type Variation = keyof typeof variations;
interface Look {
  variation?: Variation;
  size?: Size;
}

const buttonStyle = css<{ $variation: Variation; $size: Size }>`
  border: none;
  border-radius: var(--border-radius-sm);
  box-shadow: var(--shadow-sm);

  ${(props) => sizes[props.$size]}
  ${(props) => variations[props.$variation]}
`;

const StyledButton = styled.button<{ $variation: Variation; $size: Size }>`
  ${buttonStyle}
`;
const StyledLink = styled(Link)<{ $variation: Variation; $size: Size }>`
  display: inline-block;
  ${buttonStyle}
`;

function Button({ variation = "primary", size = "medium", ...props }: Look & ComponentPropsWithoutRef<"button">) {
  return <StyledButton $variation={variation} $size={size} {...props} />;
}

/** A link that looks like a button, for navigation. */
export function LinkButton({ variation = "primary", size = "medium", ...props }: Look & LinkProps) {
  return <StyledLink $variation={variation} $size={size} {...props} />;
}

export default Button;
