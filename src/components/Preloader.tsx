import { useEffect, useState } from "react"
import NumberFlow from "@number-flow/react"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react"

const STATUS_MESSAGES = [
  "Loading assets...",
  "Preparing workspace...",
  "Ready.",
] as const

export default function Preloader() {
  const prefersReducedMotion = useReducedMotion()
  const [visible, setVisible] = useState(true)
  const [progress, setProgress] = useState(0)
  const [statusIndex, setStatusIndex] = useState(0)

  // Pointer-reactive spring physics for the studio emblem
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const rotateX = useSpring(rawY, { stiffness: 300, damping: 25 })
  const rotateY = useSpring(rawX, { stiffness: 300, damping: 25 })

  useEffect(() => {
    let cancelled = false
    const startTime = performance.now()
    const MIN_DISPLAY_MS = 950
    const MAX_TIMEOUT_MS = 2200

    if (prefersReducedMotion) {
      setProgress(100)
      setStatusIndex(2)
      const t = window.setTimeout(() => {
        if (!cancelled) setVisible(false)
      }, 80)
      return () => {
        cancelled = true
        window.clearTimeout(t)
      }
    }

    // Smoothly ramp progress while waiting for fonts
    const progressInterval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev
        const next = Math.min(88, prev + Math.floor(Math.random() * 14 + 6))
        if (next >= 45) setStatusIndex(1)
        return next
      })
    }, 120)

    const finishLoading = () => {
      if (cancelled) return
      window.clearInterval(progressInterval)
      setProgress(100)
      setStatusIndex(2)

      const elapsed = performance.now() - startTime
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed)

      window.setTimeout(() => {
        if (!cancelled) {
          setVisible(false)
        }
      }, remaining + 180)
    }

    const hardTimeout = window.setTimeout(finishLoading, MAX_TIMEOUT_MS)

    void document.fonts.ready
      .then(() => {
        window.clearTimeout(hardTimeout)
        finishLoading()
      })
      .catch(() => {
        window.clearTimeout(hardTimeout)
        finishLoading()
      })

    return () => {
      cancelled = true
      window.clearInterval(progressInterval)
      window.clearTimeout(hardTimeout)
    }
  }, [prefersReducedMotion])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return
    const { clientX, clientY, currentTarget } = e
    const rect = currentTarget.getBoundingClientRect()
    const nx = (clientX - rect.left) / rect.width - 0.5
    const ny = (clientY - rect.top) / rect.height - 0.5
    rawX.set(nx * 18)
    rawY.set(-ny * 18)
  }

  const handlePointerLeave = () => {
    rawX.set(0)
    rawY.set(0)
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="studio-preloader"
          aria-live="polite"
          aria-label="Loading portfolio"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          initial={{ y: 0 }}
          exit={
            prefersReducedMotion
              ? { opacity: 0, transition: { duration: 0.01 } }
              : {
                  y: "-100%",
                  transition: {
                    duration: 0.6,
                    ease: [0.22, 1, 0.36, 1],
                  },
                }
          }
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
            backgroundColor: "var(--bg)",
            color: "var(--ink)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            perspective: 900,
            userSelect: "none",
          }}
        >
          {/* Pointer-Reactive Studio Emblem */}
          <motion.div
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
              backgroundColor: "var(--surface)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "2.25rem 3rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1.25rem",
              boxShadow: "0 12px 32px -12px rgba(0, 0, 0, 0.08)",
              maxWidth: "320px",
              width: "100%",
            }}
          >
            <div
              style={{
                fontSize: "1.25rem",
                fontWeight: 600,
                letterSpacing: "-0.02em",
                color: "var(--ink)",
              }}
            >
              farrell&apos;s<span style={{ opacity: 0.45 }}> / </span>space
            </div>

            {/* Crisp 2px horizontal progress bar */}
            <div
              style={{
                width: "100%",
                height: "2px",
                backgroundColor: "var(--line)",
                overflow: "hidden",
                borderRadius: "999px",
              }}
            >
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                style={{
                  height: "100%",
                  backgroundColor: "var(--ink)",
                }}
              />
            </div>

            {/* Bottom telemetry: status + live odometer */}
            <div
              style={{
                width: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: "0.75rem",
                color: "var(--muted)",
                letterSpacing: "0.02em",
              }}
            >
              <span>{STATUS_MESSAGES[statusIndex]}</span>
              <span
                style={{
                  fontVariantNumeric: "tabular-nums",
                  color: "var(--ink)",
                  fontWeight: 500,
                }}
              >
                <NumberFlow
                  value={progress}
                  format={{ minimumIntegerDigits: 2 }}
                />
                %
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
