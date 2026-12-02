// Request handling for the invite-staff Edge Function, kept free of Deno and
// Supabase APIs so it can be tested with Vitest. index.ts supplies the deps.

export type StaffRole = "admin" | "front_desk";

export interface InviteDeps {
  /** The user behind a JWT, or null if the token is invalid. */
  getCaller(jwt: string): Promise<{ id: string } | null>;
  /** The staff record of a user, or null if they are not staff. */
  getStaff(userId: string): Promise<{ role: string; isDemo: boolean } | null>;
  /** Sends the invitation email and creates the auth user. */
  invite(email: string, fullName: string, redirectTo: string | undefined): Promise<{ id: string } | { error: "exists" | "failed" }>;
  insertStaff(row: { id: string; email: string; full_name: string; role: StaffRole; invited_by: string }): Promise<boolean>;
}

export interface InviteResult {
  status: number;
  body: { id?: string; error?: string };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseBody(body: unknown): { email: string; fullName: string; role: StaffRole; redirectTo?: string } | string {
  if (!body || typeof body !== "object") return "Send a JSON body with email, fullName and role.";
  const { email, fullName, role, redirectTo } = body as Record<string, unknown>;
  if (typeof email !== "string" || !EMAIL.test(email.trim())) return "Enter a valid email address.";
  if (typeof fullName !== "string" || !fullName.trim() || fullName.trim().length > 100) return "Enter a name of up to 100 characters.";
  if (role !== "admin" && role !== "front_desk") return "Choose a role: admin or front_desk.";
  let redirect: string | undefined;
  if (redirectTo !== undefined) {
    try {
      const url = new URL(String(redirectTo));
      if (url.protocol !== "https:" && url.protocol !== "http:") return "The redirect address is not valid.";
      redirect = url.toString();
    } catch {
      return "The redirect address is not valid.";
    }
  }
  return { email: email.trim().toLowerCase(), fullName: fullName.trim(), role, redirectTo: redirect };
}

export async function handleInvite(authorization: string | null, body: unknown, deps: InviteDeps): Promise<InviteResult> {
  const jwt = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!jwt) return { status: 401, body: { error: "Sign in to invite staff." } };
  const caller = await deps.getCaller(jwt);
  if (!caller) return { status: 401, body: { error: "Your session has expired. Sign in again." } };
  const staff = await deps.getStaff(caller.id);
  if (staff?.role !== "admin") return { status: 403, body: { error: "Only admins can invite staff." } };
  // Demo visitors could otherwise send email to any address through this project
  if (staff.isDemo) return { status: 403, body: { error: "Invitations are turned off in the demo." } };

  const input = parseBody(body);
  if (typeof input === "string") return { status: 400, body: { error: input } };

  const invited = await deps.invite(input.email, input.fullName, input.redirectTo);
  if ("error" in invited)
    return invited.error === "exists"
      ? { status: 409, body: { error: "This email address already has an account." } }
      : { status: 502, body: { error: "The invitation could not be sent. Try again later." } };

  const saved = await deps.insertStaff({
    id: invited.id,
    email: input.email,
    full_name: input.fullName,
    role: input.role,
    invited_by: caller.id,
  });
  if (!saved) return { status: 500, body: { error: "The invitation was sent, but the staff record could not be saved." } };
  return { status: 201, body: { id: invited.id } };
}
