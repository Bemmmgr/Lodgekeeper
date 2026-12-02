import { useNavigate } from "react-router-dom";
import Menus from "../../ui/Menus";
import Modal from "../../ui/Modal";
import ConfirmDelete from "../../ui/ConfirmDelete";
import { useCheckout } from "../check-in-out/useCheckout";
import { useDeleteBooking } from "./useDeleteBooking";
import { useIsAdmin } from "../staff/staffContext";
import { HiArrowDownOnSquare, HiArrowUpOnSquare, HiEye, HiTrash } from "react-icons/hi2";

/** @param {{ booking: import("./bookingTypes").BookingListItem, readOnly?: boolean }} props */
function BookingRowActions({ booking: { id: bookingId, status }, readOnly = false }) {
  const navigate = useNavigate();
  const { checkout, isCheckingOut } = useCheckout();
  const { deleteBooking, isDeleting } = useDeleteBooking();
  const isAdmin = useIsAdmin();
  const canDelete = !readOnly && isAdmin;
  return (
    <Modal key={readOnly ? "readonly" : "editable"}>
      {/* building the single booking page */}
      <Menus.Menu>
        <Menus.Toggle id={bookingId} />
        <Menus.List id={bookingId}>
          <Menus.Button
            icon={<HiEye />}
            onClick={() => navigate(`/bookings/${bookingId}`)}
          >
            See Details
          </Menus.Button>

          {/* checking in a booking */}
          {!readOnly && status === "unconfirmed" && (
            <Menus.Button
              icon={<HiArrowDownOnSquare />}
              onClick={() => navigate(`/checkin/${bookingId}`)}
            >
              Check in
            </Menus.Button>
          )}

          {/* checking out a booking */}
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

          {/* deleting a booking */}
          {canDelete && <Modal.Open opens="delete">
            <Menus.Button icon={<HiTrash />}>Delete booking</Menus.Button>
          </Modal.Open>}
        </Menus.List>
      </Menus.Menu>

      {canDelete && <Modal.Window name="delete">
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
