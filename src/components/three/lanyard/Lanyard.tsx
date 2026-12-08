import useCapabilities from "../../../hooks/useCapabilities"
import { has3D } from "../../../lib/features"
import SceneCanvas from "../SceneCanvas"
import LanyardFallback from "../fallbacks/LanyardFallback"
import LanyardScene from "./LanyardScene"

export interface LanyardProps {
  name: string
  role: string
  avatarSrc?: string
  idNumber?: string
  className?: string
  onReady?: () => void
}

/**
 * Lazy-loaded hero prop. Chooses between the Rapier scene and the DOM badge
 * before any WebGL context exists, then lets `SceneCanvas` handle in-view
 * gating, DPR, context loss and errors.
 */
export default function Lanyard({
  name,
  role,
  avatarSrc,
  idNumber = "FS-026-001",
  className,
  onReady,
}: LanyardProps) {
  const capabilities = useCapabilities()
  const fallback = (
    <LanyardFallback
      name={name}
      role={role}
      avatarSrc={avatarSrc}
      className={className}
    />
  )

  if (!capabilities.webgl || capabilities.reducedMotion || !has3D("lanyard")) {
    return fallback
  }

  const wide = typeof window !== "undefined" ? window.innerWidth >= 768 : false
  const eager = wide && capabilities.finePointer && capabilities.tier !== "low"

  return (
    <SceneCanvas
      feature="lanyard"
      className={className}
      fallback={fallback}
      label={`${name} — ${role}. Interactive ID badge.`}
      camera={{ position: [0, 1.15, 10.5], fov: 24 }}
      physics
      gravity={[0, -30, 0]}
      eager={eager}
      onReady={onReady}
    >
      <LanyardScene
        name={name}
        role={role}
        idNumber={idNumber}
        avatarSrc={avatarSrc}
      />
    </SceneCanvas>
  )
}
