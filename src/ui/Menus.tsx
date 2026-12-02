import type { ReactNode } from "react";
import { DropdownMenu } from "radix-ui";
import { HiEllipsisHorizontal } from "react-icons/hi2";
import styles from "./Menus.module.css";

// Row action menus on Radix DropdownMenu: keyboard support, focus return and
// collision handling come from Radix. The compound API stays as before.

function Menus({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

function Menu({ children }: { children: ReactNode }) {
  return (
    <DropdownMenu.Root modal={false}>
      <div className={styles.menu}>{children}</div>
    </DropdownMenu.Root>
  );
}

function Toggle({ label = "Open menu" }: { id?: string; label?: string }) {
  return (
    <DropdownMenu.Trigger className={styles.toggle} aria-label={label} data-row-action="">
      <HiEllipsisHorizontal aria-hidden="true" />
    </DropdownMenu.Trigger>
  );
}

function List({ children }: { id?: string; children: ReactNode }) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content className={styles.list} align="end" sideOffset={4}>
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

interface MenuButtonProps {
  children: ReactNode;
  icon?: ReactNode;
  /** Also set by Modal.Open when the item opens a dialog */
  onClick?: () => void;
  disabled?: boolean;
}

function Button({ children, icon, onClick, disabled = false }: MenuButtonProps) {
  return (
    <DropdownMenu.Item className={styles.item} disabled={disabled} onSelect={() => onClick?.()}>
      {icon}
      <span>{children}</span>
    </DropdownMenu.Item>
  );
}

Menus.Menu = Menu;
Menus.Toggle = Toggle;
Menus.List = List;
Menus.Button = Button;

export default Menus;
