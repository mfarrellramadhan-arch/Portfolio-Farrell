interface ThemeTransition {
  ready: Promise<void>
  finished: Promise<void>
  skipTransition: () => void
}

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ThemeTransition
}

export function revealViewport(
  update: () => void,
  direction: "outward" | "inward",
) {
  const root = document.documentElement
  const start = (document as TransitionDocument).startViewTransition
  if (!start || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update()
    return undefined
  }

  root.classList.add("theme-revealing")
  root.dataset.themeWave = direction
  const transition = start.call(document, update)
  void transition.ready
    .then(() => {
      const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2
      const circle = [
        "circle(0px at 50% 50%)",
        `circle(${radius}px at 50% 50%)`,
      ]
      // Shrink the old theme above the new one for an outside-to-center wave.
      root.animate(
        { clipPath: direction === "inward" ? circle.reverse() : circle },
        {
          duration: 800,
          easing: "cubic-bezier(.22, 1, .36, 1)",
          // Keep the old snapshot clipped until the browser removes it.
          // Without fill, it briefly returns full-screen at animation end.
          fill: "forwards",
          pseudoElement:
            direction === "inward"
              ? "::view-transition-old(root)"
              : "::view-transition-new(root)",
        },
      )
    })
    .catch(() => {
      /* A newer toggle may skip this snapshot. */
    })
  return transition
}
