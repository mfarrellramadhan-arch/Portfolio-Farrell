import { useEffect, useRef } from "react"
import { useLenis } from "lenis/react"
import { useLocation, useNavigationType } from "react-router-dom"

const SCROLL_KEY_PREFIX = "farrell-scroll:"
const HEADER_OFFSET = -72

function readSavedScroll(key: string) {
  try {
    const value = sessionStorage.getItem(SCROLL_KEY_PREFIX + key)
    if (value === null) return null
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeSavedScroll(key: string, value: number) {
  try {
    sessionStorage.setItem(SCROLL_KEY_PREFIX + key, String(value))
  } catch {
    /* Scroll restoration still works within the session when storage is full. */
  }
}

/**
 * Per-route scroll policy for the single root Lenis instance.
 *
 * - Path changes start at the top, except browser Back/Forward, which restore
 *   the saved pixel offset for that history entry.
 * - Query-string-only changes never reset scroll.
 * - Same-page hashes smooth-scroll with the sticky header offset.
 * - `/playground` locks the document without remounting Lenis.
 */
export default function RouteScroll() {
  const lenis = useLenis()
  const location = useLocation()
  const navigationType = useNavigationType()
  const previousPath = useRef(location.pathname)
  const isPlayground = location.pathname === "/playground"

  useEffect(() => {
    if (typeof history === "undefined") return
    history.scrollRestoration = "manual"
  }, [])

  // Keep the latest scroll offset for the current history entry.
  useEffect(() => {
    const key = location.key
    if (!key) return
    let frame = 0
    const save = () => writeSavedScroll(key, window.scrollY)
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        save()
      })
    }

    save()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      save()
    }
  }, [location.key])

  // Pathname changes: top on a new entry, restore on history traversal.
  useEffect(() => {
    const pathChanged = previousPath.current !== location.pathname
    if (!pathChanged) return
    previousPath.current = location.pathname

    const saved =
      navigationType === "POP" ? readSavedScroll(location.key) : null
    const target = saved ?? 0

    if (lenis) {
      lenis.scrollTo(target, { immediate: true, force: true })
    } else {
      window.scrollTo(0, target)
    }

    const frame = requestAnimationFrame(() => lenis?.resize())
    return () => cancelAnimationFrame(frame)
  }, [lenis, location.key, location.pathname, navigationType])

  // Hash targets, including the first render of `/about#contact`.
  useEffect(() => {
    if (!location.hash) return
    const id = decodeURIComponent(location.hash.replace(/^#/, ""))
    if (!id) return

    const frame = requestAnimationFrame(() => {
      const element = document.getElementById(id)
      if (!element) return
      if (lenis) {
        lenis.scrollTo(element, { offset: HEADER_OFFSET })
      } else {
        const top =
          element.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET
        window.scrollTo(0, top)
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [lenis, location.hash, location.key, location.pathname])

  // Keep `/playground` fixed to the viewport only if needed; `/skills` is scrollable.
  useEffect(() => {
    if (!isPlayground) return
    return () => {
      lenis?.start()
      document.documentElement.classList.remove("scroll-locked")
    }
  }, [isPlayground, lenis])

  return null
}
