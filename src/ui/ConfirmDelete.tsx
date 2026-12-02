import Button from "./Button";
import styles from "./ConfirmDelete.module.css";

interface ConfirmDeleteProps {
  resourceName: string;
  onConfirm: () => void;
  disabled?: boolean;
  /** Injected by Modal.Window */
  onCloseModal?: () => void;
}

/** Body of a delete dialog; the dialog's title names what is deleted. */
function ConfirmDelete({ resourceName, onConfirm, disabled, onCloseModal }: ConfirmDeleteProps) {
  return (
    <div className={styles.confirm}>
      <p className={styles.text}>This {resourceName} will be deleted permanently. This can't be undone.</p>
      <div className={styles.actions}>
        <Button variation="secondary" disabled={disabled} onClick={onCloseModal}>
          Cancel
        </Button>
        <Button variation="danger" disabled={disabled} onClick={onConfirm}>
          Delete
        </Button>
      </div>
    </div>
  );
}

export default ConfirmDelete;
