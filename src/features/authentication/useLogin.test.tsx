import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useLogin } from "./useLogin";
import { login } from "../../services/apiAuth";
import { testQueryClient } from "../../test/queryClient";

vi.mock("../../services/apiAuth", () => ({ login: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: { error: vi.fn() } }));

const client = testQueryClient();
afterEach(() => client.clear());

function wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe("useLogin", () => {
  it("stores the signed-in user under the ['user'] query key", async () => {
    const user = { id: "u1", role: "authenticated", email: "staff@example.test" };
    vi.mocked(login).mockResolvedValue({ user, session: {} } as unknown as Awaited<ReturnType<typeof login>>);

    const { result } = renderHook(() => useLogin(), { wrapper });
    const signIn = result.current.login as unknown as (input: { email: string; password: string }) => void;
    act(() => signIn({ email: user.email, password: "secret" }));

    await waitFor(() => expect(client.getQueryData(["user"])).toEqual(user));
    expect(client.getQueryData(["user", user])).toBeUndefined();
  });
});
