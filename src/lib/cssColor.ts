import { Color, SRGBColorSpace } from "three"

/**
 * Resolves any CSS color (hex, rgb(), oklch(), color-mix()…) into a THREE.Color
 * by painting a 1×1 canvas and reading the pixel back. `THREE.Color.setStyle`
 * does not understand the modern color syntaxes Tailwind v4 can emit.
 */
const canvas = document.createElement("canvas")
canvas.width = 1
canvas.height = 1
const context = canvas.getContext("2d", { willReadFrequently: true })

export function cssVarToColor(name: string, out = new Color()): Color {
  const raw =
    getComputedStyle(document.documentElement).getPropertyValue(name).trim() ||
    "#888888"

  if (!context) {
    out.setStyle(raw)
    return out
  }

  context.clearRect(0, 0, 1, 1)
  context.fillStyle = "#000000" // invalid input keeps the previous fill
  context.fillStyle = raw
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data

  return out.setRGB(r / 255, g / 255, b / 255, SRGBColorSpace)
}
