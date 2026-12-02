import { useState, type FormEvent } from "react";
import styled from "styled-components";
import Button from "../../ui/Button";
import ConfirmDelete from "../../ui/ConfirmDelete";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Heading from "../../ui/Heading";
import Input from "../../ui/Input";
import Modal from "../../ui/Modal";
import Select from "../../ui/Select";
import Spinner from "../../ui/Spinner";
import { useCurrentStaff } from "./staffContext";
import { ROLE_LABEL, type StaffRole } from "./staffTypes";
import { useInviteStaff, useRemoveStaff, useStaffList, useUpdateStaffRole } from "./useStaff";

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as StaffRole[]).map((role) => ({ value: role, label: ROLE_LABEL[role] }));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const StaffTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: var(--color-grey-0);
  border: 1px solid var(--color-grey-100);
  border-radius: var(--border-radius-md);
  font-size: 1.4rem;
  & th, & td {
    text-align: left;
    padding: 1.2rem 1.6rem;
    border-bottom: 1px solid var(--color-grey-100);
  }
  & th {
    font-weight: 600;
    color: var(--color-grey-600);
  }
`;
const Muted = styled.span`
  color: var(--color-grey-500);
`;
const Errors = styled.ul`
  list-style: none;
  color: var(--color-red-700);
  font-size: 1.4rem;
`;

function InviteForm() {
  const { mutate: invite, isLoading } = useInviteStaff();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<StaffRole>("front_desk");
  const [errors, setErrors] = useState<string[]>([]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const problems = [
      ...(fullName.trim() ? [] : ["Enter a name."]),
      ...(EMAIL.test(email.trim()) ? [] : ["Enter a valid email address."]),
    ];
    setErrors(problems);
    if (problems.length) return;
    invite(
      { email: email.trim(), fullName: fullName.trim(), role },
      {
        onSuccess: () => {
          setEmail("");
          setFullName("");
          setRole("front_desk");
        },
      },
    );
  }

  return (
    <Form onSubmit={submit} aria-label="Invite staff">
      <FormRow label="Name">
        <Input id="inviteName" value={fullName} disabled={isLoading}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)} />
      </FormRow>
      <FormRow label="Email">
        <Input id="inviteEmail" type="email" value={email} disabled={isLoading}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} />
      </FormRow>
      <FormRow label="Role">
        <Select id="inviteRole" type="white" value={role} options={ROLE_OPTIONS} disabled={isLoading}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRole(e.target.value as StaffRole)} />
      </FormRow>
      {errors.length > 0 && <Errors role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</Errors>}
      <FormRow>
        <Button type="submit" disabled={isLoading}>{isLoading ? "Sending…" : "Send invitation"}</Button>
      </FormRow>
    </Form>
  );
}

function StaffManager() {
  const me = useCurrentStaff();
  const { data: staff, isLoading, isError, refetch } = useStaffList();
  const { mutate: updateRole, isLoading: isUpdating } = useUpdateStaffRole();
  const { mutate: remove, isLoading: isRemoving } = useRemoveStaff();

  return (
    <>
      {isLoading ? (
        <Spinner />
      ) : isError || !staff ? (
        <div role="alert">
          <p>Staff could not be loaded.</p>
          <Button size="small" variation="secondary" onClick={() => void refetch()}>Retry</Button>
        </div>
      ) : (
        <StaffTable>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {staff.map((member) => {
              const isMe = member.id === me?.id;
              const name = member.full_name || member.email;
              return (
                <tr key={member.id}>
                  <td>{name} {isMe && <Muted>(you)</Muted>}</td>
                  <td>{member.email}</td>
                  <td>
                    <Select
                      type="white"
                      aria-label={`Role of ${name}`}
                      value={member.role}
                      options={ROLE_OPTIONS}
                      disabled={isUpdating}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                        updateRole({ id: member.id, role: e.target.value as StaffRole })
                      }
                    />
                  </td>
                  <td>
                    {!isMe && (
                      <Modal>
                        <Modal.Open opens={`remove-${member.id}`}>
                          <Button size="small" variation="secondary" aria-label={`Remove ${name}`}>Remove</Button>
                        </Modal.Open>
                        <Modal.Window name={`remove-${member.id}`} title="Remove staff member">
                          <ConfirmDelete resourceName={`staff member ${name}`} disabled={isRemoving}
                            onConfirm={() => remove(member.id)} />
                        </Modal.Window>
                      </Modal>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </StaffTable>
      )}

      <Heading as="h3">Invite a staff member</Heading>
      <InviteForm />
    </>
  );
}

export default StaffManager;
