import type { SpringOptions } from "motion/react"

/**
 * Single source of truth for Motion spring parameters (PRD §4.0).
 * Keeping them here prevents every component from inventing its own feel.
 */
export const springs = {
  magnetic: { stiffness: 350, damping: 18, mass: 0.4 },
  tilt: { stiffness: 220, damping: 20, mass: 0.6 },
  glare: { stiffness: 120, damping: 25 },
  kinetic: { stiffness: 180, damping: 22 },
  progress: { stiffness: 120, damping: 30, restDelta: 0.001 },
  dock: { stiffness: 300, damping: 30 },
  stamp: { stiffness: 500, damping: 14 },
  palette: { stiffness: 380, damping: 32 },
} satisfies Record<string, SpringOptions>
