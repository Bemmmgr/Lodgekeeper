import { useState, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";

import Button from "../../ui/Button";
import FileInput from "../../ui/FileInput";
import Form from "../../ui/Form";
import FormRow from "../../ui/FormRow";
import Input from "../../ui/Input";

import { useUser } from "./useUser";
import { useUpdateUser } from "./useUpdateUser";
import { userProfile } from "./userProfile";

function UpdateUserDataForm() {
  // The account page is behind ProtectedRoute, so the user is already loaded
  const { user } = useUser();
  return user ? <UserDataForm user={user} /> : null;
}

function UserDataForm({ user }: { user: User }) {
  const email = user.email ?? "";
  const currentFullName = userProfile(user).fullName;

  const { updateUser, isUpdating } = useUpdateUser();

  // Accounts created by an admin may have no name yet
  const [fullName, setFullName] = useState(currentFullName);
  const [avatar, setAvatar] = useState<File | null>(null);
  const [nameError, setNameError] = useState("");

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    const form = e.currentTarget;
    e.preventDefault();
    if (!fullName.trim()) {
      setNameError("Full name is required");
      return;
    }
    setNameError("");
    updateUser(
      { fullName, avatar },
      {
        onSuccess: () => {
          setAvatar(null);
          form.reset();
        },
      },
    );
  }

  function handleCancel() {
    setFullName(currentFullName);
    setAvatar(null);
    setNameError("");
  }

  return (
    <Form onSubmit={handleSubmit}>
      <FormRow label="Email address">
        <Input value={email} disabled />
      </FormRow>

      <FormRow label="Full name" error={nameError}>
        <Input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          id="fullName"
          disabled={isUpdating}
        />
      </FormRow>

      <FormRow label="Avatar image">
        <FileInput
          type="file"
          id="avatar"
          accept="image/*"
          onChange={(e) => setAvatar(e.target.files?.[0] ?? null)}
          disabled={isUpdating}
        />
      </FormRow>

      <FormRow>
        <Button
          type="reset"
          variation="secondary"
          disabled={isUpdating}
          onClick={handleCancel}
        >
          Cancel
        </Button>
        <Button disabled={isUpdating}>Update account</Button>
      </FormRow>
    </Form>
  );
}

export default UpdateUserDataForm;
