import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateBooking, type BookingPatch } from "../../services/apiBookings";

export interface CheckinInput {
  bookingId: number;
  /** Breakfast added at check-in, with the new extras and total price. */
  breakfast?: Pick<BookingPatch, "hasBreakfast" | "extrasPrice" | "totalPrice">;
}

export function useCheckin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { mutate: checkin, isLoading: isCheckingIn } = useMutation<{ id: number }, Error, CheckinInput>({
    mutationFn: ({ bookingId, breakfast }) =>
      updateBooking(bookingId, { status: "checked-in", isPaid: true, ...breakfast }),
    onSuccess: (data) => {
      toast.success(`Booking #${data.id} successfully checked in`);
      void queryClient.invalidateQueries();
      navigate("/");
    },
    onError: () => toast.error("There was an error while checking in"),
  });

  return { checkin, isCheckingIn };
}
