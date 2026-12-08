import { lazy, Suspense, useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import {
  m,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import Arrow from "../components/Arrow"
import CvPreviewModal from "../components/CvPreviewModal"
import MobileStudioBadge from "../components/MobileStudioBadge"
import LanyardFallback from "../components/three/fallbacks/LanyardFallback"
import useCapabilities from "../hooks/useCapabilities"
import { CV_DATA } from "../data/cv"
import { has3D } from "../lib/features"
import { scrollY as scrollYBus } from "../lib/scroll"
import { springs } from "../lib/springs"

import { CITY, DISPLAY_NAME, ROLE } from "../data/site"

const Lanyard = lazy(() => import("../components/three/lanyard/Lanyard"))

const AVATAR = "pfp/pfp.png"

export default function HeroSection() {
  const reducedMotion = useReducedMotion()
  const capabilities = useCapabilities()
  const [introDone, setIntroDone] = useState(false)
  const [mount3D, setMount3D] = useState(false)
  const [cvOpen, setCvOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(max-width: 767px)").matches
      : false,
  )

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)")
    const update = () => setIsMobile(mq.matches)
    update()
    mq.addEventListener("change", update)
    return () => mq.removeEventListener("change", update)
  }, [])
  const heroRef = useRef<HTMLElement>(null)
  const rafRef = useRef<number | null>(null)
  const targetPosRef = useRef({ x: 0, y: 0 })
  const spotPosRef = useRef({ x: 0, y: 0, initialized: false })
  const activeRef = useRef(false)
  const leftBeamRef = useRef<SVGPolygonElement>(null)
  const rightBeamRef = useRef<SVGPolygonElement>(null)
  const leftGradRef = useRef<SVGLinearGradientElement>(null)
  const rightGradRef = useRef<SVGLinearGradientElement>(null)

  const show3D =
    !isMobile &&
    capabilities.finePointer &&
    capabilities.webgl &&
    !capabilities.reducedMotion &&
    has3D("lanyard")

  useEffect(() => {
    if (reducedMotion) {
      setIntroDone(true)
      return
    }
    const timer = window.setTimeout(() => setIntroDone(true), 1200)
    return () => window.clearTimeout(timer)
  }, [reducedMotion])

  useEffect(() => {
    if (!show3D) return
    // Let the H1/CTA intro start before the three + rapier chunks compile.
    const timer = window.setTimeout(() => setMount3D(true), 900)
    return () => window.clearTimeout(timer)
  }, [show3D])

  const scrollY = useTransform(scrollYBus, [0, 360], [0, -40])
  const headingY = useSpring(scrollY, springs.progress)

  const reveal = reducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 },
        transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
      }

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  const updateBeamPolygon = (
    poly: SVGPolygonElement | null,
    grad: SVGLinearGradientElement | null,
    ox: number,
    oy: number,
    tx: number,
    ty: number,
  ) => {
    if (!poly || !grad) return
    const dx = tx - ox
    const dy = ty - oy
    const len = Math.hypot(dx, dy) || 1
    const nx = -dy / len
    const ny = dx / len
    const baseHalf = 16
    const tipHalf = 115

    const p1x = (ox + nx * baseHalf).toFixed(1)
    const p1y = (oy + ny * baseHalf).toFixed(1)
    const p2x = (ox - nx * baseHalf).toFixed(1)
    const p2y = (oy - ny * baseHalf).toFixed(1)
    const p3x = (tx - nx * tipHalf).toFixed(1)
    const p3y = (ty - ny * tipHalf).toFixed(1)
    const p4x = (tx + nx * tipHalf).toFixed(1)
    const p4y = (ty + ny * tipHalf).toFixed(1)

    poly.setAttribute("points", `${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y} ${p4x},${p4y}`)
    grad.setAttribute("x1", ox.toFixed(1))
    grad.setAttribute("y1", oy.toFixed(1))
    grad.setAttribute("x2", tx.toFixed(1))
    grad.setAttribute("y2", ty.toFixed(1))
  }

  const startSpotLoop = () => {
    if (rafRef.current !== null) return
    const tick = () => {
      const el = heroRef.current
      if (!el) {
        rafRef.current = null
        return
      }
      const rect = el.getBoundingClientRect()
      const target = targetPosRef.current
      const spot = spotPosRef.current

      spot.x += (target.x - spot.x) * 0.16
      spot.y += (target.y - spot.y) * 0.16

      el.style.setProperty("--spot-x", `${spot.x.toFixed(1)}px`)
      el.style.setProperty("--spot-y", `${spot.y.toFixed(1)}px`)

      updateBeamPolygon(leftBeamRef.current, leftGradRef.current, 0, rect.height, spot.x, spot.y)
      updateBeamPolygon(
        rightBeamRef.current,
        rightGradRef.current,
        rect.width,
        rect.height,
        spot.x,
        spot.y,
      )

      const settled =
        Math.abs(target.x - spot.x) < 0.25 && Math.abs(target.y - spot.y) < 0.25
      if (activeRef.current || !settled) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        rafRef.current = null
      }
    }
    rafRef.current = window.requestAnimationFrame(tick)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || reducedMotion) return
    const el = heroRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    targetPosRef.current = { x, y }
    if (!spotPosRef.current.initialized) {
      spotPosRef.current = { x, y, initialized: true }
    }
    startSpotLoop()
  }

  const handlePointerEnter = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || reducedMotion) return
    activeRef.current = true
    const el = heroRef.current
    if (el) {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      targetPosRef.current = { x, y }
      if (!spotPosRef.current.initialized) {
        spotPosRef.current = { x, y, initialized: true }
      }
      el.style.setProperty("--spot-opacity", "1")
      startSpotLoop()
    }
  }

  const handlePointerLeave = () => {
    activeRef.current = false
    heroRef.current?.style.setProperty("--spot-opacity", "0")
  }

  return (
    <section
      id="home"
      ref={heroRef}
      className="hero container"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <div className="hero-spotlight" aria-hidden="true">
        <svg className="hero-beams" width="100%" height="100%">
          <defs>
            <linearGradient
              ref={leftGradRef}
              id="hero-beam-left"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--beam-color)" stopOpacity="0.9" />
              <stop offset="55%" stopColor="var(--beam-color)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--beam-color)" stopOpacity="0" />
            </linearGradient>
            <linearGradient
              ref={rightGradRef}
              id="hero-beam-right"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--beam-color)" stopOpacity="0.9" />
              <stop offset="55%" stopColor="var(--beam-color)" stopOpacity="0.32" />
              <stop offset="100%" stopColor="var(--beam-color)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon ref={leftBeamRef} fill="url(#hero-beam-left)" />
          <polygon ref={rightBeamRef} fill="url(#hero-beam-right)" />
        </svg>
        <div className="hero-hotspot" />
        <div className="hero-sheen" />
      </div>
      <div className="hero-copy">
        <m.h1 style={reducedMotion ? undefined : { y: headingY }}>
          {["Full-stack web", "developer in Yogyakarta."].map((line, i) => (
            <span className="hero-line" key={line}>
              <m.span
                className={i === 1 ? "hero-line-inner accent-word" : "hero-line-inner"}
                initial={reducedMotion ? false : { y: "105%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{
                  duration: 0.7,
                  ease: [0.22, 1, 0.36, 1] as const,
                  delay: 0.1 + i * 0.12,
                }}
              >
                {line}
              </m.span>
            </span>
          ))}
        </m.h1>

        <m.p className="hero-description" {...reveal}>
          I&apos;m {DISPLAY_NAME}, an informatics undergraduate and full-stack
          developer building practical web applications.
        </m.p>

        <m.div className="hero-ctas" {...reveal}>
          <Link className="button primary" to="/projects">
            Explore Projects <Arrow diagonal />
          </Link>
          <button
            type="button"
            className="button"
            onClick={() => setCvOpen(true)}
          >
            View CV <Arrow />
          </button>
        </m.div>
        <div className="hero-note">
          <a
            className="text-link"
            href={CV_DATA.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <Arrow diagonal />
          </a>
          <a
            className="text-link"
            href={CV_DATA.linkedin}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <Arrow diagonal />
          </a>
        </div>
      </div>

      <div className="hero-art">
        {isMobile ? (
          <MobileStudioBadge
            name={DISPLAY_NAME}
            role={ROLE}
            avatarSrc={AVATAR}
          />
        ) : (
          <div className="hero-lanyard">
            {show3D && mount3D ? (
              <Suspense
                fallback={
                  <LanyardFallback
                    name={DISPLAY_NAME}
                    role={ROLE}
                    avatarSrc={AVATAR}
                    className="hero-lanyard-fallback"
                  />
                }
              >
                <Lanyard
                  name={DISPLAY_NAME}
                  role={ROLE}
                  avatarSrc={AVATAR}
                  className="hero-lanyard-canvas"
                  onReady={() => setIntroDone(true)}
                />
              </Suspense>
            ) : (
              <LanyardFallback
                name={DISPLAY_NAME}
                role={ROLE}
                avatarSrc={AVATAR}
                className="hero-lanyard-fallback"
              />
            )}
          </div>
        )}
      </div>
      <CvPreviewModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </section>
  )
}
