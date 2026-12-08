import { useEffect, useState } from "react"

export type Tier = "low" | "mid" | "high"

export interface Capabilities {
  webgl: boolean
  reducedMotion: boolean
  saveData: boolean
  finePointer: boolean
  coarsePointer: boolean
  tier: Tier
  dprMax: 1 | 1.5 | 2
}

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

function readMedia(query: string) {
  if (typeof window === "undefined") return false
  return window.matchMedia(query).matches
}

function canUseWebGL() {
  if (typeof document === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl")
    if (!gl) return false
    const lose = (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")
    lose?.loseContext()
    return true
  } catch {
    return false
  }
}

let webglCache: boolean | null = null
function supportsWebGL() {
  if (webglCache === null) webglCache = canUseWebGL()
  return webglCache
}

function detectCapabilities(): Capabilities {
  const nav = navigator as NavigatorWithHints
  const reducedMotion = readMedia("(prefers-reduced-motion: reduce)")
  const finePointer = readMedia("(pointer: fine)")
  const coarsePointer = readMedia("(pointer: coarse)")
  const saveData = Boolean(nav.connection?.saveData)
  const webgl = supportsWebGL()

  const memory = nav.deviceMemory ?? 8
  const cores = nav.hardwareConcurrency ?? 4

  const tier: Tier =
    saveData || memory <= 2 || cores <= 2
      ? "low"
      : finePointer && cores >= 8 && memory >= 8
        ? "high"
        : "mid"

  return {
    webgl,
    reducedMotion,
    saveData,
    finePointer,
    coarsePointer,
    tier,
    dprMax: tier === "low" ? 1 : tier === "mid" ? 1.5 : 2,
  }
}

/**
 * One capability read shared by every 3D surface. Media queries are subscribed
 * to, so plugging in a mouse or enabling "reduce motion" updates live.
 */
export default function useCapabilities(): Capabilities {
  const [capabilities, setCapabilities] = useState<Capabilities>(() =>
    typeof window === "undefined"
      ? {
          webgl: false,
          reducedMotion: false,
          saveData: false,
          finePointer: false,
          coarsePointer: false,
          tier: "mid",
          dprMax: 1.5,
        }
      : detectCapabilities(),
  )

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const fine = window.matchMedia("(pointer: fine)")
    const coarse = window.matchMedia("(pointer: coarse)")
    const update = () => setCapabilities(detectCapabilities())

    motion.addEventListener("change", update)
    fine.addEventListener("change", update)
    coarse.addEventListener("change", update)
    window.addEventListener("resize", update)
    return () => {
      motion.removeEventListener("change", update)
      fine.removeEventListener("change", update)
      coarse.removeEventListener("change", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return capabilities
}
