import styled, { css } from "styled-components";

// styled components props and css function
/*
const test = css`
  text-align: center;
`;
*/

const StyledHeading = styled.h1`
  ${(props) =>
    props.$type === "h1" &&
    css`
      font-size: 3rem;
      font-weight: 600;
    `}

  ${(props) =>
    props.$type === "h2" &&
    css`
      font-size: 2rem;
      font-weight: 600;
    `}
  
  ${(props) =>
    props.$type === "h3" &&
    css`
      font-size: 1rem;
      font-weight: 500;
    `}

  ${(props) =>
    props.$type === "h4" &&
    css`
      font-size: 3rem;
      font-weight: 600;
      text-align: center;
    `}

  line-height: 1.4;
`;

function Heading({ type, ...props }) {
  return <StyledHeading $type={type} {...props} />;
}

export default Heading;
