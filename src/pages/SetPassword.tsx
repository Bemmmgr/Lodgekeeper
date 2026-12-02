import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import Button from "../ui/Button";
import Form from "../ui/Form";
import FormRow from "../ui/FormRow";
import Heading from "../ui/Heading";
import Input from "../ui/Input";
import Logo from "../ui/Logo";
import Spinner from "../ui/Spinner";
import { useUser } from "../features/authentication/useUser";
import { updateCurrentUser } from "../services/apiAuth";

const Layout = styled.main`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 48rem;
  align-content: center;
  justify-content: center;
  gap: 3.2rem;
  background-color: var(--color-grey-50);
`;

const MIN_LENGTH = 8;

// Invitation links sign the new user in (tokens in the URL) and land here.
function SetPassword() {
  const navigate = useNavigate();
  const { user, isLoading } = useUser();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (password.length < MIN_LENGTH) return setError(`Use at least ${MIN_LENGTH} characters.`);
    if (password !== confirm) return setError("The passwords do not match.");
    setError("");
    setIsSaving(true);
    try {
      await updateCurrentUser({ password, fullName: undefined, avatar: undefined });
      navigate("/dashboard", { replace: true });
    } catch (e) {
      setError(e instanceof Error ? e.message : "The password could not be saved.");
      setIsSaving(false);
    }
  }

  if (isLoading) return <Spinner />;

  return (
    <Layout>
      <Logo />
      {!user ? (
        <>
          <Heading as="h4">This link has expired or was already used</Heading>
          <p>Ask an admin to send you a new invitation.</p>
        </>
      ) : (
        <>
          <Heading as="h4">Choose a password</Heading>
          <Form onSubmit={submit} aria-label="Set password">
            <FormRow label={`Password (at least ${MIN_LENGTH} characters)`}>
              <Input id="newPassword" type="password" autoComplete="new-password" value={password} disabled={isSaving}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} />
            </FormRow>
            <FormRow label="Repeat password" error={error}>
              <Input id="repeatPassword" type="password" autoComplete="new-password" value={confirm} disabled={isSaving}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)} />
            </FormRow>
            <FormRow>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save and continue"}</Button>
            </FormRow>
          </Form>
        </>
      )}
    </Layout>
  );
}

export default SetPassword;
