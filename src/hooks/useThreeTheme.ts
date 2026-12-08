import { useSyncExternalStore } from "react"
import { getThemeSnapshot, subscribeTheme, type ThreeTheme } from "../lib/themeStore"

export type { ThreeTheme }

export default function useThreeTheme(): ThreeTheme {
  return useSyncExternalStore(subscribeTheme, getThemeSnapshot).palette
}
