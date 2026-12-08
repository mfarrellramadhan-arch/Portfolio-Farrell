import { useEffect } from "react"
import { ReactLenis, useLenis } from "lenis/react"
import "lenis/dist/lenis.css"
import { useReducedMotion } from "motion/react"
import { scrollVelocity, scrollY } from "@/lib/scroll"

const VALIDATION_SCALE = 50

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

/** Writes the shared scroll motion values while Lenis owns the scroll. */
function LenisBridge() {
  useLenis((lenis) => {
    scrollY.set(lenis.scroll)
    scrollVelocity.set(clamp(lenis.velocity / VALIDATION_SCALE, -1, 1))
  })
  return null
}

/**
 * Writes the same motion values from native `scroll` events when Lenis is not
 * instantiated (reduced motion). Scroll-linked visuals keep working; the
 * inertial interpolation is simply skipped.
 */
function NativeScrollBridge() {
  useEffect(() => {
    let frame = 0
    let lastY = window.scrollY
    let lastTime = performance.now()

    const update = () => {
      frame = 0
      const y = window.scrollY
      const now = performance.now()
      const dt = Math.max(now - lastTime, 1)
      const delta = y - lastY

      scrollY.set(y)
      scrollVelocity.set(clamp((delta / dt) * 20, -1, 1))

      lastY = y
      lastTime = now
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [])
  return null
}

/**
 * Inertial page scrolling (Lenis) plus the bridge into the shared scroll bus.
 *
 * - Desktop pointer devices get smooth inertial scrolling (`lerp 0.1`).
 * - Touch keeps native momentum (`syncTouch: false`) — best feel, no jank.
 * - `prefers-reduced-motion: reduce` skips Lenis entirely and uses the native
 *   bridge so scroll-linked motion still receives real scroll updates.
 */
export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode
}) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return (
      <>
        <NativeScrollBridge />
        {children}
      </>
    )
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        anchors: { offset: -72 },
      }}
    >
      <LenisBridge />
      {children}
    </ReactLenis>
  )
}
