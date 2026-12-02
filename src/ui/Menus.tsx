import { createContext, useContext, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { HiEllipsisVertical } from "react-icons/hi2";
import styled from "styled-components";
import { useOutsideClick } from "../hooks/useOutsideClick";

interface Position {
  x: number;
  y: number;
}

const Menu = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

const StyledToggle = styled.button`
  background: none;
  border: none;
  padding: 0.4rem;
  border-radius: var(--border-radius-sm);
  transform: translateX(0.8rem);
  transition: all 0.2s;

  &:hover {
    background-color: var(--color-grey-100);
  }

  & svg {
    width: 2.4rem;
    height: 2.4rem;
    color: var(--color-grey-700);
  }
`;

const StyledList = styled.ul<{ $position: Position }>`
  position: fixed;

  background-color: var(--color-grey-0);
  box-shadow: var(--shadow-md);
  border-radius: var(--border-radius-md);

  right: ${(props) => props.$position.x}px;
  top: ${(props) => props.$position.y}px;
`;

const StyledButton = styled.button`
  width: 100%;
  text-align: left;
  background: none;
  border: none;
  padding: 1.2rem 2.4rem;
  font-size: 1.4rem;
  transition: all 0.2s;

  display: flex;
  align-items: center;
  gap: 1.6rem;

  &:hover {
    background-color: var(--color-grey-50);
  }

  & svg {
    width: 1.6rem;
    height: 1.6rem;
    color: var(--color-grey-400);
    transition: all 0.3s;
  }
`;

// Compound context menu: one open list at a time, positioned under its toggle
interface MenusValue {
  openId: string;
  position: Position | null;
  open: (id: string, position: Position) => void;
  close: () => void;
}

const MenusContext = createContext<MenusValue | null>(null);

function useMenus() {
  const context = useContext(MenusContext);
  if (!context) throw new Error("Menus components must be used inside <Menus>");
  return context;
}

function Menus({ children }: { children: ReactNode }) {
  const [openId, setOpenId] = useState("");
  const [position, setPosition] = useState<Position | null>(null);

  const close = () => setOpenId("");
  const open = (id: string, at: Position) => {
    setPosition(at);
    setOpenId(id);
  };

  return <MenusContext.Provider value={{ openId, position, open, close }}>{children}</MenusContext.Provider>;
}

function Toggle({ id, label = "Open menu" }: { id: string; label?: string }) {
  const { openId, close, open } = useMenus();

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    e.stopPropagation();
    if (openId === id) return close();
    const rect = e.currentTarget.getBoundingClientRect();
    open(id, { x: window.innerWidth - rect.width - rect.x, y: rect.y + rect.height + 8 });
  }

  return (
    <StyledToggle onClick={handleClick} aria-label={label} aria-expanded={openId === id}>
      <HiEllipsisVertical />
    </StyledToggle>
  );
}

function List({ id, children }: { id: string; children: ReactNode }) {
  const { openId, position, close } = useMenus();
  const ref = useOutsideClick<HTMLUListElement>(close, false);

  if (openId !== id || !position) return null;

  return createPortal(
    <StyledList $position={position} ref={ref}>
      {children}
    </StyledList>,
    document.body,
  );
}

interface MenuButtonProps {
  children: ReactNode;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

function Button({ children, icon, onClick, disabled = false }: MenuButtonProps) {
  const { close } = useMenus();

  function handleClick() {
    if (disabled) return;
    onClick?.();
    close();
  }

  return (
    <li>
      <StyledButton onClick={handleClick} disabled={disabled}>
        {icon}
        <span>{children}</span>
      </StyledButton>
    </li>
  );
}

Menus.Menu = Menu;
Menus.Toggle = Toggle;
Menus.List = List;
Menus.Button = Button;

export default Menus;
