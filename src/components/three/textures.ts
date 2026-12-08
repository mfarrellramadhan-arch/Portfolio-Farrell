import {
  CanvasTexture,
  LinearFilter,
  SRGBColorSpace,
  type Color,
} from "three"

export interface BadgeTextureOptions {
  name: string
  role: string
  idNumber: string
  isDark: boolean
  paper: Color
  ink: Color
  accent: Color
  surface: Color
  muted: Color
  avatar?: HTMLImageElement | null
  maxAnisotropy?: number
}

const FRONT_W = 1024
const FRONT_H = 1536

function hex(color: Color) {
  return `#${color.getHexString()}`
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext("2d")
  if (!context) throw new Error("2D canvas context unavailable")
  return { canvas, context }
}

function finish(canvas: HTMLCanvasElement, maxAnisotropy = 8) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.generateMipmaps = false
  texture.minFilter = LinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = Math.min(8, maxAnisotropy)
  texture.needsUpdate = true
  return texture
}

function roundedRect(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2)
  context.beginPath()
  context.moveTo(x + r, y)
  context.arcTo(x + width, y, x + width, y + height, r)
  context.arcTo(x + width, y + height, x, y + height, r)
  context.arcTo(x, y + height, x, y, r)
  context.arcTo(x, y, x + width, y, r)
  context.closePath()
}

function drawMonogram(
  context: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  name: string,
  ink: string,
  accent: string,
) {
  context.save()
  context.beginPath()
  context.arc(cx, cy, radius, 0, Math.PI * 2)
  context.fillStyle = accent
  context.fill()
  context.fillStyle = ink
  context.font = `600 ${Math.round(radius * 0.86)}px "Space Grotesk", sans-serif`
  context.textAlign = "center"
  context.textBaseline = "middle"
  const initials = name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase()
  context.fillText(initials, cx, cy + radius * 0.02)
  context.restore()
}

/** Draws the front face of the ID badge (1024 × 1536). */
export function makeBadgeTexture(options: BadgeTextureOptions) {
  const {
    name,
    role,
    idNumber,
    paper,
    ink,
    accent,
    muted,
    avatar,
    isDark,
    maxAnisotropy,
  } = options
  const { canvas, context } = createCanvas(FRONT_W, FRONT_H)
  const paperHex = hex(paper)
  const inkHex = hex(ink)
  const accentHex = hex(accent)
  const mutedHex = hex(muted)

  context.fillStyle = paperHex
  context.fillRect(0, 0, FRONT_W, FRONT_H)

  // Warm top band — like the header strip of a studio pass.
  context.fillStyle = accentHex
  context.fillRect(0, 0, FRONT_W, 132)

  context.fillStyle = isDark ? paperHex : "#ffffff"
  context.font = '600 30px "Space Grotesk", sans-serif'
  context.textBaseline = "middle"
  context.textAlign = "left"
  context.fillText("FARRELL / SPACE", 64, 68)

  context.textAlign = "right"
  context.font = '400 24px "Share Tech Mono", monospace'
  context.fillText("STUDIO PASS 001", FRONT_W - 64, 68)

  // Clip hole.
  context.save()
  context.fillStyle = paperHex
  context.beginPath()
  context.arc(FRONT_W / 2, 182, 34, 0, Math.PI * 2)
  context.fill()
  context.strokeStyle = mutedHex
  context.lineWidth = 6
  context.stroke()
  context.restore()

  // Avatar / monogram.
  const avatarRadius = 188
  const avatarY = 452
  if (avatar) {
    context.save()
    context.beginPath()
    context.arc(FRONT_W / 2, avatarY, avatarRadius, 0, Math.PI * 2)
    context.clip()
    const scale = Math.max(
      (avatarRadius * 2) / avatar.width,
      (avatarRadius * 2) / avatar.height,
    )
    const width = avatar.width * scale
    const height = avatar.height * scale
    context.imageSmoothingEnabled = true
    context.imageSmoothingQuality = "high"
    context.drawImage(
      avatar,
      FRONT_W / 2 - width / 2,
      avatarY - height / 2,
      width,
      height,
    )
    context.restore()
    context.beginPath()
    context.arc(FRONT_W / 2, avatarY, avatarRadius, 0, Math.PI * 2)
    context.strokeStyle = mutedHex
    context.lineWidth = 10
    context.stroke()
  } else {
    drawMonogram(context, FRONT_W / 2, avatarY, avatarRadius, name, paperHex, accentHex)
  }

  // Name & role.
  context.textAlign = "center"
  context.fillStyle = inkHex
  context.font = '500 92px "Space Grotesk", sans-serif'
  context.fillText(name.toUpperCase(), FRONT_W / 2, 748)

  context.fillStyle = mutedHex
  context.font = '500 26px "Plus Jakarta Sans", sans-serif'
  context.fillText(role.toUpperCase(), FRONT_W / 2, 824, FRONT_W - 192)

  // Divider.
  context.strokeStyle = mutedHex
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(96, 900)
  context.lineTo(FRONT_W - 96, 900)
  context.stroke()

  // ID block.
  context.textAlign = "left"
  context.fillStyle = mutedHex
  context.font = '500 26px "Plus Jakarta Sans", sans-serif'
  context.fillText("MEMBER", 96, 966)
  context.fillText("BASED IN", 96, 1066)
  context.fillText("ISSUED", 96, 1166)

  context.textAlign = "right"
  context.fillStyle = inkHex
  context.font = '500 40px "Share Tech Mono", monospace'
  context.fillText(idNumber, FRONT_W - 96, 966)
  context.font = '500 32px "Plus Jakarta Sans", sans-serif'
  context.fillText("Yogyakarta, IDN", FRONT_W - 96, 1066)
  context.font = '500 40px "Share Tech Mono", monospace'
  context.fillText("2026", FRONT_W - 96, 1166)

  // Barcode.
  let x = 96
  const barcodeTop = 1230
  const barcodeBottom = 1365
  context.fillStyle = inkHex
  while (x < FRONT_W - 96) {
    const bar = 4 + ((x * 7) % 11)
    if (x % 3 !== 0) context.fillRect(x, barcodeTop, bar, barcodeBottom - barcodeTop)
    x += bar + 8
  }

  context.textAlign = "center"
  context.fillStyle = mutedHex
  context.font = '400 24px "Share Tech Mono", monospace'
  context.fillText(`ID ${idNumber.replace(/\s/g, "")} · studio farrell`, FRONT_W / 2, 1425)

  // Punched corner detail.
  context.fillStyle = mutedHex
  context.beginPath()
  context.arc(FRONT_W - 82, FRONT_H - 82, 20, 0, Math.PI * 2)
  context.fill()

  return finish(canvas, maxAnisotropy)
}

