import { flushSync } from "react-dom"
import { toggleThemeStore } from "./themeStore"

type TransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>
    finished: Promise<void>
    skipTransition: () => void
  }
}

export type ThemeSpreadOrigin =
  | { x: number; y: number }
  | HTMLElement
  | null
  | undefined

function resolveOrigin(origin?: ThemeSpreadOrigin): { x: number; y: number } {
  if (origin && "x" in origin && typeof origin.x === "number") {
    return origin
  }

  const el =
    origin instanceof HTMLElement
      ? origin
      : document.querySelector<HTMLElement>(".theme-toggle")

  if (el) {
    const rect = el.getBoundingClientRect()
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      }
    }
  }

  return {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
}

export function triggerThemeSpread(origin?: ThemeSpreadOrigin): void {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches

  if (reducedMotion) {
    flushSync(() => {
      toggleThemeStore()
    })
    return
  }

  const { x, y } = resolveOrigin(origin)
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const doc = document as TransitionDocument
  if (typeof doc.startViewTransition === "function") {
    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        toggleThemeStore()
      })
    })

    void transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 750,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        )
      })
      .catch(() => {
        /* Ignore aborted transitions on rapid clicks */
      })
    return
  }

  // Lightweight DOM circle-expand fallback for browsers without startViewTransition
  flushSync(() => {
    toggleThemeStore()
  })

  const overlay = document.createElement("div")
  overlay.setAttribute("aria-hidden", "true")
  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 9999;
    pointer-events: none;
    background: var(--bg);
    opacity: 0.35;
    clip-path: circle(0px at ${x}px ${y}px);
  `
  document.body.appendChild(overlay)

  const anim = overlay.animate(
    [
      { clipPath: `circle(0px at ${x}px ${y}px)`, opacity: 0.35 },
      { clipPath: `circle(${endRadius}px at ${x}px ${y}px)`, opacity: 0 },
    ],
    {
      duration: 550,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    },
  )

  anim.onfinish = () => {
    overlay.remove()
  }
}
