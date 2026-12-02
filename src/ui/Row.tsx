import type { ComponentPropsWithoutRef } from "react";
import styled, { css } from "styled-components";

type RowType = "horizontal" | "vertical";

const StyledRow = styled.div<{ $type: RowType }>`
  display: flex;

  ${(props) =>
    props.$type === "horizontal" &&
    css`
      justify-content: space-between;
      align-items: center;
    `}

  ${(props) =>
    props.$type === "vertical" &&
    css`
      flex-direction: column;
      gap: 1.6rem;
    `}
`;

function Row({ type = "vertical", ...props }: { type?: RowType } & ComponentPropsWithoutRef<"div">) {
  return <StyledRow $type={type} {...props} />;
}

export default Row;
