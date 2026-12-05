import { useEffect, useState } from "react"

export default function useActiveSection() {
  const [active, setActive] = useState("Home")
  useEffect(() => {
    // Use document order, not navigation order (Projects comes before Tools).
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main > section[id]"),
    )
    let frame = 0
    const updateActive = () => {
      frame = 0
      const readingLine =
        (document.querySelector(".header-inner")?.getBoundingClientRect()
          .bottom ?? 88) + 24
      let current = sections[0]
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= readingLine)
          current = section
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 2
      ) {
        current = sections[sections.length - 1]
      }
      if (current) setActive(current.id[0].toUpperCase() + current.id.slice(1))
    }
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(updateActive)
    }
    const observer = new ResizeObserver(scheduleUpdate)
    sections.forEach((section) => observer.observe(section))
    window.addEventListener("scroll", scheduleUpdate, { passive: true })
    window.addEventListener("resize", scheduleUpdate)
    updateActive()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", scheduleUpdate)
      window.removeEventListener("resize", scheduleUpdate)
      cancelAnimationFrame(frame)
    }
  }, [])
  return active
}
