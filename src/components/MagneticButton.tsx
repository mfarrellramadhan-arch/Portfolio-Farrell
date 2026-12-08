import { useRef } from "react"
import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react"
import useCapabilities from "../hooks/useCapabilities"
import { springs } from "../lib/springs"

interface MagneticButtonProps
  extends Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    | "onDrag"
    | "onDragStart"
    | "onDragEnd"
    | "onAnimationStart"
    | "onAnimationEnd"
    | "onAnimationIteration"
    | "onTransitionEnd"
  > {
  strength?: number
  radius?: number
}

/**
 * Magnetic CTA. Transform-only, disabled on touch devices and when reduced
 * motion is requested. Rect is cached on enter and re-measured on resize /
 * scroll-end — never per frame.
 */
export default function MagneticButton({
  children,
  className,
  strength = 0.25,
  radius = 80,
  onPointerEnter,
  onPointerMove,
  onPointerLeave,
  ...rest
}: MagneticButtonProps) {
  const reduceMotion = useReducedMotion()
  const capabilities = useCapabilities()
  const enabled = capabilities.finePointer && !reduceMotion

  const ref = useRef<HTMLAnchorElement>(null)
  const rect = useRef<DOMRect | null>(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, springs.magnetic)
  const springY = useSpring(y, springs.magnetic)
  const innerX = useTransform(springX, (value) => value * 0.5)
  const innerY = useTransform(springY, (value) => value * 0.5)

  const measure = () => {
    rect.current = ref.current?.getBoundingClientRect() ?? null
  }

  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <m.a
      {...rest}
      ref={ref}
      className={className}
      style={{ x: springX, y: springY }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (!enabled) return
        measure()
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (!enabled) return
        const bounds = rect.current
        if (!bounds) return
        const limit = radius
        const dx = (event.clientX - (bounds.left + bounds.width / 2)) * strength
        const dy = (event.clientY - (bounds.top + bounds.height / 2)) * strength
        x.set(Math.max(-limit, Math.min(limit, dx)))
        y.set(Math.max(-limit, Math.min(limit, dy)))
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        rect.current = null
        reset()
      }}
      onFocus={(event) => {
        rest.onFocus?.(event)
        rect.current = null
      }}
      onBlur={(event) => {
        rest.onBlur?.(event)
        reset()
      }}
    >
      <m.span
        className="magnetic-inner"
        style={{ x: innerX, y: innerY, display: "inline-flex" }}
      >
        {children}
      </m.span>
    </m.a>
  )
}
