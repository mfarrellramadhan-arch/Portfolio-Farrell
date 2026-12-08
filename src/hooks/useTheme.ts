import { useCallback, useSyncExternalStore } from "react"
import { getThemeSnapshot, subscribeTheme } from "../lib/themeStore"
import { triggerThemeSpread, type ThemeSpreadOrigin } from "../lib/themeSpread"

export default function useTheme() {
  const { dark } = useSyncExternalStore(subscribeTheme, getThemeSnapshot)

  const toggleTheme = useCallback((origin?: ThemeSpreadOrigin) => {
    triggerThemeSpread(origin)
  }, [])

  return { dark, toggleTheme }
}
