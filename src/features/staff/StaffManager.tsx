import { useState, type FormEvent } from "react";
import Button from "../../ui/Button";
import ConfirmDelete from "../../ui/ConfirmDelete";
import FormRowVertical from "../../ui/FormRowVertical";
import Heading from "../../ui/Heading";
import Input from "../../ui/Input";
import Modal from "../../ui/Modal";
import Select from "../../ui/Select";
import Spinner from "../../ui/Spinner";
import { useCurrentStaff } from "./staffContext";
import { ROLE_LABEL, type StaffRole } from "./staffTypes";
import { useInviteStaff, useRemoveStaff, useStaffList, useUpdateStaffRole } from "./useStaff";
import styles from "./Staff.module.css";

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as StaffRole[]).map((role) => ({ value: role, label: ROLE_LABEL[role] }));
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
    <form className={styles.inviteForm} onSubmit={submit} aria-label="Invite staff" noValidate>
      <div className={styles.inviteFields}>
        <FormRowVertical label="Name">
          <Input id="inviteName" value={fullName} disabled={isLoading} autoComplete="off"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)} />
        </FormRowVertical>
        <FormRowVertical label="Email">
          <Input id="inviteEmail" type="email" value={email} disabled={isLoading} autoComplete="off"
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} />
        </FormRowVertical>
        <FormRowVertical label="Role">
          <Select id="inviteRole" value={role} options={ROLE_OPTIONS} disabled={isLoading}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setRole(e.target.value as StaffRole)} />
        </FormRowVertical>
        <Button type="submit" disabled={isLoading}>{isLoading ? "Sending…" : "Send invitation"}</Button>
      </div>
      {errors.length > 0 && <ul className={styles.errors} role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
    </form>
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
        <div className={styles.scroller}>
        <table className={styles.table}>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {staff.map((member) => {
              const isMe = member.id === me?.id;
              const name = member.full_name || member.email;
              return (
                <tr key={member.id}>
                  <td>{name} {isMe && <span className={styles.muted}>(you)</span>}</td>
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
        </table>
        </div>
      )}

      <section className={styles.invite} aria-labelledby="invite-heading">
        <Heading as="h2" id="invite-heading">Invite a staff member</Heading>
        <p className={styles.lead}>They get an email with a link to set their password, then sign in with the role you pick.</p>
        <InviteForm />
      </section>
    </>
  );
}

export default StaffManager;
