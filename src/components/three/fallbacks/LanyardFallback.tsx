import { asset } from "../../../lib/asset"
import { CITY } from "../../../data/site"

interface LanyardFallbackProps {
  name: string
  role: string
  avatarSrc?: string
  className?: string
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

/**
 * DOM badge with the same footprint as the canvas. CSS-only pendulum;
 * the global reduced-motion rule freezes it, and it is what renders when
 * WebGL, save-data or `?lite=1` rules out the 3D scene.
 */
export default function LanyardFallback({
  name,
  role,
  avatarSrc,
  className,
}: LanyardFallbackProps) {
  const avatar = avatarSrc ? asset(avatarSrc.replace(/^\/+/, "")) : undefined

  return (
    <div className={`lanyard-fallback ${className ?? ""}`.trim()} aria-hidden="true">
      <div className="lanyard-fallback-rig">
        <span className="lanyard-fallback-clip" />
        <div className="lanyard-fallback-strap" />
        <div className="lanyard-fallback-card">
          <div className="lanyard-fallback-head">
            <span>FARRELL / SPACE</span>
            <span>{CITY.toUpperCase()}</span>
          </div>
          <span className="lanyard-fallback-hole" />
          <div className="lanyard-fallback-avatar">
            {avatar ? (
              <img src={avatar} alt="" loading="lazy" decoding="async" />
            ) : (
              <span>{initials(name)}</span>
            )}
          </div>
          <strong>{name}</strong>
          <small>{role}</small>
          <div className="lanyard-fallback-foot">
            <span>{role}</span>
            <span>2026</span>
          </div>
        </div>
      </div>
    </div>
  )
}
