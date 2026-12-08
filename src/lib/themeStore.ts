import { Color } from "three"
import { cssVarToColor } from "./cssColor"

export interface ThreeTheme {
  isDark: boolean
  paper: Color
  ink: Color
  accent: Color
  teal: Color
  surface: Color
  muted: Color
  line: Color
  art: Color
  lanyard: Color
  clay: Color
  badge: Color
  tape: Color
}

export interface ThemeSnapshot {
  dark: boolean
  palette: ThreeTheme
}

const STORAGE_KEY = "farrell-theme"
const LEGACY_KEY = "haru-theme"

function readInitialDark(): boolean {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return true
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return stored === "dark"
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      localStorage.setItem(STORAGE_KEY, legacy)
      localStorage.removeItem(LEGACY_KEY)
      return legacy === "dark"
    }
  } catch {
    /* Storage unavailable */
  }
  return false
}

function computePalette(isDark: boolean): ThreeTheme {
  return {
    isDark,
    paper: cssVarToColor("--bg"),
    ink: cssVarToColor("--ink"),
    accent: cssVarToColor("--accent"),
    teal: cssVarToColor("--teal"),
    surface: cssVarToColor("--surface"),
    muted: cssVarToColor("--muted"),
    line: cssVarToColor("--line"),
    art: cssVarToColor("--art"),
    lanyard: new Color(isDark ? "#4B4F56" : "#6E737B"),
    clay: cssVarToColor("--teal"),
    badge: cssVarToColor("--surface"),
    tape: cssVarToColor("--button"),
  }
}

const cachedPalettes: { light?: ThreeTheme; dark?: ThreeTheme } = {}

function getOrComputePalette(isDark: boolean): ThreeTheme {
  const key = isDark ? "dark" : "light"
  if (!cachedPalettes[key]) {
    cachedPalettes[key] = computePalette(isDark)
  }
  return cachedPalettes[key]!
}

const initialDark = readInitialDark()

let snapshot: ThemeSnapshot = {
  dark: initialDark,
  palette: getOrComputePalette(initialDark),
}

const listeners = new Set<() => void>()

export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getThemeSnapshot(): ThemeSnapshot {
  return snapshot
}

export function setTheme(nextDark: boolean): void {
  const root = document.documentElement
  root.classList.toggle("dark", nextDark)

  try {
    localStorage.setItem(STORAGE_KEY, nextDark ? "dark" : "light")
  } catch {
    /* Theme still works without storage. */
  }

  snapshot = {
    dark: nextDark,
    palette: getOrComputePalette(nextDark),
  }

  listeners.forEach((listener) => listener())
}

export function toggleThemeStore(): boolean {
  const nextDark = !snapshot.dark
  setTheme(nextDark)
  return nextDark
}
