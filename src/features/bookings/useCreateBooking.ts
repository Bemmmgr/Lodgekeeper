import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createBooking, createGuest, type NewGuestInput } from "../../services/apiBookingWrites";
import type { NewBookingCommand } from "./newBooking";

export interface CreateBookingInput {
  /** An existing guest id, or the details of a guest to create first. */
  guest: { id: number } | { new: NewGuestInput };
  booking: Omit<NewBookingCommand, "guestId">;
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { mutate, isLoading, error, reset } = useMutation<number, Error, CreateBookingInput>({
    mutationFn: async ({ guest, booking }) => {
      // Not atomic: if the booking insert fails, a newly created guest remains,
      // which is harmless and lets the user retry with that guest.
      const guestId = "id" in guest ? guest.id : await createGuest(guest.new);
      return createBooking({ ...booking, guestId });
    },
    onSuccess: () => {
      toast.success("Booking created");
      void queryClient.invalidateQueries({ queryKey: ["bookings"] });
      void queryClient.invalidateQueries({ queryKey: ["stays"] });
      void queryClient.invalidateQueries({ queryKey: ["today-activity"] });
      void queryClient.invalidateQueries({ queryKey: ["booked-ranges"] });
      void queryClient.invalidateQueries({ queryKey: ["calendar"] });
    },
  });
  return { createBooking: mutate, isCreating: isLoading, error, reset };
}
