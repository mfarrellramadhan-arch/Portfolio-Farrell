import { createContext, useContext, type ReactNode } from "react"
import useTheme from "../hooks/useTheme"
import type { ThemeSpreadOrigin } from "../lib/themeSpread"

interface ThemeContextValue {
  dark: boolean
  toggleTheme: (origin?: ThemeSpreadOrigin) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

/** Shares the single theme store with the persistent shell. */
export default function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useTheme()
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useThemeContext() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useThemeContext must be used inside ThemeProvider")
  }
  return context
}
