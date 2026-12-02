import { createContext } from "react";

export interface DarkModeValue {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const DarkModeContext = createContext<DarkModeValue | undefined>(undefined);
