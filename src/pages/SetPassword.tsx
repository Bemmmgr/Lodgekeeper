import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";
import Form from "../ui/Form";
import FormRowVertical from "../ui/FormRowVertical";
import Input from "../ui/Input";
import AuthLayout from "../ui/AuthLayout";
import authStyles from "../ui/AuthLayout.module.css";
import Spinner from "../ui/Spinner";
import { useUser } from "../features/authentication/useUser";
import { updateCurrentUser } from "../services/apiAuth";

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
    <AuthLayout title={user ? "Choose a password" : "This link has expired or was already used"}>
      {!user ? (
        <p className={authStyles.text}>Ask an admin to send you a new invitation.</p>
      ) : (
        <>
          <Form onSubmit={submit} aria-label="Set password">
            <FormRowVertical label={`Password (at least ${MIN_LENGTH} characters)`}>
              <Input id="newPassword" type="password" autoComplete="new-password" value={password} disabled={isSaving}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} />
            </FormRowVertical>
            <FormRowVertical label="Repeat password" error={error}>
              <Input id="repeatPassword" type="password" autoComplete="new-password" value={confirm} disabled={isSaving}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setConfirm(e.target.value)} />
            </FormRowVertical>
            <FormRowVertical>
              <Button type="submit" disabled={isSaving}>{isSaving ? "Saving…" : "Save and continue"}</Button>
            </FormRowVertical>
          </Form>
        </>
      )}
    </AuthLayout>
  );
}

export default SetPassword;
