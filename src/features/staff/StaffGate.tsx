import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import styled from "styled-components";
import Button from "../../ui/Button";
import Spinner from "../../ui/Spinner";
import { useUser } from "../authentication/useUser";
import { useLogout } from "../authentication/useLogout";
import { getStaffMember } from "../../services/apiStaff";
import { StaffContext } from "./staffContext";

const Message = styled.div`
  max-width: 48rem;
  margin: 12rem auto;
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  align-items: flex-start;
`;

/** Lets only users with a staff record into the app and shares their role. */
function StaffGate({ children }: { children: ReactNode }) {
  const { user } = useUser();
  const { logout, isLoading: isLoggingOut } = useLogout();
  const userId: string | undefined = user?.id;
  const { data: staff, isLoading, isError, refetch } = useQuery({
    queryKey: ["staff", "me", userId],
    queryFn: () => getStaffMember(userId as string),
    enabled: Boolean(userId),
  });

  if (isLoading) return <Spinner />;
  if (isError)
    return (
      <Message role="alert">
        <p>Your staff access could not be checked.</p>
        <Button size="small" variation="secondary" onClick={() => void refetch()}>Retry</Button>
      </Message>
    );
  if (!staff)
    return (
      <Message role="alert">
        <p>This account does not have staff access. Ask an admin to invite you.</p>
        <Button size="small" variation="secondary" disabled={isLoggingOut} onClick={() => logout()}>Log out</Button>
      </Message>
    );

  return <StaffContext.Provider value={staff}>{children}</StaffContext.Provider>;
}

export default StaffGate;
