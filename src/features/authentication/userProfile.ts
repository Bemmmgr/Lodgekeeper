import type { User } from "@supabase/supabase-js";

/** Name and avatar from Supabase user metadata, which is untyped. */
export function userProfile(user: User): { fullName: string; avatar: string | null } {
  const { fullName, avatar } = user.user_metadata ?? {};
  return {
    fullName: typeof fullName === "string" ? fullName : "",
    avatar: typeof avatar === "string" && avatar ? avatar : null,
  };
}
