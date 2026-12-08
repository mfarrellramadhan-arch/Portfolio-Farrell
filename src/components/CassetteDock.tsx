import { lazy, Suspense, useEffect, useState } from "react"
import { AnimatePresence } from "motion/react"
import { useLocation } from "react-router-dom"
import { useAudioPlayer } from "../hooks/useAudioPlayer"

const LazyCassetteDockPanel = lazy(() => import("./CassetteDockPanel"))

/**
 * Tiny always-mounted gate. Keeps the dock hidden at the top of Home (`/`)
 * until the user scrolls past 160px, or reveals immediately on other routes
 * or when audio is already playing.
 */
export default function CassetteDock() {
  const { state } = useAudioPlayer()
  const { pathname } = useLocation()
  const isHome = pathname === "/"
  const started = state.isPlaying || state.currentTime > 0

  const [revealed, setRevealed] = useState(() => {
    if (!isHome) return true
    if (typeof window !== "undefined" && window.scrollY >= 160) return true
    return false
  })

  useEffect(() => {
    if (started || !isHome) {
      setRevealed(true)
      return
    }

    if (revealed) return

    const checkScroll = () => {
      if (window.scrollY >= 160) {
        setRevealed(true)
      }
    }

    checkScroll()
    window.addEventListener("scroll", checkScroll, { passive: true })
    return () => window.removeEventListener("scroll", checkScroll)
  }, [isHome, revealed, started])

  return (
    <AnimatePresence>
      {revealed && (
        <Suspense fallback={null}>
          <LazyCassetteDockPanel key="cassette-dock-panel" />
        </Suspense>
      )}
    </AnimatePresence>
  )
}
