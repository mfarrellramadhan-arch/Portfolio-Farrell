import { motionValue } from "motion/react"

/**
 * Shared scroll bus. A single source of truth written by `SmoothScroll`
 * (Lenis on pointer devices, native scroll under reduced motion) and read by
 * both DOM components (`useTransform`) and WebGL scenes (`useFrame` via `.get()`).
 */
export const scrollY = motionValue(0) // pixel offset from the top
export const scrollVelocity = motionValue(0) // normalized -1..1
