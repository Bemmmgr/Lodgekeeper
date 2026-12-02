import { isValidElement, type ReactNode } from "react";
import styled from "styled-components";

const StyledFormRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  padding: 1.2rem 0;
`;

const Label = styled.label`
  font-weight: 500;
`;

const Error = styled.span`
  font-size: 1.4rem;
  color: var(--color-red-700);
`;

function FormRowVertical({ label, error, children }: { label?: string; error?: string; children: ReactNode }) {
  const id = isValidElement<{ id?: string }>(children) ? children.props.id : undefined;
  return (
    <StyledFormRow>
      {label && <Label htmlFor={id}>{label}</Label>}
      {children}
      {error && <Error role="alert">{error}</Error>}
    </StyledFormRow>
  );
}

export default FormRowVertical;