/** Back face: warm paper, barcode, and the one-line tagline. */
export function makeBadgeBackTexture(options: BadgeTextureOptions) {
  const { paper, ink, accent, surface, muted, isDark, maxAnisotropy } = options
  const { canvas, context } = createCanvas(FRONT_W, FRONT_H)
  const paperHex = hex(paper)
  const inkHex = hex(ink)
  const accentHex = hex(accent)
  const mutedHex = hex(muted)

  context.fillStyle = isDark ? hex(surface) : paperHex
  context.fillRect(0, 0, FRONT_W, FRONT_H)

  context.fillStyle = accentHex
  context.fillRect(0, 0, 56, FRONT_H)

  context.fillStyle = inkHex
  context.textAlign = "left"
  context.font = '500 54px "Space Grotesk", sans-serif'
  context.fillText("HELLO,", 156, 250)
  context.fillText("I BUILD", 156, 326)
  context.fillText("THINGS.", 156, 402)

  context.fillStyle = mutedHex
  context.font = '400 30px "Plus Jakarta Sans", sans-serif'
  context.fillText("Thoughtful interfaces, tactile details,", 156, 508)
  context.fillText("and the occasional cassette deck.", 156, 556)

  context.strokeStyle = mutedHex
  context.lineWidth = 3
  context.beginPath()
  context.moveTo(156, 660)
  context.lineTo(FRONT_W - 120, 660)
  context.stroke()

  context.fillStyle = inkHex
  context.font = '600 30px "Space Grotesk", sans-serif'
  context.fillText("THIS SIDE UP", 156, 740)

  let x = 156
  while (x < FRONT_W - 120) {
    const bar = 5 + ((x * 5) % 13)
    context.fillRect(x, 820, bar, 250)
    x += bar + 10
  }

  context.fillStyle = mutedHex
  context.font = '400 24px "Share Tech Mono", monospace'
  context.fillText("PROPERTY OF FARRELL STUDIO · PLEASE RETURN", 156, 1140)

  context.fillStyle = accentHex
  context.beginPath()
  context.arc(FRONT_W - 170, FRONT_H - 190, 58, 0, Math.PI * 2)
  context.fill()
  context.save()
  context.translate(FRONT_W - 170, FRONT_H - 190)
  context.rotate(-0.18)
  context.fillStyle = isDark ? paperHex : "#ffffff"
  context.font = '600 26px "Space Grotesk", sans-serif'
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText("2026", 0, 2)
  context.restore()

  return finish(canvas, maxAnisotropy)
}

/** Loads the avatar once; resolves `null` on any failure (monogram fallback). */
export function loadAvatar(src: string | undefined) {
  if (!src) return Promise.resolve<HTMLImageElement | null>(null)
  return new Promise<HTMLImageElement | null>((resolve) => {
    const image = new Image()
    image.decoding = "async"
    image.src = src
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
  })
}
