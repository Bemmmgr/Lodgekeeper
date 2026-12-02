import Button from "../../ui/Button";
import Modal from "../../ui/Modal";
import ButtonGroup from "../../ui/ButtonGroup";
import ConfirmDelete from "../../ui/ConfirmDelete";
import { useNavigate } from "react-router-dom";
import { useMoveBack } from "../../hooks/useMoveBack";
import { useDeleteBooking } from "./useDeleteBooking";
import { useIsAdmin } from "../staff/staffContext";
import { useCheckout } from "../check-in-out/useCheckout";
import type { BookingDetailData } from "./bookingTypes";

function BookingDetailActions({ booking: { status, id: bookingId } }: { booking: BookingDetailData }) {
  const { checkout, isCheckingOut } = useCheckout();
  const { deleteBooking, isDeleting } = useDeleteBooking();
  const moveBack = useMoveBack();
  const navigate = useNavigate();
  const isAdmin = useIsAdmin();
  return (
    <ButtonGroup>
      {status === "unconfirmed" && (
        <Button onClick={() => navigate(`/checkin/${bookingId}`)}>
          Check in
        </Button>
      )}

      {status === "checked-in" && (
        <Button
          onClick={() => {
            checkout(bookingId);
          }}
          disabled={isCheckingOut}
        >
          Check out
        </Button>
      )}

      {isAdmin && (
      <Modal>
        <Modal.Open opens="delete">
          <Button variation="danger">Delete booking</Button>
        </Modal.Open>
        <Modal.Window name="delete" title="Delete booking">
          <ConfirmDelete
            resourceName="booking"
            disabled={isDeleting}
            onConfirm={() =>
              deleteBooking(bookingId, {
                onSuccess: () => navigate(-1),
              })
            }
          />
        </Modal.Window>
      </Modal>
      )}

      <Button variation="secondary" onClick={moveBack}>
        Back
      </Button>
    </ButtonGroup>
  );
}
export default BookingDetailActions;
