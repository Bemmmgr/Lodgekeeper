import type { ReactElement } from "react";
import { NavLink } from "react-router-dom";
import { Tooltip } from "radix-ui";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineCalendarDays,
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineHomeModern,
  HiOutlineMoon,
  HiOutlineQueueList,
  HiOutlineSun,
  HiOutlineUserCircle,
  HiOutlineUsers,
} from "react-icons/hi2";
import { LogoMark } from "./Logo";
import { useDarkMode } from "../context/useDarkMode";
import { useLocalStorageState } from "../hooks/useLocalStorageState";
import { useUser } from "../features/authentication/useUser";
import { useLogout } from "../features/authentication/useLogout";
import { userProfile } from "../features/authentication/userProfile";
import { useCurrentStaff } from "../features/staff/staffContext";
import { ROLE_LABEL } from "../features/staff/staffTypes";
import styles from "./Sidebar.module.css";

const NAV = [
  { to: "/dashboard", label: "Home", icon: <HiOutlineHome />, adminOnly: false },
  { to: "/bookings", label: "Bookings", icon: <HiOutlineQueueList />, adminOnly: false },
  { to: "/calendar", label: "Calendar", icon: <HiOutlineCalendarDays />, adminOnly: false },
  { to: "/cabins", label: "Cabins", icon: <HiOutlineHomeModern />, adminOnly: false },
  { to: "/users", label: "Staff", icon: <HiOutlineUsers />, adminOnly: true },
  { to: "/settings", label: "Settings", icon: <HiOutlineCog6Tooth />, adminOnly: true },
];

/** Shows `label` beside an icon-only control. */
function Hint({ label, children }: { label: string; children: ReactElement }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content side="right" sideOffset={8} className={styles.tooltip}>
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

function SidebarToggle({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <Hint label={label}>
      <button type="button" className={styles.iconButton} aria-label={label} aria-expanded={!collapsed} onClick={onToggle}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <path d="M9 4v16" />
        </svg>
      </button>
    </Hint>
  );
}

function Person() {
  const { user } = useUser();
  const staff = useCurrentStaff();
  const profile = user ? userProfile(user) : { fullName: "", avatar: null };
  const name = profile.fullName || staff?.full_name || user?.email || "Staff member";

  return (
    <div className={styles.person}>
      {profile.avatar ? (
        <img className={styles.avatar} src={profile.avatar} alt="" />
      ) : (
        <span className={styles.avatar} aria-hidden="true">
          {initials(name)}
        </span>
      )}
      <span className={`${styles.label} ${styles.personText}`}>
        <span className={styles.name}>{name}</span>
        {staff && <span className={styles.role}>{ROLE_LABEL[staff.role]}</span>}
      </span>
    </div>
  );
}

function AccountActions({ collapsed }: { collapsed: boolean }) {
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { logout, isLoading } = useLogout();
  const hint = (label: string, control: ReactElement) => (collapsed ? <Hint label={label}>{control}</Hint> : control);

  return (
    <ul className={styles.list}>
      <li>
        {hint(
          "Account",
          <NavLink to="/account" className={styles.item}>
            <HiOutlineUserCircle />
            <span className={styles.label}>Account</span>
          </NavLink>,
        )}
      </li>
      <li>
        {hint(
          "Dark mode",
          <button type="button" role="switch" aria-checked={isDarkMode} className={styles.item} onClick={toggleDarkMode}>
            {isDarkMode ? <HiOutlineSun /> : <HiOutlineMoon />}
            <span className={styles.label}>Dark mode</span>
            <span className={styles.switch} aria-hidden="true" />
          </button>,
        )}
      </li>
      <li>
        {hint(
          "Log out",
          <button type="button" className={styles.item} disabled={isLoading} onClick={() => logout()}>
            <HiOutlineArrowRightOnRectangle />
            <span className={styles.label}>Log out</span>
          </button>,
        )}
      </li>
    </ul>
  );
}

function Sidebar() {
  const [collapsed, setCollapsed] = useLocalStorageState(false, "sidebarCollapsed");
  const isAdmin = useCurrentStaff()?.role === "admin";
  const items = NAV.filter((item) => isAdmin || !item.adminOnly);

  return (
    <Tooltip.Provider delayDuration={300}>
      <nav aria-label="Main" className={styles.sidebar} data-collapsed={collapsed}>
        <div className={styles.brand}>
          {!collapsed && (
            <span className={styles.wordmark}>
              <LogoMark size={24} />
              <span>Lodgekeeper</span>
            </span>
          )}
          <SidebarToggle collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
        </div>

        <ul className={styles.list}>
          {items.map((item) => {
            const link = (
              <NavLink to={item.to} className={styles.item}>
                {item.icon}
                <span className={styles.label}>{item.label}</span>
              </NavLink>
            );
            return <li key={item.to}>{collapsed ? <Hint label={item.label}>{link}</Hint> : link}</li>;
          })}
        </ul>

        <div className={styles.footer}>
          <AccountActions collapsed={collapsed} />
          <Person />
        </div>
      </nav>
    </Tooltip.Provider>
  );
}

export default Sidebar;
