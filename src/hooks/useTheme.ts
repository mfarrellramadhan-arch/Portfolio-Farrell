import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { revealViewport } from "../lib/themeReveal"

export default function useTheme() {
  const [dark, setDark] = useState(() => {
    try {
      return localStorage.getItem("haru-theme") === "dark"
    } catch {
      return false
    }
  })
  const targetTheme = useRef(dark)
  const inward = useRef(false)
  const transition = useRef<ReturnType<typeof revealViewport>>(undefined)
  const generation = useRef(0)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    try {
      localStorage.setItem("haru-theme", dark ? "dark" : "light")
    } catch {
      /* Theme still works without storage. */
    }
  }, [dark])

  useEffect(
    () => () => {
      generation.current++
      transition.current?.skipTransition()
      document.documentElement.classList.remove("theme-revealing")
      delete document.documentElement.dataset.themeWave
    },
    [],
  )

  const toggleTheme = () => {
    const currentGeneration = ++generation.current
    targetTheme.current = !targetTheme.current
    const nextDark = targetTheme.current
    transition.current?.skipTransition()
    const direction = inward.current ? "inward" : "outward"
    inward.current = !inward.current

    const update = () => {
      if (generation.current !== currentGeneration) return
      flushSync(() => setDark(nextDark))
      document.documentElement.classList.toggle("dark", nextDark)
    }

    const finishReveal = () => {
      if (generation.current !== currentGeneration) return
      document.documentElement.classList.remove("theme-revealing")
      delete document.documentElement.dataset.themeWave
    }

    transition.current = revealViewport(update, direction)
    if (transition.current) {
      void transition.current.finished.then(finishReveal, finishReveal)
    } else {
      finishReveal()
    }
  }

  return { dark, toggleTheme }
}
