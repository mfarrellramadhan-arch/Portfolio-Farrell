import { useEffect, useMemo, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { m, useReducedMotion } from "motion/react"
import {
  ArrowDownToLine,
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  Info,
  RotateCcw,
  Shuffle,
  X,
} from "lucide-react"
import type { ToolItem } from "../../../data/tools"
import useCapabilities from "../../../hooks/useCapabilities"
import { has3D } from "../../../lib/features"
import ToolChips from "../fallbacks/ToolChips"
import SceneCanvas from "../SceneCanvas"
import type { ClawPhase } from "./ClawRig"
import ToolsScene, { type GravityMode } from "./ToolsScene"

export interface ToolsPlaygroundProps {
  tools: ToolItem[]
  selectedId: string | null
  onSelect: (id: string | null, viaClaw?: boolean) => void
  matchCount: (id: string) => number
  releaseTrigger?: number
}

const gravityOptions: GravityMode[] = ["down", "zero", "flip"]
const gravityLabels: Record<GravityMode, string> = {
  down: "Down",
  zero: "Zero-G",
  flip: "Flip",
}
const gravityVectors: Record<GravityMode, [number, number, number]> = {
  down: [0, -22, 0],
  zero: [0, 0, 0],
  flip: [0, 22, 0],
}

export default function ToolsPlayground({
  tools,
  selectedId,
  onSelect,
  matchCount,
  releaseTrigger = 0,
}: ToolsPlaygroundProps) {
  const capabilities = useCapabilities()
  const reduceMotionHook = useReducedMotion()
  const reducedMotion = Boolean(reduceMotionHook || capabilities.reducedMotion)
  const [compact, setCompact] = useState(false)
  const [optedIn, setOptedIn] = useState(false)
  const [gravityMode, setGravityMode] = useState<GravityMode>("down")
  const [resetSignal, setResetSignal] = useState(0)
  const [shakeSignal, setShakeSignal] = useState(0)
  const [grabSignal, setGrabSignal] = useState(0)
  const [clawPhase, setClawPhase] = useState<ClawPhase>("idle")
  const [infoOpen, setInfoOpen] = useState(false)
  const [pressedKey, setPressedKey] = useState<"left" | "right" | "grab" | null>(
    null,
  )
  const [status, setStatus] = useState("Gravity: Down")
  const moveDirRef = useRef<-1 | 0 | 1>(0)

  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)")
    const update = () => setCompact(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    if (!reducedMotion) return
    try {
      setOptedIn(sessionStorage.getItem("tools-playground-opt-in") === "1")
    } catch {
      setOptedIn(false)
    }
  }, [reducedMotion])

  const canRender3D =
    capabilities.webgl &&
    !capabilities.saveData &&
    has3D("toolsPhysics") &&
    (!reducedMotion || optedIn)
  const bodyLimit = compact ? 8 : capabilities.tier === "low" ? 12 : 24
  const sceneTools = useMemo(
    () => tools.slice(0, bodyLimit),
    [bodyLimit, tools],
  )
  const camera = compact
    ? { position: [0, 0, 16] as [number, number, number], fov: 25 }
    : { position: [0, 0, 12] as [number, number, number], fov: 24 }

  const changeGravity = () => {
    const next =
      gravityOptions[
        (gravityOptions.indexOf(gravityMode) + 1) % gravityOptions.length
      ]
    setGravityMode(next)
    setStatus(`Gravity: ${gravityLabels[next]}`)
  }

  const reset = () => {
    setGravityMode("down")
    setStatus("Playground reset · Gravity: Down")
    setResetSignal((value) => value + 1)
  }

  useEffect(() => {
    const isEditable = (target: HTMLElement | null) =>
      Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable),
      )

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditable(event.target as HTMLElement | null) || infoOpen) return

      if (
        event.key.toLowerCase() === "r" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        reset()
        return
      }

      if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        event.preventDefault()
        moveDirRef.current = -1
        setPressedKey("left")
      } else if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
      ) {
        event.preventDefault()
        moveDirRef.current = 1
        setPressedKey("right")
      } else if (event.code === "Space") {
        event.preventDefault()
        setPressedKey("grab")
        if (!event.repeat) {
          setGrabSignal((v) => v + 1)
          setStatus("Claw dropping...")
        }
      }
    }

    const onKeyUp = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a" ||
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
      ) {
        moveDirRef.current = 0
        setPressedKey(null)
      } else if (event.code === "Space") {
        setPressedKey(null)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("keyup", onKeyUp)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("keyup", onKeyUp)
    }
  }, [infoOpen])

  useEffect(() => {
    const html = document.documentElement
    if (infoOpen) {
      html.style.overflow = "hidden"
    } else {
      html.style.overflow = ""
    }
    return () => {
      html.style.overflow = ""
    }
  }, [infoOpen])

  const togglePlayground = () => {
    const next = !optedIn
    setOptedIn(next)
    try {
      sessionStorage.setItem("tools-playground-opt-in", next ? "1" : "0")
    } catch {
      /* The opt-in lasts for this render if session storage is unavailable. */
    }
  }

  return (
    <div className="tools-playground">
      {canRender3D && (
        <div className="playground-controls playground-controls-top">
          <div
            className="playground-actions"
            role="group"
            aria-label="Playground controls"
          >
            <m.button
              type="button"
              className="playground-control"
              onClick={() => {
                setShakeSignal((value) => value + 1)
                setStatus("Gachapon spheres dropped")
              }}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            >
              <Shuffle size={14} aria-hidden="true" />
              <span>Drop / Shuffle</span>
            </m.button>
            <m.button
              type="button"
              className="playground-control"
              onClick={changeGravity}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            >
              <ArrowDownUp size={14} aria-hidden="true" />
              <span>Gravity: {gravityLabels[gravityMode]}</span>
            </m.button>
            <m.button
              type="button"
              className="playground-control"
              onClick={reset}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Reset</span>
            </m.button>
            <m.button
              type="button"
              className="playground-control"
              onClick={() => setInfoOpen(true)}
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            >
              <Info size={14} aria-hidden="true" />
              <span>How to Play</span>
            </m.button>
          </div>
          <span className="playground-status" aria-live="polite">
            {status}
          </span>
        </div>
      )}
      {reducedMotion && (
        <div className="playground-opt-in" role="note">
          <span>
            Reduced motion is on. The tool chips remain available without
            physics.
          </span>
          <button
            type="button"
            className="playground-enable"
            onClick={togglePlayground}
          >
            {optedIn ? "Turn physics off" : "Enable physics playground"}
          </button>
        </div>
      )}
      {canRender3D ? (
        <SceneCanvas
          feature="toolsPhysics"
          label="Interactive technology pills. Drag or toss a pill to play; select one to filter projects."
          className="tools-playground-canvas"
          camera={camera}
          physics
          gravity={gravityVectors[gravityMode]}
          allowReducedMotion={reducedMotion && optedIn}
          fallbackInteractive
          fallback={
            <ToolChips
              tools={tools}
              selectedId={selectedId}
              onSelect={onSelect}
              matchCount={matchCount}
            />
          }
        >
          <ToolsScene
            tools={sceneTools}
            selectedId={selectedId}
            onSelect={onSelect}
            gravityMode={gravityMode}
            resetSignal={resetSignal}
            shakeSignal={shakeSignal}
            releaseTrigger={releaseTrigger}
            moveDirRef={moveDirRef}
            grabSignal={grabSignal}
            onClawCapture={(slug) => {
              if (slug) {
                const name =
                  tools.find((t) => t.slug === slug)?.name ?? slug
                setStatus(`Captured: ${name}`)
              }
            }}
            onClawPhaseChange={setClawPhase}
          />
        </SceneCanvas>
      ) : (
        <ToolChips
          tools={tools}
          selectedId={selectedId}
          onSelect={onSelect}
          matchCount={matchCount}
        />
      )}

      {canRender3D && (
        <div
          className="mt-3 flex items-center justify-center gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-3 sm:gap-3 sm:px-4 sm:py-3.5"
          role="group"
          aria-label="Claw machine controls"
        >
          <button
            type="button"
            className={`claw-arcade-btn min-h-[46px] flex-1 px-3 ${pressedKey === "left" ? "is-pressed" : ""}`}
            onPointerDown={() => {
              moveDirRef.current = -1
            }}
            onPointerUp={() => {
              moveDirRef.current = 0
            }}
            onPointerLeave={() => {
              moveDirRef.current = 0
            }}
            onPointerCancel={() => {
              moveDirRef.current = 0
            }}
            aria-label="Move claw left"
          >
            <ChevronLeft size={17} strokeWidth={2} aria-hidden="true" />
            <span>Left</span>
          </button>

          <button
            type="button"
            disabled={clawPhase === "lowering" || clawPhase === "lifting"}
            onClick={() => {
              setGrabSignal((v) => v + 1)
              setStatus("Claw dropping...")
            }}
            className={`claw-arcade-btn claw-arcade-btn--primary min-h-[46px] flex-[1.35] px-4 ${pressedKey === "grab" ? "is-pressed" : ""}`}
          >
            <ArrowDownToLine size={17} strokeWidth={2} aria-hidden="true" />
            <span>Grab</span>
          </button>

          <button
            type="button"
            className={`claw-arcade-btn min-h-[46px] flex-1 px-3 ${pressedKey === "right" ? "is-pressed" : ""}`}
            onPointerDown={() => {
              moveDirRef.current = 1
            }}
            onPointerUp={() => {
              moveDirRef.current = 0
            }}
            onPointerLeave={() => {
              moveDirRef.current = 0
            }}
            onPointerCancel={() => {
              moveDirRef.current = 0
            }}
            aria-label="Move claw right"
          >
            <span>Right</span>
            <ChevronRight size={17} strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}

      <Dialog.Root open={infoOpen} onOpenChange={setInfoOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4 backdrop-blur-xs">
            <Dialog.Content className="flex max-h-[85vh] w-[min(calc(100vw-2rem),28rem)] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] shadow-xl">
              <div className="flex flex-shrink-0 items-center justify-between border-b border-[var(--line)] px-5 py-4">
                <Dialog.Title className="text-base font-semibold">
                  How to Play
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)]"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>
              <div
                className="space-y-4 overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed text-[var(--ink-soft)]"
                data-lenis-prevent
              >
                <div className="space-y-1">
                  <p className="font-medium text-[var(--ink)]">
                    1. Move Left / Right
                  </p>
                  <p>
                    Hold{" "}
                    <kbd className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-xs font-semibold text-[var(--ink)]">
                      ←
                    </kbd>{" "}
                    /{" "}
                    <kbd className="rounded border border-[var(--line)] bg-[var(--surface)] px-1.5 py-0.5 text-xs font-semibold text-[var(--ink)]">
                      →
                    </kbd>{" "}
                    keys (or the on-screen arrow buttons) to aim the claw.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-[var(--ink)]">
                    2. Grab a Sphere
                  </p>
                  <p>
                    Press{" "}
                    <kbd className="rounded border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-xs font-semibold text-[var(--ink)]">
                      Space
                    </kbd>{" "}
                    or click <strong>Grab</strong> to drop the claw and lift a
                    skill sphere.
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="font-medium text-[var(--ink)]">
                    3. Inspect &amp; Explore
                  </p>
                  <p>
                    View the skill summary and open related projects on the
                    right panel (or click any sphere directly).
                  </p>
                </div>
              </div>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>

      {canRender3D && sceneTools.length < tools.length && (
        <div className="tools-overflow-note" role="status">
          +{tools.length - sceneTools.length} more tools are available in the
          keyboard filters below.
        </div>
      )}

      <ul className="tools-accessible-list" aria-label="Technology filters">
        {tools.map((tool) => (
          <li key={tool.slug}>
            <button
              type="button"
              aria-pressed={selectedId === tool.slug}
              onClick={() =>
                onSelect(selectedId === tool.slug ? null : tool.slug)
              }
              title={tool.note}
            >
              {tool.name} ({matchCount(tool.slug)}{" "}
              {matchCount(tool.slug) === 1 ? "project" : "projects"})
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
