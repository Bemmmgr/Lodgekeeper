import type { HTMLAttributes } from "react";
import styled, { css } from "styled-components";

type Level = "h1" | "h2" | "h3" | "h4";

const StyledHeading = styled.h1<{ $type: Level }>`
  ${(props) =>
    props.$type === "h1" &&
    css`
      font-size: var(--text-page);
      font-weight: 600;
      letter-spacing: -0.01em;
    `}

  ${(props) =>
    props.$type === "h2" &&
    css`
      font-size: var(--text-title);
      font-weight: 600;
    `}
  
  ${(props) =>
    props.$type === "h3" &&
    css`
      font-size: 18px;
      font-weight: 600;
    `}

  ${(props) =>
    props.$type === "h4" &&
    css`
      font-size: var(--text-page);
      font-weight: 600;
      text-align: center;
    `}

  line-height: 1.3;
  color: var(--text);
`;

// The style follows `type`, or the rendered element (`as`) when no type is given
function Heading({ type, as = "h1", ...props }: { as?: Level; type?: Level } & HTMLAttributes<HTMLHeadingElement>) {
  return <StyledHeading as={as} $type={type ?? as} {...props} />;
}

export default Heading;
