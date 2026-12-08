/**
 * Runtime feature flags and the global `?lite=1` / `?3d=0` kill switches.
 *
 * Every 3D surface asks `has3D(...)` before it mounts, so a deployment can
 * disable the heavy scenes without a rebuild:
 *
 *   ?lite=1   → every 3D scene is replaced by its DOM fallback
 *   ?3d=0     → same as `lite` for 3D only
 *   VITE_FEATURE_LANYARD=0 → disables just the hero lanyard
 */

export type FeatureName = "lanyard" | "cassette3d" | "toolsPhysics" | "palette" | "tilt"

function envFlag(value: string | undefined, fallback: boolean) {
  if (value === undefined || value === "") return fallback
  return value !== "0" && value.toLowerCase() !== "false"
}

function searchParams() {
  if (typeof window === "undefined") return new URLSearchParams()
  return new URLSearchParams(window.location.search)
}

const params = searchParams()
const lite = params.get("lite") === "1" || params.get("3d") === "0"

export const FEATURES: Record<FeatureName, boolean> = {
  lanyard: envFlag(import.meta.env.VITE_FEATURE_LANYARD, true),
  cassette3d: envFlag(import.meta.env.VITE_FEATURE_CASSETTE_3D, true),
  toolsPhysics: envFlag(import.meta.env.VITE_FEATURE_TOOLS_PHYSICS, true),
  palette: envFlag(import.meta.env.VITE_FEATURE_PALETTE, true),
  tilt: envFlag(import.meta.env.VITE_FEATURE_TILT, true),
}

export function has3D(feature: FeatureName) {
  return !lite && FEATURES[feature]
}

export function isLite() {
  return lite
}
