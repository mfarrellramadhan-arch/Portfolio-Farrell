import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  GripVertical,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import NumberFlow from "@number-flow/react"
import { m, useReducedMotion } from "motion/react"
import { useLocation } from "react-router-dom"
import CassetteFallback from "./CassetteFallback"
import { useAudioPlayer } from "../hooks/useAudioPlayer"
import { CASSETTE_TRACKS } from "../data/tracks"

const DOCK_KEY = "farrell-dock"
const EDGE_THRESHOLD = 28
const HEADER_CLEARANCE = 76
const VIEWPORT_MARGIN = 20
const VINYL_SIZE = 86
const EDGE_TAB_WIDTH = 44
const EDGE_TAB_HEIGHT = 96
const MINI_HEIGHT = 58
const DRAG_ACTIVATION_PX = 5

type DeckMode = "expanded" | "minimized"
type DockMode = DeckMode | "dragging-vinyl" | "edge-docked"
type DockSide = "left" | "right"

function readExpandedPreference(): boolean {
  try {
    return localStorage.getItem(DOCK_KEY) !== "collapsed"
  } catch {
    return true
  }
}

function writeExpandedPreference(expanded: boolean) {
  try {
    localStorage.setItem(DOCK_KEY, expanded ? "expanded" : "collapsed")
  } catch {
    /* The dock still collapses for this render. */
  }
}

function pad(value: number, digits: number) {
  return String(Math.max(0, Math.floor(value))).padStart(digits, "0")
}

function clamp(value: number, min: number, max: number) {
  if (max < min) return min
  return Math.min(Math.max(value, min), max)
}

