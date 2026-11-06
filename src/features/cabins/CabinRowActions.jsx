import CreateCabinForm from "./CreateCabinForm";
import { useDeleteCabin } from "./useDeleteCabin";
import { HiPencil, HiSquare2Stack, HiTrash } from "react-icons/hi2";
import { useCreateCabin } from "./useCreateCabin";
import Modal from "../../ui/Modal";
import ConfirmDelete from "../../ui/ConfirmDelete";
import Menus from "../../ui/Menus";

import { duplicateCabinInput } from "./cabinWriteModel";

// The UI shell stays JS; commands and mutation hooks are typed.
/** @param {{ cabin: import("./cabinTypes").Cabin }} props */
function CabinRowActions({ cabin }) {
  // edit a cabin
  const { isDeleting, deleteCabin } = useDeleteCabin();
  // ducaplicating cabins
  const { createCabin, isCreating } = useCreateCabin();

  const cabinId = cabin.id;
  const duplicateInput = duplicateCabinInput(cabin);

  function handleDuplicate() {
    if (duplicateInput && !isCreating) createCabin(duplicateInput);
  }

  return (
    <div>
      <Modal>
        {/* */}
        <Menus.Menu>
          <Menus.Toggle id={cabinId} />
          <Menus.List id={cabinId}>
            <Menus.Button icon={<HiSquare2Stack />} onClick={handleDuplicate} disabled={isCreating || isDeleting || !duplicateInput}>
              Duplicate
            </Menus.Button>

            <Modal.Open opens="edit">
              <Menus.Button icon={<HiPencil />}>Edit</Menus.Button>
            </Modal.Open>

            <Modal.Open opens="delete">
              <Menus.Button icon={<HiTrash />}>Delete</Menus.Button>
            </Modal.Open>
          </Menus.List>

          <Modal.Window name="edit">
            <CreateCabinForm cabinToEdit={cabin} />
          </Modal.Window>

          <Modal.Window name="delete">
            <ConfirmDelete
              resourceName="cabins"
              disabled={isDeleting}
              onConfirm={() => deleteCabin(cabinId)}
            />
          </Modal.Window>
        </Menus.Menu>
      </Modal>
    </div>
  );
}

export default CabinRowActions;
