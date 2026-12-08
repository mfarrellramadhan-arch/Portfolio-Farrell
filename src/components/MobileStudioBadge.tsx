import { asset } from "../lib/asset"
import { CITY, DISPLAY_NAME, ROLE } from "../data/site"

interface MobileStudioBadgeProps {
  name?: string
  role?: string
  avatarSrc?: string
}

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2]

function initials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export default function MobileStudioBadge({
  name = DISPLAY_NAME,
  role = ROLE,
  avatarSrc = "pfp/pfp.png",
}: MobileStudioBadgeProps) {
  const avatar = avatarSrc ? asset(avatarSrc.replace(/^\/+/, "")) : undefined

  return (
    <div className="mobile-studio-badge-wrap">
      <div
        className="mobile-studio-badge"
        role="img"
        aria-label={`${name} — ${role}, ${CITY}`}
      >
        <div className="mobile-studio-badge-head">
          <span>FARRELL / SPACE · STUDIO PASS</span>
        </div>

        <div className="mobile-studio-badge-body">
          <div className="mobile-studio-badge-slot" aria-hidden="true" />

          <div className="mobile-studio-badge-avatar">
            {avatar ? (
              <img src={avatar} alt="" loading="eager" decoding="async" />
            ) : (
              <span>{initials(name)}</span>
            )}
          </div>

          <strong className="mobile-studio-badge-name">
            {name.toUpperCase()}
          </strong>
          <span className="mobile-studio-badge-role">{role}</span>

          <div className="mobile-studio-badge-meta">
            <span>{CITY}, IDN</span>
            <div className="mobile-studio-badge-barcode" aria-hidden="true">
              {BARCODE_WIDTHS.map((w, idx) => (
                <span key={idx} style={{ width: `${w}px` }} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