export default function CassetteDockPanel() {
  const { state, play, pause, next, prev, select, seek, toggleMute } =
    useAudioPlayer()
  const reducedMotion = Boolean(useReducedMotion())
  const location = useLocation()
  const onPlayground = location.pathname === "/playground"
  const [isCoarsePointer, setIsCoarsePointer] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false,
  )

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1280,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }))
  const isMobileViewport = viewport.w < 768
  const isMobileOrTouch = isMobileViewport || isCoarsePointer

  const [preDragMode, setPreDragMode] = useState<DeckMode>(() =>
    readExpandedPreference() && !onPlayground && !isMobileOrTouch
      ? "expanded"
      : "minimized",
  )
  const [mode, setMode] = useState<DockMode>(() =>
    readExpandedPreference() && !onPlayground && !isMobileOrTouch
      ? "expanded"
      : "minimized",
  )
  const [dockSide, setDockSide] = useState<DockSide>("right")
  const [customPos, setCustomPos] = useState<{ x: number; y: number } | null>(
    null,
  )
  const [dockY, setDockY] = useState<number>(0)
  const [dragCenter, setDragCenter] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  })
  const [isDragging, setIsDragging] = useState(false)
  const [footerLift, setFooterLift] = useState(0)
  const [measuredExpandedHeight, setMeasuredExpandedHeight] = useState(324)

  const asideRef = useRef<HTMLElement>(null)
  const expandedContentRef = useRef<HTMLDivElement>(null)
  const dragSessionRef = useRef<{
    startX: number
    startY: number
    active: boolean
    originMode: DeckMode
  } | null>(null)

  const effectivePreDrag: DeckMode = onPlayground ? "minimized" : preDragMode

  // Track viewport size & pointer coarseness
  useEffect(() => {
    const coarseMq = window.matchMedia("(pointer: coarse)")
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })
      setIsCoarsePointer(coarseMq.matches)
    }
    onResize()
    window.addEventListener("resize", onResize, { passive: true })
    coarseMq.addEventListener("change", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      coarseMq.removeEventListener("change", onResize)
    }
  }, [])

  // Reset drag/edge states when switching into mobile/touch
  useEffect(() => {
    if (!isMobileOrTouch) return
    setIsDragging(false)
    dragSessionRef.current = null
    setCustomPos(null)
    if (mode === "dragging-vinyl" || mode === "edge-docked") {
      setMode("minimized")
      setPreDragMode("minimized")
    }
  }, [isMobileOrTouch, mode])

  // Measure expanded height cleanly without triggering layout thrash
  useEffect(() => {
    const el = expandedContentRef.current
    if (!el || mode !== "expanded") return
    const update = () => {
      if (el.offsetHeight > 0) {
        setMeasuredExpandedHeight(el.offsetHeight)
      }
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [mode, state.error])

  // Footer-aware auto-lift (scroll + ResizeObserver, rAF throttled)
  useEffect(() => {
    let rafId = 0

    const computeLift = () => {
      rafId = 0
      const footer = document.querySelector("footer")
      if (!footer) {
        setFooterLift(0)
        return
      }
      const rect = footer.getBoundingClientRect()
      const nextLift =
        rect.top < window.innerHeight
          ? Math.max(0, window.innerHeight - rect.top + 14)
          : 0
      setFooterLift((prevLift) =>
        Math.abs(prevLift - nextLift) > 0.5 ? nextLift : prevLift,
      )
    }

    const scheduleLift = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(computeLift)
    }

    computeLift()
    window.addEventListener("scroll", scheduleLift, { passive: true })
    window.addEventListener("resize", scheduleLift, { passive: true })

    const footer = document.querySelector("footer")
    const ro = footer ? new ResizeObserver(scheduleLift) : null
    if (footer && ro) ro.observe(footer)

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", scheduleLift)
      window.removeEventListener("resize", scheduleLift)
      ro?.disconnect()
    }
  }, [location.pathname])

  const miniHeight = isMobileViewport ? 54 : MINI_HEIGHT

  const getDeckDimensions = useCallback(
    (targetMode: DeckMode) => {
      if (targetMode === "expanded") {
        return {
          w: isMobileViewport
            ? Math.min(viewport.w - 32, 340)
            : Math.min(viewport.w - 32, 288),
          h: measuredExpandedHeight,
        }
      }
      return {
        w: isMobileViewport
          ? Math.min(viewport.w - 32, 340)
          : Math.min(viewport.w - 24, 336),
        h: miniHeight,
      }
    },
    [isMobileViewport, measuredExpandedHeight, miniHeight, viewport.w],
  )

  const toggleExpanded = () => {
    if (onPlayground) return
    const nextDeck: DeckMode =
      effectivePreDrag === "expanded" ? "minimized" : "expanded"
    writeExpandedPreference(nextDeck === "expanded")
    setPreDragMode(nextDeck)
    setMode(nextDeck)

    if (customPos) {
      const { w, h } = getDeckDimensions(nextDeck)
      setCustomPos({
        x: clamp(customPos.x, 12, viewport.w - w - 12),
        y: clamp(
          customPos.y,
          HEADER_CLEARANCE,
          viewport.h - VIEWPORT_MARGIN - h - footerLift,
        ),
      })
    }
  }

  const handleRestoreFromEdge = () => {
    const targetDeck = effectivePreDrag
    const { w, h } = getDeckDimensions(targetDeck)
    const nextX = dockSide === "left" ? 16 : viewport.w - w - 16
    const nextY = clamp(
      dockY,
      HEADER_CLEARANCE,
      viewport.h - VIEWPORT_MARGIN - h - footerLift,
    )
    setCustomPos({ x: nextX, y: nextY })
    setMode(targetDeck)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (isMobileOrTouch || e.button !== 0) return
    dragSessionRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      active: false,
      originMode: effectivePreDrag,
    }
  }

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      const session = dragSessionRef.current
      if (!session) return

      if (!session.active) {
        const dx = e.clientX - session.startX
        const dy = e.clientY - session.startY
        if (Math.hypot(dx, dy) < DRAG_ACTIVATION_PX) return
        session.active = true
        setIsDragging(true)
        setMode("dragging-vinyl")
      }

      setDragCenter({ x: e.clientX, y: e.clientY })
    }

    const onPointerUp = (e: PointerEvent) => {
      const session = dragSessionRef.current
      if (!session) return
      dragSessionRef.current = null

      if (!session.active) return
      setIsDragging(false)

      const vw = window.innerWidth
      const vh = window.innerHeight

      if (e.clientX <= EDGE_THRESHOLD) {
        setDockSide("left")
        setDockY(
          clamp(
            e.clientY - EDGE_TAB_HEIGHT / 2,
            HEADER_CLEARANCE,
            vh - VIEWPORT_MARGIN - EDGE_TAB_HEIGHT - footerLift,
          ),
        )
        setMode("edge-docked")
        return
      }

      if (e.clientX >= vw - EDGE_THRESHOLD) {
        setDockSide("right")
        setDockY(
          clamp(
            e.clientY - EDGE_TAB_HEIGHT / 2,
            HEADER_CLEARANCE,
            vh - VIEWPORT_MARGIN - EDGE_TAB_HEIGHT - footerLift,
          ),
        )
        setMode("edge-docked")
        return
      }

      const restoreMode = onPlayground ? "minimized" : session.originMode
      const { w, h } = getDeckDimensions(restoreMode)
      setCustomPos({
        x: clamp(e.clientX - w / 2, 12, vw - w - 12),
        y: clamp(
          e.clientY - h / 2,
          HEADER_CLEARANCE,
          vh - VIEWPORT_MARGIN - h - footerLift,
        ),
      })
      setMode(restoreMode)
    }

    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    window.addEventListener("pointercancel", onPointerUp)
    return () => {
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      window.removeEventListener("pointercancel", onPointerUp)
    }
  }, [footerLift, getDeckDimensions, onPlayground])

  const stopDragPropagation = (e: React.PointerEvent) => {
    e.stopPropagation()
  }

  const track = CASSETTE_TRACKS[state.trackIndex]
  const duration = Number.isFinite(state.duration) ? state.duration : 0
  const elapsedMinutes = Math.floor(state.currentTime / 60)
  const elapsedSeconds = Math.floor(state.currentTime % 60)

  // Compute animated target geometry for the 4 visual modes
  const { w: deckW, h: deckH } = getDeckDimensions(effectivePreDrag)
  let targetWidth: number = deckW
  let targetHeight: number | "auto" = "auto"
  let targetX = 0
  let targetY = 0
  let tl = 16
  let tr = 16
  let br = 16
  let bl = 16

  if (mode === "dragging-vinyl") {
    targetWidth = VINYL_SIZE
    targetHeight = VINYL_SIZE
    targetX = dragCenter.x - VINYL_SIZE / 2
    targetY = dragCenter.y - VINYL_SIZE / 2
    tl = VINYL_SIZE / 2
    tr = VINYL_SIZE / 2
    br = VINYL_SIZE / 2
    bl = VINYL_SIZE / 2
  } else if (mode === "edge-docked") {
    targetWidth = EDGE_TAB_WIDTH
    targetHeight = EDGE_TAB_HEIGHT
    targetX = dockSide === "left" ? 0 : viewport.w - EDGE_TAB_WIDTH
    targetY = clamp(
      dockY,
      HEADER_CLEARANCE,
      viewport.h - VIEWPORT_MARGIN - EDGE_TAB_HEIGHT - footerLift,
    )
    if (dockSide === "left") {
      tl = 0
      tr = 14
      br = 14
      bl = 0
    } else {
      tl = 14
      tr = 0
      br = 0
      bl = 14
    }
  } else if (mode === "minimized") {
    targetWidth = isMobileViewport
      ? Math.min(viewport.w - 32, 340)
      : Math.min(viewport.w - 24, 336)
    targetHeight = miniHeight
    tl = 14
    tr = 14
    br = 14
    bl = 14
    if (isMobileViewport) {
      targetX = Math.round((viewport.w - targetWidth) / 2)
      targetY = viewport.h - 16 - miniHeight - footerLift
    } else if (customPos) {
      targetX = clamp(customPos.x, 12, viewport.w - targetWidth - 12)
      targetY = clamp(
        customPos.y,
        HEADER_CLEARANCE,
        viewport.h - VIEWPORT_MARGIN - miniHeight - footerLift,
      )
    } else if (onPlayground) {
      targetX = 16
      targetY = viewport.h - VIEWPORT_MARGIN - miniHeight - 64 - footerLift
    } else {
      targetX = viewport.w - VIEWPORT_MARGIN - targetWidth
      targetY = viewport.h - VIEWPORT_MARGIN - miniHeight - footerLift
    }
  } else {
    // expanded
    targetWidth = deckW
    targetHeight = "auto"
    tl = 16
    tr = 16
    br = 16
    bl = 16
    if (isMobileViewport) {
      targetX = Math.round((viewport.w - targetWidth) / 2)
      targetY = viewport.h - 16 - deckH - footerLift
    } else if (customPos) {
      targetX = clamp(customPos.x, 12, viewport.w - targetWidth - 12)
      targetY = clamp(
        customPos.y,
        HEADER_CLEARANCE,
        viewport.h - VIEWPORT_MARGIN - deckH - footerLift,
      )
    } else {
      targetX = viewport.w - VIEWPORT_MARGIN - targetWidth
      targetY = viewport.h - VIEWPORT_MARGIN - deckH - footerLift
    }
  }

  const morphSpring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 32 }

  const positionTransition = isDragging
    ? { type: "tween" as const, duration: 0 }
    : morphSpring

  return (
    <m.aside
      ref={asideRef}
      onPointerDown={handlePointerDown}
      className={`cassette-dock-shell${
        mode === "dragging-vinyl" ? " is-vinyl" : ""
      }${mode === "edge-docked" ? ` is-edge-docked is-${dockSide}` : ""}${
        isDragging ? " is-dragging" : ""
      }`}
      aria-label="Cassette dock"
      initial={
        reducedMotion
          ? false
          : {
              opacity: 0,
              scale: 0.96,
              x: targetX,
              y: targetY + 24,
              width: targetWidth,
              height: targetHeight,
              borderTopLeftRadius: tl,
              borderTopRightRadius: tr,
              borderBottomRightRadius: br,
              borderBottomLeftRadius: bl,
            }
      }
      animate={{
        opacity: 1,
        scale: 1,
        x: targetX,
        y: targetY,
        width: targetWidth,
        height: targetHeight,
        borderTopLeftRadius: tl,
        borderTopRightRadius: tr,
        borderBottomRightRadius: br,
        borderBottomLeftRadius: bl,
      }}
      exit={reducedMotion ? undefined : { opacity: 0, scale: 0.94 }}
      transition={{
        x: positionTransition,
        y: positionTransition,
        width: morphSpring,
        height: morphSpring,
        borderTopLeftRadius: morphSpring,
        borderTopRightRadius: morphSpring,
        borderBottomRightRadius: morphSpring,
        borderBottomLeftRadius: morphSpring,
        opacity: { duration: reducedMotion ? 0 : 0.25 },
        scale: morphSpring,
      }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: isDragging ? 45 : 25,
        overflow: "hidden",
        touchAction: isMobileOrTouch ? "pan-y" : "none",
        cursor: isMobileOrTouch ? "default" : isDragging ? "grabbing" : "grab",
        borderLeftWidth:
          mode === "edge-docked" && dockSide === "left" ? 0 : undefined,
        borderRightWidth:
          mode === "edge-docked" && dockSide === "right" ? 0 : undefined,
      }}
    >
      {mode === "dragging-vinyl" && (
        <div className="cassette-vinyl-wrap" aria-hidden="true">
          <m.div
            className="cassette-vinyl-disc"
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={
              reducedMotion
                ? undefined
                : { repeat: Infinity, duration: 2.4, ease: "linear" }
            }
          >
            <span className="cassette-vinyl-groove cassette-vinyl-groove-1" />
            <span className="cassette-vinyl-groove cassette-vinyl-groove-2" />
            <span className="cassette-vinyl-groove cassette-vinyl-groove-3" />
            <span className="cassette-vinyl-label">
              <span className="cassette-vinyl-spindle" />
            </span>
          </m.div>
        </div>
      )}

      {mode === "edge-docked" && (
        <div className="cassette-edge-tab">
          <button
            type="button"
            className="cassette-edge-btn"
            onPointerDown={stopDragPropagation}
            onClick={handleRestoreFromEdge}
            aria-label="Restore music player"
          >
            {dockSide === "left" ? (
              <ChevronRight size={16} strokeWidth={2} aria-hidden="true" />
            ) : (
              <ChevronLeft size={16} strokeWidth={2} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className={`cassette-edge-btn cassette-edge-play${
              state.isPlaying ? " is-playing" : ""
            }`}
            onPointerDown={stopDragPropagation}
            onClick={() => (state.isPlaying ? pause() : void play())}
            aria-label={state.isPlaying ? "Pause playback" : "Start playback"}
            aria-pressed={state.isPlaying}
          >
            {state.isPlaying && !reducedMotion && (
              <span className="cassette-edge-ring" aria-hidden="true" />
            )}
            {state.isPlaying ? (
              <Pause size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            )}
          </button>
        </div>
      )}

      {mode === "expanded" && (
        <div ref={expandedContentRef} className="cassette-dock-expanded">
          <div className="cassette-dock-head">
            {!isMobileOrTouch && (
              <span className="cassette-dock-grip" aria-hidden="true">
                <GripHorizontal size={14} strokeWidth={1.75} />
              </span>
            )}
            <div
              className="cassette-dock-select-wrap"
              onPointerDown={stopDragPropagation}
            >
              <select
                className="cassette-dock-select-input"
                value={state.trackIndex}
                onChange={(event) => select(Number(event.currentTarget.value))}
                aria-label="Choose a cassette track"
              >
                {CASSETTE_TRACKS.map((item, index) => (
                  <option key={item.id} value={index}>
                    {pad(index + 1, 2)} · {item.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                strokeWidth={1.75}
                className="cassette-dock-select-chevron"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              className="cassette-dock-collapse"
              onPointerDown={stopDragPropagation}
              onClick={toggleExpanded}
              aria-label="Minimize player"
              aria-expanded="true"
            >
              <Minimize2 size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="cassette-dock-body">
            <div className="cassette-dock-art">
              <CassetteFallback
                track={track}
                playing={state.isPlaying}
                reducedMotion={reducedMotion}
              />
            </div>

            <div className="cassette-dock-copy">
              <strong>{track.title}</strong>
              <span className="cassette-dock-meta">
                <span>
                  {state.source === "synth" ? "Generated tape" : track.mood}
                </span>
                <span aria-hidden="true">·</span>
                <span className="cassette-dock-time">
                  <NumberFlow
                    value={elapsedMinutes}
                    format={{ minimumIntegerDigits: 1 }}
                  />
                  <span aria-hidden="true">:</span>
                  <NumberFlow
                    value={elapsedSeconds}
                    format={{ minimumIntegerDigits: 2 }}
                  />
                  {state.isBuffering && <em> · buffering</em>}
                </span>
              </span>
            </div>
          </div>

          <input
            className="cassette-dock-seek"
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={Math.min(state.currentTime, duration || 0)}
            onPointerDown={stopDragPropagation}
            onChange={(event) => seek(Number(event.currentTarget.value))}
            aria-label="Seek through the track"
            disabled={duration === 0}
          />

          <div className="cassette-dock-controls">
            <button
              type="button"
              className="cassette-dock-control"
              onPointerDown={stopDragPropagation}
              onClick={prev}
              aria-label="Previous track"
            >
              <SkipBack size={16} fill="currentColor" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cassette-dock-control cassette-dock-play"
              onPointerDown={stopDragPropagation}
              onClick={() => (state.isPlaying ? pause() : void play())}
              aria-label={state.isPlaying ? "Pause playback" : "Start playback"}
              aria-pressed={state.isPlaying}
            >
              {state.isPlaying ? (
                <Pause size={17} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={17} fill="currentColor" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="cassette-dock-control"
              onPointerDown={stopDragPropagation}
              onClick={next}
              aria-label="Next track"
            >
              <SkipForward size={16} fill="currentColor" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cassette-dock-control cassette-dock-mute"
              onPointerDown={stopDragPropagation}
              onClick={toggleMute}
              aria-label={state.muted ? "Unmute playback" : "Mute playback"}
              aria-pressed={state.muted}
            >
              {state.muted ? (
                <VolumeX size={16} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Volume2 size={16} strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>
          </div>

          {state.error && (
            <p className="cassette-dock-error" role="status" aria-live="polite">
              {state.error}
            </p>
          )}
        </div>
      )}

      {mode === "minimized" && (
        <div className="cassette-dock-mini">
          <div className="cassette-dock-mini-left">
            {!isMobileOrTouch && (
              <span className="cassette-dock-grip" aria-hidden="true">
                <GripVertical size={14} strokeWidth={1.75} />
              </span>
            )}
            <span
              className={`cassette-dock-glyph${
                state.isPlaying && !reducedMotion ? " is-spinning" : ""
              }`}
              aria-hidden="true"
            >
              <i />
              <i />
            </span>
            <strong className="cassette-dock-mini-title">{track.title}</strong>
          </div>
          <div className="cassette-dock-mini-actions">
            <button
              type="button"
              className="cassette-dock-mini-btn is-play"
              onPointerDown={stopDragPropagation}
              onClick={() => (state.isPlaying ? pause() : void play())}
              aria-label={state.isPlaying ? "Pause playback" : "Start playback"}
              aria-pressed={state.isPlaying}
            >
              {state.isPlaying ? (
                <Pause size={15} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={15} fill="currentColor" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              className="cassette-dock-mini-btn"
              onPointerDown={stopDragPropagation}
              onClick={next}
              aria-label="Next track"
            >
              <SkipForward size={15} fill="currentColor" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="cassette-dock-mini-btn"
              onPointerDown={stopDragPropagation}
              onClick={toggleExpanded}
              aria-label="Expand player"
              aria-expanded="false"
              disabled={onPlayground}
            >
              <Maximize2 size={15} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </m.aside>
  )
}
