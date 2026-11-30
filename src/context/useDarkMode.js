import { useContext } from "react";
import { DarkModeContext } from "./darkMode";

export function useDarkMode() {
  const context = useContext(DarkModeContext);
  if (context === undefined)
    throw new Error("DarkMode context was used outside of DarkModeProvider");
  return context;
}
