import type { User, UserAttributes } from "@supabase/supabase-js";
import supabase, { supabaseUrl } from "./supabase";

export async function login({ email, password }: { email: string; password: string }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: session } = await supabase.auth.getSession();
  if (!session.session) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error) throw new Error(error.message);
  return data.user;
}

export async function logout(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(error.message);
}

export interface UserUpdate {
  password?: string;
  fullName?: string;
  avatar?: File | null;
}

export async function updateCurrentUser({ password, fullName, avatar }: UserUpdate): Promise<{ user: User }> {
  // 1. Password and/or name
  const attributes: UserAttributes = {};
  if (password) attributes.password = password;
  if (fullName) attributes.data = { fullName };

  const { data, error } = await supabase.auth.updateUser(attributes);
  if (error) throw new Error(error.message);
  if (!avatar) return { user: data.user };

  // 2. Upload the avatar under a unique file name
  const fileName = `avatar-${data.user.id}-${Math.random()}`;
  const { error: storageError } = await supabase.storage.from("avatars").upload(fileName, avatar);
  if (storageError) throw new Error(storageError.message);

  // 3. Point the user at the new avatar
  const avatarUrl = `${supabaseUrl}/storage/v1/object/public/avatars/${fileName}`;
  const { data: updated, error: avatarError } = await supabase.auth.updateUser({ data: { avatar: avatarUrl } });
  if (avatarError) throw new Error(avatarError.message);
  return { user: updated.user };
}
