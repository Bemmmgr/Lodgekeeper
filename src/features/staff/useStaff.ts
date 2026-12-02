import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { inviteStaff, listStaff, removeStaff, updateStaffRole, type InviteStaffInput } from "../../services/apiStaff";
import type { StaffRole } from "./staffTypes";

export function useStaffList() {
  return useQuery({ queryKey: ["staff", "list"], queryFn: listStaff });
}

function useStaffMutation<T>(fn: (input: T) => Promise<unknown>, success: string) {
  const queryClient = useQueryClient();
  return useMutation<unknown, Error, T>({
    mutationFn: fn,
    onSuccess: () => {
      toast.success(success);
      void queryClient.invalidateQueries({ queryKey: ["staff"] });
    },
    onError: (error) => toast.error(error.message),
  });
}

export function useInviteStaff() {
  return useStaffMutation((input: InviteStaffInput) => inviteStaff(input), "Invitation sent");
}

export function useUpdateStaffRole() {
  return useStaffMutation(({ id, role }: { id: string; role: StaffRole }) => updateStaffRole(id, role), "Role updated");
}

export function useRemoveStaff() {
  return useStaffMutation((id: string) => removeStaff(id), "Staff member removed");
}
