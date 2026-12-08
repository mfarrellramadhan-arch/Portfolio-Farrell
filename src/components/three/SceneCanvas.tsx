import {
  Component,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { PerformanceMonitor } from "@react-three/drei"
import { Physics } from "@react-three/rapier"
import useCapabilities from "../../hooks/useCapabilities"
import useInView from "../../hooks/useInView"
import { has3D, type FeatureName } from "../../lib/features"

export interface SceneCanvasProps {
  children: ReactNode
  fallback: ReactNode
  label: string
  className?: string
  camera?: {
    position: [number, number, number]
    fov: number
  }
  physics?: boolean
  gravity?: [number, number, number]
  feature?: FeatureName
  eager?: boolean
  allowReducedMotion?: boolean
  fallbackInteractive?: boolean
  onReady?: () => void
}

class SceneErrorBoundary extends Component<{
  fallback: ReactNode
  children: ReactNode
}, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error("3D scene failed; showing the DOM fallback.", error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function ReadySignal({ onReady }: { onReady?: () => void }) {
  const fired = useRef(false)
  useFrame(() => {
    if (fired.current) return
    fired.current = true
    onReady?.()
  })
  return null
}

/**
 * The single Canvas wrapper: capability gating, in-view mounting, context-loss
 * recovery, error boundary, DPR, and touch-safe pointer handling.
 *
 * It lives inside lazily imported scene modules, so `three` and `rapier` never
 * reach the entry bundle.
 */
export default function SceneCanvas({
  children,
  fallback,
  label,
  className,
  camera = { position: [0, 0, 14], fov: 24 },
  physics = false,
  gravity = [0, -30, 0],
  feature = "lanyard",
  eager = false,
  allowReducedMotion = false,
  fallbackInteractive = false,
  onReady,
}: SceneCanvasProps) {
  const capabilities = useCapabilities()
  const containerRef = useRef<HTMLDivElement>(null)
  const inView = useInView(containerRef, {
    enabled: !eager,
    rootMargin: "200px",
  })

  const [failed, setFailed] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [degraded, setDegraded] = useState(false)

  const canRender =
    capabilities.webgl &&
    (!capabilities.reducedMotion || allowReducedMotion) &&
    has3D(feature) &&
    !failed

  const shouldMount = canRender && (eager || inView)
  const frameloop = shouldMount && !hidden ? "always" : "never"
  const dpr: [number, number] = [1, degraded ? 1 : capabilities.dprMax]

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    onVisibility()
    document.addEventListener("visibilitychange", onVisibility)
    return () => document.removeEventListener("visibilitychange", onVisibility)
  }, [])

  if (!canRender || !shouldMount) {
    return (
      <div
        ref={containerRef}
        className={className}
        role={fallbackInteractive ? "group" : "img"}
        aria-label={label}
        style={{ touchAction: "pan-y" }}
      >
        {fallback}
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className={className}
      role="img"
      aria-label={label}
      style={{ touchAction: "pan-y" }}
    >
      <SceneErrorBoundary fallback={fallback}>
        <Canvas
          flat
          dpr={dpr}
          frameloop={frameloop}
          camera={{ position: camera.position, fov: camera.fov }}
          gl={{
            antialias: capabilities.tier !== "low",
            alpha: true,
            stencil: false,
            powerPreference: "high-performance",
          }}
          style={{ touchAction: "pan-y" }}
          onCreated={({ gl }) => {
            gl.domElement.setAttribute("aria-hidden", "true")
            gl.domElement.style.touchAction = "pan-y"
            gl.domElement.addEventListener(
              "webglcontextlost",
              (event) => {
                event.preventDefault()
                setFailed(true)
              },
              { once: true },
            )
          }}
        >
          <PerformanceMonitor
            flipflops={3}
            onDecline={() => setDegraded(true)}
            onIncline={() => setDegraded(false)}
          />
          <Suspense fallback={null}>
            {physics ? (
              <Physics
                gravity={gravity}
                timeStep={1 / 60}
                interpolate
                paused={!shouldMount || hidden}
              >
                {children}
              </Physics>
            ) : (
              children
            )}
          </Suspense>
          <ReadySignal onReady={onReady} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  )
}
