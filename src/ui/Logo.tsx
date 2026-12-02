import styled from "styled-components";

const StyledLogo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.8rem;
  color: var(--color-brand-600);
`;

const Wordmark = styled.span`
  font-size: 2.4rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--color-grey-700);
`;

// Inline SVG so the mark follows the active theme through CSS variables
export function LogoMark({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 23 24 8l19 15" />
      <path d="M10 19v21h28V19" />
      <path d="M20 40V29h8v11" />
      <path d="M33 13V7h4v9" />
    </svg>
  );
}

function Logo() {
  return (
    <StyledLogo>
      <LogoMark />
      <Wordmark>Lodgekeeper</Wordmark>
    </StyledLogo>
  );
}

export default Logo;
