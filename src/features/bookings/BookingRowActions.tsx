import { useNavigate } from "react-router-dom";
import Menus from "../../ui/Menus";
import Modal from "../../ui/Modal";
import ConfirmDelete from "../../ui/ConfirmDelete";
import { useCheckout } from "../check-in-out/useCheckout";
import { useDeleteBooking } from "./useDeleteBooking";
import { useIsAdmin } from "../staff/staffContext";
import { HiArrowDownOnSquare, HiArrowUpOnSquare, HiEye, HiTrash } from "react-icons/hi2";
import type { BookingListItem } from "./bookingTypes";

function BookingRowActions({ booking: { id: bookingId, status }, readOnly = false }: { booking: BookingListItem; readOnly?: boolean }) {
  const navigate = useNavigate();
  const { checkout, isCheckingOut } = useCheckout();
  const { deleteBooking, isDeleting } = useDeleteBooking();
  const isAdmin = useIsAdmin();
  const canDelete = !readOnly && isAdmin;
  return (
    <Modal key={readOnly ? "readonly" : "editable"}>
      <Menus.Menu>
        <Menus.Toggle id={String(bookingId)} label={`Actions for booking #${bookingId}`} />
        <Menus.List id={String(bookingId)}>
          <Menus.Button
            icon={<HiEye />}
            onClick={() => navigate(`/bookings/${bookingId}`)}
          >
            See Details
          </Menus.Button>

          {!readOnly && status === "unconfirmed" && (
            <Menus.Button
              icon={<HiArrowDownOnSquare />}
              onClick={() => navigate(`/checkin/${bookingId}`)}
            >
              Check in
            </Menus.Button>
          )}

          {!readOnly && status === "checked-in" && (
            <Menus.Button
              icon={<HiArrowUpOnSquare />}
              onClick={() => {
                checkout(bookingId);
              }}
              disabled={isCheckingOut}
            >
              Check out
            </Menus.Button>
          )}

          {canDelete && <Modal.Open opens="delete">
            <Menus.Button icon={<HiTrash />}>Delete booking</Menus.Button>
          </Modal.Open>}
        </Menus.List>
      </Menus.Menu>

      {canDelete && <Modal.Window name="delete" title="Delete booking">
        <ConfirmDelete
          resourceName="booking"
          disabled={isDeleting}
          onConfirm={() => deleteBooking(bookingId)}
        />
      </Modal.Window>}
    </Modal>
  );
}
export default BookingRowActions;
