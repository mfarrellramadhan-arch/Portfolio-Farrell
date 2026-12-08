import { useEffect, useState, type RefObject } from "react"

/**
 * Observes an element and reports whether it is near the viewport.
 * `rootMargin` defaults to one viewport of slack so lazy scenes can warm up
 * before they are visible.
 */
export default function useInView(
  ref: RefObject<Element | null>,
  options: { rootMargin?: string; threshold?: number; enabled?: boolean } = {},
) {
  const { rootMargin = "200px", threshold = 0, enabled = true } = options
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) {
      setInView(false)
      return
    }

    if (typeof IntersectionObserver === "undefined") {
      setInView(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting)
      },
      { rootMargin, threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, rootMargin, threshold, enabled])

  return inView
}
