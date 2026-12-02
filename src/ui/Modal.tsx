import { cloneElement, createContext, useContext, useState, type ReactElement, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { HiXMark } from "react-icons/hi2";
import styles from "./Modal.module.css";

// Compound modal on Radix Dialog (focus trap, Escape, focus return, aria-modal).
// Modal.Open opens the Modal.Window with the same name.
interface ModalValue {
  openName: string;
  open: (name: string) => void;
  close: () => void;
}

const ModalContext = createContext<ModalValue | null>(null);

function useModal() {
  const context = useContext(ModalContext);
  if (!context) throw new Error("Modal components must be used inside <Modal>");
  return context;
}

function Modal({ children }: { children: ReactNode }) {
  const [openName, setOpenName] = useState("");
  const close = () => setOpenName("");
  const open = (name: string) => setOpenName(name);
  return <ModalContext.Provider value={{ openName, open, close }}>{children}</ModalContext.Provider>;
}

/** Clones its single child with an onClick that opens the named window. */
function Open({ children, opens }: { children: ReactElement<{ onClick?: () => void }>; opens: string }) {
  const { open } = useModal();
  return cloneElement(children, { onClick: () => open(opens) });
}

interface WindowProps {
  children: ReactElement<{ onCloseModal?: () => void }>;
  name: string;
  /** The dialog's heading, also its accessible name */
  title: string;
}

/** Renders its child in a dialog and passes it `onCloseModal`. */
function Window({ children, name, title }: WindowProps) {
  const { openName, close } = useModal();

  return (
    <Dialog.Root open={name === openName} onOpenChange={(isOpen) => !isOpen && close()}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.overlay} />
        <Dialog.Content className={styles.content} aria-describedby={undefined}>
          <Dialog.Title className={styles.title}>{title}</Dialog.Title>
          <Dialog.Close className={styles.close} aria-label="Close">
            <HiXMark aria-hidden="true" />
          </Dialog.Close>
          {cloneElement(children, { onCloseModal: close })}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

Modal.Open = Open;
Modal.Window = Window;

export default Modal;
